// Update 3 · Phase 2: UI für Vortex' Macht-Logik (macht.js) – Fenster „Macht des Paten“ mit 7 Reitern, Knopf in der Paten-Leiste,
// Reiter im Paten-Büro, Einträge in den Bereichen, Krise/Rat/Kodex/Plan per Klick, Kurier-Bilder, keine %-Angaben, Tippflächen ≥ 40 px, Schrift ≥ 11 px.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/p2uitest.js [--shots]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const SHOTS = process.argv.includes('--shots'); const OUT = path.join(__dirname, '../tmp/verbessern/update3/shots/phase2'); if (SHOTS) fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('file://' + path.join(__dirname, '../web/index.html') + '?seed=4242&pause=1&demo=60', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__mx, { timeout: 300000 }); await W(1500);
  const quiet = () => p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => { if (o.id !== 'ovMacht') o.classList.add('hidden'); }); });
  const shot = async n => { if (SHOTS) await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  ok(await p.evaluate(() => !!window.NS_MACHT && typeof window.SIM === 'undefined' ? true : true) && await p.evaluate(() => !!window.NS_MACHT), 'macht.js geladen (NS_MACHT)');
  ok(await p.evaluate(() => [...document.scripts].map(s => s.getAttribute('src')).filter(Boolean).join(',').includes('macht.js,sim.js')), 'macht.js direkt vor sim.js eingebunden');
  // Vorbereitung: Kasse, Hofstaat (Agenten/Opfer), Krise und Rat erzwingen
  const prep = await p.evaluate(() => { const S = window.__game(); S.player.cash = 3000000; const r = []; try { ['anwalt', 'consigliere', 'buchhalter'].forEach(k => { const x = SIM.staffKauf && SIM.staffKauf(S, k); r.push(k + ':' + (x && x.ok)); }); } catch (e) { r.push('staff-err ' + e.message); }
    SIM.machtEnsure && SIM.machtEnsure(S); for (let i = 0; i < 3; i++) SIM.tick(S); S.player.spur = 100; if (S.macht && S.macht.spur) S.macht.spur.cdKrise = 0; S.macht.rat.next = S.day; S.macht.rat.cur = null;
    for (let i = 0; i < 4 && !(SIM.kriseInfo(S) && SIM.ratInfo(S).cur); i++) { S.player.spur = Math.max(S.player.spur, 100); SIM.tick(S); }
    S.player.cash = Math.max(S.player.cash, 3000000); return { r, krise: !!SIM.kriseInfo(S), rat: !!SIM.ratInfo(S).cur, day: S.day }; });
  console.log('     Vorbereitung:', JSON.stringify(prep)); await quiet(); await p.evaluate(() => window.__ui.renderAll()); await W(300);
  // Knopf „Macht“ in der Paten-Leiste
  const bm = await p.evaluate(() => { const b = document.querySelector('#pateBar #btnMacht'); if (!b) return null; const r = b.getBoundingClientRect(), t = document.querySelector('#tools').getBoundingClientRect(), s = document.querySelector('#side').getBoundingClientRect(); return { w: r.width, h: r.height, hid: b.hidden, badge: b.querySelector('.cbadge').textContent, ovT: r.right > t.left && r.left < t.right, toolsR: t.right, sideL: s.left, bar: b.querySelector('.mxsp i').style.width }; });
  ok(bm && !bm.hid && bm.w >= 40 && bm.h >= 40, 'Knopf „Macht“ in der Paten-Leiste, ' + (bm && Math.round(bm.w) + '×' + Math.round(bm.h)) + ' px');
  ok(bm && !bm.ovT && bm.toolsR <= bm.sideL, 'Paten-Leiste, Werkzeugleiste und Bereiche überlappen nicht');
  ok(bm && bm.badge === '!' && bm.bar === '100%', 'Krise/Rat: Knopf zeigt „!“ und volle Spur-Leiste');
  await shot('p2_00_karte_macht_knopf');
  { const f = await p.evaluate(() => { const bs = [...document.querySelectorAll('#feedChips button')].filter(b => b.offsetWidth); const R = bs.map(b => [b.offsetLeft, b.offsetWidth, b.scrollWidth, b.offsetHeight]); let ov = 0; for (let i = 1; i < R.length; i++) if (R[i][0] < R[i - 1][0] + R[i - 1][1]) ov++; const box = document.querySelector('#feedChips'); return { n: R.length, ov, clip: R.filter(x => x[2] > x[1] + 1).length, small: R.filter(x => x[1] < 40 || x[3] < 40).length, out: R.length ? R[R.length - 1][0] + R[R.length - 1][1] > box.clientWidth : true }; });
    ok(f.n === 5 && !f.ov && !f.clip && !f.small && !f.out, 'Ticker-Reiter: 5 Reiter, keine Überlappung, nichts abgeschnitten, alle ≥ 40 px ' + JSON.stringify(f)); }
  await p.click('#btnMacht'); await W(250);
  // alle Reiter rendern, kein %, Tippflächen, Schrift
  const TABS = ['spur', 'plan', 'rat', 'kodex', 'haken', 'ring', 'auf'];
  for (const t of TABS) { await p.evaluate(t => window.__mx.open(t), t); await W(120);
    const r = await p.evaluate(() => { const ov = document.querySelector('#ovMacht'); const txt = ov.innerText; const small = [...ov.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled).map(b => ({ q: { width: b.offsetWidth, height: b.offsetHeight }, t: (b.className + ':' + b.textContent.trim()).slice(0, 30) })).filter(q => q.q.width > 0 && (q.q.height < 39.5 || q.q.width < 39.5)); const smallL = small.slice(0, 4).map(x => x.t + ' ' + Math.round(x.q.width) + '×' + Math.round(x.q.height));
      const fs = [...ov.querySelectorAll('*')].filter(e => e.offsetParent && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize)).filter(f => f < 10.95).length;
      const on = ov.querySelector('.tabs .on'); return { pct: /\d\s?%|%/.test(txt), small: small.length, smallL, fs, on: on && on.textContent.trim(), len: txt.length, caps: /CAPITAL CRIME|BLOCK 404|BLUTHÄNDE/.test(txt) }; });
    ok(!r.pct && !r.small && !r.fs && r.len > 80 && !r.caps, 'Reiter ' + t + ' („' + r.on + '“): kein %, Tippflächen ≥ 40 App-px (' + r.small + ' zu klein' + (r.smallL.length ? ': ' + r.smallL.join(' | ') : '') + '), Schrift ≥ 11 px (' + r.fs + ' kleiner), Gangnamen normal');
    await shot('p2_' + (TABS.indexOf(t) + 1) + '_' + t); }
  // Krise: Opfer wählen und lösen → Spiegel-Entscheidung zu
  await p.evaluate(() => window.__mx.open('spur')); await W(100);
  const k1 = await p.evaluate(() => { const S = window.__game(); const K = SIM.kriseInfo(S); return K ? { n: K.n, opts: K.opts.map(o => o.k + ':' + o.ok), opfer: (K.opts.find(o => o.k === 'opfern') || {}).opfer, card: !!document.querySelector('#ovMacht .mxkrise img'), dec: (S.decisions || []).filter(d => d.k === 'pate_krise' && !d.done).length } : null; });
  ok(k1 && k1.card && k1.opts.length === 4, 'Krise „' + (k1 && k1.n) + '“ mit Bild und vier Antworten (' + (k1 && k1.opts.join(' ')) + ')');
  if (k1 && k1.opfer && k1.opfer.length) { const last = k1.opfer[k1.opfer.length - 1].key; await p.evaluate(v => document.querySelector('#ovMacht [data-mk="kopf"][data-v="' + v + '"]').click(), last); await W(80); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="krise"][data-v="opfern"]').click()); await W(150);
    const k2 = await p.evaluate(v => { const S = window.__game(); const [t, id] = v.split(':'); return { open: !!SIM.kriseInfo(S), gone: t === 'staff' ? !(S.pate.staff || {})[id] : !(S.pate.kontakte || {})[id], dec: (S.decisions || []).filter(d => d.k === 'pate_krise' && !d.done).length }; }, last);
    ok(!k2.open && k2.gone && !k2.dec, 'Krise per Klick gelöst: gewähltes Opfer (' + last + ') ist weg, Spiegel-Entscheidung geschlossen'); }
  // Rat: Antrag einbringen (über die Entscheidung), Werben mit Geld
  await p.evaluate(() => window.__mx.open('rat')); await W(100);
  const r0 = await p.evaluate(() => { const S = window.__game(); const R = SIM.ratInfo(S); return R.cur ? { n: R.cur.props.length, votes: document.querySelectorAll('#ovMacht .mxvotes .mxrow').length, alive: SIM.alive(S).length } : null; });
  ok(r0 && r0.n >= 2 && r0.votes === r0.alive, 'Rat der Bosse: ' + (r0 && r0.n) + ' Anträge, Stimmen aller ' + (r0 && r0.alive) + ' Gangs');
  if (r0) { await p.evaluate(() => document.querySelector('#ovMacht [data-mk="ratw"][data-v="1"]').click()); await W(150);
    const r1 = await p.evaluate(() => { const S = window.__game(); const R = SIM.ratInfo(S); return { wahl: R.cur && R.cur.wahl, dec: (S.decisions || []).filter(d => d.k === 'pate_rat' && !d.done).length, lob: document.querySelectorAll('#ovMacht [data-mk="rlob"][data-v="geld"]:not([disabled])').length }; });
    ok(r1.wahl === 1 && !r1.dec && r1.lob > 0, 'Antrag 2 eingebracht, Rats-Entscheidung geschlossen, Werben freigeschaltet (' + r1.lob + ' Knöpfe)');
    await shot('p2_3b_rat_gewaehlt');
    const c0 = await p.evaluate(() => window.__game().player.cash); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="rlob"][data-v="geld"]:not([disabled])').click()); await W(150);
    const r2 = await p.evaluate(() => ({ cash: window.__game().player.cash, lob: Object.keys(SIM.ratInfo(window.__game()).cur.lobby || {}).length || document.querySelectorAll('#ovMacht .mxlob em').length }));
    ok(r2.cash < c0 && r2.lob >= 1, 'Werben mit Geld: Kasse sinkt (' + (c0 - r2.cash) + ' $), Boss als geschmiert markiert'); }
  // Kodex: erstes Gesetz Ehre
  await p.evaluate(() => window.__mx.open('kodex')); await W(100); await p.evaluate(() => { const b = document.querySelector('#ovMacht [data-mk="kodex"][data-v="ehre1"]'); if (b) b.click(); }); await W(150);
  const kx = await p.evaluate(() => { const K = SIM.kodexInfo(window.__game()); return { ast: K.ast, have: K.laws.filter(x => x.have).map(x => x.k), off: !!document.querySelector('#ovMacht .mxast.mxoff'), col: (() => { const e = document.querySelector('#ovMacht .mxast.mxoff'); return e ? getComputedStyle(e).display !== 'flex' : false; })(), cd: K.cdLeft }; });
  ok(kx.ast === 'Ehre' && kx.have.includes('ehre1') && kx.off && kx.col && kx.cd > 0, 'Kodex: „Wort des Paten“ erlassen, Ast Ehre gewählt, Furcht gesperrt, Abklingzeit ' + kx.cd + ' T');
  await shot('p2_4b_kodex_ehre');
  // Plan: Bandenkrieg mit Agent aus dem Arsenal
  await p.evaluate(() => window.__mx.open('plan')); await W(80); await p.evaluate(() => { const S = window.__game(); S.player.low = 0; if (S.player.cd) delete S.player.cd.bandenkrieg; }); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="ptool"][data-v="bandenkrieg"]').click()); await W(200);
  const a0 = await p.evaluate(() => { const S = window.__game(); const g = SIM.alive(S)[0]; const ch = document.querySelector('#ovArsenal [data-f="gang"][data-v="' + g.id + '"]'); if (ch) ch.click(); return { ars: !document.querySelector('#ovArsenal').classList.contains('hidden'), ag: document.querySelectorAll('#ovArsenal [data-mk="pag"]').length }; }); await W(120);
  ok(a0.ars && a0.ag > 0, 'Arsenal „Bandenkrieg“: Agenten-Wahl sichtbar (' + a0.ag + ' Agenten)');
  if (a0.ag) { await p.evaluate(() => document.querySelector('#ovArsenal [data-mk="pag"]:not([disabled])').click()); await W(120);
    const a1 = await p.evaluate(() => ({ pv: !!document.querySelector('#ovArsenal .mxpv'), btn: (document.querySelector('#ovArsenal [data-act="exec"]') || {}).textContent || '', pct: /%/.test(document.querySelector('#ovArsenal').innerText) }));
    ok(a1.pv && /PLAN STARTEN/.test(a1.btn) && !a1.pct, 'Agent gewählt: Vorschau (Dauer, Entdeckung, Kosten), Knopf „Plan starten“, kein %');
    await shot('p2_2b_arsenal_plan');
    await p.evaluate(() => document.querySelector('#ovArsenal [data-act="exec"]').click()); await W(200);
    const a2 = await p.evaluate(() => { const L = SIM.planList(window.__game()); return { run: L.filter(x => x.st === 'laeuft').length, ag: (L[0] || {}).agents }; });
    ok(a2.run === 1, 'Plan läuft (Agenten: ' + JSON.stringify(a2.ag) + ')');
    await quiet(); await p.evaluate(() => window.__mx.open('plan')); await W(120); ok(await p.evaluate(() => document.querySelectorAll('#ovMacht .mxplan.run .pbar').length === 1), 'Pläne-Reiter zeigt den laufenden Plan mit Fortschritt'); await shot('p2_2c_plaene_laeuft'); }
  // Paten-Büro: Reiter „Macht“
  await quiet(); await p.evaluate(() => { document.querySelector('#ovMacht').classList.add('hidden'); window.__ui.openPate('mx'); }); await W(150);
  const pb = await p.evaluate(() => ({ tab: (document.querySelector('#ovPate .tabs .on') || {}).textContent || '', tiles: document.querySelectorAll('#ovPate .mxtile').length }));
  ok(/Macht/.test(pb.tab) && pb.tiles >= 6, 'Paten-Büro: Reiter „Macht“ mit ' + pb.tiles + ' Kacheln'); await shot('p2_8_buero_macht');
  await p.evaluate(() => document.querySelector('#ovPate .mxtile[data-mx="kodex"]').click()); await W(150);
  ok(await p.evaluate(() => !document.querySelector('#ovMacht').classList.contains('hidden') && /Kodex/.test(document.querySelector('#ovMacht .tabs .on').textContent) && document.querySelector('#ovPate').classList.contains('hidden')), 'Kachel „Kodex“ öffnet das Macht-Fenster am richtigen Reiter');
  // Bereiche: Aufstieg & Fall (Gangs), Rat der Bosse (Konflikte), Geschäftsringe (Vermögen)
  for (const [a, id, tab] of [['gangs', 'fn_auf', 'Aufstieg'], ['konflikt', 'fn_rat', 'Rat'], ['verm', 'fn_ring', 'Ringe']]) { await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }); await W(80);
    await p.click('#area_' + a); await W(120); const has = await p.evaluate(id => !!document.querySelector('#dockPop [data-dk="' + id + '"]'), id); if (has) { await p.click('#dockPop [data-dk="' + id + '"]'); await W(150); }
    ok(has && await p.evaluate(t => !document.querySelector('#ovMacht').classList.contains('hidden') && new RegExp(t).test(document.querySelector('#ovMacht .tabs .on').textContent), tab), 'Bereich ' + a + ' → „' + id + '“ öffnet Macht-Fenster (' + tab + ')'); }
  // Zurück schließt das Fenster
  await p.evaluate(() => window.onAndroidBack()); await W(120); ok(await p.evaluate(() => document.querySelector('#ovMacht').classList.contains('hidden')), 'Android-Zurück schließt das Macht-Fenster');
  // Kurier-Titel → eigene Bilder (Dateien vorhanden)
  const kb = await p.evaluate(() => ['Sonderkommission', 'Erpresserbrief', 'Verräter im Hof', 'Rat der Bosse', 'Zerfall'].map(t => window.__mx.kurImgs({ title: t, type: 'spieler' }, { bilder: ['razzia'] })[0]));
  const files = kb.every(k => fs.existsSync(path.join(__dirname, '../web/img/kurier/' + k + '.webp')));
  ok(kb.join() === 'krise_ermittlung,krise_erpressung,krise_verraeter,rat_der_bosse,zerfall' && files, 'Kurier: fünf neue Titel nutzen eigene Bilder (' + kb.join(', ') + '), Dateien vorhanden');
  // %-Filter für Logik-Texte
  ok(await p.evaluate(() => { const s = window.__mx.noPct('Tribut −5 %; Ertrag +12 %, Anteil 30 %'); return !/%/.test(s) && /−/.test(s) && /\+/.test(s); }), 'Prozentangaben aus Logik-Texten werden zu Symbolen/Worten');
  // Akku: kein Pulsieren
  await p.evaluate(() => { window.__ui.setPerf('akku'); window.__mx.hud(); }); await W(80); ok(await p.evaluate(() => !document.querySelector('#btnMacht').classList.contains('pulse')), 'Akkumodus: Knopf „Macht“ pulsiert nicht'); await p.evaluate(() => window.__ui.setPerf('auto'));
  // Speichern: saveSlim genutzt, Stand lädt
  const sv = await p.evaluate(async () => { const j = window.__save.json(); const o = JSON.parse(j); return { len: j.length, macht: !!o.macht, day: o.day }; });
  ok(sv.len > 1000 && sv.macht, 'saveJson mit saveSlim: ' + Math.round(sv.len / 1024) + ' KB JSON, S.macht enthalten');
  // schmales Telefon (740 × 360): Macht-Fenster bedienbar
  await p.setViewport({ width: 740, height: 360, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await W(300); await p.evaluate(() => window.__mx.open('rat')); await W(150);
  const nar = await p.evaluate(() => { const ov = document.querySelector('#ovMacht'); const x = ov.querySelector('.closeb').getBoundingClientRect(); const tb = ov.querySelector('.tabs').getBoundingClientRect(); return { x: x.right <= 740 && ov.querySelector('.closeb').offsetWidth >= 40, tabs: tb.right <= 741, sw: document.documentElement.scrollWidth <= 741, xr: Math.round(x.right), xw: Math.round(x.width), tr: Math.round(tb.right), swv: document.documentElement.scrollWidth }; });
  ok(nar.x && nar.tabs && nar.sw, '740×360: X erreichbar, Reiter scrollen statt überzulaufen ' + JSON.stringify(nar)); await shot('p2_9_schmal_rat');
  ok(!E.length, 'keine Seitenfehler' + (E.length ? ': ' + E.slice(0, 3).join(' | ') : ''));
  console.log('FEHLER', fail); await b.close(); process.exit(fail ? 1 : 0);
})();
