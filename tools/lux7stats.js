// v0.7 Kennzahlen: Luxus, Schätze, Raub/Beute, Tribut, Überraschungen: node tools/lux7stats.js [spiele] [tage]
const SIM = require('../web/sim.js'); const N = +(process.argv[2] || 6), D = +(process.argv[3] || 300);
const C = SIM.CATALOG, T = SIM.TREAS; const cats = {}; Object.values(C).forEach(i => cats[i.cat] = (cats[i.cat] || 0) + 1);
const cls = [...new Set(Object.values(C).filter(i => i.cls).map(i => i.cls))]; const gk = {}; Object.values(T).forEach(t => gk[t.gk] = (gk[t.gk] || 0) + 1);
console.log('Luxusgüter:', Object.keys(C).length, JSON.stringify(cats), '· Autoklassen:', cls.length, cls.join(', '));
console.log('Gang-Schätze:', Object.keys(T).length, '· pro Gang:', JSON.stringify(gk));
console.log('Entscheidungen gesamt:', Object.keys(SIM.DEC).length);
const tot = {}; const add = (k, v) => tot[k] = (tot[k] || 0) + (v || 0); const owned = {};
for (let s = 1; s <= N; s++) { const S = SIM.newGame(s * 7717); for (let d = 0; d < D; d++) SIM.tick(S);
  const st = S.stats; ['robs', 'tresRob', 'tresBack', 'auctions', 'pink', 'galas', 'peaceBought', 'incid'].forEach(k => add(k, st[k])); Object.entries(st.trib || {}).forEach(([k, v]) => add('trib_' + k, v));
  add('hotNow', SIM.chars(S).filter(c => c.st !== 'tot' && c.hot && c.hot.length).length); add('tresStolenNow', Object.keys(S.tres).filter(k => S.tres[k].h !== S.tres[k].o).length); add('tresTotal', Object.keys(S.tres).length);
  SIM.chars(S).forEach(c => c.items.forEach(k => owned[k] = 1)); }
console.log('Pro Spiel (' + D + ' Tage, Mittel aus ' + N + '):'); Object.entries(tot).forEach(([k, v]) => console.log('  ' + k.padEnd(16) + (v / N).toFixed(1)));
console.log('Verschiedene Luxusgüter im Besitz (alle Spiele):', Object.keys(owned).length, 'von', Object.keys(C).length);
