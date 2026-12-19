// t51u: Bounding-Box-Check für das Overlay „EVENTS & TROPHÄEN“ – alle Tabs, mehrere Bildschirmgrößen, Leer- und Spätzustand.
// NODE_PATH=/tmp/pt/node_modules node tools/evlayout.js [webdir] [shotprefix]
const puppeteer = require('puppeteer-core');
const DIR = process.argv[2] || '/workspace/neon-syndikat/web', PFX = process.argv[3] || '/tmp/p/sh/evl_';
const VPS = [[915, 412, 'quer'], [740, 360, 'klein'], [412, 915, 'hoch'], [360, 740, 'hochklein'], [1280, 720, 'tablet']];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('FEHL ' + m); } };
  for (const demo of [1, 220]) for (const [w, h, nm] of VPS) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    p.on('pageerror', e => { fail++; console.log('PAGEERR ' + e.message); });
    await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=' + demo); await new Promise(r => setTimeout(r, 3000));
    const tabs = await p.evaluate(() => [...new Set([...(() => { window.__ui.openEvt(); return document.querySelectorAll('#ovEvt [data-act="evtab"]'); })()].map(x => x.dataset.et))]);
    for (const t of tabs) {
      const r = await p.evaluate(t => { const U = window.__ui; U.ui.evTab = t; U.openEvt(); const ov = document.querySelector('#ovEvt');
        const R = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
        const X = (a, c) => Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t));
        const top = ov.querySelector('.ovtop'); const panels = [...ov.querySelectorAll('.evwrap>.panel')]; const cards = [...ov.querySelectorAll('.evc,.evsg,.evempty,.evchron')];
        const bad = []; const vw = innerWidth, vh = innerHeight;
        // Kopfzeile vs. Inhalts-Panels, Panels untereinander
        panels.forEach((pa, i) => { if (X(R(top), R(pa)) > 1) bad.push('Kopf überlappt Panel ' + i); panels.forEach((pb, j) => { if (j > i && X(R(pa), R(pb)) > 1) bad.push('Panel ' + i + '×' + j); }); const q = R(pa); if (q.l < -1 || q.r > vw + 1 || q.b > vh + 1 || q.h < 60) bad.push('Panel ' + i + ' außerhalb/zu klein ' + JSON.stringify(q)); });
        // Karten: nicht übereinander, nicht unter fremdem Panel (Treffer-Test am Kartenmittelpunkt des sichtbaren Teils)
        for (let i = 0; i < cards.length; i++) { const a = R(cards[i]); for (let j = i + 1; j < cards.length; j++) if (!cards[i].contains(cards[j]) && !cards[j].contains(cards[i]) && X(a, R(cards[j])) > 1) bad.push('Karte ' + i + '×' + j);
          if (a.r > vw + 1 || a.l < -1) bad.push('Karte ' + i + ' ragt seitlich raus');
          const host = cards[i].closest('.panel'); const hp = host && R(host); if (hp) { const y = Math.max(a.t, hp.t) + 6, x = a.l + Math.min(30, a.w / 2); if (y < Math.min(a.b, hp.b) && y < vh) { const el = document.elementFromPoint(x, y); if (el && !cards[i].contains(el) && el !== cards[i] && !(host.contains(el))) bad.push('Karte ' + i + ' verdeckt von ' + (el.className || el.tagName)); } } }
        // Inhalt jeder Karte bleibt in der Karte (kein Text ragt heraus)
        cards.forEach((c, i) => { const a = R(c); for (const e of c.querySelectorAll('*')) { if (!e.offsetWidth || e.closest('svg') || e.closest('.tart') && !e.classList.contains('tart')) continue; const q = R(e); if (q.l < a.l - 1 || q.r > a.r + 1 || q.b > a.b + 1 || q.t < a.t - 1) { bad.push('Karte ' + i + ': ' + (e.className || e.tagName) + ' ragt heraus'); break; } } });
        // Trophäen-Chips nicht übereinander
        const ch = [...ov.querySelectorAll('.tchip')]; for (let i = 0; i < ch.length; i++) for (let j = i + 1; j < ch.length; j++) if (X(R(ch[i]), R(ch[j])) > 1) { bad.push('Chip ' + i + '×' + j); i = ch.length; break; }
        // Kopf-Elemente untereinander (Titel, Tabs, Chip, X)
        const hk = [...top.children].filter(e => e.offsetWidth); for (let i = 0; i < hk.length; i++) for (let j = i + 1; j < hk.length; j++) if (X(R(hk[i]), R(hk[j])) > 1) bad.push('Kopf ' + hk[i].className + '×' + hk[j].className);
        hk.forEach(e => { const q = R(e); if (q.r > vw + 1) bad.push('Kopf ' + e.className + ' ragt raus'); });
        // erster Karten-Titel muss sichtbar und unverdeckt sein
        const t0 = ov.querySelector('.evc .evh2 b, .evsgh, .evempty span, .evchron .rrow2'); if (t0) { const q = R(t0); const el = document.elementFromPoint(q.l + Math.min(10, q.w / 2), q.t + q.h / 2); if (!el || !(t0.contains(el) || el.contains(t0) || el.closest('.evc,.evsg,.evempty,.evchron') === t0.closest('.evc,.evsg,.evempty,.evchron'))) bad.push('erster Titel verdeckt von ' + (el ? el.className || el.tagName : '–')); }
        return { bad, nc: cards.length, empty: ov.querySelectorAll('.evempty').length }; }, t);
      ok(!r.bad.length, nm + ' ' + w + '×' + h + ' demo=' + demo + ' Tab ' + t + ': ' + (r.bad.slice(0, 4).join(' | ') || 'ok'));
      if (r.bad.length === 0 && 0) {}
      if (['serie', 'troph', 'chron'].includes(t) && (nm === 'quer' || nm === 'hoch')) await p.screenshot({ path: PFX + nm + '_d' + demo + '_' + t + '.png' });
    }
    await p.close();
  }
  console.log((fail ? 'FEHLER ' + fail : 'OK') + ' · ' + n + ' Layout-Prüfungen'); await b.close(); process.exit(fail ? 1 : 0);
})();
