const SIM = require('../web/sim.js'); const T = {}; let n = 0;
for (let s = 1; s <= 6; s++) { const S = SIM.newGame(s * 31337); for (let d = 0; d < 300; d++) SIM.tick(S);
  S.events.forEach(e => { const k = /^Belagerung/.test(e.text) ? 'Belagerung' : /stürmen|Fall von/.test(e.text) && e.title ? 'Gefallen' : /^Rückeroberung/.test(e.text) ? 'Rückeroberung' : /bauen .* aus \(/.test(e.text) ? 'Ausbau' : null; if (k) T[k] = (T[k] || 0) + 1; });
  (S.hqb || []).forEach(h => { T['lvl' + h.lvl] = (T['lvl' + h.lvl] || 0) + 1; if (h.lost) T.verlorenEnde = (T.verlorenEnde || 0) + 1; }); }
console.log('6 Seeds × 300 Tage', JSON.stringify(T));
const S = SIM.newGame(99); for (let d = 0; d < 300; d++) SIM.tick(S); S.events.filter(e => e.title === 'Hauptquartier gefallen!').slice(0, 2).forEach(e => console.log(SIM.TXT ? e.text : e.text));
const A = { sieg: 0, fall: 0, back: 0, up: 0, wars: 0 }; for (let s = 1; s <= 6; s++) { const S = SIM.newGame(s * 31337); let w = 0; for (let d = 0; d < 300; d++) { SIM.tick(S); w += SIM.activeWars(S).length; } Object.keys(S.hqSt).forEach(k => A[k] += S.hqSt[k]); A.wars += w / 300; }
console.log('Zähler', JSON.stringify(A));
