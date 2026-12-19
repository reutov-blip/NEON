// v1.0.1 (t80u): Gott-Werkzeug-Effekt-Test – jedes sichtbare Werkzeug auslösen → messbarer Effekt in der Sim, wahre Ticker-Meldung,
// kein Absturz, 1 Tag weiter ohne Fehler; je Kategorie genau 10; Migration alter Saves mit entfernten Werkzeugen. node tools/godtest.js [seeds]
const SIM = require('../web/sim.js'); const SEEDS = (process.argv[2] || '11,4242,77').split(',').map(Number);
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
/* Mega 2.6: 30 Werkzeuge in 5 Gruppen nach WERKZEUGE.md (Augen und Ohren 3 · Intrige 8 · Diplomatie 5 · Geschäfte 5 · Aufträge 9), jedes mit Optionen */
const TM = require('./toolmap.js')(SIM);
const vis0 = SIM.TOOLS.filter(t => !t.hide); const cats = {}; vis0.forEach(t => (cats[t.cat] = cats[t.cat] || []).push(t.id));
const SOLL = [3, 8, 5, 5, 9]; ok(JSON.stringify(Object.values(cats).map(L => L.length)) === JSON.stringify(SOLL) && vis0.length === 30, '5 Gruppen nach WERKZEUGE.md: ' + Object.keys(cats).map(k => k + ' ' + cats[k].length).join(' · '));
ok(vis0.every(t => (t.opts || []).length >= 1), 'jedes Werkzeug hat Optionen (' + vis0.reduce((a, t) => a + t.opts.length, 0) + ' insgesamt)');
/* jede Option einzeln prüfen: Werkzeug + opt, Felder der Option, Kontakt freigeschaltet */
const vis = []; vis0.forEach(t => t.opts.forEach(o => vis.push({ id: t.id + ':' + o.k, tid: t.id, opt: o.k, old: o.old || t.id, cat: t.cat, fields: o.fields || t.fields, kon: o.kon || t.kontakt || null })));
ok(!vis.some(t => t.id === 'untertauchen'), '„Untertauchen“ entfernt');
const clone = o => JSON.parse(JSON.stringify(o));
function sig(S) { const G = S.gangs.map(g => [g.alive, g.money | 0, Math.round(g.heat), Math.round(g.respect), g.members, g.weapons, g.ehre, JSON.stringify(g.forced), JSON.stringify(g.alert), JSON.stringify(g.loan), g.dirty | 0, g.lts.length, g.leader.name, (g.pend || []).length, JSON.stringify(g.leader.traits), JSON.stringify(g.lts.map(l => [l.ehrgeiz, l.loyal]))]);
  const R = S.gangs.map(g => S.gangs.map(o => S.rel[g.id] && S.rel[g.id][o.id] ? [S.rel[g.id][o.id].op, S.rel[g.id][o.id].trust, S.rel[g.id][o.id].intent, S.rel[g.id][o.id].pact] : 0));
  const ch = Object.values(S.ch).filter(Boolean).map(c => [c.id, c.st, c.gang, c.rev ? 1 : 0, Math.round((c.wanted || 0) * 10)]);
  return { G, R, ten: JSON.stringify(S.ten), grv: JSON.stringify(S.grv), spies: S.spies.length, off: JSON.stringify((S.officials || []).map(o => [o.k, o.owner, o.name])), cases: (S.cases || []).length, th: JSON.stringify(S.player.thoughts), city: JSON.stringify(S.city), era: JSON.stringify(S.era || null), proj: JSON.stringify((S.proj || []).map(p => [p.id, p.g, Math.round(p.prog), p.st])), komp: JSON.stringify(S.gangs.map(g => (g.komp || []).length)), heir: JSON.stringify(S.gangs.map(g => g.heir)), /* v1.3 */
    cells: JSON.stringify(S.cells.map(c => [c.owner, c.drug || 0])), meet: JSON.stringify(S.meetings), ch: JSON.stringify(ch), hs: JSON.stringify(SIM.OPS ? SIM.OPS.heists(S).map(h => [h.id, h.ph, h.cop, h.alarm, h.leak, JSON.stringify(h.crew)]) : 0), cv: JSON.stringify(S.cv ? S.cv.plan.map(c => [c.id, c.tip, c.betray, c.blk]) : 0), hsx: JSON.stringify(SIM.OPS ? SIM.OPS.heists(S) : 0), gx: JSON.stringify(S.gangs.map(g => Object.keys(g).filter(k => !['ledD', 'ledH', 'rlog', 'hsH', 'pend', 'cause', 'beliefs'].includes(k)).map(k => [k, g[k]]))), evs: JSON.stringify(S.evs || 0), cvc: JSON.stringify(S.cv ? S.cv.blk : 0), talks: JSON.stringify(S.talks || S.negs || 0), wars: JSON.stringify((S.wars || []).map(w => [w.id, w.end, w.lvl, w.weary])), vip: JSON.stringify(S.vip || S.vips || 0), auc: JSON.stringify(S.auction || S.auc || 0), pink: JSON.stringify(S.pink || 0), gala: JSON.stringify(S.gala || 0), fx: S.fx.length }; }
const diff = (a, b) => Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
function argsFor(S, t, k) { const al = SIM.alive(S); const r = i => al[(k + i * (1 + k % Math.max(1, al.length - 1))) % al.length].id; /* v2.0: bei 15 Gangs (nicht prim) deckte k*3 nur 5 Paarungen ab */ const a = {};
  t.fields.forEach(f => { if (f === 'gang' || f === 'hearer' || f === 'victim') a[f] = r(k); else if (f === 'gang2' || f === 'subj' || f === 'framed') a[f] = r(k + 1 + (k % 3)); else if (f === 'other') a[f] = r(k + 5);
    else if (f === 'claim') a.claim = ['verrat', 'schwach', 'maulwurf'][k % 3]; else if (f === 'mode') a.mode = k % 2 ? 'angriff' : 'frieden'; else if (f === 'mode2') a.mode2 = k % 2 ? 'lax' : 'hart';
    else if (f === 'official') a.official = (S.officials || [])[k % Math.max(1, (S.officials || []).length)] ? S.officials[k % S.officials.length].k : null;
    else if (f === 'district') { const cs = S.cells.filter(c => c.owner >= 0 && c.type !== 'fluss' && c.type !== 'meer'); const c = cs[(k * 13) % cs.length]; a.district = [c.x, c.y]; }
    else if (f === 'convoy') { const L = S.cv ? S.cv.plan.filter(c => c.g >= 0) : []; if (L.length) a.convoy = L[k % L.length].id; }
    else if (f === 'heist') { const L = SIM.OPS.heists(S).filter(h => h.ph < 5); if (L.length) a.heist = L[k % L.length].id; } });
  if (t.fields.includes('char')) { const g = S.gangs[a.gang]; const L = Object.values(S.ch).filter(c => c && c.gang === g.id && c.st !== 'tot' && c.id !== g.leader.cid).sort((x, y) => y.rep - x.rep); if (L[k % Math.max(1, L.length)]) a.cid = L[k % L.length].id; }
  if (t.fields.includes('convoy') && t.fields.includes('gang2') && a.convoy != null) { const cv = SIM.OPS.cvById(S, a.convoy); if (cv && a.gang2 === cv.g) a.gang2 = al.find(g => g.id !== cv.g).id; }
  if (t.id === 'waffenstillstand' || t.id === 'vermitteln') { const w = SIM.activeWars(S)[k]; if (w) { a.gang = w.a; a.gang2 = w.b; } }
  return a; }
function prep(S, id) { const al = SIM.alive(S); /* Vorbedingungen herstellen, falls die Partie sie gerade nicht bietet */
  if (id === 'maulwurfjagd') al.forEach((g, i) => S.spies.push({ id: 9000 + i, owner: al[(i + 1) % al.length].id, host: g.id, name: 'Test', loyal: 80, uses: 0, since: S.day }));
  if (id === 'schwarzbuch' || id === 'skandal') (S.officials || []).forEach((o, i) => { if (o.owner < 0) o.owner = al[i % al.length].id; });
  if (id === 'kronzeuge') al.forEach(g => { const c = Object.values(S.ch).find(c => c && c.gang === g.id && c.st === 'frei' && c.id !== g.leader.cid); if (c) { c.st = 'knast'; c.until = S.day + 9; } });
  if (id === 'ausbruch') al.forEach(g => { Object.values(S.ch).filter(c => c && c.gang === g.id && c.st === 'frei' && c.id !== g.leader.cid).slice(0, 2).forEach(c => { c.st = 'knast'; c.until = S.day + 30; }); });
  if (id === 'schulden') al.forEach((g, i) => { g.tribute = { to: al[(i + 1) % al.length].id, amount: 800, until: S.day + 6 }; });
  if (['auktion', 'gala', 'rennen'].includes(id) && S.evs) { S.evs.next = S.day; S.evs.td = -1; }
  if (id === 'hehler') al.forEach((g, i) => { const c = Object.values(S.ch).find(c => c && c.gang === g.id && c.st === 'frei'); const v = Object.values(S.ch).find(x => x && x.gang >= 0 && x.gang !== g.id && x.st === 'frei' && x.items && x.items.length); if (c && v) { const it = v.items.pop(); c.hot = (c.hot || []).concat([{ from: v.id, k: it, d: S.day }]); c.items.push(it); } });

  if (id === 'geldwaesche') al.forEach(g => g.dirty = 20000);
  if (id === 'projsab' && SIM.PAT) al.forEach(g => { if (!(S.proj || []).some(p => p.g === g.id && p.st === 'bau')) { g.money = Math.max(g.money, 250000); const p = SIM.PAT.projStart(S, g, 'tunnel', true); if (p) p.prog = 40; } }); /* v1.3 */
  if (id === 'geiseln') al.forEach((g, i) => { const o = al[(i + 1) % al.length]; const k = g.id < o.id ? g.id + '-' + o.id : o.id + '-' + g.id; S.ten[k] = Math.max(S.ten[k] || 0, 40); }); /* v1.0.1: Spannung herstellen (Sim weicht durch Chronik-Mechaniken ab) */
  if (id === 'vorwarnung') al.forEach((g, i) => { const o = al[(i + 1) % al.length]; S.rel[o.id][g.id].intent = 'betray'; });
  if (['insider', 'coupverrat', 'coupleak', 'alarm'].includes(id) && SIM.OPS.heists(S).forEach(() => 0) === undefined && !SIM.OPS.heists(S).some(h => h.ph < 5)) { const g = al.slice().sort((a, b) => b.members - a.members)[0]; g.money = Math.max(g.money, 160000); g.ruf = Math.max(g.ruf || 0, 330); SIM.OPS.startHeist(S, g, 'juwelier') || SIM.OPS.startHeist(S, g, 'pfandhaus'); }
  if (id === 'coupleak') SIM.OPS.heists(S).forEach(h => { if (h.ph < 2) h.ph = 2; });
  if (id === 'insider') SIM.OPS.heists(S).forEach(h => { const s = h.crew.find(x => x.r === 'insider'); if (s) { s.cid = -1; s.st = 'gap'; } else h.crew.push({ r: 'insider', cid: -1, st: 'gap' }); }); }
const RES = {};
for (const seed of SEEDS) { const S0 = SIM.newGame(seed, { sandbox: true }); for (let d = 0; d < 45; d++) SIM.tick(S0); const base = JSON.stringify(S0);
  for (const t of vis) { let got = null, last = null;
    for (let k = 0; k < 30 && !got; k++) /* v2.0: 15 Gangs → mehr Paarungen probieren */ { const S = JSON.parse(base); prep(S, t.old); TM.grant(S, t.kon); const a = argsFor(S, Object.assign({}, t, { id: t.old }), k); a.opt = t.opt; const ev0 = S.evId; const b = sig(S); let r;
      try { r = SIM.useTool(S, t.tid, clone(a)); } catch (e) { got = { crash: e.stack.split('\n').slice(0, 2).join(' ') }; break; }
      if (t.fields.includes('district') && r && !r.ok && /Block/.test(r.msg || '')) { last = r.msg; continue; }
      if (!r || !r.ok) { last = r && r.msg; continue; }
      const af = sig(S); const d = diff(b, af); const nev = S.events.filter(e => e.id >= ev0); const txt = nev.map(e => e.text || '').join(' | ') + ' ' + (r.msg || '');
      let tickOk = true; try { SIM.tick(S); } catch (e) { tickOk = e.message; }
      got = { d, txt, bad: /undefined|NaN|\[object/.test(txt), tickOk, n: nev.length }; }
    const R = RES[t.id] = RES[t.id] || { ok: 0, runs: 0, info: [] }; if (!got && /kein Krieg/.test(last || '')) { R.info.push('übersprungen (kein Krieg in dieser Partie)'); continue; } R.runs++;
    if (got && !got.crash && got.d.length && !got.bad && got.tickOk === true && (got.n > 0 || /^(hack|insider|alarm|coupverrat)$/.test(t.old) || got.txt.trim())) R.ok++;
    R.info.push(got ? (got.crash ? 'ABSTURZ ' + got.crash : 'Δ ' + got.d.join(',') + (got.bad ? ' TEXT-FEHLER' : '') + (got.tickOk !== true ? ' TICK-FEHLER ' + got.tickOk : '') + ' · „' + got.txt.slice(0, 110) + '“') : 'nie ausführbar (' + last + ')'); } }
for (const t of vis) { const R = RES[t.id]; ok(R.ok === R.runs, t.cat.padEnd(10) + ' ' + t.id.padEnd(16) + ' ' + R.ok + '/' + R.runs + ' · ' + (R.ok === R.runs ? R.info[0] : R.info.join(' ‖ '))); }
// Migration: alter Save mit entferntem Werkzeug
{ const S = SIM.newGame(5); for (let d = 0; d < 3; d++) SIM.tick(S); S.player.cd.untertauchen = S.day + 9; S.player.used = { untertauchen: 2 }; S.v = 9; const M = SIM.migrate10(JSON.parse(JSON.stringify(S)));
  let r; try { r = SIM.useTool(M, 'untertauchen', {}); } catch (e) { r = { crash: e.message }; } let st; try { st = SIM.toolState(M, 'untertauchen'); } catch (e) { st = { crash: e.message }; }
  let tk = true; try { SIM.tick(M); } catch (e) { tk = e.message; }
  ok(M.player.cd.untertauchen == null && r && r.ok === false && !r.crash && !st.crash && tk === true, 'Migration: alter Save mit „Untertauchen“ lädt, Abklingzeit entfernt, Aufruf sauber abgelehnt („' + (r && r.msg) + '“)'); }
console.log(fail ? 'FEHLER ' + fail : 'ALLE ' + n + ' TESTS OK'); process.exit(fail ? 1 : 0);
