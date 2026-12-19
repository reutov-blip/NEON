/* NEON/SYNDIKAT v1.5 – Gang-Chronik: Meilensteine, Ehrenhalle, Gefallenen-Gedenkstätte, Alte Rivalitäten, Auszeichnungen, Anführer-Verlauf
   und gang-interne Events (nur eigene Mitglieder). Moral (g.mor) und Zusammenhalt (g.coh) 0–100, Normalwert 50. Installiert von sim.js (install(I)). */
(function (root) {
function install(I) {
const { rnd, ri, pick, clamp, log, gname, alive, chars, repAdd, rpAdd, bio, memOk, memSet, injure, medal, money$ } = I;
const G = {};
const st = S => S.stats.v15 || (S.stats.v15 = {});
const inc = (S, k, n) => { const v = st(S); v[k] = (v[k] || 0) + (n || 1); };
const fr = c => c && c.st === 'frei';
const CHR_MAX = 60;
/* ---------- Chronik-Einträge ---------- */
function chronAdd(S, g, k, txt, ic, unique) { if (!g) return null; g.chron = g.chron || []; g.chK = g.chK || {}; if (unique) { if (g.chK[k]) return null; g.chK[k] = S.day; }
  const e = { d: S.day, k, t: txt, ic: ic || 'flag' }; g.chron.push(e); if (g.chron.length > CHR_MAX) { const i = g.chron.findIndex((x, j) => j > 0 && x.k !== 'gruendung'); g.chron.splice(i < 0 ? 1 : i, 1); } inc(S, 'chron'); return e; }
G.mile = (S, g, k, txt, ic) => { const e = chronAdd(S, g, k, txt, ic, true); if (e) { inc(S, 'mile'); if (memOk(S, 'mile' + g.id, 8)) { memSet(S, 'mile' + g.id); log(S, { text: 'Gang-Chronik der ' + gname(g.id) + ', Tag ' + S.day + ': ' + txt + '.', type: 'ruhm', color: g.color, gangs: [g.id], prio: 0, v15: 'mile' }); } } return e; };
G.note = (S, g, txt, ic) => chronAdd(S, g, 'n' + S.day + '_' + ((g.chron || []).length), txt, ic, false);
/* ---------- Auszeichnungen (gang-interne Events und Stadt-Events) ---------- */
G.award = (S, g, c, aw, ev, ic) => { if (!g || !c) return null; const e = { d: S.day, cid: c.id, nk: c.nick, aw, ev, ic: ic || 'award' }; (g.aw = g.aw || []).push(e); if (g.aw.length > 80) g.aw.shift();
  medal(S, c, 'aw', aw, ev); c.awN = (c.awN || 0) + 1; inc(S, 'award'); chronAdd(S, g, 'aw', 'Auszeichnung „' + aw + '“ für „' + c.nick + '“ (' + ev + ')', ic || 'award', false); return e; };
G.awardSum = g => { const by = {}; (g.aw || []).forEach(a => { const b = by[a.aw] || (by[a.aw] = { aw: a.aw, ic: a.ic, n: 0, who: [], last: 0, ev: a.ev }); b.n++; if (!b.who.some(w => w.cid === a.cid)) b.who.push({ cid: a.cid, nk: a.nk }); else b.who.find(w => w.cid === a.cid).x = (b.who.find(w => w.cid === a.cid).x || 1) + 1; b.last = Math.max(b.last, a.d); });
  return Object.values(by).sort((a, b) => b.n - a.n || b.last - a.last); };
/* ---------- Anführer-Verlauf ---------- */
function lhInit(S, g) { if (!g.lh) { g.lh = []; const b = S.ch[g.leader.cid]; g.lh.push({ cid: g.leader.cid, n: b ? I.fullName(b) : g.leader.name, from: g.leader.since || 0, to: null, how: '' }); } return g.lh; }
G.onSucc = (S, g, oldCid, how) => { const L = lhInit(S, g); const last = L[L.length - 1]; if (last && last.to == null) { last.to = S.day; last.how = how || (S.fate[oldCid] && S.fate[oldCid].how) || 'abgelöst'; }
  const b = S.ch[g.leader.cid]; if (last && last.cid !== g.leader.cid && S.day > 0) { mc(g, 'coh', -6); mc(g, 'mor', -3); } /* v1.5: Machtwechsel erschüttert die Gang */
  if (!last || last.cid !== g.leader.cid || last.to != null) L.push({ cid: g.leader.cid, n: b ? I.fullName(b) : g.leader.name, from: S.day, to: null, how: '' }); if (L.length > 16) L.splice(0, L.length - 16); };
/* ---------- Gefallenen-Gedenkstätte ---------- */
G.onDeath = (S, c, killer) => { const g = c && c.gang >= 0 ? S.gangs[c.gang] : null; if (!g) return; const f = { cid: c.id, n: c.nick, full: I.fullName(c), d: S.day, how: c.how || 'getötet', by: killer ? killer.nick : null, byG: killer ? killer.gang : null, role: I.roleTitle ? I.roleTitle(S, c) : c.role, kills: c.kills || 0, days: c.inGang != null ? S.day - c.inGang : null };
  (g.fallen = g.fallen || []).push(f); if (g.fallen.length > 40) g.fallen.shift(); inc(S, 'fallen'); hofUpd(S, g, c, true); };
/* ---------- Ehrenhalle (bestehende Rekorde aller Zeiten, Top 3 je Kategorie) ---------- */
const HOF = { treu: { n: 'Am längsten dabei', u: 'Tage', i: 'heart-handshake' }, kills: { n: 'Meiste Gegner erledigt', u: 'Kills', i: 'skull' }, kopf: { n: 'Meiste Kopfgelder kassiert', u: '×', i: 'crosshair' },
  ruf: { n: 'Höchster Respekt', u: 'Respekt', i: 'star' }, aw: { n: 'Meiste Auszeichnungen', u: '×', i: 'award' }, mow: { n: 'Held der Kriege', u: '× Man of the War', i: 'swords' } };
G.HOF = HOF;
function hofVal(S, c, k) { const days = c.inGang != null ? (c.st === 'tot' && c.died != null ? c.died : S.day) - c.inGang : 0;
  return k === 'treu' ? days : k === 'kills' ? (c.kills || 0) : k === 'kopf' ? (c.bty || 0) : k === 'ruf' ? Math.round(c.st === 'tot' ? Math.max(c.rep || 0, c.maxRep || 0) : (c.rep || 0)) : k === 'aw' ? (c.awN || 0) : (c.mowN || 0); }
function hofUpd(S, g, c, dead) { const H = g.hof || (g.hof = {}); Object.keys(HOF).forEach(k => { const v = hofVal(S, c, k); if (!(v > 0)) return; const L = H[k] || (H[k] = []); const ex = L.find(x => x.cid === c.id);
    if (ex) { if (v >= ex.v || (k === 'ruf' && !dead)) { ex.v = v; ex.n = c.nick; } if (dead) ex.dead = 1; } else if (L.length < 3 || v > L[L.length - 1].v) { L.push({ cid: c.id, n: c.nick, v, dead: dead ? 1 : 0 }); } L.sort((a, b) => b.v - a.v); if (L.length > 3) L.length = 3; }); }
/* v1.6: Ehrenhalle live – beim Anzeigen mit den aktuellen Mitgliedern abgleichen (lebende Mitglieder: aktueller Wert, Ehemalige/Tote: letzter Stand) */
G.hofLive = (S, g) => { const H = g.hof || {}; const out = {}; const mem = chars(S).filter(c => c.gang === g.id && c.st !== 'tot');
  Object.keys(HOF).forEach(k => { const m = {}; (H[k] || []).forEach(x => { const c = S.ch[x.cid]; const live = c && c.gang === g.id && c.st !== 'tot'; m[x.cid] = { cid: x.cid, n: c ? c.nick : x.n, v: live ? (k === 'ruf' ? hofVal(S, c, k) : Math.max(x.v, hofVal(S, c, k))) : x.v, dead: x.dead || (c && c.st === 'tot') ? 1 : 0 }; });
    mem.forEach(c => { const v = hofVal(S, c, k); if (v > 0) m[c.id] = { cid: c.id, n: c.nick, v: k === 'ruf' ? v : Math.max(v, (m[c.id] || {}).v || 0), dead: 0 }; });
    out[k] = Object.values(m).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3); }); return out; };
G.hofWeekly = S => { const byG = {}; chars(S).forEach(c => { if (c.gang >= 0 && c.st !== 'tot') (byG[c.gang] = byG[c.gang] || []).push(c); }); alive(S).forEach(g => (byG[g.id] || []).forEach(c => hofUpd(S, g, c, false))); };
/* ---------- Alte Rivalitäten ---------- */
G.onWarEnd = (S, w) => { const all = w.A.concat(w.B); all.forEach(gid => { const g = S.gangs[gid]; if (!g) return; const mine = w.A.includes(gid) ? w.A : w.B; const opp = mine === w.A ? w.B : w.A; const L = I.wL ? I.wL(w, gid) : { gain: 0, blocks: 0 };
    const res = w.winner == null ? w.result : (mine.includes(w.winner) ? 'Sieg' : 'Niederlage') + ' (' + w.result + ')'; if (w.winner != null && mine.includes(w.winner)) g.warW = (g.warW || 0) + 1;
    const r = { id: w.id, n: w.name, vs: opp.map(o => ({ g: o, n: S.gangs[o] ? S.gangs[o].name : '?' })), from: w.start, to: S.day, days: S.day - w.start, res, win: w.winner != null && mine.includes(w.winner) ? 1 : w.winner != null ? -1 : 0, gain: L.gain || 0, lost: L.blocks || 0, trib: w.trib && w.winner != null && mine.includes(w.winner) ? w.trib : '', mow: w.mow && w.mow.gang === gid ? w.mow.nick : null, goal: w.goal && w.goal.by === gid ? (w.goal.done ? 1 : -1) : 0 };
    (g.riv = g.riv || []).push(r); if (g.riv.length > 30) g.riv.shift();
    if (r.win === 1) { mc(g, 'mor', 6); mc(g, 'coh', 3); } else if (r.win === -1) { mc(g, 'mor', -7); mc(g, 'coh', -4); } else mc(g, 'mor', -2); /* v1.5: Kriegsausgang bewegt Moral & Zusammenhalt */
    if (r.win === 1) { G.mile(S, g, 'war1', 'Erster gewonnener Krieg: ' + w.name + ' gegen die ' + r.vs.map(v => v.n).join(' und '), 'swords'); if (g.warW === 5) G.mile(S, g, 'war5', 'Fünfter gewonnener Krieg (' + w.name + ')', 'swords'); if (g.warW === 10) G.mile(S, g, 'war10', 'Zehnter gewonnener Krieg (' + w.name + ')', 'crown'); } }); };
/* ---------- Meilensteine aus echten Zahlen ---------- */
const fmtN = n => n.toLocaleString('de-DE');
function mileCheck(S, g) { const cap = g.capT || 0; [[1, 'Erster eroberter Block'], [10, '10 Blocks erobert'], [25, '25 Blocks erobert'], [50, '50 Blocks erobert'], [100, '100 Blocks erobert']].forEach(([n, t]) => { if (cap >= n) G.mile(S, g, 'cap' + n, t, 'flag'); });
  [[1e6, 1e6], [1e7, 1e7], [1e8, 1e8]].forEach(([n]) => { if ((g.earnT || 0) >= n) G.mile(S, g, 'earn' + n, fmtN(n) + ' $ Schwarzgeld erwirtschaftet und gewaschen', 'coins'); });
  [[1e6], [1e7]].forEach(([n]) => { if ((g.rInc || 0) >= n) G.mile(S, g, 'rinc' + n, fmtN(n) + ' $ Umsatz mit Warenrouten', 'route'); });
  [100, 250, 500].forEach(n => { if (g.members >= n) G.mile(S, g, 'mem' + n, n + ' Mitglieder', 'users'); });
  [10, 50, 100, 250].forEach(n => { if ((g.kills || 0) >= n) G.mile(S, g, 'kill' + n, n + ' Gegner erledigt', 'skull'); });
  if (S.top1 && S.top1.g === g.id) G.mile(S, g, 'top1', 'Erstmals mächtigste Gang der Stadt', 'crown');
  const lv = I.gLvl(g); if (lv >= 3 && I.GSTUFEN) G.mile(S, g, 'lvl' + lv, 'Aufstieg zur Stufe ' + (lv + 1) + ': ' + I.GSTUFEN[lv][0], 'trending-up');
  if (I.armLegOf && I.armLegOf(S, g.id).length) G.mile(S, g, 'leg1', 'Erste legendäre Waffe im Arsenal', 'gem');
  (g.rlog || []).forEach(r => { if (r.d === S.day && r.tier === 3 && r.res === 'ok') G.mile(S, g, 'legw', 'Erste legendäre Ladung sicher angekommen: ' + r.goods, 'gem'); }); }
function heistMiles(S) { ((S.hs && S.hs.arch) || []).forEach(h => { if (h.endD !== S.day || h._c15) return; h._c15 = 1; const g = S.gangs[h.g]; if (!g) return;
  if (h.res === 'voll' || h.res === 'teil') { G.mile(S, g, 'hs1', 'Erster erfolgreicher Coup: ' + (h.tn || 'Coup') + '-Coup', 'vault'); G.mile(S, g, 'hs_' + h.k, 'Erster erfolgreicher Überfall: ' + (h.tn || h.k), 'vault'); } }); }
/* ---------- Gang-interne Events (nur eigene Mitglieder) ---------- */
const IEV = {
  init: { n: 'Initiationsritual', i: 'flame', aw: 'Blutsbruder-Abzeichen', cost: 2000, d: 'Neue Mitglieder schwören Treue: Loyalität der Neuen +8, Zusammenhalt +3.' },
  schuss: { n: 'Schießtraining', i: 'crosshair', aw: 'Scharfschützen-Abzeichen', cost: 4000, d: 'Munition kostet: Moral +3, Können der Teilnehmer steigt.' },
  poker: { n: 'Poker-Nacht', i: 'spade', aw: 'Goldenes Blatt', cost: 0, d: 'Zusammenhalt +2 – manchmal endet es im Streit.' },
  grill: { n: 'Grillfest im Hof', i: 'beef', aw: 'Grillmeister-Schürze', cost: 3000, d: 'Moral +4, Zusammenhalt +4, alle etwas loyaler.' },
  gedenk: { n: 'Gedenkfeier für die Gefallenen', i: 'flower-2', aw: 'Ehrenband der Gefallenen', cost: 2000, d: 'Zusammenhalt +5, Moral +2, die Freunde der Toten rücken zusammen.' },
  bef: { n: 'Beförderungszeremonie', i: 'badge-check', aw: 'Rangabzeichen', cost: 1500, d: 'Respekt und Loyalität des Beförderten steigen, Zusammenhalt +2.' },
  schrauber: { n: 'Schrauber-Treffen', i: 'wrench', aw: 'Goldener Schraubenschlüssel', cost: 2000, d: 'Moral +2, Zusammenhalt +1: In der Garage wird ein Wagen repariert oder getunt – manchmal fliegt ein Schraubenschlüssel.' },
  box: { n: 'Boxturnier', i: 'dumbbell', aw: 'Goldener Handschuh', cost: 1500, d: 'Moral +3, Zusammenhalt +1, blaue Augen inklusive.' },
  sieg: { n: 'Siegesfeier', i: 'party-popper', aw: 'Siegerorden', cost: 3000, d: 'Nach einem gewonnenen Krieg: Moral +5, Respekt +1.' }
};
G.IEV = IEV;
/* Update 2 (Punkt 12): Das „Interne Straßenrennen“ ist durch das Schrauber-Treffen ersetzt. Der alte Schlüssel bleibt nur als unsichtbarer Eintrag für alte Spielstände (Anzeige von g.iev.last) – er wird nie mehr ausgewürfelt. */
Object.defineProperty(IEV, 'rennen', { value: { n: 'Internes Straßenrennen', i: 'flag', aw: 'Asphalt-Krone', cost: 0, d: 'Abgeschafft (Update 2) – ersetzt durch das Schrauber-Treffen.', alt: 1 }, enumerable: false });
const SCHR = {
  rep: [(n, b) => ' Wieder flott: ' + n + ' von „' + b + '“.', (n, b) => ' Läuft wieder rund: ' + n + ' von „' + b + '“ – die ganze Nacht Öl unter den Fingernägeln.', (n, b) => ' So gut wie neu: ' + n + ' von „' + b + '“ bekommt neue Stoßdämpfer und einen neuen Kühler.', (n, b) => ' Ausgebeult und neu gelackt: ' + n + ' von „' + b + '“ sieht aus, als wäre nie etwas passiert.'],
  m: [(n, b) => ' Turbo nachgerüstet: ' + n + ' von „' + b + '“ hat jetzt mehr Druck.', (n, b) => ' Chiptuning bis Sonnenaufgang – ' + n + ' von „' + b + '“ legt ein paar PS zu.', (n, b) => ' Neuer Auspuff, neue Ansaugung: ' + n + ' von „' + b + '“ klingt jetzt wie ein Gewitter.'],
  f: [(n, b) => ' Neues Gewindefahrwerk für ' + n + ' von „' + b + '“: tiefer, härter, schneller in der Kurve.', (n, b) => ' Sportfahrwerk eingebaut: ' + n + ' von „' + b + '“ liegt jetzt wie ein Brett.', (n, b) => ' Bessere Bremsen, breitere Reifen: ' + n + ' von „' + b + '“ hält die Spur.'],
  o: [(n, b) => ' Neue Felgen und Neonleisten für ' + n + ' von „' + b + '“.', (n, b) => ' Frischer Lack, getönte Scheiben: ' + n + ' von „' + b + '“ glänzt wie frisch vom Band.', (n, b) => ' Airbrush auf der Motorhaube: ' + n + ' von „' + b + '“ trägt jetzt das Zeichen der Gang.'],
  pol: [(n, b) => ' ' + n + ' von „' + b + '“ wird poliert, bis man sich darin spiegeln kann.', (n, b) => ' An ' + n + ' von „' + b + '“ gibt es nichts mehr zu verbessern – also wird gewachst und gefachsimpelt.'],
  leer: [() => ' Keiner hat einen eigenen Wagen, also zerlegen alle gemeinsam einen Motor vom Schrottplatz.', () => ' Es gibt Bier, Ölflecken und Benzingespräche bis tief in die Nacht.', () => ' Am Ende steht ein Motor auf dem Tisch, der zu keinem Auto passt. Alle sind trotzdem zufrieden.'],
  zoff: [(a, b) => ' Dann fliegt ein Schraubenschlüssel: „' + a + '“ und „' + b + '“ geraten über die richtige Zündkerze aneinander.', (a, b) => ' „' + a + '“ wirft „' + b + '“ vor, den Motor ruiniert zu haben – die beiden reden seitdem nicht mehr miteinander.', (a, b) => ' Streit um den besten Platz auf der Hebebühne: „' + a + '“ und „' + b + '“ müssen getrennt werden.'],
  aua: [a => ' „' + a + '“ holt sich dabei ein blaues Auge.', a => ' „' + a + '“ landet mit einer Platzwunde beim Arzt.']
};
const sp = (S, L, ...a) => pick(S, L)(...a);
const hurtM = (S, g, c) => { if (c && c.st === 'frei' && g.leader.cid !== c.id) g.members = Math.max(1, g.members - 1); }; /* Verletzte zählen erst nach der Rückkehr wieder */
const mc = (g, k, v) => { g[k] = clamp((g[k] == null ? 50 : g[k]) + v, 0, 100); };
function ievRun(S, g, force) { const d = S.day; const mem = chars(S).filter(c => c.gang === g.id && fr(c) && c.role !== 'boss' && !c.hs); if (mem.length < 3) return null;
  const fresh = mem.filter(c => c.inGang != null && d - c.inGang < 30); const promo = mem.filter(c => (c.car || []).some(x => d - x[0] < 20 && /Befördert|Rang|Aufstieg|Bezirkschef|Rechte Hand/.test(x[1])));
  const deadF = (g.fallen || []).filter(f => d - f.d < 20); const won = (g.riv || []).some(r => r.win === 1 && d - r.to < 15);
  const opts = []; if (won) opts.push('sieg', 'sieg'); if (deadF.length) opts.push('gedenk', 'gedenk'); if (promo.length) opts.push('bef'); if (fresh.length >= 2) opts.push('init'); opts.push('schuss', 'poker', 'grill', 'schrauber', 'box');
  if (force === 'rennen') force = 'schrauber'; /* Update 2: altes Rennen → Schrauber-Treffen */ const okF = force && IEV[force] && ({ sieg: won, gedenk: deadF.length > 0, bef: promo.length > 0, init: fresh.length >= 2 }[force] !== false); const k = okF ? force : pick(S, opts); /* Vorbedingungen gelten auch für erzwungene Events */ const E = IEV[k]; const best = (arr, f) => arr.slice().sort((a, b) => f(b) - f(a))[0]; const rr = () => rnd(S) * 40;
  const cost = Math.min(E.cost, Math.max(0, Math.round(g.money * 0.05))); if (cost) { g.money -= cost; I.led(S, g, 'Gang-Event: ' + E.n, -cost, true); }
  let c = null, extra = '';
  if (k === 'init') { fresh.slice(0, 5).forEach(x => { x.tr.loyal = clamp(x.tr.loyal + 8, 0, 100); }); mc(g, 'coh', 3); c = best(fresh, x => x.tr.loyal + x.rep / 10 + rr()); }
  else if (k === 'schuss') { const T = mem.slice(0, 8); T.forEach(x => rpAdd(x, 1.5)); mc(g, 'mor', 3); c = best(T, x => x.tr.grausam + (x.kills || 0) * 5 + rr()); }
  else if (k === 'poker') { mc(g, 'coh', 2); c = best(mem.slice(0, 10), x => x.tr.gier + x.tr.charisma / 2 + rr()); if (rnd(S) < 0.15) { const l = pick(S, mem.filter(x => x !== c)); if (l) { l.tr.loyal = clamp(l.tr.loyal - 10, 0, 100); mc(g, 'mor', -2); extra = ' „' + l.nick + '“ verliert alles und wirft wütend den Tisch um.'; } } }
  else if (k === 'grill') { mc(g, 'mor', 4); mc(g, 'coh', 4); mem.slice(0, 30).forEach(x => { x.tr.loyal = clamp(x.tr.loyal + 2, 0, 100); }); c = best(mem, x => x.tr.charisma + rr()); }
  else if (k === 'gedenk') { const f = deadF[deadF.length - 1]; mc(g, 'coh', 5); mc(g, 'mor', 2); const fd = S.ch[f.cid]; const fs = mem.filter(x => fd && (fd.friends || []).includes(x.id)); fs.forEach(x => { x.tr.loyal = clamp(x.tr.loyal + 5, 0, 100); }); c = fs[0] || best(mem, x => x.tr.loyal + rr()); extra = ' Zu Ehren von „' + f.n + '“.'; }
  else if (k === 'bef') { c = pick(S, promo); repAdd(S, c, 10, 'Beförderungszeremonie'); c.tr.loyal = clamp(c.tr.loyal + 6, 0, 100); mc(g, 'coh', 2); }
  else if (k === 'schrauber') { mc(g, 'mor', 2); mc(g, 'coh', 1); c = best(mem.slice(0, 10), x => (x.rl === 'fahrer' ? 25 : 0) + x.tr.ehrgeiz / 2 + x.tr.loyal / 4 + rr()); /* Update 2: Schrauber-Treffen statt internem Straßenrennen */
    const AO = I.autosOf, CAT = I.CAT || {}; const L = []; if (AO && I.cxOf) mem.forEach(x => AO(x).forEach(kk => { const it = CAT[kk]; if (!it) return; const X = x.cx && x.cx[kk]; L.push({ x, kk, it, z: X && X.z != null ? X.z : 1 }); }));
    if (L.length) { L.sort((a, b) => a.z - b.z); const T0 = L[0].z < 0.85 ? L[0] : pick(S, L); const b = T0.x, X = I.cxOf(S, b, T0.kk), nm = T0.it.name; let how;
      if (X.z < 0.85) { X.z = Math.min(1, X.z + 0.15 + rnd(S) * 0.15); how = sp(S, SCHR.rep, nm, b.nick); inc(S, 'schr_rep'); }
      else { const TM = I.TUNE_MAX || 3; const P = (T0.it.cls === 'Fahrrad' ? ['f', 'o'] : ['m', 'f', 'o']).filter(q => (X[q] || 0) < TM); /* Fahrräder: kein Motor-Tuning */ /* Ultra-Luxus und Flugwagen tunt keine Hinterhof-Garage */
        if (P.length && !T0.it.ultra && T0.it.cls !== 'Flugwagen') { const q = pick(S, P); X[q] = (X[q] || 0) + 1; how = sp(S, SCHR[q], nm, b.nick); inc(S, 'schr_tune'); }
        else { X.z = Math.min(1, X.z + 0.05); how = sp(S, SCHR.pol, nm, b.nick); inc(S, 'schr_pol'); } }
      b.tr.loyal = clamp(b.tr.loyal + 2, 0, 100); if (b !== c) bio(S, b, 'Schrauber-Treffen der ' + g.name + ':' + how); extra = how; }
    else extra = sp(S, SCHR.leer);
    if (rnd(S) < 0.08) { const pool = mem.filter(x => x !== c); const a = pick(S, pool); const o = a && pick(S, pool.filter(x => x !== a)); if (a && o) { a.tr.loyal = clamp(a.tr.loyal - 5, 0, 100); o.tr.loyal = clamp(o.tr.loyal - 3, 0, 100); mc(g, 'coh', -2); extra += sp(S, SCHR.zoff, a.nick, o.nick); inc(S, 'schr_zoff');
      if ((a.friends || []).includes(o.id)) { a.friends = a.friends.filter(z => z !== o.id); o.friends = (o.friends || []).filter(z => z !== a.id); } bio(S, a, 'Streit mit „' + o.nick + '“ beim Schrauber-Treffen.'); if (rnd(S) < 0.35) { hurtM(S, g, o); injure(S, o, ri(S, 2, 4), 'Prügelei beim Schrauber-Treffen'); extra += sp(S, SCHR.aua, o.nick); } } } }
  else if (k === 'box') { mc(g, 'mor', 3); mc(g, 'coh', 1); c = best(mem.slice(0, 12), x => x.tr.grausam + x.tr.ehrgeiz / 2 + rr()); if (rnd(S) < 0.3) { const l = pick(S, mem.filter(x => x !== c)); if (l) { hurtM(S, g, l); injure(S, l, ri(S, 2, 4), 'Boxturnier'); } } }
  else if (k === 'sieg') { mc(g, 'mor', 5); g.respect = clamp(g.respect + 1, 0, 100); c = best(mem, x => x.rep + (x.kills || 0) * 15 + rr()); }
  if (!c) return null; if (k !== 'bef') repAdd(S, c, 6, E.n); c.tr.loyal = clamp((c.tr.loyal || 50) + 3, 0, 100); bio(S, c, E.n + ': erhält die Auszeichnung „' + E.aw + '“.');
  G.award(S, g, c, E.aw, E.n, E.i); g.iev = g.iev || { n: 0 }; g.iev.n++; g.iev.last = { k, d, cid: c.id }; inc(S, 'iev'); inc(S, 'iev_' + k);
  if (memOk(S, 'iev', 2)) { memSet(S, 'iev'); log(S, { text: E.n + ' bei den ' + gname(g.id) + ': „' + c.nick + '“ erhält die Auszeichnung „' + E.aw + '“.' + extra, type: 'ruhm', color: g.color, gangs: [g.id], cid: c.id, prio: 0, iev: k, v15: 'iev' }); }
  return { k, c }; }
G.ievRun = ievRun;
/* ---------- Tageslauf ---------- */
/* v1.5: Moral & Zusammenhalt folgen dem Alltag – Gebietsgewinne/-verluste, Gefallene, leere Kasse (alle 2 Tage, moderat) */
function moodTick(S, g) { const own = I.owned ? I.owned(S, g.id).length : 0; const nf = (g.fallen || []).length ? g.fallen[g.fallen.length - 1].d : -1; const M = g.mood || (g.mood = { own, fd: nf, fn: (g.fallen || []).length });
  const dOwn = own - M.own; if (dOwn) mc(g, 'mor', Math.max(-5, Math.min(4, dOwn * 1.2)));
  const fn = (g.fallen || []).length; const dead = Math.max(0, fn - M.fn) + (fn >= 40 && nf !== M.fd ? 1 : 0); if (dead) { mc(g, 'mor', -Math.min(4, dead * 0.8)); if (dead >= 3) mc(g, 'coh', -1); }
  if (g.money < 0) { mc(g, 'mor', -2); mc(g, 'coh', -1); } else if (g.income > 0 && g.money > g.income * 20) mc(g, 'mor', 0.5);
  M.own = own; M.fn = fn; M.fd = nf; }
G.daily = S => { const d = S.day; heistMiles(S);
  alive(S).forEach(g => { lhInit(S, g); if (!g.chK || !g.chK.gruendung) chronAdd(S, g, 'gruendung', 'Gründung der ' + g.name + (g.founder ? ' durch „' + g.founder + '“' : ''), 'flag', true);
    if (g.mor == null) g.mor = 50; if (g.coh == null) g.coh = 50; if (d % 2 === 0) { g.mor += (50 - g.mor) * 0.03; g.coh += (50 - g.coh) * 0.02; moodTick(S, g); }
    if ((d + g.id) % 3 === 0) mileCheck(S, g);
    g.iev = g.iev || { next: d + ri(S, 8, 30), n: 0 }; if (g.iev.next == null) g.iev.next = d + ri(S, 8, 30);
    if (d >= g.iev.next) { g.iev.next = d + ri(S, 22, 38); if (!(S.evs && S.evs.td === d && (S.evs.tg || []).includes(g.id))) ievRun(S, g); } });
  if (d % 7 === 3) G.hofWeekly(S); };
G.migrate = S => { (S.gangs || []).forEach(g => { if (g.mor == null) g.mor = 50; if (g.coh == null) g.coh = 50; if (g.iev && g.iev.next == null) g.iev.next = S.day + ri(S, 5, 25);
  /* alte Medaillen/Trophäen werden zu Auszeichnungen der Chronik */
  if (!g._aw15) { g._aw15 = 1; chars(S).forEach(c => { (c.med || []).forEach(m => { if (m.g === g.id && m.t !== 'aw') (g.aw = g.aw || []).push({ d: m.d, cid: c.id, nk: c.nick, aw: m.n, ev: m.src && I.evName ? I.evName(m.src) : 'Gang-Event', ic: 'award' }); }); }); if (g.aw) { g.aw.sort((a, b) => a.d - b.d); if (g.aw.length > 80) g.aw = g.aw.slice(-80); } } }); };
return G;
}
const M = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.NS_GCHRON = M;
})(typeof window !== 'undefined' ? window : globalThis);
