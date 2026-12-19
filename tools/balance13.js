/* NEON/SYNDIKAT v1.3 – Paten-Update: Balance & Takt der neuen Mechaniken
   Aufruf: node tools/balance13.js [Spiele=6] [Tage=400]
   Misst Dynastien/Nachfolge, Ambitionen, Kompromat, Kriegsziele, Ären, Großprojekte und Paten-Entscheidungen.
   Exit-Code 1, wenn ein HART-Ziel verfehlt wird. */
const SIM = require('../web/sim.js');
const N = +(process.argv[2] || 6), D = +(process.argv[3] || 400);
const A = {}; const add = (k, v) => A[k] = (A[k] || 0) + (v || 0); const arr = {}; const push = (k, v) => (arr[k] = arr[k] || []).push(v);
for (let s = 1; s <= N; s++) {
  const S = SIM.newGame(s * 104729 + 7); let evN = 0, v13N = 0, lastE = 0, pateDays = [];
  for (let d = 0; d < D; d++) { const e0 = S.evId; SIM.tick(S); S.events.filter(e => e.id > e0).forEach(e => { evN++; if (e.v13) v13N++; });
    S.decisions.filter(x => x.npc === 'pate' && x.day === S.day && !x._seen).forEach(x => { x._seen = 1; pateDays.push(S.day); });
    if (S.day === 150) { const al = SIM.alive(S); push('cash150', al.reduce((x, g) => x + g.money, 0) / al.length); } }
  const st = S.stats.v13 || {}; for (const k in st) add(k, st[k]);
  add('wars', S.stats.wars || 0); push('v13share', v13N / Math.max(1, evN));
  for (let i = 1; i < pateDays.length; i++) push('pateGap', pateDays[i] - pateDays[i - 1]);
  const al = SIM.alive(S); push('alive', al.length); const own = al.map(g => SIM.owned(S, g.id).length); push('topCell', Math.max(...own) / own.reduce((x, y) => x + y, 0));
  const fm = al.map(g => g.fameT || 0); push('topFame', Math.max(...fm) / Math.max(1, fm.reduce((x, y) => x + y, 0)));
  push('dynMax', Math.max(...al.map(g => g.dyn ? g.dyn.gen : 1))); push('presMax', Math.max(...al.map(g => g.dyn ? g.dyn.pres : 0)));
  const ew = (S.era.h || []).map(h => h.wn); push('eraWinRepeat', ew.length - new Set(ew).size);
}
const av = k => (arr[k] || []).reduce((x, y) => x + y, 0) / Math.max(1, (arr[k] || []).length); const pg = k => (A[k] || 0) / N;
const f = (v, n = 1) => (+v).toFixed(n); const rows = []; let hard = 0;
const chk = (name, v, lo, hi, isHard, unit) => { const ok = v >= lo && v <= hi; if (!ok && isHard) hard++; rows.push((ok ? '✓' : '✗') + (isHard ? ' [HART] ' : ' ') + name + ': ' + f(v, 2) + (unit || '') + '  (Ziel ' + lo + '–' + hi + ')'); };
const succ = pg('succBlut') + pg('succFremd');
console.log('v1.3 Balance – ' + N + ' Spiele × ' + D + ' Tage\n');
chk('Paten-Entscheidungen alle … Tage', av('pateGap'), 3, 5.5, true);
chk('Nachfolgen pro Spiel', succ, 2, 25, true); chk('davon Blutlinie', pg('succBlut') / Math.max(0.01, succ), 0.15, 0.7, false);
chk('Nachfolgekrisen pro Spiel', pg('crisis'), 0.5, 6, false);
chk('Ambitionen neu pro Spiel', pg('ambN'), 20, 70, false); chk('Ambitionen Erfolgsquote', pg('ambOk') / Math.max(1, pg('ambOk') + pg('ambFail')), 0.25, 0.6, true);
chk('Kompromat gesammelt pro Spiel', pg('kompN'), 12, 60, false); chk('Kompromat eingesetzt pro Spiel', pg('kompUse'), 6, 40, false);
chk('Kriegsziel direkt erreicht (Anteil)', pg('goalOk') / Math.max(1, pg('goals')), 0.06, 0.3, false); chk('Kriegsziel erreicht inkl. Sieg (Anteil)', (pg('goalOk') + pg('goalWin')) / Math.max(1, pg('goals')), 0.1, 0.45, false); chk('Kriegsziel erreicht inkl. Sieg & Siegfrieden (Anteil, v1.4-Ziel 25–35 %)', (pg('goalOk') + pg('goalWin') + pg('goalPeace')) / Math.max(1, pg('goals')), 0.22, 0.38, true);
chk('Kriegsziele aufgegeben (Anteil)', pg('goalAb') / Math.max(1, pg('goals')), 0.02, 0.3, false);
chk('Ären pro Spiel', pg('eras'), Math.floor(D / 116), Math.ceil(D / 94), true); chk('Gang der Ära wiederholt (pro Spiel)', av('eraWinRepeat'), 0, 1.5, false);
chk('Großprojekte begonnen pro Spiel', pg('projStart'), 3, 16, false); chk('Großprojekte fertig pro Spiel', pg('projDone'), 2, 5, true);
chk('Sabotage pro Spiel', pg('projSab'), 0.5, 12, false);
chk('Kriege pro Spiel (' + D + ' T)', pg('wars'), 15, 60, false);
chk('Ticker-Anteil v1.3-Meldungen', av('v13share'), 0, 0.12, true, '');
chk('Größte Gang Blockanteil (Snowball)', av('topCell'), 0, 0.3, true); chk('Ruhm-Anteil der Ruhmreichsten', av('topFame'), 0, 0.35, false);
chk('Gangs am Ende lebend', av('alive'), 9, 13, true); chk('Ø Kasse Tag 150', av('cash150'), 50000, 120000, false, ' $');
chk('Max. Dynastie-Generationen', av('dynMax'), 1.5, 5, false);
console.log(rows.join('\n')); console.log('\nRoh: ' + JSON.stringify(Object.fromEntries(Object.entries(A).map(([k, v]) => [k, +(v / N).toFixed(1)]))));
console.log(hard ? '\nHARTE ZIELE VERFEHLT: ' + hard : '\nAlle harten Ziele erfüllt.'); process.exit(hard ? 1 : 0);
