// v0.9 Rollen & Karrieren: Grep-Test (Leutnant/Soldat nur noch als Status-Stufe), Titel-Tabelle, Sim-Invarianten, Migration, Vize/Leibwächter, UI
const fs = require('fs'); const path = require('path'); const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */
let err = 0; const out = []; const F = m => { err++; out.push('FEHLER: ' + m); };
// 1) Grep
const W = path.join(__dirname, '../web');
['sim.js', 'ui.js', 'gdec.js', 'texts.js'].forEach(f => { fs.readFileSync(path.join(W, f), 'utf8').split('\n').forEach((l, i) => {
  if (/'lt'|'soldat'|role === "lt"|ROLE_W/.test(l) && !/function rolesMigrate/.test(l)) F(f + ':' + (i + 1) + ' alter Rollenwert lt/soldat');
  const m = l.match(/Leutnant|Soldat/g); if (!m) return; if (/const (STUFEN|STUFEN_OLD|TIERS) = |Respekt-Stufen/.test(l)) return; F(f + ':' + (i + 1) + ' „' + m[0] + '“ als Rolle: ' + l.trim().slice(0, 90)); }); });
out.push('Grep: Leutnant/Soldat nur in STUFEN/TIERS bzw. Status-Hilfe');
// 2) Titel-Tabelle
const S0 = SIM.newGame(11); const keys = ['boss', 'rh', 'bz', 'anw'].concat(SIM.RJOBS);
const tab = [];
S0.gangs.forEach(g => { const T = SIM.rtOf(g); if (T === SIM.RT_GEN) F('Keine Gangtitel für ' + g.name);
  const row = { g: g.name };
  keys.forEach(k => { [0, 1, 2].forEach(r => { if (r && ['boss', 'rh', 'bz', 'anw'].includes(k)) return; ['m', 'w'].forEach(sex => { const c = { gang: g.id, sex, role: k === 'boss' ? 'boss' : (k === 'rh' || k === 'bz') ? 'kader' : 'mitglied', post: k === 'rh' || k === 'bz' ? k : null, rl: k === 'anw' ? 'anw' : SIM.RJOBS.includes(k) ? k : 'vollstrecker', rr: r };
    const t = SIM.roleTitle(S0, c); if (!t || /undefined|%/.test(t)) F('Titel leer ' + g.name + ' ' + k + r + sex); row[k + r + sex] = t; }); }); });
  tab.push(row); });
fs.writeFileSync(path.join(__dirname, '../tmp/v09/titel.json'), JSON.stringify(tab, null, 1));
out.push('Titel: ' + tab.length + ' Gangs × ' + (4 + SIM.RJOBS.length * 3) + ' Titel × 2 Geschlechter');
// 3) Sim-Invarianten + Kennzahlen je 200 Tage
const agg = {}; const share = {}; let nM = 0; const seeds = [3, 8, 21, 34];
seeds.forEach(seed => { const S = SIM.newGame(seed); for (let d = 0; d < 200; d++) { SIM.tick(S);
    if (d % 20 === 19) SIM.alive(S).forEach(g => { const L = g.lts.map(l => S.ch[l.cid]); const rh = L.filter(c => c && c.post === 'rh');
      if (L.length && rh.length !== 1) F('Seed ' + seed + ' Tag ' + S.day + ' ' + g.name + ': ' + rh.length + ' Rechte Hände');
      if (g.lts.length > SIM.kaderCap(S, g) + 1) F(g.name + ' zu viele Posten ' + g.lts.length);
      L.forEach(c => { if (c && c.post === 'bz' && !c.bz && SIM.owned(S, g.id).length) F(g.name + ' Bezirkschef ohne Bezirk'); }); }); }
  SIM.chars(S).forEach(c => { if (c.st !== 'tot' && c.gang >= 0) { if (!c.rl) F('Charakter ohne Rolle ' + c.nick); if (c.role === 'mitglied' && SIM.RJOBS.includes(c.rl)) { share[c.rl] = (share[c.rl] || 0) + 1; nM++; } } });
  ['postUp', 'postDown', 'rankUp', 'rankDown', 'roleSwitch', 'anwOk', 'anwExt', 'guardSave', 'drvEsc', 'succRH', 'succVote', 'vize'].forEach(k => agg[k] = (agg[k] || 0) + (S.stats[k] || 0)); });
const per = {}; Object.keys(agg).forEach(k => per[k] = +(agg[k] / seeds.length).toFixed(1));
out.push('Je Spiel / 200 Tage: ' + JSON.stringify(per));
const dist = {}; SIM.RJOBS.forEach(k => { dist[k] = +((share[k] || 0) / nM * 100).toFixed(1); if (Math.abs(dist[k] / 100 - SIM.ROLES[k].share) > SIM.ROLES[k].share * 0.6) F('Rollenverteilung ' + k + ' ' + dist[k] + ' % (Soll ' + SIM.ROLES[k].share * 100 + ' %)'); });
out.push('Verteilung % (Soll in Klammern): ' + SIM.RJOBS.map(k => k + ' ' + dist[k] + ' (' + SIM.ROLES[k].share * 100 + ')').join(', '));
if (!(per.postUp > 5)) F('Zu wenige Postenvergaben'); if (!(per.rankUp > 30)) F('Zu wenige Rang-Beförderungen'); if (!(per.postDown + per.rankDown > 1)) F('Keine Abstiege');
fs.writeFileSync(path.join(__dirname, '../tmp/v09/rollen_stats.json'), JSON.stringify({ per, dist }, null, 1));
// 4) Migration eines alten Spielstands (Rollen lt/soldat, ohne rl/post)
{ const S = SC.at(SIM, 5, 60); const old = JSON.parse(JSON.stringify(S)); old.v = 8; delete old._roleV;
  SIM.chars(old).forEach(c => { c.role = c.role === 'kader' ? 'lt' : c.role === 'mitglied' ? 'soldat' : c.role; delete c.rl; delete c.rr; delete c.rp; delete c.post; delete c.bz; delete c.anw; delete c.car; c.job = 'Geldeintreiber'; });
  SIM.migrate9(old); const bad = SIM.chars(old).filter(c => c.role === 'lt' || c.role === 'soldat' || (c.st !== 'tot' && c.gang >= 0 && !c.rl)); if (bad.length) F('Migration: ' + bad.length + ' Charaktere unvollständig');
  SIM.alive(old).forEach(g => { if (g.lts.length && g.lts.filter(l => old.ch[l.cid].post === 'rh').length !== 1) F('Migration: keine Rechte Hand bei ' + g.name); });
  for (let d = 0; d < 30; d++) SIM.tick(old); out.push('Migration: alter Spielstand übernommen, 30 Tage weiter ok'); }
// 5) Vize = Rechte Hand; Leibwächter
{ const S = SC.at(SIM, 9, 80); let ok = 0, tot = 0;
  SIM.alive(S).forEach(g => { if (g.vize) return; const rh = g.lts.map(l => S.ch[l.cid]).find(c => c && c.post === 'rh' && c.st === 'frei'); if (!rh) return; const boss = S.ch[g.leader.cid]; if (!boss || boss.st !== 'frei') return; tot++; SIM.jailBoss(S, g, boss, 30, 'Test'); if (g.vize && g.vize.cid === rh.id) ok++; });
  out.push('Vize = Rechte Hand: ' + ok + '/' + tot); if (tot && ok < tot) F('Vize ist nicht die Rechte Hand (' + ok + '/' + tot + ')'); }
{ const S = SIM.newGame(9); for (let d = 0; d < 40; d++) SIM.tick(S); const g = SIM.alive(S)[0]; const bg = SIM.chars(S).find(c => c.gang === g.id && c.rl === 'leibwaechter' && c.st === 'frei' && c.role === 'mitglied');
  if (!bg) F('Kein Leibwächter'); else { g.rb.leibwaechter = 1; const k = SIM.chars(S).find(c => c.gang !== g.id && c.gang >= 0 && c.st === 'frei'); const r = SIM.bodyguard(S, g, k); if (!r) F('Leibwächter schützt nicht'); else out.push('Leibwächter: Anschlag abgewehrt (' + (bg.st) + ')'); } }
// 6) UI
(async () => {
  let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { out.push('UI übersprungen (kein puppeteer)'); return fin(); }
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=220'); await new Promise(r => setTimeout(r, 3500));
  const R = await p.evaluate(async () => { const S = __game(), U = __ui; const Wt = ms => new Promise(r => setTimeout(r, ms)); const res = {};
    const c = SIM.chars(S).filter(x => x.gang >= 0 && x.st === 'frei' && x.role === 'mitglied' && x.rr > 0 && (x.car || []).length)[0] || SIM.chars(S).find(x => x.gang >= 0 && x.st === 'frei' && x.role === 'mitglied' && x.rl !== 'anw'); /* v1.5: nur Gang-Mitglieder haben Rollen-Badges */
    U.openChar(c.id); await Wt(150); const bd = document.querySelector('#ovChar .rolb'); res.badge = bd ? bd.textContent : null; res.tip = bd ? bd.getAttribute('title') : null;
    if (bd) { bd.click(); await Wt(150); const ov = document.querySelector('#ovRec'); res.card = !ov.classList.contains('hidden') && ov.innerHTML.includes('ROLLE &amp; KARRIERE'); res.ladder = ov.querySelectorAll('.rolladder span').length; res.car = ov.querySelectorAll('.rrow2').length; ov.classList.add('hidden'); }
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const g = SIM.alive(S)[0]; U.ui.gtab = 'imp'; U.openGang(g.id); await Wt(150); const gh = document.querySelector('#ovGang').innerHTML; res.gF = gh.includes('FÜHRUNG'); res.gR = gh.includes('ROLLEN ·'); res.gBadges = document.querySelectorAll('#ovGang .rolb').length;
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); U.openRank('chars'); await Wt(150); res.rBadges = document.querySelectorAll('#ovRank .rolb').length;
    return res; });
  out.push('UI: ' + JSON.stringify(R)); if (!R.badge || !R.tip || !/Rang|Probezeit/.test(R.tip)) F('Rollen-Badge/Tooltip fehlt'); if (!R.card || R.ladder !== 3) F('Rollenkarte fehlt'); if (!R.gF || R.gR || R.gBadges < 3) F('Gangansicht: Führung/Rollen-Badges fehlen oder ROLLEN-Tabelle noch da (v1.6 entfernt)'); if (!(R.rBadges > 5)) F('Rangliste ohne Rollen-Titel');
  if (errs.length) F('JS: ' + errs.slice(0, 3).join(' | '));
  await b.close(); fin();
})();
function fin() { console.log(out.join('\n')); console.log(err ? 'ROLETEST: ' + err + ' FEHLER' : 'ROLETEST: alles OK'); process.exit(err ? 1 : 0); }
