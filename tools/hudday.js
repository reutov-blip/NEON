/* Fortsetzen darf nicht bei Tag 1 stehen bleiben, während der Ticker schon den Speicher-Tag zeigt.
   node tools/hudday.js
   Reine Uhr-Rechnung plus Quellprüfung. Kein Browser, kein Gerät. */
'use strict';
const fs = require('fs');
const path = require('path');
const ui = fs.readFileSync(path.join(__dirname, '../web/ui.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../web/index.html'), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
function clockFace(day, accNow, len) {
  const frac = len > 0 ? accNow / len : 0;
  const mins = Math.min(1439, Math.max(0, Math.floor(frac * 1440)));
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  return { day, mins, time: hh + ':' + mm };
}
const tickLen = 60000;
const late = clockFace(9, tickLen * 0.999, tickLen);
ok(late.day === 9 && late.time === '23:58', 'Uhrrechnung: kurz vor Mitternacht ist 23:58 (' + late.time + ')');
const mid = clockFace(2, tickLen * (17 * 60 + 16) / 1440, tickLen);
ok(mid.day === 2 && mid.time === '17:16', 'Uhrrechnung: Minute 1036 am Tag 2 ist 17:16 (' + mid.time + ')');
ok(/id="hDay">1</.test(html), 'HTML-Startwert der Tagesanzeige ist 1, deshalb muss Laden ihn überschreiben');
ok(/function hudSlow\(\) \{\s*paintClock\(\)/.test(ui), 'hudSlow ruft paintClock, bevor der Ticker gezeichnet wird');
ok(/function paintClock\(\)/.test(ui) && /clockFace\(S\.day, acc, tickLen\)/.test(ui), 'paintClock schreibt Tag und Uhr aus dem geladenen Stand');
ok(!/ui\.clock = 1439; acc = tickLen \* 0\.999/.test(ui), 'Laden erzwingt nicht mehr 23:58');
ok(/SIM\.clockUnpack/.test(ui) && /clk: SIM\.clockPack/.test(ui), 'Speichern schreibt die Minute, Laden liest sie');
ok(/seq !== saveSeq/.test(ui) && /LZ:' \+ LZ\.pack/.test(ui), 'Der aktuelle Stand liegt synchron im Speicher, ein älteres gzip überschreibt ihn nicht');
const cont = ui.slice(ui.indexOf("case 'continue'"), ui.indexOf("case 'continue'") + 700);
const load = ui.slice(ui.indexOf("case 'loadsave'"), ui.indexOf("case 'loadsave'") + 500);
ok(/abgebrochen: 'abgesagt'/.test(ui), 'Abgesagt bleibt im Stand abgebrochen und heißt in der Liste abgesagt');
ok(/e\.phase === 'abgesagt'\) return/.test(ui) && /ABGESAGT/.test(ui), 'Die abgesagte Ansicht zeigt keinen Abend');
const abs = ui.slice(ui.indexOf("if (e.phase === 'abgesagt')"), ui.indexOf("if (e.phase === 'abgesagt')") + 420);
ok(abs.indexOf('ABEND BEGINNEN') < 0 && abs.indexOf('class="vanm"') < 0, 'Die Absage-Ansicht enthält weder Abend-Beginn noch die Anmeldeliste');
ok(/function revealMap\(\) \{[\s\S]{0,280}draw\(\)/.test(ui), 'revealMap zeichnet die Karte in demselben Aufruf, nicht erst nach einem weiteren Klick');
ok(/renderAll\(\); revealMap\(\)/.test(cont), 'Fortsetzen zeichnet die Karte, nachdem das Startfenster zu ist');
ok(/renderAll\(\); revealMap\(\)/.test(load), 'Spielstand laden zeichnet die Karte, nachdem das Menü zu ist');
ok(/function mapCovered\(\)/.test(ui) && /if \(!covered && \(active \|\| PERF\.dirty\)\)/.test(ui), 'Die Schleife lässt die Karte aus, solange ein Fenster sie verdeckt – der Klick auf Fortsetzen reicht deshalb allein nicht');
const fresh = clockFace(1, 0, tickLen);
ok(fresh.day === 1 && fresh.time === '00:00', 'Neues Spiel ohne gelaufene Zeit bleibt Tag 1, 00:00');
console.log(fail ? 'HUDDAY: ' + fail + ' FEHLER' : 'HUDDAY: alles OK');
process.exit(fail ? 1 : 0);
