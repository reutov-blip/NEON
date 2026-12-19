// v0.6 Validierung: Orte einzigartig (Name stadtweit, Typ je Bezirk, Bild), Ort/Feld-Typ passend, Geschäfte passend, Reviere/HQs eigenes Bild
const SIM = require('../web/sim.js'); const fs = require('fs'); const path = require('path');
let fails = 0; const err = m => { fails++; if (fails < 40) console.log('  FEHLER', m); };
const seeds = +(process.argv[2] || 20), days = +(process.argv[3] || 120); const st = { orte: 0, bloecke: 0, blkImg: 0, ohneBild: 0, biz: 0, rev: 0, hq: 0, imgs: new Set() };
for (let s = 1; s <= seeds; s++) {
  const S = SIM.newGame(s * 7919);
  const check = (tag) => {
    const names = {}, imgs = {}, qk = {};
    S.cells.forEach(c => {
      if (!c.poi) { if (SIM.capturable(c)) err(`${tag}: Feld ohne Ort ${c.x},${c.y}`); return; }
      const nm = SIM.poiName(c); if (names[nm]) err(`${tag}: Name doppelt: ${nm}`); names[nm] = 1;
      if (c.poi.blk) { st.bloecke++; if (!c.poi.img) { st.ohneBild++; return; } st.blkImg++; st.imgs.add(c.poi.k);
        if (imgs[c.poi.k]) err(`${tag}: Blockbild doppelt: ${c.poi.k} (${nm} / ${imgs[c.poi.k]})`); imgs[c.poi.k] = nm;
        if (!fs.existsSync(path.join(__dirname, '../web/img/blk/' + c.poi.k + '.webp'))) err(`Blockbild fehlt: ${c.poi.k}.webp`);
        const B = SIM.BLK_IDX[c.poi.k]; if (!B) err(`${tag}: unbekanntes Blockmotiv ${c.poi.k}`); else if ((B.sub === 'wohn' || B.sub === 'markt' || B.sub === 'club') ? !['wohn', 'markt', 'club'].includes(c.type) : B.sub !== c.type) err(`${tag}: Motiv ${B.typ} (${B.sub}) passt nicht auf Feldtyp ${c.type}`);
        return; }
      if (c.type === 'wald') return;
      st.orte++; const im = c.poi.k; st.imgs.add(im); if (c.type === 'revier') st.rev++; if (c.hqi != null) st.hq++;
      if (imgs[im]) err(`${tag}: Bild doppelt: ${im} (${nm} / ${imgs[im]})`); imgs[im] = nm;
      const key = c.q + '|' + c.poi.k; if (qk[key]) err(`${tag}: Typ doppelt im Bezirk: ${key}`); qk[key] = 1;
      if (!fs.existsSync(path.join(__dirname, '../web/img/poi/' + im + '.webp'))) err(`Bild fehlt: ${im}.webp`);
      const d = SIM.POI_IDX[c.poi.k]; if (!d) err(`${tag}: unbekannter Ort ${c.poi.k}`); else if (!d.lm && d.t && !d.t.includes(c.type)) err(`${tag}: ${d.n} passt nicht auf Feldtyp ${c.type} (${c.q})`);
    });
    SIM.alive(S).forEach(g => (g.biz || []).forEach(b => { st.biz++; const c = SIM.cell(S, b.x, b.y); const B = SIM.BIZ[b.k]; if (!c) return;
      if (B.hq) { if (c.x !== g.hq[0] || c.y !== g.hq[1]) err(`${tag}: HQ-Geschäft nicht am HQ`); return; }
      if (B.on && c.type !== B.on) err(`${tag}: ${B.name} auf Feldtyp ${c.type}`);
      if (!SIM.bizFits(c, b.k)) err(`${tag}: Geschäft „${B.name}“ passt nicht zu ${SIM.poiName(c)}`); }));
  };
  check('Seed ' + s + ' Start');
  for (let d = 0; d < days; d++) SIM.tick(S);
  check('Seed ' + s + ' Tag ' + days);
}
console.log(`Seeds: ${seeds} × ${days} Tage · Orte mit Bild: ${st.orte} · Straßenblöcke: ${st.bloecke} (mit eigenem Bild: ${st.blkImg}, ohne: ${st.ohneBild}) · Reviere: ${st.rev} · HQs: ${st.hq} · Geschäfte geprüft: ${st.biz} · verschiedene Bilder: ${st.imgs.size} · Fehler: ${fails}`);
if (st.ohneBild) err('Straßenblöcke ohne Bild: ' + st.ohneBild);
console.log('Blockmotive gesamt:', Object.keys(SIM.BLK_IDX).length, '· Dateien:', fs.readdirSync(path.join(__dirname, '../web/img/blk')).length, '· Fehler:', fails);
process.exit(fails ? 1 : 0);
