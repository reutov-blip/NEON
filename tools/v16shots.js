// v1.6: Screenshots & UI-Prüfung (Rangliste nach Gang-Respekt, Gang-Fenster mit Ressourcen-Pop-ups & Mitgliederliste, Imperium, Paten-Audienz,
// Charakterfenster mit Reitern, Justiz-Details, Ehrenhalle, Treueprobe, Live-Ticker: Konvois nur bei Schießereien/Beschlagnahmungen).  node tools/v16shots.js [ausgabeordner] [tage]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/v16/shots/'; fs.mkdirSync(OUT, { recursive: true }); const DAYS = +process.argv[3] || 260;
const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + DAYS, { timeout: 0 }); await W(6000);
  await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const shot = async (nm, fn, chk, keep) => { if (!keep) await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
    try { await p.evaluate(fn); } catch (e) { ok(false, nm + ': ' + e.message); return ''; } await W(700);
    const t = await p.evaluate(() => { const o = [...document.querySelectorAll('.overlay:not(.hidden)')].sort((a, b) => (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0))[0]; return o ? o.innerText : document.body.innerText; });
    await p.screenshot({ path: OUT + nm + '.png' }); const miss = (chk || []).filter(c => !t.toLowerCase().includes(c.toLowerCase())); ok(!miss.length, nm + (chk ? ' enthält ' + chk.join(', ') : '') + (miss.length ? ' – fehlt: ' + miss.join(', ') : '')); return t; };
  const info = await p.evaluate(() => { const S = window.__game(); const al = window.SIM.alive(S).sort((a, b) => b.members - a.members); const c = window.SIM.chars(S).filter(c => c.st !== 'tot' && c.gang >= 0 && c.bio.length >= 8 && c.items.length >= 3).sort((a, b) => b.rep - a.rep)[0];
    return { g: al[0].id, g2: al[1].id, c: c ? c.id : al[0].leader.cid }; });
  // Rangliste
  await shot('01_rangliste_gang_respekt', () => { window.__ui.openRank(); [...document.querySelectorAll('#ovRank button')].find(b => /^\s*Gangs/.test(b.textContent)).click(); }, ['GANG-RESPEKT', 'WORAUS SICH DER GANG-RESPEKT SPEIST']);
  const t1 = await p.evaluate(() => document.querySelector('#ovRank').innerText); ok(!/30 TAGE|MACHT · LETZTE|PLATZ-VERLAUF/i.test(t1), 'Rangliste ohne 30-Tage-Spalte und rechte Diagramme');
  await shot('02_prognose_kampf_um_die_spitze', () => { window.__ui.openRank(); [...document.querySelectorAll('#ovRank button')].find(b => /Prognose/.test(b.textContent)).click(); }, ['KAMPF UM DIE SPITZE', 'Punkte Vorsprung', 'Prognose']);
  // Gang-Fenster
  const tg = await shot('03_gang_uebersicht', `window.__ui.ui.gtab = 'ov'; window.__ui.openGang(${info.g})`, ['RESSOURCEN', 'Schlagkraft', 'Einfluss', 'MITGLIEDER', 'aktiv', 'im Knast', 'verletzt']);
  ok(!/GEDANKEN LESEN|PERSÖNLICHKEIT\n/.test(tg) && !/Mitgl\./.test(tg), 'Gang-Fenster: keine Gedanken, keine Persönlichkeitswerte, keine Mitgl./Waffen-Kacheln');
  for (const [k, nm, c] of [['geld', '04_pop_geld', ['EINNAHMEN', 'AUSGABEN']], ['ans', '05_pop_ansehen', ['GEWONNEN DURCH']], ['hitze', '06_pop_hitze', ['Abkühlung']], ['schlag', '07_pop_schlagkraft', ['SO ENTSTEHT SIE']], ['einfl', '08_pop_einfluss', ['STRASSE', 'POLITIK']]])
    await shot(nm, `window.__ui.ui.gtab = 'ov'; window.__ui.openGang(${info.g}); document.querySelector('[data-gres^=${k}]').click()`, c);
  const ti = await shot('09_imperium', `window.__ui.gangImp(${info.g})`, ['GESCHÄFTE & IMMOBILIEN', 'FÜHRUNG & ERFOLGE']); ok(!/ROLLEN · \d+ MITGLIEDER/.test(ti), 'Imperium ohne Rollen-Tabelle');
  // Paten-Audienz
  const dd = await p.evaluate(() => { const S = window.__game(), P = window.SIM.PAT; let t = null; for (const g of window.SIM.alive(S)) { t = P.audStart(S, { g: g.id, k: 'bonasera' }); if (t) break; } if (!t) t = P.audStart(S, true); const d = t && window.SIM.pushDec(S, 'pate_aud', { data: { t } }); return d && d.id; });
  if (dd) await shot('10_paten_audienz', `window.__ui.openDec(${dd})`, ['AUDIENZ BEIM PATEN', 'Pate']); else ok(false, 'Audienz');
  await shot('11_paten_audienzen_uebersicht', () => window.__ui.openPate('aud'), ['AUDIENZEN']);
  // Charakter
  await shot('12_charakter_uebersicht', `window.__ui.ui.ctab0 = 'ov'; window.__ui.ui.char = null; window.__ui.openChar(${info.c})`, ['Übersicht', 'Lebenslauf', 'WIRKUNG IM SPIEL', 'PERSÖNLICHKEIT']);
  { const mi = await p.evaluate(() => { const S = __game(); const c = SIM.chars(S).find(c => c.role === 'mitglied' && c.st !== 'tot' && c.gang >= 0); return c ? c.id : -1; });
    const tm = await shot('12b_charakter_mitglied_merkmale', `window.__ui.ui.ctab0 = 'ov'; window.__ui.ui.char = null; window.__ui.openChar(${mi})`, ['WIRKUNG IM SPIEL']);
    ok(await p.evaluate(() => { const r = document.querySelectorAll('#ovChar .mkrow .mk[title]'); return r.length >= 1 && [...r].every(x => x.title.length > 20); }), 'Merkmale beim einfachen Mitglied im Kopfbereich, mit Tooltip');
    await p.evaluate(cid => { window.__ui.ui.ctab0 = 'ov'; window.__ui.ui.char = null; window.__ui.openChar(cid); }, info.c); }
  await shot('13_charakter_lebenslauf', `document.querySelector('[data-ctab=bio]').click()`, ['LEBENSLAUF', 'Monat'], true);
  await shot('14_charakter_besitz', `document.querySelector('[data-ctab=bes]').click()`, ['BESITZ', 'ERRUNGENSCHAFTEN'], true);
  // Justiz
  await shot('15_justiz', () => window.__ui.openWar('justiz'), ['ABGESCHLOSSEN', 'ANTIPPEN FÜR DETAILS']);
  for (const [k, nm, c] of [['a', '16_justiz_festnahmen', ['FESTNAHMEN', 'WER', 'WO', 'WAS']], ['u', '17_justiz_urteile', ['URTEILE', 'Tage Haft']], ['f', '18_justiz_freisprueche', ['FREISPRÜCHE', 'Freispruch']], ['r', '19_justiz_grossrazzien', ['GROSSRAZZIEN', 'ERGEBNIS']]])
    await shot(nm, `window.__ui.openWar('justiz'); document.querySelector('[data-jt=${k}]').click()`, c);
  await shot('20_justiz_akte', () => { window.__ui.openWar('justiz'); document.querySelector('#ovWar [data-case]').click(); }, ['AKTE NR.', 'VERLAUF DER AKTE']);
  // Ehrenhalle, Treueprobe, Ticker
  await shot('21_ehrenhalle_live', `window.__ui.gangChron(${info.g})`, ['EHRENHALLE', 'Höchster Respekt']);
  await shot('22_gott_werkzeug_treueprobe', `window.__ui.openArsenal('treue')`, ['Treueprobe erzwingen']);
  await shot('23_live_ticker', () => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const b = document.querySelector('#feedChips [data-ff=alle]'); if (b) b.click(); });
  const ft = await p.evaluate(() => document.querySelector('#feed') ? document.querySelector('#feed').innerText : ''); ok(ft.split('\n').filter(l => /Konvoi/.test(l)).every(l => /Coup|Hinterhalt|Schüsse|stoppt|beschlagnahmt/.test(l)), 'Live-Ticker: Konvois nur noch bei Schießereien und Beschlagnahmungen');
  ok(!errs.length, 'keine JS-Fehler' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fail ? 'V16SHOTS: ' + fail + ' FEHLER (' + n + ' Prüfungen)' : 'V16SHOTS: alles OK (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0); })();
