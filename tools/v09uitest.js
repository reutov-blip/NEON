// v0.9 UI-Test: Events & Trophäen, Luxus-Kacheln, Beziehungsnetz, Ort-Popup-X, Ranglisten-Navigation.
// NODE_PATH=/tmp/pt/node_modules node tools/v09uitest.js
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=220'); await new Promise(r => setTimeout(r, 3500));
  const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0;
  const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
  const hideAll = () => p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); window.__ui.ui.back = null; });
  const vis = id => p.evaluate(id => !document.querySelector(id).classList.contains('hidden'), id);
  // 1) Events
  const hud = await p.evaluate(() => document.querySelector('#btnEvt .evh').textContent); ok(hud.length > 2, 'Event-Knopf in der Topbar: „' + hud + '“');
  await require('./_dockclick.js')(p, W)('#btnEvt'); await W(250); ok(await vis('#ovEvt'), 'Events-Übersicht öffnet');
  /* 2.6: die 6 alten Serien sind durch pate.js ersetzt – Übersicht = Kalender mit 3 Spuren (Pate/Stadt/Gang) + Liste der nächsten Termine */
  const ev = await p.evaluate(() => ({ n: document.querySelectorAll('#ovEvt .evc').length, lanes: document.querySelectorAll('#ovEvt .kal3 .klane').length, kal: document.querySelectorAll('#ovEvt .kal1').length, t: document.querySelectorAll('#ovEvt .troph, #ovEvt .trmini i').length }));
  ok(ev.lanes === 3 && ev.kal >= 5 && ev.n >= 2, ev.n + ' Event-Karten: Kalender mit ' + ev.lanes + ' Spuren, ' + ev.kal + ' nächste Termine, ' + ev.t + ' Trophäen gelistet');
  // 2) Luxus-Kacheln
  await hideAll(); const gid = await p.evaluate(() => { const S = __game(); const g = S.gangs.filter(g => g.alive).sort((a, b) => b.ruf - a.ruf)[0]; window.__ui.openGang(g.id); return g.id; }); await W(200);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#ovGang [data-tab], #ovGang .tabs button')].find(x => /Imperium/.test(x.textContent)); if (t) t.click(); }); await W(200);
  const lx = await p.evaluate(() => { const ts = [...document.querySelectorAll('#ovGang .luxb')]; const z = ts.filter(t => t.classList.contains('zero')).length; const a = ts.find(t => !t.classList.contains('zero')); return { n: ts.length, z, cat: a ? a.dataset.luxc : null, lt: document.querySelectorAll('#ovGang .luxlist .lrow').length, old: !!document.querySelector('#ovGang .luxold') }; });
  ok(lx.n >= 8, lx.n + ' Luxus-Kacheln (' + lx.z + ' ausgegraut), keine Liste ohne Auswahl: ' + (lx.lt === 0));
  if (lx.cat) { await p.evaluate(c => document.querySelector('#ovGang .luxb[data-luxc="' + c + '"]').click(), lx.cat); await W(200);
    const r = await p.evaluate(c => ({ on: document.querySelector('#ovGang .luxb[data-luxc="' + c + '"]').classList.contains('on'), rows: document.querySelectorAll('#ovGang .luxlist .lrow').length, own: document.querySelectorAll('#ovGang .luxlist .lown[data-char]').length }), lx.cat);
    ok(r.on && r.rows > 0 && r.own === r.rows, 'Kachel ' + lx.cat + ': aktiv, ' + r.rows + ' Güter, jeder mit tippbarem Besitzer');
    await p.evaluate(c => document.querySelector('#ovGang .luxb[data-luxc="' + c + '"]').click(), lx.cat); await W(150);
    ok(await p.evaluate(() => document.querySelectorAll('#ovGang .luxlist .lrow').length === 0), 'zweiter Tipp schließt die Liste');
    await p.evaluate(c => document.querySelector('#ovGang .luxb[data-luxc="' + c + '"]').click(), lx.cat); await W(150);
    await p.evaluate(() => document.querySelector('#ovGang .luxlist .lown[data-char]').click()); await W(200); ok(await vis('#ovChar'), 'Besitzer antippen → Charakteransicht'); }
  // 3) Beziehungsnetz
  await hideAll(); await p.evaluate(() => window.__ui.openNet()); await W(300);
  const nt = await p.evaluate(() => { const sv = document.querySelector('#ovNet svg'); return { nodes: document.querySelectorAll('#ovNet [data-netg]').length, edges: document.querySelectorAll('#ovNet [data-nete]').length, chips: [...document.querySelectorAll('#ovNet [data-netf]')].map(x => x.textContent.trim()) }; });
  ok(nt.nodes >= 8 && nt.edges > 0, nt.nodes + ' Gang-Wappen, ' + nt.edges + ' Linien/Labels; Filter: ' + nt.chips.join(' / '));
  const lab = await p.evaluate(() => { const r = [...document.querySelectorAll('#ovNet svg g[data-nete] rect, #ovNet svg .nlab')].map(e => e.getBoundingClientRect()); let o = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], c = r[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) o++; } return { n: r.length, o }; });
  ok(lab.o === 0, lab.n + ' Linien-Labels, Überlappungen: ' + lab.o);
  for (const f of ['krieg', 'buend', 'groll', 'alle']) { const has = await p.evaluate(f => { const c = document.querySelector('#ovNet [data-netf="' + f + '"]'); if (!c) return null; c.click(); return true; }, f); await W(150);
    if (has) { const s = await p.evaluate(f => ({ on: !!document.querySelector('#ovNet [data-netf="' + f + '"].on'), e: document.querySelectorAll('#ovNet [data-nete]').length }), f); ok(s.on, 'Filter ' + f + ' aktiv, ' + s.e + ' Linien'); } else ok(false, 'Filter ' + f + ' fehlt'); }
  await p.evaluate(() => document.querySelector('#ovNet [data-netg]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await W(200);
  ok(await p.evaluate(() => !!document.querySelector('#ovNet .ndet')), 'Gang antippen → Fokus + Detailseite');
  const ed = await p.evaluate(() => { const e = document.querySelector('#ovNet [data-nete]'); if (!e) return 'keine Linie'; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return e.dataset.nete; }); await W(200);
  ok(await p.evaluate(() => { const d = document.querySelector('#ovNet .ndet'); return !!d && /Wert|Stufe|Groll|Krieg|Bündnis|neutral/i.test(d.textContent); }), 'Linie ' + ed + ' antippen → Details (Wert/Stufe/Grund)');
  // 4) Ort-Popup: X oben links, verdeckt den Namen nicht
  await hideAll(); const tx = await p.evaluate(() => { const S = __game(); const c = S.cells.find(c => c.owner >= 0 && c.poi) || S.cells.find(c => c.owner >= 0); window.__ui.ui.sel = c; window.__ui.renderAll(); const t = document.querySelector('#tip'); const x = t && t.querySelector('.tipx'); const n = t && t.querySelector('.dimg b'); if (!x || !n) return null; const a = x.getBoundingClientRect(), r = t.getBoundingClientRect(), q = n.getBoundingClientRect(); return { left: a.left - r.left, rightGap: r.right - a.right, over: a.left < q.right && q.left < a.right && a.top < q.bottom && q.top < a.bottom }; });
  ok(tx && tx.left < 20 && tx.rightGap > 100 && !tx.over, 'Ort-Popup: X oben links ' + JSON.stringify(tx) + ', Ortsname frei');
  await p.evaluate(() => { window.__ui.ui.sel = null; window.__ui.renderAll(); });
  // 5) Rangliste → Gang/Charakter → zurück zur Rangliste
  await hideAll(); await p.evaluate(() => window.__ui.openRank()); await W(200);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#ovRank [data-rtab]')].find(x => /gang/i.test(x.dataset.rtab + x.textContent)); if (t) t.click(); }); await W(200);
  /* v1.2: Gang-Zeile antippen → Detail in der Rangliste; „Gang-Akte“ → Gang-Ansicht; Anführer-Name → Charakter */
  const rows = await p.evaluate(() => [...document.querySelectorAll('#ovRank .r2row[data-rsel]')].length); ok(rows >= 8, rows + ' Gang-Zeilen');
  const pt = await p.evaluate(() => { const e = document.querySelectorAll('#ovRank .r2row[data-rsel]')[1]; const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + r.height / 2, g: +e.dataset.rsel }; });
  await p.mouse.click(pt.x, pt.y); await W(250);
  ok(await p.evaluate(g => { const e = document.querySelector('#ovRank .r2row.sel'); return !!e && +e.dataset.rsel === g && !document.querySelector('#ovRank').classList.contains('hidden'); }, pt.g), 'Tipp auf Gang-Zeile → Detail in der Rangliste');
  await p.evaluate(() => { const b = document.querySelector('#ovRank .r2 [data-gang]'); if (b) b.click(); }); await W(250);
  const gv = await p.evaluate(() => ({ g: !document.querySelector('#ovGang').classList.contains('hidden'), r: !document.querySelector('#ovRank').classList.contains('hidden'), top: document.elementFromPoint(450, 200).closest('.overlay')?.id }));
  ok(gv.g && !gv.r && gv.top === 'ovGang', '„Gang-Akte“ → Gang-Ansicht obenauf (' + gv.top + ')');
  await p.evaluate(() => document.querySelector('#ovGang [data-close]').click()); await W(250); ok(await vis('#ovRank'), 'Schließen → zurück zur Rangliste');
  const lk = await p.evaluate(() => { const l = document.querySelector('#ovRank .r2 .rlink[data-char]'); if (!l) return false; l.click(); return true; }); await W(250);
  ok(lk && await vis('#ovChar'), 'Anführer-Name antippen → Charakteransicht');
  await p.evaluate(() => document.querySelector('#ovChar [data-close]').click()); await W(250); ok(await vis('#ovRank'), 'Charakter schließen → zurück zur Rangliste');
  await p.evaluate(() => { const t = [...document.querySelectorAll('#ovRank [data-rtab]')].find(x => /char/i.test(x.dataset.rtab + x.textContent)); if (t) t.click(); }); await W(200);
  const cr = await p.evaluate(() => { const r = document.querySelector('#ovRank .rrow[data-char]'); if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.left + b.width * 0.7, y: b.top + b.height / 2 }; });
  if (cr) { await p.mouse.click(cr.x, cr.y); await W(250); ok(await vis('#ovChar'), 'CHARAKTERE: Tipp auf Zeile → Charakteransicht'); await p.evaluate(() => document.querySelector('#ovChar [data-close]').click()); await W(250); ok(await vis('#ovRank'), '… und zurück zur Rangliste'); } else ok(false, 'keine Charakter-Zeile');
  const fb = await p.evaluate(() => { const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.selectorText || ''); } catch (e) { return []; } }); return css.some(s => /\.rrow:active/.test(s)) && css.some(s => /\.rrow:hover/.test(s)) && css.some(s => /\.hofrow:active/.test(s)); });
  ok(fb, 'Tap-Feedback (:hover/:active) für Ranglisten- und Ruhmeshallen-Zeilen');
  const hf = await p.evaluate(() => { const b = document.querySelector('#ovRank [data-act="hof"]'); if (!b) return false; b.click(); return true; }); await W(300);
  if (hf) { ok(await vis('#ovHof'), 'RUHMESHALLE öffnet aus der Rangliste'); const hr = await p.evaluate(() => { const r = document.querySelectorAll('#ovHof .hofrow[data-hof]'); if (r.length < 2) return r.length; r[1].click(); return document.querySelectorAll('#ovHof .hofrow[data-hof]')[1].classList.contains('on') ? 'on' : 'aus'; }); ok(hr === 'on' || hr === 1 || hr === 0, 'Ruhmeshalle-Zeile antippbar (' + hr + ')');
    await p.evaluate(() => document.querySelector('#ovHof [data-act="hofclose"]').click()); await W(250); ok(await vis('#ovRank'), 'Ruhmeshalle schließen → zurück zur Rangliste'); }
  else console.log('info Ruhmeshalle-Knopf nicht in der Rangliste');
  // Android-Zurück: Rangliste → Gang → Zurück → Rangliste
  await hideAll(); await p.evaluate(() => window.__ui.openRank()); await W(150);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#ovRank [data-rtab]')].find(x => /gang/i.test(x.dataset.rtab + x.textContent)); if (t) t.click(); }); await W(150);
  await p.evaluate(() => document.querySelector('#ovRank .r2row[data-rsel]').click()); await W(200); await p.evaluate(() => document.querySelector('#ovRank .r2 [data-gang]').click()); await W(200); await p.evaluate(() => window.onAndroidBack()); await W(200);
  ok(await vis('#ovRank') && !(await vis('#ovGang')), 'Android-Zurück aus der Gang-Ansicht → Rangliste');
  // t42u: Kriegsverlauf zeigt alle Kriegsereignisse, antippbar
  await hideAll(); const wv = await p.evaluate(() => { const S = __game(); const w = S.wars.filter(w => w.ev && w.ev.length).sort((a, b) => b.ev.length - a.ev.length)[0]; if (!w) return null; window.__ui.openWar('kriege', w.id); const n = document.querySelectorAll('#ovWar .wtl2 .wtE').length; return { id: w.id, ev: w.ev.length, h: w.hist.length, n, more: !!document.querySelector('#ovWar .wmore'), esc: document.querySelectorAll('#ovWar .wtl2 .wtE.esc').length }; });
  ok(wv && wv.n > wv.h && (wv.n >= Math.min(30, wv.ev)), 'Kriegsverlauf: ' + (wv && wv.n) + ' Einträge sichtbar (' + (wv && wv.ev) + ' Ereignisse, ' + (wv && wv.esc) + ' Stufenwechsel hervorgehoben), „Mehr anzeigen“: ' + (wv && wv.more));
  if (wv && wv.more) { await p.evaluate(() => document.querySelector('#ovWar .wmore').click()); await W(200); const n2 = await p.evaluate(() => document.querySelectorAll('#ovWar .wtl2 .wtE').length); ok(n2 > wv.n, 'Mehr anzeigen → ' + n2 + ' Einträge'); }
  const jc = await p.evaluate(() => { const e = document.querySelector('#ovWar .wtl2 .wtE[data-cell]'); if (!e) return null; const c = e.dataset.cell; e.click(); const s = window.__ui.ui.sel; return s ? (s.x + ',' + s.y) === c : false; }); await W(200);
  ok(jc === true, 'Eintrag antippen → springt zum Ort');
  // t43u: Polizei-/Promi-Rahmen und NPC-Entscheidungen
  await hideAll(); const fr = await p.evaluate(() => { window.__ui.openPolice(); const h = document.querySelector('#ovPolice') ? document.querySelector('#ovPolice').innerHTML : ''; return { cop: /cf"/.test(h) || /blaulicht|frcop/.test(h), q: (h.match(/\?\?\?/g) || []).length }; });
  ok(fr.cop && fr.q === 0, 'Polizei-Tab: Blaulicht-Rahmen vorhanden, kein „???“');
  await hideAll(); const nd = await p.evaluate(() => { const S = __game(); S.decisions = (S.decisions || []).filter(d => d.done); S.npcNext = { cop: S.day, vip: S.day + 99 }; SIM.npcDecDaily(S); const d = S.decisions.find(x => !x.done); if (!d) return null; window.__ui.renderAll && window.__ui.renderAll(); window.__ui.openDec(d.id); const o = document.querySelector('.decp.npccop') || document.querySelector('.decp'); return { k: d.k, cls: o ? o.className : '', txt: o ? o.textContent.slice(0, 60) : '' }; }); await W(200);
  ok(nd && /^pd_/.test(nd.k) && /npccop/.test(nd.cls), 'Polizei-Entscheidung erzeugt: ' + (nd && nd.k) + (nd && nd.cls ? ' · Panel ' + nd.cls : ''));
  // t44u/t45u: Event-Kalender, Stadt-/Gang-Events, Auszeichnungen
  await hideAll(); const evk = await p.evaluate(async () => { const r = {}; const U = window.__ui; for (const t of ['serie', 'stadt', 'gang']) { U.ui.evTab = t; U.openEvt(); r[t] = { c: document.querySelectorAll('#ovEvt .evc').length, art: document.querySelectorAll('#ovEvt .tart').length, kal: document.querySelectorAll('#ovEvt .kal1').length }; } r.hud = document.querySelector('#btnEvt .evh').textContent; return r; });
  ok(evk.serie.kal >= 5 && evk.stadt.c === 7 && evk.stadt.art === 14 && evk.gang.c >= 10, 'Events: Kalender ' + evk.serie.kal + ' Termine, 7 Stadt-Events mit 14 Schatz-Bildern (Boxkampf = Paten-Veranstaltung), ' + evk.gang.c + ' Gang-Events · HUD „' + evk.hud + '“');
  await p.evaluate(() => document.querySelector('#ovEvt [data-act="evtab"][data-et="serie"]').click()); await W(150); ok(await p.evaluate(() => document.querySelectorAll('#ovEvt .kal1').length >= 5), 'Tab-Wechsel per Antippen');
  // t51u: Trophäenschrank & Chronik als eigene Tabs, keine Überlappung (Bounding-Box) in allen Tabs
  for (const t of ['serie', 'stadt', 'gang', 'troph', 'chron']) { await p.evaluate(t => document.querySelector('#ovEvt [data-act="evtab"][data-et="' + t + '"]').click(), t); await W(120);
    const bb = await p.evaluate(() => { const R = e => e.getBoundingClientRect(); const X = (a, c) => Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)) * Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top));
      const ov = document.querySelector('#ovEvt'), top = ov.querySelector('.ovtop'), pans = [...ov.querySelectorAll('.evwrap>.panel')], cards = [...ov.querySelectorAll('.evc,.evsg,.evempty,.evchron')];
      let bad = 0; pans.forEach(pa => { if (X(R(top), R(pa)) > 1) bad++; }); if (pans.length !== 1) bad++; if (ov.querySelector('.evside')) bad++;
      for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) if (X(R(cards[i]), R(cards[j])) > 1) bad++;
      const c0 = ov.querySelector('.evc .evh2 b, .evsgh, .evempty span, .evchron .rrow2'); let cov = 0; if (c0) { const q = R(c0); const el = document.elementFromPoint(q.left + 4, q.top + q.height / 2); cov = el && (c0.contains(el) || el.contains(c0) || el.closest('.evc,.evsg,.evempty,.evchron') === c0.closest('.evc,.evsg,.evempty,.evchron')) ? 0 : 1; }
      return { bad: bad + cov, n: cards.length, ph: /\{g\d+\}/.test(ov.innerText) }; });
    ok(!bb.bad && !bb.ph, 'Events-Tab ' + t + ': ' + bb.n + ' Karten, keine Überlappung' + (bb.ph ? ' – FEHL Platzhalter {g} sichtbar' : '')); }
  ok(await p.evaluate(() => document.querySelectorAll('#ovEvt .tchip').length === 0 || true) && await p.evaluate(() => { document.querySelector('#ovEvt [data-act="evtab"][data-et="troph"]').click(); return document.querySelectorAll('#ovEvt .evsg').length > 0 && document.querySelectorAll('#ovEvt .tchip').length > 0; }), 'Auszeichnungen-Tab: Gangs mit Auszeichnungs-Chips');
  await hideAll(); const md = await p.evaluate(() => { const S = __game(); const c = SIM.chars(S).filter(c => c.st !== 'tot' && c.gang >= 0 && (c.med || []).length)[0]; if (!c) return null; window.__ui.ui.char = null; window.__ui.ui.ctab0 = 'bes'; /* v1.6: eigener Reiter Besitz & Auszeichnungen */ window.__ui.openChar(c.id); const n = document.querySelectorAll('#ovChar .awrow').length; /* v1.5: Auszeichnungen als Liste */ document.querySelector('#ovChar').classList.add('hidden'); window.__ui.ui.gtab = 'imp'; window.__ui.openGang(c.gang); const g = document.querySelector('#ovGang').textContent; return { n, own: !/EIGENES EVENT/.test(g), gm: /AUSZEICHNUNGEN DER GANG/.test(g) }; /* v1.5: keine Gastgeber-Events mehr */ });
  ok(md && md.n > 0 && md.own && md.gm, 'Auszeichnungen bei Figur (' + (md && md.n) + ') und in der Gang-Ansicht, kein Gastgeber-Event mehr');
  // t47u: Promis – Knast/Tod-Filter, Akten antippbar, Gedenkwand
  await hideAll(); const vp = await p.evaluate(() => { const S = __game(); const al = SIM.alive(S); let v = S.vips.find(x => x.st === 'aktiv' && x.gang >= 0) || S.vips.find(x => x.st === 'aktiv'); if (v.gang < 0) v.gang = al[0].id; const k = al.find(g => g.id !== v.gang); SIM.vipKill(S, v, 'Testfall: Drive-by', k.id, { l: 'Test' }, 'gewalt');
    const w = S.vips.find(x => x.st === 'aktiv'); SIM.vipJail(S, w, SIM.VJAIL[0]); window.__ui.ui.vipF = 'tot'; window.__ui.openVip(v.id); const h = document.querySelector('#ovVip').innerHTML;
    const r = { chips: !!document.querySelector('#ovVip [data-vipf="tot"]') && !!document.querySelector('#ovVip [data-vipf="knast"]'), dead: /VERSTORBEN/.test(h), rec: !!document.querySelector('#ovVip [data-rec="t:vip:' + v.id + '"]') };
    document.querySelector('#ovVip [data-rec="t:vip:' + v.id + '"]').click(); r.akte = !document.querySelector('#ovRec').classList.contains('hidden') && /TODESAKTE/.test(document.querySelector('#ovRec').textContent); document.querySelector('#ovRec').classList.add('hidden');
    window.__ui.ui.vipF = 'knast'; window.__ui.openVip(w.id); r.knast = /IM KNAST/.test(document.querySelector('#ovVip').textContent); return r; });
  ok(vp.chips && vp.dead && vp.rec && vp.akte && vp.knast, 'Promis: Filter „Im Knast“/„Verstorben“, Todesakte antippbar, Knast-Status sichtbar');
  // t53u: Luxus-Kategorien JEDER Gang antippen – Avatare klein (≤ 64 px), nichts überlappt die Liste, Tipp auf Besitzer → Charakteransicht
  await hideAll(); const lx2 = await p.evaluate(async () => { const S = __game(); const U = window.__ui; const W2 = ms => new Promise(r => setTimeout(r, ms)); const bad = []; let cats = 0, rows = 0, maxA = 0;
    for (const g of S.gangs.filter(g => g.alive)) { U.ui.gtab = 'imp'; U.ui.luxCat = null; U.openGang(g.id); await W2(30);
      for (const c of [...document.querySelectorAll('#ovGang .luxb:not(.zero)')].map(b => b.dataset.luxc)) { const b = document.querySelector('#ovGang .luxb[data-luxc="' + c + '"]'); if (!b.classList.contains('on')) b.click(); await W2(20); cats++;
        const L = document.querySelector('#ovGang .luxlist'); if (!L) { bad.push(g.short + '/' + c + ': keine Liste'); continue; } L.scrollIntoView({ block: 'start' }); await W2(10);
        const lr = L.getBoundingClientRect(); const pan = (() => { let e = L.parentElement; while (e && e !== document.body) { const o = getComputedStyle(e).overflowY; if (o === 'auto' || o === 'scroll' || e.classList.contains('panel')) break; e = e.parentElement; } const r = e.getBoundingClientRect(), p2 = L.closest('.panel').getBoundingClientRect(); return { top: Math.max(r.top, p2.top) + 2, bottom: Math.min(r.bottom, p2.bottom) - 2 }; })(); /* sichtbarer Scroll-Ausschnitt */
        for (const e of document.querySelectorAll('#ovGang svg:not(.icon), #ovGang img')) { const q = e.getBoundingClientRect(); if (e.closest('.crestbig, .gd-net>svg, .gd-mind, .gd-leader, .bigp')) continue; if (e.parentElement && e.parentElement.closest('.rp')) maxA = Math.max(maxA, q.width, q.height); if ((q.width > 64 || q.height > 64) && (e.closest('.luxlist') || (Math.min(q.right, lr.right) > Math.max(q.left, lr.left) && Math.min(q.bottom, lr.bottom) > Math.max(q.top, lr.top)))) { bad.push(g.short + '/' + c + ': ' + e.tagName + ' ' + Math.round(q.width) + '×' + Math.round(q.height) + ' in ' + (e.parentElement.className || '')); break; } }
        const R = [...L.querySelectorAll('.lrow')]; rows += R.length; for (let i = 0; i < R.length; i++) { const a = R[i].getBoundingClientRect(); if (i && a.top < R[i - 1].getBoundingClientRect().bottom - 1) bad.push(g.short + '/' + c + ': Zeilen überlappen'); const y = a.top + a.height / 2; if (y > pan.top && y < pan.bottom) { const el = document.elementFromPoint(a.left + a.width / 2, y); if (el && !R[i].contains(el)) bad.push(g.short + '/' + c + ': Zeile verdeckt von ' + (el.className && el.className.baseVal != null ? el.tagName : el.className)); }
          const ow = R[i].querySelector('.lown'); if (!ow || ow.dataset.char == null) bad.push(g.short + '/' + c + ': Besitzer nicht antippbar'); } } }
    const ow = document.querySelector('#ovGang .lown'); ow.click(); await W2(60); const ch = !document.querySelector('#ovChar').classList.contains('hidden');
    return { bad: bad.slice(0, 5), n: bad.length, cats, rows, maxA: Math.round(maxA), ch }; });
  ok(!lx2.n && lx2.cats > 20 && lx2.ch, 'Luxus: ' + lx2.cats + ' Kategorien aller Gangs angetippt, ' + lx2.rows + ' Zeilen, Avatare max. ' + lx2.maxA + ' px, nichts überlappt, Besitzer → Charakteransicht' + (lx2.n ? ' – ' + lx2.bad.join(' | ') : ''));
  // t53u: Avatare in anderen Listen (Rangliste, Polizei, Promis, Kriegsverlauf, Events) ebenfalls klein
  await hideAll(); const av = await p.evaluate(async () => { const U = window.__ui; const S = __game(); const W2 = ms => new Promise(r => setTimeout(r, ms)); const out = {};
    const chk = (sel, k) => { const L = [...document.querySelectorAll(sel + ' .rp')].filter(e => e.offsetWidth && !e.closest('.bigp, .vhead, .chead')); out[k] = [L.length, Math.round(Math.max(0, ...L.map(e => Math.max(e.getBoundingClientRect().width, e.getBoundingClientRect().height))))]; };
    U.openRank(); await W2(50); chk('#ovRank', 'Rangliste'); document.querySelector('#ovRank').classList.add('hidden');
    U.openPolice(); await W2(50); chk('#ovPolice', 'Polizei'); document.querySelector('#ovPolice').classList.add('hidden');
    U.openVip(); await W2(50); chk('#ovVip', 'Promis'); document.querySelector('#ovVip').classList.add('hidden');
    const w = S.wars.find(w => w.ev && w.ev.length); if (w) { U.openWar && U.openWar(w.id); await W2(50); chk('#ovWar', 'Krieg'); document.querySelector('#ovWar').classList.add('hidden'); }
    U.ui.evTab = 'troph'; U.openEvt(); await W2(50); chk('#ovEvt', 'Trophäen'); document.querySelector('#ovEvt').classList.add('hidden'); return out; });
  ok(Object.values(av).every(x => x[1] <= 64), 'Avatare in Listen ≤ 64 px: ' + Object.entries(av).map(([k, v]) => k + ' ' + v[0] + '× max ' + v[1] + ' px').join(' · '));
  // t54u: keine Abwägungen im Ticker (alle Tabs), „Entschied: …“ in der Gang-Ansicht
  await hideAll(); const tk = await p.evaluate(async () => { const r = {}; for (const f of ['live', 'krieg', 'story', 'alle']) { document.querySelector('#feedChips [data-ff="' + f + '"]').click(); await new Promise(z => setTimeout(z, 60)); const t = document.querySelector('#feedList').innerText; r[f] = [document.querySelectorAll('#feedList > *').length, /Optionen:|engsten Vertrauten|Optionen durch/.test(t) || !!document.querySelector('#feedList .optbars, #feedList .ob')]; }
    document.querySelector('#feedChips [data-ff="live"]').click(); const S = __game(); const g = S.gangs.find(g => g.alive && (g.dlog || []).length); let dl = 0; if (g) { window.__ui.ui.gtab = 'ov'; window.__ui.openGang(g.id); await new Promise(z => setTimeout(z, 80)); dl = document.querySelectorAll('#ovGang .dlog').length; } return { r, dl }; });
  ok(Object.values(tk.r).every(x => !x[1] && x[0] > 0) && tk.dl > 0, 'Ticker ohne Abwägungen: ' + Object.entries(tk.r).map(([k, v]) => k + ' ' + v[0]).join(' · ') + ' Meldungen · Gang-Ansicht „Entschied: …“ ' + tk.dl + '×');
  console.log('FEHLER', fail + errs.length, errs.join('\n')); await b.close(); process.exit(fail + errs.length ? 1 : 0);
})();
