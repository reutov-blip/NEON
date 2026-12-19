// v1.1: Spielspaß-Playtest – lange Partien, Metriken zu Pacing, Stagnation, Late-Game, Ticker-Spam, toten Mechaniken.
// node tools/funtest.js [Seeds=12] [Tage=500] [--json out.json]
const SIM = require('../web/sim.js');
const N = +process.argv[2] || 12, D = +process.argv[3] || 500; const JO = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const BIGK = /krieg|kampf|putsch|verrat|coup|rache|gewalt/;
const R = []; const titles = {}; const evTypes = {}; const statsSum = {};
for (let s = 0; s < N; s++) {
  const seed = 1000 + s * 7919; const S = SIM.newGame(seed, {});
  const m = { seed, idleMax: 0, idleDays: 0, quietDays: 0, vis: 0, visMax: 0, big: [0, 0, 0], bigDays: [0, 0, 0], ph: [0, 0, 0], topChg: 0, top: [], alive: [], deaths: [0, 0, 0], born: [0, 0, 0], wars: [0, 0, 0], kills: [0, 0, 0], collapse: 0, rise: 0, tpl: {}, visT: {}, topShare: [], moneyShare: [] };
  let idle = 0, lastTop = -1; m.firstWar = 0; m.firstBig = 0; let ev0 = S.evId; const peak = {}; const g0 = new Set(SIM.alive(S).map(g => g.id));
  for (let d = 1; d <= D; d++) {
    SIM.tick(S); const P = d <= 150 ? 0 : d <= 300 ? 1 : 2; m.ph[P]++;
    const today = S.events.filter(e => e.day === S.day && !e.secret);
    const vis = today.filter(e => e.prio >= 1 && !e.secret); m.vis += vis.length; m.visMax = Math.max(m.visMax, vis.length);
    vis.forEach(e => { m.visT[e.type] = (m.visT[e.type] || 0) + 1; const k = String(e.text || '').replace(/\{g\d+\}/g, 'G').replace(/„[^“]*“/g, 'N').replace(/\d[\d.]*/g, '#').slice(0, 34); m.tpl[k] = (m.tpl[k] || 0) + 1; });
    today.forEach(e => { evTypes[e.type] = (evTypes[e.type] || 0) + 1; });
    const nb = S.news.filter(n => n.day === S.day); nb.forEach(n => { titles[n.title] = (titles[n.title] || 0) + 1; });
    if (!m.firstWar && (S.wars || []).length) m.firstWar = d; if (!m.firstBig && nb.length) m.firstBig = d;
    m.big[P] += nb.length; if (nb.length) m.bigDays[P]++;
    const hot = nb.length || today.some(e => e.prio >= 2 && BIGK.test(e.type || ''));
    if (hot) idle = 0; else { idle++; m.idleDays++; } m.idleMax = Math.max(m.idleMax, idle);
    if (!nb.length && !today.some(e => e.prio >= 2)) m.quietDays++;
    const al = SIM.alive(S); const cs = al.map(g => [g.id, SIM.owned(S, g.id).length, g.money]); cs.sort((a, b) => b[1] - a[1]);
    const tot = cs.reduce((x, c) => x + c[1], 0) || 1, mt = cs.reduce((x, c) => x + Math.max(0, c[2]), 0) || 1;
    if (cs[0] && cs[0][0] !== lastTop) { if (lastTop >= 0) m.topChg++; lastTop = cs[0][0]; }
    cs.forEach(([id, n]) => { const p = peak[id]; if (!p || n > p.n) peak[id] = { n, d, coll: 0 }; else if (!p.coll && p.n >= 30 && n <= p.n * 0.5) { p.coll = 1; m.collapse++; } });
    al.forEach(g => { if (!g0.has(g.id)) { g0.add(g.id); m.born[P]++; } });
    if (d % 50 === 0) { m.top.push(cs[0] ? +(100 * cs[0][1] / tot).toFixed(1) : 0); m.alive.push(al.length); m.moneyShare.push(+(100 * Math.max(...cs.map(c => Math.max(0, c[2]))) / mt).toFixed(1)); }
    m.wars[P] += SIM.activeWars ? SIM.activeWars(S).length : 0;
  }
  m.deathsTotal = S.gangs.filter(g => !g.alive).length; m.v11 = S.stats.v11 || {}; m.elec = (S.elecHist || []).length; m.elecLaw = (S.elecHist || []).filter(x => x.law).length; m.press = SIM.alive(S).map(g => Math.round(SIM.pressOf ? SIM.pressOf(g) : 0));
  // Aufsteiger: Gang, die nach Tag 250 neu entstand oder von ≤ 8 auf ≥ 25 Blocks wuchs
  m.lateNew = m.born[2]; m.stats = { hs: S.stats.hs, cv: S.stats.cv, putsch: S.stats.ev.putsch || 0, pl: S.player };
  Object.entries(S.stats.hs || {}).forEach(([k, v]) => { if (typeof v === 'number') statsSum['hs.' + k] = (statsSum['hs.' + k] || 0) + v; });
  Object.entries(S.stats.cv || {}).forEach(([k, v]) => { if (typeof v === 'number') statsSum['cv.' + k] = (statsSum['cv.' + k] || 0) + v; });
  const tp = Object.entries(m.tpl).sort((a, b) => b[1] - a[1]); m.tplTop = tp.slice(0, 6); m.tplN = tp.length; delete m.tpl;
  R.push(m); process.stderr.write('Seed ' + seed + ' fertig\n');
}
const av = f => (R.reduce((s, m) => s + f(m), 0) / R.length);
const f1 = x => (+x).toFixed(1);
console.log('SPIELSPASS-PLAYTEST ' + N + ' Seeds × ' + D + ' Tage');
console.log('Ticker sichtbar (prio≥1) Ø/Tag', f1(av(m => m.vis / D)), '· max/Tag Ø', f1(av(m => m.visMax)));
console.log('Titelseiten je 30 Tage – früh(1–150) / mitte(151–300) / spät(301–' + D + '):', [0, 1, 2].map(P => f1(av(m => 30 * m.big[P] / Math.max(1, m.ph[P])))).join(' / '));
console.log('Tage mit Titelseite % – früh/mitte/spät:', [0, 1, 2].map(P => f1(av(m => 100 * m.bigDays[P] / Math.max(1, m.ph[P])))).join(' / '));
console.log('Längste Flaute (Tage ohne Titelseite/Höhepunkt) Ø', f1(av(m => m.idleMax)), '· max', Math.max(...R.map(m => m.idleMax)), '· Flaute-Tage %', f1(av(m => 100 * m.idleDays / D)));
console.log('Ruhige Tage (nichts mit prio≥2) %', f1(av(m => 100 * m.quietDays / D)));
console.log('Wechsel an der Spitze (Blocks) Ø', f1(av(m => m.topChg)), '· Imperiums-Zerfall (≥30 Blocks → −50 %) Ø', f1(av(m => m.collapse)));
console.log('Top-Gang Block-Anteil % je 50 Tage (Ø):', R[0].top.map((_, i) => f1(av(m => m.top[i]))).join(' '));
console.log('Top-Gang Geld-Anteil % je 50 Tage (Ø):', R[0].moneyShare.map((_, i) => f1(av(m => m.moneyShare[i]))).join(' '));
console.log('Lebende Gangs je 50 Tage (Ø):', R[0].alive.map((_, i) => f1(av(m => m.alive[i]))).join(' '));
console.log('Neue Gangs früh/mitte/spät Ø:', [0, 1, 2].map(P => f1(av(m => m.born[P]))).join(' / '), '· untergegangen Ø', f1(av(m => m.deathsTotal)));
console.log('Laufende Kriege Ø je Tag früh/mitte/spät:', [0, 1, 2].map(P => f1(av(m => m.wars[P] / Math.max(1, m.ph[P])))).join(' / '));
const vt = {}; R.forEach(m => Object.entries(m.visT).forEach(([k, v]) => vt[k] = (vt[k] || 0) + v)); const vtot = Object.values(vt).reduce((a, b) => a + b, 0);
console.log('Ticker-Anteile (Top 10):', Object.entries(vt).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + ' ' + f1(100 * v / vtot) + '%').join(' · '));
console.log('Häufigste Satzanfänge (Seed 1):', R[0].tplTop.map(([k, v]) => '„' + k + '…“ ×' + v).join(' | '));
console.log('Titelseiten nach Titel (Summe):', Object.entries(titles).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(' · '));
console.log('Coup-/Konvoi-Zähler (Summe):', Object.entries(statsSum).filter(([k]) => !/amt|inc|base|lost|net|loot|laund/.test(k)).map(([k, v]) => k + '=' + Math.round(v)).join(' '));
console.log('Selten/nie (Summe ≤ ' + N + '):', Object.entries(statsSum).filter(([k, v]) => v <= N && !/amt|inc|base|lost|net/.test(k)).map(([k, v]) => k + '=' + v).join(' ') || '–');
console.log('Erster Krieg Ø Tag', f1(av(m => m.firstWar || D)), '· erste Titelseite Ø Tag', f1(av(m => m.firstBig || D)), '· ohne Krieg in 60 T:', R.filter(m => !m.firstWar || m.firstWar > 60).length + '/' + N);
console.log('v1.1 Krisen/Übernahmen/neue Gangs Ø:', f1(av(m => (m.v11 || {}).krise || 0)), '/', f1(av(m => (m.v11 || {}).schluck || 0)), '/', f1(av(m => (m.v11 || {}).neu || 0)), '· Wahlen Ø', f1(av(m => m.elec || 0)), '(Law & Order ' + f1(av(m => m.elecLaw || 0)) + ')', '· Presse-Spanne Ende', R.map(m => m.press ? Math.min(...m.press) + '…' + Math.max(...m.press) : '').slice(0, 4).join(' '));
if (JO) require('fs').writeFileSync(JO, JSON.stringify({ R, titles, evTypes, statsSum }, null, 1));
