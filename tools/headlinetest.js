/* v1.0.1 headlinetest: Schlagzeilen-Typen, Varianten, Unterzeilen, Bilder, Rotation über 3×300 Tage */
const fs = require('fs'), path = require('path');
const SIM = require('../web/sim.js'), H = require('../web/heads.js');
const IMGD = path.join(__dirname, '../web/img/news'); let fail = 0; const F = m => { fail++; console.log('FEHL', m); };
const kats = Object.keys(H.SUB);
kats.forEach(k => { if (H.SUB[k].length < 5) F('Teaser < 5: ' + k); const L = H.IMG[k] || []; if (L.length < 3) F('Bilder < 3: ' + k);
  L.forEach(n => { const f = path.join(IMGD, n + '.webp'); if (!fs.existsSync(f)) F('Bild fehlt ' + n); else if (fs.statSync(f).size > 40000) F('Bild zu groß ' + n); }); });
const files = fs.readdirSync(IMGD).filter(f => f.endsWith('.webp')); const used = new Set([].concat(...Object.values(H.IMG)));
files.forEach(f => { if (!used.has(f.replace('.webp', ''))) F('Bild ungenutzt ' + f); });
Object.keys(H.H2).forEach(t => { const n = H.H2[t].length + ((require('../web/texts.js').HEADS || {})[t] || []).length; if (n < 4) F('zu wenige Schlagzeilen ' + t + ' ' + n); });
const bad = /undefined|\bnull\b|NaN|\[object/; /* v2.3: Wortgrenze – Ortsname „Datenturm Nullnull“ ist kein Fehler */
const T = {}, K = {}, imgUse = new Set(); let N = 0, repSub = 0, repImg = 0, repHead = 0;
for (const seed of [1, 2, 3]) { const S = SIM.newGame(seed); const seen = new Set(); const lastK = {};
  for (let d = 0; d < 300; d++) { SIM.tick(S); (S.news || []).forEach(n => { if (seen.has(n.id)) return; seen.add(n.id); N++;
    if (!n.head || bad.test(n.head)) F('Kopf leer/undefined: ' + n.title + ' → ' + n.head);
    if (!n.sub || bad.test(n.sub)) F('Teaser leer/undefined: ' + n.title + ' → ' + n.sub);
    if (!n.img || !fs.existsSync(path.join(IMGD, n.img + '.webp'))) F('Bild fehlt: ' + n.title + ' → ' + n.img);
    if (n.kat === 'allgemein') F('ohne Typ: ' + n.title + ' (' + n.type + ')');
    imgUse.add(n.img); const t = n.title || '?'; (T[t] = T[t] || { n: 0, h: new Set(), s: new Set(), i: new Set() }); T[t].n++; T[t].h.add(n.head); T[t].s.add(n.sub); T[t].i.add(n.img);
    (K[n.kat] = K[n.kat] || { n: 0, s: new Set(), i: new Set() }); K[n.kat].n++; K[n.kat].s.add(n.sub); K[n.kat].i.add(n.img);
    const L = lastK[n.kat]; if (L) { if (L.sub === n.sub) repSub++; if (L.img === n.img) repImg++; if (L.head === n.head && n.day - L.day < 10) repHead++; } lastK[n.kat] = { sub: n.sub, img: n.img, head: n.head, day: n.day }; }); } }
console.log('Meldungen (3×300 Tage):', N, '· Typen:', Object.keys(K).length, '· Bilder genutzt:', imgUse.size, '/', files.length);
Object.entries(K).sort((a, b) => b[1].n - a[1].n).forEach(([k, v]) => console.log('  ' + k.padEnd(10), String(v.n).padStart(4), 'Teaser', v.s.size, 'Bilder', v.i.size));
Object.entries(T).sort((a, b) => b[1].n - a[1].n).forEach(([t, v]) => { console.log('  ' + t.padEnd(26), String(v.n).padStart(4), 'Köpfe', v.h.size, 'Teaser', v.s.size, 'Bilder', v.i.size);
  if (v.n >= 5 && v.h.size < Math.min(4, v.n)) F('zu wenig Kopf-Vielfalt ' + t); });
console.log('direkte Wiederholung (gleicher Typ hintereinander): Teaser', repSub, 'Bild', repImg, 'Kopf<10T', repHead);
if (repSub || repImg || repHead) F('Wiederholungen');
if (imgUse.size < 40) F('zu wenig Bildvielfalt ' + imgUse.size);
console.log(fail ? 'HEADLINETEST FEHLER ' + fail : 'HEADLINETEST OK'); process.exit(fail ? 1 : 0);
