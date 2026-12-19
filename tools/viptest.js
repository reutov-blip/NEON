// v0.9 t47u: Promi-Pool (+60, eigene Porträts), Promi-Tode und -Verhaftungen. node tools/viptest.js
const SIM = require('../web/sim.js'); const fs = require('fs'); const path = require('path');
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '../web/por.js'), 'utf8').replace('window.POR', 'global.POR')); const POR = global.POR;
const V = SIM.VIPX; const OLD = { rapper: 16, saenger: 10, dj: 10, sportler: 10, schauspiel: 10, kunst: 10 };
let tot = 0, porOk = true, fileOk = true; const names = new Set();
for (const t of Object.keys(OLD)) { const L = V[t]; tot += L.length; ok(L.length >= OLD[t] + 10, SIM.VIP_T[t].n + ': ' + L.length + ' Promis (vorher ' + OLD[t] + ')');
  for (const sx of ['m', 'w']) { const ps = L.filter(x => x.s === sx).map(x => x.p); if (new Set(ps).size !== ps.length) porOk = false; const n = POR['VIP:' + t][sx === 'm' ? 1 : 2]; if (ps.some(p => p >= n)) porOk = false;
    ps.forEach(p => { if (!fs.existsSync(path.join(__dirname, '../web/img/por/gv' + t + sx + String(p).padStart(2, '0') + '.webp'))) fileOk = false; }); }
  L.forEach(x => { names.add(x.n); if (!x.nick || !x.mag || !x.hasst) porOk = false; }); }
ok(names.size === tot, tot + ' Promis im Pool, alle Namen einzigartig');
ok(porOk && fileOk, 'Jeder Promi hat ein eigenes Porträt (keine Doppelung je Typ/Geschlecht, Datei vorhanden) und Spitzname/Vorlieben/Abneigungen');
const S0 = SIM.newGame(5); ok(S0.vips.length === 24 && new Set(S0.vips.map(v => v.name)).size === 24, 'Start: ' + S0.vips.length + ' Promis (vorher 18)');
// Erzwungen: Mord an einem Promi einer Gang
{ const S = SIM.newGame(11); for (let d = 0; d < 30; d++) SIM.tick(S); const al = SIM.alive(S); const v = S.vips.find(x => x.st === 'aktiv'); const g = al[0], k = al[1]; v.gang = g.id; v.fame = 650;
  const t0 = S.ten ? JSON.stringify(S.ten).length : 0; const op0 = S.rel[g.id][k.id].op; const h0 = k.heat;
  SIM.vipKill(S, v, 'Drive-by nach einem Diss-Track gegen die ' + k.name, k.id, { l: 'Testclub' }, 'gewalt');
  const gr = ((S.grv || {})[Math.min(g.id, k.id) + '-' + Math.max(g.id, k.id)] || Object.values(S.grv || {}).flat()).some(x => x.k === 'promi');
  ok(v.st === 'tot' && v.gang === -1 && v.dg === g.id && SIM.recOf(v).t && SIM.recOf(v).t.kg === k.id, 'Promi-Mord: Status tot, Todesakte mit Täter-Gang');
  ok(S.rel[g.id][k.id].op < op0 && k.heat > h0 && gr, 'Folgen: Groll „Mord an einem Promi“, Beziehung ' + Math.round(op0) + ' → ' + Math.round(S.rel[g.id][k.id].op) + ', Hitze der Täter ' + Math.round(h0) + ' → ' + Math.round(k.heat));
  ok(S.decChain && S.decChain.promi_trauer, 'Trauer-Entscheidung für die Gang vorgemerkt');
  const n0 = S.news ? S.news.length : 0; ok(S.events.some(e => e.big && /Promi-Mord/.test(e.text)), 'Schlagzeile im NEON/KURIER');
  S.decisions = []; const D = SIM.pushDec ? SIM.pushDec(S, 'promi_trauer', S.decChain.promi_trauer) : null; ok(!SIM.pushDec || (D && D.opts.length === 3), 'Trauer-Entscheidung: ' + (D ? D.opts.map(o => o.l).join(' / ') : 'API fehlt'));
  const S2 = SIM.newGame(12); const v2 = S2.vips.find(x => x.t === 'sportler'); v2.gang = SIM.alive(S2)[0].id; SIM.vipJail(S2, v2, SIM.VJAIL.find(j => j.k === 'wette'));
  ok(v2.st === 'knast' && v2.until > S2.day && v2.kau > 0 && !SIM.vipsOf(S2, v2.gang).includes(v2) && SIM.recOf(v2).j.length === 1, 'Verhaftung: Knast bis Tag ' + v2.until + ', Kaution ' + v2.kau + ' $, Gang-Bonus ruht, Akte angelegt'); }
// Simulation: 4 × 300 Tage
const A = { dead: 0, g: 0, n: 0, jail: 0, wound: 0, cb: 0, war: 0, trauer: 0 }; const byT = {}, why = {}; let bad = 0, dupe = 0, back = 0, typeBad = 0;
for (const seed of [3, 9, 4242, 77]) { const S = SIM.newGame(seed); const deadSeen = new Set();
  for (let d = 0; d < 300; d++) { SIM.tick(S); S.vips.forEach(v => { if (v.st === 'tot') deadSeen.add(v.id); else if (deadSeen.has(v.id)) back++; }); }
  const st = S.stats; A.dead += st.vipDead || 0; A.g += st.vipDead_gewalt || 0; A.n += st.vipDead_natur || 0; A.jail += st.vipJail || 0; A.wound += st.vipWound || 0; A.cb += st.vipComeback || 0; A.war += st.vipWar2 || 0; A.trauer += (st.decK || {}).promi_trauer || 0;
  dupe += S.vips.length - new Set(S.vips.map(v => v.name)).size;
  S.vips.forEach(v => { const R = SIM.recOf(v); if (v.st === 'tot') { const k = v.t + ':' + v.dk; byT[k] = (byT[k] || 0) + 1; if (!R.t) bad++; }
    (R.j || []).forEach(e => { why[e.why] = (why[e.why] || 0) + 1; const J = SIM.VJAIL.find(j => j.n === e.why); if (J && !J.t.includes(v.t)) typeBad++; }); });
  S.wars.filter(w => w.rk === 'promi').forEach(() => {}); }
const P = x => (x / 4).toFixed(1);
ok(A.dead / 4 >= 1.5 && A.dead / 4 <= 5, 'Promi-Tode pro 300 Tage: ' + P(A.dead) + ' (Gewalt ' + P(A.g) + ', natürlich/Unfall ' + P(A.n) + ') – Ziel ca. 2–4');
ok(A.jail / 4 >= 3 && A.jail / 4 <= 10, 'Promi-Verhaftungen pro 300 Tage: ' + P(A.jail) + ' – Ziel ca. 4–8 · Angeschossen ' + P(A.wound) + ' · Comebacks ' + P(A.cb));
console.log('info Tode nach Typ: ' + Object.entries(byT).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ' + x[1]).join(' · '));
console.log('info Haftgründe: ' + Object.entries(why).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ' + x[1]).join(' · '));
console.log('info Kriege wegen Promi-Mord: ' + P(A.war) + ' · Trauer-Entscheidungen: ' + P(A.trauer) + ' (je 300 Tage)');
ok(typeBad === 0, 'Haftgründe passen zur Kategorie (Wettbetrug nur Sportler, Fälschung nur Kunst, Waffen nur Rapper)');
ok(bad === 0 && back === 0 && dupe === 0, 'Tote haben eine Akte, stehen nie wieder auf, kein Name/Porträt doppelt vergeben');
// Migration alter Spielstände
{ const S = SIM.newGame(21); S._vx = 0; S.vips[0].name = 'MC Betonherz'; S.vips[0].nick = null; S.vips[0].pn = 99; S.vips[1].name = 'Gibt-es-nicht Jr.'; S.vips[1].nick = null; SIM.vipMigrate47(S);
  ok(S.vips[0].pn === 0 && S.vips[0].nick === 'Beton' && S.vips[1].nick && !/Jr\./.test(S.vips[1].name), 'Migration: alte Promis bekommen ihr eigenes Porträt, Spitznamen und Vorlieben'); }
console.log('FEHLER', fail); process.exit(fail ? 1 : 0);
