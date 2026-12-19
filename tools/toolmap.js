// Mega 2.6 (pate.js): Die Gott-Werkzeuge sind zu 30 Werkzeugen mit Optionen zusammengefasst (tmp/verbessern/mega/WERKZEUGE.md).
// Tests rufen die alten Effekte jetzt über den NEUEN Weg auf: Werkzeug-ID + opt; nötige Kontakte (S.pate.kontakte) werden wie im Spiel gekauft-geschaltet.
module.exports = function (SIM) {
  const MAP = {}; SIM.TOOLS.forEach(t => (t.opts || []).forEach(o => { if (o.old && !MAP[o.old]) MAP[o.old] = { id: t.id, opt: o.k, kon: o.kon || t.kontakt || null, fields: o.fields || t.fields }; }));
  const grant = (S, kon) => { if (!kon) return; if (SIM.pateEnsure) SIM.pateEnsure(S); if (!S.pate) return; S.pate.kontakte = S.pate.kontakte || {}; if (!S.pate.kontakte[kon]) S.pate.kontakte[kon] = { since: S.day, fee: 0 }; };
  const rich = S => { if (S.player && typeof S.player.cash === 'number' && S.player.cash < 5e6) S.player.cash = 5e6; };
  const use = (S, old, a) => { const m = MAP[old]; if (!m) return SIM.useTool(S, old, a); grant(S, m.kon); rich(S); return SIM.useTool(S, m.id, Object.assign({}, a, { opt: m.opt })); };
  const state = (S, old, a) => { const m = MAP[old]; if (!m) return SIM.toolState(S, old, a); grant(S, m.kon); return SIM.toolState(S, m.id, Object.assign({}, a, { opt: m.opt })); };
  return { MAP, use, state, grant, rich };
};
