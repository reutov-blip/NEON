/* NEON/SYNDIKAT v1.5 „Ären-Update“: 20 Ären à 50 Tage (Zyklus ab Tag 1000), Paten-Dekrete, Paten-Audienzen (v1.6 statt Tribunal), Kompromat, Kriegsziele, Großprojekte, Paten-Entscheidungen.
   (v1.3-Dynastien, Ambitionen und Ruhm sind entfernt.) Wird von sim.js mit internen Helfern installiert (install(I)) – läuft in Node und im Browser.
   Alle Effekte moderat, alle Meldungen nur über echte Ereignisse. */
(function (root) {
function install(I) {
const { rnd, ri, rr, pick, clamp, log, gname, alive, chars, cell, owned, quarterOf, poiName, warBetween, addTen, strength, fullName, killChar, fate,
  splinter, endWar, chrRuf, repAdd, memOk, memSet, bio, rCar, money$, neigh, activeWars, wL, gLvl, pushDec, injure } = I;
const P = {};
const CH = (S, id) => (id != null ? S.ch[id] : null);
const boss = (S, g) => CH(S, g.leader.cid);
const st = S => { const v = S.stats.v13 || (S.stats.v13 = {}); return v; };
const inc = (S, k, n) => { const v = st(S); v[k] = (v[k] || 0) + (n || 1); };
const fr = c => c && c.st === 'frei';
const GC = () => (I.gchF && I.gchF()) || null; /* Gang-Chronik (gchron.js) */

/* =================== Ären (v1.5): 20 × 50 Tage, danach beginnt der Zyklus von vorn =================== */
/* fx-Schlüssel (Anteile, 0,1 = +10 %): inc Einkommen · rec Zulauf · cv Konvoi-Warenwert · cvBuy Wareneinkauf · cvN Konvoi-Planung · coup Coup-Beute · heistN Coup-Planung
   lux Luxus-Nachfrage · arms Waffenpreise · raid Razzia-Risiko · bribe Schmiergeld-Kosten · bribeN Bestechungsversuche · hosp Krankenhauszeit · bounty Kopfgeld-Risiko
   ten Spannungsaufbau · def Verteidigung · upkeep Unterhalt · verrat Überläufer-Risiko · heat Hitze pro Tag (absolut) · peace Friedensbereitschaft (absolut) */
const ERA_LEN = 50, ERA_CYC = 1000;
const DISC = { revier: 'Blocks erobern', schmuggel: 'Warenrouten fahren', krieg: 'Kämpfe & Kriege gewinnen', korrupt: 'Polizei & Beamte schmieren', geschaeft: 'Geschäfte betreiben', coup: 'Coups & Konvoi-Überfälle',
  drogen: 'Drogenblocks halten', ruhe: 'Wenig Hitze, kein Krieg', luxus: 'Sehr seltene Ware & Promis', waffen: 'Waffen kaufen', pakt: 'Bündnisse & Pakte halten', rekrut: 'Mitglieder anwerben' };
P.DISC = DISC;
const ERAS = [
  { k: 'strasse', n: 'Straßenära', s: 'Reviere werden mit Pistolen und Fäusten verteilt.', disc: 'revier', fx: { rec: 0.08, ten: 0.1, coup: -0.1, lux: -0.25 }, noArm: ['mg', 'sniper'], fav: { rec: 0.08, def: 0.05 },
    ch: { n: 'Bandenkrieg-Fieber', days: 6, shot: 'fieber', fx: { ten: 0.25 }, d: 'Spannung +10 zwischen allen Nachbarn, 6 Tage lang baut sich Spannung deutlich schneller auf.' } },
  { k: 'prohib', n: 'Prohibition', s: 'Was verboten ist, wird kostbar – Schmuggler werden reich.', disc: 'schmuggel', fx: { cv: 0.1, cvN: 0.3, raid: 0.15, heat: 0.1 }, fav: { cv: 0.08, inc: 0.03 },
    ch: { n: 'Zoll-Blockade', days: 12, fx: { cvBuy: 0.5, cv: 1.0 }, d: '12 Tage: Schmuggelware kostet massiv mehr im Einkauf und verkauft sich doppelt so teuer.' } },
  { k: 'blut', n: 'Blutvergießen', s: 'Die Straßen färben sich rot – wer kämpft, wird gefürchtet.', disc: 'krieg', fx: { ten: 0.2, rec: 0.05, coup: -0.1, peace: -0.03 }, fav: { def: 0.08, rec: 0.06 },
    ch: { n: 'Bandenkrieg', days: 10, fx: { hosp: -0.5, arms: -0.3, bounty: 1.0 }, d: '10 Tage: Krankenhauszeiten halbiert, Waffen deutlich billiger – aber doppeltes Kopfgeld-Risiko.' } },
  { k: 'korrupt', n: 'Korruption', s: 'Jeder hat seinen Preis – und wer zahlt, regiert.', disc: 'korrupt', fx: { bribeN: 0.6, heat: -0.15, bribe: 0.2 }, fav: { raid: -0.35, inc: 0.03 },
    ch: { n: 'Polizeistreik', days: 10, fx: { raid: -0.85, bribe: 1.0 }, d: '10 Tage: kaum Razzien, aber Schmiergeld für Schutz kostet das Doppelte.' } },
  { k: 'wunder', n: 'Wirtschaftswunder', s: 'Die Stadt boomt, und die Unterwelt verdient mit.', disc: 'geschaeft', fx: { inc: 0.06, ten: -0.1, rec: -0.08 }, fav: { inc: 0.05 },
    ch: { n: 'Steuerfahndung', days: 8, fx: { inc: -0.08, heat: 0.2 }, d: '8 Tage: Steuerfahnder in jedem Hinterzimmer – Einkommen leicht niedriger, Hitze +0,2 pro Tag.' } },
  { k: 'diebe', n: 'Ära der Meisterdiebe', s: 'Tresore, Goldzüge, Kunsttransporte – die Zeit der großen Coups.', disc: 'coup', fx: { coup: 0.2, heistN: 0.4, raid: 0.1 }, fav: { coup: 0.1, raid: -0.15 },
    ch: { n: 'Großfahndung', days: 0, fx: { heat: 0.1 }, d: 'Die ganze Ära: Sonderkommissionen jagen jeden Coup – Hitze +0,1 pro Tag für alle.' } },
  { k: 'rausch', n: 'Rauschzeit', s: 'Neue Drogen fluten die Clubs – das schnelle Geld macht die Straßen heiß.', disc: 'drogen', fx: { lux: 0.4, inc: 0.03, heat: 0.25 }, fav: { inc: 0.04, rec: 0.05 },
    ch: { n: 'Drogenschwemme', days: 6, shot: 'drogen', fx: { raid: 0.2 }, d: 'Drei Blocks bringen 6 Tage dreifaches Einkommen – dafür spürbar mehr Razzien.' } },
  { k: 'stille', n: 'Stille Jahre', s: 'Die Stadt atmet durch. Wer leise bleibt, wird groß.', disc: 'ruhe', fx: { peace: 0.04, heat: -0.25, coup: -0.1, rec: -0.05 }, fav: { inc: 0.04, upkeep: -0.06 },
    ch: { n: 'Razzien-Chaos', days: 10, shot: 'razzia', fx: { raid: 0.8 }, d: '10 Tage Razzien-Chaos: Die Polizei räumt auf – Razzia-Risiko massiv höher, die drei heißesten Gangs Hitze +15.' } },
  { k: 'glamour', n: 'Neon-Glamour', s: 'Champagner, Promis, Blitzlicht – Luxus ist Macht.', disc: 'luxus', fx: { lux: 0.3, cv: 0.05, heat: 0.1 }, fav: { cv: 0.06, rec: 0.06 },
    ch: { n: 'Klatschpresse', days: 0, fx: { bribe: 0.25 }, d: 'Die ganze Ära: Paparazzi überall – Schmiergeld kostet deutlich mehr.' } },
  { k: 'ruesten', n: 'Wettrüsten', s: 'Wer die besten Waffen hat, setzt die Regeln.', disc: 'waffen', fx: { arms: -0.15, ten: 0.1, inc: -0.03 }, fav: { def: 0.08, arms: -0.05 },
    ch: { n: 'Waffenembargo', days: 12, fx: { arms: 0.4 }, d: '12 Tage: Embargo – Waffen beim Händler deutlich teurer.' } },
  { k: 'landnahme', n: 'Landnahme', s: 'Die Grenzen der Viertel werden neu gezogen.', disc: 'revier', fx: { ten: 0.15, rec: 0.08, inc: -0.03 }, fav: { def: 0.06, inc: 0.03 },
    ch: { n: 'Grenzkonflikte', days: 10, shot: 'fieber', fx: { ten: 0.3 }, d: 'Spannung +10 zwischen allen Nachbarn, 10 Tage lang Spannungsaufbau deutlich höher.' } },
  { k: 'container', n: 'Ära der Container', s: 'Der Hafen ist das Herz der Stadt – und der Schmuggel ihr Blut.', disc: 'schmuggel', fx: { cv: 0.08, cvN: 0.2, cvBuy: 0.1 }, fav: { cv: 0.08, raid: -0.1 },
    ch: { n: 'Hafenstreik', days: 8, fx: { cvN: -0.7 }, d: '8 Tage: Die Hafenarbeiter streiken – kaum neue Warenrouten.' } },
  { k: 'syndikate', n: 'Ära der Syndikate', s: 'Wer Bündnisse schmiedet und Geschäfte führt, gewinnt.', disc: 'pakt', fx: { peace: 0.04, inc: 0.03, ten: -0.15, rec: -0.08 }, fav: { inc: 0.04, def: 0.04 },
    ch: { n: 'Verräterjagd', days: 10, fx: { ten: 0.2, verrat: 0.3 }, d: '10 Tage: Misstrauen überall – Spannungsaufbau spürbar höher, Überläufer-Risiko deutlich höher.' } },
  { k: 'fieber', n: 'Straßenfieber', s: 'Jeder Junge im Viertel will dazugehören.', disc: 'rekrut', fx: { rec: 0.15, upkeep: 0.05, inc: -0.03 }, fav: { rec: 0.08, def: 0.04 },
    ch: { n: 'Ausgangssperre', days: 10, fx: { rec: -0.3, cvN: -0.4 }, d: '10 Tage: Ausgangssperre – Zulauf deutlich niedriger, weniger Warenrouten.' } },
  { k: 'krypto', n: 'Krypto-Rausch', s: 'Geld wird digital – und verschwindet in dunklen Kanälen.', disc: 'geschaeft', fx: { inc: 0.05, coup: 0.1, heat: 0.15 }, fav: { inc: 0.05 },
    ch: { n: 'Börsencrash', days: 5, shot: 'crash', fx: { inc: -0.05 }, d: 'Jede Gang verliert einen kleinen Teil ihrer Kasse, 5 Tage lang etwas weniger Einkommen.' } },
  { k: 'faust', n: 'Eiserne Faust', s: 'Ein neuer Polizeichef räumt auf. Wer auffällt, fällt.', disc: 'ruhe', fx: { raid: 0.3, heat: -0.2, bribe: -0.2 }, fav: { raid: -0.3, upkeep: -0.05 },
    ch: { n: 'Ausnahmezustand', days: 0, fx: { rec: -0.1, raid: 0.1 }, d: 'Die ganze Ära: Ausnahmezustand – Zulauf leicht niedriger, Razzia-Risiko noch leicht höher.' } },
  { k: 'vendetta', n: 'Vendetta', s: 'Jede alte Rechnung wird jetzt beglichen.', disc: 'krieg', fx: { ten: 0.2, hosp: -0.15, bounty: 0.5, peace: -0.02 }, fav: { def: 0.06, rec: 0.05 },
    ch: { n: 'Blutfehde', days: 8, shot: 'fehde', fx: { ten: 0.2 }, d: 'Spannung +10 zwischen allen verfeindeten Gangs, 8 Tage Spannungsaufbau spürbar höher.' } },
  { k: 'stars', n: 'Ära der Stars', s: 'Promis machen Gangs berühmt – und berüchtigt.', disc: 'luxus', fx: { lux: 0.2, inc: 0.04, bribe: 0.15 }, fav: { rec: 0.06, inc: 0.03 },
    ch: { n: 'Skandalwelle', days: 10, fx: { heat: 0.2 }, d: '10 Tage: Skandale am laufenden Band – Hitze +0,2 pro Tag für alle.' } },
  { k: 'schwarzmarkt', n: 'Goldene Jahre des Schwarzmarkts', s: 'Waffen und Ware fließen frei – der Markt kennt keine Grenzen.', disc: 'waffen', fx: { arms: -0.15, cv: 0.05, raid: 0.05 }, fav: { arms: -0.05, cv: 0.05 },
    ch: { n: 'Hafen-Razzien', days: 0, fx: { raid: 0.1 }, d: 'Die ganze Ära: Zoll und Polizei kontrollieren den Hafen – Razzia-Risiko leicht höher.' } },
  { k: 'legenden', n: 'Ära der Legenden', s: 'Am Ende des Zyklus will jede Gang Geschichte schreiben.', disc: 'coup', fx: { coup: 0.15, heistN: 0.3, ten: 0.1 }, fav: { coup: 0.08, rec: 0.05 },
    ch: { n: 'Götterdämmerung', days: 0, fx: { ten: 0.1, upkeep: 0.05 }, d: 'Die ganze Ära: Endzeitstimmung – Spannungsaufbau leicht höher, Unterhalt leicht höher.' } }
];
P.ERAS = ERAS; P.ERA_LEN = ERA_LEN; P.ERA_CYC = ERA_CYC;
const FXN = { inc: 'Einkommen', rec: 'Zulauf', cv: 'Konvoi-Warenwert', cvBuy: 'Wareneinkauf', cvN: 'Warenrouten', coup: 'Coup-Beute', heistN: 'Coup-Planung', lux: 'Luxus-Nachfrage', arms: 'Waffenpreise',
  raid: 'Razzia-Risiko', bribe: 'Schmiergeld', bribeN: 'Bestechungen', hosp: 'Krankenhauszeit', bounty: 'Kopfgeld-Risiko', ten: 'Spannungsaufbau', def: 'Verteidigung', upkeep: 'Unterhalt', verrat: 'Überläufer-Risiko', heat: 'Hitze/Tag', peace: 'Friedensbereitschaft' };
P.FXN = FXN;
/* gut für die Gangs, wenn der Wert steigt? (für Farbe in der UI) */
const FX_UP = { inc: 1, rec: 1, cv: 1, cvN: 1, coup: 1, heistN: 1, lux: 1, def: 1, bribeN: 1, peace: 1, cvBuy: 0, arms: 0, raid: 0, bribe: 0, hosp: 0, bounty: 0, ten: 0, upkeep: 0, verrat: 0, heat: 0 };
P.FX_UP = FX_UP;
P.fxTxt = (k, v) => k === 'heat' ? FXN.heat + ' ' + (v > 0 ? '+' : '−') + String(Math.abs(Math.round(v * 100) / 100)).replace('.', ',') : k === 'peace' ? FXN.peace + ' ' + (v > 0 ? '+' : '−') + Math.round(Math.abs(v) * 100) + ' Pkt.' : FXN[k] + ' ' + I.stW(v * 100) + (v > 0 ? ' höher' : ' niedriger'); /* Update 3: Worte statt Prozent */
P.fxGood = (k, v) => (v > 0) === !!FX_UP[k];
const eraIdx = d => Math.floor((Math.max(0, d) % ERA_CYC) / ERA_LEN);
function eraInit(S) { if (!S.era || S.era.v !== 15) { const old = S.era; const n = Math.floor(S.day / ERA_LEN);
    S.era = { v: 15, i: eraIdx(S.day), n, cyc: Math.floor(S.day / ERA_CYC), start: n * ERA_LEN, next: (n + 1) * ERA_LEN, cr: null, h: old && old.h ? old.h.filter(h => h.v === 15) : [], sc: {}, fav: [], dec: null, decAsk: 0, decH: old && old.decH ? old.decH : [] }; }
  return S.era; }
P.eraInit = eraInit;
P.era = S => ERAS[eraInit(S).i];
P.eraLeft = S => Math.max(0, eraInit(S).next - S.day);
P.crOn = S => { const E = eraInit(S); return E.cr && E.cr.until > S.day ? E.cr : null; };

/* =================== Paten-Dekrete (1 je Ära, endet mit der Ära) =================== */
const DEKRET = {
  omerta: { n: 'Omertà', i: 'lock', s: 'Wer redet, stirbt. Verräter werden härter bestraft.', fx: { verrat: -0.5, rec: -0.08 } },
  steuer: { n: 'Steueroase', i: 'piggy-bank', s: 'Die Abgaben der Gangs sinken – doch die Wachen werden nachlässig.', fx: { upkeep: -0.1, def: -0.08 } },
  waffenruhe: { n: 'Waffenruhe des Paten', i: 'heart-handshake', s: 'Der Pate wünscht Frieden. Wer zuerst schießt, verliert Gesicht.', fx: { peace: 0.05, ten: -0.15, coup: -0.1, rec: -0.05 } },
  jagd: { n: 'Freie Jagd', i: 'crosshair', s: 'Die Straße gehört den Starken. Ärzte stehen bereit, die Polizei auch.', fx: { ten: 0.15, hosp: -0.2, raid: 0.15 } },
  hafen: { n: 'Offener Hafen', i: 'anchor', s: 'Die Zöllner schauen weg – Schmuggel lohnt sich, die Straßen werden heißer.', fx: { cv: 0.08, cvN: 0.2, heat: 0.1 } },
  schutz: { n: 'Schutzpakt mit dem Präsidium', i: 'shield', s: 'Weniger Razzien – aber jeder Beamte will seinen Anteil.', fx: { raid: -0.3, bribe: 0.3 } },
  rekrut: { n: 'Rekrutierungsoffensive', i: 'user-plus', s: 'Jede Gang darf werben – die Löhne steigen.', fx: { rec: 0.12, upkeep: 0.06 } },
  monopol: { n: 'Waffenmonopol', i: 'swords', s: 'Der Pate kontrolliert den Waffenhandel: billigere Waffen, mehr Hitze.', fx: { arms: -0.15, heat: 0.1 } },
  amnestie: { n: 'Geldwäsche-Amnestie', i: 'banknote', s: 'Schwarzgeld wird weiß – aber die Fahnder notieren jeden Namen.', fx: { inc: 0.04, heat: 0.15 } },
  kopfgeld: { n: 'Kopfgeld-Verbot', i: 'ban', s: 'Keine Kopfgelder mehr – Kopfgeldjäger suchen sich Coups.', fx: { bounty: -0.6, coup: -0.08 } },
  ehre: { n: 'Ehrenkodex', i: 'scale', s: 'Treue vor Profit: weniger Verrat, mehr Verhandlungen, weniger Gewinn.', fx: { verrat: -0.3, peace: 0.03, inc: -0.03 } },
  kriegsrecht: { n: 'Kriegsrecht der Unterwelt', i: 'castle', s: 'Jede Gang befestigt ihr Revier – das kostet.', fx: { def: 0.1, ten: 0.1, upkeep: 0.05 } }
};
P.DEKRET = DEKRET;
P.dekret = S => { const E = eraInit(S); return E.dec && DEKRET[E.dec.k] ? Object.assign({ k: E.dec.k, d: E.dec.d }, DEKRET[E.dec.k]) : null; };
function dekretSet(S, k, auto) { const E = eraInit(S); if (!DEKRET[k]) return null; E.dec = { k, d: S.day, auto: auto ? 1 : 0 }; E.decH = (E.decH || []).concat({ k, n: DEKRET[k].n, era: ERAS[E.i].n, d: S.day }).slice(-12); inc(S, 'dekret'); fxBump();
  log(S, { text: 'Paten-Dekret für die ' + ERAS[E.i].n + ': „' + DEKRET[k].n + '“ – ' + DEKRET[k].s + ' (' + Object.keys(DEKRET[k].fx).map(x => P.fxTxt(x, DEKRET[k].fx[x])).join(', ') + '; gilt bis Tag ' + E.next + ').', type: 'stadt', color: '#e9b44c', gangs: [], prio: 2, v15: 'dekret' }); return E.dec; }
P.dekretSet = dekretSet;

/* =================== Effekt-Summe: Ära + Chaos-Phase + Dekret + Ära-Favorit + Großprojekte + Gang-Buffs =================== */
let FXV = 0; const fxBump = () => { FXV++; }; P.fxBump = fxBump;
let FXC = { S: null, day: -1, v: -1, g: {} };
function fxGlob(S) { const E = eraInit(S); const o = {}; const add = fx => { for (const k in fx) o[k] = (o[k] || 0) + fx[k]; }; add(ERAS[E.i].fx); const cr = P.crOn(S); if (cr && cr.fx) add(cr.fx); if (E.dec && DEKRET[E.dec.k]) add(DEKRET[E.dec.k].fx); return o; }
function fxGang(S, g) { const o = Object.assign({}, FXC.glob); const add = fx => { for (const k in fx) o[k] = (o[k] || 0) + fx[k]; }; const E = S.era;
  if (E && E.fav && E.fav.includes(g.id)) add(ERAS[E.i].fav || {});
  (S.proj || []).forEach(p => { if (p.st === 'fertig' && p.g === g.id && PROJ[p.k] && PROJ[p.k].fx) { const c = cell(S, p.x, p.y); if (c && c.owner === g.id) add(PROJ[p.k].fx); } });
  (g.pb || []).forEach(b => { if (b.until > S.day) o[b.k] = (o[b.k] || 0) + b.v; });
  return o; }
P.fx = (S, g, k) => { if (FXC.S !== S || FXC.day !== S.day || FXC.v !== FXV) { FXC = { S, day: S.day, v: FXV, g: {} }; FXC.glob = fxGlob(S); }
  if (!g) return FXC.glob[k] || 0; let o = FXC.g[g.id]; if (!o) o = FXC.g[g.id] = fxGang(S, g); return o[k] || 0; };
P.mul = (S, g, k) => clamp(1 + P.fx(S, g, k), 0.1, 3);
P.mod = (S, k) => clamp(1 + P.fx(S, null, k), 0.1, 3);
P.armOk = (S, k) => { const E = S.era ? ERAS[S.era.i] : ERAS[0]; return !(E.noArm || []).includes(k); };
/* zeitlich begrenzte Gang-Effekte (Tribunal, Gang-Events) */
function buff(S, g, k, v, days, why) { if (!g || !v) return; g.pb = (g.pb || []).filter(b => b.until > S.day); g.pb.push({ k, v, until: S.day + days, why: why || '' }); if (g.pb.length > 8) g.pb.shift(); fxBump(); }
P.buff = buff;

/* =================== Ära-Wechsel, Chaos-Phase, Ära-Wertung =================== */
function crisisStart(S, k) { const al = alive(S);
  if (k === 'razzia') { al.slice().sort((a, b) => (b.heat || 0) - (a.heat || 0)).slice(0, 3).forEach(g => { g.heat = clamp((g.heat || 0) + 15, 0, 100); }); S.city.budget = Math.max(S.city.budget || 1, 1.4); S.city.budgetUntil = Math.max(S.city.budgetUntil || 0, S.day + 10); }
  if (k === 'drogen') { const cs = S.cells.filter(c => c.owner >= 0 && !(c.drug > S.day)); for (let i = 0; i < 3 && cs.length; i++) { const c = cs.splice(Math.floor(rnd(S) * cs.length), 1)[0]; c.drug = S.day + 6; } }
  if (k === 'crash') al.forEach(g => { if (g.money > 0) { const l = Math.min(40000, Math.round(g.money * 0.04)); g.money -= l; } });
  if (k === 'fieber' || k === 'fehde') { for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) { const a = al[i], b = al[j]; if (k === 'fehde' ? S.rel[a.id][b.id].op < -30 : owned(S, a.id).some(c => neigh(S, c).some(n => n.owner === b.id))) addTen(S, a.id, b.id, 10); } } }
P.crisisStart = crisisStart;
function crStart(S, E, N, forced) { const C = N.ch; if (!C) { E.cr = null; return; } const until = C.days ? Math.min(E.next, S.day + C.days) : E.next; E.cr = { n: C.n, d: C.d, fx: C.fx || {}, from: S.day, until, all: C.days ? 0 : 1, forced: forced ? 1 : 0 }; fxBump(); if (C.shot) crisisStart(S, C.shot); inc(S, 'chaos'); }
function eraNext(S) { const E = eraInit(S); const al = alive(S); const old = ERAS[E.i];
  const rk = al.filter(g => (E.sc[g.id] || 0) >= 10).sort((a, b) => (E.sc[b.id] || 0) - (E.sc[a.id] || 0)); const win = rk[0] || null;
  E.h.push({ v: 15, i: E.i, n: old.n, nr: E.n, from: E.start, to: S.day, win: win ? win.id : null, wn: win ? win.name : null, sc: win ? Math.round(E.sc[win.id]) : 0, top: rk.slice(0, 3).map(g => [g.id, g.name, Math.round(E.sc[g.id])]), dec: E.dec ? E.dec.k : null }); if (E.h.length > 20) E.h.shift();
  if (win) { win.respect = clamp(win.respect + 3, 0, 100); chrRuf(S, win, 6); inc(S, 'eraWin'); win.eraW = (win.eraW || 0) + 1; if (I.chrInit && I.recTop) { const C = I.chrInit(S); I.recTop(S, C, 'aeren', win.eraW, win.id, null, old.n); const L = (C.top || {}).aeren; if (L && L[0]) I.chrRecSet(S, C, 'aeren', L[0].v, L[0].g, null, L[0].t); } if (GC()) GC().mile(S, win, 'era' + E.n, 'Prägt die ' + old.n + ' (' + DISC[old.disc] + ') als stärkste Gang der Ära', 'hourglass');
    log(S, { text: 'Ende der ' + old.n + ': Die ' + gname(win.id) + ' haben die Ära geprägt (' + DISC[old.disc] + ')' + (rk[1] ? ' – vor den ' + gname(rk[1].id) + (rk[2] ? ' und den ' + gname(rk[2].id) : '') : '') + '. Ansehen +3.', type: 'ruhm', color: '#ffc23d', gangs: rk.slice(0, 3).map(g => g.id), prio: 2, v15: 'era' }); }
  const n = Math.floor(S.day / ERA_LEN); const wrap = eraIdx(S.day) === 0 && n > 0;
  E.i = eraIdx(S.day); E.n = n; E.cyc = Math.floor(S.day / ERA_CYC); E.start = n * ERA_LEN; E.next = (n + 1) * ERA_LEN; E.sc = {}; E.fav = []; E.dec = null; E.decAsk = 0; E.favLead = null; inc(S, 'eras'); if (wrap) inc(S, 'eraWrap');
  const N = ERAS[E.i]; crStart(S, E, N); fxBump();
  log(S, { text: (wrap ? 'Tag ' + S.day + ' – der Zyklus der Ären beginnt von vorn. ' : '') + 'Eine neue Zeit bricht an: ' + N.n + ' (' + (E.i + 1) + '. von 20 Ären). ' + N.s + ' Vorteile für alle, die ' + DISC[N.disc].replace(/^./, c => c.toLowerCase()) + ': ' + Object.keys(N.fx).filter(k => P.fxGood(k, N.fx[k])).map(k => P.fxTxt(k, N.fx[k])).join(', ') + '; Nachteile: ' + Object.keys(N.fx).filter(k => !P.fxGood(k, N.fx[k])).map(k => P.fxTxt(k, N.fx[k])).join(', ') + '. Chaos-Phase: ' + N.ch.n + ' – ' + N.ch.d,
    type: 'stadt', color: '#a78bfa', gangs: [], prio: 2, big: true, title: 'Neue Ära', hd: 1, head: 'Neue Ära: ' + N.n + ' – ' + N.ch.n + (N.ch.days ? ' für ' + N.ch.days + ' Tage' : ' bis zum Ende der Ära'), v15: 'era' }); }
P.eraNext = eraNext;
/* Ära-Wertung: Punkte nur aus echten Aktivitäten der Ära-Disziplin (Tagesdifferenzen) */
function eraScore(S) { const E = eraInit(S); const D = ERAS[E.i].disc; const al = alive(S); let drugC = null, vipC = null, warW = null, hs = null;
  if (D === 'drogen') { drugC = {}; S.cells.forEach(c => { if (c.owner >= 0 && c.drug > S.day) drugC[c.owner] = (drugC[c.owner] || 0) + 1; }); }
  if (D === 'luxus') { vipC = {}; (S.vips || []).forEach(v => { if (v.st === 'aktiv' && v.gang >= 0) vipC[v.gang] = (vipC[v.gang] || 0) + 1; }); }
  if (D === 'krieg') { warW = {}; (S.wars || []).forEach(w => { if (w.end === S.day && w.result && w.winner != null) warW[w.winner] = (warW[w.winner] || 0) + 1; }); }
  if (D === 'coup') { hs = {}; ((S.hs && S.hs.arch) || []).forEach(h => { if (h.endD === S.day && (h.res === 'voll' || h.res === 'teil')) hs[h.g] = (hs[h.g] || 0) + (h.res === 'voll' ? 20 : 10); }); }
  al.forEach(g => { const L = g.eS || {}; const cur = { rInc: g.rInc || 0, rN: g.rN || 0, cap: g.capT || 0, kills: g.kills || 0, copB: g.copB || 0, armSp: g.armSp || 0, mem: g.members || 0, lux: g.luxN || 0, rob: g.robN || 0 }; g.eS = cur;
    if (L.rInc == null) return; const d = k => Math.max(0, cur[k] - (L[k] || 0)); let p = 0;
    if (D === 'schmuggel') p = d('rInc') / 2500 + d('rN');
    else if (D === 'krieg') p = d('kills') + d('cap') * 2 + (warW[g.id] || 0) * 15;
    else if (D === 'revier') p = d('cap') * 4;
    else if (D === 'korrupt') p = d('copB') * 4 + ((g.inf && g.inf.polizei) || 0) / 40;
    else if (D === 'geschaeft') p = (g.biz || []).length * 0.6;
    else if (D === 'coup') p = (hs[g.id] || 0) + d('rob') * 4; /* v1.5-Review: Coups allein waren zu selten – Konvoi-Überfälle zählen mit */
    else if (D === 'drogen') p = (drugC[g.id] || 0) * 2;
    else if (D === 'ruhe') p = Math.max(0, 50 - (g.heat || 0)) / 10 + (activeWars(S).some(w => w.A.includes(g.id) || w.B.includes(g.id)) ? 0 : 1);
    else if (D === 'luxus') p = d('lux') * 8 + (vipC[g.id] || 0) * 0.3;
    else if (D === 'waffen') p = d('armSp') / 2500;
    else if (D === 'pakt') { let n = 0; al.forEach(o => { if (o.id !== g.id && S.rel[g.id][o.id].pact !== 'none') n++; }); p = n * 0.6; }
    else if (D === 'rekrut') p = d('mem');
    if (p > 0) E.sc[g.id] = (E.sc[g.id] || 0) + p; });
  if ((S.day - E.start) % 5 === 4) { const rk = al.filter(g => (E.sc[g.id] || 0) >= 10).sort((a, b) => (E.sc[b.id] || 0) - (E.sc[a.id] || 0)).slice(0, 3).map(g => g.id);
    if (rk.join() !== E.fav.join()) { E.fav = rk; fxBump(); }
    if (rk[0] != null && rk[0] !== E.favLead && S.day - E.start >= 14) { const was = E.favLead; E.favLead = rk[0]; if (memOk(S, 'v15fav', 12)) { memSet(S, 'v15fav'); const N = ERAS[E.i]; log(S, { text: N.n + ': Die ' + gname(rk[0]) + ' setzen sich an die Spitze der Ära-Wertung (' + DISC[N.disc] + ')' + (was != null && S.gangs[was] ? ' und verdrängen die ' + gname(was) : '') + '. Als Ära-Favorit: ' + Object.keys(N.fav).map(k => P.fxTxt(k, N.fav[k])).join(', ') + '.', type: 'ruhm', color: '#a78bfa', gangs: [rk[0]].concat(was != null ? [was] : []), prio: 1, v15: 'fav' }); } } } }
P.eraRank = S => { const E = eraInit(S); return alive(S).filter(g => (E.sc[g.id] || 0) > 0).sort((a, b) => (E.sc[b.id] || 0) - (E.sc[a.id] || 0)).map(g => ({ g: g.id, sc: Math.round(E.sc[g.id]), fav: E.fav.includes(g.id) })); };
function eraDaily(S) { const E = eraInit(S); if (S.day >= E.next) eraNext(S); if (E.cr && E.cr.until <= S.day) { E.cr = null; fxBump(); }
  eraScore(S);
  alive(S).forEach(g => { const h = P.fx(S, g, 'heat'); if (h) g.heat = clamp((g.heat || 0) + h, 0, 100); }); }

/* =================== Großprojekte (v1.5: 12 Stück, Bauzeit 2–3×; u:1 = Unikat an festem Ort, sonst baut jede Gang ihr eigenes) =================== */
const PROJ = {
  casino: { n: 'Casino-Palast', i: 'dice-5', u: 1, q: ['Neon-Meile', 'Strandpromenade', 'Klein-Havanna'], f: 20, days: 95, fx: { inc: 0.05 }, d: 'Einkommen leicht höher' },
  kran: { n: 'Hafen-Kran-Imperium', i: 'anchor', u: 1, q: ['Hafenviertel'], f: 20, days: 100, fx: { cv: 0.12 }, d: 'Konvois Warenwert spürbar höher' },
  rathaus: { n: 'Bestechungsnetz im Rathaus', i: 'landmark', u: 1, q: ['Altstadt', 'Finanzviertel'], f: 22, days: 105, fx: { heat: -1 }, d: 'Hitze −1 pro Tag' },
  tunnel: { n: 'Untergrund-Tunnelnetz', i: 'route', u: 1, q: ['Industriegürtel', 'Bahnhofsviertel', 'Chinatown'], f: 20, days: 110, fx: {}, d: 'Der Boss entkommt Festnahmen oft (Münzwurf)' },
  bank: { n: 'Schattenbank', i: 'vault', u: 1, q: ['Finanzviertel', 'Villenhügel'], f: 24, days: 110, fx: { inc: 0.03, coup: 0.1 }, d: 'Einkommen kaum höher, Coup-Beute leicht höher' },
  arena: { n: 'Untergrund-Arena', i: 'swords', u: 1, q: ['Industriegürtel', 'Klein-Moskau', 'Nordblock'], f: 18, days: 90, fx: { rec: 0.1, def: 0.03 }, d: 'Zulauf leicht höher, Verteidigung kaum höher' },
  club: { n: 'Nachtclub-Kette', i: 'martini', u: 0, q: null, f: 14, days: 70, fx: { rec: 0.08 }, d: 'Zulauf leicht höher' },
  klinik: { n: 'Hinterhof-Klinik', i: 'hospital', u: 0, q: null, f: 12, days: 65, fx: { hosp: -0.25 }, d: 'Krankenhauszeit deutlich niedriger' },
  schmiede: { n: 'Waffenschmiede', i: 'hammer', u: 0, q: null, f: 14, days: 70, fx: { arms: -0.1 }, d: 'Waffenpreise leicht niedriger' },
  festung: { n: 'Festung im Hauptquartier', i: 'castle', u: 0, q: null, hq: 1, f: 16, days: 80, fx: { def: 0.1 }, d: 'Verteidigung leicht höher' },
  wasch: { n: 'Waschsalon-Kette', i: 'washing-machine', u: 0, q: null, f: 12, days: 75, fx: { inc: 0.02, heat: -0.3 }, d: 'Einkommen kaum höher, Hitze −0,3 pro Tag' },
  abhoer: { n: 'Abhörzentrale', i: 'radio', u: 0, q: null, f: 14, days: 75, fx: { raid: -0.2, verrat: -0.2 }, d: 'Razzia-Risiko spürbar niedriger, Überläufer-Risiko spürbar niedriger' },
  /* v2.1 (t122u/t125u): 6 neue Unikate für Tannengrund und Glutwüste – gleiche Regeln wie alle Unikate (fester Ort = Viertel, Bauwettlauf, jede Gang mit Blocks dort); Bild img/proj/<k>.webp */
  hf_saege: { n: 'Großsägewerk Hollerbach', i: 'axe', u: 1, q: ['Tannengrund'], f: 18, days: 90, fx: { inc: 0.04 }, d: 'Einkommen kaum höher', img: 1, t: 'Vier Gatter, eine Dampfmaschine, Stämme bis zum Horizont – das Holz der ganzen Stadt läuft jetzt über den Tannengrund.' },
  hf_brenn: { n: 'Schnapsbrennerei „Moorgeist“', i: 'flask-conical', u: 1, q: ['Tannengrund'], f: 16, days: 85, fx: { cv: 0.06, heat: -0.3 }, d: 'Konvois Warenwert leicht höher, Hitze −0,3 pro Tag', img: 1, t: 'Kupferkessel im Moor, Fässer im Wald vergraben. Der Förster trinkt mit, die Polizei findet den Weg nicht.' },
  hf_lodge: { n: 'Jagdgesellschaft-Lodge', i: 'trees', u: 1, q: ['Tannengrund'], f: 18, days: 95, fx: { rec: 0.06, def: 0.05 }, d: 'Zulauf leicht höher, Verteidigung leicht höher', img: 1, t: 'Geweihe an jeder Wand, Gewehre über dem Kamin. Wer hier zur Jagd eingeladen wird, gehört dazu – oder ist die Beute.' },
  kj_rodeo: { n: 'Rodeo-Stadion „Sundown“', i: 'flag', u: 1, q: ['Glutwüste'], f: 18, days: 90, fx: { rec: 0.08, inc: 0.02 }, d: 'Zulauf leicht höher, Einkommen kaum höher', img: 1, t: 'Holztribünen für dreitausend, Bullen aus dem Süden, Wetten ohne Grenze. Die ganze Wüste kommt zum Sonnenuntergang.' },
  kj_brunnen: { n: 'Tiefbrunnen & Wasserturm', i: 'droplets', u: 1, q: ['Glutwüste'], f: 16, days: 85, fx: { inc: 0.03, heat: -0.2 }, d: 'Einkommen kaum höher (Wasser-Monopol), Hitze −0,2 pro Tag', img: 1, t: 'Zweihundert Meter tief gebohrt, ein Turm aus Stahl darüber. Wer in der Glutwüste trinken will, zahlt jetzt an die Kojoten.' },
  kj_piste: { n: 'Schmugglerpiste „Crane Field“', i: 'plane', u: 1, q: ['Glutwüste'], f: 20, days: 100, fx: { cv: 0.08, raid: -0.1 }, d: 'Konvois Warenwert leicht höher, Razzia-Risiko leicht niedriger', img: 1, t: 'Eine Landebahn im Salz, Positionslichter aus Ölfässern. Nachts landen Maschinen ohne Kennung – und starten leer.' }
};
P.PROJ = PROJ;
function projFree(S, k, g) { const L = S.proj || []; if (PROJ[k].u) return !L.some(p => p.k === k && p.st === 'fertig'); if (!g) return true; const mine = L.filter(p => p.g === g.id && !PROJ[p.k].u && (p.st === 'fertig' || p.st === 'bau')); return !mine.some(p => p.k === k) && mine.length < 3; } /* v1.5-Review: höchstens 3 frei baubare Projekte je Gang – Bauen ist eine Wahl, kein Abhaken */
P.projFree = projFree;
P.projOf = (S, g, k) => (S.proj || []).find(p => p.k === k && p.st === 'fertig' && p.g === g.id && (cell(S, p.x, p.y) || {}).owner === g.id) || null;
P.projCost = (S, g, k) => Math.round(Math.min(220000, Math.max(50000, (g.income || 30000) * PROJ[k].f / 10)) / 1000) * 1000;
function projSites(S, g, k) { const D = PROJ[k]; if (D.q) return owned(S, g.id).filter(c => D.q.includes(quarterOf(c.x, c.y))); if (D.hq) return [cell(S, g.hq[0], g.hq[1])].filter(c => c && c.owner === g.id);
  const L = S.proj || []; return owned(S, g.id).filter(c => !L.some(p => p.x === c.x && p.y === c.y && (p.st === 'fertig' || p.st === 'bau'))); }
function projStart(S, g, k, force) { const D = PROJ[k]; const cs = projSites(S, g, k); if (!cs.length || !cs[0]) return null;
  const cost = P.projCost(S, g, k); if (!force && g.money < cost * 1.05) return null; const c = cs.reduce((x, y) => ((y.poi ? 1 : 0) + I.incomeOf(S, y) / 1000 > (x.poi ? 1 : 0) + I.incomeOf(S, x) / 1000 ? y : x));
  g.money -= cost; I.led(S, g, 'Großprojekt: ' + D.n, -cost); const p = { id: S.projId = (S.projId || 0) + 1, k, g: g.id, x: c.x, y: c.y, prog: 0, start: S.day, st: 'bau', cost }; (S.proj = S.proj || []).push(p); inc(S, 'projStart');
  const rival = D.u ? S.proj.filter(q => q.k === k && q.st === 'bau' && q.g !== g.id) : [];
  log(S, { text: 'Großprojekt: Die ' + gname(g.id) + ' beginnen ' + (c.poi ? 'bei ' + poiName(c) : 'in ' + quarterOf(c.x, c.y)) + ' mit dem Bau: ' + D.n + ' (' + money$(cost) + ', etwa ' + D.days + ' Tage).' + (rival.length ? ' Wettlauf um das Unikat! Auch die ' + rival.map(q => gname(q.g)).join(' und ') + ' bauen daran.' : ''), type: 'besitz', color: '#ffc23d', gangs: [g.id].concat(rival.map(q => q.g)), cell: [c.x, c.y], prio: rival.length || D.u ? 2 : 1, v13: 'proj' });
  return p; }
P.projStart = projStart; P.projSites = projSites;
function projDaily(S) { const L = S.proj || (S.proj = []);
  alive(S).forEach(g => { if (gLvl(g) < 3 || L.some(p => p.g === g.id && p.st === 'bau') || S.day < 30) return; if (rnd(S) > 0.012) return;
    if (activeWars(S).some(w => w.lvl >= 3 && (w.A.includes(g.id) || w.B.includes(g.id)))) return;
    const ks = Object.keys(PROJ).filter(k => projFree(S, k, g) && (!PROJ[k].u || (L.filter(p => p.k === k && p.st === 'bau').length < 2 && !L.some(p => p.k === k && p.st === 'bau' && p.prog > 30))) && !L.some(p => p.g === g.id && p.k === k && p.st !== 'bau' && p.st !== 'fertig' && S.day - p.start < 60) && projSites(S, g, k).length);
    if (!ks.length) return; projStart(S, g, pick(S, ks)); });
  L.forEach(p => { const g = S.gangs[p.g]; const c = cell(S, p.x, p.y); const D = PROJ[p.k]; if (!D) return; if (p.st === 'bau') {
      if (!g || !g.alive) { p.st = 'zerstört'; p.end = S.day; return; }
      if (c.owner !== g.id) { p.st = 'zerstört'; p.end = S.day; inc(S, 'projLost'); log(S, { text: 'Die Baustelle der ' + gname(g.id) + ' (' + D.n + ', ' + Math.round(p.prog) + ' von 100) ist verloren – der Block gehört jetzt ' + (c.owner >= 0 ? 'den ' + gname(c.owner) : 'niemandem') + '.', type: 'besitz', color: '#ff2e55', gangs: [g.id].concat(c.owner >= 0 ? [c.owner] : []), cell: [p.x, p.y], prio: 2, v13: 'proj' }); return; }
      const war = activeWars(S).some(w => w.lvl >= 3 && (w.A.includes(g.id) || w.B.includes(g.id))); p.prog = Math.min(100, p.prog + 100 / D.days * (war ? 0.6 : 1) * (g.money < 0 ? 0 : 1));
      if (D.u) alive(S).forEach(o => { if (o.id === g.id || S.rel[o.id][g.id].op > -40 || o.money < 20000 || rnd(S) > 0.004) return; p.prog = Math.max(0, p.prog - 15); p.sab = (p.sab || 0) + 1; inc(S, 'projSab'); addTen(S, o.id, g.id, 8); o.money -= 8000;
        log(S, { text: 'Sabotage: Brandsätze auf der Baustelle der ' + gname(g.id) + ' (' + D.n + ' – zurück auf ' + Math.round(p.prog) + ' von 100). Alle Spuren führen zu den ' + gname(o.id) + '.', type: 'kampf', color: '#ff7a1a', gangs: [g.id, o.id], cell: [p.x, p.y], prio: 2, v13: 'proj' }); });
      if (p.prog >= 100) { p.st = 'fertig'; p.done = S.day; inc(S, 'projDone'); chrRuf(S, g, D.u ? 6 : 3); fxBump(); if (GC()) GC().mile(S, g, 'proj_' + p.k, 'Großprojekt eröffnet: ' + D.n, D.i);
        L.filter(q => q !== p && q.k === p.k && q.st === 'bau' && D.u).forEach(q => { q.st = 'verloren'; q.end = S.day; const og = S.gangs[q.g]; if (og && og.alive) { const r = Math.round(q.cost * 0.5); og.money += r; I.led(S, og, 'Wettlauf verloren: Teilerstattung ' + D.n, r); } });
        log(S, { text: 'Eröffnung: Die ' + gname(g.id) + ' weihen ' + (c.poi ? 'bei ' + poiName(c) : 'in ' + quarterOf(c.x, c.y)) + ' ' + (D.u ? 'das Unikat der Stadt ein: ' : 'ihre ') + D.n + ' (' + D.d + ').' + (D.t ? ' ' + D.t : ''), type: 'besitz', color: '#ffc23d', gangs: [g.id], cell: [p.x, p.y], prio: D.u ? 2 : 1, big: D.u && memOk(S, 'v13proj', 8) ? (memSet(S, 'v13proj'), true) : undefined, title: D.u ? 'Großprojekt' : undefined, hd: D.u ? 1 : undefined, v13: 'proj' }); } }
    else if (p.st === 'fertig' && c.owner >= 0 && c.owner !== p.g && S.gangs[c.owner] && S.gangs[c.owner].alive) { const from = p.g; const nw = S.gangs[c.owner];
      if (!D.u && !projFree(S, p.k, nw)) { p.st = 'zerstört'; p.end = S.day; fxBump(); log(S, { text: 'Geplündert: Die ' + gname(c.owner) + ' nehmen ' + D.n + ' der ' + gname(from) + ' auseinander – sie haben schon ein eigenes.', type: 'besitz', color: '#ff2e55', gangs: [c.owner, from], cell: [p.x, p.y], prio: 1, v13: 'proj' }); return; }
      p.g = c.owner; p.conq = (p.conq || 0) + 1; inc(S, 'projConq'); fxBump(); if (GC()) GC().mile(S, nw, 'projc_' + p.k, D.n + ' erobert', D.i);
      log(S, { text: 'Erobert: ' + D.n + ' gehört jetzt den ' + gname(c.owner) + ' – die ' + gname(from) + ' verlieren ihr Prestigeprojekt.', type: 'besitz', color: '#ff2e55', gangs: [c.owner, from], cell: [p.x, p.y], prio: 2, v13: 'proj' }); } });
  if (L.length > 40) S.proj = L.filter(p => p.st === 'bau' || p.st === 'fertig').concat(L.filter(p => p.st !== 'bau' && p.st !== 'fertig').slice(-10)); }
P.escape = (S, c) => { const g = c && c.gang >= 0 ? S.gangs[c.gang] : null; if (!g || !g.alive || g.leader.cid !== c.id || !P.projOf(S, g, 'tunnel')) return false; if (rnd(S) < 0.5) { inc(S, 'tunnelEsc'); log(S, { text: 'Durch die Tunnel entkommen: „' + c.nick + '“ (' + gname(g.id) + ') verschwindet vor den Augen der Polizei im Untergrund-Tunnelnetz.', type: 'polizei', color: g.color, gangs: [g.id], cid: c.id, prio: 1, v13: 'proj' }); return true; } return false; };

/* =================== Kompromat & Kriegsziele =================== */
/* =================== Kompromat =================== */
function kompAdd(S, g, t, src, quiet) { if (!g || !g.alive || t == null || !S.gangs[t] || t === g.id) return false; const L = g.komp || (g.komp = []); if (L.filter(x => x.t === t).length >= 3) return false; L.push({ t, d: S.day, src }); if (L.length > 6) L.shift(); inc(S, 'kompN');
  if (!quiet) log(S, { text: 'Kompromat: Die ' + gname(g.id) + ' haben jetzt etwas gegen die ' + gname(t) + ' in der Hand (' + src + ').', type: 'intrige', color: '#a78bfa', gangs: [g.id, t], prio: 1, secret: 1, v13: 'komp' }); return true; }
P.kompAdd = kompAdd;
P.kompOn = (g, t) => (g.komp || []).filter(x => x.t === t).length;
function kompUse(S, g, t, n) { let k = n; g.komp = (g.komp || []).filter(x => { if (k > 0 && x.t === t) { k--; return false; } return true; }); inc(S, 'kompUse'); }
function kompDaily(S, g) { const L = g.komp; if (!L || !L.length) return; g.komp = L.filter(x => S.day - x.d < 140 && S.gangs[x.t] && S.gangs[x.t].alive); if (!g.komp.length || rnd(S) > 0.035) return;
  const t = S.gangs[pick(S, g.komp).t]; const n = P.kompOn(g, t.id); const w = warBetween(S, g.id, t.id); const back = () => { if (rnd(S) < 0.25) { addTen(S, g.id, t.id, 12); S.rel[t.id][g.id].op = clamp(S.rel[t.id][g.id].op - 20, -100, 100); return ' Die ' + gname(t.id) + ' schäumen vor Wut – das vergessen sie nicht.'; } return ''; };
  if (w && ((w.weary[g.id] || 0) > 30 || strength(g) < strength(t))) { kompUse(S, g, t.id, 1); inc(S, 'kompPeace'); const bk = back(); endWar(S, w, 'Frieden', null, null, { komp: 1 }); w.komp = g.id;
    log(S, { text: 'Erpresster Frieden: Die ' + gname(g.id) + ' legen den ' + gname(t.id) + ' belastendes Material vor – der Krieg („' + w.name + '“) ist sofort vorbei.' + bk, type: 'intrige', color: '#a78bfa', gangs: [g.id, t.id], war: w.id, prio: 2, v13: 'komp' }); return; }
  if (!w && n >= 2) { const lt = t.lts.map(l => CH(S, l.cid)).find(c => fr(c) && c.tr.loyal < 60 && c.id !== t.leader.cid); if (lt) { kompUse(S, g, t.id, 2); inc(S, 'kompTurn'); I.promoteTo(S, lt, g); const bk = back();
      log(S, { text: 'Überläufer durch Erpressung: „' + lt.nick + '“ wechselt von den ' + gname(t.id) + ' zu den ' + gname(g.id) + ' – sie wissen zu viel über ' + (lt.sex === 'w' ? 'sie' : 'ihn') + '.' + bk, type: 'intrige', color: '#a78bfa', gangs: [g.id, t.id], cid: lt.id, prio: 2, v13: 'komp' }); return; } }
  if (!w && t.money > 60000 && S.rel[g.id][t.id].op < 10) { const amt = Math.round(clamp(t.money * 0.06, 5000, 40000) / 100) * 100; kompUse(S, g, t.id, 1); inc(S, 'kompPay'); t.money -= amt; g.money += amt; I.led(S, t, 'Schweigegeld an ' + gname(g.id), -amt, true); I.led(S, g, 'Schweigegeld von ' + gname(t.id), amt, true); const bk = back();
    log(S, { text: 'Schweigegeld: Die ' + gname(t.id) + ' zahlen den ' + gname(g.id) + ' ' + money$(amt) + ', damit gewisse Fotos verschwinden.' + bk, type: 'intrige', color: '#a78bfa', gangs: [g.id, t.id], prio: 1, v13: 'komp' }); } }

/* =================== Kriegsziele =================== */
const GOAL = { block: 'Block erobern', tribut: 'Tribut erzwingen', kopf: 'Kopf des Bosses' };
P.GOAL = GOAL;
P.goalTxt = (S, w) => { const G = w.goal; if (!G) return ''; return G.k === 'block' ? 'Block ' + (G.nm || '') + ' erobern' : G.k === 'tribut' ? 'Tribut erzwingen (Blocks abnehmen oder klar überlegen sein)' : 'Kopf von „' + (G.nick || '?') + '“'; };
P.onWar = (S, w) => { const a = S.gangs[w.a], b = S.gangs[w.b]; if (!a || !b) return; let G = null;
  const kb = boss(S, b); const revenge = /Rache|Revanche|Blut/i.test(w.reason || '');
  if (revenge && kb && rnd(S) < 0.3) G = { k: 'kopf', cid: kb.id, nick: kb.nick };
  if (!G) { const cs = owned(S, b.id).filter(c => !(c.x === b.hq[0] && c.y === b.hq[1]) && neigh(S, c).some(n => n.owner === a.id)); if (cs.length && rnd(S) < 0.85) { const L = cs; const sc = c => neigh(S, c).filter(n => n.owner === a.id).length * 900 + I.incomeOf(S, c); const c = L.reduce((x, y) => (sc(y) > sc(x) ? y : x)); /* erreichbares Ziel: viele eigene Nachbarblocks */ G = { k: 'block', x: c.x, y: c.y, nm: (c.poi ? poiName(c) : quarterOf(c.x, c.y)) }; } }
  if (!G) G = { k: 'tribut' };
  G.by = a.id; G.vs = b.id; G.d = S.day; w.goal = G; inc(S, 'goals'); };
P.goalHold = (S, w) => { const G = w.goal; if (!G || G.done || G.ab || w.result || w.med > S.day) return false; const a = S.gangs[G.by], b = S.gangs[G.vs]; if (!a || !b || !a.alive || !b.alive) return false; /* Angreifer mit erreichbarem Ziel lässt sich nicht so schnell abspeisen */
  return S.day - w.start < 30 && (w.weary[a.id] || 0) < 40 && strength(a) >= strength(b) * 0.8 && rnd(S) < 0.6; }; /* Update 3: länger durchhalten (vorher 20 Tage, 30 Müdigkeit, 0,9×, 50:50) */
function goalDaily(S, w) { const G = w.goal; if (!G || G.done || G.ab || w.result) return; const a = S.gangs[G.by], b = S.gangs[G.vs]; if (!a || !b || !a.alive || !b.alive) return;
  let ok = false; if (G.k === 'block') { const c = cell(S, G.x, G.y); ok = c && c.owner === a.id; } else if (G.k === 'kopf') { const c = CH(S, G.cid); ok = c && c.st === 'tot'; } else { const lb = wL(w, b.id), la = wL(w, a.id); ok = lb.blocks >= 2 || (lb.blocks >= 1 && lb.tot >= la.tot * 0.5) || (lb.tot >= 3 && lb.tot >= la.tot * 1.15 + 1); } /* Update 3: Schwelle gesenkt (vorher 0,8 bzw. 4 und 1,3×+1) */ /* v1.4: Tribut = Gebiet oder klare Überlegenheit (Kriegspunkte) */
  if (ok) { G.done = S.day; inc(S, 'goalOk'); let terms = '';
    if (G.k === 'block') terms = 'Der Block bleibt bei den ' + gname(a.id) + ', 35 Tage Frieden.';
    if (G.k === 'tribut') { const amt = Math.max(300, Math.round((b.income || 1000) * 0.12 / 100) * 100); b.tribute = { to: a.id, amount: amt, until: S.day + 25 }; terms = 'Die ' + gname(b.id) + ' zahlen 25 Tage lang ' + money$(amt) + ' Tribut.'; }
    if (G.k === 'kopf') { const rp = Math.min(80000, Math.max(0, Math.round(b.money * 0.1))); b.money -= rp; a.money += rp; terms = 'Die ' + gname(b.id) + ' zahlen ' + money$(rp) + ' Reparationen.'; }
    endWar(S, w, 'Kapitulation', a.id, b.id, { goal: 1 }); a.respect = clamp(a.respect + 3, 0, 100);
    log(S, { text: 'Kriegsziel erreicht: Die ' + gname(a.id) + ' beenden den Krieg „' + w.name + '“ (' + P.goalTxt(S, w) + '). ' + terms, type: 'krieg', color: a.color, gangs: [a.id, b.id], war: w.id, wh: 1, prio: 2, big: (G.k !== 'block' || w.lvl >= 3) && memOk(S, 'v13goal', 10) ? (memSet(S, 'v13goal'), true) : undefined, title: 'Kriegsziel erreicht', hd: 1, v13: 'goal' }); return; }
  const days = S.day - w.start; if (days > 24 && (w.weary[a.id] || 0) > 35) { G.ab = S.day; inc(S, 'goalAb'); w.med = Math.max(w.med || 0, S.day + 4); a.respect = clamp(a.respect - 3, 0, 100);
    log(S, { text: 'Kriegsziel aufgegeben: Die ' + gname(a.id) + ' schaffen es nicht (' + P.goalTxt(S, w) + '). Im Krieg „' + w.name + '“ wird jetzt über Frieden geredet. Ansehen −3.', type: 'krieg', color: '#8c88a6', gangs: [a.id, b.id], war: w.id, wh: 1, prio: 1, v13: 'goal' }); } }

/* =================== v1.6: Paten-Audienzen (Daten in audienz.js) =================== */
/* =================== v1.6: Paten-Audienzen (ersetzt das Unterwelt-Tribunal) =================== */
const AUD_M = (root && root.NS_AUD) || (typeof require === 'function' ? (function () { try { return require('./audienz.js'); } catch (e) { return null; } })() : null);
const AUD = AUD_M ? AUD_M.A.concat(AUD_M.SUB || []) : [];
P.AUD = AUD;
const audOf = k => AUD.find(x => x.k === k);
function audInit(S) { return S.aud || (S.aud = { id: 0, h: [], late: [], used: [], next: [] }); }
P.audInit = audInit;
const frees = (S, g) => chars(S).filter(c => c.gang === g.id && fr(c) && c.role !== 'boss' && !c.hs);
function setLeader(S, g, c, how) { const old = boss(S, g); const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1);
  if (old && fr(old) && old.gang === g.id) { old.role = 'kader'; g.lts.push({ name: old.nick, loyal: old.tr.loyal, ehrgeiz: old.tr.ehrgeiz, cid: old.id }); }
  else if (old && old.gang === g.id && old.st !== 'tot') { old.role = 'mitglied'; old.exBoss = g.id; g.members = Math.max(1, g.members - 1); /* entmachtet im Knast/Krankenhaus: zählt erst nach der Rückkehr wieder */ }
  if (g.vize) delete g.vize;
  const oldCid = old ? old.id : null;
  g.leader = { name: fullName(c), traits: Object.assign({}, c.tr), since: S.day, cid: c.id }; c.post = null; c.bz = null; c.role = 'boss'; rCar(S, c, how); if (GC()) GC().onSucc(S, g, oldCid, how); }
P.setLeader = setLeader;
const inG = (c, g) => c && c.st !== 'tot' && c.gang === g.id;
function dropMember(S, g, c) { const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1); if (c.post) c.post = null; c.bz = null; }
const copOf = (S, id) => (S.cops || []).find(c => c.id === id) || null;
const vipOf = (S, id) => (S.vips || []).find(v => v.id === id) || null;
const CIV_F = ['Amerigo', 'Enzo', 'Carlo', 'Nazorine', 'Frank', 'Luca', 'Rosa', 'Carmela', 'Teresa', 'Dmitri', 'Hassan', 'Mei', 'Jonas', 'Greta', 'Paolo', 'Lena', 'Viktor', 'Ines'];
const CIV_L = ['Bonasera', 'Pentangeli', 'Rizzo', 'Esposito', 'Kowalski', 'Sorrentino', 'Novak', 'Brenner', 'Hartmann', 'Ferro', 'Morales', 'Petrov', 'Zhang', 'Yilmaz', 'Lindqvist'];
/* Rollen einer Audienz: Gang {G} des Bittstellers, Rivalen, Mitglieder, Polizist, Promi, Bürger */
function audNeedOk(S, g, s, R, R2, top, cop, vip) { const n = s.need || {}; const RB = R ? boss(S, R) : null;
  if (n.R && !R) return false; if (n.R2 && !R2) return false; if (n.RB && !(RB && fr(RB))) return false; if (n.X && top.length < 3) return false; if (top.length < 2) return false;
  if (n.C && !cop) return false; if (n.V && !vip) return false; if (n.war && !(R && warBetween(S, g.id, R.id))) return false;
  if (n.rich && g.money < 90000) return false; if (n.poor && g.money > Math.max(25000, medMoney(S) * 0.2)) return false; if (n.heat && (g.heat || 0) < 35) return false; if (n.big && g.members < 30) return false;
  if (n.jail && !chars(S).some(c => c.gang === g.id && c.st === 'knast' && c.role !== 'boss')) return false;
  if (n.RK && !(R && chars(S).some(c => c.gang === R.id && fr(c) && c.role !== 'boss'))) return false;
  if (s.who === 'GB' && !fr(boss(S, g))) return false; return true; }
function medMoney(S) { const L = alive(S).map(g => g.money || 0).sort((a, b) => a - b); return L.length ? L[Math.floor(L.length / 2)] : 0; }
function audStart(S, force) { const A0 = audInit(S); const al = alive(S); force = force || {};
  const gs = al.filter(g => g.members >= 12 && frees(S, g).length >= 2 && (force.g != null ? g.id === force.g : S.day - (g.audD || -99) >= 10)); if (!gs.length) return null;
  let gsP = gs; if (force.g == null) { const dg = gs.filter(x => favOf(S, x.id)); if (dg.length && rnd(S) < 0.3) gsP = dg; } /* v2.3: Schuldner kehren öfter zum Paten zurück */
  for (let tries = 0; tries < 6; tries++) { const g = force.g != null ? S.gangs[force.g] : pick(S, gsP); if (!g) return null;
    const war = activeWars(S).find(w => w.A.includes(g.id) || w.B.includes(g.id));
    const foes = al.filter(o => o.id !== g.id).sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op); let R = foes[0] || null; if (war) { const o = (war.A.includes(g.id) ? war.B : war.A).find(id => S.gangs[id] && S.gangs[id].alive); if (o != null) R = S.gangs[o]; }
    const R2 = foes.find(o => o !== R) || null; const top = frees(S, g).sort((a, b) => (b.role === 'kader') - (a.role === 'kader') || b.rep - a.rep).slice(0, 8);
    const q = quarterOf(g.hq[0], g.hq[1]); const cops = (S.cops || []).filter(c => c.st === 'dienst'); const cop = cops.length ? (cops.filter(c => c.q === q)[0] || pick(S, cops)) : null;
    const vips = (S.vips || []).filter(v => v.st === 'aktiv' && v.gang !== g.id); const vip = vips.length ? pick(S, vips) : null;
    const ok = AUD.filter(s => !s.sub && (!force.k || s.k === force.k) && (force.k || !A0.used.slice(-16).includes(s.k)) && audNeedOk(S, g, s, R, R2, top, cop, vip)); if (!ok.length) { if (force.g != null || force.k) return null; continue; }
    const s = P.favRep(S) ? wpick(S, ok, x => audW(S, x)) : pick(S, ok); /* v2.3: Ruf des Paten (Gnade/Furcht) bestimmt, wer kommt */ const sh = top.slice(); const take = () => sh.length ? sh.splice(Math.floor(rnd(S) * Math.min(sh.length, 4)), 1)[0] : null;
    let Ac = take(); if (s.need && s.need.jail) Ac = chars(S).filter(c => c.gang === g.id && c.st === 'knast' && c.role !== 'boss').sort((a, b) => b.rep - a.rep)[0] || Ac; const B = take(), X = take();
    const RK = R ? chars(S).filter(c => c.gang === R.id && fr(c) && c.role !== 'boss').sort((a, b) => (b.role === 'kader') - (a.role === 'kader') || b.rep - a.rep)[0] : null;
    const t = { id: ++A0.id, k: s.k, g: g.id, R: R ? R.id : null, R2: R2 ? R2.id : null, A: Ac ? Ac.id : null, B: B ? B.id : null, X: X ? X.id : null, RK: RK ? RK.id : null, C: cop ? cop.id : null, V: vip ? vip.id : null,
      N: pick(S, CIV_F) + ' ' + pick(S, CIV_L), q, at: S.day };
    { const fo = favOf(S, g.id); if (fo && !force.k && rnd(S) < 0.6) t.fv = fo.id; } /* v2.3: offene Schuld – der Pate kann sie in dieser Audienz einfordern */
    A0.used.push(s.k); if (A0.used.length > 30) A0.used.shift(); g.audD = S.day; inc(S, 'audStart'); return t; }
  return null; }
P.audStart = audStart;
function audRole(S, t, r) { const id = r === 'A' ? t.A : r === 'B' ? t.B : r === 'X' ? t.X : r === 'RK' ? t.RK : null; if (id != null) return CH(S, id);
  if (r === 'GB') { const g = S.gangs[t.g]; return g ? boss(S, g) : null; } if (r === 'RB') { const R = S.gangs[t.R]; return R && R.alive ? boss(S, R) : null; } return null; }
P.audRole = audRole;
function audWho(S, t) { const s = audOf(t.k) || {}; const w = s.who || 'A';
  if (w === 'C') { const c = copOf(S, t.C); return { cop: c ? c.id : null, n: c && I.copName ? I.copName(c) : 'Ein Polizist' }; }
  if (w === 'V') { const v = vipOf(S, t.V); return { vip: v ? v.id : null, n: v ? v.name : 'Ein Promi' }; }
  if (w === 'N') return { n: t.N, civ: 1 };
  const c = audRole(S, t, w); return { c: c ? c.id : null, n: c ? fullName(c) : 'Ein Bittsteller' }; }
P.audWho = audWho;
function audFill(S, t, s) { const nk = r => { const c = audRole(S, t, r); return c ? '„' + c.nick + '“' : 'ein Mann ohne Namen'; };
  const cop = copOf(S, t.C), vip = vipOf(S, t.V);
  return String(s || '').replace(/\{G\}/g, gname(t.g)).replace(/\{R2\}/g, t.R2 != null ? gname(t.R2) : 'Rivalen').replace(/\{R\}/g, t.R != null ? gname(t.R) : 'Rivalen').replace(/\{RB\}/g, nk('RB')).replace(/\{RK\}/g, nk('RK')).replace(/\{GB\}/g, nk('GB'))
    .replace(/\{A\}/g, nk('A')).replace(/\{B\}/g, nk('B')).replace(/\{X\}/g, nk('X')).replace(/\{Q\}/g, t.q || 'der Stadt').replace(/\{N2?\}/g, t.N || 'ein Bürger')
    .replace(/\{C\}/g, cop && I.copName ? I.copName(cop) : 'der Polizist').replace(/\{V\}/g, vip ? vip.name : 'der Star'); }
P.audFill = audFill;
const optOk = (S, t, o) => !o.need || (o.need === 'R' ? t.R != null && S.gangs[t.R] && S.gangs[t.R].alive : o.need === 'RB' ? !!(audRole(S, t, 'RB') && fr(audRole(S, t, 'RB'))) : o.need === 'RK' ? !!(audRole(S, t, 'RK') && fr(audRole(S, t, 'RK'))) : true);
/* v2.3: Hat die Gang eine offene Schuld (t.fv), ersetzt „Erst die alte Schuld begleichen“ die vorletzte Option (bzw. kommt vor die Standard-Antwort). Bleibt stabil, auch wenn die Schuld inzwischen beglichen ist. */
const favOpt = (S, t) => { const f = favById(S, t.fv); return { fav: 1, l: 'Erst die alte Schuld begleichen', d: f && f.st === 'offen' ? 'Die {G} schulden dir noch ' + nGef(f.n) + ' (' + f.why + ', Tag ' + f.d + '). Du forderst ihn jetzt ein – statt einer Antwort.' : 'Die alte Schuld der {G} ist schon beglichen.', e: {}, t: '' }; };
P.audOpts = (S, t) => { const s = audOf(t.k); const os = s ? s.o.filter(o => optOk(S, t, o)) : []; if (t.fv != null && os.length >= 2) { if (os.length >= 4) os.splice(os.length - 2, 1, favOpt(S, t)); else os.splice(os.length - 1, 0, favOpt(S, t)); } return os; };
/* Konsequenz-Chips (klar sichtbar in der Audienz): [Text, gut(1)/schlecht(-1)/neutral(0)] */
const pct = v => I.stW(v * 100) + (v > 0 ? ' höher' : ' niedriger'); /* Update 3: Worte statt Prozent */
const sg = v => (v > 0 ? '+' : '−') + Math.abs(Math.round(v));
function audChips0(S, t, o) { const e = o.e || {}; const L = []; const g = S.gangs[t.g]; const kk = clamp(((g && g.income) || 20000) / 25000, 0.6, 2.5); const nm = r => { const c = audRole(S, t, r); return c ? '„' + c.nick + '“' : r; };
  const R = t.R != null ? gname(t.R) : 'Rivalen';
  if (o.p != null) L.push(['Chance: ' + I.chW(o.p), 0]);
  if (e.m) L.push([(e.m > 0 ? '+' : '−') + Math.round(Math.abs(e.m) * kk) + 'k $', e.m > 0 ? 1 : -1]);
  const BN = { inc: 'Einkommen', rec: 'Zulauf', def: 'Verteidigung', cv: 'Konvois', cvN: 'Warenrouten', raid: 'Razzia-Risiko', cpb: 'Coup-Beute', heistN: 'Coup-Planung', hosp: 'Krankenhauszeit' };
  Object.keys(BN).forEach(k => { if (e[k]) L.push([BN[k] + ' ' + pct(e[k][0]) + ' (' + e[k][1] + ' T)', (e[k][0] > 0) === !['raid', 'hosp'].includes(k) ? 1 : -1]); });
  if (e.heat) L.push(['Hitze ' + sg(e.heat), e.heat > 0 ? -1 : 1]); if (e.resp) L.push(['Ansehen ' + sg(e.resp), e.resp > 0 ? 1 : -1]); if (e.ruf) L.push(['Gang-Respekt ' + sg(e.ruf), e.ruf > 0 ? 1 : -1]);
  if (e.mor) L.push(['Moral ' + sg(e.mor), e.mor > 0 ? 1 : -1]); if (e.coh) L.push(['Zusammenhalt ' + sg(e.coh), e.coh > 0 ? 1 : -1]);
  if (e.inf) Object.keys(e.inf).forEach(k => L.push([{ polizei: 'Polizei', politik: 'Politik', wirtschaft: 'Wirtschaft', strasse: 'Straße' }[k] + ' ' + sg(e.inf[k]), e.inf[k] > 0 ? 1 : -1]));
  if (e.press) L.push(['Presse ' + sg(e.press), e.press > 0 ? 1 : -1]);
  if (e.ten) L.push(['Spannung zu ' + R + ' ' + sg(e.ten), e.ten > 0 ? -1 : 1]); if (e.tenRR) L.push([R + ' ↔ ' + (t.R2 != null ? gname(t.R2) : 'Rivalen') + ' ' + sg(e.tenRR), 0]);
  if (e.op) L.push(['Meinung der ' + R + ' ' + sg(e.op), e.op > 0 ? 1 : -1]); if (e.peace) L.push(['Frieden mit den ' + R, 1]); if (e.pact || e.pact2) L.push(['Pakt', 1]);
  if (e.blk) L.push(['bis ' + e.blk + ' Blocks der ' + R, 1]); if (e.blkR) L.push([e.blkR + ' Blocks an die ' + R, -1]); if (e.arm) L.push([e.arm[1] + ' Waffen', 1]);
  if (e.mR) L.push([R + ' ' + (e.mR > 0 ? '+' : '−') + Math.round(Math.abs(e.mR) * kk) + 'k $', 0]); if (e.heatR || e.raidR) L.push(['Polizei gegen die ' + R, 1]);
  if (e.raidG) L.push(['Razzia bei den ' + gname(t.g), -1]); if (e.komp) L.push(['Kompromat über die ' + R, 1]); if (e.kompR) L.push(['Die ' + R + ' erhalten Kompromat', -1]); if (e.pup) L.push(['Marionette ' + e.pup + ' T', 0]);
  const rl = x => (Array.isArray(x) ? x : [x]);
  if (e.kill) rl(e.kill).forEach(r => L.push(['☠ ' + nm(r), r === 'RB' || r === 'RK' ? 1 : -1])); if (e.injure) rl(e.injure).forEach(r => L.push(['verletzt: ' + nm(r), -1])); if (e.jail) L.push(['Knast: ' + nm(e.jail), -1]);
  if (e.defect) L.push([nm(e.defect) + ' läuft über', -1]); if (e.leave) rl(e.leave).forEach(r => L.push([nm(r) + ' geht', -1])); if (e.split) L.push(['Abspaltung: ' + nm(e.split), -1]); if (e.putsch) L.push(['Putsch: ' + nm(e.putsch), 0]);
  if (e.promo) L.push([nm(e.promo) + ' wird Kader', 1]); if (e.purge) L.push(['Säuberung (' + e.purge + ')', -1]); if (e.free) L.push([nm(e.free) + ' kommt frei', 1]);
  if (e.cop) L.push([{ bribe: 'Polizist gekauft', kill: '☠ Polizist', expose: 'Polizist suspendiert', promo: 'Polizist befördert' }[e.cop], e.cop === 'bribe' ? 1 : 0]); if (e.vip) L.push([e.vip === 'sign' ? 'Promi für die ' + gname(t.g) : e.vip === 'signR' ? 'Promi für die ' + R : 'Promi verletzt', e.vip === 'sign' ? 1 : 0]);
  if (e.incR) L.push(['Einkommen der ' + R + ' ' + pct(e.incR[0]), e.incR[0] > 0 ? -1 : 1]); if (e.defR) L.push(['Verteidigung der ' + R + ' ' + pct(e.defR[0]), e.defR[0] > 0 ? -1 : 1]); if (e.armR) L.push([e.armR[1] + ' Waffen für die ' + R, -1]);
  if (e.respR) L.push(['Ansehen der ' + R + ' ' + sg(e.respR), e.respR > 0 ? -1 : 1]); if (e.cohR) L.push(['Zusammenhalt der ' + R + ' ' + sg(e.cohR), e.cohR > 0 ? -1 : 1]); if (e.ten2) L.push(['Spannung zu ' + (t.R2 != null ? gname(t.R2) : 'Rivalen') + ' ' + sg(e.ten2), e.ten2 > 0 ? -1 : 1]); if (e.peaceB) L.push(['Friedenslust ' + pct(e.peaceB[0]) + ' (' + e.peaceB[1] + ' T)', 0]);
  ['A', 'B', 'X', 'RK'].forEach(r => { if (e['loy' + r]) L.push(['Loyalität ' + nm(r) + ' ' + sg(e['loy' + r]), e['loy' + r] > 0 ? 1 : -1]); if (e['rep' + r]) L.push(['Respekt ' + nm(r) + ' ' + sg(e['rep' + r]), e['rep' + r] > 0 ? 1 : 0]); });
  if (o.late) L.push([o.late.p >= 1 ? '⌛ Spätfolge sicher' : '⌛ Spätfolge möglich', 0]); if (o.next) L.push(['↪ Die Geschichte geht weiter', 0]); return L; }
/* v2.3: Gunst für die {G} = Summe der Folgen-Chips aus ihrer Sicht; ab 2 schulden sie dem Paten einen Gefallen */
function favScore(S, t, o) { return audChips0(S, t, o).filter(c => !/^(Chance|⌛|↪)/.test(c[0])).reduce((a, c) => a + c[1], 0); }
const favIsDef = (S, t, o) => { const os = P.audOpts(S, t); return os[os.length - 1] === o; };
function favGain(S, t, o) { const e = o.e || {}; const G = []; if (o.fav || favIsDef(S, t, o)) return G; const g = S.gangs[t.g]; const R = t.R != null ? S.gangs[t.R] : null;
  if (e.fv) G.push([g, e.fv]); else { const sc = favScore(S, t, o); if (sc >= 2) G.push([g, sc >= 5 ? 2 : 1]); }
  if (R && R.alive) { if (e.fvR) G.push([R, e.fvR]); else if (e.op > 0) G.push([R, 1]); } return G.filter(x => x[0] && x[0].alive); }
P.favGain = favGain;
P.audChips = (S, t, o) => { if (o.fav) { const f = favById(S, t.fv); return f && f.st === 'offen' ? [['✒ Gefallen wird eingefordert', 1], ['Weigerung: ' + I.chW(favRefP(S, f)), 0]] : [['Schuld bereits beglichen', 0]]; }
  const L = audChips0(S, t, o); favGain(S, t, o).forEach(([x, n]) => L.push(['✒ Die ' + gname(x.id) + ' schulden dir ' + nGef(n), 1])); if (!L.length) L.push(['Keine unmittelbaren Folgen', 0]); return L; };
function audApply(S, t, e) { const g = S.gangs[t.g]; const R = t.R != null ? S.gangs[t.R] : null; const R2 = t.R2 != null ? S.gangs[t.R2] : null; const out = [];
  if (!g || !g.alive || !e) return out; const k = clamp((g.income || 20000) / 25000, 0.6, 2.5); const nm = (s => (audOf(t.k) || {}).n || 'Audienz')();
  if (e.m) { const v = Math.round(e.m * 1000 * k / 100) * 100; if (v < 0 && g.money < -v) { g.money = Math.max(0, g.money + v); } else g.money += v; I.led(S, g, 'Paten-Audienz: ' + nm, v, true); }
  if (e.mR && R && R.alive) { const v = Math.round(e.mR * 1000 * k / 100) * 100; R.money = Math.max(0, R.money + v); I.led(S, R, 'Paten-Audienz: ' + nm, v, true); }
  ['inc', 'rec', 'def', 'cv', 'cvN', 'raid', 'hosp', 'heistN'].forEach(x => { if (e[x]) buff(S, g, x, e[x][0], e[x][1], 'Paten-Audienz'); }); if (e.cpb) buff(S, g, 'coup', e.cpb[0], e.cpb[1], 'Paten-Audienz'); if (e.peaceB) buff(S, g, 'peace', e.peaceB[0], e.peaceB[1], 'Paten-Audienz');
  if (R && R.alive) { if (e.incR) buff(S, R, 'inc', e.incR[0], e.incR[1], 'Paten-Audienz'); if (e.defR) buff(S, R, 'def', e.defR[0], e.defR[1], 'Paten-Audienz'); if (e.heatR) R.heat = clamp((R.heat || 0) + e.heatR, 0, 100); if (e.respR) R.respect = clamp(R.respect + e.respR, 0, 100); if (e.cohR) R.coh = clamp((R.coh == null ? 50 : R.coh) + e.cohR, 0, 100); if (e.armR && I.armAdd) I.armAdd(R, e.armR[0], e.armR[1]); }
  if (e.heat) g.heat = clamp((g.heat || 0) + e.heat, 0, 100); if (e.resp) g.respect = clamp(g.respect + e.resp, 0, 100); if (e.ruf) { g.ruf = clamp((g.ruf || 0) + e.ruf, 0, 1000); I.rufLog && I.rufLog(S, g, e.ruf, 'Paten-Audienz'); }
  if (e.mor) g.mor = clamp((g.mor == null ? 50 : g.mor) + e.mor, 0, 100); if (e.coh) g.coh = clamp((g.coh == null ? 50 : g.coh) + e.coh, 0, 100);
  if (e.inf) { g.inf = g.inf || {}; Object.keys(e.inf).forEach(x => { g.inf[x] = clamp((g.inf[x] || 0) + e.inf[x], 0, 100); }); }
  if (e.press) g.press = clamp((g.press || 0) + e.press, -100, 100);
  if (e.arm && I.armAdd) I.armAdd(g, e.arm[0], e.arm[1]);
  if (e.ten && R && R.alive) { if (e.ten > 0) addTen(S, g.id, R.id, e.ten); else S.ten[I.tk(g.id, R.id)] = clamp((S.ten[I.tk(g.id, R.id)] || 0) + e.ten, 0, 100); }
  if (e.ten2 && R2 && R2.alive) { if (e.ten2 > 0) addTen(S, g.id, R2.id, e.ten2); else S.ten[I.tk(g.id, R2.id)] = clamp((S.ten[I.tk(g.id, R2.id)] || 0) + e.ten2, 0, 100); }
  if (e.tenRR && R && R2 && R.alive && R2.alive) { if (e.tenRR > 0) addTen(S, R.id, R2.id, e.tenRR); else S.ten[I.tk(R.id, R2.id)] = clamp((S.ten[I.tk(R.id, R2.id)] || 0) + e.tenRR, 0, 100); }
  if (e.op && R && R.alive) S.rel[R.id][g.id].op = clamp(S.rel[R.id][g.id].op + e.op, -100, 100);
  if (e.peace && R && R.alive) { const w = warBetween(S, g.id, R.id); if (w && !w.result) { endWar(S, w, 'Frieden', null, null); inc(S, 'audPeace'); out.push('Der Krieg zwischen den ' + gname(g.id) + ' und den ' + gname(R.id) + ' ist vorbei.'); } S.ten[I.tk(g.id, R.id)] = clamp((S.ten[I.tk(g.id, R.id)] || 0) - 30, 0, 100); }
  const pactW = (x) => { if (x && x.alive && !warBetween(S, g.id, x.id) && S.rel[g.id][x.id].pact === 'none' && I.makePact) { I.makePact(S, g.id, x.id, e.pact || e.pact2, []); inc(S, 'audPact'); } };
  if (e.pact) pactW(R); if (e.pact2) pactW(R2);
  if (e.blk && R && R.alive) { const give = owned(S, R.id).filter(c => !(c.x === R.hq[0] && c.y === R.hq[1]) && c.hqi == null && neigh(S, c).some(n => n.owner === g.id)).slice(0, e.blk); give.forEach(c => { c.owner = g.id; }); if (give.length) { inc(S, 'audBlk', give.length); out.push(give.length + (give.length === 1 ? ' Block wechselt' : ' Blocks wechseln') + ' zu den ' + gname(g.id) + '.'); } }
  if (e.blkR && R && R.alive) { const give = owned(S, g.id).filter(c => !(c.x === g.hq[0] && c.y === g.hq[1]) && c.hqi == null && neigh(S, c).some(n => n.owner === R.id)).slice(0, e.blkR); give.forEach(c => { c.owner = R.id; }); if (give.length) out.push(give.length + (give.length === 1 ? ' Block geht' : ' Blocks gehen') + ' an die ' + gname(R.id) + '.'); }
  if (e.komp && R && R.alive && P.kompAdd) P.kompAdd(S, g, R.id, 'vom Paten', true); if (e.kompR && R && R.alive && P.kompAdd) P.kompAdd(S, R, g.id, 'vom Paten', true);
  if (e.pup) { g.pup = { until: S.day + e.pup, d: S.day }; buff(S, g, 'peace', 3, e.pup, 'Marionette des Paten'); buff(S, g, 'inc', -0.04, e.pup, 'Tribut an den Paten'); inc(S, 'audPup'); out.push('Die ' + gname(g.id) + ' sind bis Tag ' + (S.day + e.pup) + ' eine Marionette des Paten.'); }
  if (e.cop) { const c = copOf(S, t.C); if (c && c.st === 'dienst') { if (e.cop === 'bribe') { c.bribes = c.bribes || {}; c.bribes[g.id] = (c.bribes[g.id] || 0) + 10000; c.bribeN = (c.bribeN || 0) + 1; c.money += 10000; c.integ = Math.max(0, c.integ - 12); c.susp = (c.susp || 0) + 0.2; }
      else if (e.cop === 'kill') { c.st = 'tot'; c.until = S.day; inc(S, 'audCopKill'); } else if (e.cop === 'expose') { c.st = 'suspendiert'; } else if (e.cop === 'promo') c.rep = Math.min(1000, c.rep + 80); } }
  if (e.vip) { const v = vipOf(S, t.V); if (v && v.st === 'aktiv') { if (e.vip === 'sign' && I.vipSign) I.vipSign(S, v, g, 'Gefallen des Paten'); else if (e.vip === 'signR' && R && R.alive && I.vipSign) I.vipSign(S, v, R, 'Gefallen des Paten'); } }
  const pol = (x, why) => { if (!x || !x.alive) return; x.heat = clamp((x.heat || 0) + 15, 0, 100); if (rnd(S) < 0.5 && I.raid) { I.raid(S, x, why); inc(S, 'audRaid'); } else x.raidBonus = (x.raidBonus || 0) + 0.08; };
  if (e.raidR) pol(R, 'Razzia nach anonymem Hinweis'); if (e.raidG) pol(g, 'Razzia nach einem Verrat');
  const roles = x => (Array.isArray(x) ? x : [x]);
  ['A', 'B', 'X'].forEach(r => { const c = audRole(S, t, r); if (!inG(c, g)) return; if (e['rep' + r]) repAdd(S, c, e['rep' + r], 'Gefallen des Paten'); if (e['loy' + r]) c.tr.loyal = clamp(c.tr.loyal + e['loy' + r], 0, 100); });
  if (e.promo) { const c = audRole(S, t, e.promo); if (inG(c, g) && fr(c) && c.role === 'mitglied' && !g.lts.some(l => l.cid === c.id)) { c.role = 'kader'; g.lts.push({ name: c.nick, loyal: c.tr.loyal, ehrgeiz: c.tr.ehrgeiz, cid: c.id }); bio(S, c, 'Wird auf Rat des Paten in die Führungsriege der ' + g.name + ' geholt.'); } }
  if (e.free) { const c = audRole(S, t, e.free); if (inG(c, g) && c.st === 'knast') { c.until = Math.min(c.until || S.day, S.day + 1); bio(S, c, 'Bricht mit Hilfe des Paten aus dem Gefängnis aus.'); inc(S, 'audFree'); } }
  if (e.kill) roles(e.kill).forEach(r => { const c = audRole(S, t, r); if (!c || c.st === 'tot') return; const cg = S.gangs[c.gang]; const own = cg && cg.id === g.id; const wasBoss = cg && cg.leader.cid === c.id;
    const killer = own ? null : frees(S, g).sort((a, b) => b.tr.grausam - a.tr.grausam)[0] || null; killChar(S, c, killer, own ? 'auf Befehl der eigenen Gang getötet' : 'bei einem Anschlag der ' + g.name + ' getötet'); inc(S, 'audKill');
    if (cg) { dropMember(S, cg, c); cg.members = Math.max(1, cg.members - 1); if (wasBoss && cg.alive && I.leaderDies) I.leaderDies(S, cg, 'wird ermordet', [], true); } });
  if (e.injure) roles(e.injure).forEach(r => { const c = audRole(S, t, r); if (c && fr(c)) { const hg = S.gangs[c.gang]; injure(S, c, ri(S, 6, 14), 'Paten-Audienz'); if (hg && hg.leader.cid !== c.id) hg.members = Math.max(1, hg.members - 1); } });
  if (e.jail) { const c = audRole(S, t, e.jail); if (c && fr(c) && I.jail) { I.jail(S, c, ri(S, 20, 45), 'nach einer Falle verhaftet'); inc(S, 'audJail'); } }
  if (e.defect) { const c = audRole(S, t, e.defect); if (inG(c, g) && fr(c) && c.role !== 'boss') { const to = R && R.alive ? R : alive(S).filter(o => o.id !== g.id)[0]; if (to) { dropMember(S, g, c); I.promoteTo(S, c, to); inc(S, 'audDefect'); out.push('„' + c.nick + '“ läuft zu den ' + gname(to.id) + ' über.'); } } }
  if (e.leave) roles(e.leave).forEach(r => { const c = audRole(S, t, r); if (inG(c, g) && c.role !== 'boss') { dropMember(S, g, c); c.gang = -1; c.role = 'mitglied'; if (fr(c)) g.members = Math.max(1, g.members - 1); bio(S, c, 'Verlässt die ' + g.name + ' für immer.'); } });
  if (e.split) { const c = audRole(S, t, e.split); if (inG(c, g) && fr(c) && c.role !== 'boss' && g.members >= 16) { let lt = g.lts.find(l => l.cid === c.id); if (!lt) { lt = { name: c.nick, loyal: c.tr.loyal, ehrgeiz: c.tr.ehrgeiz, cid: c.id }; c.role = 'kader'; } else g.lts.splice(g.lts.indexOf(lt), 1);
      const ng = splinter(S, g, lt, 'Abspaltung: „' + c.nick + '“ erkennt die Führung nicht mehr an und gründet mit seinen Leuten eine eigene Gang.', []); if (ng) { inc(S, 'audSplit'); if (GC()) GC().note(S, g, 'Spaltung: „' + c.nick + '“ zieht mit seinen Leuten ab', 'scissors'); } else g.lts.push(lt); } }
  if (e.putsch) { const c = audRole(S, t, e.putsch); if (inG(c, g) && fr(c) && c.role !== 'boss') { const ob = boss(S, g); setLeader(S, g, c, 'Übernimmt mit dem Segen des Paten die Führung der ' + g.name + '.'); inc(S, 'audPutsch'); g.respect = clamp(g.respect - 5, 0, 100);
      log(S, { text: 'Machtwechsel bei den ' + gname(g.id) + ': „' + c.nick + '“ übernimmt die Führung' + (ob ? ', „' + ob.nick + '“ wird entmachtet' : '') + '.', type: 'putsch', color: g.color, gangs: [g.id], cid: c.id, prio: 2, big: memOk(S, 'v15put', 15) ? (memSet(S, 'v15put'), true) : undefined, title: 'Putsch!', v16: 'aud' }); } }
  if (e.fv && favAdd(S, g, e.fv, 'Audienz „' + nm + '“', t.k, true)) out.push('Die ' + gname(g.id) + ' schulden dem Paten ' + nGef(e.fv) + '.'); if (e.fvR && R && R.alive && favAdd(S, R, e.fvR, 'Audienz „' + nm + '“', t.k, true)) out.push('Die ' + gname(R.id) + ' schulden dem Paten ' + nGef(e.fvR) + '.');
  if (e.purge) { const L = chars(S).filter(c => c.gang === g.id && fr(c) && c.role === 'mitglied' && c.id !== t.A && c.id !== t.B); let n = Math.min(e.purge, Math.max(0, g.members - 10)); const dead = [];
    while (n-- > 0 && L.length) { const c = L.splice(Math.floor(rnd(S) * L.length), 1)[0]; killChar(S, c, null, 'bei einer Säuberung getötet'); g.members = Math.max(1, g.members - 1); dead.push(c.nick); } if (dead.length) { inc(S, 'audPurge'); out.push('Säuberung: ' + dead.length + ' Männer sterben.'); } }
  return out; }
P.audApply = audApply;
/* Antwort des Paten: Option oi (Index in den sichtbaren Optionen) */
function audAct(S, t, oi, auto) { const A0 = audInit(S); const s = audOf(t.k); const g = S.gangs[t.g]; if (!s || !g || !g.alive) return 'Die Lage hat sich geändert.';
  const os = P.audOpts(S, t); const o = os[oi] || os[os.length - 1];
  if (o.fav) { const f = favById(S, t.fv); const ftx = f && f.st === 'offen' && f.g === g.id ? favCall(S, f, 'auto', 'aud') : 'Die alte Schuld der ' + gname(g.id) + ' ist längst beglichen. Der Pate schickt sie ohne Antwort fort.'; inc(S, 'audFav'); if (auto) inc(S, 'audIgn');
    A0.h.push({ id: t.id, k: t.k, n: s.n, g: t.g, d: S.day, l: 'Erst die alte Schuld begleichen', ok: f && f.st === 'eingelöst' ? 1 : 0, r: ftx, auto: auto ? 1 : 0, who: audWho(S, t).n }); if (A0.h.length > 40) A0.h.shift(); return ftx; }
  const okC = o.p == null || rnd(S) < o.p; const gain = okC && !auto ? favGain(S, t, o) : []; /* v2.3: vor audApply bestimmen (Blocks/Geld verändern sonst die Chips) */
  const e = okC ? o.e : (o.alt || o.e); const txt = audFill(S, t, okC ? o.t : (o.altT || o.t)); const e2 = e && (e.fv || e.fvR) ? Object.assign({}, e, { fv: 0, fvR: 0 }) : e; const extra = audApply(S, t, e2); inc(S, okC ? 'audOk' : 'audBack'); if (auto) inc(S, 'audIgn');
  gain.forEach(([x, n]) => { const f = favAdd(S, x, n, 'Audienz „' + s.n + '“', t.k, true); if (f) extra.push('Die ' + gname(x.id) + ' schulden dem Paten dafür ' + nGef(n) + ' – vermerkt im Buch der Gefallen.'); });
  if (!auto) favRepAdd(S, favRepOf(e) - (o === os[os.length - 1] && e && e.resp < 0 ? 1 : 0));
  if (o.late && okC) { A0.late.push({ d: S.day + ri(S, o.late.in[0], o.late.in[1]), t: Object.assign({}, t), p: o.late.p, e: o.late.e, tx: o.late.t, n: s.n }); inc(S, 'audLateSet'); }
  if (o.next && okC) A0.next.push({ d: S.day + ri(S, o.next.in[0], o.next.in[1]), t: Object.assign({}, t, { k: o.next.k }) });
  A0.h.push({ id: t.id, k: t.k, n: s.n, g: t.g, d: S.day, l: audFill(S, t, o.l), ok: okC ? 1 : 0, r: txt, auto: auto ? 1 : 0, who: audWho(S, t).n }); if (A0.h.length > 40) A0.h.shift();
  log(S, { text: 'Paten-Audienz „' + s.n + '“ (' + gname(g.id) + '): ' + txt + (extra.length ? ' ' + extra.join(' ') : ''), type: 'intrige', color: '#e9b44c', gangs: [g.id].concat(t.R != null && e && (e.ten || e.kill || e.raidR || e.op || e.blk || e.peace) ? [t.R] : []), prio: 1, v16: 'aud' });
  if (o.ch && okC && GC()) GC().note(S, g, audFill(S, t, o.ch), s.i);
  return txt + (extra.length ? ' ' + extra.join(' ') : ''); }
P.audAct = audAct;
/* Spätfolgen: kommen Tage später – oder nie */
function audLateDaily(S) { const A0 = audInit(S); if (!A0.late.length) return; A0.late = A0.late.filter(L => { if (L.d > S.day) return true; const g = S.gangs[L.t.g]; if (!g || !g.alive) return false;
    if (rnd(S) < (L.p == null ? 1 : L.p)) { const extra = audApply(S, L.t, L.e); inc(S, 'audLate'); const txt = audFill(S, L.t, L.tx); A0.h.push({ id: L.t.id, k: L.t.k, n: L.n, g: L.t.g, d: S.day, l: 'Spätfolge', ok: 1, r: txt, late: 1 }); if (A0.h.length > 40) A0.h.shift();
      log(S, { text: 'Spätfolge der Paten-Audienz „' + L.n + '“: ' + txt + (extra.length ? ' ' + extra.join(' ') : ''), type: 'intrige', color: '#e9b44c', gangs: [g.id], prio: 1, v16: 'aud' }); }
    else inc(S, 'audLateNo'); return false; }); }
P.audLateDaily = audLateDaily;

/* =================== v2.3 Paten-Hof: Buch der Gefallen =================== */
/* S.aud.fav = { id, L: [{ id, g, gn, why, d, n (1–3), st: offen|eingelöst|verweigert|verfallen, wh: [{d, why}], end, how, ask }], rep (−100 Furcht … +100 Gnade), gr: {gangId: Tag der letzten Weigerung} }.
   Alles optional und lazy angelegt: alte Spielstände laden ohne Migration. Wer dem Paten etwas schuldet, zahlt sichtbar zurück – oder weigert sich und trägt die Folgen. */
function favInit(S) { const A0 = audInit(S); const B = A0.fav || (A0.fav = { id: 0, L: [], rep: 0, gr: {} }); if (!Array.isArray(B.L)) B.L = []; if (typeof B.rep !== 'number' || !isFinite(B.rep)) B.rep = 0; if (!B.gr || typeof B.gr !== 'object') B.gr = {}; return B; }
P.favInit = favInit;
const favB = S => (S.aud && S.aud.fav && Array.isArray(S.aud.fav.L) ? S.aud.fav : null);
const favOpenL = S => { const B = favB(S); return B ? B.L.filter(f => f.st === 'offen') : []; };
P.favOpen = (S, gid) => favOpenL(S).filter(f => gid == null || f.g === gid);
const favOf = (S, gid) => favOpenL(S).find(f => f.g === gid) || null;
P.favOf = favOf;
const favById = (S, id) => { const B = favB(S); return B && id != null ? B.L.find(f => f.id === id) || null : null; };
P.favById = favById;
const nGef = n => (n >= 3 ? 'drei Gefallen' : n === 2 ? 'zwei Gefallen' : 'einen Gefallen');
P.nGef = nGef;
/* Ruf des Paten zwischen Gnade (+) und Furcht (−) */
P.favRep = S => { const B = favB(S); return B ? B.rep : 0; };
P.favRepTxt = S => { const r = P.favRep(S); return r >= 50 ? 'Der Gnädige' : r >= 20 ? 'Gütig, aber wachsam' : r > -20 ? 'Undurchschaubar' : r > -50 ? 'Gefürchtet' : 'Der Schrecken der Stadt'; };
function favRepAdd(S, v) { if (!v || !isFinite(v)) return; const B = favInit(S); B.rep = clamp(Math.round((B.rep + v) * 10) / 10, -100, 100); }
P.favRepAdd = favRepAdd;
/* Gnade/Furcht aus einer Antwort des Paten ablesen */
function favRepOf(e) { if (!e) return 0; const n = x => (x == null ? 0 : Array.isArray(x) ? x.length : 1); let fu = n(e.kill) * 5 + n(e.injure) * 2 + (e.purge ? 6 : 0) + (e.jail ? 2 : 0) + (e.raidR || e.raidG ? 2 : 0) + (e.putsch ? 3 : 0) + (e.pup ? 4 : 0) + (e.cop === 'kill' ? 5 : 0) + (e.respR < 0 ? 1 : 0) + (e.cohR < 0 ? 1 : 0);
  let gn = (e.resp > 0 ? e.resp : 0) + (e.peace ? 5 : 0) + (e.free ? 3 : 0) + (e.m < 0 ? 2 : 0) + (e.coh > 0 ? 1 : 0) + (e.mor > 0 ? 1 : 0) + (e.ten < 0 ? 1 : 0); return (gn - fu) * 0.6; }
P._favRepOf = favRepOf;
function favAdd(S, g, n, why, src, quiet) { if (!g || !g.alive || !(n > 0)) return null; const B = favInit(S); n = clamp(Math.round(n), 1, 3); why = String(why || 'ein Dienst des Paten');
  let f = favOf(S, g.id);
  if (f) { f.n = Math.min(3, f.n + n); f.wh = (f.wh || []).concat({ d: S.day, why }).slice(-4); f.d2 = S.day; }
  else { if (favOpenL(S).length >= 12) return null; f = { id: ++B.id, g: g.id, gn: g.name, why, d: S.day, n, st: 'offen', src: src || '', wh: [{ d: S.day, why }] }; B.L.push(f); }
  if (f.n >= 3) f.hook = 1; /* Phase 2: starke Gefallen = wiederverwendbare Haken */
  inc(S, 'favAdd');
  if (!quiet) log(S, { text: 'Buch der Gefallen: Die ' + gname(g.id) + ' stehen jetzt in der Schuld des Paten (' + why + ')' + (f.n > 1 ? ' – insgesamt ' + nGef(f.n) + '.' : '.'), type: 'intrige', color: '#e9b44c', gangs: [g.id], prio: 1, v23: 'fav' });
  favTrim(S); return f; }
P.favAdd = favAdd;
function favTrim(S) { const B = favB(S); if (!B) return; const cl = B.L.filter(f => f.st !== 'offen'); if (cl.length > 20) { const keep = new Set(cl.slice(-20)); B.L = B.L.filter(f => f.st === 'offen' || keep.has(f)); } }
/* Chance, dass die Schuldner sich weigern: ehrgeizige, illoyale Bosse und starke Gangs eher; ein gefürchteter Pate wird seltener versetzt, ein gnädiger öfter */
function favRefP(S, f) { const g = S.gangs[f.g]; if (!g || !g.alive) return 0; if (g.pup && g.pup.until > S.day) return 0; const b = boss(S, g); const r = P.favRep(S);
  const top = alive(S).slice().sort((a, c) => strength(c) - strength(a))[0];
  const B = favB(S); const old = B && B.gr[g.id] != null && S.day - B.gr[g.id] < 150 ? 0.08 : 0;
  return clamp(0.12 + (f.n - 1) * 0.05 + (b && b.tr ? ((b.tr.ehrgeiz || 50) - 50) / 300 - ((b.tr.loyal || 50) - 50) / 400 : 0) + (r > 0 ? r / 400 : r / 250) + (top && top.id === g.id ? 0.06 : 0) + old, 0.03, 0.5); }
P.favRefP = favRefP;
/* Krieg, in dem der Schuldner der schwächeren Seite beistehen kann (der Pate hält die Waage) */
function favWarPick(S, f) { const g = S.gangs[f.g]; if (!g || !g.alive) return null; let best = null;
  activeWars(S).forEach(w => { if (w.result || (w.A || []).includes(g.id) || (w.B || []).includes(g.id)) return; const sa = (w.A || []).map(id => S.gangs[id]).filter(x => x && x.alive), sb = (w.B || []).map(id => S.gangs[id]).filter(x => x && x.alive); if (!sa.length || !sb.length) return;
    const ta = sa.reduce((s, x) => s + strength(x), 0), tb = sb.reduce((s, x) => s + strength(x), 0); const weak = ta <= tb ? sa : sb, strong = ta <= tb ? sb : sa;
    const h = weak.slice().sort((a, c) => strength(c) - strength(a))[0], e = strong.slice().sort((a, c) => strength(c) - strength(a))[0]; if (!h || !e || !S.rel[g.id] || !S.rel[g.id][e.id] || S.rel[g.id][e.id].pact !== 'none') return;
    const gap = Math.max(ta, tb) / Math.max(1, Math.min(ta, tb)); if (!best || gap > best.gap) best = { w, h, e, gap }; });
  return best; }
P.favWarPick = favWarPick;
const favTarget = (S, f) => alive(S).filter(o => o.id !== f.g).sort((a, c) => strength(c) - strength(a))[0] || null;
const favAmt = (S, f) => { const g = S.gangs[f.g]; return Math.round(clamp((g ? g.money : 0) * 0.06 * f.n, 6000 * f.n, 45000 * f.n) / 500) * 500; };
P.favAmt = favAmt;
function favBest(S, f) { const g = S.gangs[f.g]; if (favWarPick(S, f) && rnd(S) < 0.55) return 'krieg'; if (g && g.money > 30000 && rnd(S) < 0.7) return 'tribut'; return favTarget(S, f) ? 'verrat' : 'tribut'; }
function favClose(S, f, st, how, txt, ok, gangs, prio) { const A0 = audInit(S); f.st = st; f.end = S.day; f.how = how; f.res = txt; const g = S.gangs[f.g]; const b = g ? boss(S, g) : null;
  A0.h.push({ id: 'f' + f.id, k: 'gefallen', n: 'Buch der Gefallen', g: f.g, d: S.day, l: st === 'verweigert' ? 'Gefallen verweigert' : how === 'freiwillig' ? 'Schuld von sich aus beglichen' : 'Gefallen eingefordert', ok: ok ? 1 : 0, r: txt, who: b ? fullName(b) : '' }); if (A0.h.length > 40) A0.h.shift();
  log(S, { text: txt, type: 'intrige', color: '#e9b44c', gangs: gangs || [f.g], prio: prio || 1, v23: 'fav' }); favTrim(S); }
function favTribute(S, f, vol) { const g = S.gangs[f.g]; const amt = favAmt(S, f); const pay = Math.max(0, Math.min(amt, Math.floor(g.money))); g.money -= pay; I.led(S, g, 'Gefallen an den Paten', -pay, true);
  const inf = 4 * f.n; if (S.player && typeof S.player.shadow === 'number' && !S.player.sandbox) S.player.shadow += inf;
  return { k: 'tribut', gangs: [g.id], prio: 1, txt: (vol ? 'Buch der Gefallen: Ohne dass der Pate fragen muss, begleichen die ' : 'Buch der Gefallen: Der Pate fordert ein – die ') + gname(g.id) + (vol ? ' ihre Schuld: ' : ' zahlen: ') + 'Ein Koffer mit ' + money$(pay) + ' wechselt im Hinterzimmer den Besitzer' + (pay < amt * 0.5 ? ' – mehr war nicht in der Kasse' : '') + '. Einfluss des Paten +' + inf + '. Die Schuld ist beglichen.' }; }
function favWar(S, f, vol) { const g = S.gangs[f.g]; const W = favWarPick(S, f); if (!W) return null; const { w, h, e } = W; const n = f.n;
  buff(S, h, 'def', 0.05 + 0.02 * n, 15, 'Beistand (Buch der Gefallen)'); const guns = I.armAdd ? I.armAdd(h, 'sturm', 3 * n) : 0; const cost = Math.min(Math.max(0, Math.floor(g.money)), 8000 * n); g.money -= cost; I.led(S, g, 'Kriegshilfe für ' + gname(h.id) + ' (Gefallen des Paten)', -cost, true);
  w.weary = w.weary || {}; w.weary[e.id] = (w.weary[e.id] || 0) + 8 * n; addTen(S, g.id, e.id, 12); if (S.rel[h.id] && S.rel[h.id][g.id]) S.rel[h.id][g.id].op = clamp(S.rel[h.id][g.id].op + 10, -100, 100);
  return { k: 'krieg', gangs: [g.id, h.id, e.id], prio: 2, txt: 'Buch der Gefallen: ' + (vol ? 'Die ' + gname(g.id) + ' erinnern sich an ihre Schuld beim Paten und' : 'Der Pate fordert ein – die ' + gname(g.id)) + ' schicken ' + (guns ? guns + ' Sturmgewehre und ' : '') + 'ihre besten Schützen zu den ' + gname(h.id) + ', die im Krieg „' + w.name + '“ gegen die ' + gname(e.id) + ' wanken. Die ' + gname(e.id) + ' werden kriegsmüde. Die Schuld ist beglichen.' }; }
function favBetray(S, f, vol) { const g = S.gangs[f.g]; const T = favTarget(S, f); if (!T) return null; const n = f.n; const pact = S.rel[g.id] && S.rel[g.id][T.id] && S.rel[g.id][T.id].pact !== 'none';
  T.heat = clamp((T.heat || 0) + 10 + 4 * n, 0, 100); buff(S, T, 'def', -0.06, 15, 'Verraten (Buch der Gefallen)'); let raided = false; if (I.raid && rnd(S) < 0.35 + 0.15 * n) { I.raid(S, T, 'Razzia nach einem Tipp aus der Unterwelt'); raided = true; } else T.raidBonus = (T.raidBonus || 0) + 0.08;
  addTen(S, g.id, T.id, 10); if (pact && S.rel[T.id] && S.rel[T.id][g.id]) S.rel[T.id][g.id].op = clamp(S.rel[T.id][g.id].op - 30, -100, 100);
  return { k: 'verrat', gangs: [g.id, T.id], prio: 2, txt: 'Buch der Gefallen: ' + (vol ? 'Um ihre Schuld beim Paten zu tilgen, verraten die ' + gname(g.id) : 'Auf Geheiß des Paten verraten die ' + gname(g.id)) + ' die Verstecke der ' + gname(T.id) + ' – ' + (raided ? 'die Polizei stürmt noch in der Nacht ihre Lagerhäuser.' : 'Fahnder notieren jede Adresse, die Hitze steigt.') + (pact ? ' Ein Verrat unter Partnern – das vergessen die ' + gname(T.id) + ' nie.' : '') + ' Die Schuld ist beglichen.' }; }
function favRefuse(S, f) { const g = S.gangs[f.g]; const B = favInit(S); const b = boss(S, g); B.gr[g.id] = S.day;
  buff(S, g, 'raid', 0.15, 40, 'Groll des Paten'); buff(S, g, 'inc', -0.03, 40, 'Groll des Paten'); g.coh = clamp((g.coh == null ? 50 : g.coh) - 5, 0, 100); g.respect = clamp(g.respect - 4, 0, 100);
  alive(S).forEach(o => { if (o.id !== g.id && S.rel[o.id] && S.rel[o.id][g.id]) S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 6, -100, 100); }); inc(S, 'favRef');
  const txt = 'Buch der Gefallen: Die ' + gname(g.id) + ' weigern sich, ihre Schuld beim Paten zu begleichen.' + (b ? ' „' + b.nick + '“ lässt ausrichten, man schulde niemandem etwas.' : '') + ' Die Unterwelt hält den Atem an – wer den Paten versetzt, steht allein: Razzia-Risiko spürbar höher und Einkommen kaum niedriger für 40 Tage, Zusammenhalt −5, Ansehen −4.';
  favClose(S, f, 'verweigert', 'verweigert', txt, 0, [g.id], 2); return txt; }
/* Einen Gefallen einlösen. kind: krieg | tribut | verrat | auto · src: 'vol' = die Gang zahlt von sich aus (keine Weigerung), sonst fordert der Pate */
function favCall(S, f, kind, src) { const g = f ? S.gangs[f.g] : null; if (!f || f.st !== 'offen' || !g || !g.alive) return 'Diese Schuld ist schon beglichen.';
  const vol = src === 'vol'; if (!vol && rnd(S) < favRefP(S, f)) return favRefuse(S, f);
  if (!kind || kind === 'auto') kind = favBest(S, f); let r = null;
  if (kind === 'krieg') r = favWar(S, f, vol); if (!r && kind === 'verrat') r = favBetray(S, f, vol); if (!r) r = favTribute(S, f, vol);
  inc(S, 'favCall'); inc(S, 'favCall_' + r.k); if (vol) inc(S, 'favVol');
  favClose(S, f, 'eingelöst', vol ? 'freiwillig' : r.k, r.txt, 1, r.gangs, r.prio); f.kind = r.k; return r.txt; }
P.favCall = favCall;
/* Täglich: Schulden aufgelöster Gangs verfallen, alte Schulden verjähren, manche Gangs zahlen von sich aus */
function favDaily(S) { const B = favB(S); if (!B) return; if (S.day % 10 === 0 && B.rep) B.rep = Math.round(B.rep * 0.95 * 10) / 10;
  B.L.filter(f => f.st === 'offen').forEach(f => { const g = S.gangs[f.g];
    if (!g || !g.alive) { f.st = 'verfallen'; f.end = S.day; f.how = 'Gang aufgelöst'; inc(S, 'favLapse'); return; }
    if (S.day - (f.d2 || f.d) > 200) { f.st = 'verfallen'; f.end = S.day; f.how = 'verjährt'; inc(S, 'favLapse'); return; }
    if (S.day - (f.d2 || f.d) >= 30 && rnd(S) < 0.006 * f.n) favCall(S, f, 'auto', 'vol'); });
  favTrim(S); }
P.favDaily = favDaily;
/* nächste Schuld, die der Pate einfordern könnte (≥ 10 Tage alt, höchstens alle 20 Tage gefragt) */
P.favNextAsk = S => favOpenL(S).filter(f => S.day - f.d >= 10 && (f.ask == null || S.day - f.ask >= 20) && S.gangs[f.g] && S.gangs[f.g].alive).sort((a, b) => a.d - b.d)[0] || null;
/* Daten für die Anzeige des Buchs */
P.favBook = S => { const B = favB(S); const L = B ? B.L : []; return { rep: B ? B.rep : 0, repTxt: P.favRepTxt(S), open: L.filter(f => f.st === 'offen').sort((a, b) => a.d - b.d), closed: L.filter(f => f.st !== 'offen').slice(-12).reverse() }; };
/* HTML für den Paten-Büro-Tab „Audienzen“ (Hook in ui.js: pateAud). H = { esc, gSpan, fmt } aus ui.js, alles optional */
P.favHtml = (S, H) => { H = H || {}; const esc = H.esc || (x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))); const gS = H.gSpan || (id => esc(gname(id))); const fm = H.fmt || esc;
  const K = P.favBook(S); const r = K.rep; const dots = n => '●'.repeat(n) + '○'.repeat(Math.max(0, 3 - n));
  const ST = { eingelöst: 'eingelöst', verweigert: 'verweigert', verfallen: 'verfallen' }; const HOW = { krieg: 'Beistand im Krieg', tribut: 'Tribut', verrat: 'Verrat', freiwillig: 'von sich aus', verweigert: 'Weigerung', 'Gang aufgelöst': 'Gang aufgelöst', verjährt: 'verjährt' };
  return '<div class="sect">BUCH DER GEFALLEN<small style="margin-left:8px;color:var(--dim)">' + K.open.length + ' offen</small></div>' +
    '<div class="note">Ruf des Paten: <b>' + esc(K.repTxt) + '</b> (' + (r >= 0 ? 'Gnade +' : 'Furcht ') + Math.round(r) + '). Wer dir etwas schuldet, zahlt irgendwann – mit Geld, mit Männern im Krieg oder mit Verrat. Wer sich weigert, steht allein.</div>' +
    (K.open.length ? K.open.map(f => '<div class="lt"><span>' + gS(f.g) + ' · ' + fm((f.wh && f.wh.length > 1 ? f.wh.map(x => x.why).slice(-2).join(' · ') : f.why)) + '</span><span title="' + esc(nGef(f.n)) + '">' + dots(f.n) + ' <small>seit Tag ' + f.d + ' · Weigerung: ' + I.chW(favRefP(S, f)) + '</small></span></div>').join('') : '<div class="note">Noch schuldet dir niemand einen Gefallen.</div>') +
    (K.closed.length ? '<div class="sect">BEGLICHEN &amp; GEBROCHEN</div>' + K.closed.map(f => '<div class="lt"><span>' + gS(f.g) + ' · ' + fm(f.why) + '</span><span>' + (f.st === 'verweigert' ? '✗ ' : f.st === 'eingelöst' ? '✓ ' : '· ') + esc(ST[f.st] || f.st) + (f.how && HOW[f.how] && f.st !== 'verweigert' ? ' (' + esc(HOW[f.how]) + ')' : '') + ' <small>Tag ' + (f.end != null ? f.end : f.d) + '</small></span></div>').join('') : ''); };
/* Audienz: gewichtete Auswahl nach dem Ruf des Paten – ein gefürchteter Pate zieht blutige Bitten an, ein gnädiger die kleinen Leute */
function audW(S, s) { const r = P.favRep(S); let w = 1; if (r < 0 && s.o.some(o => o.e && (o.e.kill || o.e.purge))) w += -r / 40; if (r > 0 && (s.who === 'N' || s.who === 'V')) w += r / 40; return w; }
function wpick(S, arr, wf) { const ws = arr.map(wf); const sum = ws.reduce((a, b) => a + b, 0); let x = rnd(S) * sum; for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x < 0) return arr[i]; } return arr[arr.length - 1]; }


/* =================== Paten-Entscheidungen (≈ 1 alle 3–4 Tage, nie blockierend) =================== */
const pateF = (S, x) => S.gangs[x.g] && S.gangs[x.g].alive;
const slot = i => ({ l: 'Option ' + (i + 1), d: '', f(S, x) { return x.aud ? audAct(S, x.aud, i, !!x._auto) : x.ks ? (x.ks[i] ? (dekretSet(S, x.ks[i]), 'Das Dekret „' + DEKRET[x.ks[i]].n + '“ gilt bis zum Ende der Ära.') : 'Der Pate lässt die Stadt in dieser Ära ohne Dekret.') : ''; } });
P.DEC = {
  pate_projekt: { t: 'Bauwettlauf', icon: 'building-2', npc: 'pate', gen(S, x) { if (!x) return null; const p = (S.proj || []).find(q => q.id === x.p && q.st === 'bau'); if (!p || !S.gangs[p.g].alive) return null;
      return { g: p.g, p: p.id, txt: 'Die ' + gname(p.g) + ' bauen am ' + PROJ[p.k].n + ' (' + Math.round(p.prog) + ' von 100 fertig). Wenn es fertig ist, gehört der Stadt ein neues Machtzentrum. Greifst du ein?' }; },
    opts: [{ l: 'Baustelle sabotieren', d: 'Fortschritt deutlich niedriger, die Gang verdächtigt ihren ärgsten Feind.', f(S, x) { const p = (S.proj || []).find(q => q.id === x.p && q.st === 'bau'); if (!p) return 'Zu spät.'; p.prog = Math.max(0, p.prog - 30); p.sab = (p.sab || 0) + 1; const foe = alive(S).filter(o => o.id !== p.g).sort((a, b) => S.rel[p.g][a.id].op - S.rel[p.g][b.id].op)[0]; if (foe) addTen(S, p.g, foe.id, 12); return 'Ein Kran stürzt um, die Baustelle steht still' + (foe ? ' – die ' + gname(p.g) + ' verdächtigen die ' + gname(foe.id) : '') + '.'; } },
      { l: 'Genehmigungen beschleunigen', d: 'Fortschritt spürbar höher. Die Bauherren schulden dir einen Gefallen.', f(S, x) { const p = (S.proj || []).find(q => q.id === x.p && q.st === 'bau'); if (!p) return 'Zu spät.'; p.prog = Math.min(99, p.prog + 15); const fg = favAdd(S, S.gangs[p.g], 1, 'Genehmigungen für ' + PROJ[p.k].n, 'proj', true); return 'Im Bauamt werden Stempel plötzlich schneller gesetzt.' + (fg ? ' Die ' + gname(p.g) + ' stehen jetzt im Buch der Gefallen.' : ''); } },
      { l: 'Ignorieren', d: 'Der Bau läuft weiter.', def: 1, f() { return 'Die Kräne drehen sich weiter.'; } }] },
  pate_komp: { t: 'Kompromat angeboten', icon: 'folder-open', npc: 'pate', gen(S, x) { if (!x || !pateF(S, x) || !S.gangs[x.t] || !S.gangs[x.t].alive) return null; return { g: x.g, a: x.t, t: x.t, txt: 'Ein Informant bietet dir Fotos an, die die ' + gname(x.t) + ' in Bedrängnis bringen. Die ' + gname(x.g) + ' würden alles dafür geben.' }; },
    opts: [{ l: 'Den Gang A zuspielen', d: 'Sie haben ein Druckmittel gegen die Gang B.', f(S, x) { kompAdd(S, S.gangs[x.g], x.t, 'anonyme Quelle', true); return 'Ein brauner Umschlag landet im Hauptquartier der ' + gname(x.g) + '.'; } },
      { l: 'Vernichten', d: 'Die Gang B schulden dir einen Gefallen, Spannung zwischen beiden −10.', f(S, x) { addTen(S, x.g, x.t, -10); const fg = favAdd(S, S.gangs[x.t], 1, 'vernichtetes Kompromat', 'komp', true); return 'Die Negative brennen im Kamin.' + (fg ? ' Die ' + gname(x.t) + ' wissen, wem sie das verdanken – vermerkt im Buch der Gefallen.' : ''); } },
      { l: 'Ignorieren', d: 'Der Informant verkauft an den Meistbietenden.', def: 2, f(S, x) { if (rnd(S) < 0.5) { kompAdd(S, S.gangs[x.g], x.t, 'gekauft', true); return 'Die ' + gname(x.g) + ' kaufen die Fotos selbst.'; } return 'Der Informant verschwindet mit seinen Fotos.'; } }] },
  pate_ziel: { t: 'Kriegsziel in Reichweite', icon: 'target', npc: 'pate', gen(S, x) { if (!x) return null; const w = (S.wars || []).find(z => z.id === x.w && !z.result); if (!w || !w.goal || w.goal.done || w.goal.ab) return null;
      return { g: w.goal.by, a: w.goal.by, b: w.goal.vs, w: w.id, txt: 'Im Krieg „' + w.name + '“ greifen die ' + gname(w.goal.by) + ' nach ihrem Kriegsziel: ' + P.goalTxt(S, w) + '. Die ' + gname(w.goal.vs) + ' wanken.' }; },
    opts: [{ l: 'Verteidiger warnen', d: 'Die Angreifer werden kriegsmüde (+20).', f(S, x) { const w = (S.wars || []).find(z => z.id === x.w && !z.result); if (!w) return 'Der Krieg ist vorbei.'; w.weary[x.a] = (w.weary[x.a] || 0) + 20; return 'Die ' + gname(x.b) + ' wissen plötzlich, wo der nächste Angriff kommt.'; } },
      { l: 'Angreifern Waffen schicken', d: '10 Sturmgewehre für die Gang A – sie schulden dir einen Gefallen.', f(S, x) { const g = S.gangs[x.a]; if (!g || !g.alive) return 'Zu spät.'; I.armAdd(g, 'sturm', 10); const fg = favAdd(S, g, 1, 'Waffen im Krieg', 'ziel', true); return 'Eine Kiste ohne Absender: zehn Sturmgewehre für die ' + gname(x.a) + '.' + (fg ? ' Der Absender steht im Buch der Gefallen.' : ''); } },
      { l: 'Ignorieren', d: 'Der Krieg nimmt seinen Lauf.', def: 1, f() { return 'Du lässt die Waffen sprechen.'; } }] },
  pate_auktion: { t: 'Schwarzmarkt-Auktion', icon: 'gavel', npc: 'pate', gen(S, x) { const MK = I.mkF && I.mkF(); const A = MK && S.mk && S.mk.auc; if (!A || !x || A.id !== x.a || A.burst) return null; const B = A.by.filter(id => S.gangs[id] && S.gangs[id].alive); if (!B.length) return null;
      const weak = B.slice().sort((a, b) => S.gangs[a].money - S.gangs[b].money)[0]; return { g: B[0], a: weak, au: A.id, txt: MK.DEAL[A.dk].n + ' ' + MK.DEAL[A.dk].who + ' versteigert am Tag ' + A.at + ' ' + I.mkF().aucName(A) + '. Zugelassen: ' + B.map(id => 'die ' + gname(id)).join(', ') + '. Mischst du mit?' }; },
    opts: [{ l: 'Dem Außenseiter Geld vorstrecken', d: 'Die ärmste Bieter-Gang bietet bis zu deutlich mehr – und schuldet dir einen Gefallen.', f(S, x) { const A = S.mk && S.mk.auc; if (!A || A.id !== x.au) return 'Die Auktion ist schon vorbei.'; A.boost = x.a; favAdd(S, S.gangs[x.a], 1, 'Geld für die Schwarzmarkt-Auktion', 'auktion', true); return 'Ein stiller Geldgeber steht hinter den ' + gname(x.a) + '. Der Betrag steht im Buch der Gefallen.'; } },
      { l: 'Der Polizei einen Tipp geben', d: 'Die Auktion platzt, alle Bieter Hitze +6, das Stück bleibt beim Händler.', f(S, x) { const A = S.mk && S.mk.auc; if (!A || A.id !== x.au) return 'Die Auktion ist schon vorbei.'; A.burst = 1; A.by.forEach(id => { const g = S.gangs[id]; if (g && g.alive) g.heat = clamp(g.heat + 6, 0, 100); }); log(S, { text: 'Razzia im Hinterzimmer: Die Polizei sprengt die Schwarzmarkt-Auktion um ' + I.mkF().aucName(A) + '. Die Bieter fliehen durch den Hinterausgang, das Stück bleibt verschwunden.', type: 'polizei', color: '#7fb0ff', gangs: A.by.slice(), prio: 2 }); return 'Blaulicht vor dem Auktionshaus.'; } },
      { l: 'Raushalten', d: 'Das höchste Gebot gewinnt.', def: 1, f() { return 'Möge der Reichste gewinnen.'; } }] },
  pate_dekret: { t: 'Paten-Dekret', icon: 'scroll-text', npc: 'pate', gen(S, x) { const E = eraInit(S); if (!x || E.dec || !x.ks) return null; const N = ERAS[E.i];
      return { ks: x.ks, ai: 0, ol: x.ks.map(k => [DEKRET[k].n, DEKRET[k].s + ' (' + Object.keys(DEKRET[k].fx).map(f => P.fxTxt(f, DEKRET[k].fx[f])).join(', ') + ')']).concat([['Kein Dekret', 'Die Stadt bleibt in dieser Ära ohne Paten-Regel.']]),
        txt: 'Die ' + N.n + ' hat begonnen. Welches Dekret erlässt der Pate für die ganze Stadt? Es gilt bis Tag ' + E.next + ' und endet mit der Ära.' }; },
    opts: [slot(0), slot(1), slot(2), Object.assign(slot(3), { def: 1 })] },
  /* v2.3: Buch der Gefallen – der Pate fordert eine offene Schuld ein */
  pate_gefallen: { t: 'Buch der Gefallen', icon: 'book-open', npc: 'pate', gen(S, x) { const f = x && favById(S, x.f); const g = f && S.gangs[f.g]; if (!f || f.st !== 'offen' || !g || !g.alive) return null;
      const W = favWarPick(S, f), T = favTarget(S, f); const ks = (W ? ['krieg'] : []).concat(['tribut']).concat(T ? ['verrat'] : []).concat(['spaeter']);
      const OL = { krieg: W ? ['Beistand im Krieg einfordern', 'Die ' + gname(g.id) + ' schicken Männer und Waffen zu den ' + gname(W.h.id) + ', die im Krieg „' + W.w.name + '“ gegen die ' + gname(W.e.id) + ' wanken.'] : null,
        tribut: ['Tribut einfordern', 'Etwa ' + money$(favAmt(S, f)) + ' aus der Kasse der ' + gname(g.id) + ', dein Einfluss +' + 4 * f.n + '.'],
        verrat: T ? ['Verrat an den ' + gname(T.id) + ' verlangen', 'Die ' + gname(g.id) + ' verraten die Verstecke der stärksten Gang an die Polizei – Razzia möglich, Spannung steigt.'] : null,
        spaeter: ['Die Schuld stehen lassen', 'Das Buch bleibt offen. Irgendwann zahlen sie von selbst – oder du fragst später.'] };
      return { g: g.id, a: g.id, b: T ? T.id : null, f: f.id, kinds: ks, ai: ks.length - 1, ol: ks.map(k => OL[k]),
        txt: 'Im Buch der Gefallen steht: Die ' + gname(g.id) + ' schulden dir ' + nGef(f.n) + ' – ' + f.why + ' (seit Tag ' + f.d + '). Dein Ruf: ' + P.favRepTxt(S) + '. Wer den Paten versetzt, riskiert seinen Groll – Weigerung: ' + I.chW(favRefP(S, f)) + '. Wie forderst du ein?' }; },
    opts: [0, 1, 2, 3].map(i => ({ l: 'Option ' + (i + 1), d: '', def: i === 3 ? 1 : undefined, f(S, x) { const k = x.kinds && x.kinds[i]; const f = favById(S, x.f); if (!k || k === 'spaeter') { if (f) f.ask = S.day; return 'Der Pate klappt das Buch wieder zu. Die Schuld läuft nicht weg.'; } return favCall(S, f, k, 'pate'); } })) },
  pate_aud: { t: 'Audienz beim Paten', icon: 'crown', npc: 'pate', gen(S, x) { const t = x && x.t; const s = t && audOf(t.k); const g = t && S.gangs[t.g]; if (!s || !g || !g.alive) return null; const W = audWho(S, t); if (W.c != null && !(S.ch[W.c] && S.ch[W.c].st !== 'tot')) return null;
      const os = P.audOpts(S, t); if (os.length < 2) return null;
      return { g: g.id, a: g.id, b: t.R, aud: t, c: W.c, cop: W.cop, vip: W.vip, civ: W.civ ? 1 : 0, pn: null, who: W.n, story: s.n, sic: s.i, ai: os.length - 1,
        ol: os.map(o => [audFill(S, t, o.l), audFill(S, t, o.d).replace(/(\d{1,3})\.000 \$/g, (m, n) => money$(Math.round(+n * 1000 * clamp(((g.income || 20000) / 25000), 0.6, 2.5) / 1000) * 1000))]), chips: os.map(o => P.audChips(S, t, o)), txt: audFill(S, t, s.t) + favNote(S, g) }; },
    opts: [slot(0), slot(1), slot(2), Object.assign(slot(3), { def: 1 })] }
};
/* v2.3: Hinweis aus dem Buch der Gefallen im Audienz-Text */
function favNote(S, g) { const f = favOf(S, g.id); if (f) return ' (Im Buch der Gefallen: Die ' + gname(g.id) + ' schulden dir noch ' + nGef(f.n) + ', seit Tag ' + f.d + '.)'; const B = favB(S); if (B && B.gr[g.id] != null && S.day - B.gr[g.id] < 120) return ' (Im Buch der Gefallen: Die ' + gname(g.id) + ' haben dir an Tag ' + B.gr[g.id] + ' einen Gefallen verweigert.)'; return ''; }
P.favNote = favNote;
function pateDaily(S) { const Pt = S.pate || (S.pate = { next: 6, n: 0 }); const A0 = audInit(S); const E = eraInit(S);
  audLateDaily(S); favDaily(S);
  if (S.day < Pt.next || (S.decisions || []).some(d => !d.done && d.npc === 'pate')) return;
  const al = alive(S); const tries = [];
  if (!E.dec && !E.decAsk && S.day > E.start) { const last = (E.decH || []).slice(-1)[0]; const ks = Object.keys(DEKRET).filter(k => !last || last.k !== k); const pk = []; while (pk.length < 3 && ks.length) pk.push(ks.splice(Math.floor(rnd(S) * ks.length), 1)[0]); tries.push(['pate_dekret', { ks: pk }, () => { E.decAsk = 1; }, 1]); }
  { A0.next = A0.next.filter(n => n.d > S.day - 15); const nx = A0.next.find(n => n.d <= S.day); if (nx) tries.push(['pate_aud', { t: nx.t }, () => { A0.next = A0.next.filter(n => n !== nx); }, 1]); } /* v2.2.1 Fix: Folgeakt erst austragen, wenn er wirklich gestellt wurde (vorher ging er verloren, wenn am selben Tag ein Ära-Dekret kam); kann er 15 Tage lang nicht gestellt werden (Person tot), verfällt er */
  { const A = S.mk && S.mk.auc; if (A && !A.asked && !A.burst && A.at > S.day) tries.push(['pate_auktion', { a: A.id }, () => { A.asked = 1; }]); }
  { const ff = P.favNextAsk(S); if (ff) tries.push(['pate_gefallen', { f: ff.id }, () => { ff.ask = S.day; }]); } /* v2.3: Buch der Gefallen */
  activeWars(S).filter(w => w.goal && !w.goal.done && !w.goal.ab && !w.goal.asked && S.day - w.start >= 4 && (w.goal.k !== 'block' || (cell(S, w.goal.x, w.goal.y) && neigh(S, cell(S, w.goal.x, w.goal.y)).some(n => n.owner === w.goal.by)))).slice(0, 1).forEach(w => tries.push(['pate_ziel', { w: w.id }, () => { w.goal.asked = 1; }]));
  (S.proj || []).filter(p => p.st === 'bau' && p.prog >= 35 && !p.asked && PROJ[p.k] && PROJ[p.k].u).slice(0, 1).forEach(p => tries.push(['pate_projekt', { p: p.id }, () => { p.asked = 1; }]));
  if (rnd(S) < 0.15 && al.length > 2) { const g = pick(S, al); const t = al.filter(o => o.id !== g.id).sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op)[0]; if (t) tries.push(['pate_komp', { g: g.id, t: t.id }, () => {}]); }
  /* v1.6: Audienzen sind der Normalfall – die situativen Entscheidungen nur, wenn sie länger nicht dran waren */
  const sit = tries.filter(t => !t[3] && memOk(S, 'pk' + t[0], 12)); const fixed = tries.filter(t => t[3]);
  const L = fixed.slice(); if (sit.length && rnd(S) < 0.35) L.push(sit[0]); L.push('aud'); L.push(...sit);
  for (const it of L) { const [k, data, mark] = it === 'aud' ? (() => { const t = audStart(S); return t ? ['pate_aud', { t }, () => {}] : [null]; })() : it; if (!k) continue; const d = pushDec(S, k, { data }); if (d) { mark(); memSet(S, 'pk' + k); d.until = S.day + 3; d.pate = 1; Pt.n++; inc(S, 'pate'); break; } }
  Pt.next = S.day + ri(S, 3, 4); }
P.pateDaily = pateDaily;

/* =================== Gott-Werkzeuge =================== */
P.TOOLS = [
  { id: 'clubhaus', cat: 'Gewalt', name: 'Anschlag aufs Clubhaus', icon: 'flame', cost: 70, cd: 6, risk: 2, lvl: 1, fields: ['gang'], desc: 'Ein Brandsatz im Clubhaus der Gang: Moral −15, Zusammenhalt −8, zwei Mitglieder verletzt. Die Gang verdächtigt ihren ärgsten Feind.' },
  { id: 'kompromat', cat: 'Intrige', name: 'Kompromat zuspielen', icon: 'folder-open', cost: 50, cd: 4, risk: 1, lvl: 1, fields: ['gang', 'gang2'], desc: 'Gang A bekommt belastendes Material über Gang B: erpresster Frieden, Schweigegeld oder ein Überläufer werden möglich.' },
  { id: 'projsab', cat: 'Intrige', name: 'Großprojekt sabotieren', icon: 'hammer', cost: 60, cd: 5, risk: 1, lvl: 1, fields: ['gang'], desc: 'Die Baustelle der Gang brennt: Fortschritt deutlich niedriger. Sie verdächtigt ihren ärgsten Feind.' },
  { id: 'schwarzauktion', cat: 'Geld', name: 'Auktion manipulieren', icon: 'gavel', cost: 70, cd: 10, risk: 1, lvl: 1, fields: ['gang'], desc: 'Du kaufst den Auktionator: Bei der laufenden oder nächsten Schwarzmarkt-Auktion fällt der Hammer für die gewählte Gang – zum Mindestgebot, wenn sie es zahlen kann.' },
  { id: 'aera', cat: 'Events', name: 'Ära-Chaos auslösen', icon: 'hourglass', cost: 100, cd: 25, risk: 0, lvl: 1, fields: [], desc: 'Die Chaos-Phase der aktuellen Ära bricht (erneut) los – 8 Tage lang, mit allen Folgen. Der Ära-Kalender bleibt unverändert.' }
];
P.TOOLS_OUT = ['driveby', 'raubgeruecht', 'leak', 'filmdreh', 'boerse'];
P.useTool = (S, id, a, pe, valid) => {
  if (id === 'clubhaus') { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = S.gangs[a.gang]; g.mor = clamp((g.mor == null ? 50 : g.mor) - 15, 0, 100); g.coh = clamp((g.coh == null ? 50 : g.coh) - 8, 0, 100);
    const hurt = frees(S, g).slice(0, 12); const v = []; for (let i = 0; i < 2 && hurt.length; i++) { const c = hurt.splice(Math.floor(rnd(S) * hurt.length), 1)[0]; injure(S, c, ri(S, 4, 12), 'Brandanschlag aufs Clubhaus'); v.push(c.nick); } inc(S, 'clubhaus');
    const foe = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0]; if (foe) addTen(S, g.id, foe.id, 12);
    pe('Feuer im Clubhaus der ' + gname(g.id) + (v.length ? ': „' + v.join('“ und „') + '“ verletzt' : '') + '. Die Moral ist am Boden.' + (foe ? ' Verdacht: die ' + gname(foe.id) + '.' : ''), [g.id].concat(foe ? [foe.id] : [])); return { ok: true, msg: 'Das Clubhaus brennt.' }; }
  if (id === 'kompromat') { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; if (!kompAdd(S, S.gangs[a.gang], a.gang2, 'anonymer Umschlag', true)) return { ok: false, msg: 'Die ' + gname(a.gang) + ' haben schon genug gegen die ' + gname(a.gang2) + ' in der Hand.' };
    pe('Ein anonymer Umschlag: Die ' + gname(a.gang) + ' haben jetzt belastendes Material über die ' + gname(a.gang2) + '.', [a.gang, a.gang2]); return { ok: true, msg: 'Kompromat zugespielt.' }; }
  if (id === 'projsab') { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const p = (S.proj || []).find(q => q.g === a.gang && q.st === 'bau'); if (!p) return { ok: false, msg: 'Die ' + gname(a.gang) + ' bauen gerade kein Großprojekt.' };
    p.prog = Math.max(0, p.prog - 35); p.sab = (p.sab || 0) + 1; inc(S, 'projSab'); const foe = alive(S).filter(o => o.id !== a.gang).sort((x, y) => S.rel[a.gang][x.id].op - S.rel[a.gang][y.id].op)[0]; if (foe) addTen(S, a.gang, foe.id, 14);
    pe('Feuer auf der Baustelle: ' + PROJ[p.k].n + ' der ' + gname(a.gang) + ' fällt auf ' + Math.round(p.prog) + ' von 100 zurück.' + (foe ? ' Verdacht: die ' + gname(foe.id) + '.' : ''), [a.gang].concat(foe ? [foe.id] : [])); return { ok: true, msg: 'Baustelle sabotiert.' }; }
  if (id === 'aera') { const E = eraInit(S); if (P.crOn(S)) return { ok: false, msg: 'Die Chaos-Phase „' + E.cr.n + '“ läuft bereits (bis Tag ' + E.cr.until + ').' }; const N = ERAS[E.i]; crStart(S, E, Object.assign({}, N, { ch: Object.assign({}, N.ch, { days: 8 }) }), true);
    pe('Chaos in der ' + N.n + ': ' + N.ch.n + ' bricht los – 8 Tage lang. ' + N.ch.d, []); return { ok: true, msg: N.ch.n + ' für 8 Tage.' }; }
  return null; };

/* =================== Tageslauf =================== */
P.daily = S => { eraDaily(S); alive(S).forEach(g => kompDaily(S, g));
  activeWars(S).forEach(w => goalDaily(S, w)); (S.wars || []).forEach(w => { const G = w.goal; if (!G || !w.result || G.done || G.ab || G.chk) return; G.chk = 1; if (w.winner === G.by && /Kapitulation|Auslöschung/.test(w.result + '')) { G.done = w.end || S.day; G.win = 1; inc(S, 'goalWin'); } else if (w.winner === G.by && /Frieden/.test(w.result + '') && (G.k === 'tribut' || (G.k === 'block' && cell(S, G.x, G.y) && cell(S, G.x, G.y).owner === G.by))) { G.done = w.end || S.day; G.pc = 1; inc(S, 'goalPeace'); } });
  projDaily(S);
  (S.spies || []).forEach(sp => { if (sp.owner === 'P' || sp.turned || !S.gangs[sp.owner] || !S.gangs[sp.host]) return; if (rnd(S) < 0.006) kompAdd(S, S.gangs[sp.owner], sp.host, 'Spitzel'); });
  pateDaily(S); };
P._t = { kompDaily, goalDaily, projDaily, pateDaily, eraDaily, eraScore, audApply, audLateDaily, favDaily, favCall, favAdd, favRefuse, favScore, audW };
const GONE_DEC = ['pate_erbe', 'pate_amb', 'pate_trib'];
P.migrate = S => { if (S.rkH && S.rkH.some(h => Object.values(h.s || {}).some(v => v > 1001))) { S.rkH = []; S.stats.v16rk = 1; } /* v1.6: Macht jetzt Gang-Respekt statt $ */ const E0 = S.era; eraInit(S); S.proj = S.proj || []; audInit(S); if (S.trib) { delete S.trib; S.stats.v16mig = (S.stats.v16mig || 0) + 1; } (S.gangs || []).forEach(g => { delete g.tribIgn; delete g.tribD; }); if (E0 && E0.v !== 15) S.stats.v15mig = (S.stats.v15mig || 0) + 1;
  (S.proj || []).forEach(p => { if (!PROJ[p.k]) p.st = 'zerstört'; });
  (S.gangs || []).forEach(g => { if (g.dyn && g.dyn.line && !g.lh) g.lh = g.dyn.line.map(x => ({ cid: x.cid, n: x.n, from: x.from, to: x.to, how: x.how || '' })).slice(-16);
    ['dyn', 'dynH', 'amb', 'ambH', 'ambGap', 'ambEnd', 'fame', 'fameT', 'fameL', 'leg', 'legB', 'crisis', 'heir', 'heirT', 'troph', 'tvb'].forEach(k => { delete g[k]; }); if (g.mor == null) g.mor = 50; if (g.coh == null) g.coh = 50; });
  (S.decisions || []).forEach(d => { if (!d.done && GONE_DEC.includes(d.k)) { d.done = S.day; d.auto = true; d.res = 'Entfällt (v1.6).'; } });
  if (S.chr && S.chr.top) { delete S.chr.top.dynastie; delete S.chr.top.ruhm; } if (S.chr && S.chr.rec) { delete S.chr.rec.dynastie; delete S.chr.rec.ruhm; } };
return P;
}
const M = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.NS_PATEN = M;
})(typeof window !== 'undefined' ? window : globalThis);
