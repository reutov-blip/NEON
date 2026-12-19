/* NEON/SYNDIKAT v0.9 – Gesamt-Balance-Messung
   Aufruf: node tools/balance9.js [Spiele=12] [Tage=300]
   Misst N Spiele × T Tage und prüft dokumentierte Zielkorridore (✓ / ✗). Exit-Code 1, wenn ein HART-Ziel verfehlt wird. */
const SIM = require('../web/sim.js');
const N = +(process.argv[2] || 12), D = +(process.argv[3] || 300);
const sum = {}; const add = (k, v) => sum[k] = (sum[k] || 0) + (v || 0);
const dur = { 1: [], 2: [], 3: [], 4: [] }, res = {}, bossK = { tot: 0, noWar: 0, preWar: 0, list: [] };
const lvlEnd = new Array(11).fill(0); const alv = [0, 0, 0, 0, 0, 0];
const lvT = Array.from({ length: 10 }, () => []); let pstN = 0, trN = 0, trK = {}, synd = 0, imp = 0, gAll = 0; let gDays = 0, jailDays = 0, minus = 0, gEnd = 0;
for (let s = 1; s <= N; s++) {
  const S = SIM.newGame(s * 7919 + 13); const pend = [];
  for (let d = 0; d < D; d++) {
    const deadBefore = new Set(SIM.chars(S).filter(c => c.st === 'tot').map(c => c.id));
    SIM.tick(S);
    SIM.chars(S).forEach(c => { if (c.st !== 'tot' || deadBefore.has(c.id) || c.killer == null) return; const k = S.ch[c.killer]; if (!k) return;
      const g = S.gangs[c.gang]; if (!g || k.gang < 0 || k.gang === c.gang) return; if (c.role !== 'boss' && g.leader.cid !== c.id) return;
      bossK.tot++; const was = (S.wars || []).some(w => !w.result && w.start < S.day && SIM.warBetween(S, c.gang, k.gang) === w); if (was) bossK.preWar++; else pend.push({ a: c.gang, b: k.gang, d: S.day, n: c.nick }); });
    for (let i = pend.length - 1; i >= 0; i--) { const p = pend[i]; if (S.day - p.d < 2) continue; pend.splice(i, 1); const ga = S.gangs[p.a], gb = S.gangs[p.b]; if (!ga.alive || !gb.alive) continue;
      const ok = S.wars.some(w => w.start >= p.d && ((w.A.includes(p.a) && w.B.includes(p.b)) || (w.B.includes(p.a) && w.A.includes(p.b)))) || SIM.warBetween(S, p.a, p.b); if (!ok) { bossK.noWar++; bossK.list.push('Spiel ' + s + ' Tag ' + p.d + ' „' + p.n + '“'); } }
    SIM.alive(S).forEach(g => { gDays++; const b = S.ch[g.leader.cid]; if (b && b.st === 'knast') jailDays++; });
  }
  const st = S.stats; ['wars', 'talks', 'talksOk', 'cease', 'coups', 'vize', 'vizeBack', 'pink', 'vipSign', 'vipWar', 'vipDead', 'vipDead_gewalt', 'vipDead_natur', 'vipJail', 'vipWound', 'vipComeback', 'vipWar2', 'peaceBought', 'bail', 'grollWar', 'bossWar', 'escapes', 'galas', 'raids', 'alUp'].forEach(k => add(k, st[k]));
  S.wars.forEach(w => { if (!w.result) return; res[w.result] = (res[w.result] || 0) + 1; dur[w.maxLvl].push(w.end - w.start); });
  const al = SIM.alive(S); gEnd += al.length; al.forEach(g => { lvlEnd[SIM.gLvl(g) + 1]++; if (g.money < 0) minus++; });
  for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) alv[SIM.alOf(S, al[i].id, al[j].id) || 0]++;
  add('legend', SIM.chars(S).filter(c => c.st !== 'tot' && SIM.isLegend && SIM.isLegend(c)).length);
  add('ultra', SIM.chars(S).filter(c => c.st !== 'tot' && c.items.some(k => SIM.CATALOG[k] && SIM.CATALOG[k].ultra)).length);
  add('exBiz', al.reduce((n, g) => n + (g.biz || []).filter(b => SIM.BIZ[b.k] && SIM.BIZ[b.k].gk).length, 0));
  S.gangs.forEach(g => { gAll++; const D0 = g.lvlD || {}; for (let l = 0; l < 10; l++) if (D0[l] != null && D0[l] > 1) lvT[l].push(D0[l]); if ((g.pstA || []).length) pstN += g.pstA.length; if (D0[8] != null) synd++; if (D0[9] != null) imp++; (g.troph || []).forEach(t => { trN++; trK[t.k] = (trK[t.k] || 0) + 1; }); });
  { const tot = al.reduce((a, g) => a + SIM.trophCnt(g), 0); add('trTop', tot ? Math.max(...al.map(g => SIM.trophCnt(g))) / tot : 0); add('trHat', st.hattrick); add('trRep', st.trRepeat); add('trBonR', (st.trBonR || 0) / Math.max(1, al.length)); add('trMoney', st.trMoney); add('incAll', st.incAll); add('evErs', st.evErs); add('evBack', st.evTresBack);
    al.forEach(g => (g.troph || []).forEach(t => add('tier' + SIM.trTier(t.cnt || 1), 1))); }
  add('blackout', S.city.blackout !== undefined ? 1 : 0);
}
const pg = k => (sum[k] || 0) / N; const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; const f1 = x => x.toFixed(1);
const out = []; const T = []; const chk = (name, val, lo, hi, hard) => { const ok = val >= lo && val <= hi; T.push({ name, val, lo, hi, ok, hard }); };
out.push('BALANCE v0.9 · ' + N + ' Spiele × ' + D + ' Tage');
out.push('KRIEGE  ' + f1(pg('wars')) + '/Spiel · Ergebnisse ' + JSON.stringify(res) + ' · Groll-Kriegserklärungen ' + f1(pg('grollWar')) + '/Spiel · Anführer-Rache-Kriege ' + f1(pg('bossWar')) + '/Spiel');
out.push('KRIEGSDAUER nach höchster Eskalationsstufe (Ø Tage · Median · n):');
[1, 2, 3, 4].forEach(l => { const a = dur[l].slice().sort((x, y) => x - y); out.push('  ' + SIM.WAR_LVL[l].padEnd(14) + f1(avg(a)).padStart(6) + ' · ' + (a.length ? a[a.length >> 1] : 0) + ' · n=' + a.length); });
out.push('ANFÜHRER-MORDE durch Feind-Gang: ' + bossK.tot + ' (davon im laufenden Krieg ' + bossK.preWar + ') · ohne folgende Kriegserklärung: ' + bossK.noWar + (bossK.list.length ? ' → ' + bossK.list.slice(0, 5).join(', ') : ''));
out.push('GANG-STUFEN am Ende (1–10): ' + lvlEnd.slice(1).join(' / ') + ' · lebende Gangs Ø ' + f1(gEnd / N) + ' · im Minus ' + f1(100 * minus / Math.max(1, gEnd)) + ' %');
out.push('DIPLOMATIE Paare je Stufe 0–5 (Ende, Summe): ' + alv.join(' / ') + ' · Aufstiege ' + f1(pg('alUp')) + '/Spiel');
out.push('VIZE  Regentschaften ' + f1(pg('vize')) + ' · Rückgaben ' + f1(pg('vizeBack')) + ' · Putsche ' + f1(pg('coups')) + ' · Boss-Tage in Haft ' + f1(100 * jailDays / gDays) + ' % · Kautionen ' + f1(pg('bail')));
out.push('SONST  Legenden ' + f1(pg('legend')) + ' · Ultra-Besitzer ' + f1(pg('ultra')) + ' · Exklusiv-Geschäfte ' + f1(pg('exBiz')) + ' · Pink-Slip ' + f1(pg('pink')) + ' · Promi-Verträge ' + f1(pg('vipSign')) + ' · Bieterkriege ' + f1(pg('vipWar')));
chk('Kriege pro Spiel', pg('wars'), 12, 40);
chk('Anführer-Morde ohne Kriegserklärung', bossK.noWar, 0, 0, 1);
chk('Stromausfall-Zustand im Spielstand', sum.blackout || 0, 0, 0, 1);
chk('Groll-Kriegserklärungen pro Spiel', pg('grollWar'), 4, 22);
chk('Ø Dauer Scharmützel (Tage)', avg(dur[1]), 5, 30);
chk('Dauer sinkt mit Eskalation (Scharmützel > Fehde > Totaler Krieg)', avg(dur[1]) > avg(dur[2]) && avg(dur[2]) > avg(dur[4]) ? 1 : 0, 1, 1);
chk('Boss-Tage in Haft (%)', 100 * jailDays / gDays, 5, 25);
chk('Lebende Gangs am Ende', gEnd / N, 7, 14);
chk('Gangs im Minus (%)', 100 * minus / Math.max(1, gEnd), 0, 15);
chk('Putsche pro Spiel', pg('coups'), 1, 12);
chk('Promi-Verträge pro Spiel', pg('vipSign'), 3, 40);
const med = a => { if (!a.length) return '–'; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
out.push('PRESTIGE  Stufe: Ø erreicht pro Spiel · Median-Tag des Aufstiegs (nur Aufstiege während des Spiels)');
for (let l = 1; l < 10; l++) out.push('  L' + (l + 1) + ' ' + SIM.GSTUFEN[l][0].padEnd(14) + ' ' + f1(lvT[l].length / N).padStart(5) + ' × · Median Tag ' + med(lvT[l]));
out.push('  Syndikat erreicht: ' + f1(100 * synd / gAll) + ' % der Gangs · Imperium: ' + f1(100 * imp / gAll) + ' % · Prestige-Schätze/Spiel ' + f1(pstN / N));
out.push('EVENTS  Trophäen pro 200 Tage: ' + f1(trN / N * 200 / D) + ' (' + Object.keys(trK).map(k => k + ' ' + f1(trK[k] / N * 200 / D)).join(' · ') + ')');
chk('Syndikat-Anteil der Gangs (%)', 100 * synd / gAll, 3, 35);
chk('Imperium-Anteil der Gangs (%)', 100 * imp / gAll, 0, 12);
out.push('TROPHÄEN-STUFEN (t48u–t50u)  Ende Ø/Spiel: Bronze ' + f1(pg('tier0')) + ' · Silber ' + f1(pg('tier1')) + ' · Gold ' + f1(pg('tier2')) + ' · Kristall ' + f1(pg('tier3')) + ' · Wiederholungssiege ' + f1(pg('trRep')) + ' · Dynastien ' + f1(pg('trHat')) + ' · Ersatzpreise ' + f1(pg('evErs')) + ' · Schatz-Rückgewinne ' + f1(pg('evBack')));
out.push('  Top-Gang hält ' + f1(100 * pg('trTop')) + ' % aller Trophäen · Trophäen-Bonus Ø +' + f1(pg('trBonR')) + ' Respekt je Gang · Ersatzpreise ' + (100 * pg('trMoney') / Math.max(1, pg('incAll'))).toFixed(2) + ' % der Einnahmen');
chk('Top-Gang-Anteil aller Trophäen (%)', 100 * pg('trTop'), 0, 35);
chk('Trophäen-Bonus Respekt je Gang (Skala 0–100)', pg('trBonR'), 0, 8);
chk('Ersatzpreise Anteil Einnahmen (%)', 100 * pg('trMoney') / Math.max(1, pg('incAll')), 0, 1);
chk('Trophäen pro 200 Tage', trN / N * 200 / D, 15, 45);
out.push('PROMIS  Tode ' + f1(pg('vipDead') * 300 / D) + ' (Gewalt ' + f1(pg('vipDead_gewalt') * 300 / D) + ' · natürlich ' + f1(pg('vipDead_natur') * 300 / D) + ') · Verhaftungen ' + f1(pg('vipJail') * 300 / D) + ' · Angeschossen ' + f1(pg('vipWound') * 300 / D) + ' · Comebacks ' + f1(pg('vipComeback') * 300 / D) + ' · Kriege wegen Promi-Mord ' + f1(pg('vipWar2') * 300 / D) + '  (je 300 Tage)');
chk('Promi-Tode pro 300 Tage', pg('vipDead') * 300 / D, 1.5, 5);
chk('Promi-Verhaftungen pro 300 Tage', pg('vipJail') * 300 / D, 3, 10);
out.push('ZIELE:'); T.forEach(t => out.push('  ' + (t.ok ? '✓' : '✗') + ' ' + t.name + ': ' + (Math.round(t.val * 10) / 10) + ' (Ziel ' + t.lo + '–' + t.hi + ')' + (t.hard ? ' [HART]' : '')));
console.log(out.join('\n')); if (T.some(t => t.hard && !t.ok)) process.exit(1);
