// v2.0.1: Zusammenhängende Stadt – jedes Stadtfeld ist von jedem anderen nur über Stadtfelder erreichbar,
// Wald/Wüste liegen nur außen (am Kartenrand), nie zwischen Vierteln. Auch für migrierte v2.0-Spielstände. node tools/contigtest.js
const SIM = require('../web/sim.js'); const zlib = require('zlib'), fs = require('fs'), path = require('path');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const { W, H, NY, H0 } = SIM; const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const rim = c => c.type === 'wald', water = c => c.type === 'meer' || c.type === 'fluss', city = c => c && !rim(c) && !water(c);
function check(S, tag) { const C = (x, y) => SIM.cell(S, x, y);
  // 1) eine einzige Stadt-Komponente
  const cs = S.cells.filter(city); const seen = new Set([cs[0]]), st = [cs[0]];
  while (st.length) { const c = st.pop(); D4.forEach(([dx, dy]) => { const m = C(c.x + dx, c.y + dy); if (city(m) && !seen.has(m)) { seen.add(m); st.push(m); } }); }
  const cut = cs.filter(c => !seen.has(c)); ok(!cut.length, tag + ': alle ' + cs.length + ' Stadtfelder hängen zusammen' + (cut.length ? ' (abgeschnitten: ' + cut.slice(0, 5).map(c => c.x + '/' + c.y + ' ' + c.q).join(', ') + ')' : ''));
  // 2) Randfelder nur außen: jede Wald-/Wüsten-Gruppe berührt den Kartenrand, max. 4 Felder tief
  const edge = c => c.x === 0 || c.y === 0 || c.x === W - 1 || c.y === H - 1; const rs = new Set(), q = S.cells.filter(c => (rim(c) || c.type === 'meer') && edge(c)); q.forEach(c => rs.add(c));
  while (q.length) { const c = q.pop(); D4.forEach(([dx, dy]) => { const m = C(c.x + dx, c.y + dy); if (m && (rim(m) || m.type === 'meer') && !rs.has(m)) { rs.add(m); q.push(m); } }); }
  const inner = S.cells.filter(c => rim(c) && !rs.has(c)); ok(!inner.length, tag + ': kein Wald/Wüste als Insel in der Stadt' + (inner.length ? ' (' + inner.slice(0, 5).map(c => c.x + '/' + c.y).join(', ') + ')' : ''));
  const deep = S.cells.filter(c => rim(c) && Math.min(c.x, c.y, W - 1 - c.x, H - 1 - c.y) > 4); ok(!deep.length, tag + ': Rand höchstens 4 Felder tief (' + deep.length + ' tiefer)');
  // 3) kein Randfeld zwischen zwei Stadtfeldern
  const btw = S.cells.filter(c => rim(c) && ((city(C(c.x - 1, c.y)) && city(C(c.x + 1, c.y))) || (city(C(c.x, c.y - 1)) && city(C(c.x, c.y + 1)))));
  ok(!btw.length, tag + ': kein Wald-/Wüstenfeld zwischen Stadtfeldern' + (btw.length ? ' (' + btw.slice(0, 6).map(c => c.x + '/' + c.y + ' ' + c.q).join(', ') + ')' : ''));
  // 4) Randviertel liegen direkt an der Stadt, Wald/Wüste dahinter
  [['Tannengrund', 'Holzfäller', -1], ['Glutwüste', 'Kojoten', 1]].forEach(([qn, gn, dir]) => { const Q = cs.filter(c => c.q === qn);
    const touch = Q.filter(c => D4.some(([dx, dy]) => { const m = C(c.x + dx, c.y + dy); return city(m) && m.q !== qn; })).length;
    ok(Q.length >= 50 && touch >= 15, tag + ': ' + qn + ' (' + Q.length + ' Felder) grenzt direkt an die Stadt (' + touch + ' Grenzfelder)');
    const s2 = new Set([Q[0]]), st2 = [Q[0]]; while (st2.length) { const c = st2.pop(); D4.forEach(([dx, dy]) => { const m = C(c.x + dx, c.y + dy); if (city(m) && m.q === qn && !s2.has(m)) { s2.add(m); st2.push(m); } }); }
    ok(s2.size === Q.length, tag + ': ' + qn + ' ist ein zusammenhängendes Viertel (' + s2.size + '/' + Q.length + ')');
    const out = S.cells.filter(c => rim(c) && (dir < 0 ? c.y < NY : c.y >= NY + H0)); const kind = dir < 0 ? 'nadel' : 'wueste';
    ok(out.length > 20 && out.every(c => SIM.rimKind(c.x, c.y) === kind), tag + ': ' + (dir < 0 ? 'Nadelwald im Norden' : 'Wüste im Süden') + ' nur außen (' + out.length + ' Felder)');
    const named = S.cells.filter(c => c.q === qn && c.poi && !c.poi.blk); ok(named.length >= 11 && named.every(city), tag + ': ' + qn + ' – ' + named.length + ' Orte/HQ/Revier, alle in der Stadt');
    const g = S.gangs.find(x => x.name === gn); ok(g && city(C(g.hq[0], g.hq[1])) && C(g.hq[0], g.hq[1]).q === qn, tag + ': HQ der ' + gn + ' im ' + qn); }); }
[4242, 11, 22, 33, 7].forEach(sd => check(SIM.newGame(sd), 'Seed ' + sd));
// Migration eines v2.0-Spielstands (alte Lage mit Wüste/Wald zwischen den Vierteln)
const O = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/save_v20_t120.json.gz'))).toString());
const own0 = {}; O.cells.forEach(c => { if (c.owner >= 0) own0[c.owner] = (own0[c.owner] || 0) + 1; }); const keep0 = O.cells.map(c => [c.type, c.owner]);
SIM.migrate10(O); check(O, 'v2.0-Stand migriert');
const own1 = {}; O.cells.forEach(c => { if (c.owner >= 0) own1[c.owner] = (own1[c.owner] || 0) + 1; });
const dev = O.gangs.map(g => Math.abs((own1[g.id] || 0) - (own0[g.id] || 0))); ok(Math.max(...dev) <= 2, 'Migration: Gebietsgröße je Gang erhalten (max. Abweichung ' + Math.max(...dev) + ' Felder)');
const kept = O.cells.filter((c, i) => keep0[i][1] >= 0 && c.type !== 'wald' && c.owner === keep0[i][1]).length, both = O.cells.filter((c, i) => keep0[i][1] >= 0 && c.type !== 'wald').length;
ok(kept === both, 'Migration: Besitz auf allen weiter bestehenden Gang-Feldern erhalten (' + kept + '/' + both + ')');
['Tannengrund', 'Glutwüste'].forEach(q => { const P = SIM.TXT.POI[q].map(p => p.k); const have = P.filter(k => O.cells.some(c => c.poi && c.poi.k === k && city(c))).length; ok(have === P.length, 'Migration: ' + q + ' behält alle ' + P.length + ' Orte (' + have + ')'); });
ok(O.gangs.every(g => (g.biz || []).every(b => city(SIM.cell(O, b.x, b.y)))), 'Migration: keine Geschäfte auf Rand-Feldern');
{ const seen = {}, dd = []; O.cells.forEach(c => { if (!c.poi || c.poi.blk || c.hqi != null) return; const k = c.q + '|' + c.poi.k; const d = SIM.POI_IDX[c.poi.k]; if (d && d.lm) return; if (seen[k]) dd.push(c.poi.n); seen[k] = 1; }); ok(!dd.length, 'Migration: jeder Ort nur einmal pro Viertel' + (dd.length ? ' (doppelt: ' + dd.slice(0, 4).join(', ') + ')' : '')); }
{ const bad = O.cells.filter(c => { if (!c.poi || !c.poi.img) return false; const B = SIM.BLK_IDX[c.poi.k]; if (!B) return true; return (B.sub === 'wohn' || B.sub === 'markt' || B.sub === 'club') ? !['wohn', 'markt', 'club'].includes(c.type) : B.sub !== c.type; });
  const mk = {}; O.cells.forEach(c => { if (c.poi && c.poi.img) mk[c.poi.k] = (mk[c.poi.k] || 0) + 1; }); const dup = Object.keys(mk).filter(k => mk[k] > 1);
  const noimg = O.cells.filter(c => c.poi && c.poi.blk && !c.poi.img && city(c)).length;
  ok(!bad.length && !dup.length && !noimg, 'Migration: neue Straßenblöcke mit passendem, eindeutigem Motiv (falsch ' + bad.length + ', doppelt ' + dup.length + ', ohne Bild ' + noimg + ')'); }
const O2 = JSON.parse(JSON.stringify(O)); ok(!SIM.layoutMigrate(O2) && JSON.stringify(O2.cells) === JSON.stringify(O.cells), 'Migration ist idempotent');
let err = null; try { for (let i = 0; i < 40; i++) SIM.tick(O); } catch (e) { err = e; } ok(!err, 'Migrierter Stand läuft 40 Tage weiter' + (err ? ' – ' + err.message : ''));
console.log('\n' + (n - fail) + '/' + n + ' bestanden' + (fail ? ' – FEHLER ' + fail : '')); process.exit(fail ? 1 : 0);
