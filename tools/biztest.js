// t58u/t59u: Gang-Geschäfte – Passung Ort↔Typ, Verteilung, Gang-Exklusivität, Charakter, echte Effekte, Migration. node tools/biztest.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
const B = SIM.BIZ, X = SIM.BIZX; const ks = Object.keys(B); const neu = Object.keys(X.BIZ).filter(k => X.BIZ[k].price);
ok(neu.length >= 35, ks.length + ' Geschäftstypen, davon ' + neu.length + ' neu (≥ 35)');
const G = {}; ks.filter(k => B[k].gk).forEach(k => { (G[B[k].gk] = G[B[k].gk] || []).push(B[k].name); }); const gn = Object.keys(X.GT);
ok(gn.every(n => (G[n] || []).length >= 2 && G[n].length <= 3), 'jede Gang hat 2–3 exklusive Einrichtungen: ' + gn.map(n => n + ' ' + (G[n] || []).length).join(', '));
ok(ks.every(k => B[k].desc && B[k].icon), 'jeder Typ hat Icon und aus den echten Effekten erzeugte Kurzinfo');
const R = { 50: { n: 0, c: {} }, 200: { n: 0, c: {} } }; let unfit = 0, excl = 0, dup = 0, per = {}, tot = 0; const SEEDS = [1, 2, 3, 4, 5];
for (const sd of SEEDS) { const S = SIM.newGame(sd); for (let d = 1; d <= 200; d++) { SIM.tick(S); if (d === 50 || d === 200) S.gangs.forEach(g => (g.biz || []).forEach(b => { R[d].n++; R[d].c[b.k] = (R[d].c[b.k] || 0) + 1; })); }
  S.gangs.forEach(g => { const seen = {}; (g.biz || []).forEach(b => { const c = SIM.cell(S, b.x, b.y); const d = B[b.k]; if (!d.hq && !SIM.bizFit(c, b.k)) unfit++; if (d.gk && d.gk !== (g.pkey || g.key)) excl++; if (seen[b.k]) dup++; seen[b.k] = 1;
    const P = per[g.name] = per[g.name] || { n: 0, fit: 0, ks: {} }; P.n++; P.ks[d.name] = (P.ks[d.name] || 0) + 1; const T = X.GT[g.pkey || g.key].split(' '); if (d.gk || (d.tg || []).some(t => T.includes(t))) P.fit++; }); }); }
for (const d of [50, 200]) { const top = Object.entries(R[d].c).sort((a, b) => b[1] - a[1]); const share = top[0][1] / R[d].n; const ib = ((R[d].c.imbiss || 0) + (R[d].c.barber || 0)) / R[d].n;
  console.log('Tag ' + d + ' (' + SEEDS.length + ' Partien, ' + R[d].n + ' Geschäfte, ' + top.length + ' Typen): ' + top.slice(0, 8).map(([k, n]) => B[k].name + ' ' + (100 * n / R[d].n).toFixed(1) + ' %').join(', '));
  ok(share <= 0.125, 'Tag ' + d + ': kein Typ > 12,5 % (max. ' + (100 * share).toFixed(1) + ' %)'); ok(ib < 0.1, 'Tag ' + d + ': Imbiss + Barbershop zusammen ' + (100 * ib).toFixed(1) + ' % (< 10 %)'); }
ok(unfit === 0, 'Passung Ort↔Typ: ' + unfit + ' Geschäfte an unpassenden Orten'); ok(excl === 0, 'Gang-Exklusivität: ' + excl + ' fremde Exklusiv-Einrichtungen'); ok(dup === 0, 'keine Gang mit doppeltem Typ (' + dup + ')');
const fr = Object.keys(per).map(n => [n, per[n].fit / per[n].n]); console.log('Anteil charakter-passender Einrichtungen: ' + fr.map(([n, f]) => n + ' ' + Math.round(f * 100) + ' %').join(', '));
ok(fr.every(([n, f]) => f >= 0.6), 'jede Gang hat überwiegend (≥ 60 %) zu Charakter/Revier passende Einrichtungen');
const dk = per.Docker; if (dk) { console.log('Docker: ' + Object.keys(dk.ks).join(', ')); ok(!dk.ks.Barbershop && Object.keys(dk.ks).some(n => /Container|Schmuggel|Boots|Hafen|Reederei|Spedition/.test(n)), 'Docker: Hafen-Einrichtungen, kein Barbershop'); }
// echte Effekte
{ const S = SIM.newGame(8); for (let d = 0; d < 30; d++) SIM.tick(S); const g = SIM.alive(S)[0]; g.biz = [{ k: 'tresor', x: 0, y: 0, lv: 1 }, { k: 'stunnel', x: 0, y: 0, lv: 2 }, { k: 'abhoer', x: 0, y: 0, lv: 3 }];
  ok(SIM.bfx(g, 'safe') === 1 + 1.5 && Math.abs(SIM.bfx(g, 'spy') - (0.4 * 1.5 + 1.2 * 2)) < 1e-9 && SIM.bfx(g, 'esc') === 1.5 * 1.5, 'Effekte addieren sich je Ausbaustufe (×1 / ×1,5 / ×2)');
  ok(SIM.bizIncOf({ k: 'dumschlag', lv: 3 }) === B.dumschlag.inc * 2, 'Einnahmen skalieren mit der Ausbaustufe'); }
{ let esc = 0; for (const sd of [1, 2, 3]) { const S = SIM.newGame(sd); for (let d = 0; d < 200; d++) SIM.tick(S); esc += S.stats.bizEsc || 0; } ok(esc > 0, 'Fluchtpunkte wirken: ' + esc + ' Festnahmen über Gang-Einrichtungen vereitelt (3 × 200 T)'); }
// Migration: alter Save voller Imbisse/Barbershops
{ const S = SC.at(SIM, 3, 120); let n0 = 0; S.gangs.forEach(g => (g.biz || []).forEach(b => { if (!B[b.k].hq) { b.k = n0 % 2 ? 'imbiss' : 'barber'; n0++; } })); delete S.bizV; SIM.migrate9(S);
  let com = 0, bad = 0, dd = 0; S.gangs.forEach(g => { const s = {}; (g.biz || []).forEach(b => { if (B[b.k].com) com++; if (!B[b.k].hq && !SIM.bizFit(SIM.cell(S, b.x, b.y), b.k)) bad++; if (s[b.k]) dd++; s[b.k] = 1; }); });
  ok(com === 0 && bad === 0 && dd === 0, 'Migration: ' + n0 + ' alte Imbisse/Barbershops → ' + S.stats.bizMig + ' umgewandelt, ' + S.stats.bizMigRm + ' entfernt; danach ' + com + ' Standard-Läden, ' + bad + ' unpassend, ' + dd + ' doppelt'); }
console.log(fail ? 'BIZTEST: ' + fail + ' FEHLER' : 'BIZTEST: alles OK'); process.exit(fail ? 1 : 0);
