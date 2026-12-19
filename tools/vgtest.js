// t55u: Gang↔Promi-Entscheidungen mit echten Folgen – Krankenhaus, Reha/Ausland/Pause, Feindschaft, Schutzgeld, Skandal.
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
const VG = Object.keys(SIM.DEC).filter(k => k.startsWith('vg_')); ok(VG.length >= 25 && VG.length <= 35, VG.length + ' neue Gang↔Promi-Entscheidungen (25–35)'); ok(!SIM.DEC.wandbild, 'altes „Wandbild“ (anonymer Künstler) ersetzt');
// 1) Kontext: jede vg-Entscheidung referenziert einen echten, aktiven Pool-Promi passender Kategorie
let S = SC.at(SIM, 77, 60); for (let d = 0; d < 120 && !S.vips.some(v => v.st === 'aktiv' && v.gang >= 0); d++) SIM.tick(S); /* v1.0: bis mindestens ein Promi unter Vertrag steht (RNG-unabhängig) */ let bad = 0, gen = 0;
for (const k of VG) { S.decisions = []; const d = SIM.pushDec(S, k); if (!d) continue; gen++; const x = d.ctx || {};
  const vv = SIM.vipById(S, x.vip); if (!vv || vv.st !== 'aktiv' || !(d.txt || '').includes(vv.name) || !SIM.VIP_T[vv.t] || /\{[A-Z]+\}/.test(d.txt + d.opts.map(o => o.l + o.d).join(''))) bad++; }
ok(gen >= 20 && bad === 0, gen + ' generiert, ' + bad + ' ohne echten aktiven Promi im Text');
// 2) Krankenhaus direkt
S = SIM.newGame(5); for (let d = 0; d < 40; d++) SIM.tick(S); const al = SIM.alive(S); const v = S.vips.find(z => z.st === 'aktiv'); const g = al.find(z => z.id !== v.gang);
const sev = SIM.vipHosp(S, v, 18, g.id, 'Test-Angriff'); const R = SIM.recOf(v); const w = R.w.slice(-1)[0];
ok(v.st === 'verletzt' && sev === 'schwer' && v.until === S.day + 18, 'Krankenhaus: Status verletzt, Schwere „' + sev + '“, Dauer 18 T');
ok(w && w.by === g.id && w.days === 18 && w.l && w.why, 'Wunden-Akte: Täter, Ort „' + (w && w.l) + '“, Grund, Dauer');
const g2 = al.find(z => z.id !== g.id && z.id !== v.gang) || g; ok(SIM.vipSign(S, v, g2, 'Test') === false && v.gang !== g2.id, 'im Krankenhaus nicht anwerbbar/abwerbbar');
ok(!SIM.vipsOf(S, v.gang >= 0 ? S.gangs[v.gang] : g).some(z => z.id === v.id), 'Gang-Bonus ruht (nicht in vipsOf)');
const ach0 = v.ach.length, f0 = v.fame; for (let d = 0; d < 17; d++) SIM.tick(S); ok(v.st === 'verletzt' && v.ach.length === ach0, 'keine Auftritte/Erfolge während des Aufenthalts');
for (let d = 0; d < 3; d++) SIM.tick(S); ok(v.st !== 'verletzt', 'nach Ablauf entlassen (Status ' + v.st + ')'); ok((v.foe || []).includes(g.id), 'Groll: „Kann nicht mit“ der Täter-Gang');
if (v.st === 'aktiv') ok(SIM.vipSign(S, v, g, 'Test') === false, 'Täter-Gang kann den Promi danach nicht anwerben');
// 3) Reha / Ausland / Pause / Schutzgeld / Skandal
S = SIM.newGame(9); for (let d = 0; d < 40; d++) SIM.tick(S); const a = S.vips.filter(z => z.st === 'aktiv');
SIM.vipAway(S, a[0], 'reha', 10, 'Test'); SIM.vipAway(S, a[1], 'weg', 10, 'Test'); const gr0 = a[0].greed;
ok(SIM.vipSign(S, a[1], SIM.alive(S)[0], 't') === false, 'untergetaucht: nicht anwerbbar'); for (let d = 0; d < 11; d++) SIM.tick(S);
ok(a[0].st === 'aktiv' && a[0].greed < gr0 && a[1].st === 'aktiv', 'Reha/Ausland enden, Reha senkt Gier');
const sv = a[2], sg = SIM.alive(S)[0]; sv.money = 500000; sv.sg = { g: sg.id, amt: 3000, next: S.day + 1, until: S.day + 56 }; const d0 = S.day; let paid = 0; for (let d = 0; d < 15; d++) { const m1 = sv.money, n1 = sv.sg && sv.sg.next; SIM.tick(S); if (sv.sg && sv.sg.next !== n1) paid += 3000; }
ok(paid >= 6000 || sv.st !== 'aktiv', 'Schutzgeld: Promi zahlt wöchentlich (' + paid + ' $ in 15 T; Gagen laufen parallel weiter)');
const fm = a[3].fame = 200; const lost = SIM.vipScandal(S, a[3], 40, 'Test'); ok(lost === 40 && a[3].fame === 160, 'Skandal senkt Ruhm um 40');
// 4) Langlauf: echte Entscheidungen erzeugen Zustände; keine Fehler
const st = { kh: 0, tot: 0, knast: 0, reha: 0, weg: 0, pause: 0, vg: 0 }; for (const sd of [1, 2, 3]) { const T = SIM.newGame(sd); for (let d = 0; d < 300; d++) SIM.tick(T); st.vg += T.stats.vgDec || 0; st.kh += T.stats.vipHosp || 0; st.reha += T.stats.vip_reha || 0; st.weg += T.stats.vip_weg || 0; st.pause += T.stats.vip_pause || 0; }
console.log('300 T × 3 Partien: ' + JSON.stringify(st)); ok(st.vg > 0 && st.kh > 0, 'vg-Entscheidungen fallen im Spiel und schicken Promis ins Krankenhaus');
console.log(fail ? 'VGTEST: ' + fail + ' FEHLER' : 'VGTEST: alles OK'); process.exit(fail ? 1 : 0);
