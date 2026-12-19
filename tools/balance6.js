const SIM = require('../web/sim.js'); const T = {}, A = {}, N = +(process.argv[2] || 8);
for (let s = 1; s <= N; s++) { const S = SIM.newGame(s * 7777); for (let d = 0; d < 300; d++) SIM.tick(S);
  S.gangs.forEach(g => { const k = g.pkey || g.name; if (!T[k]) { T[k] = 0; A[k] = 0; } if (g.alive) { T[k] += SIM.owned(S, g.id).length; A[k]++; } }); }
console.log(Object.keys(T).filter(k => A[k] !== undefined).map(k => k + ': Ø Blöcke ' + (T[k] / N).toFixed(1) + ' · lebt ' + A[k] + '/' + N).join('\n'));
