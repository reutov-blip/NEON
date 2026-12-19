// v0.8: Wirkung der Gott-Werkzeuge – Friedensstifter vs. Brandstifter vs. niemand. node tools/god8.js [spiele] [tage]
const SIM = require('../web/sim.js'); const N = +(process.argv[2] || 6), D = +(process.argv[3] || 200);
const PEACE = ['waffenstillstand', 'gipfel', 'hochzeit', 'geiseln', 'pater', 'feind', 'schulden', 'vermitteln'];
const CHAOS = ['oel', 'flagge', 'funke', 'erbegift', 'schatzraub', 'ausschalten', 'abfackeln', 'kopfgeld'];
function play(seed, set) { const S = SIM.newGame(seed); const use = {}, ok = {}; let red = 0;
  for (let d = 0; d < D; d++) { SIM.tick(S); if (!set) continue; const al = SIM.alive(S); if (al.length < 3) continue;
    const w = SIM.activeWars(S)[0]; let best = null; al.forEach(g => al.forEach(o => { if (g.id < o.id) { const t = SIM.tenOf(S, g.id, o.id); if (!best || t > best.t) best = { a: g.id, b: o.id, t }; } }));
    for (const id of set) { if (SIM.toolState(S, id).reason) continue; const pair = id === 'waffenstillstand' || id === 'vermitteln' || id === 'geiseln' ? (w ? { a: w.a, b: w.b } : best) : best; if (!pair) continue;
      const rich = al.slice().sort((x, y) => y.money - x.money)[0];
      const r = SIM.useTool(S, id, { gang: pair.a, gang2: pair.b, victim: pair.a, framed: pair.b, mode: 'frieden', mode2: 'hart', official: 'kommissar', claim: 'verrat', hearer: pair.a, subj: pair.b }); use[id] = (use[id] || 0) + 1; if (r.ok) { ok[id] = (ok[id] || 0) + 1; break; } } }
  return { wars: S.wars.length, dead: SIM.chars(S).filter(c => c.st === 'tot').length, alive: SIM.alive(S).length, use, ok, red: S.stats.redWed || 0, peace: S.stats.peaceTools || 0, pink: S.stats.pink || 0, galas: S.stats.galas || 0, auc: S.stats.auctions || 0 }; }
const R = {}; for (const [k, set] of [['niemand', null], ['Friedensstifter', PEACE], ['Brandstifter', CHAOS]]) { const A = { wars: 0, dead: 0, alive: 0, red: 0, use: {}, ok: {} };
  for (let s = 1; s <= N; s++) { const r = play(s * 977, set); A.wars += r.wars; A.dead += r.dead; A.alive += r.alive; A.red += r.red; Object.keys(r.use).forEach(i => { A.use[i] = (A.use[i] || 0) + r.use[i]; A.ok[i] = (A.ok[i] || 0) + (r.ok[i] || 0); }); }
  R[k] = A; console.log(k.padEnd(16), 'Kriege/Spiel', (A.wars / N).toFixed(1), '| Tote/Spiel', (A.dead / N).toFixed(0), '| Gangs am Ende', (A.alive / N).toFixed(1), A.red ? '| Rote Hochzeiten ' + A.red : '');
  if (set) console.log('   Einsätze (ok/gesamt):', Object.keys(A.use).map(i => i + ' ' + A.ok[i] + '/' + A.use[i]).join(', ')); }
const p = R.Friedensstifter.wars / Math.max(1, R.niemand.wars), c = R.Brandstifter.wars / Math.max(1, R.niemand.wars);
console.log('Frieden: ' + Math.round((1 - p) * 100) + ' % weniger Kriege · Chaos: ' + Math.round((c - 1) * 100) + ' % mehr Kriege');
