/* NEON/SYNDIKAT v1.5 – Ären-Update: Balance & Takt
   Aufruf: node tools/balance15.js [Spiele=6] [Tage=400]
   Misst Ären (Wertung umkämpft?), Dekrete, Paten-Audienzen (v1.6 statt Tribunal), Nachfolge, Großprojekte, Kompromat, Kriegsziele, interne Events, Moral/Zusammenhalt, Ticker-Anteil.
   Exit-Code 1, wenn ein HART-Ziel verfehlt wird. */
const SIM = require('../web/sim.js');
const N = +(process.argv[2] || 6), D = +(process.argv[3] || 400);
const A = {}; const add = (k, v) => A[k] = (A[k] || 0) + (v || 0); const arr = {}; const push = (k, v) => (arr[k] = arr[k] || []).push(v);
for (let s = 1; s <= N; s++) {
  const S = SIM.newGame(s * 104729 + 7); let evN = 0, vN = 0; const pateDays = []; const seen = new Set();
  for (let d = 0; d < D; d++) { const e0 = S.evId; SIM.tick(S); S.events.filter(e => e.id > e0).forEach(e => { evN++; if (e.v13 || e.v15 || e.iev) vN++; });
    S.decisions.filter(x => x.npc === 'pate' && !seen.has(x.id)).forEach(x => { seen.add(x.id); pateDays.push(x.day); });
    if (s % 2 === 0) S.decisions.filter(x => !x.done && x.k === 'pate_aud').forEach(x => SIM.decide(S, x.id, Math.floor(Math.random() * (x.opts || [1]).length))); /* v1.6: jedes zweite Spiel antwortet ein „Spieler“ zufällig auf Audienzen (Rückschläge messbar), sonst Standardantwort */
    if (S.day === 150) { const al = SIM.alive(S); push('cash150', al.reduce((x, g) => x + g.money, 0) / al.length); } }
  const st = Object.assign({}, S.stats.v13 || {}); const s15 = S.stats.v15 || {}; for (const k in st) add(k, st[k]); for (const k in s15) add('g_' + k, s15[k]);
  add('wars', S.stats.wars || 0); push('vshare', vN / Math.max(1, evN));
  for (let i = 1; i < pateDays.length; i++) push('pateGap', pateDays[i] - pateDays[i - 1]);
  const al = SIM.alive(S); push('alive', al.length); const own = al.map(g => SIM.owned(S, g.id).length); push('topCell', Math.max(...own) / own.reduce((x, y) => x + y, 0));
  add('succ', S.gangs.reduce((x, g) => x + Math.max(0, (g.lh || []).length - 1), 0));
  const H = S.era.h || []; const ew = H.map(h => h.wn).filter(Boolean); push('eraWinRepeat', ew.length - new Set(ew).size); H.forEach(h => push('eraContest', (h.top || []).length));
  H.forEach(h => { if ((h.top || []).length >= 2) push('eraMargin', h.top[1][2] / Math.max(1, h.top[0][2])); });
  const mor = al.map(g => g.mor), coh = al.map(g => g.coh); const sd = L => { const m = L.reduce((a, b) => a + b, 0) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - m) * (b - m), 0) / L.length); };
  push('morSd', sd(mor)); push('cohSd', sd(coh)); push('cohMin', Math.min(...coh)); push('awG', al.reduce((x, g) => x + (g.aw || []).length, 0) / al.length);
  push('ievG', al.reduce((x, g) => x + ((g.iev || {}).n || 0), 0) / al.length / D * 100);
  push('projFin', (S.proj || []).filter(p => p.st === 'fertig').length);
}
const av = k => (arr[k] || []).reduce((x, y) => x + y, 0) / Math.max(1, (arr[k] || []).length); const pg = k => (A[k] || 0) / N;
const f = (v, n = 1) => (+v).toFixed(n); const rows = []; let hard = 0;
const chk = (name, v, lo, hi, isHard, unit) => { const ok = v >= lo && v <= hi; if (!ok && isHard) hard++; rows.push((ok ? '✓' : '✗') + (isHard ? ' [HART] ' : ' ') + name + ': ' + f(v, 2) + (unit || '') + '  (Ziel ' + lo + '–' + hi + ')'); };
console.log('v1.5 Balance – ' + N + ' Spiele × ' + D + ' Tage\n');
chk('Paten-Entscheidungen alle … Tage', av('pateGap'), 3, 5, true);
chk('Ären pro Spiel', pg('eras'), Math.floor(D / 50) - 1, Math.ceil(D / 50), true);
chk('Ära-Wertung umkämpft: Gangs mit ≥ 10 Punkten (Top 3)', av('eraContest'), 2, 3, true); chk('Abstand Zweiter/Erster (1 = Kopf an Kopf)', av('eraMargin'), 0.35, 0.95, false);
chk('Ära-Sieger wiederholt (pro Spiel)', av('eraWinRepeat'), 0, 3, false);
chk('Dekrete pro Ära', pg('dekret') / Math.max(1, pg('eras')), 0.75, 1.05, true);
/* v1.6: Paten-Audienzen statt Tribunal */
chk('Paten-Audienzen pro Spiel', pg('audStart'), D / 9, D / 3, true); chk('Audienzen: Rückschläge (Anteil)', pg('audBack') / Math.max(1, pg('audBack') + pg('audOk')), 0.03, 0.35, false);
chk('Audienzen: Spätfolgen eingetreten pro Spiel', pg('audLate'), 1, D / 6, true); chk('Audienzen: Tote pro Spiel', pg('audKill'), 0, 25, false);
chk('Nachfolgen pro Spiel (Anführer-Verlauf)', pg('succ'), 2, 40, true);
chk('Kompromat gesammelt pro Spiel', pg('kompN'), 12, 70, false); chk('Kompromat eingesetzt pro Spiel', pg('kompUse'), 6, 50, false);
chk('Kriegsziel erreicht inkl. Sieg & Siegfrieden (Anteil)', (pg('goalOk') + pg('goalWin') + pg('goalPeace')) / Math.max(1, pg('goals')), 0.22, 0.4, true);
chk('Großprojekte begonnen pro Spiel', pg('projStart'), 4, 24, false); chk('Großprojekte fertig (Ende)', av('projFin'), 3, Math.round(14 * D / 300), true); chk('Sabotage pro Spiel', pg('projSab'), 0.5, 15, false);
chk('Interne Gang-Events je Gang & 100 Tage', av('ievG'), 2, 5, true); chk('Auszeichnungen je Gang (Ende)', av('awG'), 5, 60, false);
chk('Moral: Streuung zwischen Gangs (SD)', av('morSd'), 2, 20, false); chk('Zusammenhalt: Streuung (SD)', av('cohSd'), 2, 20, false); chk('Zusammenhalt: Minimum am Ende', av('cohMin'), 15, 50, false);
chk('Kriege pro Spiel (' + D + ' T)', pg('wars'), 15, 70, false);
chk('Ticker-Anteil v1.3/v1.5-Meldungen', av('vshare'), 0, 0.15, true);
chk('Größte Gang Blockanteil (Snowball)', av('topCell'), 0, 0.3, true);
chk('Gangs am Ende lebend', av('alive'), 10, 16, true); /* v2.0: 15 Start-Gangs (+ Abspaltungen) */ chk('Ø Kasse Tag 150', av('cash150'), 50000, 120000, false, ' $');
console.log(rows.join('\n')); console.log('\nRoh: ' + JSON.stringify(Object.fromEntries(Object.entries(A).map(([k, v]) => [k, +(v / N).toFixed(1)]))));
console.log(hard ? '\nHARTE ZIELE VERFEHLT: ' + hard : '\nAlle harten Ziele erfüllt.'); process.exit(hard ? 1 : 0);
