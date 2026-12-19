// t55u: Audit – Entscheidungstexte dürfen nur Folgen behaupten, die wirklich simuliert werden.
// Führt jede Option jeder Entscheidung mehrfach auf echten Spielständen aus und vergleicht Schlüsselwörter im Ergebnistext
// (Krankenhaus, Knast/verhaftet, tot, übernimmt, kauft) mit den tatsächlichen Zustandsänderungen. node tools/decaudit.js [-v]
const SIM = require('../web/sim.js'); const V = process.argv.includes('-v');
const KW = [
  ['krankenhaus', /Krankenhaus|Klinik|Notaufnahme|Intensivstation|Krankenbett/i, d => d.hosp > 0 || d.dead > 0 || d.reha > 0],
  ['knast', /\b(Knast|verhaftet|festgenommen|in Haft|U-Haft|hinter Gittern|Handschellen)\b/i, d => d.jail > 0],
  ['tot', /\b(ist tot|stirbt|starb|erschossen|getötet|ermordet|umgebracht|tot aufgefunden|Leiche)\b/i, d => d.dead > 0],
  ['übernimmt', /\b(übernimmt|übernehmen|übernommen)\b.*\b(Block|Revier|Viertel|Club|Laden|Geschäft)/i, d => d.own > 0 || d.biz > 0],
  ['kauft', /\b(kauft|gekauft|kaufen)\b/i, d => d.money > 0 || d.items > 0 || d.vipg > 0 || d.own > 0 || d.biz > 0],
];
const snap = S => ({ ch: Object.fromEntries(Object.values(S.ch).map(c => [c.id, c.st])), v: Object.fromEntries((S.vips || []).map(v => [v.id, v.st + '|' + v.gang])), cops: Object.fromEntries((S.cops || []).map(c => [c.id, c.st])),
  own: S.cells.map(c => c.owner).join(','), biz: S.gangs.map(g => (g.biz || []).length).join(','), money: S.gangs.map(g => Math.round(g.money)).join(','), items: Object.values(S.ch).reduce((a, c) => a + (c.items || []).length, 0), cm: Object.values(S.ch).map(c => Math.round(c.money || 0)).join(','), vm: (S.vips || []).map(v => Math.round(v.money || 0)).join(','),
  esc: (S.stats && S.stats.arrEsc) || 0, mem: S.gangs.reduce((a, g) => a + (g.alive ? g.members : 0), 0), pend: S.gangs.reduce((a, g) => a + (g.pend || []).filter(p => p.f === 'knast').length, 0), until: Object.values(S.ch).filter(c => c.st === 'knast').map(c => c.id + ':' + c.until).concat((S.vips || []).filter(v => v.st === 'knast').map(v => v.id + ':' + v.until)).join(',') });
const diff = (a, b) => { const d = { hosp: 0, jail: 0, dead: 0, own: 0, biz: 0, money: 0, items: 0, vipg: 0 };
  for (const k in b.ch) { const x = a.ch[k], y = b.ch[k]; if (x === y) continue; if (y === 'verletzt') d.hosp++; if (y === 'knast') d.jail++; if (y === 'tot') d.dead++; }
  for (const k in b.v) { const [x, xg] = (a.v[k] || '|').split('|'), [y, yg] = b.v[k].split('|'); if (x !== y) { if (y === 'verletzt') d.hosp++; if (y === 'reha') d.reha = (d.reha || 0) + 1; if (y === 'knast') d.jail++; if (y === 'tot') d.dead++; } if (xg !== yg) d.vipg++; }
  for (const k in b.cops) { if (a.cops[k] !== b.cops[k]) { if (b.cops[k] === 'verletzt') d.hosp++; if (b.cops[k] === 'tot') d.dead++; } }
  if (a.own !== b.own) d.own = 1; if (a.biz !== b.biz) d.biz = 1; if (a.money !== b.money) d.money = 1; if (a.items !== b.items) d.items = 1; if (a.cm !== b.cm || a.vm !== b.vm) d.money = 1; if (b.pend > a.pend) d.jail++; if (b.esc > a.esc) d.jail++; /* v1.0: Festnahme fand statt, Verdächtige entkamen (Fluchtwagen/Fluchtpunkt) */ if (b.mem < a.mem) d.jail++; /* Festnahme namenloser Mitglieder (Zahl sinkt real) */
  { const ua = Object.fromEntries(a.until.split(',').filter(Boolean).map(z => z.split(':'))); b.until.split(',').filter(Boolean).forEach(z => { const [i, u] = z.split(':'); if (ua[i] != null && +u > +ua[i]) d.jail++; }); } return d; };
// Whitelist: Behauptung betrifft eine anonyme Nebenfigur (kein Spielcharakter) – bewusst nicht simuliert.
const WL = { 'doktor #1': 'anonyme Nebenfigur, kein Spielcharakter', 'bankraub #0': 'anonyme Nebenfigur, kein Spielcharakter', 'chirurg #1': 'anonyme Nebenfigur, kein Spielcharakter', 'antrag #1': 'anonyme Nebenfigur, kein Spielcharakter', 'gd_docker4 #2': 'anonyme Nebenfigur, kein Spielcharakter', 'gd_drachen2 #2': 'anonyme Nebenfigur, kein Spielcharakter', 'pd_12 #1': 'anonyme Nebenfigur (Kassierer), kein Spielcharakter', 'pd_20 #0': 'anonymer Schütze, kein Spielcharakter', 'gd_wa_krankenhaus #1': 'Negation ("nicht am Krankenbett"), keine Folge behauptet' };
const base = []; for (const sd of [11, 4242, 909]) { const S = SIM.newGame(sd); for (let d = 0; d < 90; d++) SIM.tick(S); base.push(JSON.stringify(S)); }
let runs = 0, bad = [], keys = Object.keys(SIM.DEC), skipped = 0; const claimN = {};
for (const k of keys) { const D = SIM.DEC[k]; let any = false;
  for (let i = 0; i < D.opts.length; i++) for (let t = 0; t < 6; t++) {
    const S = JSON.parse(base[t % base.length]); S.decisions = []; S.rng = (S.rng || 1) + t * 7919 + i * 31;
    const d = SIM.pushDec(S, k, D.chain ? { data: {} } : null); if (!d) continue; any = true; const a = snap(S); const msg = SIM.decide(S, d.id, i) || ''; const b = snap(S); runs++;
    const df = diff(a, b);
    for (const [n, re, okf] of KW) if (re.test(msg)) { claimN[n] = (claimN[n] || 0) + 1; if (!okf(df)) bad.push(k + ' #' + i + ' „' + D.opts[i].l + '“ behauptet ' + n.toUpperCase() + ' ohne Wirkung: ' + msg.slice(0, 140)); } }
  if (!any) skipped++; }
const all = [...new Set(bad.map(b => b.replace(/ behauptet .*$/, '')))]; const wl = all.filter(u => WL[u.replace(/ „.*$/, '')]); const uniq = all.filter(u => !wl.includes(u));
wl.forEach(u => console.log('WHITELIST ' + u + ' – ' + WL[u.replace(/ „.*$/, '')]));
console.log('Entscheidungen: ' + keys.length + ' (' + skipped + ' ohne passenden Kontext übersprungen) · Ausführungen: ' + runs + ' · Behauptungen: ' + JSON.stringify(claimN));
uniq.forEach(u => console.log('FEHL ' + (V ? bad.find(b => b.startsWith(u)) : u)));
console.log(uniq.length ? 'DECAUDIT: ' + uniq.length + ' Optionen behaupten Folgen ohne Wirkung' : 'DECAUDIT: alles OK – keine behauptete Folge ohne echte Wirkung'); process.exit(uniq.length ? 1 : 0);
