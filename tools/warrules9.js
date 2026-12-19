/* v0.9 Kriegsregeln-Test:
   (a) Groll ≤ −70 → offizielle Kriegserklärung mit Schlagzeile + Groll-Grund
   (b) Anführer von Feind-Gang getötet → garantierte Kriegserklärung (0 Fälle ohne Krieg)
   (c) Friedenschance steigt mit Eskalation (gemessen in balance9.js)
   (d) Stromausfall/Blackout vollständig entfernt (grep) */
const fs = require('fs'), path = require('path'); const SIM = require('../web/sim.js'); let err = 0; const out = [];
// (b)
let bT = 0, bOk = 0, bSkip = 0;
for (let s = 1; s <= 40; s++) { const S = SIM.newGame(s * 1543 + 7); for (let d = 0; d < 20 + (s % 5) * 30; d++) SIM.tick(S);
  const al = SIM.alive(S); let pair = null; for (const a of al) { for (const b of al) { if (a.id !== b.id && !SIM.warBetween(S, a.id, b.id)) { pair = [a, b]; break; } } if (pair) break; } if (!pair) { bSkip++; continue; }
  const [va, kb] = pair; const boss = S.ch[va.leader.cid]; const killer = SIM.chars(S).find(c => c.gang === kb.id && c.st === 'frei'); if (!boss || !killer || boss.st === 'tot') { bSkip++; continue; }
  SIM.killChar(S, boss, killer, 'Testmord'); bT++; SIM.tick(S); SIM.tick(S);
  const w = SIM.warBetween(S, va.id, kb.id) || S.wars.find(x => x.start >= S.day - 2 && [x.a, x.b].includes(va.id) && [x.a, x.b].includes(kb.id));
  if (!va.alive || !kb.alive || w) bOk++; else { err++; out.push('FEHLER (b) Spiel ' + s + ': kein Krieg nach Anführer-Mord'); }
  if (w && s === 3) out.push('  Beispiel (b): ' + (S.events.find(e => e.war === w.id && /beginnt/.test(e.text)) || {}).text); }
out.push('(b) Anführer-Morde erzwungen: ' + bT + ' · mit Kriegserklärung/aufgelöst: ' + bOk + ' · ohne Krieg: ' + (bT - bOk) + ' · übersprungen: ' + bSkip);
// (a)
let aT = 0, aW = 0, aHead = 0, aWhy = 0; const dd = [];
for (let s = 1; s <= 40; s++) { const S = SIM.newGame(s * 977 + 3); for (let d = 0; d < 30; d++) SIM.tick(S);
  const al = SIM.alive(S); const a = al[s % al.length], b = al[(s * 3 + 1) % al.length]; if (a.id === b.id || SIM.warBetween(S, a.id, b.id)) continue;
  aT++; const hold = () => { S.rel[a.id][b.id].op = -90; S.rel[b.id][a.id].op = -90; S.treaties = S.treaties.filter(t => !([t.a, t.b].includes(a.id) && [t.a, t.b].includes(b.id))); S.talkCd[[a.id, b.id].sort((x, y) => x - y).join('-')] = 0; };
  let got = null; for (let d = 0; d < 60 && !got; d++) { hold(); SIM.tick(S); got = SIM.warBetween(S, a.id, b.id); if (got) dd.push(d + 1); }
  if (got) { aW++; const ev = S.events.find(e => e.war === got.id && e.head); if (ev && /Krieg/.test(ev.head)) aHead++; if (got.groll || got.reason) aWhy++; if (s === 5) out.push('  Beispiel (a): ' + (ev ? ev.head : got.reason)); } }
out.push('(a) Paare mit Beziehung −90: ' + aT + ' · Krieg binnen 60 Tagen: ' + aW + ' (' + Math.round(100 * aW / Math.max(1, aT)) + ' %) · Ø ' + (dd.reduce((x, y) => x + y, 0) / Math.max(1, dd.length)).toFixed(1) + ' Tage · mit Schlagzeile: ' + aHead + ' · mit Grund: ' + aWhy);
if (aW / Math.max(1, aT) < 0.6) { err++; out.push('FEHLER (a): zu selten'); }
// (d)
const rx = /blackout|stromausfall|S\.city\._bo|dark\s*=\s*S\.city/i; const hits = [];
['web/sim.js', 'web/ui.js', 'web/texts.js', 'web/gdec.js', 'web/index.html', 'web/style.css', 'tools/tools.js', 'web/audio.js', 'web/lux.js'].forEach(f => { const p = path.join(__dirname, '..', f); if (!fs.existsSync(p)) return; fs.readFileSync(p, 'utf8').split('\n').forEach((L, i) => { if (rx.test(L) && !/v0\.9: Stromausfall-Mechanik entfernt/.test(L)) hits.push(f + ':' + (i + 1)); }); });
out.push('(d) grep Stromausfall/Blackout: ' + (hits.length ? hits.join(', ') : '0 Treffer'));
if (hits.length) err++;
{ const S = SIM.newGame(5); S.city.blackout = 99; SIM.migrate9(S); if (S.city.blackout !== undefined) { err++; out.push('FEHLER (d): migrate9 entfernt alten Blackout-Zustand nicht'); } if (SIM.TOOLS.some(t => t.id === 'stromausfall')) { err++; out.push('FEHLER (d): Werkzeug Stromausfall existiert noch'); } if ((SIM.CITY_EV || []).some(e => e.k === 'blackout')) { err++; out.push('FEHLER (d): Stadt-Event blackout existiert noch'); } }
console.log(out.join('\n')); console.log(err ? 'WARRULES: ' + err + ' FEHLER' : 'WARRULES: alles OK'); process.exit(err ? 1 : 0);
