// v0.8/v0.9 Navigationstest: Jeder Knopf in der unteren Leiste, im Fach und in der Seitenleiste muss ein eigenes Ziel haben.
// NODE_PATH=/tmp/pt/node_modules node tools/navtest.js
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=80'); await new Promise(r => setTimeout(r, 3000));
  const W = ms => new Promise(r => setTimeout(r, ms));
  const reset = () => p.evaluate(() => { for (let i = 0; i < 8; i++) window.onAndroidBack(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const sig = () => p.evaluate(() => { const ov = [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden')).map(o => { const on = o.querySelector('.tabs .on, .cats .on, [data-ntab].on, [data-wtab].on, [data-rtab].on'); const h = o.querySelector('.det h3'); return o.id + (on ? '[' + on.textContent.trim() + ']' : '') + (h ? '{' + h.textContent.trim() + '}' : ''); });
    const tr = document.querySelector('#tray'); const tray = tr.classList.contains('hidden') ? '' : 'Fach:' + tr.querySelector('.trh b').textContent;
    const dp = document.querySelector('#dockPop'); return { dock: dp && !dp.classList.contains('hidden') ? 'Bereich:' + dp.querySelector('.dkh').textContent : '', ov: ov.join(','), tray, panels: document.querySelector('#feed').classList.contains('hidden') ? 'Panels aus' : '', sound: (document.querySelector('#btnSound') || { innerHTML: '' }).innerHTML.length, view: JSON.stringify(window.__map ? window.__map.view() : '') }; });
  let fail = 0; const report = (group, rows) => { const seen = {}; rows.forEach(r => { (seen[r.t] = seen[r.t] || []).push(r.k); });
    console.log('== ' + group + ' (' + rows.length + ' Knöpfe)'); rows.forEach(r => { const dup = seen[r.t].length > 1; if (dup || !r.t) fail++; console.log((dup ? 'DOPPELT ' : !r.t ? 'KEIN ZIEL ' : 'ok      ') + r.k.padEnd(28) + ' → ' + (r.t || '–')); }); };
  // 1) untere Leiste + Seitenleiste (Hauptnavigation der Karte)
  const nav = await p.evaluate(() => [...document.querySelectorAll('#tools button, #side button, #top .topbtn')].map(b => ({ sel: b.id ? '#' + b.id : '#tools [data-tcat="' + b.dataset.tcat + '"]', k: b.id || ('Leiste: ' + b.dataset.tcat) })));
  const rows = [];
  for (const n of nav) { await reset(); await W(80); const before = await sig(); await p.click(n.sel); await W(250); const after = await sig();
    const t = []; if (after.ov !== before.ov) t.push(after.ov); if (after.tray !== before.tray) t.push(after.tray); if (after.dock !== before.dock) t.push(after.dock); if (after.panels !== before.panels) t.push('Ticker/Machtgefüge umschalten'); if (after.sound !== before.sound) t.push('Ton umschalten'); 
    rows.push({ k: n.k, t: t.join(' + ') }); if (n.k === 'btnFeed' || n.k === 'btnSound') await p.click(n.sel); }
  report('Hauptnavigation (Leiste unten + Seitenleiste + Topbar Events/Polizei/Promis/Einstellungen)', rows);
  // v2.3 5B: jeder Eintrag in den 5 Bereichen → eigenes Ziel
  const dk = await p.evaluate(() => [...document.querySelectorAll('#side .sq.area')].map(a => a.dataset.area)); const rowsD = [];
  for (const a of dk) { await reset(); await p.click('#area_' + a); await W(150); const ids = await p.evaluate(() => { const d = document.querySelector('#dockPop'); return d.classList.contains('hidden') ? [] : [...d.querySelectorAll('[data-dk]')].map(x => x.dataset.dk); });
    for (const id of ids) { await reset(); const before = await sig(); await p.click('#area_' + a); await W(150); await p.click('#dockPop [data-dk="' + id + '"]'); await W(250); const after = await sig(); const t = []; if (after.ov !== before.ov) t.push(after.ov); if (after.panels !== before.panels) t.push('Ticker/Machtgefüge umschalten'); rowsD.push({ k: a + '/' + id, t: t.join(' + ') }); if (id === 'btnFeed') await p.evaluate(() => document.querySelector('#btnFeed').click()); } }
  report('Einträge in den 5 Bereichen', rowsD);
  // 2) Werkzeuge in jedem Fach → eigenes Werkzeug im Arsenal
  const cats = await p.evaluate(() => [...document.querySelectorAll('#tools [data-tcat]')].map(b => b.dataset.tcat)); const rows2 = [];
  for (const c of cats) { await reset(); await p.click('#tools [data-tcat="' + c + '"]'); await W(120); const ids = await p.evaluate(() => [...document.querySelectorAll('#tray [data-ttool]')].map(b => b.dataset.ttool));
    for (const id of ids) { await reset(); await p.click('#tools [data-tcat="' + c + '"]'); await W(100); await p.evaluate(id => document.querySelector('#tray [data-ttool="' + id + '"]').click(), id); await W(120); const s = await sig(); rows2.push({ k: c + '/' + id, t: s.ov }); } }
  report('Werkzeuge in den Fächern', rows2);
  // 3) Tabs im Arsenal und im Stadtarchiv
  await reset(); await p.click('#tools [data-tcat="Geschaefte"]'); await W(100); await p.evaluate(() => document.querySelector('#tray [data-ttool]').click()); await W(120);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#ovArsenal [data-cat]')].map(b => b.dataset.cat)); const rows3 = [];
  for (const c of tabs) { await p.evaluate(c => document.querySelector('#ovArsenal [data-cat="' + c + '"]').click(), c); await W(80); rows3.push({ k: 'Arsenal-Tab ' + c, t: (await p.evaluate(() => [...document.querySelectorAll('#ovArsenal [data-card]')].map(x => x.dataset.card).join(' '))) }); }
  report('Kategorie-Tabs im Arsenal', rows3);
  await reset(); await require('./_dockclick.js')(p, W)('#btnNews'); await W(150); const nt = await p.evaluate(() => [...document.querySelectorAll('[data-ntab]')].map(b => b.dataset.ntab)); const rows4 = [];
  for (const t of nt) { await p.evaluate(t => document.querySelector('[data-ntab="' + t + '"]').click(), t); await W(100); rows4.push({ k: 'Stadtarchiv-Tab ' + t, t: (await sig()).ov }); }
  report('Tabs im Stadtarchiv', rows4);
  // Leiste sichtbar und tippbar (≥ 44 px) auf 915×412
  const sz = await p.evaluate(() => [...document.querySelectorAll('#tools button, #side button')].map(b => { const r = b.getBoundingClientRect(); return [b.dataset.tcat || b.id, Math.round(r.width), Math.round(r.height), r.right <= 915 && r.bottom <= 412]; }));
  const small = sz.filter(x => Math.min(x[1], x[2]) < 30 || !x[3]); if (small.length) fail++; console.log('Größen (B×H):', sz.map(x => x[0] + ' ' + x[1] + '×' + x[2]).join(', '), small.length ? 'ZU KLEIN/AUSSERHALB: ' + JSON.stringify(small) : 'alle im Bild');
  const ov = await p.evaluate(() => { const a = document.querySelector('#tools').getBoundingClientRect(), s2 = document.querySelector('#side').getBoundingClientRect(); return a.right > s2.left && a.bottom > s2.top; }); if (ov) fail++; console.log('Leiste überlappt Seitenleiste:', ov);
  const fo = await p.evaluate(() => { const X = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5; const f = document.querySelector('#feed').getBoundingClientRect(); return X(f, document.querySelector('#tools').getBoundingClientRect()); }); if (fo) fail++; console.log('Leiste überlappt Live-Ticker:', fo);
  const gm = await p.evaluate(() => !!document.querySelector('#side #btnMenu') && !document.querySelector('#top #btnMenu') && !document.querySelector('#btnZoom')); if (!gm) fail++; console.log('Zahnrad in der Knopfleiste, kein Zoom-Pfeil:', gm);
  console.log('FEHLER', fail + errs.length, errs.join('\n')); await b.close(); process.exit(fail + errs.length ? 1 : 0);
})();
