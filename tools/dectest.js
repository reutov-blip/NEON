// Prüft alle Entscheidungen: gen + jede Option direkt (ohne try/catch der Engine)
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */
const errs = {}, genOk = {}, runs = {};
for (let s = 1; s <= 10; s++) { /* v2.2.1: 10 statt 6 Seeds – mit 6 hing „nie erzeugt“ zu stark vom Zufallspfad ab */
  const S = SIM.newGame(s * 1237);
  for (let d = 0; d < 90; d++) {
    SIM.tick(S);
    if (d % 15 !== 14) continue;
    for (const pass of [0, 1]) { const sv = (S.hqb || []).map(h => h.lost); if (pass) (S.hqb || []).forEach(h => h.lost = h.lost || S.day);
    for (const k of Object.keys(SIM.DEC)) {
      const D = SIM.DEC[k]; let ctx;
      const data = { g: SIM.alive(S)[0].id, c: SIM.alive(S)[0].leader.cid, gut: d % 2 };
      try { ctx = D.gen(S, D.chain ? data : null); } catch (e) { (errs[k + ':gen'] = errs[k + ':gen'] || e.stack.split('\n').slice(0, 3).join(' | ')); continue; }
      if (!ctx) continue; genOk[k] = (genOk[k] || 0) + 1;
      if (typeof ctx.txt !== 'string' || ctx.txt.includes('undefined')) errs[k + ':txt'] = ctx.txt;
      D.opts.forEach((o, i) => { try { const m = o.f(S, ctx); runs[k] = (runs[k] || 0) + 1; if (typeof m !== 'string' || m.includes('undefined')) errs[k + ':opt' + i] = m; } catch (e) { errs[k + ':opt' + i] = e.stack.split('\n').slice(0, 3).join(' | '); } });
    }
    if (pass) (S.hqb || []).forEach((h, i) => h.lost = sv[i]); }
  }
}
const ks = Object.keys(SIM.DEC);
const per = {}; ks.forEach(k => { const g = SIM.DEC[k].gk; if (g) per[g] = (per[g] || 0) + 1; }); console.log('pro Gang:', JSON.stringify(per));
console.log('Entscheidungen:', ks.length, 'davon Ketten:', ks.filter(k => SIM.DEC[k].chain).length);
console.log('nie erzeugt:', ks.filter(k => !genOk[k]).join(', ') || '–');
console.log('Fehler:', Object.keys(errs).length); Object.entries(errs).forEach(([k, v]) => console.log(' ', k, '→', v));
// v0.9 t43u: Polizei- und Promi-Entscheidungen – Anzahl, Auslösung je Typ, Charakter-Neigung, Frequenz
{ let nf = 0; const F = m => { nf++; console.log('FEHL ' + m); };
  const cop = ks.filter(k => SIM.DEC[k].npc === 'cop'), vip = ks.filter(k => SIM.DEC[k].npc === 'vip');
  console.log('Polizei-Entscheidungen:', cop.length, '· Promi-Entscheidungen:', vip.length); if (cop.length < 40) F('zu wenige Polizei-Entscheidungen'); if (vip.length < 30) F('zu wenige Promi-Entscheidungen');
  const ng = cop.concat(vip).filter(k => !genOk[k]); console.log('Polizei/Promi nie erzeugt:', ng.map(k => SIM.DEC[k].t).join(', ') || '–'); if (ng.length > 6) F(ng.length + ' NPC-Entscheidungen nie erzeugt');
  // Neigung: integrer Beamter wählt seltener „dirty“ als ein korrupter
  const S = SIM.newGame(31); for (let d = 0; d < 30; d++) SIM.tick(S); const D = SIM.NDEC.COP[0]; let cl = 0, dr = 0;
  for (let i = 0; i < 60; i++) { S.cops.forEach(c => { c.integ = i % 2 ? 95 : 10; if (c.ab === 'eisern') c.ab = 'spuernase'; }); const x = SIM.ndCtx(S, 'cop', D); if (!x) continue; const a = D.o[x.ai].ai; if (i % 2 && a === 'dirty') dr++; if (!(i % 2) && a === 'dirty') cl++; }
  console.log('Kuvert-Entscheidung „behalten“: integre Beamte ' + dr + '/30, korrupte ' + cl + '/30'); if (!(cl > dr + 10)) F('Neigung nach Integrität greift nicht');
  // Frequenz über 200 Tage + Ticker/Lebenslauf
  const T = SC.at(SIM, 5, 200); const K = T.stats.npcDec || { cop: 0, vip: 0 };
  const share = (K.cop + K.vip) / T.stats.decisions; console.log('200 Tage: Entscheidungen gesamt ' + T.stats.decisions + ', Polizei ' + K.cop + ', Promi ' + K.vip + ' (' + Math.round(share * 100) + ' %)');
  if (!(K.cop >= 8 && K.vip >= 5 && share < 0.4)) F('Frequenz außerhalb des Ziels');
  const lv = T.cops.some(c => c.log.some(l => /: .+\./.test(l.t) && SIM.NDEC.COP.some(D => l.t.indexOf(D.t) === 0))) && T.vips.some(v => v.log.some(l => SIM.NDEC.VIP.some(D => l.t.indexOf(D.t) === 0)));
  if (!lv) F('Entscheidung fehlt im Lebenslauf'); else console.log('Lebenslauf: Entscheidungen bei Beamten und Promis eingetragen');
  console.log('NPC-Fehler: ' + nf); if (nf) process.exitCode = 1; }
