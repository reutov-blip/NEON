// v0.9 Akten-Test: NODE_PATH=/tmp/pt/node_modules node tools/rectest.js
// Prüft: keine "???"-Geheimhaltung; Bargeld/Vermögen/Knast/Kills/Wunden in Charakteransicht antippbar; Polizisten (Festnahmen/Bargeld/Vermögen) und Promis (Vermögen);
// Einträge springen zu Opfer/Beamtem/Ort; Bargeld-Summe = Einnahmen − Ausgaben; Save-Migration alter Stände.
const puppeteer = require('puppeteer-core'); const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */
(async () => {
  let err = 0; const out = []; const F = m => { err++; out.push('FEHLER ' + m); };
  { // Sim: Buchführung stimmt, Migration
    const S = SC.at(SIM, 31, 160); SIM.mDaily(S); let bad = 0, n = 0;
    SIM.chars(S).concat(S.cops, S.vips).forEach(c => { if (!c.rec || c.st === 'tot') return; n++; const t = Object.values(c.rec.ms).reduce((s, e) => s + e[0] - e[1], 0); if (Math.abs(t - c.money) > 2) bad++; });
    out.push('Buchführung: ' + n + ' Personen geprüft, Abweichungen: ' + bad); if (bad) F('Bargeld ≠ Summe der Quellen bei ' + bad);
    const ks = SIM.chars(S).filter(c => c.kills > 0); const withRec = ks.filter(c => c.rec && c.rec.k.length).length; out.push('Kills mit Akte: ' + withRec + '/' + ks.length); if (withRec < ks.length * 0.95) F('Kills ohne Akte');
    const ws = SIM.chars(S).filter(c => c.wounds > 0 && c.rec && c.rec.w.length).length, js = SIM.chars(S).filter(c => c.arrests > 0 && c.rec && c.rec.j.length).length; out.push('Wunden-Akten ' + ws + ' · Haft-Akten ' + js);
    const closed = SIM.chars(S).reduce((s, c) => s + (c.rec ? c.rec.j.filter(e => e.out).length : 0), 0); const outs = {}; SIM.chars(S).forEach(c => c.rec && c.rec.j.forEach(e => { if (e.out) outs[e.out] = (outs[e.out] || 0) + 1; })); out.push('Haft-Ausgänge: ' + JSON.stringify(outs)); if (!closed) F('keine abgeschlossenen Haftstrafen');
    const lim = SIM.chars(S).some(c => c.rec && (c.rec.m.length > SIM.REC_LIM.m || c.rec.k.length > SIM.REC_LIM.k || c.rec.w.length > SIM.REC_LIM.w || c.rec.j.length > SIM.REC_LIM.j)); if (lim) F('Limit überschritten');
    const O = JSON.parse(JSON.stringify(S)); delete O._recV; SIM.chars(O).concat(O.cops).forEach(c => { delete c.rec; delete c._m; }); SIM.migrate9(O); SIM.tick(O); SIM.tick(O);
    const mk = SIM.chars(O).filter(c => c.rec && c.rec.k.length).length; const mi = SIM.chars(O).filter(c => c.items.length && c.rec && Object.keys(c.rec.io).length).length; out.push('Migration: Kill-Akten rekonstruiert ' + mk + ' · Besitz-Herkunft ' + mi); if (!mk || !mi) F('Migration');
  }
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=220'); await new Promise(r => setTimeout(r, 3500));
  const R = await p.evaluate(async () => { const S = __game(), U = __ui; const W = ms => new Promise(r => setTimeout(r, ms)); const res = {}; const click = sel => { const e = document.querySelector(sel); if (!e) return false; e.click(); return true; };
    const live = c => c.st !== 'tot' && c.rec && c.rec.k.some(e => e.v != null && S.ch[e.v]) && c.rec.j.some(e => e.cop != null); const c = SIM.chars(S).filter(c => live(c) && c.wounds > 0).sort((a, b) => b.kills - a.kills)[0] || SIM.chars(S).filter(live)[0];
    U.openChar(c.id); await W(150); res.q3 = document.body.innerHTML.includes('???');
    for (const k of ['k', 'j', 'w', 'm', 'v']) { const ok = click('[data-rec="' + k + ':ch:' + c.id + '"]'); await W(120); const ov = document.querySelector('#ovRec'); res[k] = ok && !ov.classList.contains('hidden') ? ov.querySelectorAll('.rrow2, .rr').length : -1; if (k === 'k') { const ln = ov.querySelector('.rlink[data-char]'); res.kLink = !!ln; if (ln) { const vid = +ln.dataset.char; ln.click(); await W(150); res.kJump = ov.classList.contains('hidden') && !document.querySelector('#ovChar').classList.contains('hidden') && document.querySelector('#ovChar').innerHTML.includes('data-rec="k:ch:' + vid + '"'); U.openChar(c.id); await W(100); } }
      if (k === 'w') { const loc = ov.querySelector('.rloc[data-cell]'); res.wLoc = !!loc; } if (k === 'j') { const cp = ov.querySelector('.rlink[data-cop]'); res.jCop = !!cp; if (cp) { cp.click(); await W(150); res.jJump = !document.querySelector('#ovPolice').classList.contains('hidden'); document.querySelector('#ovPolice').classList.add('hidden'); U.openChar(c.id); await W(100); } }
      document.querySelector('#ovRec').classList.add('hidden'); }
    res.nick = c.nick; res.kills = c.kills; res.wounds = c.wounds; if (!c.wounds) { const c2 = SIM.chars(S).find(x => x.st !== 'tot' && x.rec && x.rec.w.length); U.openRec('w', 'ch', c2.id); await W(100); res.w = document.querySelectorAll('#ovRec .rrow2').length; res.wLoc = !!document.querySelector('#ovRec .rloc, #ovRec .rloc0'); }
    const cop = S.cops.filter(x => x.arrests > 0).sort((a, b) => b.arrests - a.arrests)[0]; U.openPolice(cop.id); await W(150); res.copQ3 = document.querySelector('#ovPolice').innerHTML.includes('???') || document.querySelector('#ovPolice').innerHTML.includes('Dienstakte beschaffen');
    for (const k of ['a', 'm', 'v']) { const ok = click('[data-rec="' + k + ':cop:' + cop.id + '"]'); await W(120); res['cop_' + k] = ok && !document.querySelector('#ovRec').classList.contains('hidden') ? document.querySelectorAll('#ovRec .rrow2, #ovRec .rr').length : -1; document.querySelector('#ovRec').classList.add('hidden'); }
    document.querySelector('#ovPolice').classList.add('hidden'); const v = S.vips.find(x => x.st === 'aktiv'); U.openVip(v.id); await W(150); const okv = click('[data-rec="m:vip:' + v.id + '"]'); await W(120); res.vip = okv && !document.querySelector('#ovRec').classList.contains('hidden') ? document.querySelectorAll('#ovRec .rr').length : -1;
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const g = SIM.alive(S)[0]; U.openGang(g.id); await W(150); res.gangQ3 = document.querySelector('#ovGang').innerHTML.includes('???') || document.querySelector('#ovGang').innerHTML.includes('Buchhaltung kopieren');
    return res; });
  out.push('UI: ' + JSON.stringify(R));
  if (R.q3 || R.copQ3 || R.gangQ3) F('"???" bzw. Aufdeck-Werkzeug noch sichtbar');
  ['k', 'j', 'w', 'm', 'v', 'cop_a', 'cop_m', 'cop_v', 'vip'].forEach(k => { if (!(R[k] > 0)) F('Aufschlüsselung ' + k + ' leer/fehlt'); });
  if (!R.kLink || !R.kJump) F('Kill-Eintrag springt nicht zum Opfer'); if (!R.jCop || !R.jJump) F('Haft-Eintrag springt nicht zum Beamten');
  if (errs.length) F('JS: ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(out.join('\n')); console.log(err ? 'RECTEST: ' + err + ' FEHLER' : 'RECTEST: alles OK'); process.exit(err ? 1 : 0);
})();
