/* NEON/SYNDIKAT Update 3 Phase 2+3: Spieltiefe + Entwicklungsbaum + Schwarzmarkt-Indizes.
   Reine Logik ohne DOM; wird von sim.js mit internen Helfern installiert (install(I)). Fehlende Datei → Systeme aus. */
(function (root) {
'use strict';
function install(I) {
const { rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, activeWars, warBetween, addTen, tk, bio, repAdd, injure, killChar, endWar, startWar, fullName, quarterOf, cell, neigh, capturable } = I;
const X = {};
const COL = '#e9b44c';
const PX = () => (I.pxF ? I.pxF() : null);
const PAT = () => (I.patF ? I.patF() : null);
const chW = q => (I.chW ? I.chW(q) : (q < 0.2 ? 'gering' : q < 0.45 ? 'mittel' : q < 0.7 ? 'hoch' : 'sehr hoch'));
const stW = p => (I.stW ? I.stW(p) : String(Math.round(p)));

function ensure(S) {
  if (!S.macht) S.macht = {};
  const M = S.macht;
  if (!M.spur) M.spur = { w: 0, neid: 0, q: [], last: 0 };
  if (M.krise === undefined) M.krise = null;
  if (!M.plaene) M.plaene = { id: 0, L: [] };
  if (!M.rat) M.rat = { next: Math.max(30, (S.day || 0) + 30 - ((S.day || 0) % 30 || 30)), cur: null, hist: [], verbot: null };
  if (!M.kodex) M.kodex = { ast: null, L: [], last: -999 };
  if (!M.ringe) M.ringe = {};
  if (!M.auf) M.auf = { koal: null, h: [] };
  if (!M.baum) M.baum = { fertig: [], aktiv: null, mul: {} };
  if (!M.markt) M.markt = { idx: {}, hist: {}, pos: {}, cd: 0, shock: {} };
  if (!S.stats.auf) S.stats.auf = { zerfall: 0, split: 0, neu: 0, koal: 0, krise: 0, plan: 0, ratOk: 0, ratNo: 0, ratSkip: 0 };
  if (!S.stats.baum) S.stats.baum = { start: 0, fertig: 0, abort: 0 };
  if (!S.stats.markt) S.stats.markt = { buy: 0, sell: 0, vol: 0 };
  return M;
}
X.ensure = ensure;

function m2log(S, e) { e.m2 = e.m2 || 'spur'; e.color = e.color || COL; return log(S, e); }
function spurQ(S, t, v) { const M = ensure(S); if (!v) return; M.spur.q.push({ d: S.day, t, v }); if (M.spur.q.length > 8) M.spur.q.shift(); }
function spurAdd(S, v, why) {
  const p = S.player; if (!p || !v) return; const o = p.spur || 0;
  p.spur = clamp(o + v, 0, 100);
  if (why) spurQ(S, why, v);
  const M = ensure(S);
  if (p.spur >= 50 && o < 50 && memOk(S, 'spur50', 20)) { memSet(S, 'spur50'); m2log(S, { text: 'Spur des Paten: Die Gerüchte verdichten sich. Vorsicht – ab achtzig wird es ungemütlich.', type: 'spieler', prio: 1, m2: 'spur' }); }
  if (p.spur >= 80 && o < 80 && memOk(S, 'spur80', 20)) { memSet(S, 'spur80'); m2log(S, { text: 'Spur des Paten: Die Stadt kennt deinen Namen. Eine Krise ist greifbar nah.', type: 'spieler', prio: 1, m2: 'spur' }); }
  if (p.spur >= 100 && !M.krise && (!(M.spur.cdKrise > S.day))) tryKrise(S);
}
X.spurAdd = spurAdd;

function neidRate(S) {
  const p = S.player; const Px = PX(); if (!Px || !Px.pateVermoegen) return 0;
  let V; try { V = Px.pateVermoegen(S); } catch (e) { return 0; }
  const top = alive(S).slice().sort((a, b) => b.money - a.money)[0];
  const tMoney = top ? top.money : 0;
  let n = 0;
  if (V.gesamt > tMoney * 1.8 && V.gesamt > 800000) n += 0.35;
  if (V.gesamt > tMoney * 3 && V.gesamt > 2000000) n += 0.45;
  const B = S.pate && S.pate.besitz; if (B) { const lux = [].concat(B.items || [], B.cars || [], B.est || []).length; if (lux >= 4) n += 0.2; if (lux >= 8) n += 0.25; }
  if ((p.hort || 0) > 15) n += 0.3;
  return Math.round(n * 10) / 10;
}

function spurDaily(S) {
  const M = ensure(S); const p = S.player; if (!p) return;
  const n = neidRate(S); M.spur.neid = n;
  if (n > 0) { p.spur = clamp((p.spur || 0) + n, 0, 100); if (S.day % 7 === 0) spurQ(S, 'Neid der Straße', Math.round(n * 7 * 10) / 10); }
  /* Krise prüfen BEVOR der tägliche Abbau die 100er-Marke knackt */
  if ((p.spur >= 100 || M.spur._fire) && !M.krise && !(M.spur.cdKrise > S.day)) { M.spur._fire = 0; tryKrise(S); }
  let drop = (p.spur || 0) > 60 ? 1.4 : 1;
  if (M.kodex.ast === 'Ehre' && M.kodex.L.includes('ehre3')) drop += 0.3;
  if (M.ringe.schatten) drop += 0.2;
  if (p.low && p.low > S.day) drop += 0.8;
  if (p.spur > 0 && !M.krise) p.spur = Math.max(0, Math.round((p.spur - drop) * 10) / 10);
  M.spur.last = p.spur || 0;
}

X.spurInfo = S => {
  const M = ensure(S); const v = S.player.spur || 0;
  const trend = Math.round(((v - (M.spur.last || v)) + (M.spur.neid || 0) * 7) * 10) / 10;
  return {
    v: Math.round(v),
    lvl: v >= 90 ? 3 : v >= 65 ? 2 : v >= 35 ? 1 : 0,
    warn: v >= 80 ? 2 : v >= 50 ? 1 : 0,
    txt: v >= 90 ? 'Die Stadt kennt deinen Namen' : v >= 65 ? 'Man redet über dich' : v >= 35 ? 'Erste Gerüchte' : v >= 10 ? 'Kaum Spuren' : 'Saubere Weste',
    neid: M.spur.neid || 0,
    trend,
    quellen: (M.spur.q || []).slice(),
    krise: !!M.krise,
    cdKrise: Math.max(0, (M.spur.cdKrise || 0) - S.day)
  };
};

/* ---------- Krisen ---------- */
const KRISE = {
  ermittlung: {
    n: 'Sonderkommission',
    title: 'Sonderkommission',
    txt: 'Eine Sonderkommission der Staatsanwaltschaft hat deine Spur aufgenommen. Akten, Zeugen, Fotos – sie kommen näher.',
    img: 'krise_ermittlung',
    hard: 'Die Kommission schlägt zu: zwei Kontakte fliegen auf, Spur bleibt hoch, Treue aller Gangs sinkt spürbar.'
  },
  erpressung: {
    n: 'Erpresserbrief',
    title: 'Erpresserbrief',
    txt: 'Ein Umschlag ohne Absender: Fotos, Zahlen, eine Frist. Wer zahlt, kauft Ruhe. Wer nicht, liest sich morgen in der Presse.',
    img: 'krise_erpressung',
    hard: 'Die Presse druckt alles: Spur bleibt hoch, Ansehen und Treue brechen ein, ein Beamter wendet sich ab.'
  },
  verraeter: {
    n: 'Verräter im Hof',
    title: 'Verräter im Hof',
    txt: 'Jemand aus deinem inneren Kreis hat gesprochen. Die Gangs wissen, welche Fäden du gezogen hast.',
    img: 'krise_verraeter',
    hard: 'Der Verräter läuft frei: ein Staff-Posten ist weg, Spur bleibt, Groll der Gangs steigt.'
  }
};

function tryKrise(S) {
  const M = ensure(S); if (M.krise || S.day < 25) return null;
  const ks = Object.keys(KRISE); const k = pick(S, ks); const D = KRISE[k];
  const who = pickWho(S, k);
  M.krise = { id: (M.kriseId = (M.kriseId || 0) + 1), k, n: D.n, txt: D.txt + (who && who.name ? ' Im Visier: ' + who.name + '.' : ''), d: S.day, due: S.day + 5, who, st: 'offen', wahl: null, res: null, dec: null };
  M.spur.cdKrise = S.day + 40;
  S.stats.auf.krise = (S.stats.auf.krise || 0) + 1;
  m2log(S, { text: D.n + ': ' + M.krise.txt, type: 'spieler', title: D.title, big: true, prio: 2, m2: 'krise', kk: k, hd: 1 });
  pushKriseDec(S);
  return M.krise;
}

function pickWho(S, k) {
  if (k === 'verraeter') {
    const P = S.pate || {}; const staff = Object.keys(P.staff || {}).filter(x => P.staff[x]);
    if (staff.length) return { typ: 'staff', key: pick(S, staff), name: (PX() && PX().STAFF && PX().STAFF[staff[0]] ? PX().STAFF[pick(S, staff)].n : staff[0]) };
    const kons = Object.keys(P.kontakte || {});
    if (kons.length) return { typ: 'kontakt', key: pick(S, kons), name: (PX() && PX().KONTAKTE && PX().KONTAKTE[kons[0]] ? PX().KONTAKTE[pick(S, kons)].n : kons[0]) };
  }
  const g = alive(S).slice().sort((a, b) => ((b.pateGrudge || 0) - (a.pateGrudge || 0)) || ((a.trib && a.trib.loy || 50) - (b.trib && b.trib.loy || 50)))[0];
  if (g) return { typ: 'gang', g: g.id, name: g.name };
  return null;
}

function kriseOpts(S) {
  const M = ensure(S); const K = M.krise; if (!K || K.st !== 'offen') return [];
  const p = S.player; const cash = p.cash || 0;
  const pay = Math.round(clamp((cash + 50000) * 0.18, 25000, 180000) / 1000) * 1000;
  const L = [];
  L.push({ k: 'zahlen', l: 'Schweigegeld zahlen', d: 'Du zahlst ' + money$(pay) + ' aus der Paten-Kasse. Die Akte verschwindet – vorerst.', cost: pay, ok: p.sandbox || cash >= pay, reason: cash < pay && !p.sandbox ? 'Kasse zu knapp' : null });
  const opfer = [];
  const P = S.pate || {};
  Object.keys(P.staff || {}).forEach(k => { if (P.staff[k]) opfer.push({ key: 'staff:' + k, n: (PX() && PX().STAFF && PX().STAFF[k] ? PX().STAFF[k].n : k) }); });
  Object.keys(P.kontakte || {}).forEach(k => opfer.push({ key: 'kontakt:' + k, n: (PX() && PX().KONTAKTE && PX().KONTAKTE[k] ? PX().KONTAKTE[k].n : k) }));
  L.push({ k: 'opfern', l: 'Jemanden opfern', d: 'Ein Staff-Mitglied oder Kontakt nimmt die Schuld auf sich und verschwindet. Der Rest der Spur fällt.', cost: 0, ok: opfer.length > 0, reason: opfer.length ? null : 'Kein Opfer greifbar', opfer });
  const hooks = (X.hookList(S) || []).filter(h => !h.cdLeft);
  L.push({ k: 'gefallen', l: 'Einen Gefallen einlösen', d: 'Ein Schuldner deckt dich – Akten verschwinden, Zeugen schweigen.', cost: 0, ok: hooks.length > 0, reason: hooks.length ? null : 'Kein offener Haken', hooks: hooks.map(h => ({ id: h.id, n: h.gn + ' (' + h.txt + ')' })) });
  L.push({ k: 'untertauchen', l: 'Untertauchen', d: '25 Tage keine Werkzeuge und Pläne, Tribut etwas niedriger. Die Spur verweht.', cost: 0, ok: true, reason: null });
  return L;
}

function pushKriseDec(S) {
  const M = ensure(S); const K = M.krise; if (!K) return;
  const opts = kriseOpts(S);
  const DEC = I.DEC; if (!DEC) return;
  /* Entscheidung über pushDec-ähnlichen Pfad: wir legen sie selbst an */
  if (!I.pushDecRaw) return;
  const d = I.pushDecRaw(S, {
    k: 'pate_krise', t: K.n, icon: 'siren', npc: 'pate',
    txt: K.txt,
    ctx: { krise: K.id, chips: opts.map(o => {
      const C = [];
      if (o.cost) C.push(['−' + (o.cost / 1000) + 'k $', -1]);
      if (o.k === 'opfern') C.push(['Opfer fällt', -1]);
      if (o.k === 'gefallen') C.push(['Gefallen', -1]);
      if (o.k === 'untertauchen') C.push(['25 Tage Ruhe', 0]);
      C.push(['Spur sinkt', 1]);
      return C;
    }) },
    opts: opts.map((o, i) => ({ l: o.l, d: o.d + (o.reason ? ' (' + o.reason + ')' : ''), i, fx: { kosten: o.cost || 0, zahlt: 'pate', kasse: -(o.cost || 0), chips: (o.cost ? [{ k: 'geld', t: '−' + money$(o.cost), col: '#ff2e55' }] : []).concat([{ k: 'info', t: 'Spur sinkt', col: '#3cff8f' }]), risiko: null, fail: null, src: 'krise' } })),
    def: 0, until: K.due
  }, (S2, oi) => {
    const o = opts[oi] || opts[0];
    let arg = null;
    if (o.k === 'opfern' && o.opfer && o.opfer[0]) arg = o.opfer[0].key;
    if (o.k === 'gefallen' && o.hooks && o.hooks[0]) arg = o.hooks[0].id;
    return X.kriseWahl(S2, o.k, arg).msg;
  });
  if (d) K.dec = d.id;
}

X.kriseInfo = S => {
  const M = ensure(S); const K = M.krise; if (!K || K.st !== 'offen') return null;
  const D = KRISE[K.k];
  return { k: K.k, n: K.n, txt: K.txt, img: D ? D.img : 'razzia', due: K.due, left: Math.max(0, K.due - S.day), opts: kriseOpts(S) };
};

/* Neon-Punkt 2: Wahl direkt (UI/Bots) schließt die zugehörige Entscheidung selbst – kein späterer Timeout (nichts/ratSkip) mehr */
function decClose(S, id, msg, oi) { if (id == null) return; const d = (S.decisions || []).find(x => x.id === id); if (d && !d.done) { d.done = Math.max(1, S.day || 0); d.res = msg || ''; if (oi != null) d.ch = oi; } }
function kriseClose(S, wahl, res, drop) {
  const M = ensure(S); const K = M.krise; if (!K) return;
  K.st = 'geloest'; K.wahl = wahl; K.res = res; K.end = S.day; decClose(S, K.dec, res, ['zahlen', 'opfern', 'gefallen', 'untertauchen'].indexOf(wahl));
  const p = S.player; p.spur = clamp((p.spur || 0) - (drop || 55), 0, 70);
  spurQ(S, 'Krise beigelegt', -(drop || 55));
  M.krise = null;
  m2log(S, { text: res, type: 'spieler', prio: 1, m2: 'krise', kk: K.k });
}

X.kriseWahl = (S, k, arg) => {
  const M = ensure(S); const K = M.krise; if (!K || K.st !== 'offen') return { ok: false, msg: 'Keine offene Krise.' };
  const p = S.player; const Px = PX();
  if (k === 'zahlen') {
    const pay = Math.round(clamp(((p.cash || 0) + 50000) * 0.18, 25000, 180000) / 1000) * 1000;
    if (!p.sandbox && (p.cash || 0) < pay) return { ok: false, msg: 'Kasse reicht nicht.' };
    if (Px && Px.cashAdd) Px.cashAdd(S, -pay, 'Schweigegeld (Krise)');
    else p.cash = Math.max(0, (p.cash || 0) - pay);
    kriseClose(S, k, 'Schweigegeld: ' + money$(pay) + ' wechseln den Besitzer. Die Akte wird dünner.', 60);
    return { ok: true, msg: K.res };
  }
  if (k === 'opfern') {
    const P = S.pate || {};
    let key = arg;
    if (!key) {
      const staff = Object.keys(P.staff || {}).filter(x => P.staff[x]);
      key = staff[0] ? 'staff:' + staff[0] : (Object.keys(P.kontakte || {})[0] ? 'kontakt:' + Object.keys(P.kontakte)[0] : null);
    }
    if (!key) return { ok: false, msg: 'Kein Opfer greifbar.' };
    const [typ, id] = key.split(':');
    let name = id;
    if (typ === 'staff' && P.staff[id]) { delete P.staff[id]; name = (Px && Px.STAFF && Px.STAFF[id] ? Px.STAFF[id].n : id); }
    else if (typ === 'kontakt' && P.kontakte[id]) { delete P.kontakte[id]; name = (Px && Px.KONTAKTE && Px.KONTAKTE[id] ? Px.KONTAKTE[id].n : id); }
    else return { ok: false, msg: 'Opfer nicht gefunden.' };
    kriseClose(S, k, name + ' nimmt die Schuld auf sich und verschwindet. Die Spur kühlt ab.', 70);
    return { ok: true, msg: K.res };
  }
  if (k === 'gefallen') {
    const hooks = X.hookList(S).filter(h => !h.cdLeft);
    const id = arg != null ? arg : (hooks[0] && hooks[0].id);
    if (id == null) return { ok: false, msg: 'Kein Gefallen offen.' };
    const r = X.hookUse(S, id, 'krise');
    if (!r.ok) return r;
    kriseClose(S, k, 'Ein Schuldner deckt dich: ' + r.msg + ' Die Spur verblasst.', 65);
    return { ok: true, msg: K.res };
  }
  if (k === 'untertauchen') {
    p.low = S.day + 25; p.cd = p.cd || {};
    /* alle Werkzeug-CDs auf 25 */
    Object.keys(p.cd).forEach(id => { p.cd[id] = Math.max(p.cd[id] || 0, S.day + 25); });
    alive(S).forEach(g => { if (g.trib && !g.trib.abtruen && g.trib.stufe === 'pressen') { /* kein Extra */ } });
    kriseClose(S, k, 'Du tauchst unter: 25 Tage keine Werkzeuge und Pläne. Die Spur verweht langsam.', 50);
    return { ok: true, msg: K.res };
  }
  if (k === 'nichts') {
    const D = KRISE[K.k];
    const p0 = S.player; p0.spur = clamp((p0.spur || 0) - 15, 55, 100);
    if (K.k === 'ermittlung') {
      const P = S.pate || {}; Object.keys(P.kontakte || {}).slice(0, 2).forEach(k2 => delete P.kontakte[k2]);
      alive(S).forEach(g => { if (g.trib) { g.trib.loy = clamp((g.trib.loy || 50) - 8, 0, 100); } });
    } else if (K.k === 'erpressung') {
      alive(S).forEach(g => { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) - 10, 0, 100); g.respect = clamp((g.respect || 50) - 2, 0, 100); });
      const P = S.pate || {}; const kk = Object.keys(P.kontakte || {})[0]; if (kk) delete P.kontakte[kk];
    } else {
      const P = S.pate || {}; const sk = Object.keys(P.staff || {}).filter(x => P.staff[x])[0]; if (sk) delete P.staff[sk];
      alive(S).forEach(g => { g.pateGrudge = clamp((g.pateGrudge || 0) + 8, 0, 100); });
    }
    K.st = 'geloest'; K.wahl = 'nichts'; K.res = D.hard; K.end = S.day; decClose(S, K.dec, D.hard); M.krise = null;
    m2log(S, { text: D.hard, type: 'spieler', prio: 2, m2: 'krise', kk: K.k });
    return { ok: true, msg: D.hard };
  }
  return { ok: false, msg: 'Unbekannte Wahl.' };
};

function kriseDaily(S) {
  const M = ensure(S); const K = M.krise; if (!K || K.st !== 'offen') return;
  if (S.day >= K.due) X.kriseWahl(S, 'nichts');
}

/* ---------- Pläne ---------- */
const PLAN_TOOLS = {
  mord: 1, bandenkrieg: 1, anschlag: 1, putsch: 1, flagge: 1
};
X.isPlan = (id, opt) => !!PLAN_TOOLS[id];

X.planAgents = (S, toolId, args) => {
  ensure(S); const L = []; const seen = {};
  const fav = PAT() && PAT().favOpen ? PAT().favOpen(S) : [];
  fav.forEach(f => {
    const g = S.gangs[f.g]; if (!g || !g.alive) return; seen[g.id] = 1;
    const boss = g.leader && S.ch[g.leader.cid]; const skill = clamp(40 + (boss && boss.tr ? (boss.tr.ehrgeiz || 50) * 0.2 + (boss.tr.grausam || 50) * 0.15 : 10) + f.n * 8, 20, 95);
    const tarn = clamp(0.35 + (f.n >= 3 ? 0.2 : 0) + ((g.trib && g.trib.loy) || 50) / 250, 0.2, 0.9);
    L.push({ key: 'g:' + g.id, typ: 'gang', g: g.id, n: g.name, skill: Math.round(skill), tarn: Math.round(tarn * 100) / 100, hook: f.n >= 3 || !!f.hook, cdLeft: Math.max(0, (f.cd || 0) - S.day), txt: f.n + ' Gefallen' + (f.n >= 3 ? ' (stark)' : '') });
  });
  /* Treue Gangs ohne Gefallen: schwächere Agenten (kosten keinen Haken) */
  alive(S).forEach(g => {
    if (seen[g.id] || !g.trib || g.trib.abtruen || (g.trib.loy || 0) < 55) return;
    const boss = g.leader && S.ch[g.leader.cid];
    const skill = clamp(30 + ((g.trib.loy || 50) - 50) * 0.4 + (boss && boss.tr ? (boss.tr.ehrgeiz || 40) * 0.15 : 0), 20, 70);
    L.push({ key: 'g:' + g.id, typ: 'gang', g: g.id, n: g.name, skill: Math.round(skill), tarn: 0.4, hook: false, cdLeft: 0, txt: 'treu (ohne Gefallen)' });
  });
  const P = S.pate || {};
  Object.keys(P.staff || {}).forEach(k => {
    if (!P.staff[k]) return;
    const skill = k === 'consigliere' ? 78 : k === 'anwalt' ? 70 : 55;
    L.push({ key: 's:' + k, typ: 'staff', n: (PX() && PX().STAFF && PX().STAFF[k] ? PX().STAFF[k].n : k), skill, tarn: k === 'anwalt' ? 0.75 : 0.55, hook: false, cdLeft: 0, txt: 'Hofstaat' });
  });
  return L;
};

X.planPreview = (S, toolId, args, keys) => {
  const Ag = X.planAgents(S, toolId, args); const sel = (keys || []).map(k => Ag.find(a => a.key === k)).filter(Boolean);
  if (!sel.length) return { days: 0, risk: 1, riskTxt: 'Kein Agent', cost: 0, reason: 'Wähle mindestens einen Agenten.' };
  if (sel.length > 3) return { days: 0, risk: 1, riskTxt: 'Zu viele', cost: 0, reason: 'Höchstens drei Agenten.' };
  const skill = sel.reduce((s, a) => s + a.skill, 0) / sel.length;
  const tarn = Math.min(...sel.map(a => a.tarn));
  const days = Math.round(clamp(14 - skill / 12, 5, 16));
  const risk = clamp(0.55 - tarn * 0.35 - (skill - 50) / 200 + (S.player.spur || 0) / 250, 0.08, 0.75);
  const Px = PX(); const st = Px && Px.toolState ? Px.toolState(S, toolId, args) : { cost: 0 };
  return { days, risk: Math.round(risk * 100) / 100, riskTxt: chW(risk), cost: st.cost || 0, reason: st.reason || null };
};

function planStart(S, toolId, args) {
  const M = ensure(S); const p = S.player;
  if (p.low && p.low > S.day) return { ok: false, msg: 'Du bist untergetaucht – keine Pläne.' };
  if ((M.plaene.L || []).filter(x => x.st === 'laeuft').length >= 3) return { ok: false, msg: 'Höchstens drei Pläne gleichzeitig.' };
  let keys = (args && args.agents) || [];
  if (!keys.length) { /* Bot/Test: besten verfügbaren Agenten wählen; ohne Agenten → sofort (Rückwärtskompatibilität) */
    const Ag = X.planAgents(S, toolId, args).filter(a => !a.cdLeft).sort((a, b) => b.skill - a.skill);
    if (!Ag.length) return null; /* Signal: Caller soll Fallback nutzen */
    keys = [Ag[0].key];
  }
  const prev = X.planPreview(S, toolId, args, keys);
  if (prev.reason && prev.days === 0) return { ok: false, msg: prev.reason };
  const Px = PX(); const st = Px.toolState(S, toolId, args);
  if (st.reason) return { ok: false, msg: st.reason };
  { const o = Px.optOf ? Px.optOf(st.tool, args || {}) : null; const a = args || {}; const okG = v => v != null && S.gangs[v] && S.gangs[v].alive;
    for (const f of (o && o.fields) || []) {
      if (['gang', 'gang2', 'victim', 'framed'].includes(f) && !okG(a[f])) return { ok: false, msg: 'Wähle zuerst ein Ziel für den Plan.' };
      if (f === 'char') { const c = a.cid != null ? S.ch[a.cid] : null; if (!c || c.st === 'tot' || c.gang < 0) return { ok: false, msg: 'Wähle eine Figur für den Plan.' }; } }
    if ((a.gang2 != null && a.gang2 === a.gang) || (a.framed != null && a.framed === a.victim)) return { ok: false, msg: 'Zwei verschiedene Gangs wählen.' }; }
  if (!p.sandbox && st.cost > (p.cash || 0)) return { ok: false, msg: 'Paten-Kasse reicht nicht: ' + money$(st.cost) };
  if (!p.sandbox && Px.cashAdd) Px.cashAdd(S, -st.cost, 'Plan: ' + (st.tool && st.tool.name || toolId));
  /* Agenten-Hooks verbrauchen (nur echte Gefallen) */
  keys.forEach(k => {
    if (k[0] === 'g') {
      const gid = +k.slice(2); const fav = PAT() && PAT().favOf ? PAT().favOf(S, gid) : null;
      if (fav && fav.st === 'offen') X.hookUse(S, fav.id, 'plan');
    }
  });
  const pl = { id: ++M.plaene.id, tool: toolId, opt: args && args.opt, a: Object.assign({}, args), ag: keys.slice(), d0: S.day, prog: 0, sp: prev.days, rd: prev.risk, st: 'laeuft', end: 0, res: null, cost: st.cost };
  delete pl.a.agents;
  M.plaene.L.push(pl);
  if (M.plaene.L.length > 20) M.plaene.L = M.plaene.L.filter(x => x.st === 'laeuft').concat(M.plaene.L.filter(x => x.st !== 'laeuft').slice(-8));
  spurAdd(S, 3, 'Plan gestartet');
  S.stats.auf.plan = (S.stats.auf.plan || 0) + 1;
  p.cd = p.cd || {}; p.cd[toolId] = S.day + Math.max(st.cd || 8, prev.days + 2);
  const ziel = planZiel(S, pl);
  return { ok: true, plan: pl, msg: 'Plan läuft: ' + (st.tool && st.tool.name || toolId) + (ziel ? ' gegen ' + ziel : '') + ' – etwa ' + prev.days + ' Tage, Entdeckungsrisiko ' + prev.riskTxt + '.' };
}
X.planStart = planStart;

function planZiel(S, pl) {
  const a = pl.a || {}; const g = a.gang != null ? S.gangs[a.gang] : (a.victim != null ? S.gangs[a.victim] : null);
  return g ? g.name : null;
}

X.planList = S => {
  const M = ensure(S);
  return (M.plaene.L || []).filter(x => x.st === 'laeuft' || S.day - (x.end || 0) < 60).map(pl => {
    const Ag = (pl.ag || []).map(k => {
      if (k[0] === 'g') { const g = S.gangs[+k.slice(2)]; return g ? g.name : '?'; }
      return (PX() && PX().STAFF && PX().STAFF[k.slice(2)] ? PX().STAFF[k.slice(2)].n : k.slice(2));
    });
    return { id: pl.id, tool: pl.tool, opt: pl.opt, n: (PX() && PX().NT ? ((PX().NT.find(t => t.id === pl.tool) || {}).name) : pl.tool), ziel: planZiel(S, pl), prog: Math.round(pl.prog), eta: pl.st === 'laeuft' ? Math.max(0, Math.ceil((100 - pl.prog) / Math.max(1, 100 / pl.sp))) : 0, risk: pl.rd, riskTxt: chW(pl.rd), agents: Ag, st: pl.st, d0: pl.d0, end: pl.end, res: pl.res };
  });
};

X.planAbort = (S, id) => {
  const M = ensure(S); const pl = M.plaene.L.find(x => x.id === id); if (!pl || pl.st !== 'laeuft') return { ok: false, msg: 'Plan nicht gefunden.' };
  pl.st = 'abgebrochen'; pl.end = S.day; pl.res = 'Abgebrochen.';
  const back = Math.round((pl.cost || 0) * 0.5); if (back && PX() && PX().cashAdd) PX().cashAdd(S, back, 'Plan abgebrochen');
  return { ok: true, msg: 'Plan abgebrochen.' + (back ? ' ' + money$(back) + ' zurück.' : '') };
};

function planDaily(S) {
  const M = ensure(S); const p = S.player;
  (M.plaene.L || []).filter(x => x.st === 'laeuft').forEach(pl => {
    const step = 100 / Math.max(1, pl.sp);
    pl.prog = Math.min(100, pl.prog + step + (rnd(S) - 0.5) * 3);
    spurAdd(S, 0.4, null);
    /* Entdeckung */
    const haz = 1 - Math.pow(1 - clamp(pl.rd * (X.baumBonus(S, 'planRisk') || 1), 0, 0.95), 1 / Math.max(1, pl.sp));
    if (rnd(S) < haz) {
      pl.st = 'aufgeflogen'; pl.end = S.day; pl.res = 'Aufgeflogen.';
      spurAdd(S, 20, 'Plan aufgeflogen');
      const gids = [pl.a.gang, pl.a.gang2, pl.a.victim, pl.a.framed].filter(x => x != null);
      gids.forEach(gi => { const g = S.gangs[gi]; if (g && g.alive) { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) - 6, 0, 100); g.pateGrudge = clamp((g.pateGrudge || 0) + 12, 0, 100); } });
      if (PX() && PX().found) PX().found(S, gids, 1, 'Plan');
      m2log(S, { text: 'Plan aufgeflogen: Dein Vorhaben' + (planZiel(S, pl) ? ' gegen die ' + planZiel(S, pl) : '') + ' ist aufgeflogen. Die Spur steigt, die Betroffenen grollen.', type: 'spieler', prio: 2, m2: 'plan', gangs: gids });
      return;
    }
    if (pl.prog >= 100) {
      /* ausführen */
      pl.st = 'fertig'; pl.end = S.day;
      const args = Object.assign({}, pl.a); if (pl.opt) args.opt = pl.opt;
      let r = { ok: false, msg: 'Lage geändert.' };
      try {
        if (PX() && I.oldTool) {
          const t = (PX().NT || []).find(x => x.id === pl.tool);
          const o = t && PX().optOf ? PX().optOf(t, args) : null;
          if (o && o.old) r = I.oldTool(S, o.old, args) || r;
        }
      } catch (e) { r = { ok: false, msg: 'Lage geändert.' }; }
      pl.res = r.ok ? (r.msg || 'Erledigt.') : (r.msg || 'Gescheitert.');
      S.stats.pateTools = (S.stats.pateTools || 0) + 1;
      if (r.ok && PX() && PX().cashAdd && !S.player.sandbox) { const tip = Math.round(clamp((pl.cost || 5000) * 0.18, 1000, 12000) / 100) * 100; PX().cashAdd(S, tip, 'Anteil aus Plan'); }
      if (!r.ok) m2log(S, { text: 'Plan gescheitert: ' + pl.res, type: 'spieler', prio: 1, m2: 'plan' });
    }
  });
}

/* ---------- Rat der Bosse ---------- */
const RAT_PROPS = [
  { k: 'waffenruhe', n: 'Waffenruhe', d: 'Ein laufender Krieg endet als Waffenstillstand. 20 Tage Ruhe zwischen den Parteien.' },
  { k: 'teilung', n: 'Viertel teilen', d: 'Zwei Nachbarn bekommen einen Grenzvertrag für 40 Tage – klare Reviere.' },
  { k: 'tribut_runter', n: 'Tribut senken', d: '30 Tage lang zahlen alle einen spürbar niedrigeren Tribut.' },
  { k: 'tribut_rauf', n: 'Tribut anheben', d: '30 Tage lang zahlen alle etwas mehr – der Pate braucht die Mittel.' },
  { k: 'verbot_konvoi', n: 'Konvoi-Überfälle verbieten', d: '30 Tage lang keine Konvoi-Überfälle. Wer bricht, zahlt.' },
  { k: 'verbot_anschlag', n: 'Anschläge verbieten', d: '30 Tage lang keine Anschläge und Mordaufträge der Gangs untereinander.' }
];

function ratPickProps(S) {
  const L = RAT_PROPS.slice(); const out = [];
  const wars = activeWars(S);
  if (!wars.length) { const i = L.findIndex(x => x.k === 'waffenruhe'); if (i >= 0) L.splice(i, 1); }
  while (out.length < 3 && L.length) {
    const i = ri(S, 0, L.length - 1); out.push(Object.assign({}, L.splice(i, 1)[0], { args: {} }));
  }
  /* args füllen */
  out.forEach(p => {
    if (p.k === 'waffenruhe' && wars.length) { const w = pick(S, wars); p.args = { w: w.id, a: w.A[0], b: w.B[0] }; p.d = 'Waffenruhe im Krieg „' + (w.name || '') + '“: Ende als Waffenstillstand, 20 Tage Ruhe.'; }
    if (p.k === 'teilung') {
      const A = alive(S); const pairs = [];
      A.forEach(a => A.forEach(b => { if (a.id >= b.id) return; const adj = owned(S, a.id).some(c => neigh(S, c).some(n => n.owner === b.id)); if (adj) pairs.push([a, b]); }));
      if (pairs.length) { const [a, b] = pick(S, pairs); p.args = { a: a.id, b: b.id }; p.d = 'Grenzvertrag 40 Tage zwischen ' + a.name + ' und ' + b.name + '.'; }
    }
  });
  return out;
}

function ratStart(S) {
  const M = ensure(S); if (M.rat.cur) return;
  const props = ratPickProps(S);
  M.rat.cur = { id: (M.rat.id = (M.rat.id || 0) + 1), d: S.day, due: S.day + 3, props, wahl: null, lobby: {}, dec: null };
  M.rat.next = S.day + 30;
  m2log(S, { text: 'Rat der Bosse: Die 15 Anführer werden einberufen. Du hast drei Tage, um einen Antrag zu wählen und Stimmen zu werben – oder die Sitzung auszulassen.', type: 'spieler', prio: 1, m2: 'rat' });
  pushRatDec(S);
}

function pushRatDec(S) {
  const M = ensure(S); const R = M.rat.cur; if (!R || !I.pushDecRaw) return;
  const opts = R.props.map((p, i) => ({ l: p.n, d: p.d, i })).concat([{ l: 'Sitzung auslassen', d: 'Der Rat tagt ohne dich. Etwas Respekt geht verloren.', i: R.props.length }]);
  const d = I.pushDecRaw(S, {
    k: 'pate_rat', t: 'Rat der Bosse', icon: 'landmark', npc: 'pate',
    txt: 'Der Rat der Bosse tagt. Welchen Antrag bringst du ein?',
    ctx: { rat: R.id, chips: opts.map((o, i) => i < R.props.length ? [['Antrag', 1]] : [['Respekt −', -1]]) },
    opts: opts.map((o, i) => ({ l: o.l, d: o.d, i, fx: { kosten: 0, zahlt: 'pate', kasse: 0, chips: [{ k: 'info', t: i < R.props.length ? 'Abstimmung' : 'Respekt −', col: i < R.props.length ? '#3cff8f' : '#ff2e55' }], risiko: null, fail: null, src: 'rat' } })),
    def: 0, until: R.due
  }, (S2, oi) => {
    if (oi >= R.props.length) return X.ratSkip(S2).msg;
    return X.ratWahl(S2, oi).msg;
  });
  if (d) R.dec = d.id;
}

function voteWeight(S, g, prop) {
  const t = g.trib || {}; const loy = t.loy || 50; const gr = g.pateGrudge || 0;
  const P0 = PAT(); const rep = P0 && P0.favRep ? P0.favRep(S) : 0;
  const fav = P0 && P0.favOf ? P0.favOf(S, g.id) : null;
  let ja = 0.35 + (loy - 50) / 120 - gr / 200 + (rep < 0 ? -rep / 200 : 0) + (fav ? 0.12 * fav.n : 0);
  const why = [];
  if (loy >= 65) why.push('treu'); if (loy < 40) why.push('illoyal');
  if (gr > 30) why.push('Groll'); if (fav) why.push('schuldet Gefallen');
  if (rep < -30) why.push('Furcht'); if (rep > 30) why.push('Gnade');
  /* Eigeninteresse */
  if (prop.k === 'tribut_runter') { ja += 0.2; why.push('will weniger zahlen'); }
  if (prop.k === 'tribut_rauf') { ja -= 0.25; why.push('will nicht mehr zahlen'); }
  if (prop.k === 'waffenruhe' && prop.args) {
    const inW = (prop.args.a === g.id || prop.args.b === g.id);
    if (inW) { const w = (S.wars || []).find(x => x.id === prop.args.w); const weak = w && strength(g) < (alive(S).reduce((s, x) => s + strength(x), 0) / Math.max(1, alive(S).length)); ja += weak ? 0.25 : -0.1; why.push(weak ? 'braucht Pause' : 'will weiterkämpfen'); }
  }
  if (prop.k === 'verbot_konvoi') { ja += (g.money < 50000 ? 0.1 : -0.05); }
  if (prop.k === 'verbot_anschlag') { ja += 0.05; }
  /* Lobby */
  const M = ensure(S); const lob = M.rat.cur && M.rat.cur.lobby[g.id];
  if (lob === 'geld') { ja += 0.22; why.push('geschmiert'); }
  if (lob === 'gefallen') { ja += 0.28; why.push('Gefallen eingelöst'); }
  /* Kodex */
  if (M.kodex.ast === 'Furcht') ja += 0.08;
  if (M.kodex.ast === 'Ehre' && (prop.k === 'waffenruhe' || prop.k === 'teilung')) ja += 0.1;
  ja = clamp(ja, 0.05, 0.95);
  return { p: ja, why, stimme: ja >= 0.55 ? 'ja' : ja <= 0.4 ? 'nein' : 'wackelt' };
}

X.ratInfo = S => {
  const M = ensure(S); const R = M.rat.cur;
  const base = { next: M.rat.next, left: Math.max(0, M.rat.next - S.day), hist: (M.rat.hist || []).slice(-8), verbot: M.rat.verbot };
  if (!R) return Object.assign(base, { cur: null });
  const prop = R.wahl != null ? R.props[R.wahl] : R.props[0];
  const votes = alive(S).map(g => {
    const v = voteWeight(S, g, prop || R.props[0]);
    const cost = Math.round(clamp((g.money || 0) * 0.04, 8000, 45000) / 500) * 500;
    return { g: g.id, n: g.name, p: Math.round(v.p * 100) / 100, stimme: v.stimme, why: v.why, lobby: R.lobby[g.id] || null, cost };
  });
  const ja = votes.filter(v => v.stimme === 'ja').length; const nein = votes.filter(v => v.stimme === 'nein').length;
  return Object.assign(base, { cur: { props: R.props, wahl: R.wahl, due: R.due, left: Math.max(0, R.due - S.day), votes, ja, nein, prognose: ja > nein ? 'eher angenommen' : ja < nein ? 'eher abgelehnt' : 'knapp' } });
};

X.ratWahl = (S, i) => {
  const M = ensure(S); const R = M.rat.cur; if (!R) return { ok: false, msg: 'Kein Rat einberufen.' };
  if (i < 0 || i >= R.props.length) return { ok: false, msg: 'Unbekannter Antrag.' };
  R.wahl = i;
  const msg = 'Antrag gewählt: ' + R.props[i].n + '. Noch ' + Math.max(0, R.due - S.day) + ' Tage Zeit zum Werben.'; decClose(S, R.dec, msg, i);
  return { ok: true, msg };
};

X.ratSkip = S => {
  const M = ensure(S); const R = M.rat.cur; if (!R) return { ok: false, msg: 'Kein Rat.' };
  alive(S).forEach(g => { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) - 1, 0, 100); });
  M.rat.hist.push({ d: S.day, k: 'skip', n: 'Ausgelassen', ja: 0, nein: 0, ok: 0, skip: 1 });
  decClose(S, R.dec, 'Sitzung ausgelassen.', R.props.length); M.rat.cur = null; S.stats.auf.ratSkip = (S.stats.auf.ratSkip || 0) + 1;
  m2log(S, { text: 'Rat der Bosse: Du lässt die Sitzung aus. Die Bosse merken es – Treue aller sinkt leicht.', type: 'spieler', prio: 1, m2: 'rat' });
  return { ok: true, msg: 'Sitzung ausgelassen.' };
};

X.ratLobby = (S, gid, kind) => {
  const M = ensure(S); const R = M.rat.cur; if (!R) return { ok: false, msg: 'Kein Rat.' };
  const g = S.gangs[gid]; if (!g || !g.alive) return { ok: false, msg: 'Gang unbekannt.' };
  if (R.lobby[gid]) return { ok: false, msg: 'Bereits geworben.' };
  if (kind === 'geld') {
    const cost = Math.round(clamp((g.money || 0) * 0.04, 8000, 45000) / 500) * 500;
    if (!S.player.sandbox && (S.player.cash || 0) < cost) return { ok: false, msg: 'Kasse reicht nicht (' + money$(cost) + ').' };
    if (PX() && PX().cashAdd) PX().cashAdd(S, -cost, 'Werben im Rat: ' + g.name);
    R.lobby[gid] = 'geld';
    return { ok: true, msg: 'Du schmierst „' + (g.leader && g.leader.name || g.name) + '“ mit ' + money$(cost) + '.', cost };
  }
  if (kind === 'gefallen') {
    const fav = PAT() && PAT().favOf ? PAT().favOf(S, gid) : null;
    if (!fav || fav.st !== 'offen') return { ok: false, msg: 'Kein offener Gefallen.' };
    const r = X.hookUse(S, fav.id, 'rat');
    if (!r.ok) return r;
    R.lobby[gid] = 'gefallen';
    return { ok: true, msg: r.msg, cost: 0 };
  }
  return { ok: false, msg: 'Unbekannte Werbe-Art.' };
};

function ratResolve(S) {
  const M = ensure(S); const R = M.rat.cur; if (!R) return;
  if (R.wahl == null) { X.ratSkip(S); return; }
  const prop = R.props[R.wahl];
  let ja = 0, nein = 0;
  alive(S).forEach(g => {
    const v = voteWeight(S, g, prop);
    const stimme = rnd(S) < v.p ? 'ja' : 'nein';
    if (stimme === 'ja') ja++; else nein++;
  });
  const ok = ja > nein;
  M.rat.hist.push({ d: S.day, k: prop.k, n: prop.n, ja, nein, ok: ok ? 1 : 0, skip: 0 });
  if (ok) {
    S.stats.auf.ratOk = (S.stats.auf.ratOk || 0) + 1;
    ratApply(S, prop);
    alive(S).forEach(g => { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) + 1, 0, 100); });
    const big = prop.k === 'waffenruhe' || prop.k === 'teilung';
    m2log(S, { text: 'Rat der Bosse: „' + prop.n + '“ angenommen (' + ja + ' Ja, ' + nein + ' Nein).', type: 'spieler', title: big ? 'Rat der Bosse' : undefined, big: !!big, prio: 2, m2: 'rat', hd: big ? 1 : 0 });
  } else {
    S.stats.auf.ratNo = (S.stats.auf.ratNo || 0) + 1;
    alive(S).forEach(g => { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) - 2, 0, 100); });
    spurAdd(S, 3, 'Rat abgelehnt');
    m2log(S, { text: 'Rat der Bosse: „' + prop.n + '“ abgelehnt (' + ja + ' Ja, ' + nein + ' Nein). Die Bosse zweifeln.', type: 'spieler', prio: 2, m2: 'rat' });
  }
  M.rat.cur = null;
}

function ratApply(S, prop) {
  if (prop.k === 'waffenruhe' && prop.args && prop.args.w != null) {
    const w = (S.wars || []).find(x => x.id === prop.args.w);
    if (w && !w.result) endWar(S, w, 'Waffenstillstand', null, null);
    if (prop.args.a != null && prop.args.b != null) {
      (S.treaties || (S.treaties = [])).push({ id: S.evId, a: prop.args.a, b: prop.args.b, kind: 'waffenstillstand', since: S.day, until: S.day + 20, broken: 0 });
    }
  }
  if (prop.k === 'teilung' && prop.args) {
    (S.treaties || (S.treaties = [])).push({ id: S.evId, a: prop.args.a, b: prop.args.b, kind: 'grenze', since: S.day, until: S.day + 40, broken: 0 });
  }
  if (prop.k === 'tribut_runter') { S.macht.tribMod = { m: 0.85, until: S.day + 30 }; }
  if (prop.k === 'tribut_rauf') { S.macht.tribMod = { m: 1.12, until: S.day + 30 }; }
  if (prop.k === 'verbot_konvoi') { ensure(S).rat.verbot = { k: 'konvoi', n: 'Konvoi-Überfälle', until: S.day + 30 }; }
  if (prop.k === 'verbot_anschlag') { ensure(S).rat.verbot = { k: 'anschlag', n: 'Anschläge', until: S.day + 30 }; }
}

function ratDaily(S) {
  const M = ensure(S);
  if (M.rat.verbot && M.rat.verbot.until <= S.day) M.rat.verbot = null;
  if (S.macht.tribMod && S.macht.tribMod.until <= S.day) S.macht.tribMod = null;
  if (M.rat.cur && S.day >= M.rat.cur.due) ratResolve(S);
  else if (!M.rat.cur && S.day >= M.rat.next && S.day >= 30) ratStart(S);
}

X.tribMod = S => {
  let m = (S.macht && S.macht.tribMod && S.macht.tribMod.until > S.day ? S.macht.tribMod.m : 1);
  /* Passivität hängt an der Aufmerksamkeit in pate.js (sichtbar, fällt ohne Hofhaltung auf null).
     Der frühere Werkzeug-Zähler (0,86 / 1,09 / 1,16) bleibt weg: er bestrafte leise, wer Audienzen hielt statt Werkzeuge zu spammen. */
  if (kodexHas(S, 'furcht2')) m *= 1.08;
  if (kodexHas(S, 'ehre2')) m *= 0.95;
  m *= X.baumBonus(S, 'trib') || 1;
  return m;
};

/* ---------- Kodex ---------- */
const KODEX = [
  { k: 'ehre1', ast: 'Ehre', stufe: 1, n: 'Wort des Paten', up: 'Treue aller + langsam; Werben im Rat günstiger', down: 'Anschläge und falsche Flaggen kosten dich Treue' },
  { k: 'ehre2', ast: 'Ehre', stufe: 2, n: 'Blutgeld-Pflicht', up: 'Kriege enden öfter in Frieden; Spur baut schneller ab', down: 'Tribut kaum niedriger; keine Kopfgeld-Aufträge' },
  { k: 'ehre3', ast: 'Ehre', stufe: 3, n: 'Offene Türen', up: 'Spur baut schneller ab; Audienzen häufiger dankbar', down: 'Entdeckungsrisiko von Plänen höher' },
  { k: 'ehre4', ast: 'Ehre', stufe: 4, n: 'Schutz der Schwachen', up: 'Neue Gangs akzeptieren dich leichter; Schonen wirkt stärker', down: 'Pressen verboten; Furcht-Ruf sinkt' },
  { k: 'ehre5', ast: 'Ehre', stufe: 5, n: 'Kodex der Alten', up: 'Rat wird eher angenommen; Koalitionen gegen dich seltener', down: 'Werkzeug-Abklingzeiten länger' },
  { k: 'furcht1', ast: 'Furcht', stufe: 1, n: 'Beispielhaft bestrafen', up: 'Abtrünnige kehren schneller zurück; Furcht-Ruf', down: 'Schonen wirkt schwächer; Spur + bei Gewalt-Werkzeugen' },
  { k: 'furcht2', ast: 'Furcht', stufe: 2, n: 'Zehnte Kugel', up: 'Tribut leicht höher; Weigerungen seltener', down: 'Treue sinkt langsam bei allen' },
  { k: 'furcht3', ast: 'Furcht', stufe: 3, n: 'Keine Zeugen', up: 'Plan-Entdeckung seltener; Verräter-Krisen milder', down: 'Ehre-Ruf unmöglich; Spur-Neid höher' },
  { k: 'furcht4', ast: 'Furcht', stufe: 4, n: 'Kollektivschuld', up: 'Rat-Ablehnung kostet die Nein-Sager; Groll der Straße', down: 'Neue Gangs entstehen feindlich; Fusionen gegen dich' },
  { k: 'furcht5', ast: 'Furcht', stufe: 5, n: 'Eiserne Faust', up: 'Koalitionen gegen dich zerbrechen öfter; Pressen hält länger', down: 'Spur steigt dauerhaft schneller; eine Krise alle 30 Tage möglich' }
];
X.KODEX = KODEX;

X.kodexInfo = S => {
  const M = ensure(S);
  const cdLeft = Math.max(0, (M.kodex.last + 45) - S.day);
  return {
    ast: M.kodex.ast,
    cdLeft,
    laws: KODEX.map(L => {
      const have = M.kodex.L.includes(L.k);
      let can = false, reason = null;
      if (have) reason = 'bereits erlassen';
      else if (M.kodex.ast && M.kodex.ast !== L.ast) reason = 'Ast „' + M.kodex.ast + '“ ist gewählt';
      else if (cdLeft > 0) reason = 'Abklingzeit: noch ' + cdLeft + ' Tage';
      else {
        const need = L.stufe - 1;
        const haveN = M.kodex.L.filter(k => KODEX.find(x => x.k === k && x.ast === L.ast)).length;
        if (haveN !== need) reason = need === 0 ? null : 'Zuerst Stufe ' + need;
        else can = true;
      }
      if (!reason && !have) can = true;
      return Object.assign({}, L, { have, can: !!can && !have, reason });
    })
  };
};

X.kodexSet = (S, k) => {
  const M = ensure(S); const L = KODEX.find(x => x.k === k); if (!L) return { ok: false, msg: 'Unbekanntes Gesetz.' };
  const info = X.kodexInfo(S).laws.find(x => x.k === k);
  if (!info || !info.can) return { ok: false, msg: (info && info.reason) || 'Nicht möglich.' };
  if (!M.kodex.ast) M.kodex.ast = L.ast;
  M.kodex.L.push(k); M.kodex.last = S.day;
  m2log(S, { text: 'Kodex des Paten: „' + L.n + '“ (' + L.ast + '). ' + L.up + ' – Preis: ' + L.down + '.', type: 'spieler', prio: 1, m2: 'kodex' });
  if (L.ast === 'Furcht' && L.stufe >= 1) { const P0 = PAT(); if (P0 && P0.favRepAdd) P0.favRepAdd(S, -3); }
  if (L.ast === 'Ehre' && L.stufe >= 1) { const P0 = PAT(); if (P0 && P0.favRepAdd) P0.favRepAdd(S, 2); }
  return { ok: true, msg: 'Gesetz erlassen: ' + L.n };
};

function kodexHas(S, k) { const M = S.macht; return M && M.kodex && M.kodex.L.includes(k); }
X.kodexHas = kodexHas;

/* ---------- Geschäftsringe ---------- */
const RINGE = [
  { k: 'waesche', n: 'Waschring', need: ['waschsalon', 'nachtclub', 'restaurant'], min: 2, bonus: { ertrag: 0.12, spur: -0.15, txt: 'Ertrag spürbar höher, Spur baut leicht schneller ab' } },
  { k: 'nacht', n: 'Nachtleben', need: ['nachtclub', 'spielhalle', 'wettbuero'], min: 2, bonus: { ertrag: 0.1, loy: 0.3, txt: 'Ertrag leicht höher, Treue der Gangs steigt langsam' } },
  { k: 'stahl', n: 'Stahlring', need: ['autohaus', 'sicherheitsfirma', 'klinik'], min: 2, bonus: { ertrag: 0.08, plan: -0.05, txt: 'Ertrag leicht höher, Plan-Entdeckung etwas seltener' } },
  { k: 'gold', n: 'Goldring', need: ['galerie', 'hotel', 'bank'], min: 2, bonus: { ertrag: 0.15, neid: 0.2, txt: 'Ertrag spürbar höher, aber mehr Neid' } },
  { k: 'schatten', n: 'Schattenring', need: ['waschsalon', 'galerie', 'sicherheitsfirma'], min: 2, bonus: { spur: -0.25, found: -0.1, txt: 'Spur baut schneller ab, Entdeckungen seltener' } },
  { k: 'hafen', n: 'Hafenring', need: ['reederei', 'autohaus', 'waschsalon'], min: 2, bonus: { ertrag: 0.1, waffen: 1, txt: 'Ertrag leicht höher, gelegentlich Waffen-Nachschub' } }
];
X.RINGE = RINGE;

function ringHave(S) {
  const arts = {};
  ((S.pate && S.pate.immo) || []).forEach(o => {
    if (o.gesch && o.gesch.fertig <= S.day) arts[o.gesch.art] = (arts[o.gesch.art] || 0) + 1;
  });
  return arts;
}

X.ringInfo = S => {
  ensure(S); const arts = ringHave(S);
  return RINGE.map(R => {
    const need = R.need.map(a => ({ art: a, n: 1, have: arts[a] || 0 }));
    const haveN = need.filter(x => x.have >= x.n).length; const aktiv = haveN >= (R.min || need.length);
    return { k: R.k, n: R.n, need, aktiv, bonus: R.bonus, min: R.min || need.length };
  });
};

function ringDaily(S) {
  const M = ensure(S); const arts = ringHave(S);
  RINGE.forEach(R => {
    const ok = R.need.filter(a => (arts[a] || 0) >= 1).length >= (R.min || R.need.length);
    if (ok && !M.ringe[R.k]) {
      M.ringe[R.k] = S.day;
      m2log(S, { text: 'Geschäftsring „' + R.n + '“ steht: ' + R.bonus.txt + '.', type: 'spieler', prio: 1, m2: 'ring' });
    }
    if (!ok && M.ringe[R.k]) delete M.ringe[R.k];
  });
  /* Boni anwenden */
  if (M.ringe.nacht) alive(S).forEach(g => { if (g.trib && !g.trib.abtruen) g.trib.loy = clamp((g.trib.loy || 50) + 0.3, 0, 100); });
  if (M.ringe.hafen && S.day % 20 === 0 && I.armAdd) {
    const g = pick(S, alive(S)); if (g) I.armAdd(g, 'pistole', 2);
  }
}

X.ringErtrag = S => {
  const M = S.macht; if (!M || !M.ringe) return 1;
  let m = 1;
  RINGE.forEach(R => { if (M.ringe[R.k] && R.bonus.ertrag) m += R.bonus.ertrag; });
  m *= X.baumBonus(S, 'ring') || 1;
  return m;
};

/* ---------- Gefallen / Haken ---------- */
X.hookList = S => {
  const P0 = PAT(); if (!P0 || !P0.favBook) return [];
  const B = P0.favBook(S);
  return (B.open || []).map(f => ({
    id: f.id, g: f.g, gn: f.gn || gname(f.g), n: f.n,
    stark: !!(f.hook || f.n >= 3),
    cdLeft: Math.max(0, (f.cd || 0) - S.day),
    uses: f.uses || 0,
    txt: f.n >= 3 || f.hook ? 'starker Haken' : 'schwacher Gefallen'
  }));
};

X.hookUse = (S, id, src) => {
  const P0 = PAT(); if (!P0 || !P0.favById) return { ok: false, msg: 'Kein Buch der Gefallen.' };
  const f = P0.favById(S, id); if (!f || f.st !== 'offen') return { ok: false, msg: 'Gefallen nicht offen.' };
  if ((f.cd || 0) > S.day) return { ok: false, msg: 'Haken in Abklingzeit.' };
  const stark = f.hook || f.n >= 3;
  if (stark) {
    f.uses = (f.uses || 0) + 1; f.cd = S.day + 30;
    if (f.uses >= 3) { f.hook = 0; f.n = Math.min(f.n, 2); }
    return { ok: true, msg: 'Starker Haken bei den ' + gname(f.g) + ' genutzt' + (src ? ' (' + src + ')' : '') + '.' };
  }
  /* schwach: einlösen wie favCall quietly */
  f.st = 'eingelöst'; f.end = S.day; f.how = src || 'haken'; f.res = 'Als Haken genutzt.';
  return { ok: true, msg: 'Gefallen der ' + gname(f.g) + ' eingelöst' + (src ? ' (' + src + ')' : '') + '.' };
};

function hookPromote(S) {
  /* starke Gefallen markieren */
  const P0 = PAT(); if (!P0 || !P0.favOpen) return;
  P0.favOpen(S).forEach(f => { if (f.n >= 3 && !f.hook) f.hook = 1; });
}

/* ---------- Aufstieg & Fall (Verstärkung) ---------- */
function aufDaily(S) {
  if (S.day < 80 || S.day % 5) return;
  const M = ensure(S); const al = alive(S); const tot = S.cells.filter(c => c.owner >= 0).length || 1;
  const avg = tot / Math.max(1, al.length);
  /* Zerfall: pleite + überdehnt → Abspaltung oder Auflösung */
  al.forEach(g => {
    if (!g.alive || (g.crisisCd || 0) > S.day) return;
    const bl = owned(S, g.id).length;
    const broke = g.money < 5000 && (g.upkeep || 0) > g.income * 0.9;
    const stretch = bl >= Math.max(18, avg * 1.5) && bl / Math.max(1, g.members) > 0.5;
    if (!broke && !stretch) return;
    if (broke && bl <= 5 && g.members <= 14 && rnd(S) < 0.45) {
      /* Auflösung / Zerfall */
      g.crisisCd = S.day + 80;
      owned(S, g.id).forEach(c => { if (!(c.x === g.hq[0] && c.y === g.hq[1])) c.owner = -1; });
      g.members = Math.max(3, Math.floor(g.members * 0.4));
      g.money = Math.max(1000, g.money);
      g.respect = clamp(g.respect - 10, 0, 100);
      S.stats.auf.zerfall++;
      M.auf.h.push({ d: S.day, k: 'zerfall', g: g.id, n: g.name });
      m2log(S, { text: 'Zerfall: Die ' + gname(g.id) + ' sind pleite und lassen halbe Reviere brach. Die Stadt riecht Blut.', type: 'ende', title: 'Zerfall', big: true, prio: 2, m2: 'auf', gangs: [g.id], hd: 1, color: g.color });
      return;
    }
    if (stretch && al.length < 16 && rnd(S) < 0.2) { /* Cap bleibt 18 via v11Fall; hier seltener, damit Ø ~14–15 */
      const cand = (g.lts || []).filter(l => S.ch[l.cid] && S.ch[l.cid].st === 'frei').sort((a, b) => (S.ch[b.cid].tr.ehrgeiz || 0) - (S.ch[a.cid].tr.ehrgeiz || 0))[0];
      if (!cand || !I.splinterX) return;
      g.crisisCd = S.day + 70;
      const ng = I.splinterX(S, g, cand, 'Zerfallende Macht: Die ' + gname(g.id) + ' brechen unter der Last – Bezirkschef „' + cand.name + '“ sagt sich los.');
      if (ng) { S.stats.auf.split++; M.auf.h.push({ d: S.day, k: 'abspaltung', g: g.id, ng: ng.id, n: g.name }); }
    }
  });
  /* Neue Gang nur unter Ø-Ziel (Cap 18 bleibt in v11Fall/splinterX) */
  if (al.length < 13 && rnd(S) < 0.2) {
    const freeQ = {};
    S.cells.forEach(c => { if (c.owner < 0 && capturable(c)) { const q = quarterOf(c.x, c.y); freeQ[q] = (freeQ[q] || 0) + 1; } });
    const weak = Object.keys(freeQ).filter(q => freeQ[q] >= 4);
    if (weak.length && I.spawnGang) {
      const ng = I.spawnGang(S);
      if (ng) { ng.born = S.day; S.stats.auf.neu++; M.auf.h.push({ d: S.day, k: 'neu', g: ng.id, n: ng.name }); }
    }
  }
  /* Top-3-Wechsel tracken */
  const top = al.slice().sort((a, b) => strength(b) - strength(a)).slice(0, 3).map(g => g.id);
  if (!M.auf.top3 || M.auf.top3.join() !== top.join()) { M.auf.top3 = top; M.auf.top3Seit = S.day; }
}

X.aufInfo = S => {
  const M = ensure(S); const al = alive(S);
  return { alive: al.length, cap: 18, top3: M.auf.top3 || [], top3Seit: M.auf.top3Seit || 0, h: (M.auf.h || []).slice(-12) };
};

/* ---------- Phase 3: Entwicklungsbaum ---------- */
const BAUM = [
  /* Politik */
  { id: 'pol1', ast: 'politik', row: 0, col: 1, n: 'Rathaus-Kontakt', txt: 'Ein Ohrenzeuge im Rathaus: Audienzen kommen etwas häufiger dankbar zurück.', need: [], excl: [], cost: 18000, fav: 0, days: 10, mul: { rat: 1.05 } },
  { id: 'pol2', ast: 'politik', row: 1, col: 1, n: 'Polizei-Akte', txt: 'Eine Akte wandert: Hitze baut etwas schneller ab.', need: ['pol1'], excl: [], cost: 40000, fav: 0, days: 14, mul: { heat: 0.92 } },
  { id: 'pol3', ast: 'politik', row: 2, col: 1, n: 'Richter im Ohr', txt: 'Freisprüche werden wahrscheinlicher; Spur verweht etwas schneller.', need: ['pol2'], excl: [], cost: 55000, fav: 1, days: 16, mul: { spurDrop: 1.15, heat: 0.9 } },
  { id: 'pol4', ast: 'politik', row: 3, col: 1, n: 'Bürgermeister-Tisch', txt: 'Du sitzt mit am Tisch: Tribut fließt etwas großzügiger.', need: ['pol3'], excl: [], cost: 80000, fav: 1, days: 20, mul: { trib: 1.08, rat: 1.08 } },
  { id: 'pol5', ast: 'politik', row: 4, col: 1, n: 'Stadtvertrag', txt: 'Ein informeller Vertrag: neue Gangs entstehen seltener gegen dich.', need: ['pol4'], excl: [], cost: 100000, fav: 1, days: 22, mul: { neuGang: 0.7, trib: 1.05 } },
  { id: 'pol6a', ast: 'politik', row: 5, col: 0, n: 'Schutzpatron', txt: 'Die Stadt sieht dich als Schutzpatron: Treue steigt, Furcht sinkt.', need: ['pol5'], excl: ['pol6b'], cost: 120000, fav: 2, days: 25, mul: { trib: 1.06, rat: 1.12, spurDrop: 1.1 } },
  { id: 'pol6b', ast: 'politik', row: 5, col: 2, n: 'Schattenregierung', txt: 'Du regierst aus dem Schatten: Spur steigt langsamer, Pläne seltener entdeckt.', need: ['pol5'], excl: ['pol6a'], cost: 120000, fav: 2, days: 25, mul: { planRisk: 0.85, spurDrop: 1.2, heat: 0.88 } },
  /* Hafen */
  { id: 'haf1', ast: 'hafen', row: 0, col: 1, n: 'Kai-Pacht', txt: 'Ein Kai gehört dir: Ring-Ertrag etwas höher.', need: [], excl: [], cost: 22000, fav: 0, days: 10, mul: { ring: 1.06 } },
  { id: 'haf2', ast: 'hafen', row: 1, col: 1, n: 'Zollfreund', txt: 'Zöllner schauen weg: Waffen etwas billiger am Markt.', need: ['haf1'], excl: [], cost: 45000, fav: 0, days: 14, mul: { arms: 0.94 } },
  { id: 'haf3', ast: 'hafen', row: 2, col: 1, n: 'Container-Ring', txt: 'Container laufen über dich: Ring-Ertrag und Markt-Spekulation besser.', need: ['haf2'], excl: [], cost: 70000, fav: 1, days: 18, mul: { ring: 1.1, spec: 1.15, arms: 0.92 } },
  { id: 'haf4', ast: 'hafen', row: 3, col: 1, n: 'Hafen-Monopol', txt: 'Kaum ein Schiff ohne dein Wort: Tribut und Waffen günstiger.', need: ['haf3'], excl: [], cost: 110000, fav: 1, days: 22, mul: { trib: 1.07, arms: 0.9, ring: 1.08 } },
  { id: 'haf5a', ast: 'hafen', row: 4, col: 0, n: 'Ehrlicher Umschlag', txt: 'Saubere Bücher: Spur verweht, Hitze sinkt – Preise etwas höher.', need: ['haf4'], excl: ['haf5b'], cost: 90000, fav: 1, days: 20, mul: { spurDrop: 1.2, heat: 0.9, arms: 1.05 } },
  { id: 'haf5b', ast: 'hafen', row: 4, col: 2, n: 'Schmuggelkönig', txt: 'Alles geht durch: Waffen und Drogen billig, Spur steigt leichter.', need: ['haf4'], excl: ['haf5a'], cost: 90000, fav: 1, days: 20, mul: { arms: 0.85, spec: 1.2 } },
  { id: 'haf6', ast: 'hafen', row: 5, col: 1, n: 'Hafenkrone', txt: 'Der Hafen trägt deine Farben: Ring und Tribut spürbar besser.', need: ['haf5a', 'haf5b'], excl: [], cost: 140000, fav: 2, days: 28, mul: { ring: 1.12, trib: 1.1, arms: 0.88 }, needAny: 1 },
  /* Unterwelt */
  { id: 'unt1', ast: 'unterwelt', row: 0, col: 1, n: 'Straßenfrieden', txt: 'Ein Handschlag an der Ecke: Rat etwas williger.', need: [], excl: [], cost: 15000, fav: 0, days: 8, mul: { rat: 1.06 } },
  { id: 'unt2', ast: 'unterwelt', row: 1, col: 1, n: 'Crew-Treue', txt: 'Die Straßen halten zu dir: neue Gangs seltener feindlich.', need: ['unt1'], excl: [], cost: 35000, fav: 0, days: 14, mul: { neuGang: 0.85, trib: 1.04 } },
  { id: 'unt3', ast: 'unterwelt', row: 2, col: 1, n: 'Blutgeld', txt: 'Blutgeld-Regel: Kriege enden öfter, Tribut etwas höher.', need: ['unt2'], excl: [], cost: 50000, fav: 1, days: 16, mul: { trib: 1.07, rat: 1.05 } },
  { id: 'unt4a', ast: 'unterwelt', row: 3, col: 0, n: 'Omertà', txt: 'Schweigen ist Gesetz: Pläne seltener entdeckt, Spur verweht.', need: ['unt3'], excl: ['unt4b'], cost: 75000, fav: 1, days: 20, mul: { planRisk: 0.8, spurDrop: 1.15 } },
  { id: 'unt4b', ast: 'unterwelt', row: 3, col: 2, n: 'Offene Furcht', txt: 'Beispiele wirken: Tribut höher, Treue brüchiger, Spur klebt.', need: ['unt3'], excl: ['unt4a'], cost: 75000, fav: 1, days: 20, mul: { trib: 1.12, planRisk: 1.05 } },
  { id: 'unt5', ast: 'unterwelt', row: 4, col: 1, n: 'Nachtpatron', txt: 'Die Nacht gehört dir: Ring und Spekulation besser.', need: ['unt4a', 'unt4b'], excl: [], cost: 100000, fav: 2, days: 24, mul: { ring: 1.1, spec: 1.1, rat: 1.08 }, needAny: 1 },
  { id: 'unt6', ast: 'unterwelt', row: 5, col: 1, n: 'Stadt der Nacht', txt: 'Niemand regiert die Nacht außer dir: Tribut und Pläne stark.', need: ['unt5'], excl: [], cost: 150000, fav: 2, days: 30, mul: { trib: 1.12, planRisk: 0.75, neuGang: 0.75 } },
  /* Schatten */
  { id: 'sch1', ast: 'schatten', row: 0, col: 1, n: 'Aktenstaub', txt: 'Alte Akten: Spur baut etwas schneller ab.', need: [], excl: [], cost: 16000, fav: 0, days: 8, mul: { spurDrop: 1.1 } },
  { id: 'sch2', ast: 'schatten', row: 1, col: 1, n: 'Zeugennetz', txt: 'Zeugen schweigen für dich: Plan-Risiko sinkt.', need: ['sch1'], excl: [], cost: 40000, fav: 0, days: 14, mul: { planRisk: 0.9, spurDrop: 1.08 } },
  { id: 'sch3', ast: 'schatten', row: 2, col: 1, n: 'Datenmarkt', txt: 'Daten fließen: Spekulation und Chrom-Preise günstiger.', need: ['sch2'], excl: [], cost: 60000, fav: 1, days: 16, mul: { spec: 1.15, arms: 0.96 } },
  { id: 'sch4a', ast: 'schatten', row: 3, col: 0, n: 'Unsichtbar', txt: 'Du wirst unsichtbar: Spur und Hitze sinken stark.', need: ['sch3'], excl: ['sch4b'], cost: 90000, fav: 1, days: 22, mul: { spurDrop: 1.3, heat: 0.85, planRisk: 0.85 } },
  { id: 'sch4b', ast: 'schatten', row: 3, col: 2, n: 'Puppenspieler', txt: 'Fäden in jeder Hand: Rat und Tribut besser, Spur klebt etwas.', need: ['sch3'], excl: ['sch4a'], cost: 90000, fav: 1, days: 22, mul: { rat: 1.15, trib: 1.08, planRisk: 0.9 } },
  { id: 'sch5', ast: 'schatten', row: 4, col: 1, n: 'Netz der Netze', txt: 'Alles hängt zusammen: Spekulation und Pläne stark.', need: ['sch4a', 'sch4b'], excl: [], cost: 130000, fav: 2, days: 26, mul: { spec: 1.25, planRisk: 0.8, ring: 1.08 }, needAny: 1 },
  { id: 'sch6', ast: 'schatten', row: 5, col: 1, n: 'Die Stadt gehört dir', txt: 'Endpunkt: Tribut, Spur und Pläne – die Stadt atmet nach deinem Takt.', need: ['sch5'], excl: [], cost: 180000, fav: 2, days: 32, mul: { trib: 1.15, spurDrop: 1.25, planRisk: 0.7, neuGang: 0.65 } }
];
X.BAUM = BAUM;
const BAUM_BY = {}; BAUM.forEach(n => { BAUM_BY[n.id] = n; });

function baumNeedOk(S, n) {
  const fertig = (ensure(S).baum.fertig || []);
  if (n.needAny) return (n.need || []).some(id => fertig.includes(id));
  return (n.need || []).every(id => fertig.includes(id));
}
function baumExclHit(S, n) {
  const fertig = ensure(S).baum.fertig || [];
  return (n.excl || []).some(id => fertig.includes(id));
}
function baumRebuildMul(S) {
  const M = ensure(S); const mul = {};
  (M.baum.fertig || []).forEach(id => {
    const n = BAUM_BY[id]; if (!n || !n.mul) return;
    Object.keys(n.mul).forEach(k => {
      const v = n.mul[k];
      if (mul[k] == null) mul[k] = v;
      else if (k === 'spurDrop' || k === 'trib' || k === 'ring' || k === 'rat' || k === 'spec') mul[k] = mul[k] * v;
      else mul[k] = mul[k] * v; /* heat, planRisk, arms, neuGang: multiplikativ <1 = besser */
    });
  });
  M.baum.mul = mul;
}
X.baumBonus = (S, k) => {
  const M = S.macht; if (!M || !M.baum || !M.baum.mul) return k === 'trib' || k === 'ring' || k === 'rat' || k === 'spurDrop' || k === 'spec' ? 1 : 1;
  const v = M.baum.mul[k]; return v != null ? v : 1;
};

X.baumInfo = S => {
  ensure(S); const M = S.macht.baum; const fertig = M.fertig || [];
  const aeste = ['politik', 'hafen', 'unterwelt', 'schatten'].map(ast => {
    const nodes = BAUM.filter(n => n.ast === ast).map(n => {
      const done = fertig.includes(n.id);
      let locked = false, why = null;
      if (done) { locked = true; why = 'abgeschlossen'; }
      else if (M.aktiv) { locked = true; why = 'ein Fokus läuft'; }
      else if (!baumNeedOk(S, n)) { locked = true; why = 'Voraussetzung fehlt'; }
      else if (baumExclHit(S, n)) { locked = true; why = 'ausgeschlossener Ast'; }
      else {
        const p = S.player; const cash = p.cash || 0;
        if (!p.sandbox && n.cost > cash) { locked = true; why = 'Kasse zu knapp'; }
        if (n.fav > 0) {
          const hooks = (X.hookList(S) || []).filter(h => h.stark && !h.cdLeft);
          if (hooks.length < n.fav) { locked = true; why = 'starke Haken fehlen (' + hooks.length + '/' + n.fav + ')'; }
        }
      }
      return { id: n.id, ast: n.ast, row: n.row, col: n.col, n: n.n, txt: n.txt, need: n.need.slice(), excl: n.excl.slice(), cost: n.cost, fav: n.fav, days: n.days, done, locked, why, fx: n.mul ? Object.keys(n.mul) : [] };
    });
    return { k: ast, n: ({ politik: 'Politik', hafen: 'Hafen', unterwelt: 'Unterwelt', schatten: 'Schatten' })[ast], nodes };
  });
  let aktiv = null;
  if (M.aktiv) {
    const n = BAUM_BY[M.aktiv.id];
    aktiv = { id: M.aktiv.id, n: n ? n.n : M.aktiv.id, left: Math.max(0, M.aktiv.end - S.day), prog: n ? clamp((n.days - (M.aktiv.end - S.day)) / n.days, 0, 1) : 0, days: n ? n.days : 0 };
  }
  return { aeste, aktiv, fertig: fertig.slice(), mul: Object.assign({}, M.mul || {}) };
};

X.baumStart = (S, id) => {
  ensure(S); const M = S.macht.baum; const n = BAUM_BY[id];
  if (!n) return { ok: false, msg: 'Unbekannter Fokus.' };
  if (M.aktiv) return { ok: false, msg: 'Es läuft bereits ein Fokus.' };
  if ((M.fertig || []).includes(id)) return { ok: false, msg: 'Bereits abgeschlossen.' };
  if (!baumNeedOk(S, n)) return { ok: false, msg: 'Voraussetzungen fehlen.' };
  if (baumExclHit(S, n)) return { ok: false, msg: 'Dieser Ast ist ausgeschlossen.' };
  const p = S.player;
  if (!p.sandbox && (p.cash || 0) < n.cost) return { ok: false, msg: 'Paten-Kasse reicht nicht: ' + money$(n.cost) };
  if (n.fav > 0) {
    const hooks = (X.hookList(S) || []).filter(h => h.stark && !h.cdLeft);
    if (hooks.length < n.fav) return { ok: false, msg: 'Nicht genug starke Haken.' };
    for (let i = 0; i < n.fav; i++) X.hookUse(S, hooks[i].id, 'baum');
  }
  if (!p.sandbox && n.cost > 0) {
    const Px = PX(); if (Px && Px.cashAdd) Px.cashAdd(S, -n.cost, 'Fokus: ' + n.n);
    else p.cash = Math.max(0, (p.cash || 0) - n.cost);
  }
  M.aktiv = { id: n.id, start: S.day, end: S.day + n.days };
  S.stats.baum.start++;
  m2log(S, { text: 'Fokus gestartet: „' + n.n + '“ – etwa ' + n.days + ' Tage. ' + n.txt, type: 'spieler', prio: 1, m2: 'baum', title: 'Entwicklungsbaum' });
  return { ok: true, msg: 'Fokus „' + n.n + '“ läuft (' + n.days + ' Tage).' };
};

X.baumAbort = S => {
  ensure(S); const M = S.macht.baum; if (!M.aktiv) return { ok: false, msg: 'Kein laufender Fokus.' };
  const n = BAUM_BY[M.aktiv.id];
  M.aktiv = null; S.stats.baum.abort++;
  m2log(S, { text: 'Fokus abgebrochen' + (n ? ': „' + n.n + '“' : '') + '. Keine Rückerstattung.', type: 'spieler', prio: 1, m2: 'baum' });
  return { ok: true, msg: 'Fokus abgebrochen.' };
};

function baumDaily(S) {
  const M = ensure(S); if (!M.baum.aktiv) return;
  const a = M.baum.aktiv; if (S.day < a.end) return;
  const n = BAUM_BY[a.id]; M.baum.aktiv = null;
  if (!n) return;
  M.baum.fertig.push(n.id);
  /* Excl-Geschwister sperren dauerhaft durch fertig-Markierung des anderen Asts – bereits via excl check */
  baumRebuildMul(S); S.stats.baum.fertig++;
  m2log(S, { text: 'Fokus abgeschlossen: „' + n.n + '“. ' + n.txt, type: 'spieler', prio: 2, m2: 'baum', title: 'Fokus fertig', big: n.row >= 5, hd: n.row >= 5 ? 1 : 0 });
}

/* Bot-Hilfe: sinnvollen Fokus wählen */
X.baumBotPick = (S, stil) => {
  ensure(S); if (S.macht.baum.aktiv) return null;
  const info = X.baumInfo(S); const open = [];
  info.aeste.forEach(a => a.nodes.forEach(n => { if (!n.done && !n.locked) open.push(n); }));
  if (!open.length) return null;
  const prefer = stil === 'sorgfalt' ? ['politik', 'schatten'] : stil === 'plaene' || stil === 'invest' ? ['hafen', 'schatten', 'unterwelt'] : ['unterwelt', 'politik', 'hafen'];
  open.sort((a, b) => {
    const pa = prefer.indexOf(a.ast); const pb = prefer.indexOf(b.ast);
    return (pa < 0 ? 9 : pa) - (pb < 0 ? 9 : pb) || a.row - b.row || a.cost - b.cost;
  });
  return open[0].id;
};

/* ---------- Phase 3: Schwarzmarkt-Indizes ---------- */
const MARKT_K = ['waffen', 'fahrzeuge', 'ausruestung', 'chrom', 'drogen', 'daten'];
const MARKT_N = { waffen: 'Waffen', fahrzeuge: 'Fahrzeuge', ausruestung: 'Ausrüstung', chrom: 'Chrom', drogen: 'Drogen', daten: 'Daten' };
function marktTxt(v) {
  if (v < 0.7) return 'Schleuderpreis'; if (v < 0.9) return 'Billig'; if (v < 1.15) return 'Normal'; if (v < 1.4) return 'Teuer'; return 'Wucher';
}
function marktEnsure(S) {
  const M = ensure(S); const mk = M.markt;
  MARKT_K.forEach(k => {
    if (mk.idx[k] == null) mk.idx[k] = 1;
    if (!mk.hist[k]) mk.hist[k] = [{ d: S.day || 0, v: 1 }];
    if (mk.pos[k] == null) mk.pos[k] = 0;
    if (mk.shock[k] == null) mk.shock[k] = 0;
  });
  return mk;
}
X.marktMul = (S, k) => {
  const mk = marktEnsure(S); let v = mk.idx[k] || 1;
  v *= X.baumBonus(S, 'arms') || 1;
  return clamp(v, 0.5, 1.9);
};
X.marktPreis = (S, k) => marktEnsure(S).idx[k] || 1;

const MARKT_ASK = 8500, MARKT_BID = 7800; /* Stückpreis = Basis × Index (Bid unter Ask → kein risikoloser Flip) */
const marktUnit = (base, v) => Math.round(base * v / 100) * 100;
X.marktInfo = S => {
  const mk = marktEnsure(S); const idx = {};
  MARKT_K.forEach(k => {
    const hist = mk.hist[k] || []; const v = mk.idx[k];
    const prev1 = hist.length >= 2 ? hist[hist.length - 2].v : v;
    const prev7 = hist.length >= 8 ? hist[hist.length - 8].v : (hist[0] ? hist[0].v : v);
    idx[k] = { v: Math.round(v * 100) / 100, txt: marktTxt(v), n: MARKT_N[k], kauf: marktUnit(MARKT_ASK, v), verk: marktUnit(MARKT_BID, v), d1: Math.round((v - prev1) * 100) / 100, d7: Math.round((v - prev7) * 100) / 100 };
  });
  const hist = {}; MARKT_K.forEach(k => { hist[k] = (mk.hist[k] || []).slice(-60); });
  return { idx, hist, pos: Object.assign({}, mk.pos), cd: Math.max(0, (mk.cd || 0) - S.day), ask: MARKT_ASK, bid: MARKT_BID };
};

X.marktKauf = (S, k, n) => {
  if (!MARKT_K.includes(k)) return { ok: false, msg: 'Unbekanntes Gut.' };
  n = Math.max(1, Math.min(6, Math.floor(n || 1)));
  const mk = marktEnsure(S); const p = S.player;
  if ((mk.cd || 0) > S.day) return { ok: false, msg: 'Markt noch ' + (mk.cd - S.day) + ' Tage gesperrt.' };
  if ((mk.pos[k] || 0) + n > 12) return { ok: false, msg: 'Maximal 12 Einheiten je Gut.' };
  const unit = marktUnit(MARKT_ASK, mk.idx[k]);
  const cost = unit * n;
  if (!p.sandbox && (p.cash || 0) < cost) return { ok: false, msg: 'Paten-Kasse reicht nicht: ' + money$(cost) };
  if (!p.sandbox) { const Px = PX(); if (Px && Px.cashAdd) Px.cashAdd(S, -cost, 'Schwarzmarkt: ' + MARKT_N[k]); else p.cash -= cost; }
  mk.pos[k] = (mk.pos[k] || 0) + n;
  mk.shock[k] = (mk.shock[k] || 0) + 0.055 * n;
  mk.cd = S.day + 2;
  spurAdd(S, Math.min(3, 1 + Math.floor(n / 2)), 'Schwarzmarkt-Spekulation');
  S.stats.markt.buy++; S.stats.markt.vol += cost;
  return { ok: true, msg: n + '× ' + MARKT_N[k] + ' für ' + money$(cost) + ' eingelagert.', cost };
};

X.marktVerkauf = (S, k, n) => {
  if (!MARKT_K.includes(k)) return { ok: false, msg: 'Unbekanntes Gut.' };
  const mk = marktEnsure(S); n = Math.max(1, Math.min(mk.pos[k] || 0, Math.floor(n || 1)));
  if (!n) return { ok: false, msg: 'Keine Position in ' + MARKT_N[k] + '.' };
  if ((mk.cd || 0) > S.day) return { ok: false, msg: 'Markt noch ' + (mk.cd - S.day) + ' Tage gesperrt.' };
  const unit = marktUnit(MARKT_BID, mk.idx[k]);
  const gain = unit * n;
  mk.pos[k] -= n;
  mk.shock[k] = (mk.shock[k] || 0) - 0.05 * n;
  mk.cd = S.day + 2;
  const Px = PX(); if (Px && Px.cashAdd) Px.cashAdd(S, gain, 'Schwarzmarkt-Verkauf: ' + MARKT_N[k]); else S.player.cash = (S.player.cash || 0) + gain;
  spurAdd(S, 0.5 * n, null);
  S.stats.markt.sell++; S.stats.markt.vol += gain;
  return { ok: true, msg: n + '× ' + MARKT_N[k] + ' verkauft für ' + money$(gain) + '.', gain };
};

function marktDaily(S) {
  const mk = marktEnsure(S);
  const wars = activeWars(S).length;
  const al = alive(S);
  const heat = al.reduce((s, g) => s + (g.heat || 0), 0) / Math.max(1, al.length);
  const drugs = S.cells.filter(c => c.drug && c.drug >= S.day).length;
  const hafen = S.cells.filter(c => c.type === 'hafen' && c.owner >= 0).length;
  const cv = ((S.cv && S.cv.hist) || []).filter(h => S.day - h.d <= 3).length;
  const coups = (S.hs && S.hs.list || []).length + ((S.stats && S.stats.hs && S.stats.hs.done) || 0) * 0.01;

  const base = {
    waffen: { sup: 0.42 + hafen * 0.012, dem: 0.4 + wars * 0.05 + heat / 180 },
    fahrzeuge: { sup: 0.42 + cv * 0.02, dem: 0.4 + wars * 0.025 + heat / 220 },
    ausruestung: { sup: 0.42, dem: 0.38 + coups * 0.03 + heat / 200 },
    chrom: { sup: 0.42, dem: 0.38 + (S.stats && S.stats.chrom ? S.stats.chrom * 0.008 : 0) + heat / 280 },
    drogen: { sup: 0.4 + drugs * 0.01, dem: 0.4 + (100 - heat) / 350 },
    daten: { sup: 0.42, dem: 0.38 + wars * 0.015 }
  };

  MARKT_K.forEach(k => {
    const b = base[k]; let v = mk.idx[k];
    const imb = (b.dem - b.sup) + (mk.shock[k] || 0);
    v += 0.022 * imb + rr(S, -0.012, 0.012);
    /* Mean-Reversion Richtung 1.0, damit Ø im Band ~0.9–1.2 bleibt */
    v += (1 - v) * 0.02;
    v = clamp(v, 0.55, 1.75);
    mk.idx[k] = Math.round(v * 1000) / 1000;
    mk.shock[k] = (mk.shock[k] || 0) * 0.85;
    const H = mk.hist[k]; H.push({ d: S.day, v: mk.idx[k] });
    while (H.length > 60) H.shift();
  });
}

/* ---------- Tageslauf ---------- */
X.daily = S => {
  ensure(S);
  spurDaily(S);
  kriseDaily(S);
  planDaily(S);
  ratDaily(S);
  ringDaily(S);
  hookPromote(S);
  aufDaily(S);
  baumDaily(S);
  marktDaily(S);
  /* Kodex: Furcht5 → kürzere Krisen-CD */
  const M = S.macht;
  if (kodexHas(S, 'furcht5') && M.spur.cdKrise > S.day + 30) M.spur.cdKrise = S.day + 30;
  /* Baum: Spur baut schneller ab */
  const sd = X.baumBonus(S, 'spurDrop') || 1;
  if (sd > 1 && S.player && S.player.spur > 0) S.player.spur = Math.max(0, Math.round((S.player.spur - (sd - 1) * 0.6) * 10) / 10);
};

/* useTool-Hook: Pläne umleiten */
X.wrapUseTool = (S, id, a, fallback) => {
  ensure(S);
  if (S.player && S.player.low && S.player.low > S.day && X.isPlan(id)) return { ok: false, msg: 'Du bist untergetaucht – keine Pläne und schweren Werkzeuge.' };
  /* Plan nur mit echten Agenten oder plan:1 – leeres agents:[] zählt nicht (sonst Coups/Tests hängen) */
  if (X.isPlan(id) && a && ((a.agents && a.agents.length) || a.plan)) { const r = planStart(S, id, a); if (r != null) return r; }
  /* Kodex-Effekte auf leichte Werkzeuge */
  const r = fallback(S, id, a);
  if (r && r.ok) {
    if (kodexHas(S, 'ehre1') && (id === 'anschlag' || id === 'flagge' || id === 'mord')) alive(S).forEach(g => { if (g.trib) g.trib.loy = clamp((g.trib.loy || 50) - 0.5, 0, 100); });
    /* Aktiver Zuschlag: ein Teil der Wirkung sickert in die Paten-Kasse */
    if (PX() && PX().cashAdd && !S.player.sandbox) {
      const tip = id === 'geld' || !(r.cost > 0) ? 0 : Math.round(Math.min(r.cost * 0.22, 14000) / 100) * 100;
      if (tip > 0 && rnd(S) < 0.7) PX().cashAdd(S, tip, 'Anteil aus Eingriff');
    }
  }
  return r;
};

return X;
}
const API = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.NS_MACHT = API;
})(typeof window !== 'undefined' ? window : globalThis);
