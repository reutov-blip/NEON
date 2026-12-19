// v0.8 Screenshots: NODE_PATH=/tmp/pt/node_modules node tools/shots8.js [filter]
const puppeteer = require('puppeteer-core');
const OUT = '/workspace/neon-syndikat/screenshots/v0.8/'; const BASE = 'file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&';
const ONLY = process.argv[2] || '';
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const W = ms => new Promise(r => setTimeout(r, ms));
  const shot = async (name, qs, fn, wait) => { if (ONLY && !name.includes(ONLY)) return; await p.goto(BASE + qs); await W(wait || 3500); if (fn) { const r = await p.evaluate(fn); if (r) console.log('  ', r); await W(900); } await p.screenshot({ path: OUT + name }); console.log(name); };
  // Hilfsfunktionen im Seitenkontext
  const H = `var S = __game(), U = __ui, ui = U.ui, openArsenal = U.openArsenal, execTool = U.execTool, showEvent = U.showEvent, openNet = U.openNet; window.pair = () => { const al = SIM.alive(S); let best = null; al.forEach(g => al.forEach(o => { if (g.id < o.id && !SIM.warBetween(S, g.id, o.id)) { const t = SIM.tenOf(S, g.id, o.id); if (!best || t > best.t) best = { a: g.id, b: o.id, t }; } })); return best; };
    window.run = (id, a) => { S.player.cd[id] = 0; const r = SIM.useTool(S, id, a || {}); U.renderAll(); return r; }; window.paper = (t) => { const e = S.events.filter(x => x.big && (!t || x.title === t)).slice(-1)[0]; if (e) showEvent(e.id); return e ? e.title : 'kein Ereignis'; };`;
  await shot('01-leiste-kategorien.png', 'demo=150', null);
  await shot('02-fach-frieden.png', 'demo=150', () => { document.querySelector('[data-tcat="Frieden"]').click(); });
  await shot('03-fach-events.png', 'demo=150', () => { document.querySelector('[data-tcat="Events"]').click(); });
  await shot('04-fach-polizei.png', 'demo=150', () => { document.querySelector('[data-tcat="Polizei"]').click(); });
  await shot('05-pink-slip-startaufstellung.png', 'demo=150', H + `; (() => { const al = SIM.alive(S); const f = al.map(g => ({ g, p: SIM.pinkPick(S, g.id) })).filter(x => x.p); const loan = f.find(x => x.p.loan); const car = f.filter(x => !x.p.loan).sort((x, y) => SIM.CATALOG[y.p.k].spd - SIM.CATALOG[x.p.k].spd);
    const A = car[0].g.id, B = loan ? loan.g.id : car[1].g.id; openArsenal('rennen', { gang: A, gang2: B }); return loan ? 'mit Leihwagen' : 'ohne Leihwagen'; })()`);
  await shot('06-arsenal-hochzeit.png', 'demo=150', H + `;  var pr = pair(); openArsenal('hochzeit', { gang: pr.a, gang2: pr.b });`);
  await shot('07-zeitung-friedensgipfel.png', 'demo=150', H + `; (() => { const r = run('gipfel'); return r.msg + ' / ' + paper('Friedensgipfel'); })()`);
  await shot('08-zeitung-ausbruch.png', 'demo=150', H + `; (() => { const inm = {}; SIM.chars(S).forEach(c => { if (c.st === 'knast' && c.gang >= 0 && S.gangs[c.gang].alive) inm[c.gang] = (inm[c.gang] || 0) + 1; }); const g = +Object.keys(inm).sort((x, y) => inm[y] - inm[x])[0]; const r = run('ausbruch', { gang: g }); return r.msg + ' / ' + paper('Ausbruch'); })()`);
  await shot('09-zeitung-pink-slip.png', 'demo=150', H + `; (() => { const pr = pair(); const r = run('rennen', { gang: pr.a, gang2: pr.b }); return r.msg + ' / ' + paper('Pink-Slip-Rennen'); })()`);
  await shot('10-beziehungsnetz-familienbande.png', 'demo=150', H + `; (() => { let n = 0; for (let k = 0; k < 6 && n < 2; k++) { const pr = pair(); S.player.cd.hochzeit = 0; const r = SIM.useTool(S, 'hochzeit', { gang: pr.a, gang2: pr.b }); if (r.ok && S.kin && S.kin.length > n) n = S.kin.length; else SIM.useTool(S, 'pater', { gang: pr.a, gang2: pr.b }), S.player.cd.pater = 0; } document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); openNet(); return 'Familienbande ' + n; })()`);
  await shot('11-kriegsarchiv-verluste.png', 'demo=260&view=war', H + `; (() => { const w = S.wars.find(w => w.A.concat(w.B).includes(S.gangs.findIndex(g => g.name === 'Schatten Bande'))) || S.wars[0]; U.openWar('kriege', w.id); const t = document.querySelector('table.loss'); if (t) t.scrollIntoView({ block: 'center' }); return w.name; })()`);
  await shot('12-stadtarchiv.png', 'demo=150', () => { document.querySelector('#btnNews').click(); });
  await shot('13-gelegenheit-waffenstillstand.png', 'demo=200', H + `; (() => { const h = SIM.toolHints(S); const c = (h.find(x => x.cat === 'Frieden') || h[0] || {}).cat || 'Frieden'; document.querySelector('[data-tcat="' + c + '"]').click(); return h.map(x => x.id).join(','); })()`);
  console.log('Fehler:', errs.length, errs.slice(0, 5).join('\n')); await b.close();
})();
