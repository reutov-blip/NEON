// v1.0 / v1.0.1 UI-Test (v1.0.1: Konvois unsichtbar, Routen-Knopf + -Fenster, nur gewählte Strecke, Ring-Marker; „shots101“ → screenshots/v1.0.1/): Topbar-Button „Coups“, Coup-Übersicht/Detail/Live-Fenster, Konvoi auf der Karte + Detail, Gang-/Charakter-Abschnitte,
// Ticker-Filter, Überlappungen, Android-Zurück. Schreibt die 8 Screenshots nach screenshots/v1.0/ (mit Argument „shots“).
// NODE_PATH=/workspace/ptdeps/node_modules node tools/v10uitest.js [shots]
const puppeteer = require('puppeteer-core');
const DIR = '/workspace/neon-syndikat/web', OUT = '/workspace/neon-syndikat/screenshots/v1.0/'; const SHOTS = process.argv[2] === 'shots', SHOTS101 = process.argv[2] === 'shots101', OUT101 = '/workspace/neon-syndikat/screenshots/v1.0.1/';
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message)); p.on('console', m => { if (m.type() === 'error') E.push(m.text()); });
  await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=70'); await W(2500);
  const shot = async (name, v101) => { if (v101 ? SHOTS101 : SHOTS) await p.screenshot({ path: (v101 ? OUT101 : OUT) + name + '.png' }); };
  const reset = () => p.evaluate(() => { window.__ui.quiet && window.__ui.quiet(); for (let i = 0; i < 8; i++) window.onAndroidBack && window.onAndroidBack(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  // ---- Vorbereitung im Spiel: abgeschlossener Coup (Historie) + laufender Coup B ----
  const prep = await p.evaluate(() => { const S = __game(); const O = SIM.OPS; S.hs.next = 1e9; S.hs.list.slice().forEach(h => O.hAbort(S, h, 'Test', true));
    const al = SIM.alive(S).slice().sort((a, b) => b.members - a.members); const g = al[0], g2 = al[1]; [g, g2].forEach(x => { x.ruf = Math.max(x.ruf || 0, 330); x.money = Math.max(x.money, 160000); });
    const A = O.startHeist(S, g, 'juwelier'); for (let i = 0; i < 40 && A.ph < 3; i++) { A.copWait = 0; SIM.tick(S); } A.forceOut = 'voll'; for (let i = 0; i < 40 && A.ph < 5; i++) SIM.tick(S); for (let i = 0; i < 60 && S.hs.list.includes(A); i++) SIM.tick(S);
    let B = null, C2 = null; const snap = JSON.stringify(S); /* v1.0: RNG-robust – bis zu 6 Anläufe, bis Coup B in der Vorbereitung steht */
    for (let t = 0; t < 6; t++) { if (t) { const S2 = JSON.parse(snap); S2.rng = (S2.rng + t * 7919) | 0; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, SIM.migrate10(S2)); }
      const G1 = S.gangs[g.id], G2 = S.gangs[g2.id]; G1.money = Math.max(G1.money, 160000); G2.money = Math.max(G2.money, 160000);
      B = O.startHeist(S, G1, 'zentralbank'); C2 = O.startHeist(S, G2, 'casino') || O.startHeist(S, G2, 'privatbank'); if (!B) continue;
      for (let i = 0; i < 40 && B.ph < 3 && S.hs.list.includes(B); i++) { B.copWait = 0; B.forceOut = 'voll'; if (C2) C2.copWait = 0; SIM.tick(S); }
      if (S.hs.list.includes(B) && B.ph >= 3 && B.ph < 5 && (!C2 || S.hs.list.includes(C2))) break; }
    // Lücke: Knacker sitzt (warten)
    const sl = B.crew.find(s => s.r === 'knacker'); const c = S.ch[sl.cid]; B.force = 'warten'; for (let i = 0; i < 5 && c.st !== 'knast'; i++) SIM.arrest(S, c, 4, 'Razzia'); if (c.st !== 'knast') { c.st = 'knast'; c.until = S.day + 4; } SIM.tick(S); delete B.forceOut; /* 2.7.0: erst nach dem letzten Tick löschen */
    window.__ui.quiet(); window.__ui.setClock(1432); window.__ui.renderAll(); return { A: A.id, Ares: A.res, B: B.id, Bph: B.ph, C: C2 ? C2.id : null, g: g.id, gap: B.crew.filter(s => s.st !== 'ok').map(s => s.r + ':' + s.why).join(','), hsH: (g.hsH || []).length }; });
  ok(prep.Ares === 'voll' && prep.hsH >= 1, 'Vorbereitung: Juwelier-Coup abgeschlossen (Gang-Historie ' + prep.hsH + ')');
  ok(prep.Bph >= 3 && /knacker/.test(prep.gap), 'Laufender Zentralbank-Coup mit Lücke: ' + prep.gap);
  // ---- Topbar ----
  /* v2.3 5B: Zähler/Leuchten wandern auf den Bereich „Konflikte“; die Topbar-Prüfungen laufen in der klassischen Bedienung */
  const dkB = await p.evaluate(() => { const a = document.querySelector('#area_konflikt'); if (!a || a.hidden) return null; const bd = a.querySelector('.cbadge'); return { n: +bd.textContent || 0, glow: a.classList.contains('glow'), sum: (+document.querySelector('#coupN').textContent || 0) + (+document.querySelector('#routeN').textContent || 0) }; });
  if (dkB) { ok(dkB.n === dkB.sum && dkB.n >= 2 && dkB.glow, '5 Bereiche: „Konflikte“ leuchtet, Zähler ' + dkB.n + ' = Coups + Routen'); await p.evaluate(() => window.__ui.dockApply(false)); await W(150); }
  const tb = await p.evaluate(() => { const b = document.querySelector('#btnCoup'); const r = b.getBoundingClientRect(); const n = document.querySelector('#coupN'); const nr = n.getBoundingClientRect(); const top = document.querySelector('#top').getBoundingClientRect();
    return { vis: r.width > 0, glow: b.classList.contains('glow'), n: n.textContent, nVis: !n.classList.contains('hidden'), inTop: nr.top >= top.top - 8 && nr.right <= innerWidth, w: Math.round(r.width) }; });
  ok(tb.vis && tb.glow && tb.nVis && +tb.n >= 2 && tb.inTop, 'Topbar: „Coups“ leuchtet, Zähler ' + tb.n + ', im Bild (' + tb.w + ' px)');
  await shot('08-topbar-coups');
  // ---- Coup-Übersicht ----
  await p.evaluate(() => document.querySelector('#btnCoup').click()); await W(250);
  const ov = await p.evaluate(B => { const o = document.querySelector('#ovCoup'); const cards = [...o.querySelectorAll('.hcard')]; const top = o.querySelector('.ovtop').getBoundingClientRect(); const wrap = o.querySelector('.hswrap').getBoundingClientRect();
    const clip = cards.filter(c => c.scrollWidth > c.clientWidth + 2).length; const det = o.querySelector('.hsdet');
    return { vis: !o.classList.contains('hidden'), n: cards.length, gapMini: o.querySelectorAll('.hmini.gap').length, gapTxt: (o.querySelector('.hgaps') || {}).textContent || '', ovl: wrap.top < top.bottom - 1, clip, det: !!det, slotsGap: o.querySelectorAll('.hslot.gap').length, red: det ? getComputedStyle(o.querySelector('.hslot.gap') || det).borderColor : '', phase: o.querySelectorAll('.hphase span.on').length, txt: o.textContent }; }, prep.B);
  ok(ov.vis && ov.n >= 2, 'Coup-Übersicht offen: ' + ov.n + ' Karten');
  ok(/Chance/.test(ov.txt) && /Auffliegen/.test(ov.txt) && ov.phase >= 1, 'Karten zeigen Phase, Chance, Auffliegen-Risiko');
  ok(ov.gapMini >= 1 && /Knacker/.test(ov.gapTxt) && /Knast/.test(ov.gapTxt), 'Crew-Lücke rot mit Grund: „' + ov.gapTxt.trim() + '“');
  ok(!ov.ovl && ov.clip === 0, 'Keine Überlappung Kopfzeile/Inhalt, keine abgeschnittenen Karten');
  await p.evaluate(B => { const c = document.querySelector('#ovCoup .hcard[data-hs="' + B + '"]'); c && c.click(); }, prep.B); await W(200);
  const det = await p.evaluate(() => { const o = document.querySelector('#ovCoup'); return { slots: o.querySelectorAll('.hslot').length, gap: o.querySelectorAll('.hslot.gap').length, tools: o.querySelectorAll('[data-hstool]').length, txt: o.querySelector('.hsdet').textContent }; });
  ok(det.slots >= 5 && det.gap >= 1 && det.tools === 4 && /Tag \d+/.test(det.txt) && /VORBEREITUNG/.test(det.txt), 'Detail: ' + det.slots + ' Crew-Plätze (' + det.gap + ' Lücke), 4 Gott-Werkzeuge, Vorbereitung, Countdown');
  await shot('04-coup-crew-luecke');
  await p.evaluate(() => { document.querySelector('#ovCoup [data-hstab="laufend"]').click(); }); await W(100);
  await p.evaluate(C => { const c = document.querySelector('#ovCoup .hcard[data-hs="' + C + '"]'); c && c.click(); }, prep.C); await W(150);
  await shot('03-coup-uebersicht');
  // Gott-Werkzeug aus dem Coup-Fenster → Arsenal mit vorausgewähltem Coup
  const gt = await p.evaluate(B => { document.querySelector('#ovCoup .hcard[data-hs="' + B + '"]').click(); const t = document.querySelector('#ovCoup [data-hstool^="alarm"]'); t.click(); const a = document.querySelector('#ovArsenal'); return { ars: !a.classList.contains('hidden'), sel: !!a.querySelector('[data-f="heist"].on'), coupHidden: document.querySelector('#ovCoup').classList.contains('hidden') }; }, prep.B);
  ok(gt.ars && gt.sel && gt.coupHidden, 'Gott-Werkzeug „Alarmanlage“ öffnet das Arsenal mit gewähltem Coup ' + JSON.stringify(gt));
  await reset();
  // Archiv-Tab
  await p.evaluate(() => document.querySelector('#btnCoup').click()); await W(150); const ar = await p.evaluate(() => { document.querySelector('#ovCoup [data-hstab="archiv"]').click(); return document.querySelectorAll('#ovCoup .hcard').length; }); ok(ar >= 1, 'Archiv-Tab: ' + ar + ' abgeschlossene Coups'); await reset();
  // ---- Charakter: Abzeichen + Rekorde ----
  const ch = await p.evaluate(B => { const S = __game(); const h = SIM.OPS.hsById(S, B); const c = S.ch[h.crew.find(s => s.st === 'ok' && s.cid >= 0).cid]; window.__ui.openChar(c.id); const o = document.querySelector('#ovChar'); return { badge: !!o.querySelector('.hbadge'), txt: (o.querySelector('.hbadge') || {}).textContent }; }, prep.B);
  ok(ch.badge, 'Charakter-Abzeichen: „' + ch.txt + '“');
  const ch2 = await p.evaluate(A => { const S = __game(); const h = SIM.OPS.hsById(S, A); const c = h.crew.map(s => S.ch[s.cid]).find(x => x && (x.hsR || []).length); if (!c) return {}; window.__ui.openChar(c.id); const o = document.querySelector('#ovChar'); return { rec: o.querySelectorAll('.hsrow').length, bio: /Juwelier/.test(o.textContent) }; }, prep.A);
  ok(ch2.rec >= 1 && ch2.bio, 'Charakter-Rekord „COUPS“ + Bio-Eintrag'); await reset();
  // ---- Gang-Ansicht ----
  await p.evaluate(g => { window.__ui.ui.gtab = 'imp'; window.__ui.openGang(g); }, prep.g); await W(250);
  const gv = await p.evaluate(() => { const o = document.querySelector('#ovGang'); const t = o.textContent; const s = [...o.querySelectorAll('.sect')].find(x => /^COUPS/.test(x.textContent)); if (s) s.scrollIntoView({ block: 'start' }); return { routes: /WARENROUTEN/.test(t), coups: !!s, rows: o.querySelectorAll('.hsrow, .hcard').length, cvrows: o.querySelectorAll('.cvrow, .cvhist .lt').length }; });
  /* v2.0: Warenrouten stehen im eigenen Reiter „Routen“, Coups bleiben im Imperium */
  await p.evaluate(g => { window.__ui.gangRt(g); }, prep.g); await W(250);
  const gr = await p.evaluate(() => { const o = document.querySelector('#ovGang'); return { routes: /WARENROUTEN/.test(o.textContent), cvrows: o.querySelectorAll('.cvrow, .cvhist .lt').length }; });
  await p.evaluate(g => { window.__ui.ui.gtab = 'imp'; window.__ui.openGang(g); }, prep.g); await W(250); await p.evaluate(() => { const s = [...document.querySelectorAll('#ovGang .sect')].find(x => /^COUPS/.test(x.textContent)); if (s) s.scrollIntoView({ block: 'start' }); });
  ok(gr.routes && !gv.routes && gv.coups && gv.rows >= 2, 'Gang-Ansicht: Reiter Routen mit Warenrouten (' + gr.cvrows + ' Einträge) + Coups im Imperium (' + gv.rows + ')'); await W(150);
  await shot('07-gang-coup-historie'); await reset();
  // ---- v1.0.1: Konvois unsichtbar · Routen-Knopf · Routen-Liste · nur ausgewählte Strecke ----
  const cvp = await p.evaluate(() => { const S = __game(); const U = window.__ui; const act = S.cv.act.filter(c => c.g >= 0 && c.P.length > 6); if (!act.length) return null; const cv = act.sort((a, b) => b.P.length - a.P.length)[0];
    U.quiet(); U.setClock(Math.round(cv.t0 + cv.spm * Math.min(cv.endI - 1, cv.P.length * 0.45))); const i = Math.floor((U.ui.clock - cv.t0) / cv.spm); const c = cv.P[i]; U.camTo && U.camTo(c[0], c[1], 2.2); return { id: cv.id, t: U.ui.clock }; });
  ok(!!cvp, 'Ein Konvoi ist heute unterwegs (Uhrzeit ' + (cvp ? cvp.t : '-') + ')');
  await W(1200);
  const nov = await p.evaluate(() => { const U = window.__ui; return { drawn: U.OPSU.cvDrawn, hits: U.OPSU.hits.filter(h => h.cv != null && !h.mk).length, route: U.OPSU.routeDrawn, run: U.routeCount() }; });
  ok(nov.drawn === 0 && nov.hits === 0 && nov.route == null && nov.run >= 1, 'Standard: 0 Konvoi-Fahrzeuge/-Punkte auf der Karte, keine Dauer-Linie (' + nov.run + ' Konvois fahren unsichtbar)');
  await shot('01-karte-ohne-lkw', 1);
  /* 2.7.0 (Update 2, Punkt 3): „Routen“ sitzt im Dock-Bereich „Gangs“ und trägt keine Zahl mehr */
  const rb = await p.evaluate(() => { const b = document.querySelector('#btnRoute'); const n = document.querySelector('#routeN'); const a = window.__ui.dockArea ? window.__ui.dockArea('btnRoute') : null;
    return { ex: !!b, n: n ? n.textContent : '', nVis: !!(n && !n.classList.contains('hidden') && n.textContent.trim()), lbl: b ? b.textContent : '', area: a ? a[0] : null }; });
  ok(rb.ex && !rb.nVis && /Routen/.test(rb.lbl) && rb.area === 'gangs', 'Dock: „Routen“ unter „Gangs“, ohne Zähler (' + rb.area + ')');
  if (dkB) { await p.evaluate(() => window.__ui.dockApply(true)); await W(150); }
  await shot('02-routen-knopf', 1);
  await require('./_dockclick.js')(p, W)('#btnRoute'); await W(250);
  const rl = await p.evaluate(id => { const o = document.querySelector('#ovRoute'); const rows = [...o.querySelectorAll('.rtrow')]; const t = o.textContent; const r = o.querySelector('.cvbox').getBoundingClientRect(); const S = __game();
    const row = rows.find(x => +x.dataset.cv === id); return { vis: !o.classList.contains('hidden'), n: rows.length, act: S.cv.act.length, plan: S.cv.plan.length, crest: rows.filter(x => x.querySelector('.rtc svg,.rtc img')).length,
      row: row ? row.textContent : '', map: rows.filter(x => x.querySelector('[data-cvshow]')).length, sects: [...o.querySelectorAll('.sect')].map(x => x.textContent.split(' ·')[0]), bad: /NaN|undefined|null\b/.test(t), inView: r.top >= 0 && r.bottom <= innerHeight + 1 }; }, cvp && cvp.id);
  ok(!rl.bad, 'Routen-Fenster ohne kaputte Texte (NaN/undefined)');
  ok(rl.vis && rl.n === rl.act + rl.plan && rl.crest >= rl.n - 2 && rl.map === rl.n && rl.inView, 'Routen-Fenster: ' + rl.n + ' Einträge (' + rl.act + ' heute + ' + rl.plan + ' morgen), Wappen, Karte-Knopf je Eintrag');
  ok(/→/.test(rl.row) && /Ankunft/.test(rl.row) && /Route (schnell|sicher|Umweg)/.test(rl.row) && /Risiko/.test(rl.row) && /(unterwegs|Kontrolle|überfallen|beschlagnahmt|abgewehrt)/.test(rl.row), 'Eintrag: Ware, Start → Ziel, Ankunft, Route, Risiko, Status („' + rl.row.slice(0, 90) + '…“)');
  ok(rl.sects.includes('HEUTE UNTERWEGS') && rl.sects.includes('MORGEN GEPLANT'), 'Abschnitte: ' + rl.sects.join(' | '));
  await shot('03-routen-liste', 1);
  await p.evaluate(id => document.querySelector('#ovRoute .rtrow[data-cv="' + id + '"] .rtm').click(), cvp && cvp.id); await W(250);
  const cvd = await p.evaluate(() => { const o = document.querySelector('#ovConv'); const t = o.textContent; const box = o.querySelector('.cvbox'); const r = box ? box.getBoundingClientRect() : null; return { vis: !o.classList.contains('hidden'), t, btn: !!o.querySelector('[data-cvshow]'), inView: r && r.top >= 0 && r.bottom <= innerHeight + 1 }; });
  ok(cvd.vis && /Warenwert/.test(cvd.t) && /ESKORTE/.test(cvd.t) && /Route/.test(cvd.t) && /Risiko/.test(cvd.t) && cvd.btn && cvd.inView, 'Eintrag antippen öffnet Detail (Ware, Wert, Eskorte, Route, Risiko) mit „Auf Karte zeigen“');
  await p.evaluate(() => document.querySelector('#ovConv [data-cvshow]').click()); await W(1500);
  const sel = await p.evaluate(id => { const U = window.__ui; const open = [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden')).map(o => o.id); return { show: U.OPSU.show, drawn: U.OPSU.routeDrawn, veh: U.OPSU.cvDrawn, hits: U.OPSU.hits.filter(h => h.cv != null && !h.mk).length, open }; }, cvp && cvp.id);
  ok(sel.show === cvp.id && sel.drawn === cvp.id && sel.veh === 0 && sel.hits === 0 && !sel.open.length, '„Auf Karte zeigen“: Fenster zu, nur diese Strecke gezeichnet, kein Fahrzeug');
  await shot('04-ausgewaehlte-route', 1);
  // freie Kartenstelle antippen → Strecke weg
  const free = await p.evaluate(() => { const U = window.__ui; const app = document.querySelector('#app') || document.body; const r = app.getBoundingClientRect(); const s = r.width / app.offsetWidth; const B = U.miniBox();
    const W0 = app.offsetWidth, H0 = app.offsetHeight; for (let y = 0.35; y < 0.8; y += 0.07) for (let x = 0.3; x < 0.75; x += 0.05) { const px = W0 * x, py = H0 * y; if (U.OPSU.hits.some(h => Math.hypot(h.x - px, h.y - py) < h.r + 20)) continue; if (px > B.x - 10 && px < B.x + B.w + 10 && py > B.y - 10 && py < B.y + B.h + 10) continue;
      const el = document.elementFromPoint(r.left + px * s, r.top + py * s); if (el && el.tagName === 'CANVAS') return { x: r.left + px * s, y: r.top + py * s }; } return null; });
  if (free) { await p.touchscreen.tap(free.x, free.y); await W(500); }
  const gone = await p.evaluate(() => ({ show: window.__ui.OPSU.show, drawn: window.__ui.OPSU.routeDrawn }));
  ok(!!free && gone.show == null && gone.drawn == null, 'Tipp auf freie Kartenstelle blendet die Strecke wieder aus');
  // Ankunft blendet aus
  const arr = await p.evaluate(async id => { const U = window.__ui; const S = __game(); const cv = SIM.OPS.cvById(S, id); U.cvShow(id, true); const tEnd = cv.t1 != null ? cv.t1 : SIM.OPS.hopTime(cv, cv.P.length - 1); U.setClock(Math.min(1439, tEnd + 2)); U.PERF.dirty = true;
    await new Promise(r => setTimeout(r, 700)); return { show: U.OPSU.show, done: U.ui.clock >= tEnd }; }, cvp && cvp.id);
  ok(arr.show == null || !arr.done, 'Strecke verschwindet, wenn der Konvoi angekommen ist');
  // Ring-Marker bei Überfall/Kontrolle (antippbar → Detail, nach ~3,5 s weg)
  let mk, mkd; for (let att = 0; att < 3; att++) { /* v2.2.1: unter Last (parallele Tests) bis zu 3 Versuche – der Marker lebt nur ~3,5 s */
    mk = await p.evaluate(async () => { const U = window.__ui; const S = __game(); const K = ['raid', 'abgewehrt', 'beschlagnahmt', 'bestochen']; let cv = S.cv.act.find(c => c.day === S.day && (c.ev || []).some(e => K.includes(e.k))); let inj = false;
      if (!cv) { cv = S.cv.act.find(c => c.day === S.day && c.P.length > 6); const i = Math.floor(cv.P.length / 2); cv.ev.push({ i, m: SIM.OPS.hopTime(cv, i), k: 'bestochen', t: 'Test-Kontrolle' }); inj = true; }
      const e = cv.ev.find(x => K.includes(x.k)); U.quiet(); U.OPSU.mk = {}; U.setClock(e.m + 1); const c = cv.P[e.i]; U.camTo(c[0], c[1], 2.2); for (let i = 0; i < 30 && U.ui.cam; i++) await new Promise(r => setTimeout(r, 100)); /* Kamerafahrt abwarten */ for (let i = 0; i < 20 && !U.OPSU.hits.some(x => x.cv === cv.id && x.mk); i++) await new Promise(r => setTimeout(r, 100));
      const h = U.OPSU.hits.find(x => x.cv === cv.id && x.mk); return { id: cv.id, k: e.k, inj, hit: h ? { x: h.x, y: h.y } : null, on: U.OPSU.mkOn }; });
    if (mk.hit) { const a = await p.evaluate(() => { const app = document.querySelector('#app') || document.body; const r = app.getBoundingClientRect(); return { l: r.left, t: r.top, s: r.width / app.offsetWidth }; }); await p.touchscreen.tap(a.l + mk.hit.x * a.s, a.t + mk.hit.y * a.s); await W(300); }
    mkd = await p.evaluate(id => { const o = document.querySelector('#ovConv'); const U = window.__ui, H = U.OPSU.hits.find(h => h.cv === id && h.mk); const v = !o.classList.contains('hidden') && (U.OPSU.sel === id || (H && U.OPSU.hits.some(h => h.mk && h.cv === U.OPSU.sel && Math.hypot(h.x - H.x, h.y - H.y) < h.r))); /* v1.3: liegt ein echter Marker darunter, darf dessen Konvoi aufgehen */ o.classList.add('hidden'); return v; }, mk.id);
    if (mk.hit && mk.on >= 1 && mkd) break; }
  ok(!!mk.hit && mk.on >= 1 && mkd, 'Ring-Marker (' + mk.k + (mk.inj ? ', eingespielt' : '') + ') erscheint und öffnet beim Antippen das Detail');
  await W(3600); const mk2 = await p.evaluate(() => ({ on: window.__ui.OPSU.mkOn, hits: window.__ui.OPSU.hits.filter(h => h.mk).length }));
  ok(mk2.on === 0 && mk2.hits === 0, 'Ring-Marker verschwindet nach ~3,5 s');
  // Gott-Werkzeug am geplanten Konvoi → Strecke wird gezeigt
  const gtc = await p.evaluate(async () => { const U = window.__ui; const S = __game(); const cv = S.cv.plan.find(c => c.g >= 0); if (!cv) return null; U.openConvoy(cv.id); const b = document.querySelector('#ovConv [data-cvtool^="konvoitipp"]'); if (!b) return { id: cv.id, btn: false }; b.click();
    await new Promise(r => setTimeout(r, 200)); const ex = document.querySelector('#ovArsenal [data-act="exec"]'); if (ex) ex.click(); await new Promise(r => setTimeout(r, 400)); return { id: cv.id, btn: true, ex: !!ex, show: U.OPSU.show, tip: !!cv.tip }; });
  ok(gtc && gtc.btn && (gtc.tip ? gtc.show === gtc.id : true), 'Gott-Werkzeug am Konvoi (Polizei-Tipp' + (gtc && gtc.tip ? ' ausgeführt' : ' nicht möglich') + ') zeigt danach dessen Strecke');
  await reset(); await p.evaluate(() => { window.__ui.OPSU.show = null; });
  // ---- Coup-Tag: Live-Fenster + Fadenkreuz ----
  const lv = await p.evaluate(B => { const S = __game(); const h = SIM.OPS.hsById(S, B); h.crew.forEach(s => { const c = S.ch[s.cid]; if (c && c.st !== 'frei') { c.st = 'frei'; c.until = S.day; } }); h.prep.forEach(x => { x.done = 1; }); h.ph = 4; h.day = S.day + 1; h.forceOut = 'voll'; h.copWait = 0; SIM.tick(S);
    const U = window.__ui; U.quiet(); U.setClock(h.live[2].m + 1); U.renderAll(); U.opsLive(); const L = document.querySelector('#coupLive'); U.camTo && U.camTo(h.x, h.y, 2.4);
    return { ph: h.ph, n: h.live.length, vis: !L.classList.contains('hidden'), txt: L.textContent, spoil: /Coup des Jahres/.test(L.textContent), btn: document.querySelector('#btnCoup').classList.contains('live') }; }, prep.B);
  ok(lv.ph === 5 && lv.vis && !lv.spoil && lv.btn, 'Coup-Tag: Live-Mini-Fenster läuft (' + lv.txt.slice(0, 70) + '…), kein Spoiler, Topbar pulsiert');
  await W(900); await shot('06-ziel-fadenkreuz');
  const hitC = await p.evaluate(B => !!window.__ui.OPSU.hits.find(x => x.hs === B), prep.B); ok(hitC, 'Fadenkreuz am Ziel gezeichnet und antippbar');
  await p.evaluate(() => document.querySelector('#coupLive').click()); await W(250);
  const lw = await p.evaluate(() => { const o = document.querySelector('#ovCoup'); const l = o.querySelector('.hlive'); return { vis: !o.classList.contains('hidden'), live: !!l, steps: l ? l.querySelectorAll('.hls').length : 0, spoil: /Coup des Jahres/.test(o.textContent) }; });
  ok(lw.vis && lw.live && lw.steps >= 2 && !lw.spoil, 'Live-Fenster im Coup-Detail: ' + lw.steps + ' Schritte bisher, Ausgang noch verborgen');
  await shot('05-coup-live-fenster');
  const lw2 = await p.evaluate(B => { const S = __game(); const h = SIM.OPS.hsById(S, B); window.__ui.setClock(h.tEnd + 1); window.__ui.opsLive(); window.__ui.openCoups(B); return /Coup des Jahres/.test(document.querySelector('#ovCoup').textContent); }, prep.B);
  ok(lw2, 'Nach dem letzten Schritt: Ausgang sichtbar'); await reset();
  const cz = await p.evaluate(B => { const S = __game(); const h = SIM.OPS.hsById(S, B) || S.hs.list[0]; const cv = S.cv.act[0] || S.cv.plan[0]; if (!h || !cv) return null; const o = h.cv; h.cv = cv.id; window.__ui.openCoups(h.id); const z = document.querySelector('#ovCoup [data-cvshow]'); if (z) z.click(); const r = { z: !!z, show: window.__ui.OPSU.show === cv.id, closed: document.querySelector('#ovCoup').classList.contains('hidden') }; h.cv = o; window.__ui.OPSU.show = null; return r; }, prep.B);
  ok(cz && cz.z && cz.show && cz.closed, 'Coup-Ziel auf Sonderkonvoi: „Ziel“ zeigt nur dessen Strecke'); await reset();
  // ---- Ticker-Filter Coups ----
  const tf = await p.evaluate(() => { const b = document.querySelector('#feedChips [data-ff="coup"]'); if (!b) return null; b.click(); const items = [...document.querySelectorAll('#feed .item, #feed .ev, #feedList > *')]; const t = document.querySelector('#feed').textContent; const r = { n: items.length, coup: /Coup/.test(t) }; document.querySelector('#feedChips [data-ff="live"]').click(); return r; });
  ok(tf && tf.coup, 'Ticker-Filter „Coups“ zeigt Coup-Meldungen (' + (tf ? tf.n : 0) + ' Einträge)');
  // ---- Android-Zurück ----
  const bk = await p.evaluate(() => { document.querySelector('#btnCoup').click(); window.onAndroidBack(); const a = document.querySelector('#ovCoup').classList.contains('hidden'); window.__ui.openConvoy(__game().cv.act[0] ? __game().cv.act[0].id : 0); window.onAndroidBack(); document.querySelector('#btnRoute').click(); const r0 = !document.querySelector('#ovRoute').classList.contains('hidden'); window.onAndroidBack(); return a && r0 && document.querySelector('#ovConv').classList.contains('hidden') && document.querySelector('#ovRoute').classList.contains('hidden'); });
  ok(bk, 'Android-Zurück schließt Coup-, Konvoi- und Routen-Fenster');
  // ---- Hochkant + kleine Displays ----
  for (const [w, h] of [[640, 360], [360, 740]]) { await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await W(300);
    const r = await p.evaluate(() => { document.querySelector('#btnCoup').click(); const o = document.querySelector('#ovCoup'); const els = [...o.querySelectorAll('.hcard,.hslot,.ovtop')]; const out = els.filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; window.onAndroidBack(); return out; });
    ok(r === 0, w + '×' + h + ': Coup-Fenster passt ins Bild');
    const r2 = await p.evaluate(() => { document.querySelector('#btnRoute').click(); const o = document.querySelector('#ovRoute'); const out = [...o.querySelectorAll('.rtrow,.ovtop')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length; window.onAndroidBack(); return out; });
    ok(r2 === 0, w + '×' + h + ': Routen-Fenster passt ins Bild'); }
  ok(E.length === 0, 'Keine Seitenfehler' + (E.length ? ': ' + E.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fail ? 'FEHLER ' + fail : 'ALLE ' + n + ' TESTS OK'); process.exit(fail ? 1 : 0);
})();
