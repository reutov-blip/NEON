/* Play-Check Fix-Screenshots: Coups-Leerzustand, Audienz-Senator, Hochkant-Hinweis, Beziehungsnetz Tablet */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = '/workspace/neon-syndikat/screenshots/playcheck-fix/';
fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const errs = [];
  const shot = async (p, name) => { await p.screenshot({ path: OUT + name + '.png', captureBeyondViewport: false }); console.log('shot', name); };

  // --- A: landscape Coups empty + inject Senator audience ---
  {
    const p = await b.newPage();
    p.on('pageerror', e => errs.push('A:' + e));
    await p.setViewport({ width: 740, height: 360, deviceScaleFactor: 2 });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false, gfx: { fx: true, wx: false, mood: true, anim: false, map: true, hap: false } })); } catch (e) {} });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=80', { timeout: 0 });
    await W(7000);
    await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    await W(400);
    // Coups empty
    await p.evaluate(() => { window.__ui.openCoups(); });
    await W(500);
    const coupInfo = await p.evaluate(() => {
      const ov = document.getElementById('ovCoup');
      const empt = ov ? ov.querySelectorAll('.empt').length : -1;
      return { empt, html: ov ? ov.innerText.slice(0, 400) : '' };
    });
    console.log('coups empties=', coupInfo.empt);
    await shot(p, 'nachher_coups_ein_leerzustand');

    // Inject Senator-like audience decision
    await p.evaluate(() => {
      const S = window.__game();
      const g = S.gangs.find(x => x.alive) || S.gangs[0];
      const id = (S._decId = (S._decId || 9000) + 1);
      const d = {
        id, day: S.day, until: S.day + 3, done: 0, def: 2, npc: 'pate', k: 'pate_aud',
        t: 'Der Senator', icon: 'landmark',
        txt: '„Pate, ich verachte Leute wie Sie.“ Senator Müller will Schmiergeld.',
        opts: [
          { l: 'Zahlen', d: 'Zahlen.' },
          { l: 'Eine Falle stellen', d: 'Falle.' },
          { l: 'Ignorieren', d: 'Ignorieren.' }
        ],
        ctx: {
          g: g.id, story: 'Der Senator', who: 'Klaus Müller', sic: 'landmark',
          aud: { q: 'Hafenviertel' }, civ: 1, chips: [[], [], []]
        }
      };
      S.decisions = S.decisions || [];
      S.decisions.push(d);
      document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
      window.__ui.openDec(d.id);
    });
    await W(600);
    const audInfo = await p.evaluate(() => {
      const ov = document.getElementById('ovDec');
      const txt = ov ? ov.innerText : '';
      const hasCivIcon = !!(ov && ov.querySelector('.civ'));
      const hasSvg = !!(ov && ov.querySelector('.amug svg, .amug.big svg'));
      const hasBuerger = /Bürger aus/.test(txt);
      const hasSenator = /Senator/.test(txt);
      return { hasCivIcon, hasSvg, hasBuerger, hasSenator, snip: txt.slice(0, 350) };
    });
    console.log('audienz', JSON.stringify(audInfo));
    await shot(p, 'nachher_audienz_senator_portraet');
    await p.close();
  }

  // --- B: phone portrait rotate hint ---
  {
    const p = await b.newPage();
    p.on('pageerror', e => errs.push('B:' + e));
    await p.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=7&pause=1', { timeout: 0 });
    await W(4000);
    const hint = await p.evaluate(() => ({
      rot: document.body.classList.contains('rotHint'),
      el: !!document.getElementById('rotHint'),
      text: (document.getElementById('rotHint') || {}).innerText || ''
    }));
    console.log('rotHint', hint);
    await shot(p, 'nachher_hochkant_hinweis');
    await p.close();
  }

  // --- C: tablet portrait relationship circle ---
  {
    const p = await b.newPage();
    p.on('pageerror', e => errs.push('C:' + e));
    await p.setViewport({ width: 800, height: 1280, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false, gfx: { fx: true, wx: false, mood: true, anim: false, map: true, hap: false } })); } catch (e) {} });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=31&pause=1&demo=160', { timeout: 0 });
    await W(8000);
    await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    const gid = await p.evaluate(() => { const S = window.__game(); const g = S.gangs.find(x => x.alive); window.__ui.openGang(g.id); return g.id; });
    await W(800);
    const net = await p.evaluate(() => {
      const svg = document.querySelector('#ovGang .gd-net > svg:not(.icon)');
      if (!svg) return { ok: false };
      const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
      const r = svg.getBoundingClientRect();
      return { ok: true, vb, w: Math.round(r.width), h: Math.round(r.height), ratio: +(r.width / r.height).toFixed(3), tall: document.body.classList.contains('tall') };
    });
    console.log('net svg', net, 'gang', gid);
    await shot(p, 'nachher_tablet_hoch_beziehungskreis');
    await p.close();
  }

  // --- D: landscape main HUD (pate era truncate / safe area CSS present) ---
  {
    const p = await b.newPage();
    p.on('pageerror', e => errs.push('D:' + e));
    await p.setViewport({ width: 740, height: 360, deviceScaleFactor: 2 });
    await p.evaluateOnNewDocument(() => { try { localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false })); } catch (e) {} });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=200', { timeout: 0 });
    await W(7000);
    await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    await W(400);
    const hud = await p.evaluate(() => {
      const e = document.querySelector('#btnPate .erah');
      const st = getComputedStyle(document.documentElement);
      return { erah: e ? e.textContent : null, saiL: st.getPropertyValue('--sai-l'), saiR: st.getPropertyValue('--sai-r') };
    });
    console.log('hud', hud);
    await shot(p, 'nachher_hauptbild_740x360');
    await p.close();
  }

  await b.close();
  console.log('ERRS', errs.length ? errs : 'none');
  fs.writeFileSync(OUT + 'result.txt', 'errs=' + JSON.stringify(errs) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
