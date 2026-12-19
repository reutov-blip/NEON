// v2.0.2: Tannengrund/Glutwüste-Blockbilder ohne Neon – Motive, Bilder, Zuordnung, Migration, Popup-Stil (Node + Chrome)
// NODE_PATH=/workspace/ptdeps/node_modules node tools/natblktest.js [--shots]
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const SIM = require('../web/sim.js'); const B = require('../web/blk.js');
const WEB = path.join(__dirname, '../web'); let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const NAT = { Tannengrund: 'bk_tg_', 'Glutwüste': 'bk_gs_' };
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/blk_neon_v20.json'), 'utf8'));
// 1) Motive + Dateien
for (const q in NAT) { const L = B.tiles[q]; ok(L.length >= (q === 'Tannengrund' ? 114 : 100), q + ': ' + L.length + ' Blockmotive');
  const miss = L.filter(t => !fs.existsSync(path.join(WEB, 'img/blk', t[0] + '.webp'))); ok(!miss.length, q + ': jedes Motiv hat ein Bild' + (miss.length ? ' (fehlt ' + miss.slice(0, 3).map(t => t[0]).join(', ') + ')' : ''));
  const old = L.filter(t => { const f = path.join(WEB, 'img/blk', t[0] + '.webp'); return fs.existsSync(f) && OLD[crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex')]; }); ok(!old.length, q + ': kein altes Neon-Bild (v2.0) mehr im Einsatz' + (old.length ? ' (' + old.slice(0, 3).map(t => t[0]).join(', ') + ')' : ''));
  const H = {}; L.forEach(t => { const f = path.join(WEB, 'img/blk', t[0] + '.webp'); if (fs.existsSync(f)) { const h = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); H[h] = (H[h] || 0) + 1; } }); ok(Object.values(H).every(v => v === 1), q + ': jedes Motiv hat ein eigenes Bild (keine Dubletten)');
  ok(L.every(t => t[0].startsWith(NAT[q]) && t[1] && ['markt', 'club', 'wohn', 'industrie', 'park'].includes(t[2]) && t[4]), q + ': Motivdaten vollständig (Typ, Gruppe, Ortsangabe)'); }
const all = Object.values(B.tiles).flat().map(t => t[0]); ok(all.length === new Set(all).size, 'Motivschlüssel stadtweit eindeutig (' + all.length + ')');
// 2) Zuordnung neue Spiele
let fremd = 0, ohne = 0, dup = 0, blocks = 0, badName = 0;
for (let sd = 1; sd <= 30; sd++) { const S = SIM.newGame(sd); const seen = {}; S.cells.forEach(c => { if (/[^A-Z0-9]/.test(SIM.cellName(c))) badName++; if (!c.poi || !c.poi.blk) return; if (c.poi.img) { if (seen[c.poi.k]) dup++; seen[c.poi.k] = 1; } if (!NAT[c.q] || c.type === 'wald') return; blocks++; if (!c.poi.img) ohne++; else if (!c.poi.k.startsWith(NAT[c.q])) fremd++; }); }
ok(blocks > 3000 && fremd === 0, '30 Seeds: ' + blocks + ' Wald/Wüsten-Blöcke, keiner mit fremdem (Neon-)Motiv (' + fremd + ')');
ok(ohne === 0, '30 Seeds: jeder Wald/Wüsten-Block hat ein Bild (' + ohne + ' ohne)');
ok(dup === 0, '30 Seeds: kein Blockbild doppelt in einer Stadt');
ok(badName === 0, 'Blocknamen ohne Sonderzeichen (z. B. „ZF11“ statt „`11“)');
// 3) Migration alter Stände
const O = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/save_v20_t120.json.gz'))).toString());
const f0 = O.cells.filter(c => NAT[SIM.quarterOf(c.x, c.y)] && c.poi && c.poi.img && c.poi.blk).length;
SIM.migrate10(O); const bad = O.cells.filter(c => NAT[c.q] && c.type !== 'wald' && c.poi && c.poi.blk && (!c.poi.img || !c.poi.k.startsWith(NAT[c.q])));
ok(O.blkV === 2 && !bad.length, 'Migration v2.0-Stand: ' + (O.stats.blkV2 || 0) + ' fremde Motive getauscht, keiner übrig (' + bad.length + ')');
const ks = O.cells.filter(c => c.poi && c.poi.img).map(c => c.poi.k); ok(ks.length === new Set(ks).size, 'Migration: Motive bleiben eindeutig');
ok(SIM.natMigrate(O) === 0, 'Migration idempotent'); let err = null; try { for (let i = 0; i < 20; i++) SIM.tick(O); } catch (e) { err = e; } ok(!err, 'Migrierter Stand läuft 20 Tage' + (err ? ': ' + err.message : ''));
// 4) Popup-Stil (Quelltext)
const css = fs.readFileSync(path.join(WEB, 'style.css'), 'utf8'), ui = fs.readFileSync(path.join(WEB, 'ui.js'), 'utf8');
ok(/\.dimg\.nat b[^{]*\{[^}]*text-shadow:0 1px 2px rgba\(0,0,0/.test(css) && ui.includes("SIM.NATQ[c.q] ? ' nat' : ''"), 'Popup: Wald/Wüste-Titel mit dunklem Schatten statt pinkem Neon-Glow');
// 5) Chrome: Pixelprüfung (kein Neon) + Popup
(async () => {
  const puppeteer = require('puppeteer-core'); const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  try {
    const p = await b.newPage(); await p.goto('file://' + WEB + '/index.html?seed=4242&pause=1&demo=30', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 2500));
    const keys = Object.keys(NAT).flatMap(q => B.tiles[q].map(t => t[0]));
    const R = await p.evaluate(async keys => { const out = {}; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d', { willReadFrequently: true });
      for (const k of keys) { const im = new Image(); im.src = 'img/blk/' + k + '.webp'; await im.decode(); x.drawImage(im, 0, 0, 256, 256); const d = x.getImageData(0, 0, 256, 256).data; let m = 0;
        for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, bb = d[i + 2] / 255, mx = Math.max(r, g, bb), mn = Math.min(r, g, bb), s = mx ? (mx - mn) / mx : 0; if (s <= 0.5 || mx <= 0.4) continue; let h; if (mx === r) h = 60 * (((g - bb) / (mx - mn)) % 6); else if (mx === g) h = 60 * ((bb - r) / (mx - mn) + 2); else h = 60 * ((r - g) / (mx - mn) + 4); if (h < 0) h += 360; if ((h > 265 && h < 350) || (h > 170 && h < 255)) m++; }
        out[k] = m / (256 * 256) * 100; } return out; }, keys);
    const neon = Object.keys(R).filter(k => R[k] > 0.05); ok(Object.keys(R).length === keys.length && !neon.length, 'Pixelprüfung: ' + keys.length + ' Wald/Wüsten-Bilder ohne Neon-Leuchtfarben (max ' + Math.max(...Object.values(R)).toFixed(3) + ' %)' + (neon.length ? ' – verdächtig: ' + neon.slice(0, 4).join(', ') : ''));
    const T = await p.evaluate(() => { const S = __game(), U = __ui; const c = S.cells.find(c => c.q === 'Glutwüste' && c.poi && c.poi.blk && c.poi.img); U.ui.sel = c; U.renderTip(); const d = document.querySelector('#tip .dimg'); const bb = d && d.querySelector('b'); return { nat: !!(d && d.classList.contains('nat')), sh: bb ? getComputedStyle(bb).textShadow : '', img: (d && d.querySelector('.pimg') || {}).style ? d.querySelector('.pimg').style.backgroundImage : '' }; });
    ok(T.nat && !/255, 62, 165/.test(T.sh) && /bk_gs_/.test(T.img), 'Popup Glutwüste-Block: eigenes Bild, Klasse „nat“, kein pinker Glow (' + T.sh.slice(0, 40) + ')');
  } finally { await b.close(); }
  console.log(fail ? 'NATBLKTEST: ' + fail + ' FEHLER (' + n + ' Prüfungen)' : 'NATBLKTEST: alles ok (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
})();
