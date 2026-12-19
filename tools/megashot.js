// Mega P1 (2.6.0): Screenshots + Smoke der neuen Oberflächen
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/verbessern/mega/shots/'; fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const errs = []; const res = {};
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('c:' + m.text()); });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=220'); await W(5000);
  const shot = async n => { await p.screenshot({ path: OUT + n + '.png' }); };
  res.auto = await p.evaluate(() => [...document.querySelectorAll('.overlay:not(.hidden)')].map(o => o.id));
  await shot('01_karte');
  const step = async (n, fn) => { try { res[n] = await p.evaluate(fn); } catch (e) { errs.push(n + ': ' + e.message); } await W(700); await shot(n); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); };
  await step('02_arsenal', () => { __mega.openArsenal(); const o = document.querySelector('#ovArsenal'); return o.innerText.slice(0, 400); });
  await step('03_audienz', () => { __mega.openAud(); return document.querySelector('#ovAud').innerText.slice(0, 300); });
  await step('04_buero_ver', () => { __mega.openPate('ver'); return document.querySelector('#ovPate').innerText.slice(0, 300); });
  await step('05_kalender', () => { __mega.openEvt(); return document.querySelector('#ovEvt').innerText.slice(0, 300); });
  await step('06_fehden', () => { const S = __game(); const f = __mega.PA.fehden().find(x => !x.ende) || __mega.PA.fehden()[0]; const g = f ? S.gangs.find(x => x.id === S.ch[f.a].gang) : S.gangs[0]; __mega.openGang(g.id, 'feud'); return document.querySelector('#ovGang').innerText.slice(0, 300); });
  try { res.ver = await p.evaluate(() => { __mega.openPate('ver'); const q = s => document.querySelector('#ovPate ' + s); for (let i = 0; i < 4; i++) { const b = document.querySelectorAll('#ovPate [data-vgast]')[i]; if (b) b.click(); } const pl = document.querySelector('#ovPate [data-mega="vplan"]'); if (pl) pl.click(); const c = q('[data-vsel]:not([data-vsel="new"])'); if (c) c.click(); return document.querySelector('#ovPate').innerText.slice(0, 400); });
    await W(800); await shot('06b_vorlauf'); await p.evaluate(() => { const b = document.querySelector('#ovPate [data-mega="vstart"]'); if (b) b.click(); }); await W(1500); await shot('07_abend'); await W(2500); await shot('08_abend2');
    res.verHud = await p.evaluate(() => { const h = document.querySelector('#verHud'); return h ? h.innerText.slice(0, 200) : 'kein hud'; });
    await p.evaluate(() => { const s = document.querySelector('[data-mega="vskip"]'); if (s) s.click(); }); await W(900); await shot('09_ergebnis');
    res.vres = await p.evaluate(() => { const o = document.querySelector('#ovVres'); return o && !o.classList.contains('hidden') ? o.innerText.slice(0, 200) : 'kein ergebnis'; });
  } catch (e) { errs.push('ver: ' + e.message); }
  console.log(JSON.stringify({ res, errs }, null, 1)); await b.close(); })();
