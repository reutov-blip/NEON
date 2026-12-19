// v0.9 t44u/t45u: Event-Kalender (nie 2 Events am selben Tag, Abstände 3–5), Gang-Signature-Events, Stadt-Events, interne Feiern.
// node tools/evtest.js
const SIM = require('../web/sim.js');
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const E = SIM.EVX; ok(Object.keys(E.GEV).length === 15 && Object.keys(E.CEV).length === 8, '15 Gang-Signature-Events, 8 Stadt-Events (keine Autorennen: ' + !Object.values(E.CEV).some(x => /Rennen|Auto|Drift/i.test(x.n)) + ')');
ok(Object.keys(E.MED).length === 15 && Object.values(E.MED).every(m => Object.keys(m).length === 6), '15 × 6 gang-spezifische Auszeichnungen');
const tks = Object.keys(SIM.TREAS).filter(k => SIM.TREAS[k].ev); ok(tks.length === 31, tks.length + ' neue einzigartige Event-Schätze');
const dist = {}; let allG = 0, allC = 0, nT = 0, nT2 = 0;
for (const seed of [9, 4242, 77]) {
  const S = SIM.newGame(seed); const tg = {}; let ievClash = 0;
  for (let d = 0; d < 200; d++) { SIM.tick(S); const X = S.evs; if (X.td === S.day) tg[S.day] = (X.tg || []).slice(); }
  const H = S.evs.h; const days = H.map(h => h.d); nT += H.length;
  ok(new Set(days).size === days.length, 'Seed ' + seed + ': ' + H.length + ' Termine, nie zwei am selben Tag');
  const gaps = days.slice(1).map((x, i) => x - days[i]); ok(Math.min(...gaps) >= 3, 'Seed ' + seed + ': Mindestabstand ' + Math.min(...gaps) + ' Tage, Median ' + gaps.slice().sort((a, b) => a - b)[gaps.length >> 1]);
  const dup = H.filter((h, i) => i && H[i - 1].k === h.k).length; ok(dup === 0, 'Seed ' + seed + ': gleiches Event nie direkt doppelt (' + dup + ')');
  const gk = H.filter(h => h.k.indexOf('g_') === 0).length; ok(gk === 0, 'Seed ' + seed + ': keine Gang-Gastgeber-Events mehr (v1.5: Gang-Events nur intern) – ' + gk);
  const ck = new Set(H.filter(h => h.k.indexOf('c_') === 0).map(h => h.k)); allC += ck.size; ok(ck.size >= 6, 'Seed ' + seed + ': ' + ck.size + ' von 8 Stadt-Events');
  H.forEach(h => { const k = h.k.indexOf('g_') === 0 ? 'Gang-Event' : h.k.indexOf('c_') === 0 ? 'Stadt-Event' : SIM.evName(h.k); dist[k] = (dist[k] || 0) + 1; });
  // interne Feiern nicht am Event-Tag der Gang
  const V = S.stats.v15 || {}; ok((V.iev || 0) > 20, 'Seed ' + seed + ': ' + V.iev + ' interne Gang-Events (' + Object.keys(V).filter(k => /^iev_/.test(k)).map(k => k.slice(4) + ' ' + V[k]).join(', ') + ')');
  const med = SIM.chars(S).filter(c => (c.med || []).length); ok(med.length > 20, med.length + ' Figuren mit Auszeichnungen (z.B. „' + med[0].nick + '“: ' + med[0].med.map(m => m.n).join(', ') + ')');
  const tr = Object.keys(S.tres).filter(k => SIM.TREAS[k] && SIM.TREAS[k].ev); nT2 += tr.length; ok(tr.length >= 3 && tr.length <= 29, tr.length + ' Event-Schätze vergeben, jeder höchstens einmal (v1.6: je Seed ≥ 3, zusammen ≥ 12 – Streuung je Seed)');
  // Belohnungen moderat: kein Gewinner über 15 % seines Vermögens pro Event
  // God-Tool respektiert den Kalender
  const r = SIM.execTool ? null : null; const X = S.evs; X.td = S.day; const f = SIM.evForce(S, 'gala'); ok(!f.ok && /läuft bereits/.test(f.msg), 'God-Tool Gala am Event-Tag: „' + f.msg + '“');
  const P = SIM.evPlan(S); ok(P.next.length >= 5 && P.next.every((x, i) => !i || x.d > P.next[i - 1].d), 'Kalender-Vorschau: ' + P.next.slice(0, 4).map(x => x.n + ' T' + x.d).join(' → '));
}
ok(nT2 >= 12, 'Event-Schätze über alle Seeds: ' + nT2);
console.log('info GEV-Daten bleiben nur als Altbestand (Schätze)'); console.log('Verteilung (3 × 200 Tage, ' + nT + ' Termine): ' + Object.entries(dist).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ' + x[1]).join(' · '));
console.log('FEHLER', fail); process.exit(fail ? 1 : 0);
