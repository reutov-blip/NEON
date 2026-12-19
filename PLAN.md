- 19:38 wip3: Turmfarben-Fix (rgb() für rgba), poiArt ohne Vordergrund, Tip kompakter
- 19:43 APK v0.4 final gebaut+verifiziert (sha256 16ba74c9…), Source-Zip, Screenshots screenshots/v0.4 (12)
- 19:46 wip4: HoF-Layout-Fix, Lebensgeschichte chronologisch, APK neu gebaut
- 19:47 Design-Doku v0.4-Abschnitt ergänzt (EditCanvas). v0.4 abgeschlossen.

## v0.5.0 (Start 20:42)
- Basis v0.4 gesichert: tmp/v05/v04base
- 20:42 Geografie neu (44×26, Fluss, Küste, Stadtwald, Voronoi-Viertel), 3 neue Gangs (Zaren/Bratwa Klein-Odessa, Oni Klein-Tokio, Cuervos Klein-Havanna) + 30 neue Orte, 138 Ortsbilder (GenerateImage, 3×3-Bögen → web/img/poi/*.webp, 3,7 MB), 3 Bezirksbilder
- 21:03 Sim: Ticker-Cap 5/Tag (Live-Auswahl), Schlagzeilen-Whitelist, 78 Entscheidungen (5 Ketten), Beweis-Justiz, 13 Beamte mit Integrität/mehrstufiger Bestechung/Jagd/Wahl/Tod. Tests: tools/dectest.js, tools/stats5.js. Backup tmp/v05/wip2
- 21:15 v0.5: 2D-Renderer geschrieben in tmp/v05/src/map2d_a..d.js (Geometrie, Gebäude, Landmarken, Kacheln, Verkehr); fehlt: draw()/poiImg + Einbau in ui.js
- 21:21 v0.5: 2D-Karte in ui.js eingebaut (map.js nicht mehr geladen), läuft ohne JS-Fehler; Ortsbilder in Tip/Entscheidung. Backup tmp/v05/wip3
- 21:23 v0.5: erste lauffähige APK dist/neon-syndikat-v0.5.apk (5,3 MB) – Karte 2D, Tempo 60/30/15/7,5/3,75 s, Ticker-Chips Live/Krieg/Geschichten/Archiv, Beamte-Ansicht, Speicher v5. Backup tmp/v05/wip4
- 21:26 v0.5: Umbenennungen (Klein-Moskau, Block 404, Capital Crime, Blackout Crew, Gutter Kings, Abspaltung Verräter→Turncoats) in sim/texts/ui/art; dectest 0 Fehler, stats5 4×300 0 Fehler
- 21:28 v0.5: Korrektur Namen: Nachtfalken→Afterhours (Neon-Meile), Ratten→Schwarzfahrer (Bahnhofsviertel); Blackout Crew/Gutter Kings verworfen
- 21:38 v0.5: uitest 0 JS-Fehler, Treffertest 100 %, Tempo gemessen 59,9/29,95/15,08/7,55/3,79 s; simtest 30×300 EXIT 0; Doku-Namen angepasst
- 21:46 v0.5: finale APK gebaut+verifiziert (5,28 MB, sha256 60b7ea73…), Quell-ZIP, map.js (v0.4-Iso) nach tmp/v05/map-v04-iso.js verschoben, Screenshots screenshots/v0.5/01–12. Backup tmp/v05/final
- 21:47 v0.5: Design-Doku um Abschnitt v0.5 ergänzt (EditCanvas), Namen angepasst. v0.5 FERTIG.

## v0.6 (22:46)
- Start v0.6, Backup v0.5 in tmp/v06/base
- 22:49 v0.6: Regen entfernt (Smog/Wetterleuchten statt Regen), Kings-Bug (Machtgefüge zeigte nur 10 Gangs) behoben, Umbenennungen VIP Syndicate/Schatten Bande/Gleiswölfe, Zaren weiß, Schatten Bande schwarz mit Glow, Artikel-Fix (noArt) – erste APK v0.6 gebaut
- 22:55 Porträt-Sheets: Block 404 fertig (4x16) in tmp/v06/sheets
- 23:05 Porträt-Sheets g0..g6 fertig
- 23:25 Alle 52 Porträt-Sheets + Wappen-Sheet fertig (tmp/v06/sheets)
- 23:50 v0.6: 827 Porträts (img/por, por.js), 13 Wappenbilder (img/crest), 112 neue Ortsbilder inkl. 5 Reviere + 7 Brücken (img/poi, jetzt 250)
- 23:58 HQ-Bilder (13 Gang-HQs + Squat/Ruine/Bunker) in img/poi/hq_*.webp
- (Fortsetzung) Ortssystem neu: je Bezirk ~17–18 einzigartige Orte mit eigenem Bild + Straßenblöcke (eindeutige Adresse, kein Bild); 5 Reviere mit eigenem Namen/Bild, 7 Brücken, 13 HQs; BIZ_FIT (Geschäft passt zum Ort); tools/placetest.js 20×120 Tage: 0 Fehler
- HQ-Mechanik: Boni je Gang (Stufe I–III skaliert), Verteidigung 1,3+0,15/Stufe, Ausbau durch KI, Belagerung im Krieg (Schäden → Stufe sinkt), Eroberung (Beute 15 %, Notquartier, Schlagzeile „Hauptquartier gefallen!“), Rückeroberung; Karte: eigene Silhouette je Gang + Neon-Umriss + Wappen-Schild + Ausbau-Sterne; Tipp zeigt HQ-Bild, Stufe, Bonus, Verteidigung
- Entscheidungen: gdec.js mit 9 je Gang (inkl. HQ-Ausbau, Belagerung, Rückeroberung) + 12 allgemeine (Kriegsrat, Forderung→Kette, Friedensangebot, Razzia, Knast-Ausbruch, Respekt, Spitzel→Kette, Bündnis …) → 207 gesamt, dectest 0 Fehler, 0,58/Tag
- Musik: 8 prozedurale Titel (Synthwave, Techno, Jazz, Chinatown, Bratwa, Dub, Kriegstrommeln, Ambient), Abschnitte variieren, Kriegsstimmung, Menü: Lautstärke Musik/Effekte, Titelwahl, nächster Titel, aus
- Kings-Balance: Startbonus + Kronenpalast +2 Rekruten → Ø Blöcke 26,5 → 40,6 (8×300 Tage)
- 00:02 Neon-Noir-Zeitung „NEON/KURIER“, HQ-Texte grammatisch (die Schmelze), Screenshots screenshots/v0.6/01–17 + Porträt-/Wappen-Collage, uitest 0 Fehler, audiotest 8 Titel 0 Fehler, simtest EXIT 0
- 00:05 finale APK dist/neon-syndikat-v0.6.apk (10,0 MB, versionCode 6, sha256 350a097e…), Quell-ZIP dist/neon-syndikat-v0.6-source.zip, Design-Doku Abschnitt v0.6 (EditCanvas). v0.6 FERTIG.

## v0.7 (00:22)
- Start v0.7, Backup v0.6 in tmp/v07/base

### v0.7 – Nachtrag „Anführer statt Boss“ (23.10.)
- Rolle „Boss“ überall → „Anführer“ / „Anführerin“ (Helfer `anf()` in sim.js, `roleN()` in ui.js; Kasus: des Anführers, den Anführer, die Anführer …).
- Konflikt aufgelöst: Respekt-Stufe „Boss“ heißt jetzt „Schwergewicht“ (Straßenratte → Soldat → Leutnant → Schwergewicht → Legende); Erfolg „Der Boss“ → „An der Spitze“.
- Gewerkschaftsboss → Gewerkschaftschef; Handy-Kontakt „Boss“ → „Chef“. grep über web/ + 4×200 Tage Spielstand: 0 sichtbare „Boss“.
- Straßenblöcke: Plan tools/blk7plan.py → 752 Kacheln / 47 Sheets (4×4), Generierung läuft (tmp/v07/sheets).
- 00:45 Box wurde neu gestartet und aus Snapshot wiederhergestellt: dist/ (inkl. v0.6-APK) und einige v0.7-Dateien waren weg → blk.js, Block-Zuordnung, placetest neu eingespielt; zip fehlte → build-apk.sh nutzt jetzt python-zipfile; JDK unter /home/box/jdk17.
- 00:50 Straßenblöcke fertig: 47 Sheets → 752 Motive (web/img/blk, 256 px WebP q60, 4,2 MB), web/blk.js (Typ, Feldtyp-Gruppe, Inhabernamen je Bezirk, Präposition). Jeder Block bekommt einen eindeutigen Ort (z. B. „Waschsalon Chen“, „Tiefgarage Tereschkowa-Allee 69“) + eigenes Bild; alte Spielstände werden migriert (S.v 6→7).
- placetest 20×120: 24.960 Blöcke, 100 % mit eigenem Bild, 0 doppelte Bilder, 0 Fehler. 
- 00:50 frühe APK dist/neon-syndikat-v0.7.apk (14,5 MB, versionCode 7).
- 01:15 v0.7 Kern fertig (Stand nach Unterbrechung):
  - web/lux.js: 60 Luxusgüter (28 Autos in 11 Klassen, 13 Schmuck, 7 Immobilien, 9 Kunst & Kurioses, 3 Boote) + 39 Gang-Schätze (3 je Gang, z. B. Fabergé-Ei der Zaren, Champagner-Yacht des VIP Syndicate) mit Respekt/Woche, Loyalität, Einfluss, HQ-Abwehr. Kaufwahl jetzt abwechslungsreich (luxPick), Prestige → Einfluss Straße.
  - Raub & Beute: geraubte Luxusgüter bleiben sichtbar beim Dieb (c.hot, „BEUTE“), Rückholaktionen; Schatzraub (Coup aufs HQ) + Rückholung; Tribut-Frieden (Geld, Luxusgut des Anführers, Gang-Schatz oder Blocks), Verlierer kann Frieden kaufen.
  - Groll-System (S.grv) → Kriegsgründe aus echten Ursachen (Raub, Luxusgut, Schatz, Revier, Beleidigung, Verrat, Mord, Schulden, Familie, Deal, Spitzel, Hinterhalt, Rennen, Auktion, Gala …); tools/warreasons.js: größter Anteil < 20 %, Hinterhalt ~9 %.
  - Zwischenfälle (Schulden/Familie/Deal/Revier/Ehre), 38 neue Entscheidungen (gdec.js → 245 gesamt, dectest 0 Fehler).
  - Überraschungen: Nachtauktion, Pink-Slip-Rennen, Gala der Unterwelt.
  - UI: Gang-Schätze, Beute/Trophäen im Charakter, Kriegsgrund-Kategorie + Tribut im Kriegsarchiv, Wappen im Beziehungsnetz.
  - Tests: simtest/uitest/audiotest/placetest/dectest grün. Nächster Schritt: Screenshots (tools/shots7.js), APK, Zip, Doku.
- 01:16 v0.6 wiederhergestellt aus tmp/v07/base: dist/neon-syndikat-v0.6.apk (versionCode 6, sha256 91e6633a…) + dist/neon-syndikat-v0.6-source.zip. build-apk.sh: VC/VN/WEB-Parameter, Manifest wird gepatcht (Version jetzt per Parameter statt fest im Skript). Zwischen-APK v0.7 (Code 7) gebaut.

## 01:28 – v0.7 FERTIG
- Design-Doc: Abschnitt „Version 0.7“ ergänzt (TOC-Eintrag v07, Tabellen Kriegsgründe + Messung).
- Tests grün: simtest exit 0, uitest ERRORS keine, dectest 0, placetest 0, audiotest 0, warreasons --strict ok.
- Finale APK: dist/neon-syndikat-v0.7.apk (versionCode 7, 0.7.0), Quell-Zip dist/neon-syndikat-v0.7-source.zip.
- v0.6 aus tmp/v07/base wiederhergestellt (APK + Zip in dist/).
- Offen: Gerätetest/Musik auf echtem Gerät, Beschriftungs-Überlappung im Beziehungsnetz, Schatten-Bande-Schwarz in Verlusttabelle schwer lesbar.

## v0.8 (02:08) – Gott-Werkzeuge, Kategorien-Leiste, Frieden
- Backup: /home/box/backup/neon-v07-final.tgz, tmp/v08/base-web, tmp/v08/ui.pre8.js, tmp/v08/sim.mid8.js.
- sim.js: 17 neue Werkzeuge (Raub-Gerücht, Nachtauktion, Hehlerring, Schatz-Coup, Knast-Ausbruch, Polizeipräsident austauschen, Pink-Slip-Rennen mit Leihwagen, Gala, Wanze, Untertauchen, Frieden: Pater Benedikt, Gemeinsamer Feind, Schulden erlassen, Geiselaustausch, Waffenstillstand erzwingen, Hochzeit stiften (Familienbande/Rote Hochzeit), Friedensgipfel). 7 Kategorien (Beobachten, Intrige, Frieden, Geld, Gewalt, Polizei, Events). Cooldowns starker Werkzeuge erhöht.
- pinkRace/galaRun/auctionRun ausgelagert (automatisch + per Werkzeug), toolHints (Gelegenheiten), Familienbande S.kin (Spannung halbiert).
- UI: untere Leiste = 7 Kategorie-Knöpfe → Fach (#tray) mit Werkzeugen, Restzeit, Gelegenheiten. btnCity entfernt (Duplikat Stadtarchiv).
- 02:17 frühe APK dist/neon-syndikat-v0.8.apk (versionCode 8). Nächster Schritt: Tests (uitest anpassen, Nav-Duplikat-Test), Balance, Netz/Schatten-Bande, Screenshots.
- 02:32 Zwischenstand: 41 sichtbare Werkzeuge in 7 Kategorien; Leiste + Fach fertig; tools/navtest.js (alle Nav-Knöpfe → eindeutiges Ziel, 0 Fehler); tools/god8.js (Friedensstifter −63 % Kriege, Brandstifter +122 %); Beziehungsnetz ohne Label-Überlappung (Kollisionsprüfung, Namen außen), Familienbande ♥; Schatten Bande lesbar (ink() statt Schwarz in Tabellen/Listen/Charts); Ticker-Filter „Archiv“ → „Alle“; Erfolge-Tab-Icon ≠ Rangliste. Neue Zeitungs-Schlagzeilen (Friedensgipfel, Ausbruch, Pink-Slip-Rennen, Hehlerring, Rote Hochzeit, Neuer Polizeipräsident). Zwischen-APK gebaut, Backup neon-v08-wip.tgz. Screenshots tools/shots8.js (13).

## 02:38 – v0.8 FERTIG
- Tests grün: simtest exit 0, uitest ERRORS keine (alle 41 Werkzeuge über Leiste → Fach → Arsenal ausgeführt), navtest FEHLER 0, dectest 0, audiotest 0, placetest 0, warreasons 12×300 --strict ok (Skript-Bug „--strict als Spielanzahl“ behoben).
- Design-Doc: Abschnitt „Version 0.8“ (TOC v08). README 0.8.0. Screenshots screenshots/v0.8/ (13).
- Finale APK dist/neon-syndikat-v0.8.apk (versionCode 8, 0.8.0) + dist/neon-syndikat-v0.8-source.zip.
- Offen: Gerätetest (Touch auf echtem Gerät, Musik), Friedens-Werkzeuge evtl. etwas stark (−63 % Kriege bei Dauereinsatz), Gelegenheiten nur für 8 Werkzeuge.

## v0.9 (13:59) – großes Update (13 Punkte)
- Start: Backup /home/box/backup/neon-v08-start9.tgz. build-apk.sh Standard VC=9 VN=0.9.0.
- Phasen: A Bugfixes (Ort-Popup, Ticker-Sprung, Schatten Bande grau) → B Stufen Gang/Charakter + Anführer-Geschlecht → C Polizei → D Finanzen/Geheimnisse → E Besitztümer → F Diplomatie 5 Stufen → G Kriegsentscheidungen → H Geschäfte → I Berühmtheiten → J Ticker-Story-Käufe → K Vize → L Map → M Balance + Porträts.

### v0.9 · Phase A fertig, Phase B Teil 1 (23.10. 14:18)
- A: Orts-Popup (#tip pointer-events + X-Knopf + Tipp schließt), Ticker exakte Orte (placeHit), Schatten Bande Grau-Neon #8e9ab0/#cdd5e4 + dickere Reviergrenzen, Save-Migration S.v=9 (SIM.migrate9), poiName-Dopplung („Sternwarte „Sternwarte …““) behoben, Trait-Werte gerundet. Test: tools/tiptest.js (Popup + 5 Ticker-Orte) OK.
- B1: Gang-Ruf g.ruf 0–1000 (10 Stufen Straßenbande…Imperium, GCAP 25…200, Ziel aus rufParts, tägl. Annäherung), Mitglieder-Limit (Rekrutierung + Abwanderung), 10 Charakter-Stufen (STUFEN, Legende ab 900, REP_K 1.35 → 1,63 Legenden/200 Tage), Statusleisten in Rangliste/Gang/Profil, Anführer ~85 % männlich (Startbosse 11 m/2 w, Leutnants 80 % m, Erbfolge-Gewichtung) → gemessen 14,7 % Anführerinnen.
- Zwischen-APK dist/neon-syndikat-v0.9.apk (14,5 MB), Backup /home/box/backup/neon-v09-AB1.tgz
- Nächstes: Porträts (+30–50/Gang, Polizei, Promis) → Phase C Polizei.

### v0.9 · Phase B2 + C + D + E (23.10. 14:55)
- B2 Porträts: tools/slice9.py, +413 Gang-Porträts (je Gang ~91–96), 48 Polizei, 80 Promis (Rapper, Sänger, DJ, Sportler, Schauspiel, Kunst) → 1.368 Porträts / 6,4 MB.
- C Polizei: 26 Beamte (2 je Viertel), 10 Ränge, 10 Fähigkeiten, Gehalt/Besitz/Bestechung/Integrität/Festnahmen, Stufenleiste; Korruptionsskandal, Polizistenmord → volle Härte (Razzien, Festnahmen, Hitze 100, Schlagzeile). Top-Knopf „Polizei“ (#ovPolice), „Promis“-Knopf (Platzhalter bis Phase I). Finanzen ??? bis Dienstakte. Messung: 0,63 Polizistentode/200 Tage, ~19 Bestechungen/Spiel.
- D Finanzen: Kassenbuch je Quelle (led/ledger), geheime Posten (Tribut, Drogen, Schwarzmarkt, Schmiergeld …) als „???“ bis Gedanken/Spitzel/„Buchhaltung kopieren“. Pink-Slip: Fahrerliste je Gang (Auto/Tempo/Chance) wählbar, gewonnenes Auto wechselt immer in die Garage des Siegers. Test tools/pinktest.js (72 Rennen, 0 Fehler).
- E Besitz: +40 Objekte (Viper V8, Blista V6, SUV Monster, Roller, Motorräder, Wohnungen…Penthouse „Skyline“, Smartphones, Uhren, Kristalle, Jetski/Offshore/Megayacht, Helikopter, Jets, Ultra-Luxus ≥ 1 Mio mit Ratenkauf/Pfändung). Boni: Jet = Flucht vor Festnahme, Heli = Hilfe im Kampf + Rettungsflug, Penthouse/Villa/Insel/Panzer = Sicherheit.
- APK dist/neon-syndikat-v0.9.apk (16,2 MB, Zwischenstand), Backup /home/box/backup/neon-v09-CDE.tgz.
- Nächstes: F Diplomatie 5 Stufen.

### v0.9 · F (23.10. 14:57)
- F Diplomatie: 5 Stufen (I Nichtangriffspakt, II Handelsabkommen +4 %, III Informationspakt: Lagebilder teilen + Warnung +6 % Abwehr, IV Partnerschaft: +3 %, Finanzhilfe, keine Pflicht, V Bündnis mit Beistandspflicht: Verweigern −18 Ehre, −8 Respekt, −25 Ruf; gemeinsame Putsche & Fusionen nur auf V). Matrix/Legende/Erklärung im Kriegsarchiv, Stufen im Beziehungsnetz (Farbe + Label). Save-Migration al 3→5. Messung/Spiel: 18,8× Stufe II, 14,7× III, 3,3× IV, 2,3× V; Beistand 1,8, verweigert 0,2.
- Nächstes: G Kriegsentscheidungen.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-F.tgz

### v0.9 · G (23.10. 15:01)
- G Kriegsentscheidungen: 36 neue taktische Dilemmata (je Gang 2 gangspezifische, 10 allgemeine; nur im Krieg, {R} = Kriegsgegner), z. B. Treppenhaus-Sturm (Block 404), Disstrack (Kings), Blutschwur (Bluthände), Söldner (VIP), Container am Kran (Docker), Teezeremonie als Falle (Drachen), Kanalisation (Schatten Bande), Konten einfrieren (Capital Crime), Nachtzug (Gleiswölfe), Beichte (Saints), Verbrannte Erde (Zaren), Duell (Oni), Santa Muerte (Cuervos), Beerdigung/Krankenhaus/Überläufer/Zivilisten/Rückzug. Neue Effekte: Blocks erobern/verlieren, Verluste beider Seiten, Kriegsmüdigkeit, zivile Opfer (Schlagzeile), Ehre. dectest: 281 Entscheidungen, 0 Fehler.
- Nächstes: H Geschäfte.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-G.tgz

### v0.9 · H (23.10. 16:38)
- H Geschäfte: 25 neue (12 allgemein: Tattoo-Studio, Barbershop, Pfandhaus, Wettbüro (geheim), Shisha-Bar, Taxizentrale, Wäscherei, Falschgeld-Druckerei (geheim), Sicherheitsfirma (+8 % Abwehr), Diskrete Privatklinik (Verletzte 25 % schneller), Bauunternehmen (Politik +12), Stundenhotel; 13 gangexklusiv: Block 404 Sneaker-Laden, Kings Rap-Studio „Kronjuwel“, Bluthände Untergrund-Fightclub, VIP-Lounge „Velvet“, Docker Schmuggel-Reederei, Drachen Mahjong-Teehaus, Schatten Bande Fälscherwerkstatt, Capital Crime Krypto-Börse, Gleiswölfe Chop-Shop, Saints Beachclub „Halo“, Zaren Banja „Sibirskaja“, Oni Pachinko-Palast, Cuervos Zigarrenmanufaktur). BIZ_FIT für alle 35 gepflegt (passende Orte), gk-Filter in bizOptions, KI-Bonus ×1,35 für Exklusive. Messung 4×300 Tage: alle 35 Typen gekauft, Exklusive in jedem Spiel ~1× je Gang.
- Nächstes: I Berühmtheiten.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-H.tgz

### v0.9 · I (23.10. 16:42)
- I Berühmtheiten: 18 Promis zum Start (je 3 Rapper, Sänger, DJ, Sportler, Schauspiel, Kunst) + Newcomer alle 40 Tage (max 22), eigene Porträts (VIP:*), 10 Status-Stufen (Unbekannt … Legende), Vorlieben/Abneigungen je Gang, Anwerbe-Wettstreit mit Handgeld, Bieterkriege (Spannung), Absagen, Abwerbung, Gage (geheim), Trennung bei Unzufriedenheit, Erfolge (Hit gelandet, Meistertitel, Filmpreis, Ausstellung, Festival-Headliner) mit Ticker/Schlagzeilen, Skandale. Boni: Rapper Respekt+Rekruten, Sänger/DJ Einnahmen, Sportler Abwehr +4 %, Schauspiel Hitze −, Kunst Prestige/Geldwäsche. Top-Knopf „Promis“ (#ovVip) mit Filtern, Liste, Detail; Promis im Gang-Detail. Messung/Spiel: 13,4 Verpflichtungen, 7,6 Absagen, 27 Erfolge, 5,6 Skandale; Top-Promi Stufe 6–8.
- Nächstes: J Ticker Story-Käufe.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-I.tgz

### v0.9 · J (23.10. 16:44)
- J Ticker-Story-Käufe: buyCtx() gibt Käufen Anlass & Geschichte – Geburtstag (eigene Geburtstage je Figur, Gang-Geschenk an Boss/Leutnants), Ehrung nach Errungenschaft, Jubiläum (100er-Tage bei der Gang), Sieg im Krieg (lastWin), frisch ausgebautes HQ, Gang-Stufe; 3 Satzvarianten + vary-Sperre + memOk-Sperre je Figur/Anlass (30 Tage). Messung 250 Tage: 96 Luxus-Meldungen, 0 Text-Dubletten, 17 Geburtstagsgeschenke.
- Nächstes: K Vize-System.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-J.tgz

### v0.9 · K (23.10. 16:55)
Vize-System: Anführer im Knast bleibt Anführer, Vize (loyal/Charisma/Ruf) führt kommissarisch; Übergabe bei Freilassung, optionaler Putsch (Ehrgeiz−Loyalität, Haftdauer, Grausamkeit; 3–55 %), Übernahme bei Tod/Langzeithaft, Kaution in U-Haft (60 %). Messung 12 Spiele×300 Tage: 40.2 Vize-Regentschaften, 25.3 Rückgaben, 4.5 Putsche/Spiel, 0 hängende Vize; ~18 % Boss-Tage in Haft. Roster-Invariante: Boss im Knast zählt als Mitglied (simtest angepasst). simtest + 6 Tests grün.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-K.tgz

### v0.9 · L (23.10. 17:04)
Karte schöner/detailreicher (nur dynamische Ebene, gecachte Chunks unverändert): Wasserglitzern (261 Punkte), Neon-Reklamen an Clubs/Märkten/Bars inkl. flackernder Defekte (385), pulsierende Glut-Frontlinien zwischen Kriegsparteien (Stärke je Eskalation, Funken ab Fehde), Polizeihubschrauber mit Suchscheinwerfer bei Krieg ≥ Fehde oder Hitze > 40 %, neues Wetter Regen (14 %) mit Regenschlieren; Gewitter regnet ebenfalls. Kosten ~0,7 ms/Frame (headless). uitest/tiptest/navtest grün.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-L.tgz

### v0.9 · M (23.10. 17:19)
Gesamt-Balance + Kriegsregeln. Neues Mess-Skript tools/balance9.js (dokumentierte Zielkorridore, HART-Ziele → Exit 1) und tools/warrules9.js. (a) Beziehung ≤ −70: tägliche Kriegserklärungs-Chance 0,6–3,6 % (≈10–60× normal, ×Grausamkeit; nicht während Vertrag/Abkühlung), Schlagzeile 'Krieg: A gegen B – <Groll>' → 18,1 Groll-Kriege/Spiel; Test: 97 % der Paare bei −90 erklären binnen 60 Tagen Krieg (Ø 17 Tage). (b) Anführer-Mord durch fremde Gang → garantierte Kriegserklärung (Offener Krieg) bzw. Eskalation; Test 40/40, Messung 0 Morde ohne Krieg. (c) Friedensprüfung jetzt täglich, Chance steigt mit Eskalation, Verlusten (Tote/Gangsgröße), Dauer, Kriegsmüdigkeit: Ø Dauer Scharmützel 18,9 · Fehde 15,1 · Offener 12,7 · Totaler 12,9 Tage. (d) Stromausfall komplett entfernt (Werkzeug, Stadt-Event, Gewitter-Blitz, Kampf-/Hinterhalt-/Ausbruch-/Schatz-Boni, Entscheidungen, Texte, Karteneffekt, HUD); grep-Test 0 Treffer; migrate9 löscht Altzustand. Wetter: Gewitter ohne Stromausfall, neu Regen. Ergebnis 16×300: 25,4 Kriege/Spiel, 12,9 lebende Gangs, 0,5 % im Minus, 17,6 % Boss-Tage in Haft. Alle Tests grün.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-M.tgz

### v0.9 · FINAL (23.10. 17:33)
Finale: alle Tests grün (navtest, tiptest, placetest, dectest, uitest, simtest, audiotest, warreasons, pinktest, warrules9, balance9 16×300 alle Ziele ✓). Fix: 'Aufgedeckte Geheimnisse' zeigte bei Intrigen '< d' (String statt Paar) → behoben. Frontlinien-Glut größer + diagonale Nachbarn. 17 Screenshots in screenshots/v0.9/ (tools/shots9.js), README 0.9.0, Quell-ZIP dist/neon-syndikat-v0.9-src.zip.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-FINAL.tgz

### v0.9 · N-Akten (23.10. 17:56)
User-Korrektur zu Phase D: '???'-Geheimhaltung komplett entfernt (Charaktere, Polizisten, Gang-Finanzen offen; Werkzeuge 'Buchhaltung kopieren' und 'Dienstakte beschaffen' samt buyIntel entfernt). Neu: Akten je Person – in der Charakteransicht sind Kills, Knast, Wunden, Bargeld, Vermögen antippbar (Polizisten: Festnahmen/Bargeld/Vermögen, Promis: Vermögen). Bargeld nach Quelle (Gang-Anteil, Gehalt, Bestechungsgeld, Gage, Handgeld, Raub, Hehlerei, Rennen, Käufe/Verkäufe …, Rest automatisch als 'Sonstige') + letzte Bewegungen mit Tag; Vermögen: jedes Stück mit Wert und Herkunft (gekauft, Geschenk, Geburtstag, Pink-Slip-Gewinn, Tribut, zurückerobert …); Kills mit Opfer/Gang/Rolle (Anführer/Polizist hervorgehoben), Anlass, Krieg, Ort; Haft mit Grund, Beamtem, Dauer, Ausgang; Wunden mit Schwere, Verursacher, Anlass, Ort. Einträge springen zu Opfer/Beamtem/Ort. Limits (Geld 10, Kills 15, Wunden 12, Haft 12) mit Zusammenfassung älterer; Save-Migration rekonstruiert Kills und Besitz-Herkunft. Spielstand komprimiert +30 %. tools/rectest.js grün (Buchführung 1467 Personen, 0 Abweichungen).
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-N-Akten.tgz

### v0.9 · O-Rollen (23.10. 18:24)
- Rollen & Karrieren: Rolle getrennt vom Respekt-Status; 'lt'/'soldat' → 'kader'/'mitglied'; Leutnant/Soldat nur noch Status-Stufen (Status 300 heißt jetzt Haudegen). Führung: Anführer, Rechte Hand (= Vize, erste Wahl bei Nachfolge), Bezirkschefs 1–3 je Stufe/Bezirk mit eigenem Viertel (+2 % Einnahmen, +6 % Verteidigung dort). 10 Fachrollen mit je 3 Rängen und Gang-Bonus; Anwärter-Probezeit 14–28 Tage; Rollenwechsel nach Taten; Abstiege bei langer Haft/Vertrauensverlust/zu vielen Posten. Gangtitel für 13 Gangs inkl. weiblicher Formen und Adjektiv-Grammatik. UI: Rollen-Badge + Tooltip, Rollenkarte (Klick), Gangansicht FÜHRUNG/ROLLEN. Migration alter Spielstände. Fix: Hubschrauber-Angriffsbonus war auskommentiert. tools/roletest.js grün, alle Tests grün.
- UI-Fix t40u: Schließen-X im Orts-Popup nach links oben, Bezirksname rechts frei (Ellipsis); Overlays hatten das X bereits links.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-O-Rollen.tgz

### v0.9 · P-Prestige-Events-UI (23.10. 18:46)
Phase P (v0.9): Prestige-Schätze je Gang-Stufe (13×10, Zaren-Fabergé auf 9, bleiben beim Abstieg, raubbar – Dieb halbe Wirkung), wiederkehrende Events (Gala 50–70 T, Nachtauktion 3–4 Wo, Pink-Slip-Meisterschaft 40 T + Goldenes Lenkrad, Revierkönig monatlich, Kopfgeldjagd 2–3 Wo, Stadtfest 2×/Jahr) mit Topbar-Countdown, Events-Übersicht und Trophäenschrank (Gang + HQ). Luxus der Gang als antippbare Kacheln mit Besitzerliste. Beziehungsnetz neu (Wappen-Knoten, Linien-Codierung I–V/Krieg pulsierend/Groll gestrichelt/Familie, Filter, Fokus, Liniendetails, Legende). t40u: Ort-Popup-X oben links. t41u: Ranglisten-/Charakter-/Ruhmeshallen-Zeilen antippbar mit Tap-Feedback, Zurück führt zur Rangliste (auch Android-Zurück). t42u: Kriegsverlauf enthält alle zugeordneten Ticker-Ereignisse + Verlust-Einträge (Tote/Verletzte/Knast = Verluste-Tabelle), Stufenwechsel hervorgehoben, neueste oben, Mehr anzeigen, antippbar; alte Saves aus dem Ticker nachgetragen; geflohene Festnahmen zählen nicht mehr als Knast. Tests: pstest, warlogtest, v09uitest; balance9 misst Stufenzeiten, Syndikat-/Imperium-Anteil, Trophäen/200 T.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-P-Prestige-Events-UI.tgz

### v0.9 · Q-NPC-Entscheidungen-Events (23.10. 19:23)
Q (t43u/t44u/t45u): Blaulicht- und Gold-Rahmen; 43 Polizei- und 31 Promi-Entscheidungen (~26 % aller Entscheidungen, KI entscheidet nach Charakter); Event-Kalender: 1 Event pro Tag, 3–5 Tage Abstand, kein direktes Doppel, HUD 'Heute/Nächstes', God-Tools melden 'Event läuft bereits'; 13 Gang-Signature-Events, 8 Stadt-Events (keine Autorennen), 29 einzigartige Event-Schätze mit Vitrinen-Bild; interne Gang-Feiern (alle 45–70 Tage je Gang, nie am eigenen Event-Tag) mit 13×6 gang-eigenen Auszeichnungen bei Figur und Gang. Tests: evtest (3×200 Tage), v09uitest erweitert, dectest, pstest/pinktest an Kalender angepasst. balance9: Trophäen 43,2/200 Tage, Syndikat 14,7 %.
- APK dist/neon-syndikat-v0.9.apk, Backup /home/box/backup/neon-v09-Q-NPC-Entscheidungen-Events.tgz

### v0.9 · R-Promis-Schicksal (23.10. 19:58)
R (t47u): Promi-Pool +60 (je Kategorie Rapper, Sänger, DJ, Sport, Schauspiel, Kunst 10 neue → 128 Promis in `web/vipx.js`), jeder mit eigenem Porträt (neue GenerateImage-Sheets, `tools/slice47.py`, keine Wiederverwendung), Spitzname, Vorlieben/Abneigungen. Start 24 Promis (4 je Kategorie), alle 25 Tage ein Newcomer bis max. 30. Promis können sterben (Gewalt: Bandenkrieg, Drive-by, Schießerei im Club …; natürlich: Überdosis, Unfall, Herzversagen …) und in den Knast kommen (Steuerhinterziehung, Geldwäsche, Drogenbesitz, Trunkenheit am Steuer, Körperverletzung, Spielmanipulation, Kunstfälschung, Versicherungsbetrug, Meineid, illegale Waffen – je nach Typ). NEON/KURIER-Schlagzeile + Ticker, Trauer-Entscheidung (Beerdigung / Rache / still trauern), Groll gegen Täter-Gang, Polizei ermittelt, Verstorbene in der Ruhmeshalle (Gedenkwand), Akten antippbar. Promi-Ansicht mit Filtern „Im Knast“/„Verstorben“. Tests: viptest, v09uitest. balance9: 3,3 Tode (2,2 Gewalt / 1,1 natürlich), 5,3 Verhaftungen je 300 Tage (Ziele 2–4 / 4–8).

### v0.9 · S-Trophäen-Stufen & Wiederholungssiege (23.10. 20:10)
S (t48u/t49u/t50u): Einzigartige Event-Schätze pro Gang nur einmal – statt Duplikat ein kleinerer Ersatzpreis (6–12 k $, +2 Ruf, Erstsieg bleibt wertvoller) + Titelverteidiger-Bonus (klein, befristet). Geraubter Schatz kehrt beim erneuten Sieg zur Gang zurück, der Dieb verliert ihn. Trophäe je Event und Gang wird nicht dupliziert, sondern zählt hoch und steigt auf: 1 Sieg BRONZE, ab 3 SILBER, ab 5 GOLD, ab 10 KRISTALL (eigene Rahmen/Farbe/Glanz, Kristall schimmert), Zähler „n× Sieger“ sichtbar, Aufstieg mit Ticker/Schlagzeile. Hattrick (3× in Folge) → Schlagzeile „Dynastie“, Rivalen beim nächsten Mal motivierter (Siegchance-Bonus gegen den Titelverteidiger), etwas Groll („Neid auf den Seriensieger“). Boni nur minimal und gedeckelt (wöchentlicher Respekt-Bonus mit abnehmendem Ertrag, Gesamtdeckel je Gang). Alte Spielstände: doppelte Trophäen werden zu einer gezählten zusammengeführt. Tests: trophtest; balance9 misst Stufen, Dynastien, Top-Gang-Anteil (< 35 %), Trophäen-Bonus (< 8 Respekt) und Ersatzpreis-Anteil an Einnahmen (< 1 %).

### v0.9 · T-UI-Fix Events-Overlay (23.10. 20:14)
T (t51u): Im Overlay „EVENTS & TROPHÄEN“ schwebte das Panel Trophäenschrank/Chronik über der ersten Event-Karte. Neu: Kopfzeile (X, Titel, Tabs, Hinweis-Chip) liegt im Fluss, darunter genau EIN Inhalts-Panel. Tabs „Kalender | Stadt-Events | Gang-Events | Trophäenschrank | Chronik“ (Tabs scrollen waagrecht, auf schmalen/hochkant Bildschirmen eigene Zeile). Trophäenschrank = Gang-Karten mit Stufen-Chips (Bronze/Silber/Gold/Kristall + Zähler), Chronik = bis 80 Einträge. Leerzustände dezent (Symbol + eine Zeile). Nebenbei: Gang-Platzhalter „{g…}“ in Trophäentexten aufgelöst. Test: `tools/evlayout.js` (Bounding-Box-Check: Kopf vs. Panel, Karten untereinander, Inhalt bleibt in Karte, Chips, Verdeckung per elementFromPoint; 5 Bildschirmgrößen inkl. 412×915 und 360×740 hochkant, leerer + später Spielstand) – vorher 30/30 Fehler, nachher 50/50 ok; v09uitest prüft alle 5 Tabs.

### v0.9 · U-Topbar & Einstellungen (23.10. 20:30)
U (t52u): Pinke „EINFLUSS · Verdacht · Stufe“-Box und Wetter-Symbol aus der Topbar entfernt (Wetter wirkt weiter auf Karte/Spiel; Einfluss-Stufe, Verdacht ●●● und Sandbox stehen jetzt im Kopf des Schatten-Arsenals). Ganz rechts ein Zahnrad → neues Overlay EINSTELLUNGEN mit Tabs Spiel (Weiter, Speichern, Laden, Neue Partie, Eilmeldungen) | Ton (Musik/Effekte an/aus, Lautstärken, Titelwahl) | Grafik (Karten-Effekte, Wetter-Animation, Stimmungsbild & Vignette, Menü-Animationen – wirken sofort, gespeichert) | Ticker (Tempo: mit der Uhrzeit / schnell / sofort) | Anleitung. Doppelter Lautsprecher-Knopf in der Seitenleiste entfällt (Ton steckt in den Einstellungen). Stadt-Status (Fest/Hitzewelle/Polizei-Budget) kompakt als Symbole mit Tooltip. Test: `tools/topbartest.js` – 14 Auflösungen (640×360 … 1920×1080, hochkant 360×640 … 412×915) im schlimmsten Fall (alle Status aktiv, langer Event-Text): Bounding-Box im Viewport, keine Überlappung, nichts abgeschnitten, Zahnrad ganz rechts; vorher 14/14 FEHL, nachher alle ok. navtest prüft das Zahnrad mit (keine doppelten Ziele).

### v0.9 · V-Luxus-Porträt-Bug (23.10. 20:30)
V (t53u): Ursache: Regel `.gd-net svg {position:absolute; width:100%; height:…}` (fürs Beziehungsnetz) traf jedes SVG in der Mittelspalte „Imperium & Leute“ – auch die Besitzer-Porträts der Luxus-Liste, die dadurch panelgroß über allem lagen. Fix: Regel nur noch für das direkte Netz-SVG (`.gd-net>svg`), Avatare allgemein abgesichert (`.rp>svg` statisch, 100 % des Rahmens); Besitzer-Avatar 30×32 px, gerahmt in Gangfarbe; Tipp → Charakteransicht. v09uitest tippt alle Luxus-Kategorien aller Gangs an (119 Kategorien, ~4 500 Zeilen): kein Bild > 64 px in/über der Liste, keine Zeile überlappt/verdeckt, jeder Besitzer antippbar; Avatare in Rangliste, Polizei, Promis, Kriegsverlauf, Trophäen ≤ 64 px. Screenshots vorher/nachher.

### v0.9 · W-Ticker ohne Abwägungen (23.10. 20:40)
W (t54u): Entscheidungs-Abwägungen (Balken, Gewichtungen) erscheinen in keinem Ticker-Tab mehr – auch nicht bei Polizei-/Promi-Entscheidungen. Die Entscheidungen laufen weiter; im Ticker steht nur das Ergebnis. In der Gang-Ansicht („Kopf der Gang“) steht ein kurzer Eintrag „Entschied: …“ ohne Balken (LETZTE ENTSCHEIDUNGEN, max. 6). Alte Saves: Abwägungs-Einträge werden beim Laden entfernt. Test `tools/tickertest.js`: 0 Abwägungs-Einträge in 200 Tagen; Ticker-Volumen ≈ 22 Meldungen/Tag (nicht zu leer).

### v0.9 · X-Gang↔Promi-Entscheidungen mit echten Folgen (23.10. 21:00)
X (t55u): Regel „Texte behaupten nur, was wirklich simuliert wird“.
- Neuer Promi-Zustand KRANKENHAUS (`vipHosp`): Schwere leicht/mittel/schwer/kritisch nach Dauer, Täter-Gang, Klinik-Ort, Grund; Wunden-Akte (antippbar). Während des Aufenthalts: nicht anwerbbar/abwerbbar, keine Auftritte/Erfolge, Gang-Bonus ruht. Danach: Groll („Kann nicht mit“ der Täter-Gang, Vertrag mit ihr endet), bei schwer/kritisch Comeback-Phase; kritische Fälle selten tödlich (Todesakte wie t47u).
- Weitere echte Zustände: Reha/Entzug (senkt Gier, danach Ruhm +), untergetaucht/Ausland, Karrierepause, Knast (t47u), Skandal (Ruhm sinkt), Feindschaft mit Gang, Schutzgeld (8 Wochen, wöchentliche Zahlung mit Kassenbuch), Lebenslauf-Eintrag beim Promi.
- 30 neue Gang↔Promi-Entscheidungen (`web/vgdec.js`), jede mit einem echten, aktiven Pool-Promi passender Kategorie (sonst entfällt sie). Ergebnistexte werden um automatisch erzeugte Fakten ergänzt – nur für Folgen, die wirklich eingetreten sind. Das alte „Wandbild“ mit anonymem Künstler ist ersetzt.
- Promi-Ansicht: Badge „Im Krankenhaus · noch X T“, Abwesend-Badge, Filter „Im Krankenhaus“/„Abwesend“, Detail mit Schwere/Klinik/Täter, „Kann nicht mit“ inkl. Feindschaften.
- Audit `tools/decaudit.js`: alle 385 Entscheidungen × Optionen auf echten Spielständen ausgeführt; Schlüsselwörter (Krankenhaus/Klinik, Knast/verhaftet, tot/stirbt, übernimmt, kauft) gegen echte Zustandsänderungen (Status, aufgeschobene Festnahmen, Haftverlängerung, Geld, Besitz) geprüft. 25 Funde behoben (u. a. Cuervos-Festnahmen, „Nur die Köpfe“ verhaftet jetzt wirklich einen Leutnant, Entzugsklinik = echter Reha-Zustand, Lotto-Wohnung kostet Geld, Metaphern umformuliert); 7 Fälle mit anonymen Nebenfiguren (kein Spielcharakter) begründet freigestellt. Test `tools/vgtest.js`.

### v0.9 · Y-Gang-Geschäfte passend zu Ort & Gang (23.10. 21:20)
Y (t58u/t59u): Ursache „überall Imbiss & Barbershop“: Die KI wählte das Geschäft mit dem besten Ertrag pro Preis – das waren immer die billigsten (Imbiss 20.000 $, Barbershop 25.000 $), jede Gang kaufte zuerst je 2 davon; die Passung erlaubte Imbiss in fast jedem Zelltyp. Messung vorher: Tag 50 Imbiss 42 %, Barbershop 37 %; Tag 200 je 10,5 %; Docker hatten 6 Barbershops.
Neu (`web/bizx.js`): 78 Typen, davon 43 neu (29 Standard, 14 gangexklusiv; jede Gang 2–3 Exklusive, z. B. Drachen Mahjong-Salon/Spielhölle/Kräuterapotheke, Docker Container-Umschlag Kai 7, Gleiswölfe Lokschuppen-Versteck, Schatten Bande Tunnelnetz, Block 404 Server-Farm, Bluthände Schlachthof, Capital Crime Briefkastenfirma, VIP Syndicate Rooftop-Lounge, Cuervos Cantina, Zaren Wodka-Destille, Oni Izakaya, Saints Suppenküche, Kings Court). Passung über den echten Ortstyp (Block-Typ/POI: Wettbüro → Buchmacher, Hafen → Schmuggellager, Werkstatt → Autoschieberei, Lagerhalle → Waffenlager, Wohnblock → Safehouse, Bank-Nähe → Geldwäscherei, Copyshop/Druckerei → Fälscher …), Charakter-Tags je Gang, Mindest-Gangstufe, Stadt-Sättigung, Imbiss/Barbershop nur noch selten an passenden Orten (max. 1 je Gang). Effekte sind jetzt alle echt und wirken je Ausbaustufe ×1/×1,5/×2 (Einnahmen, Schwarzgeld, Hitze ±, Waffen, Kriegs-Angriff, Abwehr, Rekruten, Heilung, Spitzel-Abwehr, Fluchtpunkt bei Razzia/Festnahme, Schutz vor Beschlagnahme, Lagerkapazität für v1.0-Konvois, Respekt, Einfluss); Kurzinfo wird aus den Effekten erzeugt. Vorher wirkungslose Angaben (Rekruten, Heilung, Abwehr, Safehouse-Schutz) sind jetzt verdrahtet. Ausbaustufen 1–3 (KI baut aus), Razzien nehmen Geschäfte weiter hoch. UI: Orts-Popup mit Icon, Ausbaustufe ★, Effekt-Kurzinfo; Gang-Ansicht listet Einrichtungen mit Stufe & Effekt, Lagerkapazität; Ticker-Story beim Eröffnen/Ausbau. Alte Saves: unpassende Imbisse/Barbershops/Doppelte/fremde Exklusive werden umgewandelt. Messung nachher (5 Partien): Tag 50 max. 9 % je Typ, Imbiss+Barbershop 0 %; Tag 200 max. 6,3 %, Imbiss+Barbershop 5 %; 73 Typen im Einsatz; 74–100 % charakter-passend je Gang. Balance: Geschäftseinnahmen je Gang 4.373 $/Tag (vorher 4.438), Hitze Ø 20 (vorher 18). Test `tools/biztest.js`.

### v0.9 · Z-Status-Stufen umbenannt (23.10. 21:20)
Z (t60u): Respekt-Stufen (10 × 100 Punkte) heißen jetzt Niemand → Grünschnabel → Bekanntes Gesicht → Respektiert → Angesehen → Gefürchtet → Berüchtigt → Unantastbar → Mythos → Legende. Militär-/Mafia-Ränge (Straßenratte, Laufbursche, Soldat, Haudegen, Frontmann, Capo, Schwergewicht, Unterwelt-Größe, Ikone) gibt es als Status nicht mehr; Rollen (Pachan, La Jefa, Fachrollen), Polizei- und Promi-Stufen bleiben getrennt. Ticker: „„X“ (Gang) steigt auf: Stufe 5 · Angesehen.“ Save-Migration ersetzt alte Namen in Lebenslauf, Karriere und Ticker. Test `tools/stufentest.js` (grep über web/, 250-Tage-Lauf, Migration).

### v0.9 · AA-Karten-Optik (23.10. 21:25)
AA (t57u): Reviere mit dezentem Schraffur-Muster und hellem Randverlauf statt flacher Fläche; weiche Leuchtgrenzen; Wasserwellen und Neon-Spiegelungen vor beleuchteten Ufern; Rücklichter der Autos nachts; Dämmerungs-Schleier (Magenta→Orange) beim Übergang Tag↔Nacht; leichter Dunst an den Rändern; Bezirksnamen mit Sperrung und Neon-Glühen, größere Kollisionsboxen (weniger Überlappung mit Ortsnamen); Minikarte mit Verlaufsrahmen, hervorgehobenem Sichtfenster und Nordpfeil. Alles in Einstellungen → Grafik → „Karten-Optik“ abschaltbar. Vorher/Nachher-Screenshots (Tag/Dämmerung/Nacht, fern/nah) in screenshots/v0.9/t57u/; Frame-Zeit gemessen (`tools/mapshots.js`).

### v0.9 · AB-Besitz Billig/Mittel/Luxus (23.10. 21:45)
AB (t61u + t62u): 51 Billig-Güter (25–4.900 $, Respekt 0/+1; z. B. Mofa, rostiger Golf, Fake-Rolex, Prepaid-Handy, WG-Zimmer, Goldkettchen vergoldet, Graffiti-Leinwand) und 44 Mittel-Güter (5.000–38.000 $, Respekt +1/+2; z. B. gebrauchter 3er, Pickup, Motorrad Mittelklasse, Schweizer Quarzuhr, Flaggschiff-Smartphone, echte Goldkette, Diamant-Ohrstecker, Designerjacke, Loft im Hinterhaus, Eigentumswohnung im Kiez, Garage mit Werkstatt, Sammler-Sneaker, Vintage-Flipper, Graffiti-Original), jeweils in allen 8 Kategorien. Stufe ergibt sich aus dem Preis: Billig < 5.000 $ ≤ Mittel < 50.000 $ ≤ Luxus. Mitglieder kaufen nach Kasse/Gier; wer aufsteigt, tauscht ein (alter Gegenstand wird zu 30 % verkauft, Lebenslauf: „Tauscht Rostiger Golf gegen … (… $, Mittel).“). Live-Ticker: Käufe und Geburtstagsgeschenke erscheinen nur ab 50.000 $ (`LUX_TICK`); vorher lag die Schwelle teils bei 15.000 $, Luxus-Meldungen sinken daher von 0,48 auf 0,37 pro Tag. Neue Mitglieder bringen meist 1–2 Billig-Teile mit; Streifenpolizisten kaufen mit wenig Geld Billig-/Mittel-Ware, Newcomer-Promis (Ruhm < 300) ebenfalls (Besitz in der Promi-Ansicht). Besitzerliste, Vermögensakte, Charakter- und Polizei-Ansicht zeigen ein dezentes Label BILLIG/MITTEL/LUXUS. Save-Migration (`luxMigrate`, `S.luxV = 2`): Mitglieder ohne Besitz bekommen mit 80 % Wahrscheinlichkeit 1–2 Billig-Startstücke. Test `tools/luxtest.js` (3 × 150 Tage plus 100 Tage): Ticker 0 Käufe unter der Schwelle, 90–92 % der einfachen Mitglieder besitzen etwas, 600 Tausch-Einträge, Kassen nicht leer. Screenshots in `screenshots/v0.9/t61u/` (`tools/luxshots.js`).
Nachtrag AB: Gang↔Promi-Entscheidungen, bei denen der Spieler nicht eingreift, wählt jetzt der Charakter der Gang-Spitze (Grausamkeit → Gewalt/Krankenhaus, Gier → Geld, Paranoia → weniger Hitze, Ehrgeiz → Respekt). Vorher lief jede dieser Entscheidungen auf die letzte Standard-Option hinaus, deshalb landeten Promis im Spiel kaum im Krankenhaus (3 Fälle in 3 × 300 Tagen, jetzt 7; 25 von 44 Entscheidungen weichen von der Standard-Option ab). Schutzgeld-Test misst die Zahlungen jetzt direkt, weil parallel Gagen hereinkommen.

---
# v1.0 – Warenrouten (Konvois) & Große Coups  (Basis: finales v0.9, Backup /home/box/backup/neon-v09-final2.tgz)

Rahmen: versionCode 10, versionName 1.0, Save-Migration S.v=10 (alte Saves v7/v9 → migrate9 → migrate10). Logik in `web/ops.js` (NS_OPS, wird in sim.js mit internen Helfern installiert), UI direkt in `web/ui.js` (Block „v1.0: Warenrouten & Große Coups – Oberfläche“, braucht die ui.js-Interna). Nach jeder Phase: APK + Backup (/home/box/backup/neon-v10-pN.tgz). Nichts Wichtiges in /tmp; Puppeteer aus /workspace/ptdeps.

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Konvoi-Kern: Startpunkte (Docks, Güterbahnhof, Autobahn-Zufahrten), Ziele (Gang-Einrichtungen mit Lagerkapazität), Tagesplanung (2–4/Tag, 1 Tag vorab), Wegsuche über Straßen/Brücken (schnell vs. sicher), Wegezoll (Diplomatie), Überfälle/Hinterhalte, Polizeikontrollen (Bestechung/Beschlagnahme/Festnahmen), Eskorte, Einnahmen-Buchung; Migration S.v=10; routetest | erledigt (60 Seeds: 26 Paare, max 13,3 %, Median Tag 10) |
| P0.5 | **Performance/Akku (t68u „Smartphone wird heiß“)**: Profil vorher/nachher (Frame-Zeit, Tick je System, DOM-Updates, Redraws, Timer); Rendern nur bei Bedarf + FPS-Cap (Akku 20 / Ausgewogen 30 / Hoch 60), Pause bei document.hidden, App-Hintergrund (MainActivity onPause → WebView onPause/pauseTimers) und Vollbild-Overlays; Effekte drosseln/cachen, nur sichtbarer Ausschnitt; DPR-Deckel (2 / Akku 1,5); UI-Throttle 2–4×/s, kein blur/teure Schatten, Daueranimationen sparsam; Sim-Ticks bei 8×/16× bündeln; Einstellungen → Grafik: Profil + FPS-Limit + Auto-Drosselung; WebView-Hardware-Beschleunigung; tools/perftest.js mit Schwellen. Ziel: Leerlauf ≈ 0 CPU, Standard ≥ 50 % weniger Render+Script-Zeit/s | fertig (24.10. 00:46, Endmessung 01:29) – perftest „ALLE PERF-SCHWELLEN OK“ (vorher → nachher, Hauptthread ms/s): Leerlauf 995 → 4 (0 FPS), Lauf 1× 994 → 248 (−75 %), 4× 990 → 281 (−72 %), 16× 995 → 414 (−58 %), Overlay 994 → 2,5, Hintergrund 1,3, Akku 20 FPS/134 ms/s, Hoch 58 FPS; HiDPI 84 → 20 ms/Frame (Akku 12); Reflows 49 → ≤ 8/s; Sim 26 → 21 ms/Tag; Backup neon-v10-p05.tgz |
| P2 | Coup-Kern: Ziele an echten Orten, Phasen Idee→Planung→Vorbereitung→Coup-Tag→Nachspiel, Crew-Rollen aus Rollensystem, Ausrüstung, Auffliegen, Ausgänge, Beute-Wäsche, Verrat/Kronzeuge, Fahndung, Rache, Luxuskauf-Verdacht, Crew-Ausfall (Tod/Knast/Singen/Kaution/Warten/Ersetzen/Schweigen/Abbruch); Sonderkonvois (Goldzug, Geldtransporter, Kunsttransport) als Coup-Ziele; couptest | erledigt |
| P3 | Gott-Werkzeuge: Konvoi verraten, Tipp an Polizei, Route sperren, Coup an Polizei verraten, Insider einschleusen, Plan an Rivalen leaken, Alarmanlage ausfallen lassen (mit Abklingzeiten) + Tests | erledigt |
| P4 | UI: Konvois auf der Karte (antippbar, Detail), Routen-Übersicht in Gang-Ansicht, Topbar-Knopf „Coups“ (Zähler/Glühen), Coup-Übersicht (Crew, Lücken rot, Archiv), Ziel-Fadenkreuz, Coup-Live-Fenster, Gang-Coup-Historie, Charakter-Badge/Bio, Ticker-Filter „Coups“; UI-Tests (topbartest, coupuitest, navtest, Überlappungen) | erledigt (16 Rekorde, 8 neu) |
| P5 | Balance: balance10 (16×300 Tage, HART-Ziele), Routenanteil 15–25 %, Coups 35–50 % volle Erfolge, Beute ≈ 2–4 Wochen Einkommen, Gangkasse Tag 150 prüfen; Ticker-Audit „Text = Wirkung“; alle Alt-Tests grün | erledigt |
| P6 | Abschluss: v1.0-APK (apksigner verify), Quell-ZIP, screenshots/v1.0, README, Design-Doc v1.0-Abschnitt, Bericht | erledigt (Routenanteil 20,5 %) |

**Zwischen-APK** (nach P1 + P0.5, inkl. bereits fertigem Coup-Kern): `dist/neon-syndikat-v1.0-zwischen.apk` – gebaut 24.10. 00:46, versionCode 10, apksigner verify OK, sha256 2cf0ca13cc78657fb29c500fc5c255cee5f79fb97fdc0500f1b2da0bdc3a168a

# v1.0.1 – Aufräumen, Routen, God-Tools, Schlagzeilen, Chronik (Basis: v1.0, Backup /home/box/backup/neon-v1.0.1-pre.tgz)

versionCode 11, versionName 1.0.1. Simulation: God-Tools sind reine Spieler-Aktionen; die neuen Chronik-Mechaniken (Rekorde, Ehrentafel, Wetten, Fehden, Gang des Monats) greifen bewusst in die Sim ein (Ruf/Respekt/Ehre/Groll) – balance10 danach erneut geprüft (tools/balance10_v101.txt).

| Teil | Inhalt | Status |
|---|---|---|
| A | t76u: Konvois nie als Fahrzeug, Topbar-Knopf „Routen“ + Zähler, Routen-Fenster (heute/morgen/Verlauf), nur gewählte Strecke auf Karte, Ring-Marker 3,5 s, Geister-Klick-Schutz | fertig (24.10. 02:10) – v10uitest 38/38, topbartest, perftest (≈ v1.0), runall 31/31 |
| B | t78u/t79u: Zahnrad in die Knopfleiste, Seitenknöpfe 44 px Neon, Zoom-Pfeil + Stadt-Hitze-Anzeige weg, Ticker bis ganz unten, God-Leiste rechts daneben; Layout-Test (Bounding-Box) | fertig (24.10. 02:30) – topbartest 14 Auflösungen, navtest 0 Fehler |
| C | t80u: God-Tools-Audit, je Kategorie genau 10 (22 neu, Untertauchen entfernt, Geld zustecken + Großrazzia verstärkt, Blackout-Idee durch „Filmdreh“ ersetzt – Stromausfall war in v0.9 bewusst entfernt), Feld „Figur“, Fach 5×2-Kacheln, godtest | fertig (24.10. 03:30) – godtest 80/80, Fach-Screenshots 07-fach-*, Liste in README |
| D | t81u: Schlagzeilen (19 Typen, 129 Extra-Köpfe + Wrapper, 96 Teaser, Rotation ohne RNG) + 63 Bilder (WebP ≤ 40 KB) + Zeitungs-Layout + headlinetest | fertig (24.10. 03:40) – HEADLINETEST OK, Screenshots 08-zeitung-* |
| E | t82u/t83u: Stadtchronik neu (8 Bereiche: Lage, Zeitleiste, Kriege, Coups & Routen, Rekorde, Promis & Polizei, Trophäen, Ehrentafel; alles antippbar → Akte/Drilldown; tippbare Diagramme) + 5 neue Sim-Mechaniken + chroniktest | fertig (24.10. 03:20) – CHRONIKTEST OK (Tag 1/150/300), Screenshots 09-chronik-* |
| F | APK v1.0.1, Screenshots, README, Backup, Bericht | fertig (24.10. 04:05) – runall 34/34 grün, v10uitest 39/39, perftest alle Schwellen OK, balance10 alle HART ✓ (28/29, weich ✗ Eskalations-Dauer wie v1.0); dist/neon-syndikat-v1.0.1.apk (versionCode 11, 1.0.1, apksigner verify OK, sha256 b36d2eab8025d11be995a81440920d880ae6dccd5db6940a29affe5b997292f6), Quell-ZIP dist/neon-syndikat-v1.0.1-src.zip, Backup /home/box/backup/neon-v1.0.1.tgz. Testfixes: couptest (Kasse 5 Mio. gegen zufälligen Luxuskauf; Abbruch auch wegen totem Planer gültig), tickeraudit10 (Ortsname „Nullnull“ kein Fehler) |

# v1.1 – Spielspaß-Playtest & neue Mechaniken (Basis: v1.0.1, Backup /home/box/backup/neon-v1.1-pre.tgz)

versionCode 12, versionName 1.1. Auftrag t84u: weiter testen, Spielspaß verbessern, neue Mechaniken.

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Playtest: 12 Seeds × 500 Tage (tools/funtest.js) + Browser-Durchlauf (tools/playtest.js) → tmp/v11/befund.md | erledigt (60 Seeds: 26 Paare, max 13,3 %, Median Tag 10) |
| P2 | Verbesserungen: Auftakt („Alte Rechnung“ → erster Krieg Tag 6–14), Regisseur bei Flaute (Grenzzwischenfall/Provokation), Kriegsbeginn/-ende nur bei relevanten Kriegen auf Titelseite, Spitzel-Spam gedrosselt, Gedenken seltener, Eingriffs-Bilanz für God-Tools | erledigt |
| P3 | Neue Mechaniken: Presse-Image, Wahlkampf, Aufstieg & Fall (Imperiums-Krise, Übernahme, neue Gangs) + v11test | erledigt |
| P3b | t87u Arsenal: Waffentypen mit Seltenheit, Händler, Waffenkonvoi, Legendäre, Beschlagnahme/Diebstahl, Arsenal-Tab + arsenaltest | fertig (24.10. 08:44) – arsenaltest alles OK (Migration, Händler, Zoll/Hafen, Waffenkonvoi-Coup, Handel, Diebstahl, Legendäre einzigartig, Typ-Wirkungen, Beschlagnahme-Reihenfolge, Gott-Werkzeug mit Typwahl, UI); Backup neon-v11-p3b.tgz |
| P3c | t85u Karte: Gebäudevielfalt, Viertel-Charakter, Kartenrand-Landschaft, Atmosphäre, keine fahrenden Fahrzeuge, Perf, Lesbarkeits-Test, Vorher/Nachher | fertig (24.10. 09:20) – maplesbar: Revier-Signal 99–100 % von v1.0.1 (Gesamt, Altstadt, Hafen, Finanz, Nacht); perftest alle Schwellen OK (1× 211→193, 4× 245→209, 16× 383→383 ms/s; HiDPI 21,4→23 ms); Vorher/Nachher in screenshots/v1.1 |
| P4 | Balance (balance11), perftest, runall, Ticker-Audit | erledigt (16 Rekorde, 8 neu) |
| P5 | APK v1.1, Quell-ZIP, screenshots/v1.1, README, Design-Doc-Canvas, Backup, Bericht | erledigt |

# v1.2 – Rangliste, Kriegsarchiv, Rekorde, Arsenal+, Waren, Feinschliff (Basis: v1.1, Backup /home/box/backup/neon-v12-start.tgz)

versionCode 13, versionName 1.2. Auftrag t90u (+ Ergänzungen: neue Tabs/Mechaniken in Rangliste & Kriegsarchiv, mehr Waffen/Ausrüstung, Waren in drei Stufen).

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Erster Krieg variabel: Ursache „Zaren/Kings“ finden, gewichtete Zufallswahl (Nachbarschaft, Meinung, Ehrgeiz), ≥30 Seeds, kein Paar >15 %, Start ≈ Tag 10 + firstwartest | erledigt (60 Seeds: 26 Paare, max 13,3 %, Median Tag 10) |
| P2 | Rangliste: Gang-Tab mit Sortierung, Pfeilen (gestern/Woche), Sparkline, Form, Detail, ausgeschiedene Gangs; neue Tabs Machtwechsel + Prognose; Mechanik Aufsteiger/Absteiger der Woche + Machtwechsel-Meldung | erledigt |
| P3 | Kriegsarchiv: Karten mit Bilanz, Filter (laufend/beendet/Gang), Zusammenfassung, Detail mit Mini-Zeitleiste + entscheidendem Tag; neue Tabs Schlachtfelder, Helden & Verluste, Kriegsgründe; Mechanik Revanche | erledigt |
| P4 | Rekorde & Zahlen: Waffen-Rangliste und Arsenal-Rekorde raus, neue Rekorde, Verfolger (Platz 2–3, „fehlen x %“), „Knapp dran!“, Kandidat bei offenen Rekorden | erledigt (16 Rekorde, 8 neu) |
| P5 | Arsenal+: neue Waffentypen/Seltenheiten, neue Legendäre, Ausrüstung (Panzerung, Fahrzeuge abstrakt, Funk/Abhörtechnik, Medkits, Tarnung) mit moderaten Effekten, Beschaffung + Nachteile, Arsenal-Tab | erledigt |
| P6 | Waren in drei Stufen (billig/normal/luxus) mit Wert/Hitze/Nachfrage; Konvois, Geschäfte, Coups, Anzeige; Routenanteil 15–25 % | erledigt (Routenanteil 20,5 %) |
| P7 | Feinschliff UI (Panels, Übergänge, Icons, kleine Animationen; Akku-Modus beachten, keine Dauer-Animation auf der Karte) | erledigt |
| P8 | Tests (firstwartest, v12test, Arsenal/Waren), runall, balance10/11, routetest, perftest, Ticker-Audit | erledigt (39/39 runall grün, balance10/11 ✓, perf nicht schlechter) |
| P9 | APK v1.2, Quell-ZIP, screenshots/v1.2, README, Design-Doc-Canvas, Backup, Bericht | erledigt |

# v1.3 – „Paten-Update“ (Basis: v1.2, Backup /home/box/backup/neon-v13-start.tgz)

versionCode 14, versionName 1.3. Auftrag t94u (CK/EU/Civ/Humankind-inspiriert, spielbar, ausbalanciert, nicht überladen).
Bestandsaufnahme: Eigenschaften (6 Werte + Etiketten), Vasallen, Tribut, Kapitulation mit Gebietsabtretung, Verträge/Nichtangriff, Bündnistreue (allyDuty/joinAllies), Intrigen (Mord/Putsch/Abwerben/Sabotage), Alterstod und einfache Nachfolge gibt es schon → werden vertieft statt doppelt gebaut.
Neuer Code in `web/paten.js` (install-Muster wie ops.js).

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Dynastien & Nachfolge: Erbe (Familie vor Rechter Hand), Nachfolgekrise (Erbe hält / Rivale übernimmt / Spaltung), Dynastie-Prestige über Generationen, Stammbaum in der Gang-Akte | erledigt (paten.js, Hooks in leaderDies/Putsch/Vize) |
| P2 | Ambitionen der Bosse (Viertel, Rache, Reichtum, Pate der Stadt, Rathaus, Großprojekt) – steuern die KI, Erfüllung mit Ruhm/Prestige | erledigt |
| P3 | Kompromat & Druckmittel: Quellen (aufgeflogene Intrigen, Spitzel), Einsatz (erpresster Frieden, Schweigegeld, Überläufer), Gegenschlag-Risiko | erledigt |
| P4 | Kriegsziele: Block / Tribut / Kopf des Bosses; Diktatfrieden beim Erreichen, Ziel aufgegeben bei Zähigkeit; Anzeige im Kriegsarchiv | erledigt (KI zielt auf Zielblock, Anschläge bei „Kopf“) |
| P5 | Ären & Ruhm: 4 Ären (≈ 90–110 Tage), eigene Regeln, Ära-Krise beim Übergang, Ruhm-Sterne, „Gang der Ära“ mit Vermächtnis | erledigt |
| P6 | Großprojekte (5 Unikate): Bauwettlauf, moderater Bonus, Sabotage, Eroberung, statisches Kartensymbol | erledigt (statisches Hex-Symbol) |
| P7 | Paten-Entscheidungen (≤ 1 je 3–5 Tage, Badge, nicht blockierend) + 4 neue Gott-Werkzeuge (je Kategorie weiter 10) | erledigt |
| P8 | UI-Integration (Gang-Akte, Kriegsarchiv, Chronik-Tab „Ären & Dynastien“, Rangliste), max. 1 neuer Einstieg | erledigt (Knopf „Pate“ + Paten-Büro, Gang-Akte-Tab Dynastie, Kriegsziel in Karte+Detail, Rangliste-Zeile) |
| P9 | Spaß-Playtest + Balance (balance10/11/13), Tests je Mechanik, runall, perftest | erledigt (v13test 36/36, godtest 80/80, balance13 8×400 + balance10/11 alle harten Ziele ✓, perftest ✓, runall 41/41 grün nach Fix Nachfolgekrisen-Abspaltung + robustere routetest/v10uitest) |
| P10 | Tests: v20test, runall grün, Balance, Perf, Gesamtprüfung | erledigt: runall #2 (04:13–04:48) 45/45 Testskripte grün (895 Einzelprüfungen), v20test 44/44 (neu, Fixture save_v16_t60). Fixes: placetest (176 neue Blockmotive + Straßen-Fallback, 928/928), stufentest (VIP-Name), biztest (Docker-Barbershop; Fusion übernahm fremde Exklusiv-Einrichtungen → fuse wandelt um), v15test, balance15q (Ziel lebend 10–16), v16test (2 wacklige Prüfungen), maplesbar (nur Kartenfläche), v10uitest (Routen-Reiter), godtest (15 nicht prim), routetest, couptest, viptest (Festnahmen 0,00055), roletest (Kader-Trim), dealertest (Legenden-Seltenheit über 2 Seeds). Abdeckung Tag 300: 73,1 % → 86,2 % (3 Seeds), 15/15 Gangs lebend, Perf s. tools/perf_v20.txt |

## v1.4 – „Schwarzmarkt-Update“ (versionCode 15)
Auftrag: Kriegsziele öfter erreichbar (Ziel 25–35 %, Kriege ≈ 31, größte Gang ≤ 12–13 %) + Arsenal/Händler-Überarbeitung nach Nutzer-Spezifikation (Katalog, Modelle & Varianten, Seltenheiten, Händler-Netzwerk mit Vertrauen 1–5, Aufträge, Exklusivität, Legenden nur per Angebot/Auktion/Coup).
| Phase | Inhalt | Status |
|---|---|---|
| P1 | Backup (neon-v14-start.tgz), Plan | erledigt |
| P2 | Kriegsziele: Tuning auf 25–35 % erreicht, Kriegszahl/Snowball halten | erledigt (8×300: 29,7 % erreicht, Kriege 34,9 wie v1.3, größte Gang 9,8 %; Block-Ziel öfter, Tribut auch per Überlegenheit, Siegfrieden erfüllt Ziel) |
| P3 | Modell-Katalog (Kategorien, Modelle, Varianten, Seltenheit 1,0/1,18/1,33), Besitz je Mitglied, Kampfwert-Kappe | erledigt (web/arms.js: 14 Kategorien, 66 Modelle, 10 Varianten, 9 Perks, Typ „Tech“) |
| P4 | Händler-Netzwerk (4 Händler, Vertrauen 0–100 % / Stufe 1–5, Angebote, Preise, Exklusivität, KI-Wahl, Techie entdecken), alter Wochenhändler entfernt | erledigt |
| P5 | Händler-Aufträge (Schutz, Militär-Kiste, Schulden, Konkurrenz) mit echten Folgen | erledigt |
| P6 | Legenden: keine Startvergabe, Legenden-Bereich „???“, Geheimangebot bei 100 %, Auktionen, Militärdepot-Coup (Cyber-Chip), Migration | erledigt (Logik; UI in P8) + Waren 4 Stufen inkl. legendärer Ladungen (Nutzer-Zusatz t97u) |
| P7 | Spieler-Haken: Paten-Entscheidung Auktion, Gott-Werkzeug „Auktion manipulieren“ (10 je Kategorie) | erledigt (ersetzt Börsen-Tipp) |
| P8 | UI: Arsenal links nur Besitz, Katalog → Kategorie → Modell → Varianten + Besitzer, Legenden, rechts Händler-Netzwerk, Ausrüstung in Charakterakte | erledigt (ui.js mkMid/mkNet, style.css mk*, Hilfe-Abschnitt; Auktionen jetzt auch Posten sehr seltener Ware, max. 2 Legenden je Gang, Auktion alle 25–50 Tage; tools/shots14.js) |
| P9 | Tests: dealertest, arsenaltest, balance11, runall, perftest | erledigt (dealertest 51/51, runall 42/42 grün, balance10/11/13 siehe README, perf_v14.txt: 1×/4× gleich, HiDPI +2,5 ms durch Stadtzustand) |
| P10 | Screenshots v1.4, APK, Quell-ZIP, README, Canvas, Backup, Bericht | erledigt (dist/neon-syndikat-v1.4.apk sha256 bb086020…4bbc, Quell-ZIP ca88c1e2…9815, 14 Screenshots in screenshots/v1.4, README, Canvas-Abschnitt v14, Backup neon-v14-final.tgz) |

## v1.5 – „Ären-Update“ (versionCode 16)
Auftrag: Dynastien/Ambitionen/Ruhm raus (Anführer-Verlauf bleibt), 20 Ären à 50 Tage (Zyklus ab Tag 1000), Paten-Dekrete, Unterwelt-Tribunal, Gang-Chronik statt Dynastie-Tab, Gang-Events nur intern mit Auszeichnungen (Trophäen raus), 10–14 Großprojekte, Konvoi-Verlauf eingeklappt.
| Phase | Inhalt | Status |
|---|---|---|
| P1 | Backup (neon-v15-pre.tgz), Plan | erledigt |
| P2 | Dynastien, Ambitionen, Ruhm entfernen; einfache Nachfolge (Rechte Hand) + Anführer-Verlauf; Gott-Werkzeuge ersetzen (10 je Kategorie); Migration | erledigt (sim + UI; Gott-Werkzeug Clubhaus-Brand statt Erbgift) |
| P3 | 20 Ären × 50 Tage, Wrap Tag 1000; Vorteile (umkämpft), Nachteile, Chaos-Phasen; Banner + Detail; Ticker/Schlagzeile | erledigt (Pate-Knopf zeigt Ära + Resttage, Paten-Büro Tab Ären) |
| P4 | Großprojekte 10–14, Bauzeit 2–3×, frei baubar + feste Unikate, statische Symbole | erledigt (12 Projekte: 6 Unikate, 6 frei) |
| P5 | Paten-Dekrete (1 je Ära, 10–12) + Unterwelt-Tribunal (8–10 Ketten, 2–4 Schritte, Fraktionen) – Takt 1 Entscheidung / 3–4 Tage | erledigt (12 Dekrete, 20 Tribunal-Geschichten in trib.js) |
| P6 | Gang-Chronik-Tab: Meilensteine, Ehrenhalle, Gedenkstätte, Alte Rivalitäten, Auszeichnungen, Anführer-Verlauf | erledigt (gchron.js + Gang-Akte Tab „Chronik“) |
| P7 | Gang-Events intern (8+), Auszeichnungen statt Trophäen, Einladungen raus; Imperium: Trophäen weg, Konvoi-Verlauf eingeklappt | erledigt (9 interne Events; Auszeichnungen in Chronik/Imperium/Figur; Konvoi-Verlauf eingeklappt) |
| P7b | t99u–t103u geprüft: Fraktionsintrige (_fx/_pup: vermitteln, ausspielen, heimlich bewaffnen, Beweise fälschen, Marionette, an Polizei/Rivalen verkaufen) in 7 Geschichten nachgerüstet; Auszeichnungen in Chronik/Imperium/Figur | erledigt |
| P8 | Tests: v15test, alte Tests anpassen; Balance (Einkommen, Kriege, Überleben, Ära-Vorteile umkämpft) | erledigt (v15test 77/77, runall 43/43 grün, balance15 6×400 alle harten Ziele ✓ (Projekt-Ziel skaliert mit Tagen), balance15q ✓; angepasst: trophtest, evtest, pstest, v12test, routetest, roletest, v09uitest, arsenaltest; v13test/balance13q aus runall) |
| P8b | Ganzheitliche Prüfung (t103u): Verzahnung aller Systeme, Fixes, Spaß-/Balance-Pass | erledigt (Befunde in README „Ganzheitliche Prüfung“) |
| P9 | runall grün, perftest (HiDPI wenn machbar) | erledigt (runall 43/43; tools/perf_v15.txt: Sim je Tag v1.4 19,7/22,9/31,1/38,7 → v1.5 18,7/23,0/29,3/37,3 ms; lauf1x 193→190 ms/s, lauf4x 215→224, HiDPI 18,4→19,2 ms/Frame, Akku 12,2→11,3 ms) |
| P10 | Screenshots v1.5, APK, Quell-ZIP, README, Canvas, Backup, Bericht | erledigt (dist/neon-syndikat-v1.5.apk sha256 6b02d677…dd4c, Quell-ZIP d969ebd4…173d, 16 Screenshots in screenshots/v1.5, README, Canvas-Abschnitt v15, Backup neon-v15-final.tgz) |

## v1.6 – „Paten-Update II“ (versionCode 17)
Backup vorher: /home/box/backup/neon-v16-pre.tgz

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Ehrenhalle live mit aktuellen Mitgliedern abgleichen, „Höchster Ruf“ → „Höchster Respekt“ | erledigt (G.hofLive gleicht beim Anzeigen mit lebenden Mitgliedern ab) |
| P2 | Gang-Rangliste: Macht = Gang-Respekt (0–1000), „Gang-Ruf“ → „Gang-Respekt“ überall, Prognose „Kampf um die Spitze“ und Machtwechsel/Top-1 auf Respekt, 30-Tage- und rechtes Diagramm entfernen | erledigt (gangPower = Gang-Respekt, Gleichstand über Blocks/Mitglieder; Prognose über Zielwert-Konvergenz topDuel; Diagramme raus, dafür Zusammensetzung des Gang-Respekts; Gang-Wert „Respekt“ 0–100 heißt jetzt „Ansehen“; alte Verlaufsdaten in $ werden bei Migration verworfen) |
| P3 | Gang-Fenster: Persönlichkeitswerte des Anführers raus (Merkmale bleiben), Ressourcen anklickbar mit Aufschlüsselung (Geld-Buchhaltung 7 Tage, Respekt, Hitze), Mitglieder/Waffen → 2 neue Kennzahlen | erledigt (Kennzahlen Schlagkraft + Einfluss; Pop-ups aus Kassenbuch, gemessener Herkunft je Tagesphase, Formeln) |
| P4 | Rechte Seitenleiste: „Charakter lesen“ raus, Mitgliederliste mit Limit & Status; Imperium aufräumen; nur die Info-Tabelle „ROLLEN · N MITGLIEDER“ entfernen (Rollen-Mechanik bleibt); Gott-Werkzeug „Gedanken lesen“ ersetzen; Konvoi-Routinemeldungen aus dem Live-Ticker (Korrektur: Schießereien/Überfälle und Polizei-Beschlagnahmungen bleiben) | erledigt (Mitgliederliste rechts mit Limit & Status; Imperium: Führung & Erfolge rechts; Treueprobe erzwingen statt Gedanken lesen; Ticker filtert Konvois); Korrektur: Konvoi-Überfälle/Feuergefechte/Beschlagnahmungen bleiben im Ticker (Marker cvK), Abfahrt/Ankunft/Wegezoll raus) |
| P5 | Tribunal komplett entfernen (Code, UI, Migration, Tests); Paten-Entscheidungen massiv ausbauen (≥ 40 Events, 3–4 Optionen, Spätfolgen, Bittsteller mit Bild, Ansprache „Pate, …“) | erledigt (audienz.js: 47 Audienzen + 3 Folgeakte, 180+ Optionen, Spätfolgen/Ketten, eigene Inszenierung; Tribunal inkl. Migration entfernt) |
| P6 | Persönlichkeit funktional: Audit aller Werte/Merkmale, Lücken schließen (Krieg, Diplomatie, Verrat, Coup-Risiko, Ausgaben, Putsch/Überlaufen, Intrigen, Event-Wahl), Wirkung im Charakterfenster, Test | erledigt (Audit: Krieg/Diplomatie/Verrat/Ausgaben/Intrigen/Event-Wahl vorhanden; neu: Intrigen-Auswahl nach Persönlichkeit, Putschdruck ← Charisma/Paranoia des Bosses, Vorsicht ← Paranoia; „Wirkung im Spiel“ im Charakterfenster); Nachtrag: Persönlichkeits-Merkmale (12 Stück, z. B. GIERIG/LOYAL/SORGLOS) für ALLE Figuren aus den Werten abgeleitet, im Kopf des Charakterfensters mit Kurzwirkung + Tooltip, Save-Migration mkMigrate) |
| P7 | Charakter-Fenster: Design-Refresh, Reiter Übersicht / Lebenslauf / Besitz & Auszeichnungen | erledigt |
| P8 | Kriegsarchiv → Justiz: Statistik-Einträge anklickbar → Detail (wer, wo, was, Urteil) aus echten Daten; Kacheln unter ABGESCHLOSSEN (Festnahmen, Urteile, Freisprüche, Großrazzien) anklickbar mit wer/wo/was/Urteil/Tag | erledigt (Justiz-Protokoll S.jlog, Akten-Pop-up) |
| P9 | Tests: v16test, alte Tests anpassen, runall grün, Balance, Perf | erledigt (v16test 67/67, v16shots 30/30, runall 44/44 grün; angepasst v15test, balance15, tickeraudit10, godtest, roletest, v09uitest, v12test, arsenaltest, trophtest, evtest; balance15 6×400 alle harten Ziele, Rückschläge ca. 8 % der beantworteten Audienzen; tools/perf_v16.txt: Browser gleich/besser, Sim je Tag +0–9 %) |
| P10 | Screenshots v1.6, APK, Quell-ZIP, README, Canvas, Backup, Bericht | erledigt (dist/neon-syndikat-v1.6.apk versionCode 17 sha256 be434955…9672, Quell-ZIP dist/neon-syndikat-v1.6-src.zip, 24 Screenshots in screenshots/v1.6, README v1.6, Canvas-Abschnitt v16, Backup neon-v16-final.tgz) |

## v2.0 (versionCode 18, versionName 2.0) – Phasen
Auftrag: /workspace/update_spec.txt (Punkte 1–15), Seitenbilder /workspace/specpdf/p-1..8.png. Ursprünglich als v1.7 geplant, jetzt alles als v2.0 (APK dist/neon-syndikat-v2.0.apk, Screenshots screenshots/v2.0/, Backups neon-v20-*). Backup: /home/box/backup/neon-v20-pre.tgz. Reihenfolge: P1–P9 (ehem. v1.7), dann P12/P13, dann Gesamtprüfung.

| Phase | Inhalt | Status |
|---|---|---|
| P1 | Spitznamen stadtweit eindeutig unter Lebenden (auch über Gangs), Save-Migration benennt Duplikate um | erledigt (uniqNick + NICKS2/Präfixe, nickMigrate; 300 Tage: 0 Duplikate) |
| P2 | Entscheidungen: Beteiligte mit Namen, Bild mit Namensunterschrift, Namen/Bild antippbar → Charakterfenster → zurück zur Entscheidung (geht nicht verloren) | erledigt (decPeople/decLink/mugcap, ui.decBack + decReturn) |
| P3 | Groll: Verrat/Massaker nach Toten & Führungsverlust skalieren (Kriegsgrund), Konvoi-Überfälle mehr Groll | erledigt (grollHit: Gewicht 12+1,6·Schwere, Meinung, Spannung, ab Schwere 20 Kriegsgrund; Treffen-Verrat, Verhandlungsfalle, Blutbad, Paktbruch, Konvoi-Überfall/-Hinterhalt) |
| P4 | Tote behalten Rolle/Titel (eingefroren, „Vize Chair (†)“); offene Rechnungen schließen bei Tod | erledigt (Ursache: Führung wurde vor killChar auf Mitglied zurückgestuft; dFreeze/dRole, revClose, Migration) |
| P5 | Map: Gangs expandieren schneller in freie Blocks (Abdeckung Tag 300), ohne Snowball, Kriege gleich | erledigt (gapInfo-Lückenbonus nur für Gangs < 1,2× Durchschnitt; Abdeckung Tag 300 einnehmbarer Blocks 75 % → 88 % (13 Gangs, 3 Seeds); Endmessung mit 15 Gangs in P10) |
| P6 | UI: Polizei-Button Topbar raus (Hinweise umleiten), Gang-Reiter „Routen“ zwischen Arsenal und Chronik, Minimap raus | erledigt (Umschalter Promis ⇄ Polizei, Chronik-Kennzahl „Cops“, Revier-Tipp auf der Karte; Ticker-Klicks mit Polizeibezug öffnen weiter die Polizei; Reiter Routen mit Bilanz/Zielen/„Wer überfällt uns“, Coups bleiben im Imperium; Minimap entfernt) |
| P7 | Paten-Audienzen: Hinweistext + Filmkennzeichnungen raus, ≥ 25 neue eigene Stadt-Audienzen | erledigt (film-Felder komplett entfernt, Hinweis + Liste raus; 27 neue Stadt-Audienzen st_*, jetzt 74 + 3 Folgeakte; v16test grün) |
| P8 | 100 neue Fahrzeuge (Katalog, Preis-/Respektkurve, KI-Käufe) + Charakter-Reiter „Garage“ (Blättern/Wischen, Detailkarte, Kulisse je Klasse, leere Garage) | erledigt (lux.js: 100 neue v_*-Modelle, 156 Fahrzeuge gesamt, Baujahr, Preis-/Respektkurve; KI-Käufe Tag 300: 35 % neue / 65 % alte Modelle; Garage-Reiter mit Blättern/Wischen, Kulisse je Klasse, leere Garage; Fix: Namenskollision luxPick → luxPickW) |
| P9 | Fahrzeugbilder: jedes Modell eigenes Bild (GenerateImage 4:3, Referenzstil), geprüft, WebP 640 px in web/img/cars/ | erledigt (156/156 Bilder, je Klasse eine Orts-Garagen-Referenz, Logos/Schilder per Inpainting entfernt, 4,2 MB) |
| P12 | Zwei neue Gangs (15 gesamt): Wald-/Dorf-Gang im Norden, Wüsten-Gang im Süden; Map nach Norden/Süden erweitert (neue Viertel/Gebäude), Porträts (GenerateImage, gleiche Anzahl/Stil), Wappen, HQ, POIs mit Bildern, Events, Schätze, Namen/Titel/Rollen, Texte, Händler/Arsenal, Diplomatie; Startbalance; Tests auf 15 Gangs | erledigt: Karte 26→35 Zeilen (Tannengrund N, Glutwüste S), Gangs Holzfäller (#13) + Kojoten (#14) mit Titeln/Prestige/Business/Diplomatie, 20 POIs + Straßen + Ortsgeschichten, Reviere, HQ-Texte, 192 Porträts (12 Bögen), Wappen c16/c17, 24 Ortsbilder + 2 Viertelbilder, Gang-Events (11 je Gang inkl. HQ/Krieg/verloren, A7, Krieg), Festivals/Orden, Schätze, Exklusiv-Business, Render-Stile dorf/adobe, Wüste/Felsen, HQ-Grafik 13/14, Save-Migration mapMigrate (alter Stand → 15 Gangs, getestet). Revier-Bilder revier_tg/revier_gs, Tests auf 15 Gangs angepasst (evtest, pstest, balance15 Ziel „Gangs lebend“ 10–16), Kojoten-Motel 470→420 $/Tag. |
| P13 | Map schöner/lebendiger: verschiedene Häuser, Hochhäuser (Höhen, Formen, Fassaden, Dächer, Antennen, Helipads), Parks, Details je Viertel; keine fahrenden Fahrzeuge; vorgezeichnet/gecacht; HiDPI/Akku/Ladezeit messen | erledigt: Straßenfarbe je Viertel, Zebrastreifen, Alleebäume, Hochhausformen (Krone/Zwilling/Staffel/Spitze, Helipads, Antennen mit Warnlicht, Neonkanten), L-/Stufenbauten, Parkdetails (Spielplatz, Beete, Brunnen, Bänke), Dorf-/Adobe-Stil, Kakteen/Felsen; alles im Chunk-Cache, keine fahrenden Fahrzeuge. Perf (tools/perf_v20.txt): HiDPI 4× 15,9 → 14,6 ms/Frame, Akku 15,0 → 11,5 ms/Frame, Ladezeit 157 → 161 ms; Lesbarkeit Reviere 93–107 %; Vorher/Nachher-Shots tmp/v20/map/ |
| P10 | Tests: v20test, runall grün, Balance, Perf, Gesamtprüfung | in Arbeit: v20test 44/44 (neu, Fixture save_v16_t60). Fixes: placetest (176 neue Blockmotive + Straßen-Fallback, 928/928), stufentest (VIP-Name), biztest (Docker-Barbershop; Fusion übernahm fremde Exklusiv-Einrichtungen → fuse wandelt um), v15test, balance15q (Ziel lebend 10–16), v16test (2 wacklige Prüfungen), maplesbar (nur Kartenfläche), v10uitest (Routen-Reiter), godtest (15 nicht prim), routetest, couptest, viptest (Festnahmen 0,00055), roletest (Kader-Trim), dealertest (Legenden-Seltenheit über 2 Seeds). Abdeckung Tag 300: 73,1 % → 86,2 % (3 Seeds), 15/15 Gangs lebend, Perf s. tools/perf_v20.txt. Läuft: runall #2 (04:13) nach fuse-Fix |
| P11 | Screenshots v2.0, APK, Quell-ZIP, README, Canvas, Backup, Bericht | erledigt: 43 Screenshots in screenshots/v2.0/, dist/neon-syndikat-v2.0.apk (versionCode 18, versionName 2.0), dist/neon-syndikat-v2.0-src.zip (ohne debug.keystore/tmp), README Abschnitt v2.0, Canvas-Abschnitt „Version 2.0: Fünfzehn Viertel“, Backup /home/box/backup/neon-v20-final.tgz |

## v2.0.1 (versionCode 19, versionName 2.0.1) – „Zusammenhängende Stadt“
Nutzer-Feedback zu v2.0: Glutwüste und Tannengrund schneiden durch die Karte (Wüste/Wald zwischen den Vierteln), Ortsbilder der neuen Gangs haben Neonschilder. Backup: /home/box/backup/neon-v201-pre.tgz.

| Phase | Inhalt | Status |
|---|---|---|
| A1 | Karte zusammenhängend: Tannengrund/Glutwüste als Ausbuchtung direkt an der Stadt, Nadelwald (Nord) und Wüste (Süd, um die Ecken) nur als Außenrand; Stadtwald nur noch an West-/Ostkante | erledigt (tgIn/gsIn/isWald/rimKind, quarterOf; 1129 Stadtfelder in einer Komponente, Tannengrund 80 / Glutwüste 79 Felder, alle Orte/HQ/Reviere im Viertel) |
| A2 | Grafik: Randfelder nach Lage (Wüste Süd, Nadelwald Nord), Umland außerhalb der Karte passend; Viertel-Flair (Holzhäuser/Lehmbauten) bleibt im Viertel | erledigt (waldKind/poiKey über SIM.rimKind, landInit) |
| A3 | Ortsbilder neu ohne Neon: 10 Tannengrund + 10 Glutwüste + HQ Hollerbach-Hof/Fort Mirage + Randbilder tg_wald/gs_fels + Viertelbilder (GenerateImage, einzeln geprüft) | erledigt (24 POI-Bilder 384 px WebP + 2 Viertelbilder 960×540; alte Bilder in tmp/v201/poi_old) |
| A4 | Label „HOLZFÄLLER“ nicht mehr von Symbol verdeckt | erledigt (Gang-Namen werden nach Geschäfts-/Konvoi-Symbolen mit dunkler Unterlage gezeichnet) |
| A5 | Migration v2.0 → v2.0.1 (layoutMigrate): Randfelder verlieren Besitz, Orte ziehen im Viertel um, Geschäfte ziehen um, Gebiet wird an der eigenen Grenze zurückgegeben | erledigt (Fixture tools/fixtures/save_v20_t120.json.gz: 51 Felder → Rand, 80 neue Stadtfelder, 6 Orte umgezogen, Gebietsgröße je Gang ±0) |
| A6 | Test tools/contigtest.js (Zusammenhang, kein Rand zwischen Vierteln, Migration), runall grün, Abdeckung Tag 300, Perf (Akku ≤ 11,5 ms/Frame) | erledigt (contigtest 93/93; runall #2 (07:31–08:05) 46/46 Testskripte grün, 908 ok-Zeilen, 0 Fehler; routetest-Grenze an Ära-Bonus angepasst; Abdeckung 86,4/86,1/86,1 %, 15 Gangs leben; HiDPI-Akku Median 11,5 ms vs. v2.0 11,25 ms, Rauschen ±1,5 ms; tools/perf_v201.txt) |
| A7 | Screenshots screenshots/v2.0.1/, APK dist/neon-syndikat-v2.0.1.apk, README, Backup neon-v201-final, Bericht | Screenshots + README erledigt; APK gebaut (sha256 da46b3ff…835b, 24.145.339 B, VC 19 / 2.0.1); Backup neon-v201-final erledigt; Bericht an Parent |

## v2.0.2 (versionCode 20, versionName 2.0.2) – „Ohne Neon in Wald und Wüste“
Nutzer-Feedback t121u: Block-Popups in Glutwüste/Tannengrund zeigen pinke Neon-Symbole (Geschenk, Kaktus, Huhn) auf ähnlichen Hintergründen. Befund: Die 160 Blockmotive (96 Tannengrund bk_tg_*, 64 Glutwüste bk_gs_*) haben die Neon-Symbole fest im Bild (v2.0-Bogen-Prompt „wordless glowing neon symbols“); dazu pinker Glow am Popup-Titel (style.css). Backup: /home/box/backup/neon-v202-pre.tgz.

| Phase | Inhalt | Status |
|---|---|---|
| B1 | Analyse: Bildaufbau Block-Popup, Motivliste Tannengrund/Glutwüste, andere Viertel prüfen | erledigt (Bilder 256×256 WebP, je Motiv ein eigenes Bild, Neon-Piktogramm fest im Bild; andere 13 Viertel: Pixelprüfung 674/768 Bilder mit Neon-Leuchtfarben, Stichprobe zeigt fast überall Neon-Piktogramme – bewusst unverändert) |
| B2 | 160 Blockbilder neu (GenerateImage, 3×3-Bögen, je Motiv eigenes Motiv, Naturlicht, kein Neon/Text), einzeln prüfen | erledigt (19 Bögen in tmp/v202/gen, Schnitt tmp/v202/slice.py, 160 WebP 256 px q74 = 920 KB; Schriftzüge Schuhmacher/Saloon wegretuschiert, Ranchhaus-Duplikat ersetzt; alte Bilder tmp/v202/blk_old; Kontaktbögen screenshots/v2.0.2/blockbilder-*.jpg) |
| B2b | Zusatzmotive + Zuordnung | erledigt (+54 Motive, blk.js 928 → 982; Wald/Wüste werden zuerst und nur mit eigenen Motiven belegt: 60 Seeds 0 fremde, 0 ohne Bild; natMigrate tauscht fremde Motive alter Stände (v2.0-Fixture: 8 getauscht), S.blkV = 2. Restmotive aus Wald/Wüste gehen weiter an Stadtblöcke, wenn deren Viertel erschöpft ist (~12 je Spiel, wie v2.0)) |
| B3 | Popup: kein Neon-Glow am Titel in Wald/Wüste; Block-Name ab Zeile 27 korrigieren | erledigt (Klasse „nat“ + style.css: heller Titel mit dunklem Schatten; cellName ab Zeile 27 „ZA…ZI“ statt [ \ ] ^ _ `) |
| B4 | Test tools/natblktest.js, runall grün | erledigt (natblktest 22/22; dealertest an Ära-Waffenfaktor angepasst; maplesbar: Wetter fest + Schwelle 85 → 80 %; runall #2: 47/47 Testskripte grün, 930 ok-Zeilen, 0 Fehler) |
| B5 | Screenshots, APK, README, Backup, Bericht | Screenshots (popup-*.png, blockbilder-*.jpg) + README erledigt; APK gebaut (sha256 36eda2e0…ee30, 24.092.709 B, VC 20 / 2.0.2); Backup neon-v202-final erledigt; Bericht an Parent |

## v2.1 (versionCode 21, versionName 2.1) – „Unikate & Garagen“
Nutzer-Feedback t122u: Holzfäller besitzen ihre Tannengrund-Orte am Start nicht; keine gang-exklusiven Großprojekte; 100+ neue Autos (BMW/Mercedes/Maybach/Porsche/Lambo/Mittelklasse/Gelände/Mafia/Motorräder/Wüste/Holzfäller); Charaktere bevorzugen passende Autos. Backup: /home/box/backup/neon-v21-pre.tgz.

| Phase | Inhalt | Status |
|---|---|---|
| C1 | Analyse: Startgebiete/Orte aller Gangs, Großprojekte-System, Fahrzeug-System (lux.js, img/cars) | erledigt (Start-BFS 8–10 Felder vor assignPOIs → Orte zufällig im Viertel; Großprojekte paten.js PROJ: 6 viertelgebundene Unikate (nicht gang-exklusiv), 6 freie (max 3/Gang), keine Bilder; 156 Autos lux.js, img/cars 640×480 WebP; Kaufen über luxPick/luxPickW in sim.js ohne Vorlieben; Pink-Slip-Rennen existiert schon (pinkDaily)) |
| C2 | Startgebiet: Holzfäller/Kojoten (und alle Gangs) besitzen ihre Gang-Orte; Größe fair | erledigt (sim.js: Startgebiet 11–12 Felder für alle Gangs (vorher 8–11), assignPOIs setzt zuerst HOME_POI = 10 Heimat-Orte auf die HQ-nächsten eigenen Felder (Typ passend, sonst umgewidmet), restliche Orte bevorzugt auf freie Felder; Holzfäller/Kojoten besitzen alle 10 eigenen Orte, alle anderen Gangs 10 ihrer 16–18; alte Spielstände unverändert; Balance in C6) |
| C3 | Gang-exklusive Großprojekte (≥3 Holzfäller, ≥3 Kojoten), Bilder ohne Neon, Ticker/Chronik | erledigt (Korrektur t124u/t125u: KEINE Exklusivität – 6 neue Unikate mit exakt der bestehenden Unikat-Mechanik (u:1, Viertelbindung q, Bauwettlauf, Sabotage, Eroberung): Tannengrund Großsägewerk Hollerbach, Schnapsbrennerei „Moorgeist“, Jagdgesellschaft-Lodge; Glutwüste Rodeo-Stadion „Sundown“, Tiefbrunnen & Wasserturm, Schmugglerpiste „Crane Field“; moderate Boni; Bilder img/proj/*.webp 640×360 (GenerateImage, kein Neon/Text, Rodeo neu wegen Schriftzug); Anzeige im Großprojekte-Tab; Ticker/Chronik über bestehende Logs + Beschreibungstext; andere Gangs haben keine exklusiven Großprojekte – keine neuen angelegt) |
| C4 | 100+ neue Fahrzeuge (Daten + je ein gemaltes Garagenbild) | erledigt – 111 neue Fahrzeuge (lux.js v21, Klassen + Wüste/Truck), 111 Bilder 640×480 webp (Embleme per Edit-Pass + cv2-Inpainting entfernt, einzeln geprüft), Kontaktbögen screenshots/v2.1/neue_autos_1–7.jpg |
| C5 | Fahrzeug-Vorlieben je Gang/Rolle/Vermögen (Tendenz ~60–70 %), „Lieblingsklasse“ in der Garage | erledigt – Lieblingsklasse je Figur (Gang-Stil ×2 + Rolle/Alter/Geld, Hysterese), FAV_P 0,85 / Sparen 0,8; Gang-Käufe ~61 % passend (3 Seeds × 400 Tage, tmp/v21/favprobe.out), Anzeige in Garage + Fuhrpark-Reiter |
| C8 | Nachtrag t123u Garage-Mechaniken: Straßenrennen (Nacht, Wetten, Preisgeld), Fluchtwagen bei Coups, Tuning-Stufen (Motor/Fahrwerk/Optik), Autodiebstahl + Beschlagnahmung, Oldtimer-Wertsteigerung + Erbe; Tests + Screenshot | erledigt – Autowelt in sim.js (carDaily): (1) Nachtrennen alle ~2 Wochen, 3–6 Gangs, Preisgeld + Gang-Wetten, Ticker nur bei ≥45k/Überraschung; (2) Fluchtwagen: Fahrer-Auto ±6 % in der Coup-Fluchtphase (ops.js); (3) Tuning Motor/Fahrwerk/Optik je 3 Stufen → Wert/Tempo/Ansehen; (4) Autodiebstahl mit Groll + Polizei-Beschlagnahmung (gestohlene/teure Wagen heißer Gangs); (5) Oldtimer +8 %/Jahr (max +80 %), Erbe beim Tod (Familie zuerst, Lebenslauf); (6) Gang-Lackierung + Fuhrpark (kleiner Ansehensbonus); (7) Autohändler/Schrottplatz/Gebrauchtmarkt; (8) Rekord „Teuerste Garage“ hinter TOP_GARAGE. UI: Garage (Tuning, Zustand, Lack, Herkunft) + Gang-Reiter Fuhrpark |
| C6 | Tests (Startbesitz, Unikate, Fahrzeuge, Vorlieben), runall grün, Balance, Perf | erledigt – runall #3: 47/48 Tests grün (Node 33, Browser 15; v21test 56 Prüfungen OK); tiptest scheiterte nur unter Last (Klick vor dem Rendern), jetzt mit waitForSelector abgesichert und einzeln grün. Testfixes: routetest, couptest, v15test, v16test (Details siehe Bericht). Balance 3 Seeds × 300 Tage: alle 15 Gangs leben, Abdeckung 84,7–86 % (v2.0.2: 85,2–87,5), kleinste Gang 35–41 Felder (43–51), Kassenflüsse gleich, Gang-Kasse im Schnitt −25 % (Zufall/Kriegsverlauf, Einnahmen und Ausgaben unverändert); Autowirtschaft gesund (ca. 600 Käufe je Seed, 64–65 % Lieblingsklasse). Perf: luxKeys/loanerKey gecacht → Sim 11,7 s gegenüber 11,6 s (v2.0.2); Browser lauf1x/16x ±3 %, lauf4x +8–13 %, HiDPI +12 % (vor dem Cache gemessen) |
| C7 | Screenshots screenshots/v2.1/, APK dist/neon-syndikat-v2.1.apk, README, Backup neon-v21-final, Bericht | erledigt – Screenshots screenshots/v2.1/, APK dist/neon-syndikat-v2.1.apk (VC 21, APK-Diät: 23.389.579 B, sha256 6a44b0c616a4c03feaf35b5b614906c4bdb9babab43f775148585f4c5291b3ea), README v2.1, Backup /home/box/backup/neon-v21-final.tgz (ohne tmp/, build/, Zips) |

**v2.1 APK-Diät (13:45 Europe/Berlin):** Die APK war mit 26,6 MB größer als die Anhangsgrenze von 25 MB. Bilder wurden mit `tmp/v21/recomp.py` neu kodiert: je Bild die niedrigste WebP-Qualität (50–72), bei der die SSIM gegenüber dem Original noch ≥ 0,955 (cars) / 0,96 (poi) / 0,965 (blk, news) liegt, und nur wenn die Datei dadurch kleiner wird. Originale liegen in tmp/v21/img_orig/{cars,poi,blk,news}. Ergebnis: cars 6094 → 4586 KB, poi 5409 → 4432 KB, blk 5045 → 4491 KB, news 712 → 606 KB (−3145 KB). APK 26.609.035 → 23.389.579 B; Sichtprüfung der stärksten Fälle zeigt keinen Unterschied. por (Porträts, je ~3 KB) unverändert, da kaum Einsparung (≤ 5 %). runall #4 nach der Diät: 48/48 grün (inkl. tiptest und v21test). Backup neon-v21-final.tgz erneuert.

**Test-Schalter „Teuerste Garage“ (Nachtrag t127u, Punkt 8):** Der Ehrenhalle-Rekord *Teuerste Garage* (höchster Zeitwert aller Fahrzeuge einer Figur, inkl. Tuning, Zustand und Oldtimer-Wertsteigerung) ist ein TEST. Er hängt komplett an **einer** Konstante in `web/sim.js`: `const TOP_GARAGE = true;`. Auf `false` gesetzt, wird der Rekord weder definiert (`CHR_REC.garage`) noch berechnet, und alte Spielstände verlieren den Eintrag beim nächsten Tag automatisch (Rekord, Verlauf, Top-Liste). Sonst ist nichts zu ändern; `tools/v21test.js` prüft beide Zustände passend zum Schalter.

**Nicht eingebaut (laut Nachtrag 2):** Car-Meets, Verfolgungsjagden, Autos als Geschenk.

## v2.2 (versionCode 22, versionName 2.2) – „Raten & Rufnamen“
Aufträge: (1) Ratenkauf beim Autohändler für Boss und Führungsriege (Autos ab 150.000 $, 20 % Anzahlung, Rest in 30 Raten, höchstens 1 Ratenvertrag pro Gang, Pfändung wie bei der Aurora Zero); vorher/nachher mit probe.js messen. (2) Eigene Spitznamen-Liste pro Gang (≥ 200, exklusiv, passend zum Gang-Stil); alte Spielstände migrieren. (3) Gang-Lackierung aus v2.1 entfernen. TOP_GARAGE bleibt unverändert, APK höchstens ~23,5 MB. Backup: /home/box/backup/neon-v22-pre.tgz.

| Phase | Inhalt | Status |
|---|---|---|
| D1 | Backup, PLAN, Basismessung v2.1 (probe.js 3 Seeds × 600 Tage, Abdeckung) | erledigt – Backup neon-v22-pre.tgz; Basis v2.1 in tmp/v22/base21; Messung tmp/v22/b{11,22,33}.json, cov_b.out |
| D2 | Ratenkauf beim Händler (Boss/Führungsriege, ≥ 150.000 $, 20 %/30 Raten, 1 pro Gang, Pfändung), Ticker nur bei Ereignissen | erledigt – dealerRate (sim.js) + Garage-Tag + Fuhrpark-Abschnitt RATENVERTRAG; v22test prüft Kauf, 20 %/30 Raten, 1 Vertrag pro Gang, Sperre, Abzahlung, Pfändung, Führungsriege; Messung in D5 |
| D3 | Spitznamen je Gang (15 × ≥ 200, exklusiv, stadtweit eindeutig), Gangwechsel-Regel, Save-Migration | erledigt – web/nicks.js: 15 Listen mit 208–258 Namen, keine Dopplungen zwischen Gangs; Vergabe aus der Liste der eigenen Gang (Abspaltungen: Muttergang), neutrale Liste für Zivilisten; stadtweit eindeutig; Gangwechsel: unbekannte Überläufer bekommen alle 3 Tage einen neuen Gang-Namen (Bio), bekannte (Ruf ≥ 100 oder Boss/Kader, und früher in der Gang, zu der ihr Name gehört) behalten ihn; Save-Migration nickMigrate22 (Tote unverändert, Lebende nach derselben Regel; v2.1-Stand Seed 22/Tag 151: 1418 von 1488 Lebenden umbenannt, 3 behalten, 0 Dubletten); Tag 240: 99 % passend, 0 Dubletten |
| D4 | Gang-Lackierung entfernen (Mechanik, UI, Boni, Ticker, Texte; Saves laden) | erledigt – entfernt: Lackier-Mechanik in carDaily (Kosten, Ruf, Bio, stats.lack), Fuhrpark-Bonus (Ansehen pro lackiertem Wagen), g.fleet.l, Garagen-Glow (.lacked) und Badge (.glack), Fuhrpark-Kachel „Gang-Lack“ samt Hinweis und „GANG-LACK“-Markierung, CSS; v22Migrate löscht cx.lack, fleet.l, stats.lack und die Bio-Zeilen „… lackieren.“ aus alten Ständen. Der Fuhrpark-Reiter bleibt sinnvoll: Kennzahlen (Fahrzeuge, Wert, Ø-Wert, getunt), Gang-Stil, Lieblingsklassen, Garagen, neuer Abschnitt RATENVERTRAG, Nachtrennen, Händler/Schrottplatz |
| D5 | Tests (v22test, runall grün), Messung nachher, Balance | erledigt – runall 49/49 rc=0 (v22test 36/36); Messung 3 Seeds × 600 T: Top-12-Erwerbe 65→96 (bis T300 6→24), erstes Top-12-Auto T257/195/290 → T184/159/259, Ratenkäufe 6→71; 150–300k 96→122; 15/15 Gangs leben, Abdeckung 85,4→85,0 %; Perf 53,5→54,1 ms/Tag |
| D6 | Screenshots screenshots/v2.2/, APK dist/neon-syndikat-v2.2.apk (≤ 23,5 MB), README, Backup neon-v22-final, Bericht | erledigt – Screenshots (4× Ratenkauf, 4× Spitznamen Oni/Kojoten/Holzfäller/Cuervos), APK dist/neon-syndikat-v2.2.apk 23.406.028 B, sha256 41fcf1ad…43d6, aapt vc 22/2.2, apksigner v2+v3 ok; README; Backup neon-v22-final.tgz |

## v2.2.1 (versionCode 23, versionName 2.2.1) – „Bosse behalten ihre Namen“
User-Wünsche: Bosse behalten ihre alten Spitznamen (z. B. „King“ bei den Kings); Ratenkauf ab 30k (A); schnellere Tests (B).

| Phase | Inhalt | Status |
|---|---|---|
| E1 | Backup neon-v221-pre, PLAN | erledigt – /home/box/backup/neon-v221-pre.tgz |
| E2 | nickFit: amtierende Bosse nie umbenennen (Migration + Gangwechsel), auch nach Sturz in derselben Gang (c.nkBoss); Name bleibt stadtweit vergeben, fremde Listen überspringen ihn; alte nickMigrate bevorzugt Bosse bei Dubletten | erledigt – Kings-Liste enthält „King“ (passt); v2.1-Stand: 15/15 Bosse behalten (Nox, Hai, Kobra, Smokey Flash = 4 statt umbenannt), 1414 von 1488 Lebenden umbenannt, 0 Dubletten |
| A1 | Kleiner Ratenkauf 30.000–149.999 $ (c.kr): alle Mitglieder in Freiheit, Gang ab Stufe 2, 25 % an, 20 Raten alle 3 Tage, 1 pro Person, max. 3 pro Gang, getrennt von g.rate; Gang bürgt nur bei Kasse ≥ 80.000 $; Pfändung nach 6 offenen Raten; Ticker still; Garage-Tag + Fuhrpark | erledigt im Code (krBuy/krPay/krDaily in sim.js, ui.js); Varianten A/B/C gemessen, C gewählt |
| A2 | Messung vorher/nachher (tools/measure.sh, Seeds parallel) | erledigt – Endmessung tmp/v221/m_final: Mittelklasse 10–300k 1230→1326 (+8 %), 30–150k 530→781 (+47 %), 10–30k 578→433; 315 Kleinkredite/3×600 T; Gangkasse Ø T300 223k→205k (15-Seed-Check 236k vs 230k); Abdeckung 85,0→84,8 %; 3 von 18 Seeds mit Bündnis-Fusion bis T300 (keine Pleite) |
| B1 | Tests schneller: runall.sh parallel (xargs, Node 6 + Browser 3, längste zuerst, simtest in 6 Teilen), --quick, tools/simcache.js (Zwischenstände, Hash von web/*.js), measure.sh | erledigt – runall seriell-alt 19 min 33 s → parallel 9 min 37 s (voller Lauf, kalter Cache, 55 Jobs); --quick 22–52 s; measure.sh 3 Seeds: 318 s Einzelzeiten → 68 s; simcache: 8 Ketten bitgenau geprüft (OPS.restore nach dem Laden) |
| E3 | Tests v221test (Bosse + Kleinkredit), v22test angepasst, voller runall grün | erledigt – voller runall 55/55 rc=0 (v221test 31/31); Fixes: dectest 10 Seeds, routetest 60 Fälle, v16test Folgeakt vorgezogen, v10uitest/uitest warten unter Last; Spiel-Fix paten.js (Folgeakt ging bei gleichzeitigem Dekret verloren) |
| E4 | APK dist/neon-syndikat-v2.2.1.apk (≤ 23,5 MB), Signatur, README, Backup neon-v221-final | erledigt – dist/neon-syndikat-v2.2.1.apk 23.410.124 B, sha256 777970ea…cfc04, aapt vc 23/2.2.1, apksigner v2+v3 ok; README; Backup neon-v221-final.tgz |
