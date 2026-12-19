// t60u: Charakter-Status-Stufen ohne Militär-/Mafia-Ränge. node tools/stufentest.js
const fs = require('fs'), path = require('path'); const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
const NEW = ['Niemand', 'Grünschnabel', 'Bekanntes Gesicht', 'Respektiert', 'Angesehen', 'Gefürchtet', 'Berüchtigt', 'Unantastbar', 'Mythos', 'Legende'];
ok(JSON.stringify(SIM.STUFEN.map(s => s[0])) === JSON.stringify(NEW), '10 neue Stufen: ' + SIM.STUFEN.map(s => s[0]).join(' → '));
ok(SIM.STUFEN.every((s, i) => s[1] === i * 100), 'à 100 Punkte, Stufe 10 = Legende');
const OLD = /\b(Straßenratte|Laufbursche|Haudegen|Frontmann|Capo|Schwergewicht|Unterwelt-Größe|Leutnant)\b/;
const OLDST = /Stufe \d+ · (Straßenratte|Laufbursche|Soldat|Haudegen|Frontmann|Capo|Schwergewicht|Unterwelt-Größe|Ikone)\b/;
// grep: Quelltexte (UI/Sim/Daten) – erlaubt nur die Migrationsliste STUFEN_OLD und ein Sportler-Spitzname („Schwergewicht Kwame Stone“, Boxer)
const W = path.join(__dirname, '../web'); let hits = [];
fs.readdirSync(W).filter(f => /\.(js|html|css)$/.test(f)).forEach(f => fs.readFileSync(path.join(W, f), 'utf8').split('\n').forEach((l, i) => { if (OLD.test(l) && !/STUFEN_OLD|Schwergewicht Kwame Stone/.test(l)) hits.push(f + ':' + (i + 1) + ' ' + l.match(OLD)[0]); }));
ok(!hits.length, 'grep: keine alten Statusnamen in web/ (' + hits.length + ')' + (hits.length ? ' ' + hits.slice(0, 5).join(' | ') : ''));
// Laufzeit: 250 Tage, alle Texte (Ticker, Lebensläufe, Karriere) prüfen
const S = SC.at(SIM, 31, 250); const txt = [];
S.events.forEach(e => txt.push(e.text || '')); Object.values(S.ch).forEach(c => { (c.bio || []).forEach(b => txt.push(b.t || '')); (c.car || []).forEach(x => txt.push(x[1] || '')); });
const bad = txt.filter(t => OLDST.test(t) || OLD.test(t)); ok(!bad.length, 'Simulation 250 T: ' + txt.length + ' Texte, ' + bad.length + ' mit alten Statusnamen' + (bad[0] ? ' – ' + bad[0].slice(0, 90) : ''));
const up = txt.filter(t => /Stufe \d+ · (Niemand|Grünschnabel|Bekanntes Gesicht|Respektiert|Angesehen|Gefürchtet|Berüchtigt|Unantastbar|Mythos|Legende)/.test(t)).length; ok(up > 0, up + ' Aufstiegs-Einträge mit neuen Namen (z. B. „Steigt auf: Stufe 5 · Angesehen“)');
// Migration alter Saves
const T = SIM.newGame(5); for (let d = 0; d < 20; d++) SIM.tick(T); const c = Object.values(T.ch)[0]; c.bio.push({ d: 3, t: 'Steigt auf: Stufe 6 · Capo (Kampf).' }); c.car = c.car || []; c.car.push([4, 'Aufstieg: Stufe 3 · Soldat']); T.events.push({ id: 99999, text: '„X“ (Kings) gilt jetzt auf der Straße als Schwergewicht.' }); delete T.stufV;
SIM.migrate9(T); ok(c.bio.slice(-1)[0].t === 'Steigt auf: Stufe 6 · Gefürchtet (Kampf).' && c.car.slice(-1)[0][1] === 'Aufstieg: Stufe 3 · Bekanntes Gesicht' && /als Berüchtigt/.test(T.events.slice(-1)[0].text), 'Save-Migration: Lebenslauf/Karriere/Ticker alter Saves umbenannt (' + T.stats.stufMig + ' Einträge)');
console.log(fail ? 'STUFENTEST: ' + fail + ' FEHLER' : 'STUFENTEST: alles OK'); process.exit(fail ? 1 : 0);
