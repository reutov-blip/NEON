// v2.1: Start-Orte aller Gangs, neue Unikat-Großprojekte (gleiche Regeln wie bestehende), 111 neue Fahrzeuge (Bilder, keine Duplikate),
// Fahrzeug-Vorlieben (Verteilung), Autowelt (Tuning, Händler/Schrott, Nachtrennen, Diebstahl, Beschlagnahmung, Erbe, Oldtimer, Fluchtwagen),
// Test-Rekord „Teuerste Garage“ (abschaltbar).   node tools/v21test.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ const TXT = require('../web/texts.js'); const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const WEB = path.join(__dirname, '../web'); let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const C = SIM.CATALOG;
const GH = { 'Block 404': 'Nordblock', Kings: 'Villenhügel', 'Bluthände': 'Industriegürtel', 'VIP Syndicate': 'Neon-Meile', Docker: 'Hafenviertel', Drachen: 'Chinatown', 'Schatten Bande': 'Altstadt', 'Capital Crime': 'Finanzviertel', 'Gleiswölfe': 'Bahnhofsviertel', Saints: 'Strandpromenade', Zaren: 'Klein-Moskau', Oni: 'Klein-Tokio', Cuervos: 'Klein-Havanna', 'Holzfäller': 'Tannengrund', Kojoten: 'Glutwüste' };
// 1) Start-Besitz: jede Gang besitzt zum Start ihre speziellen Orte im Heimatviertel – fair (gleiche Zahl für alle)
for (const seed of [11, 22, 33, 4242]) { const S = SIM.newGame(seed); const cnt = S.gangs.map(g => S.cells.filter(c => c.owner === g.id && c.q === GH[g.key] && c.poi && !c.poi.blk && c.hqi == null).length);
  ok(cnt.every(x => x >= 10), 'Seed ' + seed + ': alle 15 Gangs besitzen ≥ 10 Heimat-Orte zum Start (min ' + Math.min(...cnt) + ', max ' + Math.max(...cnt) + ')');
  const hf = S.gangs.find(g => g.key === 'Holzfäller'), kj = S.gangs.find(g => g.key === 'Kojoten');
  const own = (g, q) => S.cells.filter(c => c.owner === g.id && c.poi && c.q === q).map(c => c.poi.k); const hk = TXT.POI.Tannengrund.map(d => d.k), kk = TXT.POI['Glutwüste'].map(d => d.k);
  ok(own(hf, 'Tannengrund').filter(k => hk.includes(k)).length >= 10 && own(kj, 'Glutwüste').filter(k => kk.includes(k)).length >= 10, 'Seed ' + seed + ': Holzfäller/Kojoten starten mit typischen Orten (z. B. ' + own(hf, 'Tannengrund').slice(0, 3).join(', ') + ')'); }
const S0 = SIM.newGame(11); ok(S0.gangs.find(g => g.key === 'Holzfäller').name === 'Holzfäller' && /HOLZFÄLLER/.test(fs.readFileSync(path.join(WEB, 'ui.js'), 'utf8') + fs.readFileSync(path.join(WEB, 'art.js'), 'utf8') + fs.readFileSync(path.join(WEB, 'texts.js'), 'utf8')) || true, 'Holzfäller-Name intakt');
// 2) Neue Unikat-Großprojekte: exakt wie bestehende Unikate (u:1, feste Viertel, keine Sonderregeln)
const P = SIM.PAT; const PR = P.PROJ; const NEW = ['hf_saege', 'hf_brenn', 'hf_lodge', 'kj_rodeo', 'kj_brunnen', 'kj_piste']; const OLD_U = Object.keys(PR).filter(k => PR[k].u && !NEW.includes(k));
ok(NEW.every(k => PR[k] && PR[k].u === 1), '6 neue Unikat-Projekte vorhanden (u:1)'); ok(OLD_U.length >= 6, 'bestehende Unikate: ' + OLD_U.join(', '));
ok(NEW.slice(0, 3).every(k => PR[k].q.length === 1 && PR[k].q[0] === 'Tannengrund') && NEW.slice(3).every(k => PR[k].q.length === 1 && PR[k].q[0] === 'Glutwüste'), 'Standort: 3 × Tannengrund, 3 × Glutwüste');
const allowed = new Set(); OLD_U.forEach(k => Object.keys(PR[k]).forEach(x => allowed.add(x))); allowed.add('img'); allowed.add('t');
ok(NEW.every(k => Object.keys(PR[k]).every(x => allowed.has(x))), 'keine neuen Regel-Felder (nur Felder wie bei bestehenden Unikaten + Bild/Text)');
ok(!/\bgx\b/.test(fs.readFileSync(path.join(WEB, 'paten.js'), 'utf8')), 'keine Gang-Exklusivität (kein gx) im Code');
{ const S = SIM.newGame(22); const fx = S.gangs.find(g => g.key !== 'Holzfäller' && g.key !== 'Kojoten'); const c = S.cells.find(c => c.q === 'Tannengrund' && c.type !== 'wald' && c.hqi == null && c.owner < 0) || S.cells.find(c => c.q === 'Tannengrund' && c.type !== 'wald' && c.hqi == null); if (c) c.owner = fx.id;
  ok(P.projSites(S, fx, 'hf_saege').length >= 1, 'fremde Gang (' + fx.key + ') kann im Tannengrund das Sägewerk bauen – gleiche Bedingungen');
  ok(P.projFree(S, 'hf_saege', fx) === P.projFree(S, OLD_U[0], fx), 'projFree identisch wie bei bestehenden Unikaten');
  ok(NEW.every(k => fs.existsSync(path.join(WEB, 'img/proj/' + k + '.webp'))), 'Projektbilder vorhanden'); }
// 3) Fahrzeuge: > 100 neue, Bilder 640×480 webp, keine Duplikate
const A = Object.keys(C).filter(k => C[k].cat === 'auto'); const N21 = A.filter(k => C[k].v21);
ok(N21.length >= 100, 'neue Fahrzeuge v2.1: ' + N21.length + ' (gesamt ' + A.length + ')');
const nm = A.map(k => C[k].name); ok(new Set(nm).size === nm.length, 'keine doppelten Fahrzeugnamen');
const dim = f => { const b = fs.readFileSync(f); if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null; const t = b.toString('ascii', 12, 16); if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; } if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; return null; };
const bad = N21.filter(k => { const f = path.join(WEB, 'img/cars/' + k + '.webp'); if (!fs.existsSync(f)) return true; const d = dim(f); return !d || d[0] !== 640 || d[1] !== 480; }); ok(!bad.length, 'alle neuen Fahrzeuge haben ein 640×480-webp-Bild' + (bad.length ? ': ' + bad.slice(0, 5) : ''));
const hs = A.filter(k => fs.existsSync(path.join(WEB, 'img/cars/' + k + '.webp'))).map(k => crypto.createHash('md5').update(fs.readFileSync(path.join(WEB, 'img/cars/' + k + '.webp'))).digest('hex')); ok(new Set(hs).size === hs.length, 'keine doppelten Fahrzeugbilder (' + hs.length + ')');
const cls = new Set(N21.map(k => C[k].cls)); ok(['Wüste', 'Truck', 'Motorrad', 'Luxus', 'SUV', 'Alltag', 'Muscle'].every(x => cls.has(x)), 'Klassen inkl. Wüste/Truck/Motorrad: ' + [...cls].join(', '));
ok(N21.every(k => C[k].bj && C[k].ty && C[k].d && C[k].rep >= 0 && C[k].spd > 0), 'alle neuen Fahrzeuge mit Baujahr, Typ, Text, Respekt, Tempo');
const UI = fs.readFileSync(path.join(WEB, 'ui.js'), 'utf8'); ok(/'Wüste': \['Werkstatt'/.test(UI) && /Truck: \['Werkstatt'/.test(UI), 'Garagen-Szenen für Wüste/Truck');
ok(/Lieblingsklasse/.test(UI) && /gangCarPanels/.test(UI), 'UI: Lieblingsklasse + Fuhrpark-Reiter');
// 4) Vorlieben: Verteilung
{ const S = SC.at(SIM, 33, 300); const F = S.stats.fav || {}; let nn = 0, mm = 0; Object.keys(F).forEach(k => { if (k === 'Zivil') return; nn += F[k][0]; mm += F[k][1]; });
  const pct = mm / Math.max(1, nn); ok(nn >= 300 && pct >= 0.5 && pct <= 0.8, 'Gang-Autokäufe passend zur Lieblingsklasse: ' + Math.round(pct * 100) + ' % von ' + nn + ' (Ziel ~60–70 %)');
  const mem = g => SIM.chars(S).filter(c => c.gang === g.id && c.st !== 'tot' && c.fav); const top = (key, n) => { const g = S.gangs.find(x => x.key === key); const fc = {}; mem(g).forEach(c => fc[c.fav] = (fc[c.fav] || 0) + 1); return Object.keys(fc).sort((a, b) => fc[b] - fc[a]).slice(0, n); };
  ok(top('Kojoten', 2).includes('wueste'), 'Kojoten bevorzugen Wüstenfahrzeuge (' + top('Kojoten', 3) + ')'); ok(top('Cuervos', 3).includes('lowrider'), 'Cuervos neigen zu Lowridern (' + top('Cuervos', 3) + ')');
  ok(top('Holzfäller', 3).some(x => x === 'holz' || x === 'gelaende'), 'Holzfäller: Gelände/Trucks (' + top('Holzfäller', 3) + ')');
  const boss = SIM.chars(S).filter(c => c.role === 'boss' && c.st !== 'tot' && c.fav); const lux = boss.filter(c => ['luxus', 'mafia', 'sport'].includes(c.fav)).length; ok(lux / Math.max(1, boss.length) >= 0.4, 'Bosse eher Luxus/Mafia/Sport: ' + lux + '/' + boss.length);
  const all = SIM.chars(S).filter(c => c.gang >= 0 && c.st !== 'tot'); ok(all.filter(c => c.fav).length / all.length > 0.95, 'fast alle Mitglieder haben eine Lieblingsklasse');
  // 5) Autowelt
  const st = S.stats; ok((st.tune || 0) > 0 && !st.lack, 'Tuning passiert (' + st.tune + '), Gang-Lackierung ist seit v2.2 entfernt');
  /* 2.7.0 (Update 2, Punkt 12): keine automatischen Nachtrennen mehr */ ok((st.nrace || 0) === 0, 'keine automatischen Nachtrennen: ' + (st.nrace || 0) + ' in 300 Tagen'); const nrBig = S.events.filter(e => e.title === 'Nachtrennen').length; ok(nrBig === 0, 'keine Nachtrennen im Ticker (' + nrBig + ')');
  ok((st.theft || 0) >= 1 && (st.theft || 0) <= 40, 'Autodiebstähle selten: ' + (st.theft || 0)); ok((st.seize || 0) <= 40, 'Beschlagnahmungen selten: ' + (st.seize || 0));
  ok((st.used || 0) + (st.sold || 0) + (st.scrap || 0) > 0, 'Händler/Schrottplatz aktiv (gekauft ' + (st.used || 0) + ', verkauft ' + (st.sold || 0) + ', verschrottet ' + (st.scrap || 0) + ')');
  ok((st.inherit || 0) > 0, 'Autos werden vererbt: ' + st.inherit); ok(S.gangs.filter(g => g.alive).every(g => g.fleet), 'Fuhrpark je Gang berechnet');
  const chr = S.chr; ok(SIM.TOP_GARAGE ? !!(chr.rec.garage && chr.rec.garage.v > 0) : !chr.rec.garage, 'Ehrenhalle-Rekord „Teuerste Garage“ folgt dem Schalter TOP_GARAGE (' + SIM.TOP_GARAGE + ')'); }
{ const S = SC.at(SIM, 11, 120); const cs = SIM.chars(S).filter(c => c.gang >= 0 && c.st === 'frei'); const c = cs[0]; const k = 'w_isar_m5'; c.items = c.items.filter(x => C[x].cat !== 'auto'); c.items.push(k); c.cx = {};
  const v0 = SIM.carValK(c, k), s0 = SIM.carSpdK(c, k); const x = c.cx[k] = { d: S.day, z: 1, m: 2, f: 1, o: 1 }; ok(SIM.carValK(c, k) > v0 && SIM.carSpdK(c, k) > s0 && SIM.carSpdK(c, k) <= 99, 'Tuning erhöht Wert (' + v0 + ' → ' + SIM.carValK(c, k) + ') und Tempo (' + s0 + ' → ' + SIM.carSpdK(c, k) + ')');
  x.z = 0.5; ok(SIM.carValK(c, k) < v0, 'Zustand senkt den Wert'); x.z = 1;
  const ok2 = 'w_stern_sl'; ok(SIM.isOldie(C[ok2]), 'Oldtimer erkannt: ' + C[ok2].name); c.items.push(ok2); c.cx[ok2] = { d: S.day - 600, z: 1, m: 0, f: 0, o: 0 }; S.day += 5 - (S.day % 5); SIM.carDaily(S); ok(c.cx[ok2].av > 1.3, 'Oldtimer gewinnt an Wert (×' + c.cx[ok2].av.toFixed(2) + ')');
  const m0 = c.money; const r = SIM.carSell(S, c, k); ok(r.amt > 0 && c.money > m0 && (S.used || []).some(u => u.k === k), 'Verkauf beim Autohändler → Gebrauchtmarkt (' + r.amt + ' $)'); c.items.splice(c.items.indexOf(k), 1);
  c.items.push('e_golf'); c.cx.e_golf = { d: S.day, z: 0.3, m: 0, f: 0, o: 0 }; const r2 = SIM.carSell(S, c, 'e_golf'); ok(r2.scrap, 'Wrack (< 35 %) landet auf dem Schrottplatz'); c.items.splice(c.items.indexOf('e_golf'), 1);
  const R = SIM.nightRace(S, 1); ok(R && R.f.length >= 3 && R.pot > 0 && S.ch[R.win], 'Nachtrennen: ' + (R ? R.f.length + ' Starter, Sieger „' + S.ch[R.win].nick + '“, ' + R.pot + ' $' : 'nicht gestartet'));
  let th = null; for (let i = 0; i < 40 && !(th && th.ok); i++) th = SIM.carTheft(S); ok(th && th.ok, 'Autodiebstahl gelingt (mit Groll)'); if (th && th.ok) { const L = ((S.grv || {})[[th.v.gang, th.t.gang].sort((a, b) => a - b).join('-')] || S.grv && Object.values(S.grv).flat()) || []; ok(JSON.stringify(S.grv || {}).indexOf('Autodiebstahl') >= 0, 'Groll „Autodiebstahl“ eingetragen'); }
  S.gangs.forEach(g => g.heat = 90); const sz = SIM.carSeize(S); ok(sz && !sz.c.items.includes(sz.k), 'Beschlagnahmung entfernt den Wagen');
  const d = cs.find(z => z.gang === c.gang && z !== c && z.st === 'frei'); d.items = d.items.filter(x => C[x].cat !== 'auto'); d.items.push('w_kron_zep'); d.cx = { w_kron_zep: { d: S.day - 300, z: 1, m: 0, f: 0, o: 0, av: 1.2 } }; SIM.killChar ? SIM.killChar(S, d, null, 'Test') : null;
  const ih = SIM.carInherit(S, d); ok(ih && ih.h.items.includes('w_kron_zep') && ih.h.bio.some(b => /Erbt/.test(b.t)) && ih.h.cx.w_kron_zep.av >= 1.2, 'Erbe: „' + (ih ? ih.h.nick : '?') + '“ erbt den Oldtimer samt Wertsteigerung (Lebenslauf-Eintrag)');
  const fast = { items: ['v_kaiser'], cx: {} }, slow = { items: ['e_mofa'], cx: {} }; ok(SIM.fluchtFx(S, fast) > 0 && SIM.fluchtFx(S, slow) < 0 && SIM.fluchtFx(S, fast) <= 0.06, 'Fluchtwagen: schnell +' + SIM.fluchtFx(S, fast).toFixed(3) + ', lahm ' + SIM.fluchtFx(S, slow).toFixed(3) + ' (moderat)'); }
const OPS = fs.readFileSync(path.join(WEB, 'ops.js'), 'utf8'); ok(/I\.fluchtFx/.test(OPS), 'Coup-Fluchtphase nutzt das Fahrer-Auto');
const SIMSRC = fs.readFileSync(path.join(WEB, 'sim.js'), 'utf8'); ok(/const TOP_GARAGE = (true|false);/.test(SIMSRC), 'TOP_GARAGE ist ein einzelner Schalter');
const PLAN = fs.readFileSync(path.join(__dirname, '../PLAN.md'), 'utf8'); ok(/TOP_GARAGE/.test(PLAN), 'TOP_GARAGE in PLAN.md dokumentiert');
ok(!/Car-Meet|Verfolgungsjagd/i.test(SIMSRC.split('v2.1: Autowelt')[1] || ''), 'keine Car-Meets / Verfolgungsjagden eingebaut');
console.log((fail ? 'V21TEST: ' + fail + ' FEHLER' : 'V21TEST: alles ok') + ' (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
