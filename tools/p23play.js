// Update 3 · Abschluss: Durchspieltest Phase 2+3 über mehrere Spielstände und viele Tage, Schwerpunkt Macht-Fenster.
// Teil A: 3 Seeds × 6 Runden à 25 Tage – Krise, Rat, Plan, Kodex, Baum, Schwarzmarkt per Klick, alle 9 Reiter geprüft, Speichern/Laden je Runde.
// Teil B: Breiten 360–915 px (hoch- und querkant) – alle Reiter + Karte: Seitenfehler, Überlappung, Überlauf, %-Reste, Gangnamen in Großschrift, „Konzern“.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/p23play.js [--shots] [--quick]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const SHOTS = process.argv.includes('--shots'), QUICK = process.argv.includes('--quick');
const OUT = path.join(__dirname, '../tmp/verbessern/update3/shots/abschluss'); if (SHOTS) fs.mkdirSync(OUT, { recursive: true });
const URL = 'file://' + path.join(__dirname, '../web/index.html');
const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const TABS = ['spur', 'plan', 'rat', 'kodex', 'haken', 'ring', 'auf', 'baum', 'markt'];
const SEEDS = QUICK ? [4242] : [11, 4242, 90210], ROUNDS = QUICK ? 2 : 6, DAYS = 25;
const VPS = [[360, 640], [412, 915], [640, 360], [740, 360], [800, 360], [844, 390], [915, 412]];
/* Prüfung im Browser: ein Container (Macht-Fenster oder ganze App) */
const CHECK = (sel, macht) => { const S = window.__game(); const root = document.querySelector(sel); const txt = root.innerText; const R = e => e.getBoundingClientRect(); const vis = e => e.offsetParent && e.offsetWidth > 0 && e.offsetHeight > 0;
  const names = SIM.alive(S).map(g => g.name).filter(n => /[a-zäöü]/.test(n) && n.replace(/[^A-Za-zÄÖÜäöü]/g, '').length >= 4);
  const caps = names.filter(n => txt.includes(n.toUpperCase()));
  const konzern = /Konzern/.test(txt);
  const pct = macht ? (txt.match(/[^\n]{0,30}%[^\n]{0,20}/g) || []).slice(0, 3) : [];
  const btn = [...root.querySelectorAll('button')].filter(vis); const small = macht ? btn.filter(b => !b.disabled && (b.offsetWidth < 39.5 || b.offsetHeight < 39.5)).map(b => (b.className || b.tagName) + ':' + b.textContent.trim().slice(0, 18)) : [];
  /* Überlappung: sichtbare Knöpfe gegeneinander, jeweils im selben Scroll-Rahmen sichtbar */
  const clipBy = e => { let p = e.parentElement; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX + cs.overflowY)) return p; p = p.parentElement; } return document.body; };
  const inView = e => { const r = R(e), c = R(clipBy(e)); return r.right > c.left + 1 && r.left < c.right - 1 && r.bottom > c.top + 1 && r.top < c.bottom - 1; };
  const bv = btn.filter(inView); const ov = [];
  for (let i = 0; i < bv.length; i++) for (let j = i + 1; j < bv.length; j++) { if (bv[i].contains(bv[j]) || bv[j].contains(bv[i])) continue; const a = R(bv[i]), b = R(bv[j]); const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 2 && y > 2) ov.push(bv[i].textContent.trim().slice(0, 14) + '×' + bv[j].textContent.trim().slice(0, 14)); }
  /* Text läuft aus seiner Karte (nicht in Scroll-Rahmen) */
  const spill = macht ? [...root.querySelectorAll('.mxcard,.mkc,.mxast,.mxlaw,.bzdet,.mxtile')].filter(vis).filter(e => e.scrollWidth > e.clientWidth + 3 && !/(auto|scroll)/.test(getComputedStyle(e).overflowX)).map(e => e.className.split(' ')[0]).slice(0, 4) : [];
  const docOv = document.documentElement.scrollWidth > innerWidth + 1;
  const fsz = macht ? [...root.querySelectorAll('*')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).filter(e => parseFloat(getComputedStyle(e).fontSize) < 10.95).map(e => e.className + ':' + e.textContent.trim().slice(0, 12)).slice(0, 3) : [];
  return { caps, konzern, pct, small: small.slice(0, 4), ov: ov.slice(0, 4), spill, docOv, fsz }; };
const bad = r => [r.caps.length && 'GROSS ' + r.caps.join('/'), r.konzern && 'Konzern', r.pct.length && '% ' + r.pct.join(' | '), r.small.length && 'klein ' + r.small.join(' | '), r.ov.length && 'überlappt ' + r.ov.join(' | '), r.spill.length && 'läuft über ' + r.spill.join(','), r.docOv && 'Seite breiter als Bildschirm', r.fsz.length && 'Schrift<11 ' + r.fsz.join(' | ')].filter(Boolean);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const stats = { krise: 0, kriseOk: 0, rat: 0, ratOk: 0, plan: 0, planOk: 0, baumStart: 0, baumDone: 0, kauf: 0, verk: 0, kodex: 0, saves: 0, tabChecks: 0, tabBad: 0 };
  // ---------------- Teil A: Durchspielen ----------------
  for (const seed of SEEDS) {
    const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    await p.goto(URL + '?seed=' + seed + '&pause=1&demo=30', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__mx, { timeout: 300000 }); await W(1200);
    await p.evaluate(() => { const S = window.__game(); S.player.cash = 4000000; try { ['anwalt', 'consigliere', 'buchhalter'].forEach(k => SIM.staffKauf && SIM.staffKauf(S, k)); } catch (e) { } });
    const quiet = () => p.evaluate(() => { window.__ui.quiet && window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    const click = (s) => p.evaluate(s => { const e = document.querySelector(s); if (!e || e.disabled) return false; e.click(); return true; }, s);
    const tabBad = []; let errAt = '';
    for (let r = 0; r < ROUNDS; r++) {
      // Zeit vergehen lassen (Kasse auffüllen, damit Aktionen möglich bleiben)
      await p.evaluate(D => { const S = window.__game(); for (let i = 0; i < D; i++) { SIM.tick(S); if (S.player.cash < 800000) S.player.cash = 2500000; } }, DAYS); await quiet(); await p.evaluate(() => window.__ui.renderAll()); await W(150);
      // Krise erzwingen (jede zweite Runde) und per Klick lösen
      if (r % 2 === 0) { const k = await p.evaluate(() => { const S = window.__game(); S.player.spur = 100; if (S.macht.spur) S.macht.spur.cdKrise = 0; for (let i = 0; i < 6 && !SIM.kriseInfo(S); i++) { S.player.spur = 100; SIM.tick(S); } return !!SIM.kriseInfo(S); });
        if (k) { stats.krise++; await quiet(); await p.evaluate(() => window.__mx.open('spur')); await W(120); const c = await click('#ovMacht [data-mk="krise"]:not([disabled])');
          const after = await p.evaluate(() => { const S = window.__game(); return { open: !!SIM.kriseInfo(S), dec: (S.decisions || []).filter(d => d.k === 'pate_krise' && !d.done).length }; }); if (c && !after.open && !after.dec) stats.kriseOk++; else if (c) console.log('     Krise Seed ' + seed + ' R' + r + ': ' + JSON.stringify(after)); } }
      // Rat einberufen (Runde 1, 3, 5) und abstimmen
      if (r % 2 === 1) { const ra = await p.evaluate(() => { const S = window.__game(); S.macht.rat.next = S.day; S.macht.rat.cur = null; for (let i = 0; i < 4 && !SIM.ratInfo(S).cur; i++) SIM.tick(S); return !!SIM.ratInfo(S).cur; });
        if (ra) { stats.rat++; await quiet(); await p.evaluate(() => window.__mx.open('rat')); await W(120); await click('#ovMacht [data-mk="rlob"][data-v="geld"]:not([disabled])'); await W(60); const c = await click('#ovMacht [data-mk="ratw"]:not([disabled])'); await W(80);
          const rv = await p.evaluate(() => { const S = window.__game(); const I = SIM.ratInfo(S); for (let i = 0; i < 5 && I.cur; i++) SIM.tick(S); return { wahl: c => c, still: !!SIM.ratInfo(S).cur, dec: (S.decisions || []).filter(d => d.k === 'pate_rat' && !d.done).length }; }); if (c && !rv.still && !rv.dec) stats.ratOk++; else console.log('     Rat Seed ' + seed + ' R' + r + ': klick ' + c + ' ' + JSON.stringify(rv)); } }
      // Plan per Arsenal (Bandenkrieg mit Agent), nur wenn keiner läuft
      if (r === 1 || r === 4) { await quiet(); await p.evaluate(() => { const S = window.__game(); S.player.low = 0; if (S.player.cd) Object.keys(S.player.cd).forEach(k => delete S.player.cd[k]); window.__mx.open('plan'); }); await W(100);
        const t = await p.evaluate(() => { const b = document.querySelector('#ovMacht [data-mk="ptool"]:not([disabled])'); if (!b) return null; const v = b.dataset.v; b.click(); return v; }); await W(200);
        if (t) { stats.plan++; await p.evaluate(() => { const S = window.__game(); const used = []; ['gang', 'gang2', 'victim', 'framed'].forEach(f => { const g = SIM.alive(S).find(x => x.id !== S.player.gang && !used.includes(x.id) && document.querySelector('#ovArsenal [data-f="' + f + '"][data-v="' + x.id + '"]')); if (g) { used.push(g.id); document.querySelector('#ovArsenal [data-f="' + f + '"][data-v="' + g.id + '"]').click(); } }); }); await W(120);
          await click('#ovArsenal [data-mk="pag"]:not([disabled])'); await W(100); const n0 = await p.evaluate(() => SIM.planList(window.__game()).length); await click('#ovArsenal [data-act="exec"]:not([disabled])'); await W(200);
          const n1 = await p.evaluate(() => SIM.planList(window.__game()).filter(x => x.st === 'laeuft').length); if (n1 > 0) stats.planOk++; else console.log('     Plan Seed ' + seed + ' R' + r + ' (' + t + '): nicht gestartet, Liste ' + n0); } }
      // Kodex: erstes erlassbares Gesetz (alle 2 Runden)
      if (r % 2 === 0) { await quiet(); await p.evaluate(() => window.__mx.open('kodex')); await W(100); if (await click('#ovMacht [data-mk="kodex"]:not([disabled])')) stats.kodex++; }
      // Baum: freien Fokus wählen und starten
      { const id = await p.evaluate(() => { const B = SIM.baumInfo(window.__game()); if (B.aktiv) return null; for (const a of B.aeste) for (const n of a.nodes) if (!n.done && !n.locked) return n.id; return null; });
        if (id) { await quiet(); await p.evaluate(() => window.__mx.open('baum')); await W(100); await click('#ovMacht [data-mk="bsel"][data-v="' + id + '"]'); await W(80); if (await click('#ovMacht [data-mk="bstart"]:not([disabled])')) { const a = await p.evaluate(() => !!SIM.baumInfo(window.__game()).aktiv); if (a) stats.baumStart++; } } }
      // Schwarzmarkt: abwechselnd kaufen (billigstes Gut) und alles verkaufen
      { await quiet(); await p.evaluate(() => window.__mx.open('markt')); await W(100);
        if (r % 2 === 0) { const g = await p.evaluate(() => { const M = SIM.marktInfo(window.__game()); return Object.keys(M.idx).sort((a, b) => M.idx[a].v - M.idx[b].v)[0]; }); const c0 = await p.evaluate(() => window.__game().player.cash); if (await click('#ovMacht [data-mk="mkauf"][data-g="' + g + '"][data-v="3"]:not([disabled])')) { const c1 = await p.evaluate(g => ({ cash: window.__game().player.cash, pos: SIM.marktInfo(window.__game()).pos[g] || 0 }), g); if (c1.pos >= 3 && c1.cash < c0) stats.kauf++; } }
        else { if (await click('#ovMacht [data-mk="mverk"]:not([disabled])')) stats.verk++; } }
      // alle 9 Reiter prüfen
      await quiet(); await p.evaluate(() => window.__ui.renderAll());
      for (const t of TABS) { await p.evaluate(t => window.__mx.open(t), t); await W(60); const c = await p.evaluate(CHECK, '#ovMacht', true); stats.tabChecks++; const bb = bad(c); if (bb.length) { stats.tabBad++; tabBad.push('R' + r + ' ' + t + ': ' + bb.join('; ')); } }
      // Speichern + Laden, Felder vergleichen, danach weiterspielen
      const sv = await p.evaluate(async () => { const X = window.__save; const S0 = window.__game(); const snap = S => JSON.stringify({ d: S.day, b: (S.macht.baum || {}).fertig || (S.macht.baum || {}).done, ak: ((S.macht.baum || {}).aktiv || {}).id || null, pos: (S.macht.markt || {}).pos, kx: (S.macht.kodex || {}).laws || (S.macht.kodex || {}).have, cash: Math.round(S.player.cash), spur: Math.round(S.player.spur || 0), pl: (S.macht.plans || []).length });
        const a = snap(S0); X.save(); for (let i = 0; i < 100 && X.busy(); i++) await new Promise(r => setTimeout(r, 50)); const okL = await X.load(); const S1 = window.__game(); const c = snap(S1); let tick = 'ok'; try { for (let i = 0; i < 3; i++) SIM.tick(S1); } catch (e) { tick = e.message; } return { okL, same: a === c, a, c, tick, ident: S0 === S1 }; });
      if (sv.okL && sv.same && sv.tick === 'ok') stats.saves++; else console.log('     Speichern Seed ' + seed + ' R' + r + ': ' + JSON.stringify(sv).slice(0, 600));
      if (E.length && !errAt) errAt = 'Runde ' + r;
    }
    const fin = await p.evaluate(() => { const S = window.__game(); const B = SIM.baumInfo(S); return { day: S.day, baum: (B.fertig || []).length, alive: SIM.alive(S).length }; }); stats.baumDone += fin.baum;
    ok(!E.length, 'Seed ' + seed + ': ' + ROUNDS * DAYS + '+ Tage ohne Seitenfehler (Tag ' + fin.day + ', ' + fin.alive + ' Gangs, ' + fin.baum + ' Foki fertig)' + (E.length ? ' – ab ' + errAt + ': ' + [...new Set(E)].slice(0, 3).join(' | ') : ''));
    ok(!tabBad.length, 'Seed ' + seed + ': alle 9 Reiter je Runde sauber' + (tabBad.length ? ' – ' + tabBad.slice(0, 6).join(' || ') : ''));
    await p.close();
  }
  console.log('     Aktionen: ' + JSON.stringify(stats));
  const nS = SEEDS.length;
  ok(stats.krise >= nS * Math.ceil(ROUNDS / 2) && stats.kriseOk === stats.krise, 'Krisen per Klick gelöst und Entscheidung geschlossen: ' + stats.kriseOk + ' von ' + stats.krise);
  ok(stats.rat >= nS && stats.ratOk === stats.rat, 'Rat per Klick abgestimmt, Sitzung + Entscheidung geschlossen: ' + stats.ratOk + ' von ' + stats.rat);
  ok(stats.planOk >= 1 && stats.planOk === stats.plan, 'Pläne mit Agent gestartet: ' + stats.planOk + ' von ' + stats.plan);
  ok(stats.baumStart >= nS * 2 && stats.baumDone >= nS, 'Baum: ' + stats.baumStart + ' Foki gestartet, ' + stats.baumDone + ' fertig');
  ok(stats.kauf >= nS && stats.verk >= nS, 'Schwarzmarkt: ' + stats.kauf + '× gekauft, ' + stats.verk + '× verkauft');
  ok(stats.saves === nS * ROUNDS, 'Speichern + Laden: ' + stats.saves + ' von ' + nS * ROUNDS + ' Ständen identisch und spielbar');
  // ---------------- Teil B: Breiten ----------------
  { const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true }); await p.goto(URL + '?seed=4242&pause=1&demo=20', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__mx, { timeout: 300000 }); await W(800);
    const st = await p.evaluate(CHECK => { window.__mx.open('spur'); const g = SIM.alive(window.__game()).find(x => /[a-zäöü]/.test(x.name) && x.name.length >= 4); const d = document.createElement('div'); d.className = 'mxcard'; d.innerHTML = '<p>' + g.name.toUpperCase() + ' 5 % Konzern</p><button style="width:20px;height:20px">x</button><button style="position:relative;top:-24px;width:44px;height:44px">y</button>'; document.querySelector('#ovMacht .ovbody, #ovMacht').appendChild(d); const r = (new Function('return ' + CHECK))()('#ovMacht', true); d.remove(); return r; }, CHECK.toString());
    const bb = bad(st); ok(st.caps.length && st.konzern && st.pct.length && st.small.length && st.ov.length, 'Selbsttest: Prüfung erkennt Großschrift, „Konzern“, %, kleine und überlappende Knöpfe (' + bb.length + ' Befunde)'); await p.close(); }
  for (const [w, h] of VPS) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: SHOTS ? 2 : 1 }); const E = []; p.on('pageerror', e => E.push(e.message.slice(0, 160)));
    await p.goto(URL + '?seed=4242&pause=1&demo=80', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__mx, { timeout: 300000 }); await W(1500);
    await p.evaluate(() => { const S = window.__game(); S.player.cash = 4000000; for (let i = 0; i < 2; i++) SIM.tick(S); S.player.spur = 100; if (S.macht.spur) S.macht.spur.cdKrise = 0; S.macht.rat.next = S.day; S.macht.rat.cur = null; for (let i = 0; i < 5 && !(SIM.kriseInfo(S) && SIM.ratInfo(S).cur); i++) { S.player.spur = 100; SIM.tick(S); }
      const B = SIM.baumInfo(S); if (!B.aktiv) { const n = B.aeste[1].nodes.find(x => !x.done && !x.locked); if (n) SIM.baumStart(S, n.id); } for (let i = 0; i < 3; i++) SIM.tick(S); const M = SIM.marktInfo(S); if (!(S.macht.markt.cd > S.day)) SIM.marktKauf(S, Object.keys(M.idx)[0], 3); window.__ui.quiet && window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); window.__ui.renderAll(); });
    await W(300); const probs = [];
    const m = await p.evaluate(CHECK, '#app', false); const mb = bad(m); if (mb.length) probs.push('Karte: ' + mb.join('; '));
    if (SHOTS && (w === 360 || w === 740)) await p.screenshot({ path: path.join(OUT, 'b_' + w + 'x' + h + '_karte.png') });
    for (const t of TABS) { await p.evaluate(t => window.__mx.open(t), t); await W(80); const c = await p.evaluate(CHECK, '#ovMacht', true); const bb = bad(c); if (bb.length) probs.push(t + ': ' + bb.join('; '));
      if (SHOTS && (w === 360 || w === 740 || w === 915)) await p.screenshot({ path: path.join(OUT, 'b_' + w + 'x' + h + '_' + t + '.png') }); }
    await p.evaluate(() => { document.querySelector('#ovMacht').classList.add('hidden'); window.__ui.openPate('mx'); }); await W(120); { const c = await p.evaluate(CHECK, '#ovPate', true); const bb = bad(c); if (bb.length) probs.push('Büro/Macht: ' + bb.join('; ')); }
    ok(!probs.length && !E.length, w + '×' + h + ': Karte, 9 Reiter, Büro sauber' + (probs.length ? ' – ' + probs.join(' || ') : '') + (E.length ? ' · Seitenfehler: ' + [...new Set(E)].slice(0, 2).join(' | ') : ''));
    await p.close();
  }
  await b.close(); console.log(fail ? 'P23PLAY: ' + fail + ' FEHLER' : 'P23PLAY: alles ok'); console.log('FEHLER ' + fail); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FEHL Absturz: ' + e.message); console.log('FEHLER 1'); process.exit(1); });
