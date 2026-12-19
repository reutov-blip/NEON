// Verteilung der Kriegsgründe (Kategorien aus echten Sim-Ursachen): node tools/warreasons.js [spiele] [tage]
const SIM = require('../web/sim.js'); const AR = process.argv.slice(2).filter(a => !a.startsWith('--')); const N = +(AR[0] || 10), D = +(AR[1] || 300); const C = {}; let n = 0; const ex = {};
for (let s = 1; s <= N; s++) { const S = SIM.newGame(s * 4441); for (let d = 0; d < D; d++) SIM.tick(S); S.wars.forEach(w => { const k = w.rk || 'intrige'; C[k] = (C[k] || 0) + 1; n++; (ex[k] = ex[k] || []).push(w.reason); }); }
console.log('Kriege:', n, '(' + (n / N).toFixed(1) + ' pro Spiel, ' + D + ' Tage)');
let max = 0; Object.entries(C).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => { max = Math.max(max, v / n); console.log((100 * v / n).toFixed(1).padStart(5) + ' %  ' + (SIM.GRV[k] || k).padEnd(26) + ' (' + v + ')  z. B. „' + ex[k][0] + '“'); });
console.log('Kategorien:', Object.keys(C).length, '· größter Anteil:', (100 * max).toFixed(1) + ' %', '· Hinterhalt:', (100 * (C.hinterhalt || 0) / n).toFixed(1) + ' %');
if (process.argv.includes('--strict') && (max > 0.2 || (C.hinterhalt || 0) / n > 0.2)) { console.error('FEHLER: ein Kriegsgrund dominiert'); process.exit(1); }
