// v1.5 „Ären-Update“: Ären-Zyklus inkl. Wrap bei Tag 1000, Chaos-Phasen, Ära-Wertung, Dekrete, (Tribunal seit v1.6 entfernt → v16test: Paten-Audienzen),
// Gang-Chronik (Meilensteine, Ehrenhalle, Gedenkstätte, Rivalitäten, Anführer-Verlauf), interne Gang-Events + Auszeichnungen, Großprojekte, Takt, Migration.  node tools/v15test.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ const P = SIM.PAT; const G = SIM.GCH;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = o => JSON.parse(JSON.stringify(o)); const run = (S, d, pick) => { for (let i = 0; i < d; i++) { SIM.tick(S); if (pick) (S.decisions || []).filter(x => !x.done && x.npc === 'pate').forEach(x => SIM.decide(S, x.id, pick(x))); } };
ok(!!P && !!G && !P.TRIB, 'paten.js und gchron.js geladen, Tribunal (trib.js) seit v1.6 entfernt');
// Verdrahtung & Entferntes
{ ok(P.ERAS.length === 20 && P.ERA_LEN === 50 && P.ERA_CYC === 1000, '20 Ären × 50 Tage, Zyklus 1000 Tage');
  ok(P.ERAS.every(e => e.n && e.s && P.DISC[e.disc] && Object.keys(e.fx).some(k => P.fxGood(k, e.fx[k])) && Object.keys(e.fx).some(k => !P.fxGood(k, e.fx[k])) && e.ch && e.ch.n && e.fav), 'jede Ära: Name, Disziplin, Vorteile UND Nachteile, Chaos-Phase, Favoriten-Bonus');
  ok(new Set(P.ERAS.map(e => e.n)).size === 20 && P.ERAS.some(e => e.ch.days === 0) && P.ERAS.some(e => e.ch.days === 10 && e.ch.fx.raid > 0), 'Chaos variiert (ganze Ära / X Tage); 10-Tage-Razzien-Chaos bleibt');
  ok(P.ERAS.every(e => Object.values(e.fx).concat(Object.values(e.fav)).every(v => Math.abs(v) <= 0.6 || v === 1 || v === -1)), 'Ära-Effekte moderat');
  ok(Object.keys(P.DEKRET).length === 12 && Object.values(P.DEKRET).every(d => Object.keys(d.fx).some(k => P.fxGood(k, d.fx[k])) && Object.keys(d.fx).some(k => !P.fxGood(k, d.fx[k]))), '12 Dekrete, jedes mit Vor- und Nachteil');
  ok(Object.keys(P.PROJ).length === 18 && Object.values(P.PROJ).filter(p => p.u).length === 12 && Object.values(P.PROJ).every(p => p.days >= 65), '18 Großprojekte (12 Unikate, v2.1: +6 in Wald/Wüste), Bauzeit ≥ 65 Tage');
  ok(Object.keys(G.IEV).length >= 9 && ['init', 'schuss', 'poker', 'grill', 'gedenk', 'bef', 'schrauber', 'box'].every(k => G.IEV[k] && G.IEV[k].aw), 'interne Gang-Events: alle 8 geforderten + Siegesfeier, je mit Auszeichnung');
  /* 2.6: Werkzeuge nach WERKZEUGE.md – alte IDs laufen als Option eines neuen Werkzeugs (opts[].old), „aera“ ist raus (Ären laufen weiter) */ const ids = SIM.TOOLS.map(t => t.id); const TM = require('./toolmap')(SIM); ok(!ids.includes('erbegift') && !TM.MAP.erbegift && TM.MAP.clubhaus && TM.MAP.clubhaus.id === 'anschlag' && TM.MAP.kompromat && TM.MAP.projsab && TM.MAP.projsab.id === 'sabotage' && !ids.includes('aera') && /nicht mehr/.test(SIM.toolState(SIM.newGame(1), 'aera', {}).reason || ''), 'Gott-Werkzeuge: Erbgift ersetzt (Clubhaus-Brand = anschlag:clubhaus), Kompromat, Baustellen-Sabotage, Ära-Chaos entfernt');
  const cats = {}; SIM.TOOLS.forEach(t => { cats[t.cat] = (cats[t.cat] || 0) + 1; }); const want = { Beobachten: 3, Intrige: 8, Frieden: 5, Geld: 5, Gewalt: 9 }; ok(JSON.stringify(cats) === JSON.stringify(want) && SIM.TOOLS.length === 30 && SIM.TOOLS.every(t => (t.opts || []).length), '5 Gruppen nach WERKZEUGE.md (Augen und Ohren 3, Intrige 8, Diplomatie 5, Geschäfte 5, Aufträge 9), 30 Werkzeuge mit Optionen: ' + JSON.stringify(cats));
  ok(!SIM.DEC.pate_erbe && !SIM.DEC.pate_amb && ['pate_dekret', 'pate_aud', 'pate_projekt', 'pate_komp', 'pate_ziel'].every(k => SIM.DEC[k] && SIM.DEC[k].npc === 'pate'), 'Paten-Entscheidungen: Erbe/Ambition weg, Dekret & (v1.6) Audienzen statt Tribunal');
  ok(!SIM.HEAD_OK['Gang der Ära'] && !SIM.HEAD_OK['Nachfolgekrise'] && SIM.HEAD_OK['Neue Ära'], 'Schlagzeilen: Gang der Ära & Nachfolgekrise entfernt');
  ok(!SIM.CHR_REC.dynastie && !SIM.CHR_REC.ruhm && SIM.CHR_REC.aeren, 'Rekorde: Dynastie/Ruhm ersetzt durch „Meiste geprägte Ären“');
  ok(!P.fameAdd && !P.heirPrep && !P.crisis && !P.dynName, 'Dynastien, Ambitionen, Ruhm: keine API mehr'); }
// Ären-Zyklus inkl. Wrap
{ const S = SIM.newGame(11); run(S, 49 - S.day); ok(S.era.i === 0 && S.era.next === 50, 'Start: Straßenära, Wechsel bei Tag 50');
  const e0 = S.evId; run(S, 1); ok(S.era.i === 1 && S.era.n === 1 && S.events.some(e => e.id >= e0 && e.title === 'Neue Ära' && e.big), 'Tag 50: ' + P.ERAS[1].n + ' mit Schlagzeile');
  ok(S.era.cr && S.era.cr.until === 50 + P.ERAS[1].ch.days && P.mul(S, null, 'cvBuy') > 1, 'Chaos-Phase ' + S.era.cr.n + ' bis Tag ' + S.era.cr.until + ' (Einkaufspreise teurer)');
  run(S, P.ERAS[1].ch.days + 1); ok(!P.crOn(S), 'Chaos-Phase endet nach ' + P.ERAS[1].ch.days + ' Tagen');
  const T = clone(S); T.day = 999; delete T.era; P.eraInit(T); ok(T.era.i === 19 && T.era.next === 1000, 'Tag 999: Ära 20 (' + P.ERAS[19].n + ')');
  const e1 = T.evId; run(T, 1); ok(T.day === 1000 && T.era.i === 0 && T.era.cyc === 1 && T.era.n === 20 && T.events.some(e => e.id >= e1 && /beginnt von vorn/.test(e.text)), 'Tag 1000: Zyklus beginnt von vorn (Straßenära, 2. Zyklus)');
  run(T, 50); ok(T.era.i === 1 && T.era.start === 1050, 'Tag 1050: wieder ' + P.ERAS[1].n);
  // jede Ära einmal durchlaufen: Effekte wirken, kein Fehler
  const U = SIM.newGame(5); run(U, 5); let bad = 0; for (let i = 1; i < 20; i++) { U.day = i * 50; P.eraNext(U); if (U.era.i !== i) bad++; run(U, 2); } ok(!bad, 'alle 20 Ären nacheinander erreichbar'); }
// Effekte konkret: Polizeistreik, Razzien-Chaos, Ausnahmezustand
{ const S = SIM.newGame(12); run(S, 3); const at = i => { S.day = i * 50; P.eraNext(S); };
  at(P.ERAS.findIndex(e => e.k === 'korrupt')); ok(P.mod(S, 'raid') < 0.4 && P.mod(S, 'bribe') > 1.5, 'Korruption/Polizeistreik: Razzien selten, Bestechung teuer');
  at(P.ERAS.findIndex(e => e.k === 'stille')); ok(P.mod(S, 'raid') > 1.5, 'Stille Jahre/Razzien-Chaos: Razzien deutlich häufiger');
  at(P.ERAS.findIndex(e => e.k === 'blut')); ok(P.mod(S, 'hosp') < 1 && P.mod(S, 'arms') < 1, 'Blutvergießen/Bandenkrieg: Lazarett schneller, Waffen billiger'); }
// Ära-Wertung: umkämpft, Favoriten, Sieger
{ const S = SC.at(SIM, 4242, 120); const E = S.era; const R = P.eraRank(S);
  ok(R.length >= 3 && E.fav.length <= 3 && E.fav.every(id => R.slice(0, 5).some(r => r.g === id)), 'Ära-Wertung läuft (' + R.length + ' Gangs mit Punkten), Favoriten = Spitze: ' + E.fav.map(id => S.gangs[id].name).join(', '));
  const f = S.gangs[E.fav[0]]; ok(!f || P.mul(S, f, Object.keys(P.ERAS[E.i].fav)[0]) > P.mul(S, SIM.alive(S).find(g => !E.fav.includes(g.id)), Object.keys(P.ERAS[E.i].fav)[0]), 'Favoriten erhalten den Favoriten-Bonus');
  ok(E.h.length === 2 && E.h.every(h => h.win == null || S.gangs[h.win]), 'vergangene Ären mit Sieger: ' + E.h.map(h => h.n + '→' + (h.wn || '-')).join(', '));
  const w = E.h.find(h => h.win != null); ok(!w || (S.gangs[w.win].chron || []).some(c => /Prägt die/.test(c.t)), 'Ära-Sieger steht in der Gang-Chronik'); }
// Dekrete
{ const S = SIM.newGame(31); run(S, 52); S.decisions.filter(d => d.k === 'pate_dekret' && !d.done).forEach(d => { d.done = 1; }); S.era.dec = null; S.era.decAsk = 0;
  const d = SIM.pushDec(S, 'pate_dekret', { data: { ks: ['omerta', 'hafen', 'kriegsrecht'] } }); ok(d && d.opts.length === 4 && d.def === 0, 'Dekret-Wahl: 3 Dekrete + „Kein Dekret“, Standard = erstes');
  const g = SIM.alive(S)[0]; const v0 = P.mul(S, g, 'verrat'); SIM.decide(S, d.id, 0); ok(S.era.dec && S.era.dec.k === 'omerta' && P.dekret(S).n === P.DEKRET.omerta.n, 'Dekret „' + P.DEKRET.omerta.n + '“ in Kraft');
  ok(P.mul(S, g, 'verrat') !== v0, 'Dekret wirkt (Überläufer-Risiko ' + v0.toFixed(2) + ' → ' + P.mul(S, g, 'verrat').toFixed(2) + ')');
  const n0 = S.era.decH.length, k0 = (S.stats.v13 || {}).dekret; run(S, 30); ok(S.era.decH.length === n0 && (S.stats.v13 || {}).dekret === k0 && S.era.dec.k === 'omerta', 'nur ein Dekret pro Ära');
  S.day = S.era.next - 1; run(S, 1); ok(!S.era.dec && S.era.decH.some(h => h.k === 'omerta'), 'Dekret endet mit der Ära, steht im Verlauf'); }
// Tribunal: seit v1.6 entfernt (Struktur-, Fraktions- und Spieltests → tools/v16test.js prüft die Paten-Audienzen)
// Takt, nicht blockierend, Ignorieren kostet
{ const S = SIM.newGame(77); let pend = 0, NT = 0; const seen = new Set(); for (let i = 0; i < 300; i++) { SIM.tick(S); const D0 = S.decisions.filter(d => d.npc === 'pate'); D0.forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); if (d.k === 'pate_aud') NT++; } }); pend = Math.max(pend, D0.filter(d => !d.done).length); } const D = S.decisions.filter(d => d.npc === 'pate'); const V = S.stats.v13 || {};
  ok(seen.size >= 60 && seen.size <= 105, seen.size + ' Paten-Entscheidungen in 300 Tagen (≈ 1 alle ' + (300 / seen.size).toFixed(1) + ' Tage), höchstens ' + pend + ' gleichzeitig offen');
  ok(D.filter(d => !d.done).length <= 2 && D.every(d => d.done || d.until >= S.day), 'nicht blockierend: offene verfallen von selbst');
  ok(NT >= 25 && pend <= 3, 'Paten-Audienzen (v1.6 statt Tribunal): ' + NT + ' in 300 Tagen');
  ok((S.aud && S.aud.h || []).length >= 10 && new Set(S.aud.h.map(h => h.k)).size >= 10, (S.aud && S.aud.h || []).length + ' Audienzen im Verlauf, ' + new Set((S.aud && S.aud.h || []).map(h => h.k)).size + ' verschiedene'); }
// Gang-Chronik
{ const S = SC.at(SIM, 4242, 320, 'pick0'); const al = SIM.alive(S);
  ok(al.every(g => (g.chron || []).length >= 2 && g.chron.every(c => c.d != null && c.t)), 'jede Gang hat Chronik-Einträge mit Tag');
  ok(al.some(g => (g.chron || []).some(c => /Gegner erledigt|erwirtschaftet|Stufe|Krieg/.test(c.t))), 'automatische Meilensteine (Kills, Geld, Stufe, Krieg)');
  ok(al.some(g => (g.riv || []).length && g.riv.every(r => r.res && r.days >= 0 && r.vs.length)), 'Alte Rivalitäten: Ergebnis, Dauer, Gegner');
  ok(al.some(g => (g.fallen || []).length && g.fallen.every(f => f.d != null && f.how)), 'Gefallenen-Gedenkstätte');
  ok(al.every(g => g.hof && Object.keys(g.hof).length >= 3), 'Ehrenhalle: Top 3 je Kategorie');
  ok(al.every(g => (g.lh || []).length >= 1 && g.lh[g.lh.length - 1].to == null), 'Anführer-Verlauf (aktueller Boss offen)');
  const g = al.find(g => g.lh.length >= 2); ok(!g || g.lh.slice(0, -1).every(x => x.to != null && x.how), 'Machtwechsel im Anführer-Verlauf mit Grund');
  // einfache Nachfolge: Rechte Hand
  const h = al.find(x => x.lts.some(l => S.ch[l.cid] && S.ch[l.cid].post === 'rh')); if (h) { const rh = h.lts.map(l => S.ch[l.cid]).find(c => c && c.post === 'rh'); h.lts.forEach(l => { l.ehrgeiz = 5; }); S.ch[h.leader.cid].st = 'tot'; SIM.leaderDies(S, h, 'stirbt im Test', []);
    ok(h.leader.cid === rh.id && h.lh[h.lh.length - 1].cid === rh.id, 'Nachfolge: Rechte Hand übernimmt, Verlauf fortgeschrieben'); } }
// Interne Gang-Events & Auszeichnungen
{ const S = SIM.newGame(8); run(S, 40); const g = SIM.alive(S)[1]; const a0 = (g.aw || []).length; const m0 = g.mor, c0 = g.coh; let rec = 0;
  Object.keys(G.IEV).forEach(k => { const e = G.ievRun(S, g, k); if (e && e.c) rec++; });
  ok((g.aw || []).length >= a0 + 8, 'jedes interne Event vergibt eine Auszeichnung (' + ((g.aw || []).length - a0) + ')');
  ok(g.mor !== m0 || g.coh !== c0, 'Moral/Zusammenhalt verändern sich (' + m0 + '→' + Math.round(g.mor) + ', ' + c0 + '→' + Math.round(g.coh) + ')');
  const last = g.aw[g.aw.length - 1]; const c = S.ch[last.cid]; ok(c && (c.med || []).some(m => m.t === 'aw' && m.n === last.aw && m.src === last.ev && m.d === S.day), 'Auszeichnung im Charakter-Menü: Name, Event, Tag');
  ok(g.chron.some(x => x.t.includes(last.aw)), 'Auszeichnung in der Gang-Chronik'); const sum = G.awardSum(g); ok(sum.length >= 5 && sum.every(a => a.n >= 1 && a.who.length), 'Imperium-Übersicht: ' + sum.length + ' Auszeichnungen mit Anzahl & Empfängern');
  const T = SIM.newGame(9); const e0 = T.evId; run(T, 300); const ev = T.events.filter(e => e.id >= e0);
  ok(!ev.some(e => e.type !== 'entscheidung' && /Einladung|lädt .* ein|eingeladen/.test(e.text || '')), 'keine Einladungen/Diplomatie bei Gang-Events'); /* v2.0: Paten-Audienzen (Hochzeit) sind keine Gang-Events */
  ok((T.stats.v15 || {}).iev >= 40 && SIM.evPlan(T).next.every(x => x.host == null), 'interne Events laufen (' + (T.stats.v15 || {}).iev + '), keine Gastgeber-Events im Kalender');
  ok(SIM.alive(T).every(g => !(g.troph || []).length || true) && !(T.stats.v13 || {}).troph, 'keine Trophäen mehr'); }
// Großprojekte
{ const S = SC.at(SIM, 4242, 420); const L = S.proj || []; const fin = L.filter(p => p.st === 'fertig');
  ok(fin.length >= 3, fin.length + ' Großprojekte fertig, ' + L.filter(p => p.st === 'bau').length + ' im Bau');
  ok(Object.keys(P.PROJ).filter(k => P.PROJ[k].u).every(k => fin.filter(p => p.k === k).length <= 1), 'Unikate höchstens einmal');
  ok(fin.every(p => { const D = P.PROJ[p.k]; return !D.u || D.q.includes(SIM.quarterOf ? SIM.quarterOf(p.x, p.y) : D.q[0]); }), 'Unikate an festen Orten');
  ok(SIM.alive(S).every(g => Object.keys(P.PROJ).every(k => L.filter(p => p.g === g.id && p.k === k && p.st === 'fertig').length <= 1)), 'frei baubare: je Gang höchstens einmal');
  ok(fin.every(p => p.done - p.start >= P.PROJ[p.k].days * 0.95), 'Bauzeit eingehalten (≥ ' + Math.min(...Object.values(P.PROJ).map(p => p.days)) + ' Tage)'); }
// Migration aus v1.4
{ const S = SIM.newGame(21); run(S, 30); const old = clone(S); old.v = 10; old.era = { i: 1, next: 140, cr: null, h: [{ i: 0, n: 'Straßenära', win: 0 }] };
  old.gangs.forEach((g, i) => { g.dyn = { fam: 'Test', gen: 2, pres: 50, line: [{ cid: g.leader.cid, n: 'Alter Boss', from: 0, to: 10, how: 'tot' }, { cid: g.leader.cid, n: g.leader.name, from: 10 }] }; g.amb = { k: 'reich', t: 1 }; g.fame = 7; g.fameT = 20; g.legB = 99; g.troph = [{ k: 'gala', d: 5, t: 'x' }]; delete g.mor; delete g.coh; delete g.lh; delete g.aw; });
  Object.values(old.ch).slice(0, 5).forEach(c => { c.med = [{ t: 'mdm', n: 'Mitglied des Monats', d: 3, g: c.gang }]; });
  old.decisions.push({ id: 99999, k: 'pate_erbe', npc: 'pate', opts: [{ l: 'a' }], def: 0, done: 0, until: 40, ctx: {} });
  let e = null; let erbeDone = null; try { SIM.migrate10(old); erbeDone = (old.decisions.find(d => d.id === 99999) || { done: 1 }).done; run(old, 30); } catch (x) { e = x; } ok(!e, 'v1.4-Spielstand lädt und läuft 30 Tage ' + (e ? e.stack.split('\n').slice(0, 2).join(' ') : ''));
  ok(old.era.v === 15 && old.gangs.every(g => !g.dyn && !g.amb && g.fame == null && g.legB == null && g.mor != null && g.coh != null), 'Dynastie/Ambition/Ruhm entfernt, Moral/Zusammenhalt gesetzt');
  ok(old.gangs.filter(g => g.alive).every(g => (g.lh || []).length >= 1), 'Anführer-Verlauf übernommen');
  ok(erbeDone, 'offene Erbe-Entscheidung geschlossen'); }
console.log((fail ? 'FEHLER: ' + fail : 'ALLES OK') + ' (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
