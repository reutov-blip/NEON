const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const url = 'file:///workspace/neon-syndikat/web/index.html';
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload();
  await new Promise(r => setTimeout(r, 500));
  const click = require('./_dockclick.js')(p, ms => new Promise(r => setTimeout(r, ms))); /* v2.3 5B: alte Knöpfe über die 5-Bereiche-Leiste (wartet auf sichtbares Element) */ /* v2.2.1: unter Last auf das Element warten */
  await p.screenshot({ path: '/tmp/pt/u-start.png' });
  await click('[data-act="sandbox"]'); await click('[data-act="start"]');
  await p.evaluate(() => { const S = window.__game(); for (let i = 0; i < 160; i++) SIM.tick(S); }); // Vorspulen (headless)
  await click('#speed [data-s="4"]');
  const hud = () => p.evaluate(() => ({ day: document.querySelector('#hDay').textContent, time: document.querySelector('#hTime').textContent, level: 'Stufe ' + window.SIM.level(__game()), feed: document.querySelectorAll('#feedList > *').length, ev: !document.querySelector('#ovEvent').classList.contains('hidden'), dec: !document.querySelector('#ovDec').classList.contains('hidden') }));
  let decN = 0; const autoDec = async () => { const d = await p.evaluate(() => { const o = document.querySelector('#ovDec'); if (o.classList.contains('hidden')) return 0; const b = o.querySelectorAll('[data-decide]'); b[b.length - 1].click(); return 1; }); decN += d; };
  for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 500)); const h = await hud(); if (h.ev) { await click('[data-act="evok"]'); } if (h.dec) await autoDec(); }
  console.log('Entscheidungen per Modal beantwortet:', decN);
  // Ticker gestaffelt: sichtbare Meldungen des aktuellen Tages im Verlauf des Tages
  await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  await click('#speed [data-s="1"]'); const stag = [];
  for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 1000)); await autoDec(); await p.evaluate(() => { if (!document.querySelector('#ovEvent').classList.contains('hidden')) document.querySelector('[data-act="evok"]').click(); });
    stag.push(await p.evaluate(() => { const S = window.__game(); const t = document.querySelector('#hTime').textContent; const all = S.events.filter(e => e.day === S.day).length; const vis = [...document.querySelectorAll('#feedList .t')].filter(x => x.textContent.startsWith('TAG ' + S.day + ' ')).length; return t + ' ' + vis + '/' + all; })); }
  console.log('Ticker über den Tag (Uhrzeit sichtbar/gesamt):', stag.join(' | '));
  console.log('after run', await hud());
  // Pause and every tool through the arsenal
  await click('#speed [data-s="0"]');
  const tools = await p.evaluate(() => SIM_TOOLS_IDS = null);
  const ids = await p.evaluate(() => SIM.TOOLS.filter(t => !t.hide).map(t => t.id)); console.log('Werkzeuge:', ids.length);
  const closeEv = () => p.evaluate(() => { for (let i = 0; i < 800 && !document.querySelector('#ovEvent').classList.contains('hidden'); i++) document.querySelector('[data-act="evok"]').click(); });
  for (const id of ids) {
    await closeEv(); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
    await p.evaluate(id => { const t = SIM.TOOLS.find(x => x.id === id); /* 2.6: Menü-Gruppen nach WERKZEUGE.md (tGrp) statt SIM-Kategorie */ const g = window.__mega && window.__mega.tGrp ? window.__mega.tGrp(t) : t.cat; const btn = document.querySelector('#tools [data-tcat="' + g + '"]'); if (!btn) throw new Error('Werkzeug-Gruppe fehlt im Menü: ' + g + ' (' + id + ')'); btn.click(); const b = document.querySelector('#tray [data-ttool="' + id + '"]'); if (b) b.click(); }, id); await new Promise(r => setTimeout(r, 120));
    const ok = await p.evaluate(id => { const c = document.querySelector('[data-card="' + id + '"]'); if (c) { c.click(); return 'card'; } return 'nocard'; }, id);
    if (ok === 'nocard') { // switch category
      await p.evaluate(id => { const cats = [...document.querySelectorAll('#ovArsenal [data-cat]')].map(b => b.dataset.cat); for (const k of cats) { document.querySelector('#ovArsenal [data-cat="' + k + '"]').click(); const c = document.querySelector('[data-card="' + id + '"]'); if (c) { c.click(); return; } } }, id);
    }
    // fill each gang chip field with first unselected option
    for (let k = 0; k < 4; k++) await p.evaluate(() => { document.querySelectorAll('#ovArsenal .fld').forEach(f => { const ch = f.querySelector('.chips'); if (ch && !ch.querySelector('.on')) { const b = ch.querySelector('button'); b && b.click(); } }); });
    const sel = await p.evaluate(() => (document.querySelector('#ovArsenal .det h3') || {}).textContent || '?');
    const st = await p.evaluate(() => { const b = document.querySelector('[data-act="exec"]'); if (!b) return { dis: true, reason: 'KEIN ARSENAL' }; const r = document.querySelector('#ovArsenal .reason'); return { dis: b.disabled, reason: r ? r.textContent : '' }; });
    await p.evaluate(() => { document.querySelector('#toast').textContent = ''; });
    if (!st.dis) { await p.evaluate(() => document.querySelector('[data-act="exec"]').click()); await new Promise(r => setTimeout(r, 150)); }
    const after = await p.evaluate(() => ({ x: 0, pick: !document.querySelector('#pickHint').classList.contains('hidden'), toast: document.querySelector('#toast').textContent, ars: !document.querySelector('#ovArsenal').classList.contains('hidden') }));
    if (after.pick) { await p.mouse.click(450, 200); await new Promise(r => setTimeout(r, 150)); after.toast = await p.evaluate(() => document.querySelector('#toast').textContent); }
    console.log(id.padEnd(13), '[' + sel.trim() + ']', st.dis ? 'GESPERRT: ' + st.reason : 'ok', '|', after.toast.slice(0, 90));
    // close any overlays
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  }
  // map tap twice -> gang detail
  await p.mouse.click(450, 200); await new Promise(r => setTimeout(r, 200)); await p.mouse.click(450, 200); await new Promise(r => setTimeout(r, 200));
  console.log('gang overlay open:', await p.evaluate(() => !document.querySelector('#ovGang').classList.contains('hidden')));
  await p.evaluate(() => window.onAndroidBack());
  await click('#btnNet'); console.log('net open:', await p.evaluate(() => !document.querySelector('#ovNet').classList.contains('hidden')));
  await p.evaluate(() => window.onAndroidBack());

  // ===== v0.2: neue Screens =====
  await click('#speed [data-s="0"]');
  const W = ms => new Promise(r => setTimeout(r, ms));
  const vis = s => p.evaluate(s => !document.querySelector(s).classList.contains('hidden'), s);
  const clickAll = async (sel, max) => { const n = await p.evaluate(s => document.querySelectorAll(s).length, sel); for (let i = 0; i < Math.min(n, max || 99); i++) { await p.evaluate((s, i) => { const b = document.querySelectorAll(s)[i]; b && b.click(); }, sel, i); await W(80); } return n; };
  await click('#btnRank'); console.log('rank open:', await vis('#ovRank'));
  console.log('sorts', await clickAll('[data-rsort]'), 'status', await clickAll('[data-rst]'), 'gangs', await clickAll('[data-rgang]'));
  await p.evaluate(() => { document.querySelector('[data-rst="lebend"]').click(); }); await W(80); await p.evaluate(() => { document.querySelector('[data-rgang="-"]').click(); }); await W(80);
  const more = await p.evaluate(() => { const b = document.querySelector('[data-rmore]'); if (b) b.click(); return !!b; }); console.log('mehr-button', more, 'rows', await p.evaluate(() => document.querySelectorAll('.rrow').length));
  await p.evaluate(() => document.querySelector('[data-rtab="gangs"]').click()); await W(100); console.log('gang rows', await p.evaluate(() => document.querySelectorAll('.rrow.g').length));
  await p.evaluate(() => document.querySelector('[data-rtab="chars"]').click()); await W(100);
  await p.evaluate(() => document.querySelector('.rrow[data-char]').click()); await W(150); console.log('char open:', await vis('#ovChar'));
  await p.evaluate(() => { const b = document.querySelector('#ovChar [data-gang]'); b && b.click(); }); await W(150); console.log('gang from char:', await vis('#ovGang'));
  await p.evaluate(() => document.querySelector('[data-gtab="imp"]').click()); await W(150);
  console.log('imp members', await p.evaluate(() => document.querySelectorAll('#ovGang .mrow').length));
  await p.evaluate(() => { const b = document.querySelector('#ovGang .mrow'); b && b.click(); }); await W(150); console.log('char from gang:', await vis('#ovChar'));
  await p.evaluate(() => { const b = document.querySelector('[data-act="bounty"]'); b && b.click(); }); await W(150); console.log('bounty -> arsenal:', await vis('#ovArsenal'));
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  await click('#btnNews'); console.log('news open:', await vis('#ovNews'), 'cards', await p.evaluate(() => { __ui.openNews('zeit'); return document.querySelectorAll('.ctn').length; }));
  for (const t of ['rek', 'troph', 'krieg', 'zeit']) { await p.evaluate(t => document.querySelector('[data-ntab="' + t + '"]').click(), t); await W(120); }
  const pap = await p.evaluate(() => { const b = document.querySelector('[data-paper]'); if (b) b.click(); return !!b; }); await W(300); console.log('paper:', pap, await vis('#ovEvent'));
  for (const a of ['[data-act="evmap"]']) { await p.evaluate(a => { const b = document.querySelector(a); b && b.click(); }, a); await W(200); }
  console.log('after evmap tip visible:', await vis('#tip'));
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  // Geschäft anklicken -> Karte
  await p.evaluate(() => { document.querySelector('#gangList [data-gang]').click(); }); await W(150); await p.evaluate(() => document.querySelector('[data-gtab="imp"]').click()); await W(120);
  const cellc = await p.evaluate(() => { const b = document.querySelector('#ovGang [data-cell]'); if (b) b.click(); return !!b; }); await W(600); console.log('biz cell click:', cellc, 'overlay closed:', !(await vis('#ovGang')));
  await click('#btnMenu'); await clickAll('[data-act="togglemusic"]'); await clickAll('[data-act="togglemusic"]'); await clickAll('[data-act="togglesfx"]'); await clickAll('[data-act="togglesfx"]'); await p.evaluate(() => window.onAndroidBack());
  // ===== v0.3: Kriege, Verhandlungen, Stadt, Ticker, Minikarte =====
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  await click('#btnWar'); console.log('kriegsarchiv open:', await vis('#ovWar'), 'kriege', await p.evaluate(() => document.querySelectorAll('.wcard').length), 'stats', await p.evaluate(() => (S => JSON.stringify({ w: S.stats.wars, t: S.stats.talks, ok: S.stats.talksOk, lv: S.stats.warLvl }))(window.__game())));
  const nw = await clickAll('#ovWar .wcard', 12); console.log('wcards geklickt', nw, 'detail', await p.evaluate(() => !!document.querySelector('.wd .whead')), 'verlusttabelle', await p.evaluate(() => document.querySelectorAll('table.loss tr').length));
  const mow = await p.evaluate(() => { const b = document.querySelector('#ovWar .mow[data-char]'); if (b) b.click(); return !!b; }); await W(150); console.log('MoW -> profil:', mow, await vis('#ovChar'));
  await p.evaluate(() => window.onAndroidBack()); await click('#btnWar');
  await p.evaluate(() => document.querySelector('[data-wtab="talks"]').click()); await W(120); console.log('talks tab', await p.evaluate(() => document.querySelectorAll('.tcard').length), 'tcards');
  await p.evaluate(() => document.querySelector('[data-wtab="kriege"]').click()); await W(120);
  const wb = await p.evaluate(() => { const b = document.querySelector('[data-act="wmed"]'); if (b) b.click(); return !!b; }); await W(150); console.log('vermitteln-button:', wb, wb ? await vis('#ovArsenal') : '-');
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  await click('#btnWar'); for (const t of ['dip', 'justiz']) { await p.evaluate(t => document.querySelector('[data-wtab="' + t + '"]').click(), t); await W(150); }
  console.log('justiz akten', await p.evaluate(() => document.querySelectorAll('.case').length)); await p.evaluate(() => document.querySelector('[data-wtab="dip"]').click()); await W(120); console.log('diplomatie bündnisse', await p.evaluate(() => document.querySelectorAll('.alrow').length), 'matrix', await p.evaluate(() => document.querySelectorAll('.almat .c').length));
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  await click('#btnRank'); await p.evaluate(() => document.querySelector('[data-act="hof"]').click()); await W(200); console.log('ruhmeshalle', await vis('#ovHof'), 'einträge', await p.evaluate(() => document.querySelectorAll('.hofrow').length));
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.onAndroidBack(); document.querySelector('#ovMenu').classList.add('hidden'); });
  // Exakter Treffer: Zellmitte jedes 37. Blocks antippen -> gleicher Block gewählt?
  const hit = await p.evaluate(() => { const M = window.__map, v = M.view(); const G = M.geo(); let n = 0, ok = 0, rn = 0, rok = 0;
    for (const P of G.cells) { const r = M.toCell(P.cx * v.z + v.x, P.cy * v.z + v.y); n++; if (r === P.c) ok++;
      for (let k = 0; k < 4; k++) { const a = P.full[k % P.full.length], b = P.full[(k + 1) % P.full.length]; const t = 0.3 + 0.4 * Math.random(), w = 0.15 + 0.6 * Math.random(); const x = P.px + ((a[0] + (b[0] - a[0]) * t) - P.px) * w, y = P.py + ((a[1] + (b[1] - a[1]) * t) - P.py) * w; rn++; if (M.toCell(x * v.z + v.x, y * v.z + v.y) === P.c) rok++; } }
    return { n, ok, rate: Math.round(ok / n * 1000) / 10, zufall: rn, zufallOk: rok, rate2: Math.round(rok / rn * 1000) / 10 }; }); console.log('Treffertest 2D (Blockmitte + Zufallspunkte im Block):', JSON.stringify(hit));
  await click('#btnNews'); await p.evaluate(() => document.querySelector('[data-ntab="lage"]').click()); await W(120); console.log('stadt tab', await vis('#ovNews'), 'viertel', await p.evaluate(() => document.querySelectorAll('.qc').length));
  await p.evaluate(() => document.querySelectorAll('.qc')[8].click()); await W(200); await p.evaluate(() => document.querySelector('#ovNews .cdet [data-quarter]').click()); await W(500); console.log('viertel-klick schließt overlay', !(await vis('#ovNews')));
  for (const f of ['krieg', 'story', 'alle', 'live']) { await p.evaluate(f => document.querySelector('[data-ff="' + f + '"]').click(), f); await W(80); console.log('ticker', f, await p.evaluate(() => document.querySelectorAll('#feedList .ev').length)); }
  await p.mouse.click(260 + 30, 412 - 84 - 30); await W(200); console.log('minikarte tap ok');
  await p.mouse.move(500, 200); await p.mouse.wheel({ deltaY: -400 }); await W(100); await p.mouse.wheel({ deltaY: 2000 }); await W(100);
  // Bildzeit messen
  const ft = await p.evaluate(() => new Promise(r => { const ts = []; let last = performance.now(); let n = 0; const f = () => { const t = performance.now(); ts.push(t - last); last = t; if (++n < 120) requestAnimationFrame(f); else { ts.sort((a, b) => a - b); r({ med: ts[60], p90: ts[108] }); } }; requestAnimationFrame(f); }));
  console.log('Frame-Abstand ms (median/p90):', ft.med.toFixed(1), ft.p90.toFixed(1));
  await closeEv(); await p.evaluate(() => { document.querySelector('#btnMenu').click(); document.querySelector('[data-act="togglepop"]').click(); window.onAndroidBack(); });
  // Tempo-Messung
  const day = () => p.evaluate(() => window.__game().day);
  await p.evaluate(() => setInterval(() => { const b = document.querySelector('#ovDec:not(.hidden) [data-decide]'); if (b) b.click(); }, 100));
  const acc0 = () => p.evaluate(() => window.__tempo ? window.__tempo() : null);
  const meas = async (s, ms) => { await click('#speed [data-s="' + s + '"]'); const a = await p.evaluate(() => ({ d: window.__game().day, f: window.__tempo().f })); await W(ms); const b2 = await p.evaluate(() => ({ d: window.__game().day, f: window.__tempo().f })); const days = (b2.d - a.d) + (b2.f - a.f); return (ms / 1000 / days).toFixed(2); };
  const t16 = await meas(16, 7600), t8 = await meas(8, 7600), t4 = await meas(4, 7600), t2 = await meas(2, 7600), t1 = await meas(1, 7600);
  console.log('Tempo gemessen (Sekunden pro Spieltag): 1×', t1, '| 2×', t2, '| 4×', t4, '| 8×', t8, '| 16×', t16, '(Soll 60/30/15/7,5/3,75)');
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / 3); }; requestAnimationFrame(f); })); console.log('fps (headless, swiftshader):', fps.toFixed(1));
  await click('#speed [data-s="0"]');
  await closeEv(); await p.evaluate(() => { document.querySelector('#btnMenu').click(); document.querySelector('[data-act="togglepop"]').click(); document.querySelector('[data-act="save"]').click(); });
  await new Promise(r => setTimeout(r, 1500)); console.log('save bytes', await p.evaluate(() => (localStorage.getItem('neon-syndikat-save-v6') || '').length), 'Format', await p.evaluate(() => (localStorage.getItem('neon-syndikat-save-v6') || '').slice(0, 3)));
  await p.reload(); await new Promise(r => setTimeout(r, 400));
  await click('[data-act="continue"]'); await click('#speed [data-s="4"]'); await new Promise(r => setTimeout(r, 3000));
  console.log('after continue', await hud());
  // alter v0.2-Spielstand -> Hinweis
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('neon-syndikat-save-v3', '{"cells":[],"gangs":[]}'); }); await p.reload(); await W(400);
  console.log('v0.3-Hinweis:', await p.evaluate(() => (document.querySelector('.notice') || {}).textContent || 'keiner'), '| alter Stand entfernt:', await p.evaluate(() => !localStorage.getItem('neon-syndikat-save-v3')));
  console.log('ERRORS', errs.length ? errs : 'keine');
  await b.close();
})();
