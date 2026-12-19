// v1.5: Screenshots & UI-Prüfung (Ära-Banner, Ären, Dekret, Audienz (v1.6), Chronik, Ehrenhalle, Rivalitäten, Auszeichnungen, Konvoi-Verlauf, Großprojekte)
// NODE_PATH=/workspace/ptdeps/node_modules node tools/v15shots.js [outDir] [demoTage]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/v15/shots/'; fs.mkdirSync(OUT, { recursive: true }); const DAYS = +process.argv[3] || 320;
const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FEHL ') + m); if (!c) fail++; };
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const errs = []; const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + DAYS, { timeout: 0 }); await W(6000);
  await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const info = await p.evaluate(() => { const S = window.__game(); const al = S.gangs.filter(g => g.alive); const best = (f) => al.slice().sort((a, b) => f(b) - f(a))[0].id;
    return { day: S.day, era: S.era && S.era.i, pate: document.querySelector('#btnPate').innerText, gAw: best(g => (g.aw || []).length), gRiv: best(g => (g.riv || []).length * 10 + (g.fallen || []).length), gCv: best(g => (g.rlog || []).length), gProj: best(g => (S.proj || []).filter(x => x.g === g.id && x.st === 'fertig').length) }; });
  console.log(JSON.stringify(info)); ok(/\d+ T/.test(info.pate), 'Ära-Chip im Pate-Knopf: ' + info.pate);
  const shot = async (n, fn, chk, sc) => { await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); await p.evaluate(fn); await W(700); if (sc) { await p.evaluate(x => { const e = [...document.querySelectorAll('.overlay:not(.hidden) .sect, .overlay:not(.hidden) .ph')].find(e => e.innerText.includes(x)); if (e) e.scrollIntoView({ block: 'start' }); }, sc); await W(300); }
    const t = await p.evaluate(() => { const o = [...document.querySelectorAll('.overlay:not(.hidden)')].pop(); return o ? o.innerText : ''; }); await p.screenshot({ path: OUT + n + '.png' });
    ok(!chk || chk.every(c => t.includes(c)), n + (chk ? ' enthält ' + chk.join(', ') : '')); return t; };
  await shot('01_aera_banner', () => window.__ui.openPate('dec'), ['OFFEN', 'VORTEILE', 'NACHTEILE']);
  await shot('02_aera_detail', () => window.__ui.openPate('era'), ['ÄRA-WERTUNG', 'DER ZYKLUS DER 20 ÄREN'], 'DER ZYKLUS');
  await shot('03_dekrete', () => window.__ui.openPate('dek'), ['ALLE DEKRETE']);
  await shot('04_audienzen', () => window.__ui.openPate('aud'), ['AUDIENZEN']); /* v1.6: Audienzen statt Tribunal */
  await shot('05_grossprojekte', () => window.__ui.openPate('proj'), ['Casino-Palast']);
  // Entscheidungen erzwingen: Dekret-Wahl und eine Paten-Audienz (v1.6 statt Tribunal-Schritt) (wie sie im Spiel alle 3–4 Tage kommen)
  const dd = await p.evaluate(() => { const S = window.__game(), P = window.SIM.PAT; const r = {};
    S.era.dec = null; S.era.decAsk = 0; const dk = window.SIM.pushDec(S, 'pate_dekret', { data: { ks: ['omerta', 'hafen', 'kriegsrecht'] } }); r.dek = dk && dk.id;
    const t = P.audStart(S, true); if (t) { const d = window.SIM.pushDec(S, 'pate_aud', { data: { t } }); r.trib = d && d.id; r.story = t.k; } return r; });
  console.log('Entscheidungen: ' + JSON.stringify(dd));
  if (dd.dek) await shot('06_dekret_wahl', `window.__ui.openDec(${dd.dek})`, ['Paten-Dekret'.toUpperCase().slice(0, 5)]); else ok(false, 'Dekret-Entscheidung');
  if (dd.trib) await shot('07_audienz', `window.__ui.openDec(${dd.trib})`, ['AUDIENZ BEIM PATEN']); else ok(false, 'Paten-Audienz');
  await shot('08_chronik_meilensteine', `window.__ui.gangChron(${info.gAw})`, ['GANG-CHRONIK', 'MEILENSTEINE', 'EHRENHALLE', 'ALTE RIVALITÄTEN', 'ANFÜHRER-VERLAUF']);
  await shot('09_chronik_rivalitaeten', `window.__ui.gangChron(${info.gRiv})`, ['GEFALLENEN-GEDENKSTÄTTE'], 'GEFALLENEN');
  await shot('10_imperium_auszeichnungen', `window.__ui.gangImp(${info.gAw})`, ['AUSZEICHNUNGEN DER GANG'], 'AUSZEICHNUNGEN DER GANG');
  const imp = await p.evaluate(() => { const o = document.querySelector('#ovGang'); return { troph: /TROPHÄEN/.test(o.innerText), cv: !!o.querySelector('.cvhtog'), cvh: !!o.querySelector('.cvhist.hidden') }; });
  ok(!imp.troph, 'Imperium ohne Trophäen'); ok(!imp.cv || imp.cvh, 'Konvoi-Verlauf eingeklappt');
  await shot('11_konvoi_verlauf_zu', `window.__ui.gangRt(${info.gCv})`, ['WARENROUTEN']); /* v2.0: Warenrouten im Reiter Routen */
  await p.evaluate(() => { const s = document.querySelector('#ovGang .cvhtog'); if (s) s.scrollIntoView(); }); await W(300); await p.screenshot({ path: OUT + '11_konvoi_verlauf_zu.png' });
  const cid = await p.evaluate(() => { const S = window.__game(); const c = Object.values(S.ch).filter(c => c.st !== 'tot' && (c.med || []).some(m => m.t === 'aw')).sort((a, b) => b.med.length - a.med.length)[0]; return c ? c.id : null; });
  if (cid != null) await shot('12_figur_auszeichnungen', `window.__ui.openChar(${cid})`, ['AUSZEICHNUNGEN'], 'AUSZEICHNUNGEN'); else ok(false, 'keine Figur mit Auszeichnung');
  await shot('13_events_intern', () => { window.__ui.ui.evTab = 'gang'; window.__ui.openEvt(); }, ['INTERNE GANG-EVENTS']);
  await shot('14_events_auszeichnungen', () => { window.__ui.ui.evTab = 'troph'; window.__ui.openEvt(); }, []);
  await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  const pr = await p.evaluate(() => { const S = window.__game(); const f = (S.proj || []).find(x => x.st === 'fertig') || (S.proj || [])[0]; if (f) window.__ui.camTo(f.x, f.y); return f ? f.k : null; }); await W(900); await p.screenshot({ path: OUT + '15_karte_grossprojekt.png' }); console.log('Projekt auf Karte: ' + pr);
  await p.screenshot({ path: OUT + '16_topbar.png', clip: { x: 0, y: 0, width: 915, height: 60 } });
  ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 5).join(' | ')); console.log(fail ? 'FEHLER: ' + fail : 'ALLES OK'); await b.close(); process.exit(fail ? 1 : 0); })();
