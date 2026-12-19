/* NEON/SYNDIKAT v1.0 – Warenrouten (Konvois) & Große Coups (Raubzüge)
   Wird von sim.js mit internen Helfern installiert (install(I)) – läuft in Node und im Browser. */
(function (root) {
'use strict';
function install(I) {
const { rnd, ri, rr, pick, clamp, log, led, gname, cell, alive, chars, quarterOf, poiName, warBetween, alOf, addTen, grv, grollWar, grollHit, killChar, injure, jail, jclose, bio, rCar, repAdd, rpAdd, achC, copsIn, copName, copLog, cm, memOk, memSet, hm, gLvl, strength, rFit, BIZ, rbo, TREAS, TOOLS, raid, openCase, T, fx, money$ } = I;
const W = I.W, H = I.H;
const OPS = {};

/* ========== A) WARENROUTEN / KONVOIS ========== */
const PASS = c => c && c.type !== 'wald' && c.type !== 'fluss' && c.type !== 'meer';
// Ziel-Einrichtungen → [Ware, bevorzugter Startpunkt, Wertfaktor]
const RDEST = {
  schmuggel: ['Schmuggelware', 'dock', 1.15], hafenlager: ['Container-Ware', 'dock', 1.0], dumschlag: ['Container-Ware', 'dock', 1.15], spedition: ['Container-Ware', 'bab', 1.05], reederei: ['Schmuggelware', 'dock', 1.2],
  labor: ['Chemikalien', 'dock', 1.2], dealer: ['Kokain', 'dock', 1.15], lager: ['Waffen', 'bahn', 1.0], tresor: ['Bargeld', 'bahn', 1.1], boote: ['Schmuggelware', 'dock', 0.85],
  hehlerei: ['Hehlerware', 'bab', 0.95], chopshop: ['Gestohlene Autos', 'bab', 1.0], schieberei: ['Hehlerware', 'bab', 0.95], falschgeld: ['Druckpapier & Farbe', 'bahn', 1.05],
  zdestille: ['Schwarzbrand', 'bab', 0.9], zigarren: ['Zigaretten', 'dock', 0.9], glok: ['Waffen', 'bab', 1.0]
};
/* v1.2: Waren in drei Stufen – billig (viel Nachfrage, wenig Wert, kaum Risiko), normal, luxus (selten, lukrativ, riskant) */
/* v1.4: Warenstufen gewöhnlich / selten / sehr selten + legendäre Einzelladungen (nur als Ereignis) */
const WTIER = [{ n: 'gewöhnlich', c: '#9aa0ad', v: 0.78, pol: -0.015, raid: 0.8, heat: 0, w: 0.55 }, { n: 'selten', c: '#4da3ff', v: 1.12, pol: 0, raid: 1, heat: 0, w: 0.33 }, { n: 'sehr selten', c: '#b46bff', v: 1.75, pol: 0.05, raid: 1.4, heat: 2, w: 0.12 }, { n: 'legendär', c: '#ffc23d', v: 5, pol: 0.08, raid: 2.2, heat: 5, w: 0 }];
const WAREN = {
  'Gebrauchte Handys': 0, 'Energy-Drinks (gepanscht)': 0, 'Militär-Elektronik': 1, 'Gefälschte Kunst': 1, 'Designer-Drogen': 1, 'Neuro-Drogen': 2, 'Schwarzmarkt-Implantate': 2, 'Krypto-Wallets': 2,
  'KI-Kern „Prometheus“': 3, 'Bernsteinzimmer-Paneele': 3,
  'Zigaretten': 0, 'Fake-Klamotten': 0, 'Schwarzbrand': 0, 'Raubkopien': 0, 'Billig-Elektronik': 0, 'Gestreckte Pillen': 0, 'Steuerfreier Sprit': 0, 'Autoteile': 0, 'Munition': 0,
  'Schmuggelware': 1, 'Container-Ware': 1, 'Kupferkabel': 1, 'Chemikalien': 1, 'Gras': 1, 'Waffen': 1, 'Bargeld': 1, 'Hehlerware': 1, 'Gestohlene Autos': 1, 'Druckpapier & Farbe': 1, 'Schwarzmarkt-Medikamente': 1, 'Ware': 1,
  'Diamanten': 2, 'Luxusuhren': 2, 'Kaviar & Champagner': 2, 'Kokain': 2, 'Goldschmuck': 2, 'Luxusautos': 2, 'Kubanische Zigarren': 2, 'Goldbarren': 2
};
const WPOOL = { schmuggel: ['Zigaretten', 'Fake-Klamotten', 'Schmuggelware', 'Diamanten'], hafenlager: ['Billig-Elektronik', 'Gebrauchte Handys', 'Container-Ware', 'Kupferkabel', 'Militär-Elektronik', 'Luxusuhren'], dumschlag: ['Billig-Elektronik', 'Gebrauchte Handys', 'Container-Ware', 'Kupferkabel', 'Militär-Elektronik', 'Luxusuhren'], spedition: ['Billig-Elektronik', 'Container-Ware', 'Schwarzmarkt-Medikamente', 'Luxusuhren', 'Schwarzmarkt-Implantate'],
  reederei: ['Fake-Klamotten', 'Schmuggelware', 'Kaviar & Champagner'], labor: ['Gestreckte Pillen', 'Chemikalien', 'Designer-Drogen', 'Kokain', 'Neuro-Drogen'], dealer: ['Gestreckte Pillen', 'Energy-Drinks (gepanscht)', 'Gras', 'Designer-Drogen', 'Kokain', 'Neuro-Drogen'], lager: ['Munition', 'Waffen', 'Militär-Elektronik'], glok: ['Munition', 'Waffen', 'Militär-Elektronik'], tresor: ['Bargeld', 'Goldbarren'], boote: ['Zigaretten', 'Schmuggelware', 'Kaviar & Champagner'],
  hehlerei: ['Raubkopien', 'Gebrauchte Handys', 'Hehlerware', 'Gefälschte Kunst', 'Goldschmuck', 'Krypto-Wallets'], schieberei: ['Raubkopien', 'Hehlerware', 'Gefälschte Kunst', 'Goldschmuck'], chopshop: ['Autoteile', 'Gestohlene Autos', 'Luxusautos'], falschgeld: ['Raubkopien', 'Druckpapier & Farbe', 'Krypto-Wallets'], zdestille: ['Schwarzbrand', 'Steuerfreier Sprit'], zigarren: ['Zigaretten', 'Kubanische Zigarren'], hq: ['Zigaretten', 'Fake-Klamotten', 'Energy-Drinks (gepanscht)', 'Ware', 'Hehlerware'] };
const LEGW = [['KI-Kern „Prometheus“', 'Der Rechenkern einer Militär-KI – jeder Geheimdienst der Welt sucht ihn.'], ['Bernsteinzimmer-Paneele', 'Seit 1945 verschollen, jetzt in einer Kiste mit der Aufschrift „Ersatzteile“.']];
function wTier(name) { const t = WAREN[name]; return t == null ? 1 : t; }
function pickWare(S, k, fb) { const L = WPOOL[k] || [fb]; const PT = I.patF && I.patF(); const lm = PT ? PT.mod(S, 'lux') : 1; /* v1.3: Ära bestimmt die Nachfrage nach Luxusware */ const wt = n => WTIER[wTier(n)].w * (wTier(n) === 2 ? lm : 1); const tot = L.reduce((s, n) => s + wt(n), 0); let r = rnd(S) * tot; for (const n of L) { r -= wt(n); if (r <= 0) return n; } return L[L.length - 1]; }
const RFAC = { schmuggel: 'Schmuggellager', hafenlager: 'Hafenlager', dumschlag: 'Container-Umschlag', spedition: 'Spedition', reederei: 'Reederei', labor: 'Labor', dealer: 'Dealer-Netz', lager: 'Waffenlager', tresor: 'Tresorraum', boote: 'Bootsverleih', hehlerei: 'Hehlerei', chopshop: 'Chop-Shop', schieberei: 'Schieberei', falschgeld: 'Fälscherwerkstatt', zdestille: 'Destille', zigarren: 'Zigarrenlager', glok: 'Waffenkammer' };
OPS.K = { RV: 1.1, N: 0.23, POL: 0.045, BUY: 0.6, RAID: 0.3, RAID0: 0.025 };
const CV_MIN_M = 8;
function hubs(S) {
  if (S.cv && S.cv.hubs && S.cv.hubs.length) return S.cv.hubs;
  const byK = k => S.cells.find(c => c.poi && c.poi.k === k); const L = [];
  const dock = byK('terminal') || S.cells.find(c => c.type === 'terminal') || S.cells.find(c => c.type === 'hafen');
  if (dock) L.push({ k: 'dock', n: 'Docks (' + poiName(dock) + ')', s: 'Docks', x: dock.x, y: dock.y });
  const bahn = byK('hbf') || S.cells.find(c => c.type === 'bahnhof');
  if (bahn) L.push({ k: 'bahn', n: 'Güterbahnhof (' + poiName(bahn) + ')', s: 'Güterbahnhof', x: bahn.x, y: bahn.y });
  const land = S.cells.filter(c => PASS(c) && c.type !== 'bruecke');
  const west = land.slice().sort((a, b) => (a.x + Math.abs(a.y - 12) * 0.35) - (b.x + Math.abs(b.y - 12) * 0.35))[0];
  const nord = land.slice().sort((a, b) => (a.y + Math.abs(a.x - 26) * 0.25) - (b.y + Math.abs(b.x - 26) * 0.25))[0];
  if (west) L.push({ k: 'bab', n: 'Autobahn-Zufahrt West (A4)', s: 'A4-Zufahrt', x: west.x, y: west.y });
  if (nord && (!west || Math.abs(nord.x - west.x) + Math.abs(nord.y - west.y) > 8)) L.push({ k: 'bab', n: 'Autobahn-Zufahrt Nord (A7)', s: 'A7-Zufahrt', x: nord.x, y: nord.y });
  if (S.cv) S.cv.hubs = L; return L;
}
function cvInit(S) {
  if (!S.cv) S.cv = { id: 1, plan: [], act: [], hist: [], blk: {} };
  const C = S.cv; C.plan = C.plan || []; C.act = C.act || []; C.hist = C.hist || []; C.blk = C.blk || {}; C.id = C.id || 1; hubs(S);
  S.stats.cv = S.stats.cv || { n: 0, ok: 0, raid: 0, rep: 0, seize: 0, bribe: 0, toll: 0, tollAmt: 0, refuse: 0, free: 0, inc: 0, base: 0, lost: 0, big: 0, dead: 0, arr: 0, betray: 0, tip: 0, blk: 0, spec: 0 };
  return C;
}
function heapPush(h, it) { h.push(it); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; const t = h[p]; h[p] = h[i]; h[i] = t; i = p; } }
function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; const t = h[m]; h[m] = h[i]; h[i] = t; i = m; } } return top; }
function cellRisk(S, g, c) {
  let r = 0; const o = c.owner;
  if (g.id >= 0 && o != null && o >= 0 && o !== g.id) { const og = S.gangs[o]; if (og && og.alive) { if (warBetween(S, g.id, o)) r += 8; else { const al = alOf(S, g.id, o); const op = S.rel[o] && S.rel[o][g.id] ? S.rel[o][g.id].op : 0; r += al >= 2 ? 0.25 : al === 1 ? 0.8 : 1.6 + (op < -40 ? 2 : 0); } } }
  if (c.type === 'revier') r += 3; r += (c.heat || 0) / 40; return r;
}
function path(S, g, from, to, wRisk, avoid) {
  const N = W * H, dist = new Float64Array(N).fill(1e18), prev = new Int32Array(N).fill(-1); const idx = (x, y) => y * W + x;
  const s = idx(from.x, from.y), t = idx(to.x, to.y); dist[s] = 0; const hp = [[0, s]];
  while (hp.length) { const [d, u] = heapPop(hp); if (d > dist[u]) continue; if (u === t) break; const ux = u % W, uy = (u - ux) / W;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = ux + dx, ny = uy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const c = cell(S, nx, ny); const v = idx(nx, ny); if (!PASS(c) && v !== t) continue;
      const nd = d + 1 + (wRisk ? wRisk * cellRisk(S, g, c) : 0) + (avoid && avoid[v] ? 25 : 0); if (nd < dist[v]) { dist[v] = nd; prev[v] = u; heapPush(hp, [nd, v]); } } }
  if (dist[t] >= 1e18) return null; const P = []; for (let u = t; u !== -1; u = prev[u]) P.push([u % W, (u - u % W) / W]); return P.reverse();
}
function incA(g) { if (g.incA == null) g.incA = g.income || 3000; return Math.max(1500, g.incA); }
function routeDests(S, g) { return (g.biz || []).filter(b => RDEST[b.k] && b.x != null); }
function freeCrew(S, g) { return chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role === 'mitglied' && !c.hs); }
function pathOwners(S, g, P) { const seen = []; P.forEach(([x, y], i) => { const o = cell(S, x, y).owner; if (o != null && o >= 0 && o !== g.id && S.gangs[o] && S.gangs[o].alive && !seen.some(z => z.o === o)) seen.push({ o, i }); }); return seen; }
function raidP(S, g, o, cv) { const op = S.rel[o][g.id].op; const tm = cv && cv.tier != null ? WTIER[cv.tier].raid : 1; return tm * (warBetween(S, g.id, o) ? 0.3 * clamp(strength(S.gangs[o]) / Math.max(1, strength(g)), 0.5, 1.6) : Math.max(0, (-op - 20) / 100) * OPS.K.RAID + (alOf(S, g.id, o) >= 2 ? 0 : OPS.K.RAID0)); }
function polP(S, g, cv) { if (cv && cv.tip) return 0.95; /* anonymer Tipp: Kontrolle fast sicher */ return clamp(OPS.K.POL + (g.heat || 0) / 520 + (cv && cv.tip ? 0.8 : 0) + (cv && cv.blk ? 0.18 : 0) - (cv && cv.sm ? 0.03 : 0) + (cv && cv.tier != null ? WTIER[cv.tier].pol : 0), 0.02, 0.92); }
function routeRisk(S, g, P, cv) { let q = 1; pathOwners(S, g, P).forEach(z => { q *= 1 - Math.min(0.8, cv && cv.betray === z.o ? 0.85 : raidP(S, g, z.o, cv)); }); return clamp(1 - q * (1 - polP(S, g, cv)), 0, 0.97); }
function planConvoy(S, g) {
  const C = cvInit(S); const HB = hubs(S); if (!HB.length) return null;
  const ds = routeDests(S, g); let dest, k;
  if (ds.length) { const wt = b => 1 + (BIZ[b.k].cap || 15) / 25; const tot = ds.reduce((s, b) => s + wt(b), 0); let r = rnd(S) * tot; dest = ds[ds.length - 1]; for (const b of ds) { r -= wt(b); if (r <= 0) { dest = b; break; } } k = dest.k; }
  else { dest = { x: g.hq[0], y: g.hq[1], k: 'hq' }; k = 'hq'; }
  const D = RDEST[k] || ['Ware', pick(S, ['dock', 'bahn', 'bab']), 0.7];
  const hc = HB.filter(h => h.k === D[1]); const hub = hc.length && rnd(S) < 0.8 ? pick(S, hc) : pick(S, HB);
  const dc = cell(S, dest.x, dest.y); if (!dc) return null;
  const blk = C.blk[g.id] && C.blk[g.id] >= S.day + 1;
  const fast = path(S, g, hub, dc, 0.12); if (!fast || fast.length < 3) return null; /* v2.0: Ziel direkt neben dem Startpunkt → kein Konvoi */ let P = fast, rt = 'schnell';
  const safe = path(S, g, hub, dc, 1.0);
  const warOnFast = fast.some(([x, y]) => { const o = cell(S, x, y).owner; return o != null && o >= 0 && o !== g.id && warBetween(S, g.id, o); });
  if (safe && (warOnFast || T(g).paranoia + rr(S, -15, 15) > 55 || (T(g).gier < 50 && rnd(S) < 0.4)) && safe.length <= fast.length * 1.6 + 4) { P = safe; rt = 'sicher'; }
  if (blk) { const av = {}; P.slice(3, -3).forEach(([x, y]) => av[y * W + x] = 1); const alt = path(S, g, hub, dc, 0.5, av); if (alt) { P = alt; rt = 'umleitung'; } }
  const cap = BIZ[k] ? (BIZ[k].cap || 15) : 10; const capF = 1 + Math.min(0.5, cap / 100);
  let ware = pickWare(S, k, D[0]); const LW = C.legW; if (LW && LW.g === g.id && !LW.used && S.day >= LW.d) { ware = LW.n; LW.used = S.day; } /* v1.4: legendäre Einzelladung */ const tier = wTier(ware);
  const V = Math.round(incA(g) * OPS.K.RV * D[2] * capF * WTIER[tier].v * (I.patF && I.patF() ? I.patF().mul(S, g, 'cv') : 1) * rr(S, 0.75, 1.3) / 100) * 100;
  const cv = { id: C.id++, g: g.id, day: S.day + 1, goods: ware, tier, k, hub: hub.n, hs: hub.s, hk: hub.k, hx: hub.x, hy: hub.y, dn: k === 'hq' ? 'Hauptquartier' : (RFAC[k] || BIZ[k].name), dx: dest.x, dy: dest.y, V, P, rt, blk: blk ? 1 : 0, esc: [], drv: null, ev: [], res: null };
  const pool = freeCrew(S, g); const take = (pred, sc) => { const L = pool.filter(c => pred(c) && c.id !== cv.drv && !cv.esc.includes(c.id)).sort((a, b) => sc(b) - sc(a)); return L[0] || null; };
  const dr = take(c => c.rl === 'fahrer', c => rFit(c, 'fahrer')) || take(() => true, c => rFit(c, 'fahrer')); if (dr) cv.drv = dr.id;
  const rk = routeRisk(S, g, P, cv);
  let ne = 1 + (V > incA(g) * 1.5 ? 1 : 0) + (rk > 0.22 ? 1 : 0) + (T(g).paranoia > 68 ? 1 : 0); ne = Math.min(3, ne);
  for (let i = 0; i < ne; i++) { const e = take(c => ['vollstrecker', 'leibwaechter', 'schmuggler'].includes(c.rl), c => rFit(c, 'vollstrecker') + (c.rl === 'schmuggler' ? 10 : 0)) || take(() => true, c => rFit(c, 'vollstrecker')); if (e) cv.esc.push(e.id); }
  cv.sm = [cv.drv].concat(cv.esc).some(id => id != null && S.ch[id] && S.ch[id].rl === 'schmuggler') ? 1 : 0;
  cv.risk = Math.round(routeRisk(S, g, P, cv) * 100);
  if (V >= incA(g) * 2.1) cv.big = 1;
  return cv;
}
function cvPlanDaily(S) {
  const C = cvInit(S); const al = alive(S).filter(g => g.members >= CV_MIN_M && g.money > -20000); if (!al.length) return;
  const PT = I.patF && I.patF(); const nm = PT ? PT.mod(S, 'cvN') : 1; /* v1.5: Ära/Dekret steuern die Zahl der Warenrouten */
  const n = clamp(Math.round(clamp(al.length * OPS.K.N, 2, 4) * nm + rr(S, -0.6, 0.6)), nm < 0.7 ? 1 : 2, nm > 1.15 ? 5 : 4);
  const w = g => (routeDests(S, g).length + 0.45) * (0.6 + Math.min(1.2, g.members / 60)) * (PT ? PT.mul(S, g, 'cvN') : 1);
  const pool = al.slice(); const picked = [];
  if (!C.legW && S.day >= (C.legN || (C.legN = 100 + ri(S, 0, 60)))) { C.legN = S.day + ri(S, 150, 220); const left = LEGW.filter(x => !(C.legDone || []).includes(x[0])); const gs = al.filter(g => routeDests(S, g).length);
    if (left.length && gs.length) { const gl = pick(S, gs); const x = pick(S, left); C.legW = { n: x[0], g: gl.id, d: S.day + 2 }; (S.stats.cv.legA = (S.stats.cv.legA || 0) + 1);
      log(S, { text: 'Legendäre Ladung: Die ' + gname(gl.id) + ' wollen in zwei Tagen ' + x[0] + ' durch die Stadt schmuggeln. ' + x[1] + ' Die halbe Unterwelt lauert schon an den Routen.', type: 'route', color: '#ffc23d', gangs: [gl.id], prio: 2 }); } }
  if (C.legW && !C.legW.used && S.day >= C.legW.d) { const gl = S.gangs[C.legW.g]; if (!gl || !gl.alive) C.legW = null; else if (pool.includes(gl)) { picked.push(gl); pool.splice(pool.indexOf(gl), 1); } }
  while (picked.length < n && pool.length) { const tot = pool.reduce((s, g) => s + w(g), 0); let r = rnd(S) * tot, sel = pool[0]; for (const g of pool) { r -= w(g); if (r <= 0) { sel = g; break; } } picked.push(sel); pool.splice(pool.indexOf(sel), 1); }
  picked.forEach(g => { const cv = planConvoy(S, g); if (cv) C.plan.push(cv); });
}
function hopTime(cv, i) { return Math.round(cv.t0 + i * cv.spm); }
function cvEv(cv, i, k, t, o) { cv.ev.push(Object.assign({ i, m: hopTime(cv, i), k, t }, o || {})); }
function crewOf(S, cv) { return [cv.drv].concat(cv.esc).filter(id => id != null).map(id => S.ch[id]).filter(c => c && c.st === 'frei' && c.gang === cv.g); }
function cvLog(S, cv, m, e) { for (const q in e) if (e[q] === undefined) delete e[q]; e.time = hm(Math.min(1439, m)); e.fixT = 1; e.cv = cv.id; if (e.live) e.live = 1; else delete e.live; log(S, e); return e; }
function where(S, cl) { return cl.poi ? 'bei ' + poiName(cl) : 'in ' + quarterOf(cl.x, cl.y); }
function resolveConvoy(S, cv) {
  const g = S.gangs[cv.g]; const st = S.stats.cv; if (!g || !g.alive) return false;
  const P = cv.P; if (!P || P.length < 2) return false;
  cv.t0 = cv.t0 || ri(S, 330, 720); cv.spm = rr(S, 14, 18); if (cv.t0 + P.length * cv.spm > 1425) cv.spm = (1425 - cv.t0) / P.length;
  cv.ev = [];
  // Wareneinkauf am Startpunkt (Verlust bei Überfall/Beschlagnahme)
  const bm = I.patF && I.patF() ? I.patF().mul(S, g, 'cvBuy') : 1; let buy = Math.round(cv.V * OPS.K.BUY * bm / 50) * 50; /* v1.5: Zoll-Blockade */ if (g.money < buy + 3000) { const f = Math.max(0, (g.money - 3000) / Math.max(1, buy)); if (f < 0.25) return false; cv.V = Math.round(cv.V * f / 100) * 100; buy = Math.round(cv.V * OPS.K.BUY * bm / 50) * 50; }
  g.money -= buy; led(S, g, 'Wareneinkauf: ' + cv.goods + ' (' + cv.hs + ')', -buy, true); cv.buy = buy; st.n++; g.rN = (g.rN || 0) + 1;
  const crew0 = crewOf(S, cv); cv.esc = cv.esc.filter(id => crew0.some(c => c.id === id)); if (cv.drv != null && !crew0.some(c => c.id === cv.drv)) cv.drv = null;
  const drv = cv.drv != null ? S.ch[cv.drv] : null; const D = gname(g.id); let cost = 0, lost = false, endI = P.length - 1;
  cvEv(cv, 0, 'start', 'Abfahrt ' + cv.hub + ' mit ' + cv.goods + ' (Einkauf ' + money$(buy) + ', Wert ' + money$(cv.V) + ')' + (drv ? ', Fahrer „' + drv.nick + '“' : '') + (cv.esc.length ? ', ' + cv.esc.length + ' Begleiter' : '') + ' – Route ' + cv.rt + '.');
  const E = []; const ow = pathOwners(S, g, P);
  ow.forEach(z => { const F = S.gangs[z.o]; const war = !!warBetween(S, g.id, z.o); if (!war) E.push({ i: z.i, k: 'zoll', F });
    E.push({ i: Math.min(P.length - 2, z.i + ri(S, 0, 3)), k: 'raid', F, pa: cv.betray === z.o ? 0.85 : raidP(S, g, z.o, cv), war }); });
  if (cv.betray != null && !ow.some(z => z.o === cv.betray) && S.gangs[cv.betray] && S.gangs[cv.betray].alive) E.push({ i: ri(S, Math.floor(P.length * 0.3), Math.max(1, Math.floor(P.length * 0.8))), k: 'raid', F: S.gangs[cv.betray], pa: 0.72, war: !!warBetween(S, g.id, cv.betray) });
  E.push({ i: cv.tip ? ri(S, 1, Math.max(1, Math.floor(P.length * 0.3))) : ri(S, Math.floor(P.length * 0.2), Math.max(1, Math.floor(P.length * 0.9))), k: 'pol' }); /* Tipp: Polizei kennt die Route und wartet früh */
  E.sort((a, b) => a.i - b.i || (a.k === 'zoll' ? -1 : 1));
  for (const e of E) {
    if (lost) break;
    if (e.k === 'zoll') { const F = e.F; const al = alOf(S, g.id, F.id);
      if (al >= 2) { cvEv(cv, e.i, 'frei', 'Wegezoll der ' + gname(F.id) + ' erlassen (Handelsabkommen).', { g: F.id }); st.free++; continue; }
      const amt = Math.round(cv.V * (al === 1 ? 0.035 : 0.065) * (0.8 + T(F).gier / 250) / 50) * 50;
      const pRef = clamp(T(g).gier / 100 * 0.22 + (strength(g) > strength(F) * 1.3 ? 0.18 : 0) - (al ? 0.2 : 0) + (g.money < amt * 2 ? 0.3 : 0), 0.03, 0.75);
      if (rnd(S) < pRef) { st.refuse++; grv(S, F.id, g.id, 'deal', 'Wegezoll verweigert', 12); addTen(S, F.id, g.id, 4); S.rel[F.id][g.id].op = clamp(S.rel[F.id][g.id].op - 6, -100, 100);
        cvEv(cv, e.i, 'verweigert', 'Wegezoll der ' + gname(F.id) + ' (' + money$(amt) + ') verweigert – Groll.', { g: F.id });
        E.forEach(x => { if (x.k === 'raid' && x.F === F && !x.war) x.pa = Math.min(0.8, (x.pa || 0) + 0.18 + T(F).grausam / 500); });
        if (memOk(S, 'zollref' + g.id + '_' + F.id, 6)) { memSet(S, 'zollref' + g.id + '_' + F.id); cvLog(S, cv, hopTime(cv, e.i), { text: 'Die ' + D + ' fahren mit ihrem Konvoi (' + cv.goods + ') durchs Gebiet der ' + gname(F.id) + ' und verweigern den Wegezoll von ' + money$(amt) + '. Das wird nicht vergessen.', type: 'spannung', color: '#ff8a3d', gangs: [g.id, F.id], prio: 1 }); }
      } else { g.money -= amt; F.money += amt; cost += amt; led(S, g, 'Wegezoll an ' + gname(F.id), -amt); led(S, F, 'Wegezoll von ' + gname(g.id), amt); st.toll++; st.tollAmt += amt; F.rIn = (F.rIn || 0) + amt;
        cvEv(cv, e.i, 'zoll', 'Wegezoll an die ' + gname(F.id) + ': ' + money$(amt) + (al === 1 ? ' (halbiert – Nichtangriffspakt)' : '') + '.', { g: F.id, amt }); }
      continue; }
    if (e.k === 'raid') { const F = e.F; if (!F.alive || rnd(S) >= e.pa) continue; if (g.wegerecht && g.wegerecht.by === F.id && g.wegerecht.until > S.day && !e.war) continue; /* Update 2: Wegerecht aus Verhandlung */
      const fc = chars(S).filter(c => c.gang === F.id && c.st === 'frei' && c.role === 'mitglied' && !c.hs); const atk = fc.length ? pick(S, fc) : null;
      const es = crewOf(S, cv); const fight = es.filter(c => cv.esc.includes(c.id));
      const ps = clamp(0.56 + (strength(F) - strength(g)) / Math.max(1, strength(F) + strength(g)) * 0.4 - fight.length * 0.07 - (drv && drv.rl === 'fahrer' ? 0.08 : 0) + (cv.betray === F.id ? 0.2 : 0) + (e.war ? 0.05 : 0) + (I.armRaid ? I.armRaid(F, g) : 0), 0.18, 0.86);
      const cl = cell(S, P[e.i][0], P[e.i][1]); fx(S, 'kampf', cl.x, cl.y, F.color); const dead = [], hurt = [];
      if (rnd(S) < ps) { lost = true; endI = e.i; const loot = Math.round(cv.V * rr(S, 0.5, 0.8)); F.money += loot; led(S, F, 'Beute: Überfall auf Konvoi der ' + gname(g.id), loot, true); F.rIn = (F.rIn || 0) + loot; st.raid++; st.lost += cv.V;
        es.forEach(c => { const r = rnd(S); if (r < 0.15) dead.push(c); else if (r < 0.45) hurt.push(c); });
        dead.forEach(c => { killChar(S, c, atk, 'beim Überfall auf den Konvoi (' + cv.goods + ') erschossen'); g.members = Math.max(1, g.members - 1); st.dead++; });
        hurt.forEach(c => injure(S, c, ri(S, 4, 14), 'beim Überfall auf den Konvoi verletzt'));
        grollHit(S, g.id, F.id, 'raub', 'Überfall auf den Konvoi (' + cv.goods + (dead.length ? ', ' + (dead.length === 1 ? '1 Toter' : dead.length + ' Tote') /* v2.3: Grammatik */ : '') + ')', dead.length * 3, 0, { base: 14 + (cv.tier === 2 ? 6 : 0), war: false, tenF: 0.6 }); /* v2.0: Konvoi-Überfälle wiegen schwer */
        if (atk) { repAdd(S, atk, 8, 'Konvoi-Überfall'); bio(S, atk, 'Überfällt einen Konvoi der ' + gname(g.id) + ' (' + cv.goods + ', Beute ' + money$(loot) + ').'); }
        cvEv(cv, e.i, 'raid', 'Überfall durch die ' + gname(F.id) + (cv.betray === F.id ? ' (verraten!)' : '') + ': Ladung weg (' + money$(loot) + ' Beute für die Angreifer)' + (dead.length ? ', ' + (dead.length === 1 ? '1 Toter' : dead.length + ' Tote') /* v2.3: Grammatik */ : '') + (hurt.length ? ', ' + hurt.length + ' Verletzte' : '') + '.', { g: F.id, loot });
        cv.res = 'raid'; cv.by = F.id; cv.loot = loot; F.robN = (F.robN || 0) + 1; /* v1.5: zählt für die Coup-Ären */
        cvLog(S, cv, hopTime(cv, e.i), { cvK: 'schuss', text: 'Hinterhalt ' + where(S, cl) + ': Die ' + gname(F.id) + ' überfallen den Konvoi der ' + D + ' (' + cv.goods + ', ' + cv.hs + ' → ' + cv.dn + ') und erbeuten ' + money$(loot) + '.' + (dead.length ? ' ' + dead.map(c => '„' + c.nick + '“').join(', ') + (dead.length > 1 ? ' sterben' : ' stirbt') + ' im Kugelhagel.' : '') + (hurt.length ? ' ' + hurt.length + ' Verletzte.' : '') + (cv.betray === F.id ? ' Jemand hat die Route verraten.' : '') + (cv.tier === 2 ? ' Luxusware – die Hehler reiben sich die Hände.' : ''), type: 'route', color: '#f59e0b', gangs: [F.id, g.id], cell: [cl.x, cl.y], cid: atk ? atk.id : null, prio: 2, live: 1, kat: 'konvoi', place: where(S, cl), big: (loot >= 12000 || dead.length > 0) && memOk(S, 'cvhd', 9) ? (memSet(S, 'cvhd'), true) : undefined, title: cv.tier === 2 ? 'Luxus-Konvoi überfallen' : 'Konvoi überfallen' });
      } else { st.rep++; const def = fight.length ? pick(S, fight) : drv;
        if (atk) { if (rnd(S) < 0.35) { killChar(S, atk, def || null, 'beim gescheiterten Überfall auf einen Konvoi erschossen'); F.members = Math.max(1, F.members - 1); dead.push(atk); } else { injure(S, atk, ri(S, 3, 10), 'beim gescheiterten Konvoi-Überfall verletzt'); hurt.push(atk); } }
        es.forEach(c => { if (rnd(S) < 0.15) injure(S, c, ri(S, 2, 8), 'beim Hinterhalt auf den Konvoi verletzt'); });
        if (def) { repAdd(S, def, 6, 'Konvoi verteidigt'); bio(S, def, 'Schlägt einen Hinterhalt der ' + gname(F.id) + ' auf den Konvoi zurück.'); }
        grollHit(S, g.id, F.id, 'hinterhalt', 'Hinterhalt auf den Konvoi', 0, 0, { base: 8, war: false });
        cvEv(cv, e.i, 'abgewehrt', 'Hinterhalt der ' + gname(F.id) + ' abgewehrt' + (dead.length ? ' (ein Angreifer tot)' : '') + '.', { g: F.id });
        cvLog(S, cv, hopTime(cv, e.i), { cvK: 'schuss', text: 'Schüsse ' + where(S, cl) + ': Der Konvoi der ' + D + ' (' + cv.goods + ') schlägt einen Hinterhalt der ' + gname(F.id) + ' zurück' + (dead.length ? ' – „' + dead[0].nick + '“ bleibt liegen' : '') + '. Die Ladung kommt durch.', type: 'route', color: '#f59e0b', gangs: [g.id, F.id], cell: [cl.x, cl.y], cid: def ? def.id : null, prio: 1, live: cv.big || cv.betray === F.id || e.war || dead.length ? 1 : 0 });
      }
      continue; }
    if (e.k === 'pol') { if (rnd(S) >= polP(S, g, cv)) continue;
      const cl = cell(S, P[e.i][0], P[e.i][1]); const q = quarterOf(cl.x, cl.y); let cps = copsIn(S, q); if (!cps.length) cps = (S.cops || []).filter(c => c.st === 'dienst'); const cop = cps.length ? pick(S, cps) : null;
      let pb = 0; if (cop && cop.ab !== 'eisern') pb = (cop.bribes && cop.bribes[g.id] ? 0.7 : 0) + Math.max(0, (55 - cop.integ) / 100); if (cv.tip) pb *= 0.55; pb = Math.min(0.9, pb);
      const amt = Math.round(cv.V * rr(S, 0.06, 0.12) / 50) * 50;
      if (cop && rnd(S) < pb && g.money >= amt) { g.money -= amt; cost += amt; led(S, g, 'Schmiergeld: Konvoi-Kontrolle', -amt, true); cm(S, cop, amt, 'Schmiergeld ' + gname(g.id)); cop.bribes = cop.bribes || {}; cop.bribes[g.id] = (cop.bribes[g.id] || 0) + amt; cop.integ = Math.max(0, cop.integ - 2); copLog(S, cop, 'Winkt einen Konvoi der ' + gname(g.id) + ' durch (' + money$(amt) + ').'); st.bribe++;
        cvEv(cv, e.i, 'bestochen', 'Polizeikontrolle (' + copName(cop) + ') – mit ' + money$(amt) + ' geschmiert, weiter.', { cop: cop.id, amt });
        if (cv.tip) cvLog(S, cv, hopTime(cv, e.i), { text: 'Trotz anonymem Tipp: ' + copName(cop) + ' lässt den Konvoi der ' + D + ' (' + cv.goods + ') nach einem Umschlag über ' + money$(amt) + ' weiterfahren.', type: 'korruption', color: '#eab308', gangs: [g.id], cell: [cl.x, cl.y], cop: cop.id, secret: 1, prio: 1 });
        continue; }
      lost = true; endI = e.i; st.seize++; st.lost += cv.V; cv.res = 'seized'; const es = crewOf(S, cv); const arr = [];
      es.forEach(c => { if (rnd(S) < (c.id === cv.drv ? 0.55 : 0.3)) { if (jail(S, c, ri(S, 10, 30), 'Konvoi-Kontrolle (' + cv.goods + ')') !== false) arr.push(c); } }); st.arr += arr.length;
      g.heat = clamp((g.heat || 0) + 7, 0, 100);
      if (cop) { cop.arrests = (cop.arrests || 0) + arr.length; cop.rep = Math.min(1000, (cop.rep || 0) + 5 + arr.length * 2); copLog(S, cop, 'Stoppt einen Konvoi der ' + gname(g.id) + ': ' + cv.goods + ' beschlagnahmt' + (arr.length ? ', ' + arr.length + ' Festnahmen' : '') + '.'); }
      cvEv(cv, e.i, 'beschlagnahmt', 'Polizeikontrolle' + (cop ? ' (' + copName(cop) + ')' : '') + (cv.tip ? ' nach anonymem Tipp' : '') + ': ' + cv.goods + ' (' + money$(cv.V) + ') beschlagnahmt' + (arr.length ? ', ' + arr.length + ' Festnahmen' : '') + '.', { cop: cop ? cop.id : null });
      cvLog(S, cv, hopTime(cv, e.i), { cvK: 'beschlag', text: (cv.tip ? 'Nach einem anonymen Tipp: ' : '') + (cop ? copName(cop) : 'Die Polizei') + ' stoppt ' + where(S, cl) + ' einen Konvoi der ' + D + ' – ' + cv.goods + ' im Wert von ' + money$(cv.V) + ' beschlagnahmt' + (arr.length ? ', ' + arr.map(c => '„' + c.nick + '“').join(', ') + ' festgenommen' : '') + '.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cell: [cl.x, cl.y], cop: cop ? cop.id : null, prio: 2, live: cv.big || cv.tip || arr.length >= 2 || cv.V >= 40000 ? 1 : 0 });
      continue; }
  }
  cv.endI = endI; cv.t1 = hopTime(cv, endI); cv.cost = cost;
  { const T0 = S.stats.cv.tier || (S.stats.cv.tier = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]); if (!T0[3]) T0.push([0, 0, 0]); const t = T0[cv.tier != null ? cv.tier : 1]; t[0]++; if (!lost) { t[1]++; t[2] += cv.V; } }
  if (!lost && cv.tier >= 2) { g.heat = clamp((g.heat || 0) + WTIER[cv.tier].heat, 0, 100); g.luxN = (g.luxN || 0) + 1; }
  if (!lost) { cv.res = 'ok'; g.money += cv.V; led(S, g, 'Warenroute: ' + cv.goods + ' (' + cv.hs + ' → ' + cv.dn + ')', cv.V, true); st.ok++;
    if (cv.k === 'lager' || cv.k === 'glok') g.weapons += ri(S, 2, 4);
    crewOf(S, cv).forEach(c => rpAdd(c, 0.4));
    cvEv(cv, P.length - 1, 'ankunft', 'Angekommen im ' + cv.dn + ': ' + cv.goods + ' für ' + money$(cv.V) + '.'); }
  const net = (lost ? 0 : cv.V) - cost - buy; g.rInc = (g.rInc || 0) + (lost ? 0 : cv.V); g.rNet = (g.rNet || 0) + net; st.inc += lost ? 0 : cv.V; st.net = (st.net || 0) + net;
  if (!cv.big && cv.tier === 2 && cv.res === 'ok' && memOk(S, 'cvlux' + g.id, 14)) { memSet(S, 'cvlux' + g.id); cvLog(S, cv, hopTime(cv, P.length - 1), { text: 'Sehr seltene Ware: Die ' + D + ' bringen ' + cv.goods + ' sicher von ' + cv.hub + ' zum ' + cv.dn + ' – ' + money$(cv.V) + ' Erlös, aber die Polizei wird aufmerksam.', type: 'route', color: '#ffc23d', gangs: [g.id], cell: [cv.dx, cv.dy], prio: 1 }); }
  if (cv.big && cv.res === 'ok' && memOk(S, 'cvbig' + g.id, 5)) { memSet(S, 'cvbig' + g.id); st.big++; cvLog(S, cv, cv.t0 + 3, { text: 'Großer Konvoi: Die ' + D + ' bringen ' + cv.goods + ' im Wert von ' + money$(cv.V) + ' von ' + cv.hub + ' zum ' + cv.dn + (cv.esc.length ? ' – ' + cv.esc.length + ' bewaffnete Begleiter' : '') + '.', type: 'route', color: '#f59e0b', gangs: [g.id], cell: [cv.hx, cv.hy], prio: 1, live: 1 }); }
  const rec = { id: cv.id, d: S.day, goods: cv.goods, tier: cv.tier != null ? cv.tier : 1, hs: cv.hs, dn: cv.dn, V: cv.V, buy, res: cv.res, by: cv.by, cost, net, rt: cv.rt, tip: cv.tip ? 1 : 0, betray: cv.betray != null ? 1 : 0 };
  if (cv.tier === 3) { S.cv.legW = null; (S.cv.legDone = S.cv.legDone || []).push(cv.goods); S.stats.cv.legR = (S.stats.cv.legR || 0) + 1; const by = cv.by != null && S.gangs[cv.by] ? cv.by : null;
    log(S, cv.res === 'ok' ? { text: 'Legendäre Ladung angekommen: Die ' + D + ' bringen ' + cv.goods + ' sicher ins ' + cv.dn + ' – ' + money$(cv.V) + '. Die ganze Unterwelt spricht davon.', type: 'route', color: '#ffc23d', gangs: [g.id], prio: 2, big: true, title: 'Legendäre Ladung', hd: 1 }
      : { text: 'Legendäre Ladung verloren: ' + cv.goods + ' der ' + D + (by != null ? ' landet bei den ' + gname(by) : cv.res === 'seized' ? ' landet in der Asservatenkammer der Polizei' : ' ist weg') + '.', type: 'route', color: '#ffc23d', gangs: [g.id].concat(by != null ? [by] : []), prio: 2, big: true, title: 'Legendäre Ladung', hd: 1 }); }
  (g.rlog = g.rlog || []).push(rec); if (g.rlog.length > 30) g.rlog.shift();
  S.cv.hist.push(Object.assign({ g: g.id }, rec)); if (S.cv.hist.length > 160) S.cv.hist.shift();
  return true;
}
function routesDaily(S) {
  const C = cvInit(S); alive(S).forEach(g => { g.incA = g.incA == null ? (g.income || 3000) : g.incA * 0.9 + (g.income || 0) * 0.1; S.stats.cv.base += g.income || 0; });
  C.act = [];
  const today = C.plan.filter(cv => cv.day <= S.day); C.plan = C.plan.filter(cv => cv.day > S.day);
  today.forEach(cv => { if (cv.day === S.day && resolveConvoy(S, cv)) C.act.push(cv); });
  Object.keys(C.blk).forEach(k => { if (C.blk[k] < S.day) delete C.blk[k]; });
  cvPlanDaily(S);
}

/* ========== B) GROSSE COUPS ========== */
const HROLE = { planer: 'Planer', fahrer: 'Fahrer', knacker: 'Knacker', hacker: 'Hacker', schuetze: 'Schütze', insider: 'Insider' };
const HROLE_I = { planer: 'map', fahrer: 'car', knacker: 'lock-open', hacker: 'monitor', schuetze: 'crosshair', insider: 'key' };
// d = Grundchance, L = Beute in Tagen Gang-Einkommen, conv = Sonderkonvoi am Coup-Tag
const HT = {
  zentralbank: { n: 'Zentralbank', poi: ['bankturm'], big: 1, d: 0.41, L: [24, 32], roles: ['planer', 'hacker', 'knacker', 'fahrer', 'schuetze', 'insider'], prep: ['plaene', 'tunnel', 'wachplan', 'fluchtwagen'], ico: 'landmark', tr: { n: 'Goldbarren-Stapel „Tower One“', i: 'vault', col: '#ffc23d', r: 3, loy: 1, inf: 4 } },
  privatbank: { n: 'Bankhaus Hohenegg', poi: ['privatbank'], big: 1, d: 0.44, L: [20, 28], roles: ['planer', 'hacker', 'knacker', 'fahrer', 'insider'], prep: ['plaene', 'wachplan', 'fluchtwagen'], ico: 'vault' },
  casino: { n: 'Casino-Tresor', poi: ['casino'], big: 1, d: 0.43, L: [20, 28], roles: ['planer', 'insider', 'hacker', 'knacker', 'fahrer', 'schuetze'], prep: ['plaene', 'insiderjob', 'wachplan', 'fluchtwagen'], ico: 'dice-5', tr: { n: 'Goldener Jeton „Die Sieben“', i: 'dice-5', col: '#ffc23d', r: 2, loy: 1, inf: 3 } },
  kunst: { n: 'Kunsttransport', poi: ['museum', 'auktionshaus', 'galerie'], conv: 'kunst', big: 1, d: 0.45, L: [18, 26], roles: ['planer', 'fahrer', 'schuetze', 'insider'], prep: ['fahrplan', 'strasse', 'fluchtwagen'], ico: 'image', tr: { n: 'Gemälde „Nachtwache am Hafen“', i: 'image', col: '#c79bff', r: 3, loy: 1, inf: 5 } },
  schiff: { n: 'Frachter im Hafen', poi: ['terminal', 'containerlager', 'pier'], big: 1, d: 0.44, L: [19, 27], roles: ['planer', 'fahrer', 'knacker', 'schuetze', 'insider'], prep: ['plaene', 'insiderjob', 'boot'], ico: 'ship' },
  goldzug: { n: 'Goldzug', poi: ['hbf'], conv: 'gold', big: 1, d: 0.40, L: [26, 34], roles: ['planer', 'hacker', 'fahrer', 'schuetze', 'knacker', 'insider'], prep: ['fahrplan', 'stellwerk', 'wachplan', 'fluchtwagen'], ico: 'train-front', tr: { n: 'Goldbarren aus dem Goldzug', i: 'vault', col: '#ffc23d', r: 3, loy: 2, inf: 3 } },
  tresorhq: { n: 'Gang-Tresor', rival: 1, big: 1, d: 0.41, L: [0, 0], roles: ['planer', 'insider', 'knacker', 'schuetze', 'fahrer'], prep: ['plaene', 'insiderjob', 'wachplan'], ico: 'skull' },
  juwelier: { n: 'Juwelier', poi: ['juwelier'], d: 0.51, L: [13, 19], roles: ['planer', 'knacker', 'fahrer'], prep: ['wachplan', 'fluchtwagen'], ico: 'gem', tr: { n: 'Diadem „Lux“', i: 'crown', col: '#7fe3ff', r: 2, loy: 1, inf: 2 } },
  geldtransporter: { n: 'Geldtransporter', poi: ['boerse', 'wechselstube'], conv: 'geld', d: 0.49, L: [13, 19], roles: ['planer', 'fahrer', 'schuetze'], prep: ['fahrplan', 'strasse'], ico: 'truck' },
  militaerdepot: { n: 'Militärdepot', poi: ['containerlager', 'terminal', 'pier'], mil: 1, big: 1, d: 0.43, L: [8, 12], roles: ['planer', 'hacker', 'fahrer', 'schuetze', 'insider'], prep: ['plaene', 'wachplan', 'fluchtwagen'], ico: 'shield-alert' }, /* v1.4: Cyber-Chip & Militär-Legenden */
  waffenkonvoi: { n: 'Waffenkonvoi', poi: ['terminal', 'containerlager', 'pier'], conv: 'waffen', arms: 1, d: 0.45, L: [7, 11], roles: ['planer', 'fahrer', 'schuetze', 'insider'], prep: ['fahrplan', 'strasse', 'fluchtwagen'], ico: 'swords' },
  pfandhaus: { n: 'Pfandhaus', poi: ['pfandhaus'], d: 0.55, L: [10, 15], roles: ['planer', 'knacker', 'fahrer'], prep: ['wachplan'], ico: 'lock' }
};
const HPREP = { plaene: ['Baupläne besorgen', 3, 0.06], tunnel: ['Tunnel graben', 5, 0.08], wachplan: ['Wachwechsel ausspähen', 3, 0.05], fluchtwagen: ['Fluchtwagen präparieren', 2, 0.04], insiderjob: ['Insider anwerben', 4, 0.07], fahrplan: ['Fahrplan beschaffen', 3, 0.06], strasse: ['Straßensperre planen', 2, 0.05], stellwerk: ['Stellwerk manipulieren', 4, 0.07], boot: ['Schnellboot organisieren', 3, 0.05] };
const CONV_N = { gold: 'Goldzug', geld: 'Geldtransporter', kunst: 'Kunsttransport', waffen: 'Waffenkonvoi' };
const HPH = ['', 'Idee', 'Planung', 'Vorbereitung', 'Coup-Tag', 'Nachspiel', 'Archiv'];
const HOUT = { voll: 'Voller Erfolg', teil: 'Teilerfolg', fest: 'Festnahmen', blut: 'Blutbad', zuvor: 'Rivalen kamen zuvor', abbruch: 'Abgebrochen' };
OPS.HK = { GAP: [30, 50], FIRST: [14, 24] };
function hsInit(S) {
  if (!S.hs) S.hs = { id: 1, list: [], arch: [], next: S.day + ri(S, OPS.HK.FIRST[0], OPS.HK.FIRST[1]) };
  S.hs.list = S.hs.list || []; S.hs.arch = S.hs.arch || [];
  S.stats.hs = Object.assign({ n: 0, done: 0, voll: 0, teil: 0, fest: 0, blut: 0, zuvor: 0, abbruch: 0, loot: 0, lootD: 0, laund: 0, seized: 0, verrat: 0, kron: 0, sing: 0, kaution: 0, warten: 0, ersetzen: 0, schweigen: 0, tot: 0, flown: 0, lux: 0, post: 0, rache: 0, tres: 0, raids: 0 }, S.stats.hs || {});
  return S.hs;
}
function hTarget(S, k) { const t = HT[k]; if (!t || t.rival) return null; for (const p of t.poi) { const c = S.cells.find(x => x.poi && x.poi.k === p); if (c) return c; } return null; }
function hName(h) { return h.tn + '-Coup'; }
function roleFit(c, r) { const t = c.tr; let s;
  switch (r) { case 'planer': s = (c.rr || 0) * 12 + t.paranoia * 0.3 + t.ehrgeiz * 0.3 + t.charisma * 0.2 + (c.rl === 'buchhalter' || c.rl === 'unterhaendler' ? 28 : 0); break;
    case 'fahrer': s = rFit(c, 'fahrer') + (c.rl === 'fahrer' ? 40 : 0); break; case 'knacker': s = rFit(c, 'schmuggler') * 0.8 + (c.rl === 'schmuggler' || c.rl === 'hacker' ? 30 : 0); break;
    case 'hacker': s = rFit(c, 'hacker') + (c.rl === 'hacker' ? 40 : 0); break; case 'schuetze': s = rFit(c, 'vollstrecker') + (c.rl === 'vollstrecker' || c.rl === 'leibwaechter' ? 32 : 0); break;
    case 'insider': s = t.charisma * 0.6 + t.paranoia * 0.25 + (c.rl === 'spaeher' || c.rl === 'unterhaendler' || c.rl === 'anwerber' ? 30 : 0); break; default: s = 40; }
  return s + (c.rr || 0) * 4; }
function slotQ(S, sl) { if (sl.cid === -2) return 0.85; const c = sl.cid != null ? S.ch[sl.cid] : null; if (!c) return 0.2; return clamp(roleFit(c, sl.r) / 100, 0.35, 1.1); }
function hChance(S, h) {
  const T0 = HT[h.k]; const sl = h.crew; const q = sl.reduce((s, x) => s + (x.st === 'ok' ? slotQ(S, x) : 0.15), 0) / Math.max(1, sl.length);
  const pd = h.prep.length ? h.prep.filter(p => p.done).length / h.prep.length : 1;
  const neu = sl.filter(x => x.neu && x.st === 'ok').length, open = sl.filter(x => x.st !== 'ok').length;
  let p = T0.d * (0.55 + 0.45 * q / 0.75) * (0.78 + 0.32 * pd) + (h.alarm ? 0.1 : 0) + (h.pIns ? 0.06 : 0) + (h.scout ? 0.03 : 0) - 0.05 * neu - 0.12 * open - Math.min(4, h.post || 0) * 0.015;
  if (h.vic != null) { const v = S.gangs[h.vic], g = S.gangs[h.g]; if (v && g) p -= clamp((strength(v) - strength(g)) / 1500, -0.06, 0.1); }
  if (I.armCoup) p += I.armCoup(S, h, S.gangs[h.g]);
  return clamp(p, 0.05, 0.88);
}
function hRisk(S, h) { const g = S.gangs[h.g]; if (!g) return 0;
  const spies = (S.spies || []).filter(sp => sp.host === g.id && sp.owner !== 'P').length;
  const talk = h.crew.filter(x => x.st === 'ok' && x.cid >= 0 && S.ch[x.cid] && S.ch[x.cid].tr.charisma > 68 && S.ch[x.cid].tr.paranoia < 40).length;
  const cases = (S.cases || []).filter(k => (k.st === 'ermittlung' || k.st === 'uhaft') && h.crew.some(x => x.cid === k.cid)).length;
  return clamp(0.003 + 0.01 * spies + 0.004 * talk + (g.heat || 0) / 6000 + 0.007 * cases + (h.sus || 0) - Math.min(0.004, rbo(g, 'spaeher') * 0.01), 0.001, 0.12); }
function hLog(S, h, t) { h.log.push({ d: S.day, t }); if (h.log.length > 40) h.log.splice(1, 1); }
function crewIds(h) { return h.crew.filter(x => x.cid != null && x.cid >= 0).map(x => x.cid); }
function hFind(S, cid) { return (S.hs ? S.hs.list : []).find(h => h.crew.some(x => x.cid === cid)); }
function candFor(S, g, r, h) { return chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role === 'mitglied' && !c.hs && !h.jl.includes(c.id) && !h.out.includes(c.id)).sort((a, b) => roleFit(b, r) - roleFit(a, r))[0] || null; }
function setCrew(S, h, sl, c, neu) { sl.cid = c.id; sl.st = 'ok'; sl.why = ''; sl.neu = neu ? 1 : 0; sl.re = null; sl.pw = 0; c.hs = { id: h.id, r: sl.r }; bio(S, c, (neu ? 'Springt als ' : 'Wird ') + HROLE[sl.r] + ' beim ' + hName(h) + (neu ? ' ein – ohne den Plan wirklich zu kennen.' : ' – ein großer Plan.')); rCar(S, c, HROLE[sl.r] + ' beim ' + hName(h)); }
function freeSlot(S, h, sl, why) { const c = sl.cid != null && sl.cid >= 0 ? S.ch[sl.cid] : null; if (c && c.hs && c.hs.id === h.id) delete c.hs; sl.cid = null; sl.st = 'offen'; sl.why = why; sl.wt = S.day + ri(S, 1, 3); sl.re = null; sl.pw = 0; }
function hqVictim(S, g) { const L = alive(S).filter(o => o.id !== g.id && S.rel[g.id][o.id].op < -35 && o.money > incA(g) * 6 && !S.hs.list.some(h => h.vic === o.id)); return L.sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op)[0] || null; }
function pickTarget(S, g) {
  const lv = gLvl(g); const ks = Object.keys(HT).filter(k => { const t = HT[k]; if (t.big && lv < 3) return false; if (t.arms && !((S.armKv || 0) > S.day)) return false; if (t.mil && !((S.milKv || 0) > S.day)) return false; if (S.hs.list.some(h => h.k === k && !t.rival)) return false; if (t.rival) return !!hqVictim(S, g); return !!hTarget(S, k); });
  if (!ks.length) return null; const t = T(g);
  const w = k => { const D = HT[k]; let v = D.big ? 1.2 + t.ehrgeiz / 120 : 0.8 + (lv < 3 ? 0.8 : 0); if (D.conv) v += t.grausam / 200; if (k === 'zentralbank' || k === 'goldzug') v += t.gier / 160; if (D.rival) v = 0.6 + t.grausam / 150; if (D.arms) v = 3 + t.grausam / 60; if (D.mil) v = 3.5 + t.ehrgeiz / 60; return Math.max(0, v); };
  const tot = ks.reduce((s, k) => s + w(k), 0); if (tot <= 0) return null; let r = rnd(S) * tot; for (const k of ks) { r -= w(k); if (r <= 0) return k; } return ks[ks.length - 1];
}
function startHeist(S, g, k) {
  hsInit(S); const D = HT[k]; if (!D) return null; let x, y, vic = null, tn = D.n;
  if (D.rival) { const v = hqVictim(S, g); if (!v) return null; vic = v.id; x = v.hq[0]; y = v.hq[1]; tn = 'Tresor der ' + gname(v.id); }
  else { const c = hTarget(S, k); if (!c) return null; x = c.x; y = c.y; }
  const H0 = S.hs; const h = { id: H0.id++, g: g.id, k, tn, x, y, tx: x, ty: y, vic, ph: 1, d0: S.day, nx: S.day + ri(S, 1, 2), day: null, dl: null, crew: D.roles.map(r => ({ r, cid: null, st: 'offen', why: 'noch nicht besetzt', neu: 0 })), prep: D.prep.map(p => ({ k: p, n: HPREP[p][0], dur: HPREP[p][1], add: HPREP[p][2], done: 0, end: null })), eq: 0, eqPaid: 0, sus: 0, copWait: 0, log: [], jl: [], out: [], post: 0, chance: 0, risk: 0 };
  h.lootEst = D.rival ? Math.round(S.gangs[vic].money * 0.45) : Math.round(incA(g) * (D.L[0] + D.L[1]) / 2);
  h.eq = Math.round(h.lootEst * rr(S, 0.05, 0.08) / 500) * 500;
  H0.list.push(h); S.stats.hs.n++; g.hsN = (g.hsN || 0) + 1;
  const bs = S.ch[g.leader.cid];
  hLog(S, h, 'Idee: ' + (bs ? '„' + bs.nick + '“' : 'Die Führung') + ' nimmt ' + tn + ' ins Visier. Geschätzte Beute: ' + money$(h.lootEst) + '.');
  log(S, { text: 'Gerüchte in der Unterwelt: Die ' + gname(g.id) + ' planen etwas Großes – Ziel: ' + tn + '.', type: 'coup', color: '#e879f9', gangs: [g.id], cell: [x, y], prio: 1, secret: 1, hs: h.id });
  h.chance = hChance(S, h); return h;
}
function hArchive(S, h) { const L = S.hs.list; const i = L.indexOf(h); if (i >= 0) L.splice(i, 1); h.ph = 6; h.endD = h.endD || S.day; if (!S.hs.arch.includes(h)) S.hs.arch.push(h); if (S.hs.arch.length > 40) S.hs.arch.shift(); const g = S.gangs[h.g];
  if (g && !h.arch) { h.arch = 1; g.hsCd = S.day + ri(S, 35, 55); (g.hsH = g.hsH || []).push({ id: h.id, d: h.endD, n: hName(h), res: h.res, loot: h.loot || 0, tres: h.tres || null }); if (g.hsH.length > 12) g.hsH.shift(); }
  crewIds(h).forEach(id => { const c = S.ch[id]; if (c && c.hs && c.hs.id === h.id) delete c.hs; }); }
function hAbort(S, h, why, quiet) {
  const g = S.gangs[h.g]; h.res = 'abbruch'; h.why = why; h.endD = S.day; S.stats.hs.abbruch++;
  if (g && g.alive && h.eqPaid) { g.respect = clamp(g.respect - 2, 0, 100); g.ruf = Math.max(0, (g.ruf || 0) - 6); }
  crewIds(h).forEach(id => { const c = S.ch[id]; if (c && c.hs && c.hs.id === h.id) { delete c.hs; bio(S, c, 'Der ' + hName(h) + ' ist abgeblasen: ' + why + '.'); } });
  hLog(S, h, 'Abgebrochen: ' + why + '.' + (h.eqPaid ? ' Die Ausrüstung (' + money$(h.eqPaid) + ') ist verloren, die Gang verliert Respekt.' : ''));
  if (!quiet && g) log(S, { text: 'Abgeblasen: Der ' + hName(h) + ' der ' + gname(h.g) + ' findet nicht statt – ' + why + '.' + (h.eqPaid ? ' ' + money$(h.eqPaid) + ' für Ausrüstung sind verbrannt.' : ''), type: 'coup', color: '#e879f9', gangs: [h.g], cell: [h.x, h.y], prio: 1, hs: h.id });
  hArchive(S, h);
}
function hCrewCheck(S, h, g) {
  for (const sl of h.crew) {
    if (sl.cid === -2) continue; // Insider des Spielers
    if (sl.cid == null) { if (S.day >= (sl.wt || 0)) { const c = candFor(S, g, sl.r, h); if (c) { setCrew(S, h, sl, c, h.ph >= 3); hLog(S, h, (h.ph >= 3 ? 'Ersatz: ' : 'Crew: ') + '„' + c.nick + '“ wird ' + HROLE[sl.r] + '.'); } } continue; }
    const c = S.ch[sl.cid];
    if (!c || c.st === 'tot') { const kg = c && c.killer != null && S.ch[c.killer] ? S.ch[c.killer].gang : null; S.stats.hs.tot++;
      hLog(S, h, HROLE[sl.r] + ' „' + (c ? c.nick : '?') + '“ ist tot' + (kg != null && kg >= 0 && kg !== g.id ? ' – getötet von den ' + gname(kg) + '. Wussten die vom Plan?' : '') + '.');
      if (kg != null && kg >= 0 && kg !== g.id) h.sus = (h.sus || 0) + 0.012;
      h.out.push(sl.cid); freeSlot(S, h, sl, 'tot');
      if (sl.r === 'planer' && h.ph >= 3) { if (rnd(S) < 0.4) { hAbort(S, h, 'der Planer ist tot'); return false; } h.prep.forEach(p => { if (p.done && rnd(S) < 0.6) { p.done = 0; p.end = S.day + p.dur; } }); h.day = Math.max(h.day || 0, S.day + ri(S, 3, 6)); h.dl = Math.max(h.dl || 0, h.day + 8); if (h.ph === 4) h.ph = 3; hLog(S, h, 'Ohne Planer ist viel Wissen weg – Vorbereitung teilweise von vorn.'); }
      continue; }
    if (c.gang !== g.id) { hLog(S, h, HROLE[sl.r] + ' „' + c.nick + '“ ist nicht mehr bei den ' + gname(g.id) + '.'); h.sus = (h.sus || 0) + 0.006; if (c.gang === -1) h.copWait = 1; h.out.push(c.id); freeSlot(S, h, sl, 'ausgestiegen'); continue; }
    if (c.st === 'knast') { if (!h.jl.includes(c.id)) h.jl.push(c.id);
      const left = Math.max(0, (c.until || S.day) - S.day); sl.st = 'knast'; sl.why = 'im Knast · ' + left + ' T';
      if (!sl.re) { const t = T(g); const bail = 6000 + left * 650; const o = [];
        if (left <= 60 && g.money > bail + 15000) o.push(['kaution', t.loyal * 0.4 + t.charisma * 0.2 - t.gier * 0.25 + 22]);
        if (h.dl == null || c.until <= h.dl - 1) o.push(['warten', 42 - t.paranoia * 0.2 + (left < 8 ? 30 : 0) - left * 0.6]);
        o.push(['ersetzen', t.ehrgeiz * 0.4 + 6]);
        if (left > 14 || t.paranoia > 70) o.push(['schweigen', t.grausam * 0.6 + t.paranoia * 0.15 - 38]);
        let best = null, bs = -1e9; o.forEach(([k, s]) => { s += rr(S, -12, 12); if (s > bs) { bs = s; best = k; } }); if (h.force && o.some(x => x[0] === h.force)) best = h.force; sl.re = best; S.stats.hs[best]++;
        hReact(S, h, g, sl, c, best, left, bail); }
      else if (sl.re === 'warten' && h.dl != null && c.until > h.dl) sl.re = null;
      continue; }
    if (c.st === 'verletzt') { const left = Math.max(0, (c.until || S.day) - S.day); sl.st = 'verletzt'; sl.why = 'verletzt · ' + left + ' T';
      if (h.day != null && c.until >= h.day) { if (left > 8) { hLog(S, h, HROLE[sl.r] + ' „' + c.nick + '“ liegt zu lange im Krankenhaus – wird ersetzt.'); h.out.push(c.id); freeSlot(S, h, sl, 'verletzt (ersetzt)'); } else if (!sl.pw) { sl.pw = 1; h.day = c.until + 1; h.dl = Math.max(h.dl || 0, h.day + 4); h.post++; S.stats.hs.post++; hLog(S, h, 'Coup verschoben auf Tag ' + h.day + ', bis „' + c.nick + '“ wieder fit ist.'); } }
      continue; }
    if (sl.st !== 'ok') { sl.st = 'ok'; sl.why = ''; sl.re = null; sl.pw = 0; c.hs = { id: h.id, r: sl.r }; h.jl = h.jl.filter(x => x !== c.id); hLog(S, h, '„' + c.nick + '“ ist zurück – ' + HROLE[sl.r] + '.'); }
  }
  // Singen im Knast (auch ersetzte Ex-Crew, die noch sitzt)
  h.jl.slice().forEach(id => { const c = S.ch[id]; if (!c || c.st !== 'knast') { h.jl = h.jl.filter(x => x !== id); return; } if (h.sang) return;
    const p = h.forceSing ? 1 : 0.006 + (100 - c.tr.loyal) / 100 * 0.022 + (c.hsAng === h.id ? 0.03 : 0);
    if (rnd(S) < p) { h.sang = c.id; h.copWait = 1; S.stats.hs.sing++; c.sang = h.id; bio(S, c, 'Singt im Verhör: verrät den Plan für den ' + hName(h) + '.'); hLog(S, h, 'Geheim: „' + c.nick + '“ singt im Knast. Die Polizei weiß Bescheid – und wartet.');
      log(S, { text: '„' + c.nick + '“ (' + gname(g.id) + ') redet in der U-Haft: Die Polizei erfährt vom ' + hName(h) + ' – und legt sich auf die Lauer.', type: 'coup', color: '#e879f9', gangs: [g.id], cid: c.id, secret: 1, prio: 1, hs: h.id }); } });
  return true;
}
function hReact(S, h, g, sl, c, best, left, bail) {
  if (best === 'kaution') { g.money -= bail; led(S, g, 'Kaution: „' + c.nick + '“ (Coup)', -bail); c.st = 'frei'; c.until = S.day; g.members++; if (jclose) jclose(S, c); bio(S, c, 'Gegen Kaution frei (' + money$(bail) + ') – der ' + hName(h) + ' wartet.'); sl.st = 'ok'; sl.why = ''; sl.re = null; c.hs = { id: h.id, r: sl.r }; h.jl = h.jl.filter(x => x !== c.id); hLog(S, h, 'Kaution für „' + c.nick + '“ (' + money$(bail) + ') – zurück in der Crew.'); }
  else if (best === 'warten') { hLog(S, h, 'Die ' + gname(g.id) + ' warten auf „' + c.nick + '“ (' + HROLE[sl.r] + ', noch ' + left + ' Tage).'); if (h.day != null && h.day <= c.until) { h.day = c.until + 1; h.post++; S.stats.hs.post++; hLog(S, h, 'Coup verschoben auf Tag ' + h.day + '.'); } }
  else if (best === 'ersetzen') { c.tr.loyal = clamp(c.tr.loyal - 18, 5, 99); c.hsAng = h.id; bio(S, c, 'Wird im Knast fallengelassen – der Platz als ' + HROLE[sl.r] + ' beim ' + hName(h) + ' geht an einen anderen. Er ist wütend.'); hLog(S, h, '„' + c.nick + '“ sitzt – wird als ' + HROLE[sl.r] + ' ersetzt (und ist wütend).'); h.out.push(c.id); freeSlot(S, h, sl, 'ersetzt (Vorgänger im Knast)'); }
  else if (best === 'schweigen') { killChar(S, c, null, 'im Gefängnis zum Schweigen gebracht'); g.heat = clamp((g.heat || 0) + 12, 0, 100);
    chars(S).forEach(f => { if (f.gang === g.id && f.st !== 'tot' && c.friends && c.friends.includes(f.id)) { f.tr.loyal = clamp(f.tr.loyal - 15, 5, 99); bio(S, f, 'Groll: „' + c.nick + '“ wurde im Knast zum Schweigen gebracht – von der eigenen Gang.'); } });
    crewIds(h).forEach(id => { const x = S.ch[id]; if (x && x.id !== c.id) x.tr.loyal = clamp(x.tr.loyal - 5, 5, 99); });
    hLog(S, h, '„' + c.nick + '“ wird im Knast zum Schweigen gebracht. Die Crew ist geschockt.'); h.out.push(c.id); h.jl = h.jl.filter(x => x !== c.id); freeSlot(S, h, sl, 'tot (zum Schweigen gebracht)');
    log(S, { text: 'Tot in der Zelle: „' + c.nick + '“ (' + gname(g.id) + ') wird in der JVA tot aufgefunden. Insider sprechen von einem Auftrag aus den eigenen Reihen.', type: 'tod', color: '#ff2e55', gangs: [g.id], cid: c.id, prio: 1, hs: h.id }); }
}
function hDaily(S, h) {
  const g = S.gangs[h.g]; if (!g || !g.alive) { hAbort(S, h, 'die Gang gibt es nicht mehr', true); return; }
  if (h.ph === 5) { hAfter(S, h, g); return; }
  if (h.vic != null && (!S.gangs[h.vic] || !S.gangs[h.vic].alive)) { hAbort(S, h, 'die Zielgang ist ausgelöscht'); return; }
  if (h.ph >= 2 && !hCrewCheck(S, h, g)) return;
  if (h.ph === 1) { if (S.day >= h.nx) { h.ph = 2; h.dPlan = S.day; h.nx = S.day + ri(S, 3, 6); h.crew.forEach(sl => sl.wt = S.day + ri(S, 0, 3)); hLog(S, h, 'Planung beginnt: Crew zusammenstellen, Ausrüstung (' + money$(h.eq) + '), Ziel ausspähen.'); } }
  else if (h.ph === 2) {
    if (!h.eqPaid) { if (g.money >= h.eq + 8000) { g.money -= h.eq; h.eqPaid = h.eq; led(S, g, 'Coup-Ausrüstung: ' + hName(h), -h.eq); hLog(S, h, 'Ausrüstung gekauft: ' + money$(h.eq) + '.'); } else if (S.day - h.dPlan > 8) { hAbort(S, h, 'die Kasse reicht nicht für die Ausrüstung', true); return; } }
    if (!h.scout && S.day - h.dPlan >= 2) { h.scout = 1; hLog(S, h, 'Ziel ausgespäht: Wachen, Kameras, Fluchtwege notiert.'); }
    const open = h.crew.filter(x => x.st !== 'ok').length;
    if (S.day >= h.nx && h.eqPaid && open === 0) { h.ph = 3; h.dPrep = S.day; let t = S.day; h.prep.forEach(p => { t += p.dur + ri(S, 0, 1); p.end = t; }); h.day = t + ri(S, 1, 3); h.dl = h.day + 14; hLog(S, h, 'Vorbereitung: ' + h.prep.map(p => p.n).join(', ') + '. Coup-Tag geplant: Tag ' + h.day + '.'); }
    else if (S.day - h.dPlan > 12) { hAbort(S, h, 'keine vollständige Crew gefunden', true); return; }
  } else if (h.ph === 3 || h.ph === 4) {
    h.prep.forEach(p => { if (!p.done && p.end != null && S.day >= p.end) { p.done = 1; hLog(S, h, 'Erledigt: ' + p.n + ' (Chance ' + I.stW(p.add * 100) + ' besser).'); } });
    if (h.ph === 3 && h.prep.every(p => p.done)) h.ph = 4;
  }
  // Auffliegen (Spitzel, geschwätzige Mitläufer, Ermittlungen)
  if (h.ph >= 2 && h.ph <= 4 && !h.copWait && !h.forceOut) { const p = hRisk(S, h); /* forceOut: Test-/Szenario-Override ohne Zufalls-Auffliegen */ if (rnd(S) < p) { h.copWait = 1; h.flown = S.day; S.stats.hs.flown++; hLog(S, h, 'Geheim: Der Plan ist aufgeflogen – die Polizei weiß Bescheid.');
      const notice = rnd(S) < 0.22 + rbo(g, 'spaeher') * 0.8 + T(g).paranoia / 400;
      if (notice) { if (T(g).ehrgeiz > 62 && rnd(S) < 0.5) { h.copWait = 0; h.sus = 0; if (h.day != null) { h.day += ri(S, 3, 6); h.dl = Math.max(h.dl, h.day + 8); } h.post++; S.stats.hs.post++; hLog(S, h, 'Die ' + gname(g.id) + ' merken, dass etwas durchgesickert ist – sie ändern den Plan und verschieben.'); }
        else { hAbort(S, h, 'der Plan ist aufgeflogen'); return; } } } }
  if (h.leak != null && h.ph >= 2 && h.ph <= 4) { if (hLeakStrike(S, h, g)) return; }
  h.chance = hChance(S, h); h.risk = hRisk(S, h);
  if (h.day != null && S.day >= h.day && h.ph >= 3) {
    const open = h.crew.filter(x => x.st !== 'ok');
    if (open.length || h.ph === 3) { if (S.day >= h.dl) { hAbort(S, h, open.length ? 'zu viele Lücken in der Crew (' + open.map(x => HROLE[x.r]).join(', ') + ')' : 'die Vorbereitung wird nicht fertig'); return; }
      h.day = Math.min(h.dl, S.day + ri(S, 1, 3)); h.post++; S.stats.hs.post++; hLog(S, h, 'Verschoben auf Tag ' + h.day + (open.length ? ' – Lücken: ' + open.map(x => HROLE[x.r] + ' (' + x.why + ')').join(', ') : '') + '.'); return; }
    hExecute(S, h, g);
  }
}
function hLeakStrike(S, h, g) {
  const R = S.gangs[h.leak]; h.leak = null; if (!R || !R.alive) return false;
  if (rnd(S) > 0.75) { hLog(S, h, 'Die ' + gname(R.id) + ' kennen den Plan, trauen sich aber nicht.'); return false; }
  const D = HT[h.k]; const v = D.rival ? S.gangs[h.vic] : null;
  const loot = Math.max(0, Math.round(v ? Math.max(0, v.money) * 0.25 : incA(R) * rr(S, D.L[0], D.L[1]) * rr(S, 0.35, 0.6)));
  if (v) v.money -= loot;
  R.dirty = (R.dirty || 0) + loot; R.heat = clamp((R.heat || 0) + 25, 0, 100); R.hunt = S.day + ri(S, 6, 10); R.huntN = h.tn + '-Raub'; S.stats.hs.zuvor++; S.stats.hs.loot += loot;
  grv(S, g.id, R.id, 'verrat', 'Coup vor der Nase weggeschnappt', 25); addTen(S, g.id, R.id, 15); S.rel[g.id][R.id].op = clamp(S.rel[g.id][R.id].op - 20, -100, 100);
  h.res = 'zuvor'; h.by = R.id; h.loot = 0; h.rLoot = loot; h.endD = S.day; S.stats.hs.done++;
  hLog(S, h, 'Die ' + gname(R.id) + ' kommen zuvor und räumen ' + h.tn + ' leer (' + money$(loot) + ').');
  log(S, { text: 'Dreister Coup: Die ' + gname(R.id) + ' räumen ' + h.tn + ' aus (' + money$(loot) + ') – genau das Ziel, auf das die ' + gname(g.id) + ' seit Wochen hinarbeiten. Jemand hat geplaudert.', type: 'coup', color: '#e879f9', gangs: [R.id, g.id], cell: [h.x, h.y], prio: 2, live: 1, hs: h.id });
  crewIds(h).forEach(id => { const c = S.ch[id]; if (c) { bio(S, c, 'Die ' + gname(R.id) + ' kommen beim ' + hName(h) + ' zuvor.'); delete c.hs; } });
  hArchive(S, h); return true;
}
function hNick(S, h, r) { const sl = h.crew.find(x => x.r === r && x.st === 'ok'); if (!sl) return null; if (sl.cid === -2) return 'der eingeschleuste Insider'; const c = S.ch[sl.cid]; return c ? '„' + c.nick + '“' : null; }
function hSteps(S, h, g, out) {
  const D = HT[h.k]; const st = []; let m = h.t0; const add = (t, k) => { st.push({ m: Math.min(1435, m), t, k: k || '' }); m += ri(S, 9, 18); }; const nk = r => hNick(S, h, r);
  add('Die Crew der ' + gname(g.id) + ' bezieht Stellung ' + (D.conv ? 'an der Strecke des ' + CONV_N[D.conv] + 's' : 'bei ' + h.tn) + (nk('fahrer') ? ' – ' + nk('fahrer') + ' am Steuer' : '') + (nk('planer') ? ', ' + nk('planer') + ' gibt das Zeichen' : '') + '.', 'start');
  if (h.alarm) add('Die Alarmanlage ist tot – niemand weiß, warum.', 'alarm');
  if (nk('hacker')) add(nk('hacker') + ' legt die Kameras lahm.', 'hacker'); else if (nk('insider')) add(nk('insider') + ' öffnet von innen die Lieferantentür.', 'insider');
  if (D.conv) add(nk('schuetze') ? nk('schuetze') + ' stoppt den ' + CONV_N[D.conv] + ' mit einer Straßensperre.' : 'Ein querstehender Laster stoppt den ' + CONV_N[D.conv] + '.', 'stopp');
  else add(nk('knacker') ? nk('knacker') + ' am Tresor – die Sekunden zählen.' : 'Die Crew bricht die Tresortür auf.', 'tresor');
  if (out === 'voll') add(pick(S, ['Stille. Keiner hat etwas gemerkt.', 'Die Taschen sind voll. Ab zum Fluchtwagen.', 'Der Tresor ist offen – mehr drin als erwartet.']), 'ok');
  else if (out === 'teil') add(pick(S, ['Sirenen in der Ferne – sie müssen raus, bevor alles gepackt ist.', 'Ein stiller Alarm! Nur ein Teil der Beute schafft es in den Wagen.']), 'alarm2');
  if (h.fok && h.fcar && I.CAT && I.CAT[h.fcar]) add((nk('fahrer') || 'Der Fahrer') + ' hängt im ' + I.CAT[h.fcar].name + ' die Streifenwagen ab – die Crew entkommt knapp.', 'flucht'); else if (h.fbad && h.fcar && I.CAT && I.CAT[h.fcar]) add('Der ' + I.CAT[h.fcar].name + ' ist zu lahm – die Polizei holt den Fluchtwagen ein.', 'flucht');
  else if (out === 'fest') add(h.copWait ? 'Zivilstreifen überall – die Polizei hat gewartet.' : 'Blaulicht von beiden Seiten – die Falle schnappt zu.', 'polizei');
  else add('Schüsse! Wachleute und Polizei eröffnen das Feuer.', 'schuesse');
  return { st, m };
}
function hCrewC(S, h) { return h.crew.filter(x => x.st === 'ok' && x.cid >= 0).map(x => S.ch[x.cid]).filter(c => c && c.st === 'frei'); }
function hOutcome(S, h, p) { if (h.forceOut) return h.forceOut; const r = rnd(S); if (h.copWait) return r < 0.04 ? 'voll' : r < 0.16 ? 'teil' : r < 0.76 ? 'fest' : 'blut'; const q = 1 - p; return r < p ? 'voll' : r < p + q * 0.42 ? 'teil' : r < p + q * 0.78 ? 'fest' : 'blut'; }
function hExecute(S, h, g) {
  const D = HT[h.k]; if (I.armCoupUse) I.armCoupUse(S, h, g); const p = hChance(S, h); h.chance = p; let out = hOutcome(S, h, p);
  /* v2.1 Fluchtwagen: das Auto des Fahrers entscheidet die Flucht leicht mit (schnell: „fest“ → „teil“, Krücke: „teil“ → „fest“) */ if (!h.forceOut && I.fluchtFx) { const sl = h.crew.find(x => x.r === 'fahrer' && x.st === 'ok' && x.cid >= 0); const dc = sl ? S.ch[sl.cid] : null; if (dc) { const fx = I.fluchtFx(S, dc); const ck = I.fluchtCar(dc); h.fcar = ck; h.ffx = Math.round(fx * 1000) / 1000; if (out === 'fest' && fx > 0 && rnd(S) < fx * 3) { out = 'teil'; h.fok = 1; } else if (out === 'teil' && fx < 0 && rnd(S) < -fx * 3) { out = 'fest'; h.fbad = 1; } } }
  const cvx = D.conv ? specConvoy(S, h, D.conv) : null;
  h.t0 = cvx ? Math.max(600, hopTime(cvx, cvx.hitI) - 30) : ri(S, 1230, 1290);
  const { st, m } = hSteps(S, h, g, out); h.live = st; h.ph = 5; h.res = out; h.endD = S.day; S.stats.hs.done++; S.stats.hs[out]++;
  const crew = hCrewC(S, h); const N = gname(g.id); let loot = 0, tres = null; const dead = [], arr = [], hurt = [];
  const base = D.rival ? Math.round(Math.max(0, S.gangs[h.vic].money) * rr(S, 0.35, 0.55) + incA(g) * 3) : Math.round(incA(g) * rr(S, D.L[0], D.L[1]));
  crew.forEach(c => { c._hr = c.hs ? c.hs.r : null; });
  if (out === 'voll') loot = base;
  else if (out === 'teil') { loot = Math.round(base * rr(S, 0.25, 0.5)); const v = crew.length ? pick(S, crew) : null; if (v) { if (rnd(S) < 0.5) { if (jail(S, v, ri(S, 25, 60), hName(h) + ' (auf der Flucht gefasst)') !== false) arr.push(v); } else { injure(S, v, ri(S, 5, 15), 'beim ' + hName(h) + ' angeschossen'); hurt.push(v); } } }
  else if (out === 'fest') { const n = clamp(ri(S, 2, Math.max(2, crew.length - 1)), 1, crew.length); const L = crew.slice().sort((a, b) => ((b._hr === 'planer' ? 1 : 0) - (a._hr === 'planer' ? 1 : 0)) + rr(S, -0.7, 0.7)); L.slice(0, n).forEach(c => { if (jail(S, c, ri(S, 45, 140), hName(h) + ' (Festnahme am Tatort)') !== false) arr.push(c); }); }
  else { const n = Math.min(crew.length, ri(S, 1, 2)); const L = crew.slice(); for (let i = 0; i < n; i++) { const c = L.splice(Math.floor(rnd(S) * L.length), 1)[0]; killChar(S, c, null, 'im Kugelhagel beim ' + hName(h)); g.members = Math.max(1, g.members - 1); dead.push(c); }
    L.forEach(c => { const x = rnd(S); if (x < 0.35) { injure(S, c, ri(S, 6, 20), 'beim ' + hName(h) + ' angeschossen'); hurt.push(c); } else if (x < 0.55) { if (jail(S, c, ri(S, 60, 160), hName(h) + ' (Schießerei)') !== false) arr.push(c); } });
    loot = rnd(S) < 0.5 ? Math.round(base * rr(S, 0.1, 0.3)) : 0; h.civ = ri(S, 0, 2); }
  if (D.rival && loot) { const v = S.gangs[h.vic]; const tk0 = Math.min(loot, Math.max(0, v.money)); v.money -= tk0; led(S, v, 'Tresor ausgeraubt (Coup der ' + N + ')', -tk0); }
  if (loot && (out === 'voll' || out === 'teil')) { const cut = Math.round(loot * 0.03); crew.filter(c => c.st === 'frei').forEach(c => { cm(S, c, cut, 'Anteil: ' + hName(h)); loot -= cut; }); h.cut = cut; }
  let armT = ''; if (D.arms && (out === 'voll' || out === 'teil') && I.armLoot) { armT = I.armLoot(S, g, out === 'voll' ? 1 : 0.5, 'Waffenkonvoi'); h.arms = armT; }
  if (D.mil && (out === 'voll' || out === 'teil') && I.mkF && I.mkF()) { armT = I.mkF().milLoot(S, g, out); h.arms = armT; } else if (D.mil && I.mkF && I.mkF()) S.milKv = 0;
  if (loot && I.patF && I.patF()) loot = Math.round(loot * I.patF().mul(S, g, 'coup')); /* v1.3/v1.5: Ära, Dekret, Schattenbank */
  if (loot) { g.dirty = (g.dirty || 0) + loot; S.stats.hs.loot += loot; S.stats.hs.lootD += loot / incA(g); h.loot = loot; h.lootDays = Math.round(loot / incA(g) * 10) / 10; }
  if (out === 'voll' && D.tr && rnd(S) < 0.4) { const tk = 'cp_' + h.k + '_' + h.id; const it = { cat: 'schatz', cp: 1, name: D.tr.n, price: 120000, r: D.tr.r, loy: D.tr.loy, inf: D.tr.inf, def: 0, icon: D.tr.i, col: D.tr.col, d: 'Beute aus dem ' + hName(h) + '. Einzigartig.' }; TREAS[tk] = it; S.tres = S.tres || {}; S.tres[tk] = { o: g.id, h: g.id, d: S.day, by: null }; (S.hsTres = S.hsTres || {})[tk] = it; tres = it.name; h.tres = tres; S.stats.hs.tres++; }
  if (D.rival && out === 'voll' && rnd(S) < 0.45) { const ks = Object.keys(S.tres || {}).filter(k => S.tres[k].h === h.vic && TREAS[k]); if (ks.length) { const k = pick(S, ks); S.tres[k].h = g.id; S.tres[k].d = S.day; S.tres[k].by = g.id; tres = TREAS[k].name; h.tres = tres; S.stats.hs.tres++; } }
  // Folgen für die Gang: Fahndung (Hitze), Respekt/Ruf
  g.heat = clamp((g.heat || 0) + { voll: 24, teil: 28, fest: 18, blut: 40 }[out], 0, 100); g.hunt = S.day + { voll: ri(S, 8, 14), teil: ri(S, 10, 16), fest: ri(S, 4, 8), blut: ri(S, 14, 20) }[out]; g.huntN = hName(h);
  if (out === 'voll') { g.respect = clamp(g.respect + (D.big ? 6 : 3), 0, 100); g.ruf = Math.min(1000, (g.ruf || 0) + (D.big ? 18 : 8)); if (I.pstSync) I.pstSync(S, g); }
  else if (out === 'teil') g.respect = clamp(g.respect + 1, 0, 100);
  else if (out === 'fest') { g.respect = clamp(g.respect - 5, 0, 100); g.ruf = Math.max(0, (g.ruf || 0) - 10); }
  else g.respect = clamp(g.respect - 3, 0, 100);
  const all = crew.slice(); h.crew.forEach(x => { if (x.cid >= 0 && S.ch[x.cid] && !all.includes(S.ch[x.cid])) { /* nicht dabei (fehlt) */ } });
  all.forEach(c => { const r0 = c._hr; c.hsR = c.hsR || []; c.hsR.push({ id: h.id, d: S.day, n: hName(h), r: r0, res: out, loot }); if (c.hsR.length > 8) c.hsR.shift();
    const rl = r0 ? HROLE[r0] : 'Crew'; if (out === 'voll') { repAdd(S, c, D.big ? 30 : 14, 'Coup'); achC(S, c, 'coup'); rpAdd(c, 3); c.hsD = S.day; } else if (out === 'teil') { repAdd(S, c, 8, 'Coup'); c.hsD = S.day; }
    bio(S, c, rl + ' beim ' + hName(h) + ' – ' + HOUT[out] + ((out === 'voll' || out === 'teil') && loot ? ' (Beute ' + money$(loot) + ')' : '') + '.'); delete c._hr; });
  if (D.rival) { const v = S.gangs[h.vic]; grv(S, v.id, g.id, out === 'voll' || out === 'teil' ? 'raub' : 'anschlag', 'Coup auf den eigenen Tresor', 35); addTen(S, v.id, g.id, 20); S.rel[v.id][g.id].op = clamp(S.rel[v.id][g.id].op - 25, -100, 100); S.stats.hs.rache++; if (T(v).grausam > 55 && rnd(S) < 0.5 && !warBetween(S, v.id, g.id) && grollWar(S, v.id, g.id, S.rel[v.id][g.id].op)) h.war = 1; /* Update 3: Beziehung mitgeben (vorher NaN → Krieg ohne Würfelwurf) */ }
  else { const tc = cell(S, h.tx, h.ty); const o = tc && tc.owner; if (o != null && o >= 0 && o !== g.id && S.gangs[o] && S.gangs[o].alive) { grv(S, o, g.id, 'revier', 'Coup im eigenen Revier (' + h.tn + ')', 16); addTen(S, o, g.id, 8); h.rev = o; } }
  // Kronzeuge aus der Festnahme bzw. der Sänger aus dem Knast
  arr.forEach(c => { if (h.kron || c.st !== 'knast' || c.gang !== g.id) return; if (c.tr.loyal < 35 && rnd(S) < 0.35) mkKron(S, h, g, c, 'Wird Kronzeuge gegen die ' + N + ' – Strafrabatt für den ' + hName(h) + '.'); });
  if (h.sang && S.ch[h.sang] && !h.kron) { const c = S.ch[h.sang]; if (c.st === 'knast' && c.gang === g.id) mkKron(S, h, g, c, 'Kronzeuge: Seine Aussage hat den ' + hName(h) + ' platzen lassen.'); }
  const cops = copsIn(S, quarterOf(h.x, h.y)); const cop = cops.length ? pick(S, cops) : null; if (cop && (arr.length || out === 'blut')) { cop.arrests = (cop.arrests || 0) + arr.length; cop.rep = Math.min(1000, (cop.rep || 0) + 10 + arr.length * 4); copLog(S, cop, 'Einsatz beim ' + hName(h) + ' der ' + N + ': ' + arr.length + ' Festnahmen.'); h.cop = cop.id; }
  crewIds(h).forEach(id => { const c = S.ch[id]; if (c && c.hs && c.hs.id === h.id) delete c.hs; });
  fx(S, out === 'blut' ? 'kampf' : 'polizei', h.x, h.y, '#e879f9');
  const nm = l => l.map(c => '„' + c.nick + '“').join(', ');
  const txt = { voll: 'Coup des Jahres: Die ' + N + ' räumen ' + (D.conv ? 'den ' + CONV_N[D.conv] : h.tn) + ' aus – Beute ' + money$(loot) + (tres ? ' und ' + tres : '') + (armT ? '. Erbeutet: ' + armT : '') + (h.spreng ? '. Der Sprengstoff hat den Weg freigemacht' : '') + '. Keine Spur von den Tätern.',
    teil: 'Halber Erfolg beim ' + hName(h) + ': Die ' + N + ' entkommen mit ' + money$(loot) + (armT ? ' und ' + armT : '') + (arr.length ? ', ' + nm(arr) + ' wird gefasst' : hurt.length ? ', ' + nm(hurt) + ' ist angeschossen' : '') + '.',
    fest: (h.copWait ? 'Falle zugeschnappt: Die Polizei hat beim ' + hName(h) + ' gewartet. ' : 'Gescheitert: Der ' + hName(h) + ' der ' + N + ' endet in Handschellen. ') + (arr.length ? nm(arr) + ' festgenommen.' : 'Die Crew entkommt knapp – ohne Beute.'),
    blut: 'Blutbad beim ' + hName(h) + ': Schusswechsel zwischen der Crew der ' + N + ' und der Polizei' + (dead.length ? ' – ' + nm(dead) + ' tot' : '') + (h.civ ? ', ' + h.civ + ' Wachleute schwer verletzt' : '') + (arr.length ? ', ' + nm(arr) + ' festgenommen' : '') + (loot ? '. Beute: ' + money$(loot) : '. Keine Beute') + '.' }[out];
  const title = out === 'voll' ? 'Großer Coup' : out === 'blut' ? 'Blutbad' : 'Coup gescheitert';
  st.push({ m: Math.min(1439, m), t: txt, k: 'ende' }); h.outT = txt; h.dead = dead.map(c => c.id); h.arr = arr.map(c => c.id); h.hurt = hurt.map(c => c.id); h.loot = loot; h.tEnd = Math.min(1439, m);
  hLog(S, h, 'Coup-Tag: ' + HOUT[out] + '. ' + txt);
  log(S, { text: 'Coup läuft: Die ' + N + ' schlagen ' + (D.conv ? 'beim ' + CONV_N[D.conv] : 'bei ' + h.tn) + ' zu.', type: 'coup', color: '#e879f9', gangs: [g.id], cell: [h.x, h.y], prio: 2, time: hm(st[0].m), fixT: 1, live: 1, hs: h.id, hsLive: 1 });
  log(S, { text: txt, type: 'coup', color: '#e879f9', gangs: [g.id].concat(h.vic != null ? [h.vic] : []), cell: [h.x, h.y], cid: crew[0] ? crew[0].id : null, prio: 2, time: hm(h.tEnd), fixT: 1, live: 1, big: (D.big && out === 'voll') || out === 'blut', title, story: out === 'voll' ? 'Wochenlange Planung, eine Nacht, kein Schuss. Die Ermittler stehen vor einem leeren Tresor – und die Stadt fragt sich, wer als Nächstes dran ist.' : out === 'blut' ? 'Patronenhülsen auf dem Asphalt, Absperrband bis zur nächsten Kreuzung. Die Polizei kündigt eine Fahndung an, wie sie die Stadt noch nicht gesehen hat.' : undefined, hs: h.id, hsEnd: 1 });
  if (cvx) { cvx.res = out === 'voll' || out === 'teil' ? 'coup' : 'gestoppt'; cvx.endI = out === 'fest' ? cvx.P.length - 1 : cvx.hitI; cvx.t1 = hopTime(cvx, cvx.endI); cvEv(cvx, cvx.hitI, 'coup', HOUT[out] + ': ' + txt); if (cvx.endI > cvx.hitI) cvEv(cvx, cvx.endI, 'ankunft', 'Der ' + cvx.name + ' erreicht unbeschadet ' + cvx.dn + '.'); }
  h.afterD = S.day;
}
function mkKron(S, h, g, c, t) { h.kron = c.id; S.stats.hs.kron++; c.gang = -1; c.until = S.day + 2; c.rep = Math.max(0, c.rep - 40); bio(S, c, t); const bs = S.ch[g.leader.cid]; if (bs) { const nk = openCase(S, bs, 'raub', null, { ev: 45, why: 'Kronzeuge „' + c.nick + '“ (' + hName(h) + ')' }); if (nk) nk.crown = 1; } g.heat = clamp(g.heat + 10, 0, 100); T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99);
  log(S, Object.assign({ text: '„' + c.nick + '“ packt nach dem ' + hName(h) + ' als Kronzeuge gegen die ' + gname(g.id) + ' aus.', type: 'coup', color: '#e879f9', gangs: [g.id], cid: c.id, prio: 1, hs: h.id }, h.endD === S.day ? { time: hm(Math.min(1439, (h.tEnd != null ? h.tEnd : 1380) + 25)), fixT: 1 } : {})); } /* v1.3: Kronzeuge erst nach dem Coup */
function specConvoy(S, h, kind) {
  const C = cvInit(S); const HB = hubs(S); const D = HT[h.k]; const g = S.gangs[h.g];
  const from = kind === 'gold' ? (HB.find(x => x.k === 'bahn') || HB[0]) : kind === 'kunst' ? (HB.find(x => x.k === 'bab') || HB[0]) : { x: h.tx, y: h.ty, n: h.tn, s: h.tn };
  let to = kind === 'kunst' ? cell(S, h.tx, h.ty) : kind === 'waffen' ? (S.cells.find(c => c.poi && /polizei|praesid|kaserne/.test(c.poi.k)) || S.cells.find(c => c.poi && c.poi.k === 'bankturm')) : (S.cells.find(c => c.poi && c.poi.k === 'bankturm') || S.cells.find(c => c.poi && c.poi.k === 'privatbank'));
  if (!to || (to.x === from.x && to.y === from.y)) to = S.cells.find(c => c.poi && c.poi.k === 'privatbank') || to;
  const P = path(S, { id: -9 }, from, to, 0); if (!P || P.length < 4) return null;
  const val = Math.round(incA(g) * (D.L[0] + D.L[1]) / 2 * 1.6 / 1000) * 1000;
  const cv = { id: C.id++, spec: kind, g: -1, hg: h.g, hsId: h.id, day: S.day, goods: kind === 'gold' ? 'Goldbarren' : kind === 'geld' ? 'Bargeld' : kind === 'waffen' ? 'Kriegswaffen' : 'Gemälde & Skulpturen', hub: from.n || poiName(cell(S, from.x, from.y)), hs: from.s || h.tn, dn: poiName(to), dx: to.x, dy: to.y, hx: from.x, hy: from.y, V: val, P, rt: 'sicher', esc: [], drv: null, ev: [], name: CONV_N[kind], risk: 0 };
  cv.t0 = ri(S, 1080, 1170); cv.spm = 12; if (cv.t0 + P.length * cv.spm > 1425) cv.spm = (1425 - cv.t0) / P.length; cv.hitI = Math.max(2, Math.floor(P.length * rr(S, 0.45, 0.7))); cv.endI = P.length - 1; cv.t1 = hopTime(cv, cv.endI);
  h.x = P[cv.hitI][0]; h.y = P[cv.hitI][1]; h.cv = cv.id; S.stats.cv.spec++;
  cvEv(cv, 0, 'start', 'Abfahrt: ' + cv.name + ' (' + cv.goods + ', ' + money$(val) + ') von ' + cv.hub + ' – unter Polizeischutz.');
  log(S, { text: 'Großer Konvoi: Der ' + cv.name + ' rollt unter Polizeischutz von ' + cv.hub + ' zum ' + cv.dn + '.', type: 'route', color: '#f59e0b', gangs: [], cell: [from.x, from.y], time: hm(cv.t0 + 2), fixT: 1, live: 1, prio: 1, cv: cv.id });
  C.act.push(cv); return cv;
}
function launderCap(S, g) { const nT = (g.biz || []).filter(b => BIZ[b.k] && (BIZ[b.k].tarn || ['geldwaesche', 'kunst', 'krypto', 'spielhalle', 'wettbuero', 'buchmacher'].includes(b.k))).length; return Math.round(incA(g) * (0.45 + 0.25 * Math.min(4, nT))); }
function launderFee(g) { return (g.biz || []).some(b => b.k === 'geldwaesche') ? 0.1 : 0.15; }
function hAfter(S, h, g) {
  if (!h.verratChk && S.day - h.afterD >= 1) { h.verratChk = 1; const L = h.crew.map(x => x.cid >= 0 ? S.ch[x.cid] : null).filter(c => c && c.st === 'frei' && c.gang === g.id && c.role === 'mitglied' && c.tr.gier > 72 && c.tr.loyal < 45);
    if ((g.dirty || 0) > 0 && L.length && (h.forceVerrat || rnd(S) < 0.3)) { const c = pick(S, L); const amt = Math.min(g.dirty, Math.round((h.loot || 0) * rr(S, 0.08, 0.18))); g.dirty -= amt; c.gang = -1; g.members = Math.max(1, g.members - 1); c.fled = h.id; cm(S, c, amt, 'Beute aus dem ' + hName(h)); bio(S, c, 'Haut mit ' + money$(amt) + ' aus der Beute des ' + hName(h) + ' ab. Die ' + gname(g.id) + ' wollen ihn tot sehen.'); S.stats.hs.verrat++; h.verrat = c.id; h.verratAmt = amt; T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99); g.respect = clamp(g.respect - 2, 0, 100);
      hLog(S, h, 'Verrat: „' + c.nick + '“ haut mit ' + money$(amt) + ' ab.'); log(S, { text: 'Verrat nach dem ' + hName(h) + ': „' + c.nick + '“ verschwindet mit ' + money$(amt) + ' aus der Beute. Die ' + gname(g.id) + ' setzen ein Kopfgeld aus.', type: 'verrat', color: '#ff8a3d', gangs: [g.id], cid: c.id, prio: 2, live: 1, hs: h.id }); } }
  if ((g.dirty || 0) <= 0 && S.day - h.afterD >= 6) { hLog(S, h, 'Abgeschlossen: ' + (h.loot ? 'Die Beute ist gewaschen.' : 'Kein Geld, nur Ärger.')); hArchive(S, h); }
  else if (S.day - h.afterD > 120) hArchive(S, h);
}
function gangOpsDaily(S) {
  alive(S).forEach(g => {
    if ((g.dirty || 0) > 0) { const w = Math.min(g.dirty, launderCap(S, g)); const net = Math.round(w * (1 - launderFee(g))); g.dirty -= w; g.money += net; led(S, g, 'Coup-Beute gewaschen', net, true); S.stats.hs.laund += net; g.hsInc = (g.hsInc || 0) + net; if (g.dirty < 50) g.dirty = 0; }
    if (g.hunt && S.day <= g.hunt) { g.heat = clamp(g.heat + 0.8, 0, 100);
      if (rnd(S) < 0.07) { const sz = Math.round((g.dirty || 0) * rr(S, 0.3, 0.5)); raid(S, g, 'Fahndung nach dem ' + (g.huntN || 'Coup')); S.stats.hs.raids++; if (sz > 0) { g.dirty -= sz; S.stats.hs.seized += sz; log(S, { text: 'Bei der Fahndung nach dem ' + (g.huntN || 'Coup') + ' stellt die Polizei ' + money$(sz) + ' Schwarzgeld der ' + gname(g.id) + ' sicher.', type: 'polizei', color: '#3b82f6', gangs: [g.id], prio: 1 }); } } }
    else if (g.hunt) g.hunt = 0;
  });
}
function activeWarsOf(S, g) { return (S.wars || []).filter(w => !w.result && (w.A.includes(g.id) || w.B.includes(g.id))).length; }
function heistDaily(S) {
  const H0 = hsInit(S);
  H0.list.slice().forEach(h => hDaily(S, h));
  if (S.day >= H0.next && H0.list.filter(h => h.ph < 5).length < 2) {
    const cand = alive(S).filter(g => g.members >= 14 && !H0.list.some(h => h.g === g.id) && (g.hsCd || 0) <= S.day && g.money > 15000 && gLvl(g) >= 1);
    let ok = false;
    if (cand.length) { const w = g => Math.max(1, T(g).ehrgeiz + T(g).gier * 0.6 - T(g).paranoia * 0.3 + (gLvl(g) >= 3 ? 20 : 0) - activeWarsOf(S, g) * 25); const tot = cand.reduce((s, g) => s + w(g), 0); let r = rnd(S) * tot, sel = cand[0]; for (const g of cand) { r -= w(g); if (r <= 0) { sel = g; break; } }
      const k = pickTarget(S, sel); if (k && startHeist(S, sel, k)) ok = true; }
    H0.next = S.day + (ok ? Math.round(ri(S, OPS.HK.GAP[0], OPS.HK.GAP[1]) / (I.patF && I.patF() ? I.patF().mod(S, 'heistN') : 1)) : 3); /* v1.5: Ära der Meisterdiebe */
  }
}
OPS.luxBuy = function (S, c, it) { if (!c || !it || c.hsD == null || S.day - c.hsD > 21 || it.price < 5000) return; const g = S.gangs[c.gang]; if (!g) return;
  g.heat = clamp((g.heat || 0) + (it.price >= 50000 ? 7 : 3), 0, 100); S.stats.hs.lux++;
  if (it.price >= 50000 && rnd(S) < 0.35) { const k = openCase(S, c, 'raub', null, { ev: 28, why: 'Auffälliger Luxuskauf (' + it.name + ') kurz nach dem Coup' }); if (k) { bio(S, c, 'Der Kauf von ' + it.name + ' so kurz nach dem Coup macht die Polizei misstrauisch.'); log(S, { text: '„' + c.nick + '“ (' + gname(g.id) + ') kauft sich ' + it.name + ' – kurz nach dem Coup. Die Ermittler werden hellhörig.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cid: c.id, prio: 1 }); } } };

/* ========== C) GOTT-WERKZEUGE ========== */
const NEWTOOLS = [
  { id: 'konvoiverrat', cat: 'Intrige', name: 'Konvoi verraten', icon: 'truck', cost: 45, cd: 3, risk: 1, lvl: 1, fields: ['convoy', 'gang2'], desc: 'Steckt einer rivalisierenden Gang Route und Abfahrtszeit eines geplanten Konvois (morgen). Ein Hinterhalt wird sehr wahrscheinlich.' },
  { id: 'konvoitipp', cat: 'Polizei', name: 'Konvoi-Tipp an die Polizei', icon: 'siren', cost: 30, cd: 2, risk: 1, lvl: 1, fields: ['convoy'], desc: 'Anonymer Hinweis auf einen geplanten Konvoi (morgen): Kontrolle fast sicher – außer der Beamte ist gekauft.' },
  { id: 'routesperre', cat: 'Polizei', name: 'Route sperren', icon: 'construction', cost: 40, cd: 4, risk: 0, lvl: 1, fields: ['gang'], desc: '3 Tage Straßensperren: Die Konvois der Gang müssen Umwege fahren und werden öfter kontrolliert.' },
  { id: 'coupverrat', cat: 'Polizei', name: 'Coup an die Polizei verraten', icon: 'shield-alert', cost: 50, cd: 6, risk: 1, lvl: 2, fields: ['heist'], desc: 'Die Polizei erfährt vom Plan und legt sich am Coup-Tag auf die Lauer.' },
  { id: 'insider', cat: 'Beobachten', name: 'Insider einschleusen', icon: 'user-plus', cost: 60, cd: 8, risk: 2, lvl: 2, fields: ['heist'], desc: 'Dein Mann im Ziel: füllt eine offene Insider-Lücke und liefert Grundrisse (Erfolgschance leicht höher).' },
  { id: 'coupleak', cat: 'Intrige', name: 'Plan an Rivalen leaken', icon: 'megaphone', cost: 70, cd: 10, risk: 2, lvl: 2, fields: ['heist', 'gang2'], desc: 'Eine rivalisierende Gang erfährt Ziel und Zeitplan – und schlägt womöglich zuerst zu.' },
  { id: 'alarm', cat: 'Intrige', name: 'Alarmanlage ausfallen lassen', icon: 'zap', cost: 55, cd: 8, risk: 1, lvl: 2, fields: ['heist'], desc: 'Am Coup-Tag ist die Alarmanlage tot: Erfolgschance leicht höher.' }
];
NEWTOOLS.forEach(t => { if (!TOOLS.some(x => x.id === t.id)) TOOLS.push(t); });
function cvPlanned(S, id) { return S.cv ? S.cv.plan.find(c => c.id === +id) : null; }
function hsLive(S, id) { return S.hs ? S.hs.list.find(h => h.id === +id && h.ph < 5) : null; }
OPS.tools = {
  konvoiverrat(S, a, pe) { const cv = cvPlanned(S, a.convoy); if (!cv) return { ok: false, msg: 'Wähle einen geplanten Konvoi.' }; const R = S.gangs[a.gang2]; if (!R || !R.alive || R.id === cv.g) return { ok: false, msg: 'Wähle eine andere Gang, die zuschlagen soll.' }; if (cv.betray != null) return { ok: false, msg: 'Dieser Konvoi ist schon verraten.' };
    cv.betray = R.id; S.stats.cv.betray++; cv.risk = Math.round(routeRisk(S, S.gangs[cv.g], cv.P, cv) * 100); pe('Die ' + gname(R.id) + ' erfahren Route und Abfahrt des Konvois der ' + gname(cv.g) + ' (' + cv.goods + ').', [R.id, cv.g], { chaos: 2, secret: 1 }); return { ok: true, msg: 'Die ' + gname(R.id) + ' kennen jetzt die Route (' + cv.hs + ' → ' + cv.dn + ').' }; },
  konvoitipp(S, a, pe) { const cv = cvPlanned(S, a.convoy); if (!cv) return { ok: false, msg: 'Wähle einen geplanten Konvoi.' }; if (cv.tip) return { ok: false, msg: 'Die Polizei weiß schon Bescheid.' }; cv.tip = 1; S.stats.cv.tip++; cv.risk = Math.round(routeRisk(S, S.gangs[cv.g], cv.P, cv) * 100); pe('Anonymer Hinweis an die Polizei: Konvoi der ' + gname(cv.g) + ' mit ' + cv.goods + '.', [cv.g], { chaos: 1 }); return { ok: true, msg: 'Die Polizei wartet morgen auf den Konvoi der ' + gname(cv.g) + '.' }; },
  routesperre(S, a, pe) { const g = S.gangs[a.gang]; if (!g || !g.alive) return { ok: false, msg: 'Wähle eine Gang.' }; const C = cvInit(S); C.blk[g.id] = S.day + 3; S.stats.cv.blk++;
    C.plan.filter(cv => cv.g === g.id).forEach(cv => { const nc = planConvoy(S, g); C.id--; if (nc) Object.assign(cv, { P: nc.P, rt: nc.rt, blk: 1 }); else cv.blk = 1; cv.risk = Math.round(routeRisk(S, g, cv.P, cv) * 100); });
    pe('Straßensperren auf den Routen der ' + gname(g.id) + ' für 3 Tage.', [g.id], { chaos: 1 }); return { ok: true, msg: 'Die Konvois der ' + gname(g.id) + ' müssen 3 Tage lang Umwege fahren.' }; },
  coupverrat(S, a, pe) { const h = hsLive(S, a.heist); if (!h) return { ok: false, msg: 'Wähle einen laufenden Coup.' }; if (h.copWait) return { ok: false, msg: 'Die Polizei weiß schon Bescheid.' }; h.copWait = 1; h.byP = 1; hLog(S, h, 'Geheim: Ein anonymer Hinweis erreicht die Polizei – sie wartet am Coup-Tag.'); pe('Die Polizei erfährt vom ' + hName(h) + ' der ' + gname(h.g) + '.', [h.g], { chaos: 2 }); return { ok: true, msg: 'Die Polizei legt sich beim ' + hName(h) + ' auf die Lauer.' }; },
  insider(S, a, pe) { const h = hsLive(S, a.heist); if (!h) return { ok: false, msg: 'Wähle einen laufenden Coup.' }; if (h.pIns) return { ok: false, msg: 'Du hast dort schon einen Insider.' }; h.pIns = 1; const sl = h.crew.find(x => x.r === 'insider' && x.st !== 'ok');
    if (sl) { if (sl.cid != null && sl.cid >= 0) { const c = S.ch[sl.cid]; if (c && c.hs && c.hs.id === h.id) delete c.hs; } sl.cid = -2; sl.st = 'ok'; sl.why = ''; sl.neu = 0; sl.re = null; }
    hLog(S, h, 'Ein eingeschleuster Insider ' + (sl ? 'übernimmt die offene Insider-Rolle.' : 'liefert Grundrisse und Dienstpläne.'));
    h.chance = hChance(S, h); pe('Ein Insider arbeitet jetzt für den ' + hName(h) + '.', [h.g], { chaos: 1, secret: 1 }); return { ok: true, msg: 'Insider eingeschleust – Erfolgschance jetzt: ' + I.chW(h.chance) + '.' }; },
  coupleak(S, a, pe) { const h = hsLive(S, a.heist); if (!h) return { ok: false, msg: 'Wähle einen laufenden Coup.' }; const R = S.gangs[a.gang2]; if (!R || !R.alive || R.id === h.g) return { ok: false, msg: 'Wähle eine rivalisierende Gang.' }; if (h.ph < 2) return { ok: false, msg: 'Der Plan ist noch zu vage, um ihn zu leaken.' };
    h.leak = R.id; hLog(S, h, 'Geheim: Die ' + gname(R.id) + ' erfahren vom Plan.'); pe('Die ' + gname(R.id) + ' erfahren Ziel und Zeitplan des ' + hName(h) + '.', [R.id, h.g], { chaos: 3, secret: 1 }); return { ok: true, msg: 'Die ' + gname(R.id) + ' kennen den Plan. Mal sehen, ob sie zuerst zuschlagen.' }; },
  alarm(S, a, pe) { const h = hsLive(S, a.heist); if (!h) return { ok: false, msg: 'Wähle einen laufenden Coup.' }; if (h.alarm) return { ok: false, msg: 'Die Alarmanlage ist schon manipuliert.' }; h.alarm = 1; h.chance = hChance(S, h); hLog(S, h, 'Die Alarmanlage am Ziel wird am Coup-Tag ausfallen.'); pe('Die Alarmanlage bei ' + h.tn + ' wird am Coup-Tag ausfallen.', [h.g], { chaos: 1, secret: 1 }); return { ok: true, msg: 'Alarmanlage sabotiert – Erfolgschance jetzt: ' + I.chW(h.chance) + '.' }; }
};

/* ========== D) Tageslauf, Migration, Abfragen ========== */
OPS.daily = function (S) { cvInit(S); hsInit(S); gangOpsDaily(S); routesDaily(S); heistDaily(S); };
OPS.init = function (S) { cvInit(S); hsInit(S); alive(S).forEach(g => { if (g.incA == null) g.incA = g.income || 3000; if (g.dirty == null) g.dirty = 0; }); if (!S.cv.plan.length) cvPlanDaily(S); };
OPS.migrate = function (S) { OPS.restore(S); OPS.init(S); S.v = 10; };
OPS.restore = function (S) { Object.keys(S.hsTres || {}).forEach(k => { TREAS[k] = S.hsTres[k]; }); };
OPS.hFind = hFind; OPS.hChance = hChance; OPS.hRisk = hRisk; OPS.hName = hName; OPS.hubs = hubs; OPS.path = path; OPS.hopTime = hopTime; OPS.incA = incA; OPS.launderCap = launderCap; OPS.startHeist = startHeist; OPS.planConvoy = planConvoy; OPS.resolveConvoy = resolveConvoy;
OPS.hAbort = hAbort; OPS.hExecute = hExecute; OPS.pickTarget = pickTarget; OPS.cvInit = cvInit; OPS.hsInit = hsInit; OPS.setCrew = setCrew; OPS.hDaily = hDaily; OPS.hTarget = hTarget; OPS.roleFit = roleFit; OPS.routeRisk = routeRisk; OPS.cvPlanDaily = cvPlanDaily; OPS.routesDaily = routesDaily; OPS.heistDaily = heistDaily; OPS.gangOpsDaily = gangOpsDaily;
OPS.WTIER = WTIER; OPS.WAREN = WAREN; OPS.WPOOL = WPOOL; OPS.wTier = wTier; OPS.HT = HT; OPS.HROLE = HROLE; OPS.HROLE_I = HROLE_I; OPS.HPH = HPH; OPS.HOUT = HOUT; OPS.RDEST = RDEST; OPS.RFAC = RFAC; OPS.CONV_N = CONV_N; OPS.NEWTOOLS = NEWTOOLS; OPS.HPREP = HPREP;
OPS.hEta = (S, h) => (h.ph >= 5 ? 0 : h.day != null ? Math.max(0, h.day - S.day) : null);
OPS.hRiskTotal = (S, h) => { const d = h.day != null ? Math.max(1, h.day - S.day) : 12; return h.copWait ? 1 : 1 - Math.pow(1 - hRisk(S, h), d); };
OPS.hsById = (S, id) => (S.hs ? S.hs.list.concat(S.hs.arch).find(h => h.id === +id) : null);
OPS.heists = S => (S.hs ? S.hs.list : []); OPS.heistArch = S => (S.hs ? S.hs.arch : []);
OPS.cvById = (S, id) => (S.cv ? S.cv.act.concat(S.cv.plan).find(c => c.id === +id) : null);
return OPS;
}
const M = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.NS_OPS = M;
})(typeof window !== 'undefined' ? window : globalThis);
