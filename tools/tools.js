const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?demo=30&pause=1&sandbox=1');
  await new Promise(r => setTimeout(r, 400));
  const w = ms => new Promise(r => setTimeout(r, ms));
  const ids = ['treue','spitzel','geruecht','kompromat','flagge','treffen','geld','bestechen','waffen','tipp','ausschalten','razzia','stadtfest','funke','hitzewelle','wahl','cops','droge','kopfgeld','abfackeln','kronzeuge','steuer','netz'];
  for (const id of ids) {
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); document.querySelector('#toast').textContent = ''; });
    await p.click('#tools [data-tool="arsenal"]'); await w(100);
    await p.evaluate(id => { for (const n of ['Beobachten','Information','Geld','Gewalt','Stadt-Ereignisse']) { document.querySelector('[data-cat="'+n+'"]').click(); const k = document.querySelector('[data-card="' + id + '"]'); if (k) { k.click(); return; } } }, id);
    for (let k = 0; k < 4; k++) await p.evaluate(() => { document.querySelectorAll('#ovArsenal .fld .chips').forEach(ch => { if (!ch.querySelector('.on')) { const b = ch.querySelector('.gchip'); b && b.click(); } }); });
    const st = await p.evaluate(() => { const b = document.querySelector('[data-act="exec"]'); const r = document.querySelector('#ovArsenal .reason'); return { title: document.querySelector('#ovArsenal .det h3').textContent, dis: b.disabled, reason: r ? r.textContent : '' }; });
    if (!st.dis) { await p.click('[data-act="exec"]'); await w(150); }
    let a = await p.evaluate(() => ({ pick: !document.querySelector('#pickHint').classList.contains('hidden'), toast: document.querySelector('#toast').textContent, ovs: [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden')).map(o => o.id).join(',') }));
    if (a.pick) { await p.mouse.click(430, 190); await w(150); a.toast = await p.evaluate(() => document.querySelector('#toast').textContent); }
    console.log(id.padEnd(12), st.title.padEnd(22), st.dis ? 'GESPERRT ' + st.reason : 'ok', '|', a.ovs, '|', a.toast.slice(0, 80));
  }
  // map taps
  await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  
  for (const [x, y] of [[300, 150], [430, 190], [500, 250]]) { await p.mouse.click(x, y); await w(120); await p.mouse.click(x, y); await w(150);
    console.log('tap', x, y, await p.evaluate(() => ({ tip: document.querySelector('#tip').textContent.slice(0, 50), gang: !document.querySelector('#ovGang').classList.contains('hidden') }))); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); }
  console.log('ERR', errs);
  await b.close();
})();
