// v2.0: 15 Gangs (Holzfäller/Tannengrund, Kojoten/Glutwüste), Karte 44×35, Save-Migration v1.6 → v2.0, eindeutige Spitznamen,
// eingefrorene Titel Toter, Schulden/Rache enden mit dem Tod, Bilder (Porträts, Wappen, Orte, Reviere, Viertel, 156 Fahrzeuge),
// UI (Minimap raus, Routen-/Garage-Reiter), neue Stadt-Audienzen, Gang-Inhalte.   node tools/v20test.js
const SIM = require('../web/sim.js'); const fs = require('fs'); const zlib = require('zlib'); const path = require('path');
const GD = require('../web/gdec.js'), EVX = require('../web/evx.js'), LUX = require('../web/lux.js');
const WEB = path.join(__dirname, '../web'); const has = f => fs.existsSync(path.join(WEB, f));
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const NEU = ['Holzfäller', 'Kojoten'], HOME = { 'Holzfäller': 'Tannengrund', Kojoten: 'Glutwüste' };
// 1) neues Spiel
const S = SIM.newGame(11);
ok(S.gangs.length === 15, '15 Gangs zum Start (' + S.gangs.length + ')');
ok(SIM.W === 44 && SIM.H === 35 && S.cells.length === 44 * 35, 'Karte 44 × 35 = 1540 Felder');
NEU.forEach(nm => { const g = S.gangs.find(x => x.name === nm); ok(!!g, nm + ' vorhanden');
  if (g) { const c = S.cells[g.hq[1] * SIM.W + g.hq[0]]; ok(c && c.q === HOME[nm], nm + ': HQ in ' + HOME[nm]); ok(S.cells.filter(x => x.owner === g.id).length >= 8, nm + ': Startrevier ' + S.cells.filter(x => x.owner === g.id).length + ' Felder'); } });
const qs = new Set(S.cells.map(c => c.q).filter(Boolean)); ok(qs.has('Tannengrund') && qs.has('Glutwüste'), 'neue Viertel Tannengrund (Nord) und Glutwüste (Süd)');
const yT = S.cells.filter(c => c.q === 'Tannengrund').map(c => c.y), yG = S.cells.filter(c => c.q === 'Glutwüste').map(c => c.y);
ok(Math.max(...yT) < Math.min(...yG), 'Tannengrund liegt nördlich der Glutwüste');
// 2) 300 Tage
for (let i = 0; i < 300; i++) SIM.tick(S);
const live = Object.values(S.ch).filter(c => !c.died && c.inGang !== false && c.gang != null);
const nk = {}; live.forEach(c => { const k = c.nick; if (k) nk[k] = (nk[k] || 0) + 1; }); const dup = Object.keys(nk).filter(k => nk[k] > 1);
ok(dup.length === 0, 'Tag 300: Spitznamen eindeutig (' + Object.keys(nk).length + ' Lebende, Duplikate: ' + dup.slice(0, 3).join(', ') + ')');
const dead = Object.values(S.ch).filter(c => c.died); const lead = dead.filter(c => c.dRole);
ok(lead.length > 0 && lead.every(c => c.dRole.t), 'Tote behalten ihren Titel (eingefroren): ' + lead.length + ' mit dRole');
ok(dead.every(c => !c.rev), 'Rache/Schulden enden mit dem Tod (' + dead.length + ' Tote, offene: ' + dead.filter(c => c.rev).length + ')');
NEU.forEach(nm => { const g = S.gangs.find(x => x.name === nm); ok(g && (g.alive || (g.chron || []).length > 0), nm + ' spielt mit (Tag 300: ' + (g && g.alive ? S.cells.filter(x => x.owner === g.id).length + ' Felder' : 'aufgelöst') + ')'); });
// 3) Save-Migration
const O = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/save_v16_t60.json.gz'))).toString());
const own0 = O.cells.map(c => [c.x, c.y, c.owner, c.type]); const n0 = O.gangs.length;
SIM.migrate10(O);
ok(O.cells.length === 1540 && O.gangs.length === n0 + 2, 'Migration: 1144 → ' + O.cells.length + ' Felder, ' + n0 + ' → ' + O.gangs.length + ' Gangs');
ok(O.cells.every((c, i) => c.x === i % SIM.W && c.y === Math.floor(i / SIM.W)), 'Migration: Koordinaten stimmen');
const surv = own0.filter(([x, y, o, t]) => o >= 0 && t !== 'wald' && O.cells[(y + SIM.NY) * SIM.W + x].type !== 'wald');
const same = surv.filter(([x, y, o]) => O.cells[(y + SIM.NY) * SIM.W + x].owner === o).length;
ok(surv.length > 300 && same === surv.length, 'Migration: alte Besitzverhältnisse erhalten (' + same + '/' + surv.length + ' Gang-Felder, v2.0.1-Rand angepasst)');
{ const t0 = {}, t1 = {}; own0.forEach(([, , o]) => { if (o >= 0) t0[o] = (t0[o] || 0) + 1; }); O.cells.forEach(c => { if (c.owner >= 0 && c.owner < n0) t1[c.owner] = (t1[c.owner] || 0) + 1; }); const bad = Object.keys(t0).filter(k => Math.abs((t1[k] || 0) - t0[k]) > 2); ok(!bad.length, 'Migration: Gebietsgröße je Gang erhalten (±2)' + (bad.length ? ' ' + bad.join(',') : '')); }
ok((O.hqb || []).every(h => { const c = O.cells[h.y * SIM.W + h.x]; return c && O.hqb[c.hqi] === h; }), 'Migration: HQ-Gebäude verknüpft');
let err = null; try { for (let i = 0; i < 60; i++) SIM.tick(O); } catch (e) { err = e; } ok(!err, 'Migration: 60 Tage weiter ohne Fehler' + (err ? ' – ' + err.message : ''));
const O2 = JSON.parse(JSON.stringify(O)); SIM.migrate10(O2); ok(O2.cells.length === 1540 && O2.gangs.length === O.gangs.length, 'Migration ist idempotent');
// 4) Inhalte der neuen Gangs
NEU.forEach(nm => { ok((GD[nm] && Object.keys(GD[nm]).length >= 11), nm + ': ' + Object.keys(GD[nm] || {}).length + ' Gang-Events');
  ok(!!(EVX.GEV[nm] && EVX.MED[nm]), nm + ': Festival + Orden'); ok(Object.values(LUX).filter(x => x.gk === nm && x.cat === 'schatz').length >= 3, nm + ': 3 Gang-Schätze');
  ok(Object.values(SIM.BIZX || {}).some(x => x && x.gk === nm) || Object.values(SIM.BIZ).some(x => x.gk === nm), nm + ': Exklusiv-Geschäft'); });
const TX = SIM.TXT; ['Tannengrund', 'Glutwüste'].forEach(q => { const P = TX.POI[q] || []; ok(P.length >= 10, q + ': ' + P.length + ' Orte');
  const miss = P.filter(p => !has('img/poi/' + p.k + '.webp')); ok(!miss.length, q + ': alle Ortsbilder vorhanden' + (miss.length ? ' (fehlt ' + miss.map(p => p.k).join(',') + ')' : ''));
  ok(has('img/poi/' + TX.REVIERE[q].k + '.webp'), q + ': Revierbild ' + TX.REVIERE[q].k); });
ok(has('img/tannengrund.webp') && has('img/glutwueste.webp'), 'Viertelbilder Tannengrund/Glutwüste');
ok(has('img/poi/hq_13.webp') && has('img/poi/hq_14.webp'), 'HQ-Bilder Hollerbach-Hof / Fort Mirage');
ok(has('img/crest/c16.webp') && has('img/crest/c17.webp'), 'Wappen c16/c17');
const por = fs.readdirSync(path.join(WEB, 'img/por')); const cnt = p => por.filter(f => new RegExp('^' + p + '[mw]\\d').test(f)).length;
/* 2.6: gleiche Anzahl je Gang gilt nicht mehr – Mega-Update: jede Gang ≥ 30 neue Porträts über dem alten Bestand (POR0), Manifest = Dateien */
{ const W = {}; new Function('window', fs.readFileSync(path.join(WEB, 'por.js'), 'utf8'))(W); const bad = [], low = [];
  Object.keys(W.POR0).forEach(k => { const e = W.POR[k]; const c2 = x => por.filter(f => new RegExp('^g' + e[0] + x + '\\d').test(f)).length; const m = c2('m'), w = c2('w'); if (m !== e[1] || w !== e[2]) bad.push(k + ' ' + m + '/' + w + '≠' + e[1] + '/' + e[2]); const nu = e[1] + e[2] - W.POR0[k][0] - W.POR0[k][1]; if (nu < 30) low.push(k + ' ' + nu); });
  ok(!bad.length && !low.length && cnt('g13') >= 96 && cnt('g14') >= 96, 'Porträts: Manifest passt zu den Dateien, jede Gang ≥ 30 neue (g13 ' + cnt('g13') + ', g14 ' + cnt('g14') + ', g1 ' + cnt('g1') + ')' + (bad.length ? ' Abweichung: ' + bad.join(', ') : '') + (low.length ? ' zu wenig: ' + low.join(', ') : '')); }
// 5) Fahrzeuge + UI
const cars = Object.keys(LUX).filter(k => LUX[k].cat === 'auto'); const noimg = cars.filter(k => !has('img/cars/' + k + '.webp'));
ok(cars.length >= 156 && !noimg.length, cars.length + ' Fahrzeuge, alle mit Bild' + (noimg.length ? ' (fehlt ' + noimg.slice(0, 4).join(',') + ')' : ''));
const UI = fs.readFileSync(path.join(WEB, 'ui.js'), 'utf8'); const AUD = fs.readFileSync(path.join(WEB, 'audienz.js'), 'utf8');
ok(/Minimap entfernt/.test(UI), 'Minimap entfernt'); ok(/Routen/.test(UI) && /Garage/.test(UI), 'Reiter Routen + Garage');
ok(new Set(AUD.match(/k: 'st_[a-z0-9_]+'/g) || []).size >= 25, 'neue Stadt-Audienzen: ' + new Set(AUD.match(/k: 'st_[a-z0-9_]+'/g) || []).size);
ok(!/\bfilm\s*:|film:\s*'/.test(AUD), 'keine Filmkennzeichnungen (film-Felder) in Audienzen');
console.log((fail ? 'V20TEST: ' + fail + ' FEHLER' : 'V20TEST: alles ok') + ' (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
