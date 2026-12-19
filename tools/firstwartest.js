// v1.2: Erster Krieg variiert – kein festes Paar (früher Kings – Zaren in ~50 % der Spiele)
const SIM = require('../web/sim.js');
const N = +process.argv[2] || 60; const P = {}, days = []; let F = 0; const fail = m => { F++; console.log('FEHL', m); };
for (let s = 1; s <= N; s++) { const S = SIM.newGame(s * 104729 + s); let fw = null;
  for (let d = 0; d < 40 && !fw; d++) { SIM.tick(S); if (S.wars.length) { const w = S.wars[0]; fw = [S.gangs[w.a].name, S.gangs[w.b].name].sort().join(' – '); days.push(w.start); } }
  P[fw || 'kein Krieg'] = (P[fw || 'kein Krieg'] || 0) + 1; }
const L = Object.entries(P).sort((a, b) => b[1] - a[1]);
console.log('Erster Krieg (' + N + ' Seeds):'); L.forEach(([k, v]) => console.log('  ' + k.padEnd(34) + String(v).padStart(3) + '  ' + (v / N * 100).toFixed(1) + ' %'));
days.sort((a, b) => a - b); const med = days[days.length >> 1]; const avg = days.reduce((a, b) => a + b, 0) / Math.max(1, days.length);
console.log('Paare: ' + L.length + ' · Tag Median ' + med + ' · Ø ' + avg.toFixed(1));
if (L[0][1] / N > 0.15) fail('Paar ' + L[0][0] + ' in ' + (L[0][1] / N * 100).toFixed(1) + ' % der Spiele (max. 15 %)');
if (L.length < 10) fail('nur ' + L.length + ' verschiedene Paare');
if (!(med >= 7 && med <= 14)) fail('erster Krieg Median Tag ' + med + ' (Ziel 7–14)');
if ((P['kein Krieg'] || 0) > N * 0.05) fail('zu viele Spiele ohne Krieg');
console.log(F ? 'FIRSTWARTEST FEHLER ' + F : 'FIRSTWARTEST: alles OK');
process.exit(F ? 1 : 0);
