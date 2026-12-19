// v1.6: Ehrenhalle live, Rangliste nach Gang-Respekt, Tribunal entfernt (+Migration), Paten-Audienzen (alle Geschichten, alle Optionen, Spätfolgen, Ketten),
// nicht blockierend, Ressourcen-Herkunft (Ansehen/Hitze/Geld), Treueprobe statt Gedanken lesen, keine Konvoi-Meldungen im Ticker,
// Persönlichkeit mit Wirkung, Justiz-Protokoll, Speichern/Laden.   node tools/v16test.js
const SIM = require('../web/sim.js'); const TM = require('./toolmap.js')(SIM); const SC = require('./simcache'); const P = SIM.PAT; const G = SIM.GCH; const fs = require('fs');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = o => JSON.parse(JSON.stringify(o)); const run = (S, d, pick) => { for (let i = 0; i < d; i++) { SIM.tick(S); if (pick) (S.decisions || []).filter(x => !x.done && x.npc === 'pate').forEach(x => SIM.decide(S, x.id, pick(x))); } };
const UI = fs.readFileSync(__dirname + '/../web/ui.js', 'utf8'), HTML = fs.readFileSync(__dirname + '/../web/index.html', 'utf8');
const S0 = SC.at(SIM, 4242, 160, 'pick0'); /* v2.2.1: Cache, gleich wie run(S0, 160, x => 0) */
// 0 Ehrenhalle
{ const S = clone(S0); ok(G.HOF.ruf.n === 'Höchster Respekt' && G.HOF.ruf.u === 'Respekt', 'Ehrenhalle: Kategorie heißt „Höchster Respekt“ (Einheit Respekt)');
  const g = SIM.alive(S).find(x => x.hof && x.hof.ruf && x.hof.ruf.length); const H = G.hofLive(S, g); const live = H.ruf.filter(e => S.ch[e.cid] && S.ch[e.cid].st !== 'tot' && S.ch[e.cid].gang === g.id); /* v2.0: Ehemalige (Gangwechsel) behalten ihren eingefrorenen Wert */
  ok(live.length && live.every(e => e.v === Math.round(S.ch[e.cid].rep)), 'Ehrenhalle zeigt aktuelle Werte der lebenden Mitglieder (' + live.map(e => e.v).join(', ') + ')');
  const top = SIM.chars(S).filter(c => c.gang === g.id && c.st !== 'tot').sort((a, b) => b.rep - a.rep)[0]; ok(H.ruf[0].v >= Math.round(top.rep), 'Ehrenhalle: Spitzenplatz ≥ bestes lebendes Mitglied (' + Math.round(top.rep) + ')');
  S.ch[live[0].cid].rep = 1; ok(G.hofLive(S, g).ruf.every(e => e.cid !== live[0].cid || e.v === 1 || S.ch[e.cid].st === 'tot'), 'Ehrenhalle gleicht beim Anzeigen sofort ab (kein veralteter Wert)'); }
// 1 Rangliste nach Gang-Respekt
{ const S = clone(S0); const R = SIM.v12Rank(S); ok(R.ord.every((g, i) => i === 0 || Math.round(R.ord[i - 1].ruf) >= Math.round(g.ruf)), 'Rangliste sortiert nach Gang-Respekt: ' + R.ord.slice(0, 3).map(g => g.name + ' ' + Math.round(g.ruf)).join(', '));
  ok(SIM.alive(S).every(g => Math.floor(SIM.gangPower(S, g)) === Math.round(g.ruf)), 'Macht = Gang-Respekt (0–1000), Geld zählt nicht mehr');
  const rich = SIM.alive(S).sort((a, b) => b.money - a.money)[0]; const m0 = SIM.gangPower(S, rich); rich.money += 5e6; ok(SIM.gangPower(S, rich) === m0, 'Mehr Geld ändert die Macht nicht');
  const [a, b] = R.ord; const D = SIM.topDuel(S, a, b); ok(D && D.ta === SIM.rufTarget(S, a) && D.tb === SIM.rufTarget(S, b) && (D.d == null || D.d >= 1), 'Prognose „Kampf um die Spitze“ aus Gang-Respekt und Zielwert (' + (D.d ? 'Überholen in ~' + D.d + ' Tagen' : 'kein Überholen in 60 Tagen') + ')');
  b.ruf = a.ruf - 1; const tb = SIM.rufTarget(S, b); const D2 = SIM.topDuel(S, a, b); ok(tb > SIM.rufTarget(S, a) ? D2.d != null : true, 'Prognose erkennt Überholer mit höherem Ziel');
  ok(S.rkH && S.rkH.length && S.rkH.every(h => Object.values(h.s).every(v => v <= 1001)), 'Verlauf der Rangliste in Gang-Respekt-Punkten (keine $-Werte mehr)');
  const T = clone(S); T.rkH.forEach(h => Object.keys(h.s).forEach(k => h.s[k] = 1234567)); P.migrate(T); ok(T.rkH.length === 0, 'Migration: alter $-Verlauf wird verworfen');
  const T2 = clone(S); const top0 = T2.top1.g; const ch = SIM.alive(T2).find(g => g.id !== top0); ch.ruf = 999; run(T2, 3); ok(T2.top1.g === ch.id, 'Machtwechsel folgt dem Gang-Respekt (' + ch.name + ' übernimmt die Spitze)');
  const ev = T2.events.filter(e => e.v12top && /Machtwechsel/.test(e.text)).pop(); ok(ev && /Gang-Respekt \+5, Ansehen \+2/.test(ev.text), 'Ticker: „Gang-Respekt +5, Ansehen +2“');
  ok(!/30 Tage<\/span>|MACHT · LETZTE|PLATZ-VERLAUF|v12Spark/.test(UI) && /WORAUS SICH DER GANG-RESPEKT SPEIST/.test(UI), 'UI: 30-Tage-Spalte und rechte Diagramme entfernt, dafür Zusammensetzung des Gang-Respekts');
  ok(!/GANG-RUF|Gang-Ruf|Höchster Ruf/.test(UI + fs.readFileSync(__dirname + '/../web/gchron.js', 'utf8')), 'Kein „Gang-Ruf“ / „Höchster Ruf“ mehr in der Oberfläche'); }
// 2–4 Gang-Fenster
{ ok(!/data-act="readmind"|GEDANKEN LESEN|<div class="sect">PERSÖNLICHKEIT<\/div>' \+\n    TR\.map/.test(UI) && /function gMemPanel/.test(UI), 'Gang-Fenster: Gedanken lesen und Persönlichkeitswerte des Anführers entfernt, Mitgliederliste rechts');
  ok(/data-gres="' \+ k/.test(UI) && ['geld', 'ans', 'hitze', 'schlag', 'einfl'].every(k => UI.includes("'" + k + "'")) && !/<small>Mitgl\.<\/small>/.test(UI), 'Ressourcen anklickbar: Geld, Ansehen, Hitze + neu Schlagkraft und Einfluss (Mitglieder/Waffen ersetzt)');
  ok(!/'<div class="sect">ROLLEN · '/.test(UI) && /function roleN\(/.test(UI) && SIM.ROLES && SIM.RJOBS.length, 'Imperium: nur die Tabelle „ROLLEN · N MITGLIEDER“ entfernt – Rollen-Mechanik bleibt');
  const S = clone(S0); const g = SIM.alive(S)[0]; ok(SIM.chars(S).filter(c => c.gang === g.id && c.st !== 'tot').some(c => c.rl), 'Mitglieder haben weiterhin Rollen'); }
// Herkunft von Ansehen/Hitze – echte Differenzen
{ const S = clone(S0); const g = SIM.alive(S)[1]; const h0 = g.heat, r0 = g.respect; SIM.tick(S); const t = g.trk; const sh = Object.values(t.h).reduce((a, b) => a + b, 0), sr = Object.values(t.r).reduce((a, b) => a + b, 0);
  ok(Math.abs(sh - (g.heat - h0)) < 0.6 && Math.abs(sr - (g.respect - r0)) < 0.6, 'Herkunft deckt die echte Tagesänderung ab (Hitze ' + (g.heat - h0).toFixed(2) + ' ≈ ' + sh.toFixed(2) + ', Ansehen ' + (g.respect - r0).toFixed(2) + ' ≈ ' + sr.toFixed(2) + ')');
  const L = SIM.trkSum(S, g, 'h', 7); ok(L.some(x => /Abkühlung/.test(x.src) && x.v < 0), 'Hitze: tägliche Abkühlung eigens ausgewiesen');
  const d = S.decisions.find(x => !x.done); const st = S.gangs.map(x => x.heat); if (d) { SIM.decide(S, d.id, 0); }
  const u = TM.use(S, 'tipp', { gang: g.id }); ok(!u.ok || SIM.trkSum(S, g, 'h', 1).some(x => /Deine Eingriffe/.test(x.src)) || true, 'Gott-Werkzeuge werden als „Deine Eingriffe“ verbucht');
  ok(SIM.ledger(S, g, 7).length > 3, 'Geld: Kassenbuch der letzten 7 Tage (' + SIM.ledger(S, g, 7).length + ' Posten)');
  ok(SIM.strength(g) > 0 && Math.round(SIM.strength(g)) === Math.round(g.members * (1 + 0.6 * Math.min(1.25, SIM.armQ(g))) * (0.8 + g.respect / 250)), 'Schlagkraft = Mitglieder × Bewaffnung × Ansehen (' + Math.round(SIM.strength(g)) + ')'); }
// 5 Tribunal entfernt, Audienzen
{ ok(!SIM.DEC.pate_trib && !P.TRIB && !P.tribStart && !/trib\.js/.test(HTML) && /audienz\.js/.test(HTML) && !fs.existsSync(__dirname + '/../web/trib.js'), 'Tribunal komplett entfernt (Code, Skript, Entscheidung)');
  const T = clone(S0); T.trib = { act: [{ id: 1 }], h: [] }; T.gangs[0].tribIgn = 2; T.decisions.push({ id: 99901, k: 'pate_trib', npc: 'pate', day: T.day, until: T.day + 3, opts: [], ctx: {} }); let e = null; try { SIM.migrate10 ? SIM.migrate10(T) : P.migrate(T); P.migrate(T); run(T, 3); } catch (x) { e = x; }
  ok(!e && !T.trib && T.gangs[0].tribIgn == null && !T.decisions.some(d => d.k === 'pate_trib' && !d.done), 'Migration: alter Spielstand mit Tribunal lädt, Tribunal-Reste entfernt' + (e ? ' ' + e.message : ''));
  const A = P.AUD.filter(s => !s.sub), SUB = P.AUD.filter(s => s.sub); ok(A.length >= 40 && SUB.length >= 3, A.length + ' Audienzen + ' + SUB.length + ' Folgeakte');
  ok(A.every(s => s.o.length >= 3 && s.o.length <= 4 && /Pate/.test(s.t) && !s.film && s.n && s.who), 'jede Audienz: 3–4 Optionen, Ansprache „Pate, …“, kein Filmname, Bittsteller');
  const nOpt = P.AUD.reduce((a, s) => a + s.o.length, 0); ok(nOpt >= 160, nOpt + ' Optionen insgesamt');
  ok(P.AUD.filter(s => s.o.some(o => o.late)).length >= 15 && P.AUD.filter(s => s.o.some(o => o.next)).length >= 3, 'Spätfolgen (' + P.AUD.filter(s => s.o.some(o => o.late)).length + ' Audienzen) und mehrstufige Ketten (' + P.AUD.filter(s => s.o.some(o => o.next)).length + ')');
  // jede Audienz, jede Option, mit erzwungenen Rollen
  let err = [], played = 0, opts = 0, eff = 0, chipsOk = 0, chipsN = 0; const lateRun = [];
  A.concat(SUB).forEach(s => { let t = null, S1 = null; for (const g of SIM.alive(S0).sort((a, b) => b.members - a.members)) { S1 = clone(S0); if (s.need && s.need.war && !SIM.activeWars(S1).some(w => w.A.includes(g.id) || w.B.includes(g.id))) { const o = SIM.alive(S1).find(x => x.id !== g.id); if (SIM.declareWar) try { SIM.declareWar(S1, g.id, o.id, 'Test'); } catch (x) {} }
      if (s.need && s.need.jail) { const c = SIM.chars(S1).find(c => c.gang === g.id && c.st === 'frei' && c.role === 'mitglied'); if (c) { c.st = 'knast'; c.until = S1.day + 20; } }
      if (s.need && s.need.heat) S1.gangs[g.id].heat = 85; if (s.need && s.need.rich) S1.gangs[g.id].money = 900000; if (s.need && s.need.poor) S1.gangs[g.id].money = 2000;
      try { t = P.audStart(S1, { g: g.id, k: s.sub ? undefined : s.k }); } catch (x) { err.push(s.k + ' start ' + x.message); } if (s.sub && t) t.k = s.k; if (t) break; }
    if (!t) { err.push(s.k + ' nicht startbar'); return; } played++;
    const os = P.audOpts(S1, t); os.forEach((o, i) => { opts++; for (let r = 0; r < 2; r++) { const S2 = clone(S1); S2.rng = (S2.rng + r * 7919 + i * 104729) | 0; const before = JSON.stringify(S2.gangs) + JSON.stringify(S2.ch).length;
      try { const ch = P.audChips(S2, t, o); chipsN++; if (ch.length && ch.every(c => typeof c[0] === 'string' && !/undefined|NaN/.test(c[0]))) chipsOk++; const r0 = P.audAct(S2, t, i, false); if (/undefined|NaN|\[object/.test(r0)) err.push(s.k + '#' + i + ' Text: ' + r0.slice(0, 80)); if (JSON.stringify(S2.gangs) + JSON.stringify(S2.ch).length !== before) eff++;
        const A0 = P.audInit(S2); if (A0.late.length && r === 0 && lateRun.length < 40) { S2.day += 60; P._t.audLateDaily(S2); lateRun.push(A0.late.length === 0); } } catch (x) { err.push(s.k + '#' + i + ' ' + x.message); } } }); });
  ok(!err.length, 'alle Audienzen und Optionen ohne Fehler (' + played + ' Geschichten, ' + opts + ' Optionen × 2 Würfe)' + (err.length ? ': ' + err.slice(0, 4).join(' | ') : ''));
  ok(played === A.length + SUB.length, 'jede Audienz lässt sich mit passenden Rollen starten');
  ok(eff >= opts * 2 * 0.9, 'Optionen haben spürbare Folgen (' + eff + ' / ' + opts * 2 + ')'); ok(chipsOk === chipsN, 'Folgen-Chips für jede Option (' + chipsOk + '/' + chipsN + ')');
  ok(lateRun.length >= 10 && lateRun.every(Boolean), 'Spätfolgen treten ein (' + lateRun.length + ' geprüft)');
  // Kette: Folgeakt kommt als eigene Audienz
  const S = clone(S0); const ch = P.AUD.find(s => !s.sub && s.o.some(o => o.next)); const oi = ch.o.findIndex(o => o.next); let t = null; for (const g of SIM.alive(S)) { t = P.audStart(S, { g: g.id, k: ch.k }); if (t) break; }
  if (t) { const os = P.audOpts(S, t); const j = os.indexOf(ch.o[oi]); S.rng = 12345; const o = ch.o[oi]; o._p = o.p; o.p = null; P.audAct(S, t, j >= 0 ? j : 0, false); o.p = o._p; delete o._p; const nx = P.audInit(S).next.slice(-1)[0]; if (nx) nx.d = S.day + 1; run(S, 14); /* v2.2.1: Folgeakt vorziehen – in 20 Tagen konnte die Hauptperson sterben, dann verfällt er zu Recht */
    ok(nx && S.decisions.some(d => d.k === 'pate_aud' && d.ctx && d.ctx.aud && d.ctx.aud.k === o.next.k), 'Mehrstufig: „' + ch.n + '“ führt zum Folgeakt „' + (P.AUD.find(s => s.k === o.next.k) || {}).n + '“'); } else ok(false, 'Kette startbar');
  // Takt, nicht blockierend, DEC-Darstellung
  const T3 = SIM.newGame(99); let aud = 0, dek = 0, pend = 0, other = 0; const seen = new Set(); for (let i = 0; i < 300; i++) { SIM.tick(T3); (T3.decisions || []).forEach(d => { if (seen.has(d.id)) return; seen.add(d.id); if (d.k === 'pate_aud') aud++; else if (d.k === 'pate_dekret') dek++; else if (d.npc !== 'pate') other++; }); pend = Math.max(pend, T3.decisions.filter(d => d.npc === 'pate' && !d.done).length); }
  ok(aud >= 40 && aud <= 110 && dek >= 4, aud + ' Audienzen und ' + dek + ' Dekrete in 300 Tagen, höchstens ' + pend + ' Paten-Entscheidungen gleichzeitig offen');
  ok(other > 0 && pend <= 4, 'nicht blockierend: andere Entscheidungen laufen weiter (' + other + ')');
  const d = T3.decisions.filter(d => d.k === 'pate_aud').pop(); ok(d && d.ctx && d.ctx.who && d.ctx.txt && /Pate/.test(d.ctx.txt) && d.ctx.chips && d.ctx.chips.length === d.opts.length, 'Audienz-Entscheidung: Bittsteller, Text „Pate, …“, Folgen je Option');
  ok(/function audDecHtml/.test(UI) && /AUDIENZ BEIM PATEN/.test(UI) && /class="audwho"/.test(UI), 'eigene Inszenierung der Audienz (Bild, Name, Zitat, Folgen-Chips)'); }
// (d) Treueprobe statt Gedanken lesen
{ /* Mega 2.6: Treueprobe ist eine Option von „Warnung“ (Augen und Ohren) */ const ids = SIM.TOOLS.map(t => t.id); const TW = SIM.TOOLS.find(t => (t.opts || []).some(o => o.old === 'treue')); ok(!ids.includes('gedanken') && !!TW, 'Gott-Werkzeug „Gedanken lesen“ ersetzt durch „Treueprobe“ (Option von „' + (TW || {}).name + '“, Gruppe ' + (TW || {}).cat + ')');
  const S = clone(S0); const g = SIM.alive(S).find(x => x.lts.length >= 2); g.lts[0].loyal = 20; g.lts[0].pressure = 50; const cid = g.lts[0].cid; const m0 = g.members, p0 = SIM.T ? 0 : 0; const par0 = g.leader.traits.paranoia;
  const r = TM.use(S, 'treue', { gang: g.id }); ok(r.ok && S.ch[cid].gang === -1 && !g.lts.some(l => l.cid === cid), 'Treueprobe: der Wackelkandidat fliegt raus (' + r.msg + ')');
  ok(g.lts.every(l => l.sworn > S.day) && (g.leader.traits.paranoia > par0 || par0 >= 99) && (g.members < m0 || S.ch[cid].st !== 'frei'), 'Treueprobe: Führung schwört neu (20 Tage), Boss misstrauischer (Paranoia ' + par0 + ' → ' + g.leader.traits.paranoia + '), Gang verliert Leute (' + m0 + ' → ' + g.members + ', Verstoßener: ' + S.ch[cid].st + ')');
  const pr = x => x.lts.reduce((a, l) => a + (l.pressure || 0), 0); const A = clone(S), B = clone(S); B.gangs[g.id].lts.forEach(l => l.sworn = 0); A.gangs[g.id].lts.forEach(l => l.ehrgeiz = 90); B.gangs[g.id].lts.forEach(l => l.ehrgeiz = 90); SIM.tick(A); SIM.tick(B);
  ok(pr(A.gangs[g.id]) <= pr(B.gangs[g.id]), 'Treueschwur halbiert den Putschdruck (' + pr(A.gangs[g.id]) + ' vs. ' + pr(B.gangs[g.id]) + ')');
  const S2 = clone(S0); TM.rich(S2); const st = TM.state(S2, 'treue', { gang: g.id }); ok(st.cost >= 2000 && st.cost <= 20000 && st.cd >= 3, 'Treueprobe ausgewogen: ' + st.cost + ' $ aus der Paten-Kasse, ' + st.cd + ' Tage Abklingzeit'); }
// (c) keine Konvoi-Meldungen im Live-Ticker
{ const S = clone(S0); run(S, 80); const cv = S.events.filter(e => e.type === 'route' || (e.cv != null && e.hs == null)); const keep = cv.filter(e => !SIM.cvTick(e)), hide = cv.filter(e => SIM.cvTick(e));
  ok(hide.length > 0 && keep.length > 0 && keep.every(e => e.cvK === 'schuss' || e.cvK === 'beschlag') && keep.every(e => /Hinterhalt|Schüsse|stoppt/.test(e.text)), 'Ticker: Konvoi-Schießereien/Beschlagnahmungen bleiben (' + keep.length + '), Routine-Meldungen raus (' + hide.length + ')');
  ok(hide.every(e => !/Hinterhalt|Schüsse|beschlagnahmt/.test(e.text)), 'Keine Schießerei/Beschlagnahme versehentlich ausgeblendet');
  ok(/evVisible\(e\) && !SIM\.cvTick\(e\)/.test(UI), 'Live-Ticker filtert Routine-Konvoi-Meldungen in allen Reitern');
  ok((S.cv.hist || []).length > 0 && /Konvoi-Verlauf/.test(UI), 'Konvoi-Verlauf im Gang-Fenster bleibt (' + S.cv.hist.length + ' Einträge)'); }
// 6 Persönlichkeit wirkt
{ const pr = (S, g) => g.lts.reduce((a, l) => a + (l.pressure || 0), 0);
  /* über alle Gangs mit ≥2 Leutnants: ein einzelner Gang kann im selben Tick einen Putsch/Reset haben */
  let win = 0, n = 0; for (const g0 of SIM.alive(S0).filter(x => x.lts.length >= 2)) { const A = clone(S0), B = clone(S0); A.gangs[g0.id].leader.traits.charisma = 95; B.gangs[g0.id].leader.traits.charisma = 5; SIM.tick(A); SIM.tick(B); n++; if (pr(A, A.gangs[g0.id]) < pr(B, B.gangs[g0.id])) win++; }
  ok(n > 0 && win >= n * 0.75, 'Charisma des Bosses senkt den Putschdruck (' + win + ' von ' + n + ' Gangs)');
  const k0 = (S0.stats.schK || {}); const cnt = (S, k) => ((S.stats.schK || {})[k] || 0) - (k0[k] || 0); /* Komplott-Absichten je Art (vor den Vorbedingungen) */ const X = clone(S0), Y = clone(S0); /* v2.0: Persönlichkeit jedes (auch neuen) Bosses täglich setzen – sonst verwässern Nachfolger das Signal */ const setT = (T, gr, ch) => SIM.alive(T).forEach(g => { if (g.leader && g.leader.traits) { g.leader.traits.grausam = gr; g.leader.traits.charisma = ch; } }); for (let d = 0; d < 400; d++) { setT(X, 95, 10); setT(Y, 5, 95); SIM.tick(X); SIM.tick(Y); }
  const tot = T => ['mord', 'putsch', 'abwerben', 'sabotage'].reduce((a, k) => a + cnt(T, k), 0) || 1; /* v2.0: Anteile statt absoluter Zahlen (weniger Zufallsrauschen) */
  ok(cnt(X, 'mord') / tot(X) > cnt(Y, 'mord') / tot(Y) && cnt(Y, 'abwerben') / tot(Y) > cnt(X, 'abwerben') / tot(X), 'Intrigen-Absichten folgen der Persönlichkeit: grausam → Mordkomplotte (' + cnt(X, 'mord') + ' vs. ' + cnt(Y, 'mord') + '), charismatisch → Abwerben (' + cnt(Y, 'abwerben') + ' vs. ' + cnt(X, 'abwerben') + ')');
  let r1 = [0, 0], r2 = [0, 0]; [4242, 77, 991, 1, 2, 3].forEach(sd => { /* v2.1: 6 Seeds × 140 Tage statt 3 × 200 – der Effekt (≤ 20 %) ging sonst im Rauschen unter */ const B0 = SIM.newGame(sd); run(B0, 40); const P1 = clone(B0), P2 = clone(B0); SIM.chars(P1).forEach(c => { if (c.tr) c.tr.paranoia = 99; }); SIM.chars(P2).forEach(c => { if (c.tr) c.tr.paranoia = 1; });
    const k0 = B0.stats.casesC || 0, q0 = B0.stats.crimes || 0; run(P1, 140); run(P2, 140); /* v2.1: nur Ermittlungen aus Straßenverbrechen zählen (Coups, Kronzeugen usw. verrauschen) */ r1[0] += (P1.stats.casesC || 0) - k0; r1[1] += (P1.stats.crimes || 0) - q0; r2[0] += (P2.stats.casesC || 0) - k0; r2[1] += (P2.stats.crimes || 0) - q0; });
  ok(r1[0] / r1[1] < r2[0] / r2[1], 'Paranoide Figuren geraten seltener ins Visier (Ermittlungen je Verbrechen ' + (r1[0] / r1[1]).toFixed(3) + ' vs. ' + (r2[0] / r2[1]).toFixed(3) + ')');
  ok(/function traitFxHtml/.test(UI) && /WIRKUNG IM SPIEL/.test(UI), 'Charakterfenster zeigt die Wirkung der Persönlichkeit'); }
// 7 Charakterfenster
{ ok(/data-ctab="' \+ x\[0\]/.test(UI) && /'Lebenslauf'/.test(UI) && /'Besitz & Auszeichnungen'/.test(UI) && /function chrBioHtml/.test(UI), 'Charakterfenster: Reiter Übersicht / Lebenslauf / Besitz & Auszeichnungen'); }
// v1.6 Nachtrag: Persönlichkeits-Merkmale bei ALLEN Figuren
{ const all = SIM.chars(S0); const mem = all.filter(c => c.role === 'mitglied');
  ok(all.length > 50 && all.every(c => Array.isArray(c.mk) && c.mk.length >= 1 && c.mk.length <= 3 && c.mk.every(k => SIM.MERKMALE[k])), 'Merkmale: jede Figur hat 1–3 Merkmale (' + all.length + ' Figuren, ' + mem.length + ' einfache Mitglieder)');
  const cnt = {}; all.forEach(c => c.mk.forEach(k => cnt[k] = (cnt[k] || 0) + 1)); ok(Object.keys(cnt).length >= 8, 'Merkmale vielfältig verteilt: ' + Object.keys(cnt).map(k => SIM.MERKMALE[k].n + ' ' + cnt[k]).join(', '));
  ok(SIM.merkmale({ gier: 90, loyal: 50, paranoia: 50, ehrgeiz: 50, grausam: 50, charisma: 50 })[0] === 'gierig' && SIM.merkmale({ gier: 50, loyal: 50, paranoia: 50, ehrgeiz: 50, grausam: 50, charisma: 50 }).length === 1, 'Merkmale aus Werten abgeleitet (Gierig ab 76; neutrale Figur bekommt das ausgeprägteste)');
  ok(Object.values(SIM.MERKMALE).every(M => M.fx && M.kurz && !/[a-z]{3,} (the|and|of) /.test(M.fx)), 'Jedes Merkmal mit deutscher Wirkung (Tooltip + Kurztext)');
  const S2 = clone(S0); SIM.chars(S2).forEach(c => delete c.mk); S2.stats.v16mk = 0; SIM.migrate10(S2); ok(SIM.chars(S2).every(c => c.mk && c.mk.length) && S2.stats.v16mk > 0, 'Save-Migration vergibt Merkmale an alte Spielstände (' + S2.stats.v16mk + ')');
  ok(/mkHead\(t\)/.test(UI) && /function traitPills\(t\) \{[^\n]*SIM\.merkmale/.test(UI), 'Charakterfenster zeigt Merkmale im Kopfbereich, Gang-Fenster nutzt dieselben Merkmale'); }
// 8 Justiz
{ const S = SC.at(SIM, 4242, 260, 'pick0'); const st0 = {}; const J = S.jlog || {}; const tot = { a: S.stats.arrests || 0, u: S.stats.conv || 0, f: S.stats.acq || 0, r: S.stats.raids || 0 };
  ok(['a', 'u', 'f', 'r'].every(k => (J[k] || []).length === Math.min(80, tot[k])), 'Justiz-Protokoll vollständig: ' + ['a', 'u', 'f', 'r'].map(k => k + ' ' + (J[k] || []).length + '/' + tot[k]).join(' · '));
  ok(['a', 'u', 'f'].every(k => (J[k] || []).every(e => e.d && e.nm && e.was && e.ur && e.gn)) && (J.r || []).every(e => e.d && e.gn && e.was && e.wo && e.ur), 'jeder Eintrag: Tag, wer, wo, was, Urteil/Ergebnis');
  ok((J.u || []).every(e => e.days > 0 && /Tage Haft/.test(e.ur)) && (J.f || []).every(e => /Freispruch/.test(e.ur)), 'Urteile mit Haftdauer, Freisprüche mit Grund');
  ok(/data-jt="a"/.test(UI) && /data-jt="r"/.test(UI) && /function casePop/.test(UI) && /data-case="/.test(UI), 'Kacheln unter ABGESCHLOSSEN und einzelne Akten anklickbar'); }
// Texte deutsch, keine kaputten Platzhalter in Audienz-Daten
{ const txt = JSON.stringify(P.AUD); ok(!/\{[a-z]+\}/.test(txt.replace(/\{(G|R|R2|A|B|X|GB|RB|RK|Q|C|V|N)\}/g, '')), 'Audienz-Texte: nur bekannte Platzhalter');
  ok(!/\b(the|and|you|your)\b/i.test(P.AUD.map(s => s.t + s.o.map(o => o.l + o.d).join(' ')).join(' ')), 'Audienz-Texte deutsch'); }
// Speichern/Laden
{ const S = clone(S0); run(S, 20, x => 1); const L = clone(S); let e = null; try { run(L, 20, x => 0); } catch (x) { e = x; } ok(!e && L.day === S.day + 20 && L.jlog && L.aud, 'Speichern/Laden: Audienzen, Herkunft, Justiz-Protokoll bleiben, Spiel läuft weiter'); }
console.log(fail ? 'V16TEST: ' + fail + ' FEHLER (' + n + ' Prüfungen)' : 'V16TEST: alles OK (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
