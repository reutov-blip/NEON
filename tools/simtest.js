// Headless-Test: viele Spiele, viele Ticks, zufällige Spieler-Eingriffe
const SIM = require('../web/sim.js');
const seeds = +process.argv[2] || 30, days = +process.argv[3] || 300;
const totals = { battles: 0, betrayals: 0, coups: 0, big: 0, endedEarly: 0, toolsOk: 0, toolsFail: 0, aliveAvg: 0, chars: 0, dead: 0, revenge: 0, items: 0, biz: 0, gAch: 0, cAch: 0, pAch: 0, news: 0, saveKB: 0, legends: 0, feuds: 0 };
const t0 = Date.now();
const evTypes = {}, toolFails = {};
const W3 = { wars: 0, talks: 0, ok: 0, fail: 0, trap: 0, broken: 0, startLvl: [0, 0, 0, 0, 0], maxLvl: [0, 0, 0, 0, 0], res: {}, mow: 0, ended: 0, dur: 0, dead: 0, allies: 0, mercs: 0, stories: 0, turf: 0, missions: 0, officialsOwned: 0, redBig: 0, bigSamples: 0, villa: 0, limo: 0, penthouse: 0, sport: 0, battles: 0, incidents: 0 };
const SH = (process.env.SIMTEST_SHARD || '0/1').split('/').map(Number); /* v2.2.1: SIMTEST_SHARD=i/n rechnet nur jeden n-ten Seed (parallel in runall.sh) */
for (let s = 1; s <= seeds; s++) { if ((s - 1) % SH[1] !== SH[0]) continue;
  const S = SIM.newGame(s * 7919, { sandbox: s % 2 === 0 });
  const usePlayer = s % 3 !== 0;
  for (let d = 0; d < days; d++) {
    SIM.tick(S);
    if (usePlayer && d % 3 === 0) {
      const tool = SIM.TOOLS[(d / 3 + s) % SIM.TOOLS.length];
      const al = SIM.alive(S);
      if (al.length >= 2) {
        const g = al[d % al.length].id, g2 = al[(d + 1) % al.length].id;
        const c = S.cells.find(c => c.owner >= 0) || S.cells[30];
        const claims = Object.keys(SIM.CLAIMS);
        const r = SIM.useTool(S, tool.id, { gang: g, gang2: g2, hearer: g, subj: g2, other: al[(d + 2) % al.length].id, claim: claims[d % claims.length], victim: g, framed: g2, district: [c.x, c.y], mode: d % 2 ? 'angriff' : 'frieden', mode2: 'hart', official: ['kommissar', 'richterin', 'stadtrat', 'hafenmeister'][d % 4] });
        if (r.ok) totals.toolsOk++; else { totals.toolsFail++; toolFails[r.msg] = (toolFails[r.msg] || 0) + 1; }
        SIM.prognosis(S, { hearer: g, subj: g2, claim: 'verrat' });
      }
    }
    S.gangs.forEach(g => { if (!Number.isFinite(g.money) || !Number.isFinite(g.members) || g.members < 0 || !Number.isFinite(g.heat)) throw new Error('Ungültige Werte bei ' + g.name + ' Tag ' + S.day); });
    S.rel.forEach(row => row.forEach(r => { if (!Number.isFinite(r.op) || !Number.isFinite(r.trust)) throw new Error('Ungültige Beziehung Tag ' + S.day); }));
    S.gangs.forEach(g => { if (g.alive) { const o = SIM.think(S, g); SIM.quote(S, g, o); } });
    if (d % 50 === 0) JSON.parse(JSON.stringify(S));
    if (d % 10 === 9) { const big = SIM.alive(S).slice().sort((a, b) => SIM.owned(S, b.id).length - SIM.owned(S, a.id).length).slice(0, 3); big.forEach(g => { W3.bigSamples++; if (g.money < 0) W3.redBig++; }); }
    S.wars.forEach(w => { if (!w.result && (!S.gangs[w.a] || !S.gangs[w.b])) throw new Error('Krieg ohne Gang'); });
    // Konsistenz Charaktere <-> Gangs
    SIM.alive(S).forEach(g => { const free = SIM.chars(S).filter(c => c.gang === g.id && (c.st === 'frei' || (c.id === g.leader.cid && c.st === 'knast' && g.vize))); /* v0.9: Boss im Knast bleibt Mitglied */ const exp = Math.max(g.members, 1 + g.lts.length);
      if (g.members >= 1 + g.lts.length && free.length !== g.members) throw new Error('Roster ' + g.name + ' Tag ' + S.day + ': ' + free.length + ' frei vs ' + g.members + ' Mitglieder');
      const boss = S.ch[g.leader.cid]; if (!boss || boss.st === 'tot' || boss.gang !== g.id || boss.role !== 'boss') throw new Error('Boss fehlt ' + g.name + ' Tag ' + S.day);
      g.lts.forEach(l => { const c = S.ch[l.cid]; if (!c || c.st === 'tot' || c.role !== 'kader' || c.gang !== g.id) throw new Error('Leutnant fehlt ' + g.name + ' Tag ' + S.day); });
      (g.biz || []).forEach(b => { const c = SIM.cell(S, b.x, b.y); if (!c || c.owner !== g.id) throw new Error('Geschäft auf fremdem Block ' + g.name); }); });
    SIM.chars(S).forEach(c => { if (!Number.isFinite(c.rep) || !Number.isFinite(c.money)) throw new Error('Charakterwerte ' + c.nick); if (c.st !== 'tot' && c.gang >= 0 && !S.gangs[c.gang].alive && c.st === 'frei') throw new Error('Charakter in toter Gang ' + c.nick + ' Tag ' + S.day); });
  }
  S.events.forEach(e => evTypes[e.type] = (evTypes[e.type] || 0) + 1);
  totals.battles += S.stats.battles; totals.betrayals += S.stats.betrayals; totals.coups += S.stats.coups; totals.big += S.events.filter(e => e.big).length;
  totals.aliveAvg += SIM.alive(S).length / seeds;
  const cs = SIM.chars(S); totals.chars += cs.length / seeds; totals.dead += cs.filter(c => c.st === 'tot').length / seeds; totals.items += cs.reduce((a, c) => a + c.items.length, 0) / seeds;
  totals.biz += SIM.alive(S).reduce((a, g) => a + (g.biz || []).length, 0) / seeds; totals.gAch += S.gangs.reduce((a, g) => a + (g.ach || []).length, 0) / seeds; totals.cAch += cs.reduce((a, c) => a + c.ach.length, 0) / seeds; totals.pAch += (S.player.ach || []).length / seeds;
  totals.news += S.news.length / seeds; totals.saveKB += JSON.stringify(S).length / 1024 / seeds; totals.legends += cs.filter(c => SIM.tierOf(c.rep) === 4).length / seeds; totals.feuds += Object.keys(S.blood).length / seeds;
  totals.revenge += S.events.filter(e => e.type === 'rache').length / seeds;
  if (SIM.alive(S).length <= 1) totals.endedEarly++;
  W3.wars += S.stats.wars; W3.talks += S.stats.talks; W3.ok += S.stats.talksOk; W3.fail += S.stats.talksFail; W3.trap += S.stats.talksTrap; W3.broken += S.stats.treatyBroken || 0; W3.battles += S.stats.battles; W3.stories += S.stats.stories;
  S.wars.forEach(w => { W3.startLvl[w.hist[0].lvl]++; W3.maxLvl[w.maxLvl]++; if (w.result) { W3.ended++; W3.res[w.result] = (W3.res[w.result] || 0) + 1; W3.dur += w.end - w.start; if (w.mow) W3.mow++; } W3.dead += Object.values(w.loss).reduce((a, l) => a + l.tot, 0); W3.allies += w.A.length + w.B.length - 2; W3.mercs += w.mercs.length; });
  W3.turf += S.turf.hist.length; W3.missions += S.player.mDone || 0; W3.officialsOwned += S.officials.filter(o => o.owner >= 0).length;
  cs.forEach(c => c.items.forEach(k => { if (W3[k] != null) W3[k]++; }));
  S.events.forEach(e => { if (e.type === 'spannung') W3.incidents++; });
  if (s <= 4) console.log('Seed', s, usePlayer ? '(mit Spieler)' : '(ohne Spieler)', 'Tag', S.day, '| Gangs:', SIM.alive(S).map(g => g.name + ' ' + g.members + 'M/' + SIM.owned(S, g.id).length + 'B/' + Math.round(g.money / 1000) + 'k').join(', '), '| Schlachten', S.stats.battles, 'Verrat', S.stats.betrayals, 'Putsche', S.stats.coups);
}
Object.keys(totals).forEach(k => totals[k] = +(+totals[k]).toFixed(1)); totals.ms = Date.now() - t0;
console.log('Gesamt', totals);
console.log('Ereignistypen (letzte 400 je Spiel)', evTypes);
console.log('Abgelehnte Werkzeuge', toolFails);
const n = seeds;
console.log('KRIEGE & VERHANDLUNGEN (' + n + ' Spiele à ' + days + ' Tage)');
console.log('  Kriege gesamt', W3.wars, '| pro Spiel', (W3.wars / n).toFixed(1), '| Schlachten (nur im Krieg) pro Spiel', (W3.battles / n).toFixed(1));
console.log('  Verhandlungen', W3.talks, '| Einigung', W3.ok, '| gescheitert', W3.fail, '| Falle', W3.trap, '| abgewendet durch Verhandlung', (100 * W3.ok / Math.max(1, W3.talks)).toFixed(1) + ' %', '| Vertragsbrüche', W3.broken);
console.log('  Start-Stufe', W3.startLvl.slice(1), '| Höchste Stufe', W3.maxLvl.slice(1), '(Scharmützel, Fehde, Offener, Totaler)');
console.log('  Ergebnisse', W3.res, '| beendet', W3.ended, '| Ø Dauer', (W3.dur / Math.max(1, W3.ended)).toFixed(1), 'Tage | MoW vergeben', W3.mow, '| Ø Tote pro Krieg', (W3.dead / Math.max(1, W3.wars)).toFixed(1), '| Verbündete', W3.allies, '| Söldner', W3.mercs);
console.log('STADT  Geschichten/Tag', (W3.stories / n / days).toFixed(2), '| Turf-Events/Spiel', (W3.turf / n).toFixed(1), '| Aufträge erfüllt/Spiel', (W3.missions / n).toFixed(1), '| Beamte gekauft (Ende)/Spiel', (W3.officialsOwned / n).toFixed(1), '| Grenzzwischenfälle (Log)', W3.incidents);
console.log('WIRTSCHAFT  Top-3-Gangs im Minus:', (100 * W3.redBig / Math.max(1, W3.bigSamples)).toFixed(1) + ' %', '| Besitz am Ende: Villen', W3.villa, 'Limos', W3.limo, 'Penthouses', W3.penthouse, 'Sportwagen', W3.sport);
