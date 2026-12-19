/* NEON/SYNDIKAT v1.4 „Schwarzmarkt-Update“: Waffen-Katalog (Kategorien, Modelle, Varianten, Seltenheit), Besitz je Mitglied,
   Händler-Netzwerk mit Vertrauen 1–5, Händler-Aufträge, Exklusivität, Legenden (Geheimangebot, Auktion, Militärdepot-Coup).
   Wird von sim.js installiert (install(I)) – läuft in Node und im Browser. Alle Boni moderat, Meldungen nur über echte Ereignisse. */
(function (root) {
function install(I) {
const { rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, gLvl, activeWars, addTen, injure, jail, ARM, ARM_ALL, ARM_W, armAdd, armSync, TREAS, armLegOf, armLegGive, T } = I;
const M = {};
const st = S => S.stats.mk || (S.stats.mk = {});
const inc = (S, k, n) => { const v = st(S); v[k] = (v[k] || 0) + (n || 1); };
const PATF = () => (I.patF ? I.patF() : null);

/* ===================== Seltenheit ===================== */
const RAR = [['Gewöhnlich', '#9aa0ad'], ['Selten', '#4da3ff'], ['Sehr selten', '#b46bff'], ['Legendär', '#ffc23d']];
const RAR_F = [1, 1.18, 1.33]; /* Bonus-Faktor auf den Kampf-/Ausrüstungswert */
const RAR_P = [1, 2.6, 6.5];   /* Preis-Faktor – steil */
M.RAR = RAR; M.RAR_F = RAR_F; M.RAR_P = RAR_P;

/* ===================== Kategorien ===================== */
const CATS = [
  ['pistolen', 'Pistolen', 'target', ['pistole', 'revolver']], ['mps', 'Maschinenpistolen', 'zap', ['mp']], ['sturm', 'Sturmgewehre', 'swords', ['sturm']],
  ['schrot', 'Schrotflinten', 'shield-half', ['schrot']], ['sniper', 'Scharfschützen', 'crosshair', ['sniper']], ['schwer', 'Schwere Waffen', 'flame', ['mg']],
  ['nah', 'Nahkampf', 'sword', ['klinge']], ['spreng', 'Sprengstoff', 'bomb', ['spreng']], ['weste', 'Schutzwesten & Schilde', 'shield', ['weste']],
  ['fahrzeug', 'Fahrzeuge', 'car', ['fahrzeug']], ['funk', 'Funk & Abhörtechnik', 'radio', ['funk']], ['tech', 'Störsender & Tech', 'cpu', ['tech']],
  ['medkit', 'Medkits', 'bandage', ['medkit']], ['tarnung', 'Tarnung', 'eye-off', ['tarnung']]];
M.CATS = CATS;

/* ===================== Varianten / Modifikationen ===================== */
const VAR = {
  std: { n: 'Standard', b: 0, p: 1, lv: 1 },
  mag: { n: 'erweitertes Magazin', b: 0.04, p: 1.25, lv: 2 },
  rd: { n: 'Leuchtpunktvisier', b: 0.03, p: 1.2, lv: 2 },
  neon: { n: 'Neon-Lackierung', b: 0.01, p: 1.15, lv: 2, d: 'Sieht gefährlich aus. Ruf zählt auf der Straße.' },
  kurz: { n: 'kurzer Lauf', b: 0.02, p: 1.1, lv: 2 },
  nagel: { n: 'mit Nägeln', b: 0.04, p: 1.1, lv: 2 },
  sd: { n: 'mit Schalldämpfer', b: 0.03, p: 1.45, lv: 3, perk: 'leise' },
  zf: { n: 'mit Zielfernrohr', b: 0.05, p: 1.4, lv: 3 },
  plat: { n: 'mit Keramikplatten', b: 0.06, p: 1.5, lv: 3 },
  gold: { n: 'vergoldet', b: 0.02, p: 2.2, lv: 3, d: 'Protzig. Bringt Respekt, aber keine Treffer.' }
};
M.VAR = VAR;

/* ===================== Perks (klein, je ein Effekt) ===================== */
const PERK = {
  leise: ['Leise', 'Waffen-Hitze der Gang sinkt deutlich.'],
  praez: ['Präzise', 'Anschläge und Coup-Schützen etwas treffsicherer.'],
  raid: ['Überfall', 'Konvoi-Überfälle gelingen etwas leichter.'],
  def: ['Bollwerk', 'Verteidigung im Revier spürbar stärker.'],
  coup: ['Coup-Werkzeug', 'Coups gelingen etwas leichter.'],
  spy: ['Aufklärung', 'Konvois etwas besser gewarnt, Spitzel schneller enttarnt.'],
  schutz: ['Panzerung', 'Spürbar weniger Verluste im Kampf.'],
  heal: ['Heilung', 'Spürbar mehr Verwundete werden gerettet.'],
  tarn: ['Unsichtbar', 'Weniger Hitze und weniger Beschlagnahmen (bis −0,15 Hitze/Tag).'],
  /* Update 2 (Punkt 24): Perks der neuen Waffen aus fahrzeuge.js */
  protz: ['Protz', 'Macht Eindruck: Ansehen der Gang steigt langsam (bis +0,05/Tag), die Polizei schaut genauer hin (bis +0,04 Hitze/Tag).'],
  chrom: ['Chrom', 'Implantat-Kit: Ein Ripperdoc setzt es einem Kader oder Vollstrecker ein (nur 5.000 $ Einbau statt Klinikpreis). Chrom-Last steigt – Psychose-Gefahr.']
};
M.PERK = PERK;
/* Sichere Abfrage: unbekannte Perks liefern [Name, ''] statt undefined */
M.perkInfo = p => (p && Object.prototype.hasOwnProperty.call(PERK, p) ? PERK[p] : [p ? String(p) : '', '']);

/* ===================== Modelle =====================
   [id, Typ, Name, Seltenheit 0–2, Preis-Faktor, Perk, Beschreibung, Varianten] */
const MODELS = [
  /* Pistolen */
  ['p20', 'pistole', 'P20 „Straßenkönig“', 0, 1, null, 'Die Pistole der Straße. Zuverlässig, billig, überall zu haben.', ['std', 'mag', 'sd', 'neon']],
  ['kobra9', 'pistole', 'Kobra 9', 0, 1.1, null, 'Polymer-Pistole aus dem Container. Hält mehr aus, als sie kostet.', ['std', 'mag', 'rd']],
  ['rev38', 'revolver', 'Revolver .38 „Alte Schule“', 0, 1, null, 'Sechs Schuss, keine Hülsen am Tatort.', ['std', 'kurz', 'gold']],
  ['viper', 'pistole', 'Neon-Viper', 1, 1, null, 'Leichte Taktik-Pistole mit Leuchtvisier – Liebling der jungen Vollstrecker.', ['std', 'mag', 'neon', 'sd']],
  ['vx9', 'pistole', 'VX-9 Taktik', 1, 1.1, 'raid', 'Schnell gezogen, schnell leer – gebaut für Überfälle.', ['std', 'rd', 'sd']],
  ['magnum', 'revolver', 'Magnum .44 „Donnerschlag“', 1, 1.2, 'def', 'Ein Schuss, und die Tür ist zu. Für Leute, die ihr Revier halten.', ['std', 'zf', 'gold']],
  ['smart', 'pistole', 'Smart-Pistole „Zielchip“', 2, 1, 'praez', 'Ein Chip im Griff korrigiert jeden Schuss. Verfehlt fast nie.', ['std', 'sd']],
  ['railp', 'pistole', 'Rail-Pistole „Funke“', 2, 1.15, 'def', 'Magnetisch beschleunigte Nadeln. Durchschlägt Westen, ohne Knall.', ['std']],
  /* MPs */
  ['wespe', 'mp', 'Wespe-MP', 0, 1, null, 'Klein, laut, billig. Die MP für den ersten großen Auftrag.', ['std', 'mag']],
  ['ratter', 'mp', 'Ratter 45', 0, 1.1, null, 'Schwer, aber unverwüstlich.', ['std', 'mag', 'rd']],
  ['fluester', 'mp', 'Flüster-MP „Stille Nacht“', 1, 1, 'leise', 'Integrierter Schalldämpfer. Die Nachbarn schlafen weiter.', ['std', 'mag']],
  ['vektor', 'mp', 'Vektor-K „Kugelregen“', 1, 1.15, 'raid', 'Rückstoßarm, irre Feuerrate. Macht Konvoi-Eskorten nervös.', ['std', 'rd', 'sd']],
  ['synapse', 'mp', 'Neuro-MP „Synapse“', 2, 1, 'raid', 'Gekoppelt an ein Neuro-Implantat: Der Schütze denkt, die MP trifft.', ['std', 'sd']],
  /* Sturmgewehre */
  ['kalasch', 'sturm', 'Kalasch-Nachbau', 0, 0.8, null, 'Ein Nachbau aus einer Hinterhof-Werkstatt. Schießt – meistens.', ['std', 'mag']],
  ['g77', 'sturm', 'G-77 Bullpup', 1, 1, null, 'Kompakt genug für den Kofferraum, stark genug für den Krieg.', ['std', 'rd', 'zf', 'sd']],
  ['stahlwolf', 'sturm', 'Stahlwolf AR', 1, 1.1, 'def', 'Schwerer Lauf, Zweibein. Hält jede Straßenecke.', ['std', 'mag', 'rd']],
  ['blitz', 'sturm', 'Gauss-Karabiner „Blitz“', 2, 1, 'praez', 'Elektromagnetischer Karabiner. Kein Mündungsfeuer, keine Gnade.', ['std', 'zf']],
  ['schwarm', 'sturm', 'Smart-Gewehr „Schwarm“', 2, 1.1, 'raid', 'Lenkgeschosse, die um Ecken fliegen. Militärprototyp.', ['std']],
  /* Schrotflinten */
  ['pump', 'schrot', 'Pump-Flinte „Türöffner“', 0, 1, null, 'Öffnet jede Tür. Und jedes Gespräch.', ['std', 'kurz']],
  ['saege', 'schrot', 'Abgesägte „Kurzer Prozess“', 0, 0.9, null, 'Passt unter jeden Mantel.', ['std']],
  ['auto12', 'schrot', 'Auto-12 „Rasenmäher“', 1, 1, 'def', 'Vollautomatische Flinte mit Trommelmagazin.', ['std', 'mag']],
  ['drache', 'schrot', 'Drachenatem-Flinte', 1, 1.1, 'raid', 'Brandmunition. Zündet Reifen, Planen und Mut.', ['std']],
  ['gewitter', 'schrot', 'Elektro-Flinte „Gewitter“', 2, 1, 'def', 'Verschießt Hochspannungs-Pellets. Wer getroffen wird, steht nicht mehr auf.', ['std']],
  /* Scharfschützen */
  ['foerster', 'sniper', 'Jagdbüchse „Förster“', 0, 0.6, null, 'Eigentlich für Wildschweine.', ['std', 'zf']],
  ['habicht', 'sniper', 'Präzisionsgewehr „Habicht“', 1, 1, 'praez', 'Tausend Meter, ein Atemzug.', ['std', 'sd', 'zf']],
  ['brecher', 'sniper', 'Anti-Material-Gewehr „Brecher“', 2, 1, 'def', 'Durchschlägt Motorblöcke und Hauswände.', ['std']],
  ['railgun', 'sniper', 'Gauss-Gewehr „Railgun“', 2, 1.2, 'praez', 'Ein Projektil mit dreifacher Schallgeschwindigkeit. Lautlos bis zum Einschlag.', ['std', 'sd']],
  /* Schwere Waffen */
  ['maeher', 'mg', 'Stellungs-MG „Mähdrescher“', 1, 1, 'def', 'Aufs Dach gestellt, hält es eine ganze Straße frei.', ['std']],
  ['zwerg', 'mg', 'Granatwerfer „Gartenzwerg“', 1, 1.1, 'raid', 'Sechs Schuss Revolver-Granatwerfer. Konvois mögen ihn nicht.', ['std']],
  ['kreissaege', 'mg', 'Minigun „Kreissäge“', 2, 1, 'def', 'Sechs Läufe, 3.000 Schuss pro Minute. Braucht zwei Träger.', ['std']],
  /* Nahkampf */
  ['brecheisen', 'klinge', 'Brecheisen', 0, 0.8, null, 'Werkzeug und Argument in einem.', ['std']],
  ['butterfly', 'klinge', 'Butterfly-Messer', 0, 1, null, 'Schnell auf, schnell zu.', ['std', 'neon']],
  ['ueberzeuger', 'klinge', 'Baseballschläger „Überzeuger“', 0, 0.9, null, 'Hat schon viele Schulden eingetrieben.', ['std', 'nagel']],
  ['machete', 'klinge', 'Machete „Zuckerrohr“', 1, 1, null, 'Breit, schwer, furchteinflößend.', ['std']],
  ['zitteraal', 'klinge', 'Elektro-Schlagstock „Zitteraal“', 1, 1.1, 'leise', 'Lautlos, keine Kugeln, keine Spuren.', ['std']],
  ['mono', 'klinge', 'Mono-Katana „Mondschnitt“', 2, 1, 'praez', 'Eine monomolekulare Schneide. Schneidet Stahl wie Papier.', ['std']],
  /* Sprengstoff */
  ['rohr', 'spreng', 'Selbstbau-Rohrbombe', 0, 0.5, null, 'Bastelstunde im Keller. Unberechenbar.', ['std']],
  ['molotow', 'spreng', 'Molotow-Kiste', 0, 0.4, null, 'Zwölf Flaschen, ein Feuerzeug.', ['std']],
  ['c4', 'spreng', 'Plastiksprengstoff C4', 1, 1, 'coup', 'Knetbar, stabil, für jede Tresortür.', ['std']],
  ['emp', 'spreng', 'EMP-Granaten', 1, 1.1, 'coup', 'Legen Alarmanlagen, Kameras und Funk für Minuten lahm.', ['std']],
  ['thermit', 'spreng', 'Thermit-Ladung „Tresorknacker“', 2, 1, 'coup', 'Brennt sich durch zehn Zentimeter Stahl.', ['std']],
  /* Schutzwesten & Schilde */
  ['weste1', 'weste', 'Einfache Schutzweste', 0, 1, null, 'Hält eine Pistolenkugel. Meistens.', ['std']],
  ['bomber', 'weste', 'Kevlar-Bomberjacke', 0, 1.1, null, 'Sieht aus wie Mode, ist aber Schutz.', ['std', 'neon']],
  ['bollwerk', 'weste', 'Plattenträger „Bollwerk“', 1, 1, 'schutz', 'Militärische Schutzklasse IV.', ['std', 'plat']],
  ['schild', 'weste', 'Ballistischer Schild', 1, 1.1, 'def', 'Mit Sichtfenster. Die erste Reihe geht dahinter in Deckung.', ['std']],
  ['haut', 'weste', 'Nano-Panzerweste „Zweite Haut“', 2, 1, 'schutz', 'Härtet bei Einschlag in Millisekunden aus.', ['std']],
  /* Fahrzeuge – nur als Wert, nie auf der Karte */
  ['flucht', 'fahrzeug', 'Fluchtwagen (gestohlen)', 0, 1, null, 'Kennzeichen getauscht, Motor warm.', ['std']],
  ['baecker', 'fahrzeug', 'Lieferwagen „Bäckerei Krause“', 0, 1.1, null, 'Niemand hält einen Bäckerwagen an.', ['std']],
  ['schwalbe', 'fahrzeug', 'Kurier-Motorrad „Schwalbe“', 1, 1, 'spy', 'Schlängelt sich durch jeden Stau. Späht Routen aus.', ['std', 'neon']],
  ['tuner', 'fahrzeug', 'Getunter Sportwagen „Nachtfalke“', 1, 1.3, 'coup', '600 PS. Hängt jeden Streifenwagen ab.', ['std', 'neon']],
  ['transporter', 'fahrzeug', 'Gepanzerter Transporter', 2, 1, 'raid', 'Ein ausgemusterter Geldtransporter. Rammt jeden Konvoi von der Straße.', ['std']],
  /* Funk & Abhörtechnik */
  ['funk1', 'funk', 'Funkgeräte', 0, 1, null, 'Verschlüsselt? Nein. Aber besser als Handys.', ['std']],
  ['scanner', 'funk', 'Polizeiscanner', 0, 1.2, 'spy', 'Hört mit, wenn die Streife ausrückt.', ['std']],
  ['wanzen', 'funk', 'Wanzen-Set', 1, 1, 'spy', 'Zwölf Wanzen, so groß wie Reiskörner.', ['std']],
  ['ohr', 'funk', 'IMSI-Catcher „Großes Ohr“', 2, 1, 'spy', 'Fängt jedes Handy im Umkreis von 500 Metern.', ['std']],
  /* Störsender & Tech */
  ['jammer', 'tech', 'Handy-Störsender', 0, 1, null, 'Kein Notruf, kein Foto, kein Zeuge.', ['std']],
  ['nachtsicht', 'tech', 'Nachtsichtbrillen', 1, 1, 'raid', 'Die Nacht gehört euch.', ['std']],
  ['libelle', 'tech', 'Drohnen-Späher „Libelle“', 1, 1.1, 'spy', 'Summt über den Dächern und sieht alles.', ['std']],
  ['rucksack', 'tech', 'Störsender-Rucksack', 1, 1.2, 'coup', 'Legt jeden Funk im Block lahm – auch den der Polizei.', ['std']],
  ['deck', 'tech', 'Cyberdeck „Netzläufer“', 2, 1, 'coup', 'Öffnet Türen, Kameras und Tresore übers Netz.', ['std']],
  /* Medkits */
  ['verband', 'medkit', 'Verbandskasten', 0, 1, null, 'Pflaster, Mull, Schnaps.', ['std']],
  ['feldsan', 'medkit', 'Feldsanitäter-Tasche', 1, 1, 'heal', 'Aus Armeebeständen. Mit Morphium.', ['std']],
  ['phoenix', 'medkit', 'Nano-Medkit „Phönix“', 2, 1, 'heal', 'Nanobots schließen Schusswunden in Minuten.', ['std']],
  /* Tarnung */
  ['papiere', 'tarnung', 'Falsche Papiere', 0, 1, null, 'Neuer Name, neues Leben.', ['std']],
  ['maske', 'tarnung', 'Gesichtsmasken „Doppelgänger“', 1, 1, 'tarn', 'Silikonmasken – die Kameras sehen jemand anderen.', ['std']],
  ['uniform', 'tarnung', 'Polizei-Uniformen', 1, 1.1, 'coup', 'Echte Uniformen, echte Marken. Fast.', ['std']],
  ['thermo', 'tarnung', 'Thermo-Tarnmantel', 2, 1, 'tarn', 'Unsichtbar für Wärmebildkameras und Hubschrauber.', ['std']]
];
const MD = {}; MODELS.forEach(([id, k, n, r, pm, perk, d, vars]) => { MD[id] = { id, k, n, r, pm, perk, d, vars }; });
const MT = {}; ARM_ALL.concat(['tech']).forEach(k => { MT[k] = MODELS.filter(m => m[1] === k).map(m => MD[m[0]]).sort((a, b) => a.r - b.r || a.pm - b.pm); });
M.MD = MD; M.MT = MT; M.MODELS = MODELS.map(m => m[0]);
const BASE = {}; Object.keys(MT).forEach(k => { BASE[k] = MT[k][0] ? MT[k][0].id : null; });

const IT = {}; /* Item-Cache je Schlüssel „modell~variante“ */
function item(key) { if (IT[key]) return IT[key]; const [mid, vk0] = String(key).split('~'); const m = MD[mid]; if (!m) return null; const vk = vk0 || 'std'; const v = VAR[vk] || VAR.std;
  const fac = Math.round((RAR_F[m.r] + v.b) * 100) / 100; const price = Math.round(ARM[m.k].p * RAR_P[m.r] * m.pm * v.p / 10) * 10;
  const lv = Math.max(m.r === 0 ? 1 : m.r === 1 ? 3 : 5, v.lv); const perk = m.perk || v.perk || null;
  return (IT[key] = { key: vk === 'std' ? mid : mid + '~' + vk, m, mid, vk, k: m.k, r: m.r, n: m.n + (vk === 'std' ? '' : ' ' + v.n), vn: v.n, fac, price, lv, perk, perks: [m.perk, v.perk].filter(Boolean) }); }
M.item = item;
function keysOf(mid) { const m = MD[mid]; return m ? m.vars.map(v => v === 'std' ? mid : mid + '~' + v) : []; }
M.keysOf = keysOf;

/* ===================== Legenden ===================== */
/* Preise für Angebot/Auktion; Händler, der sie anbieten kann; Perks (zählen dreifach) */
const LEGX = {
  leg_deagle: { p: 220000, dl: 'schieber', perk: 'praez' }, leg_oelung: { p: 210000, dl: 'schieber', perk: 'def' }, leg_prediger: { p: 200000, dl: 'schieber', perk: 'praez' },
  leg_witwe: { p: 280000, dl: 'militaer', perk: 'praez' }, leg_nelke: { p: 240000, dl: 'militaer', perk: 'raid' }, leg_jungfrau: { p: 320000, dl: 'militaer', perk: 'def' },
  leg_tommy: { p: 230000, dl: 'witwe', perk: 'raid' }, leg_uzi: { p: 250000, dl: 'witwe', perk: 'raid' }, leg_schwestern: { p: 210000, dl: 'witwe', perk: 'def' }, leg_katana: { p: 220000, dl: 'witwe', perk: 'praez' }, leg_sarg: { p: 300000, dl: 'witwe', perk: 'schutz' },
  leg_panzer: { p: 500000, dl: 'militaer', perk: 'raid', mil: 1 }, leg_exo: { p: 380000, dl: 'militaer', perk: 'schutz', mil: 1 }, leg_chip: { p: 450000, dl: 'techie', perk: 'def', mil: 1 }
};
M.LEGX = LEGX; M.legName = k => (TREAS[k] ? TREAS[k].name : k);
M.legKnown = (S, k) => !!((S.mk && S.mk.legK || {})[k] || (S.tres || {})[k]);
M.legKnow = (S, k) => { const D = S.mk; if (D) D.legK[k] = D.legK[k] || S.day || 1; };
const legFree = S => Object.keys(LEGX).filter(k => TREAS[k] && !(S.tres || {})[k] && !((S.mk.so || {}).k === k) && !((S.mk.auc || {}).k === k));

/* ===================== Händler ===================== */
const DEAL = {
  schieber: { n: 'Der Straßen-Schieber', dat: 'dem Straßen-Schieber', akk: 'den Straßen-Schieber', who: '„Kalle Kaliber“', i: 'package', col: '#3cff8f', ease: 1.4, rival: 'witwe', types: ['pistole', 'revolver', 'mp', 'schrot', 'klinge', 'weste', 'medkit', 'fahrzeug', 'funk', 'spreng'], maxR: 2,
    d: 'Handfeuerwaffen, MPs und Straßenware. Leicht zu erreichen, verkauft an jeden mit Bargeld.' },
  witwe: { n: 'Die Hafen-Witwe', dat: 'der Hafen-Witwe', akk: 'die Hafen-Witwe', who: '„Mama Ferro“', i: 'anchor', col: '#4da3ff', ease: 1.0, rival: 'schieber', types: ['pistole', 'revolver', 'schrot', 'sturm', 'spreng', 'klinge', 'weste', 'tarnung', 'fahrzeug', 'medkit'], maxR: 2,
    d: 'Schmuggelware aus dem Hafen: Flinten, Gewehre, Sprengstoff, falsche Papiere. Mag Gangs mit Hafen-Geschäften.' },
  militaer: { n: 'Der Ex-Militär-Kontakt', dat: 'dem Ex-Militär-Kontakt', akk: 'den Ex-Militär-Kontakt', who: '„Major a. D. Strelnik“', i: 'shield', col: '#ff9f40', ease: 0.55, rival: 'techie', types: ['pistole', 'sturm', 'sniper', 'mg', 'spreng', 'weste', 'medkit', 'fahrzeug', 'funk'], maxR: 2,
    d: 'Schwere Westen, Sturmgewehre, Scharfschützengewehre, Maschinengewehre – und der gepanzerte Wagen. Verlangt extrem hohes Vertrauen.' },
  techie: { n: 'Der Netrunner', dat: 'dem Netrunner', akk: 'den Netrunner', long: 'Der Techie / Netrunner', who: '„Glitch“', i: 'cpu', col: '#ff2bd6', ease: 0.8, rival: 'militaer', secret: 1, types: ['pistole', 'mp', 'tech', 'funk', 'tarnung', 'weste', 'medkit'], maxR: 2,
    d: 'Geheimer Spezialhändler für High-Tech: Störsender, Drohnen, Cyberdecks – und das Roboter-Chip-Upgrade. Muss erst gefunden werden.' }
};
const DK = Object.keys(DEAL);
DK.forEach(dk => { DEAL[dk].gen = { schieber: 'des Straßen-Schiebers', witwe: 'der Hafen-Witwe', militaer: 'des Ex-Militär-Kontakts', techie: 'des Netrunners' }[dk]; });
M.DEAL = DEAL; M.DK = DK;
const LVN = ['Fremde', 'Bekannte', 'Geschäftspartner', 'Vertraute', 'Blutsbrüder'];
const LV_T = [0, 20, 45, 70, 90];
const LV_P = [1.3, 1.12, 0.9, 0.85, 0.8];
M.LVN = LVN; M.LV_T = LV_T; M.LV_P = LV_P;
M.lvl = t => (t >= 90 ? 5 : t >= 70 ? 4 : t >= 45 ? 3 : t >= 20 ? 2 : 1);
M.LV_D = ['Nur gewöhnliche Ware, deutlich überhöhte Preise.', 'Gewöhnliche Ware mit Aufsätzen, etwas teurer.', 'Seltene Modelle, Schalldämpfer & Spezialvarianten, leichter Rabatt.', 'Alle seltenen Varianten, spürbarer Rabatt, bessere Aufträge.', 'Sehr seltene Modelle, Hinweise und Angebote für Legenden, deutlicher Rabatt.'];
M.trust = (S, dk, gid) => { const D = S.mk; if (!D || !D.t[dk]) return 0; return D.t[dk][gid] || 0; };
M.known = (S, dk, gid) => !DEAL[dk].secret || !!(S.mk && S.mk.disc[gid] && S.mk.disc[gid][dk]);
function addT(S, dk, gid, v, why) { const D = S.mk; const o = D.t[dk]; const a = o[gid] || 0; const b = clamp(a + v, 0, 100); o[gid] = Math.round(b * 10) / 10;
  if (M.lvl(b) > M.lvl(a) && S.gangs[gid]) { inc(S, 'lvUp'); if (M.lvl(b) >= 3) { const g = S.gangs[gid]; (g.armLog = g.armLog || []).push({ d: S.day, t: DEAL[dk].n + ': Vertrauen Stufe ' + M.lvl(b) + ' (' + LVN[M.lvl(b) - 1] + ')' }); if (g.armLog.length > 12) g.armLog.shift(); }
    if (M.lvl(b) === 5 && memOk(S, 'mk5' + dk, 12)) { memSet(S, 'mk5' + dk); log(S, { text: DEAL[dk].n + ' ' + DEAL[dk].who + ' nennt die ' + gname(gid) + ' jetzt „Blutsbrüder“ – ab sofort gibt es dort auch sehr seltene Ware.', type: 'besitz', color: DEAL[dk].col, gangs: [gid], prio: 1 }); } }
  return b - a; }
M.addT = addT;

/* ===================== Modell-Bestand je Gang ===================== */
function mInit(S, g) { const A = armSync(g); const o = {}; Object.keys(MT).forEach(k => { const n = A[k] || 0; if (!n) return; let rare = 0;
    if (MT[k].some(m => m.r === 1)) for (let i = 0; i < n; i++) if (rnd(S) < 0.1) rare++;
    const base = BASE[k]; if (n - rare > 0) o[base] = n - rare; for (let i = 0; i < rare; i++) { const L = MT[k].filter(m => m.r === 1); const m = L[Math.floor(rnd(S) * L.length)]; o[m.id] = (o[m.id] || 0) + 1; } });
  g.armM = o; g.armMv = (g.armMv || 0) + 1; }
function sync(S, g) { if (!g.armM) { mInit(S, g); return g.armM; } const A = armSync(g); const o = g.armM; const sum = {};
  for (const key in o) { if (!(o[key] > 0)) { delete o[key]; continue; } const it = item(key); if (!it) { delete o[key]; continue; } sum[it.k] = (sum[it.k] || 0) + o[key]; }
  let ch = 0; for (const k in MT) { const want = A[k] || 0, have = sum[k] || 0; if (want === have) continue; ch = 1;
    if (want > have) { const b = BASE[k]; if (b) o[b] = (o[b] || 0) + (want - have); }
    else { let n = have - want; while (n > 0) { let best = null, bn = 0; for (const key in o) { if (o[key] > 0 && item(key).k === k && (o[key] > bn || (o[key] === bn && item(key).fac < item(best).fac))) { best = key; bn = o[key]; } } if (!best) break; const t = Math.min(n, Math.max(1, Math.ceil(bn / 3))); o[best] -= t; n -= t; if (o[best] <= 0) delete o[best]; } } }
  if (ch) g.armMv = (g.armMv || 0) + 1; return o; }
M.sync = sync;
function addM(S, g, key, n) { const it = item(key); if (!it || !(n > 0)) return 0; sync(S, g); armAdd(g, it.k, n); g.armM[it.key] = (g.armM[it.key] || 0) + n; g.armMv = (g.armMv || 0) + 1; return n; }
M.addM = addM;
/* Kampfwert-Faktor: Durchschnitt der besten t Stücke eines Typs (moderat: max. ≈ 1,39) */
const QC = new WeakMap();
function typeList(g) { const v = g.armMv || 0; let c = QC.get(g); if (c && c.v === v) return c; const by = {}; const o = g.armM || {};
  for (const key in o) { const it = item(key); if (!it || !(o[key] > 0)) continue; (by[it.k] = by[it.k] || []).push([it.fac, o[key]]); }
  for (const k in by) by[k].sort((a, b) => b[0] - a[0]);
  const pk = {}; for (const key in o) { const it = item(key); if (!it || !(o[key] > 0)) continue; it.perks.forEach(p => { pk[p] = (pk[p] || 0) + o[key]; }); }
  c = { v, by, pk }; QC.set(g, c); return c; }
M.facT = (g, k, t) => { if (!g.armM || t <= 0) return 1; const L = typeList(g).by[k]; if (!L) return 1; let left = t, s = 0; for (const [f, n] of L) { const x = Math.min(left, n); s += x * f; left -= x; if (left <= 0) break; } return (s + Math.max(0, left)) / t; };
M.perk = (S, g, p) => { if (!g || !g.armM) return 0; let n = typeList(g).pk[p] || 0; if (S) armLegOf(S, g.id).forEach(k => { if (LEGX[k] && LEGX[k].perk === p) n += 3; }); return Math.min(1, n / (5 + Math.max(0, g.members) * 0.12)); };
M.eqFac = (g, k) => M.facT(g, k, Math.max(1, (g.arm && g.arm[k]) || 0));

/* ===================== Mitglieder & Ausrüstung ===================== */
const RC = new Map();
function roster(S, g) { const key = S.day + ':' + g.members + ':' + (g.armMv || 0) + ':' + g.leader.cid; const c = RC.get(g.id); if (c && c.key === key && c.S === S) return c.L;
  const lt = new Set(g.lts.map(l => l.cid)); const rk = c => (c.id === g.leader.cid ? 0 : lt.has(c.id) ? 1 : c.post ? 2 : 3);
  const L = chars(S).filter(c => c.gang === g.id && (c.st === 'frei' || c.id === g.leader.cid) && c.st !== 'tot').sort((a, b) => rk(a) - rk(b) || ((a.id * 2654435761) >>> 0) - ((b.id * 2654435761) >>> 0));
  RC.set(g.id, { key, L, S }); return L; }
M.roster = roster;
function expand(S, g, types, cap) { const o = sync(S, g); const L = []; for (const key in o) { const it = item(key); if (!it || !types.includes(it.k)) continue; L.push([key, o[key], it.fac * (ARM[it.k].v || 1)]); }
  L.sort((a, b) => b[2] - a[2]); const out = []; for (const [key, n] of L) { for (let i = 0; i < n && out.length < cap; i++) out.push(key); if (out.length >= cap) break; } return out; }
const WSEQ = ['mg', 'sturm', 'sniper', 'mp', 'schrot', 'revolver', 'pistole', 'klinge'];
const EQS = ['weste', 'fahrzeug', 'funk', 'tech', 'medkit', 'tarnung'];
M.EQS = EQS;
/* Ausrüstung einer Figur: Hauptwaffe, Ausrüstung, Legende */
M.gear = (S, c) => { const g = c && c.gang >= 0 ? S.gangs[c.gang] : null; if (!g || !g.alive || c.st === 'tot') return null; const R = roster(S, g); const i = R.indexOf(c); if (i < 0) return { w: null, eq: [], leg: [] };
  const W = expand(S, g, WSEQ, R.length); const eq = []; EQS.forEach(k => { const E = expand(S, g, [k], R.length); if (i < E.length && k !== 'medkit') eq.push(E[i]); else if (k === 'medkit' && i < E.length && i < 12) eq.push(E[i]); });
  const legs = armLegOf(S, g.id).filter(k => { const t = S.tres[k]; return t.by === c.id || (t.by == null && c.id === g.leader.cid); });
  return { w: i < W.length ? W[i] : null, eq, leg: legs, rank: i }; };
/* Wer besitzt dieses Modell / diese Variante? → [{c, g, key}] */
M.owners = (S, keys, max) => { const out = []; const ks = new Set(keys); alive(S).forEach(g => { const o = sync(S, g); if (!Object.keys(o).some(k => ks.has(k))) return; const R = roster(S, g);
    const types = [...new Set(keys.map(k => item(k).k))]; const isW = types.some(k => WSEQ.includes(k)); const E = expand(S, g, isW ? WSEQ : types, R.length);
    E.forEach((key, i) => { if (ks.has(key) && R[i]) out.push({ c: R[i], g: g.id, key }); });
    const stash = Object.keys(o).filter(k => ks.has(k)).reduce((s, k) => s + o[k], 0) - E.filter(k => ks.has(k)).length; if (stash > 0) out.push({ c: null, g: g.id, n: stash }); });
  return max ? out.slice(0, max) : out; };
M.countAll = (S, keys) => { const ks = new Set(keys); let n = 0; alive(S).forEach(g => { const o = g.armM || {}; ks.forEach(k => { n += o[k] || 0; }); }); return n; };

/* ===================== Händler-Angebote ===================== */
function mkOffers(S, dk) { const D = DEAL[dk]; const P = PATF(); const pool = []; D.types.forEach(k => { if (P && !P.armOk(S, k)) return; (MT[k] || []).forEach(m => keysOf(m.id).forEach(key => pool.push(key))); });
  const take = (pred, n) => { const L = pool.filter(k => pred(item(k))); const out = []; for (let i = 0; i < n && L.length; i++) out.push(L.splice(Math.floor(rnd(S) * L.length), 1)[0]); return out; };
  const pis = take(it => (it.k === 'pistole' || it.k === 'revolver') && it.r === 0, 1).concat(take(it => it.k === 'weste' && it.r === 0, 1)); /* Überschneidung: Pistolen & einfache Westen überall */
  const L = pis.concat(take(it => it.r === 0 && !pis.includes(it.key), 2), take(it => it.r === 1 && it.vk === 'std', 2), take(it => it.r === 1 && it.vk !== 'std', 1), take(it => it.r === 2, 2));
  return [...new Set(L)].map(key => { const it = item(key); const n = it.k === 'sniper' || it.k === 'mg' ? 1 : it.k === 'spreng' || it.k === 'fahrzeug' ? ri(S, 1, 2) : it.k === 'medkit' ? ri(S, 6, 12) : it.r >= 1 ? ri(S, 2, 5) : ri(S, 4, 10); return { key, n, sold: 0 }; }); }
M.price = (S, dk, gid, key, n) => { const it = item(key); const lv = M.lvl(M.trust(S, dk, gid)); const P = PATF(); const am = P && S.gangs[gid] ? P.mul(S, S.gangs[gid], 'arms') : 1; let mm = 1; if (I.mxF) { const MX = I.mxF(); if (MX && MX.marktMul) mm = MX.marktMul(S, 'waffen'); } return Math.round(it.price * (n || 1) * LV_P[lv - 1] * am * mm / 100) * 100; }; /* v1.5 + Phase 3 Marktindex */
M.canBuy = (S, dk, gid, key) => M.known(S, dk, gid) && M.lvl(M.trust(S, dk, gid)) >= item(key).lv;

/* KI: Welcher Händler passt zur Gang? (Eigenschaften, Bedarf, Vertrauen) */
function dealScore(S, g, dk) { if (!M.known(S, dk, g.id)) return -1; const t = T(g); const tr = M.trust(S, dk, g.id); const war = activeWars(S).some(w => w.A.includes(g.id) || w.B.includes(g.id));
  let s = 1 + tr / 30; if (dk === 'schieber') s += (owned(S, g.id).length < 40 ? 0.8 : 0) + (g.money < 60000 ? 0.6 : 0);
  if (dk === 'militaer') s += (war ? 1 : 0) + t.grausam / 120 + (gLvl(g) >= 3 ? 0.4 : -0.4); if (dk === 'techie') s += (t.paranoia || 50) / 110 + t.gier / 200;
  if (dk === 'witwe') s += (I.armHasDeal && I.armHasDeal(S, g) ? 1 : 0) + t.gier / 200; return s * rr(S, 0.75, 1.25); }
function buy(S, g) { const ks = DK.map(dk => [dk, dealScore(S, g, dk)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (!ks.length) return; const dk = ks[0][0];
  const lv = M.lvl(M.trust(S, dk, g.id)); const A = armSync(g); const needW = g.weapons < g.members * 1.15; const war = activeWars(S).some(w => w.A.includes(g.id) || w.B.includes(g.id));
  const offs = (S.mk.off[dk] || []).filter(o => o.sold < 1 && item(o.key).lv <= lv); if (!offs.length) return;
  const wt = o => { const it = item(o.key); const w = !ARM[it.k].eq; let v = (w ? (needW ? 1.6 : 0.8) : (A[it.k] < g.members * 0.15 ? 1.3 : 0.5)) * (1 + it.r * (g.money > 150000 ? 0.8 : 0.2)); if (war && (it.k === 'sturm' || it.k === 'weste' || it.k === 'mg')) v *= 1.5; return v; };
  const cs = offs.filter(o => g.money >= M.price(S, dk, g.id, o.key, o.n) * 1.5); if (!cs.length) return; const tw = cs.reduce((s, o) => s + wt(o), 0); let x = rnd(S) * tw, o = cs[0]; for (const c of cs) { x -= wt(c); if (x <= 0) { o = c; break; } }
  const it = item(o.key); const price = M.price(S, dk, g.id, o.key, o.n); g.money -= price; g.armSp = (g.armSp || 0) + price; led(S, g, DEAL[dk].n + ': ' + o.n + '× ' + it.n, -price); addM(S, g, o.key, o.n); o.sold = 1; o.b = g.id;
  g.heat = clamp(g.heat + (ARM[it.k].eq ? 0 : ARM[it.k].r >= 2 ? 1.5 + it.r : 0.4), 0, 100);
  const gain = Math.min(7, 1.5 + price / 3000) * DEAL[dk].ease; addT(S, dk, g.id, gain); const rv = DEAL[dk].rival; if (rv) addT(S, rv, g.id, -gain * 0.4); /* Exklusivität */
  (g.armLog = g.armLog || []).push({ d: S.day, t: DEAL[dk].n + ': ' + o.n + '× ' + it.n + ' (' + money$(price) + ')' }); if (g.armLog.length > 12) g.armLog.shift();
  inc(S, 'buy'); inc(S, 'buy_' + dk); inc(S, 'spent', price); inc(S, 'r' + it.r); const sa = S.stats.arm || (S.stats.arm = {}); sa.deal = (sa.deal || 0) + 1;
  if (it.r >= 1 && memOk(S, 'mkb' + g.id, 8)) { memSet(S, 'mkb' + g.id); log(S, { text: DEAL[dk].n + ' ' + DEAL[dk].who + ' liefert: Die ' + gname(g.id) + ' kaufen ' + o.n + '× ' + it.n + ' (' + RAR[it.r][0].toLowerCase() + ') für ' + money$(price) + '.', type: 'besitz', color: RAR[it.r][1], gangs: [g.id], prio: 1 }); } }

/* ===================== Händler-Aufträge ===================== */
const QK = {
  schutz: { n: 'Lieferung beschützen', dl: DK, t: (S, q) => '„Beschütze meine Waffenlieferung vor den ' + gname(q.x) + '.“' },
  kiste: { n: 'Militär-Kiste klauen', dl: ['militaer', 'techie', 'witwe'], t: (S, q) => '„Klau mir eine Kiste Militär-Teile aus dem Kasernen-Außenlager.“' },
  schulden: { n: 'Schulden eintreiben', dl: ['schieber', 'witwe'], t: (S, q) => '„Ein Kunde schuldet mir ' + money$(q.m) + '. Treib es ein – die Hälfte gehört euch.“' },
  rivale: { n: 'Konkurrenz ausbremsen', dl: DK, t: (S, q) => '„' + DEAL[DEAL[q.dk].rival].n + ' wildert in meinem Revier. Schneidet die Lieferwege ab.“' }
};
M.QK = QK;
function qStart(S, dk, g) { const D = S.mk; const ks = Object.keys(QK).filter(k => QK[k].dl.includes(dk) && (k !== 'rivale' || DEAL[dk].rival)); const k = pick(S, ks);
  const q = { id: (D.qid = (D.qid || 0) + 1), k, dk, g: g.id, d: S.day, end: S.day + ri(S, 2, 4) };
  if (k === 'schutz') { const foes = alive(S).filter(o => o.id !== g.id).sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op); if (!foes.length) return; q.x = foes[Math.floor(rnd(S) * Math.min(3, foes.length))].id; }
  if (k === 'schulden') q.m = ri(S, 4, 12) * 1000;
  q.txt = QK[k].t(S, q); D.q.push(q); inc(S, 'qStart'); }
function qEnd(S, q) { const g = S.gangs[q.g]; const D = DEAL[q.dk]; q.done = S.day; if (!g || !g.alive) { q.res = 'aus'; return; } const tr = M.trust(S, q.dk, g.id); let ok = false, txt = '';
  const crew = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role !== 'boss');
  if (q.k === 'schutz') { const x = S.gangs[q.x]; const sa = strength(g), sb = x && x.alive ? strength(x) : 1; ok = rnd(S) < clamp(0.45 + (sa / (sa + sb) - 0.5) * 0.9, 0.25, 0.85);
    if (ok) { const m = ri(S, 3, 8) * 1000; g.money += m; led(S, g, 'Auftrag ' + D.n + ': Lieferung beschützt', m); txt = 'Die ' + gname(g.id) + ' bringen die Waffenlieferung ' + D.gen + ' sicher durch – die ' + gname(q.x) + ' gehen leer aus. ' + money$(m) + ' Belohnung.'; if (x && x.alive) addTen(S, g.id, x.id, 4); }
    else { const n = ri(S, 2, 4); if (x && x.alive) { addM(S, x, pick(S, keysOf('kalasch').concat(keysOf('wespe'))), n); addTen(S, g.id, x.id, 8); } g.respect = clamp(g.respect - 1, 0, 100); txt = 'Hinterhalt: Die ' + gname(q.x) + ' schnappen den ' + gname(g.id) + ' die Waffenlieferung ' + D.gen + ' weg (' + n + ' Waffen).'; } }
  else if (q.k === 'kiste') { ok = rnd(S) < 0.5 + Math.min(0.2, crew.length / 400) + M.perk(S, g, 'coup') * 0.1;
    if (ok) { const key = q.dk === 'techie' ? pick(S, ['nachtsicht', 'libelle', 'rucksack', 'emp']) : pick(S, ['g77', 'stahlwolf', 'bollwerk', 'c4', 'emp']); const n = item(key).k === 'spreng' ? 1 : ri(S, 1, 3); addM(S, g, key, n); g.heat = clamp(g.heat + 4, 0, 100); txt = 'Einbruch im Kasernen-Außenlager: Die ' + gname(g.id) + ' holen für ' + D.akk + ' eine Kiste Militär-Teile – und behalten ' + n + '× ' + item(key).n + '.'; }
    else { const c = crew.length ? pick(S, crew) : null; g.heat = clamp(g.heat + 8, 0, 100); if (c && rnd(S) < 0.5 && jail(S, c, ri(S, 20, 50), 'Einbruch in ein Militärlager') !== false) txt = 'Alarm im Kasernen-Außenlager: „' + c.nick + '“ (' + gname(g.id) + ') wird beim Kisten-Klau für ' + D.akk + ' gefasst.'; else { if (c) injure(S, c, ri(S, 4, 10), 'beim Einbruch in ein Militärlager angeschossen'); txt = 'Alarm im Kasernen-Außenlager: Die ' + gname(g.id) + ' müssen ohne Kiste fliehen' + (c ? ', „' + c.nick + '“ ist verletzt' : '') + '.'; } } }
  else if (q.k === 'schulden') { ok = rnd(S) < 0.72; if (ok) { const m = Math.round(q.m / 2); g.money += m; led(S, g, 'Auftrag ' + D.n + ': Schulden eingetrieben', m); txt = 'Die ' + gname(g.id) + ' treiben für ' + D.akk + ' ' + money$(q.m) + ' Schulden ein und behalten die Hälfte.'; }
    else { const c = crew.length ? pick(S, crew) : null; if (c) injure(S, c, ri(S, 3, 8), 'beim Schuldeneintreiben verprügelt'); txt = 'Der Schuldner ' + D.gen + ' hatte Freunde: Die ' + gname(g.id) + ' kommen mit leeren Händen zurück' + (c ? ', „' + c.nick + '“ im Krankenhaus' : '') + '.'; } }
  else { ok = rnd(S) < 0.6; if (ok) { addT(S, D.rival, g.id, -10); g.heat = clamp(g.heat + 2, 0, 100); txt = 'Die ' + gname(g.id) + ' kappen im Auftrag ' + D.gen + ' die Lieferwege ' + DEAL[D.rival].gen + '. Dort sind sie jetzt nicht mehr gern gesehen.'; }
    else txt = 'Die ' + gname(g.id) + ' sollen ' + DEAL[D.rival].akk + ' ausbremsen – doch der war gewarnt.'; }
  q.res = ok ? 'ok' : 'fail'; addT(S, q.dk, g.id, ok ? (q.k === 'kiste' ? 15 : 12) * (0.7 + D.ease * 0.3) : -4); inc(S, ok ? 'qOk' : 'qFail');
  q.txt2 = txt; (g.armLog = g.armLog || []).push({ d: S.day, t: 'Auftrag ' + D.n + ': ' + QK[q.k].n + (ok ? ' – erledigt' : ' – gescheitert') }); if (g.armLog.length > 12) g.armLog.shift();
  if (memOk(S, 'mkq' + g.id, 5)) { memSet(S, 'mkq' + g.id); log(S, { text: txt, type: q.k === 'schutz' && !ok ? 'kampf' : 'besitz', color: D.col, gangs: [g.id].concat(q.x != null ? [q.x] : []), prio: 1 }); } }

/* ===================== Geheimangebot & Auktion ===================== */
function legPrice(k) { return (LEGX[k] || {}).p || 220000; }
/* Auktions-Los: Legende (A.k) oder Posten sehr seltener Ware (A.lot) */
function aucName(A) { return A.lot ? A.lot.n + '× ' + item(A.lot.key).n : TREAS[A.k].name; }
function aucVal(A) { return A.lot ? A.lot.v : legPrice(A.k); }
M.aucName = aucName;
function lotMake(S, dk) { const ks = []; DEAL[dk].types.forEach(t => (MT[t] || []).forEach(m => { if (m.r === 2) ks.push(m.id + '~std'); })); if (!ks.length) return null; const key = pick(S, ks); const n = ri(S, 4, 9); return { key, n, v: Math.round(item(key).price * n * 0.95 / 5000) * 5000 }; }
function lotBidders(S) { return alive(S).filter(g => Object.keys(DEAL).some(dk => M.known(S, dk, g.id) && M.lvl(M.trust(S, dk, g.id)) >= 3)); }
function secretDaily(S) { const D = S.mk; const al = alive(S);
  if (D.so) { const so = D.so; const cs = al.filter(g => M.lvl(M.trust(S, so.dk, g.id)) >= 5 && g.money >= so.p * 1.15 && !legFull(S, g)).sort((a, b) => b.money - a.money);
    if (cs.length && rnd(S) < 0.6) { const g = cs[0]; g.money -= so.p; led(S, g, 'Geheimangebot ' + DEAL[so.dk].n + ': ' + TREAS[so.k].name, -so.p); D.so = null; inc(S, 'soSold'); armLegGive(S, g, so.k, 'legen bei ' + DEAL[so.dk].dat + ' als Erste ' + money$(so.p) + ' auf den Tisch und bekommen'); D.lh.push({ d: S.day, k: so.k, g: g.id, how: 'Geheimangebot', p: so.p }); return; }
    if (S.day >= so.until) { D.so = null; inc(S, 'soExp'); log(S, { text: DEAL[so.dk].n + ' ' + DEAL[so.dk].who + ' zieht das Angebot zurück: Niemand hat ' + money$(so.p) + ' für ' + TREAS[so.k].name + ' auf den Tisch gelegt. Jetzt kommt das Stück unter den Hammer.', type: 'besitz', color: '#ffc23d', gangs: [], prio: 1 }); D.aucN = Math.min(D.aucN, S.day + 6); D.aucPref = so.k; } return; }
  if (S.day < (D.soN || 0)) return; const F = legFree(S);
  for (const dk of DK) { const ks = F.filter(k => LEGX[k].dl === dk && !LEGX[k].mil); if (dk === 'techie' && F.includes('leg_chip')) ks.push('leg_chip'); if (dk === 'militaer' && F.includes('leg_panzer')) ks.push('leg_panzer'); if (!ks.length) continue;
    const top = al.filter(g => M.trust(S, dk, g.id) >= 100); if (!top.length || rnd(S) > 0.04) continue; const k = pick(S, [...new Set(ks)]); const p = legPrice(k);
    D.so = { dk, k, p, d: S.day, until: S.day + 5, to: top.map(g => g.id) }; D.soN = S.day + 30; M.legKnow(S, k); inc(S, 'so');
    const quote = k === 'leg_panzer' ? 'Ich habe einen gepanzerten Wagen reinbekommen. Nur 1 Stück. Wer zuerst ' + money$(p) + ' auf den Tisch legt, kriegt ihn.' : 'Ich habe ' + TREAS[k].name + ' reinbekommen. Nur 1 Stück. Wer zuerst ' + money$(p) + ' auf den Tisch legt, kriegt es.';
    log(S, { text: 'Geheimangebot ' + DEAL[dk].gen + ' ' + DEAL[dk].who + ' an ' + top.map(g => 'die ' + gname(g.id)).join(', ') + ': „' + quote + '“', type: 'besitz', color: '#ffc23d', gangs: top.map(g => g.id), prio: 2 }); return; } }
const LEG_MAX = 2; /* wer schon zwei Legenden hat, bietet nicht mehr mit – Legenden sollen sich verteilen */
function legFull(S, g) { return armLegOf(S, g.id).length >= LEG_MAX; }
function aucBidders(S, dk, need) { return alive(S).filter(g => M.known(S, dk, g.id) && M.lvl(M.trust(S, dk, g.id)) >= need && !legFull(S, g)); }
M.aucBidders = aucBidders;
function aucDaily(S) { const D = S.mk; const A = D.auc;
  if (!A) { if (S.day < D.aucN) return; const F = legFree(S).filter(k => !LEGX[k].mil || k === 'leg_panzer'); if (!F.length) { D.aucN = S.day + 20; return; }
    let k = D.aucPref && F.includes(D.aucPref) ? D.aucPref : pick(S, F); const legT = !!D.aucPref || D.force != null || rnd(S) < 0.4; D.aucPref = null; let dk = LEGX[k].dl === 'techie' ? 'techie' : LEGX[k].dl;
    let min = Math.round(legPrice(k) * 0.55 / 10000) * 10000; let B = legT ? aucBidders(S, dk, 4).filter(g => g.money >= min) : []; if (legT && B.length < 2) B = aucBidders(S, dk, 3).filter(g => g.money >= min); if (!B.length && D.force != null && S.gangs[D.force] && S.gangs[D.force].alive && S.gangs[D.force].money >= min) B = [S.gangs[D.force]];
    let lot = null; if (!B.length) { /* kein Legenden-Bieter → Posten sehr seltener Ware */ dk = pick(S, Object.keys(DEAL).filter(x => !DEAL[x].secret)); lot = lotMake(S, dk); if (lot) { min = Math.round(lot.v * 0.6 / 5000) * 5000; B = lotBidders(S).filter(g => g.money >= min * 1.5); if (D.force != null && S.gangs[D.force] && S.gangs[D.force].alive && S.gangs[D.force].money >= min && !B.some(g => g.id === D.force)) B.push(S.gangs[D.force]); } k = null; }
    if (!B.length) { D.aucN = S.day + 10; inc(S, 'aucPost'); return; } B = B.sort((a, b) => b.money - a.money).slice(0, 5);
    if (D.force != null && S.gangs[D.force] && S.gangs[D.force].alive && !B.some(g => g.id === D.force)) B.push(S.gangs[D.force]);
    D.auc = { id: (D.aid = (D.aid || 0) + 1), k, lot, dk, d: S.day, at: S.day + 3, min, by: B.map(g => g.id), bids: [], force: D.force != null ? D.force : null }; D.force = null; if (k) M.legKnow(S, k); inc(S, lot ? 'aucLot' : 'aucAnn'); D.auc.dep = {}; B.forEach(g => { const dep = Math.min(Math.max(0, g.money), min); if (dep > 0) { g.money -= dep; D.auc.dep[g.id] = dep; led(S, g, 'Kaution beim Auktionator', -dep); } }); /* Kaution sichert das Gebot */
    log(S, { text: 'Schwarzmarkt-Auktion: ' + DEAL[dk].n + ' ' + DEAL[dk].who + ' versteigert in drei Tagen ' + aucName(D.auc) + '. Zugelassen: ' + B.map(g => 'die ' + gname(g.id)).join(', ') + '. Mindestgebot ' + money$(min) + '.', type: 'luxus', color: '#ffc23d', gangs: B.map(g => g.id), prio: 2 }); return; }
  if (S.day < A.at) return; D.auc = null; D.aucN = S.day + ri(S, 25, 50); Object.keys(A.dep || {}).forEach(id => { const g = S.gangs[id]; if (g && g.alive) { g.money += A.dep[id]; led(S, g, 'Kaution zurück', A.dep[id]); } });
  if (A.burst) { inc(S, 'aucBurst'); return; }
  const B = A.by.map(id => S.gangs[id]).filter(g => g && g.alive); const val = g => { const t = T(g); let v = Math.min(g.money * 0.95, aucVal(A) * (0.85 + t.ehrgeiz / 250 + t.gier / 400) * rr(S, 0.85, 1.2)); if (A.boost === g.id) v *= 1.3; if (A.force === g.id) v = Math.max(v, A.min); return Math.round(v / 5000) * 5000; };
  const L = B.map(g => ({ g, v: val(g) })).filter(x => x.v >= A.min).sort((a, b) => b.v - a.v);
  if (!L.length) { inc(S, 'aucNone'); log(S, { text: 'Schwarzmarkt-Auktion geplatzt: Für ' + aucName(A) + ' bietet niemand das Mindestgebot von ' + money$(A.min) + '. ' + DEAL[A.dk].n + ' behält das Stück.', type: 'luxus', color: '#8c88a6', gangs: A.by, prio: 1 }); D.ah.push({ d: S.day, k: A.k, lot: A.lot, g: null, p: 0, n: 0 }); return; }
  let win = L[0]; if (A.force != null && L.some(x => x.g.id === A.force)) win = L.find(x => x.g.id === A.force);
  const second = L.find(x => x !== win); let p = A.force === win.g.id ? A.min : Math.min(win.v, second ? second.v + 10000 : A.min); p = Math.max(A.min, p);
  /* sichtbare Gebote (max. 3 Meldungen) */
  const steps = L.slice(0, 3).reverse(); steps.forEach((x, i) => { if (x === win) return; A.bids.push({ g: x.g.id, v: x.v }); log(S, { text: 'Auktion um ' + aucName(A) + ': Die ' + gname(x.g.id) + ' bieten ' + money$(x.v) + '.', type: 'luxus', color: x.g.color, gangs: [x.g.id], prio: 1 }); });
  A.bids.push({ g: win.g.id, v: p }); const g = win.g; g.money -= p; led(S, g, 'Schwarzmarkt-Auktion: ' + aucName(A), -p); inc(S, A.lot ? 'aucLotWon' : 'aucWon'); inc(S, 'aucSum', p);
  L.filter(x => x !== win).forEach(x => { addTen(S, x.g.id, g.id, 6); });
  D.ah.push({ d: S.day, k: A.k, lot: A.lot, g: g.id, p, n: L.length, bids: A.bids.slice() });
  if (A.lot) { addM(S, g, A.lot.key, A.lot.n); if (M.known(S, A.dk, g.id)) addT(S, A.dk, g.id, 4, 'Auktion'); }
  else { D.lh.push({ d: S.day, k: A.k, g: g.id, how: 'Auktion', p }); S.tres = S.tres || {}; S.tres[A.k] = { o: g.id, h: g.id, d: S.day, by: null }; g.respect = clamp(g.respect + 6, 0, 100); I.chrRuf(S, g, 15); const sa = S.stats.arm || (S.stats.arm = {}); sa.leg = (sa.leg || 0) + 1; }
  log(S, { text: 'Zuschlag! Die ' + gname(g.id) + ' ersteigern bei ' + DEAL[A.dk].dat + ' ' + aucName(A) + ' für ' + money$(p) + (L.length > 1 ? ' – ' + L.filter(x => x !== win).map(x => 'die ' + gname(x.g.id)).join(' und ') + ' gehen leer aus' : '') + '. ' + (A.lot ? (item(A.lot.key).m.d || '') : TREAS[A.k].d), type: 'luxus', color: '#ffc23d', gangs: [g.id].concat(L.filter(x => x !== win).map(x => x.g.id)), cid: g.leader.cid, prio: 2, big: true, title: 'Schwarzmarkt-Auktion', hd: 1 }); }

/* ===================== Militärdepot (Coup) ===================== */
function milDaily(S) { const D = S.mk; if ((S.milKv || 0) > S.day || S.day < 60 || (D.milL || 0) > S.day - 70) return; const F = legFree(S).filter(k => LEGX[k].mil); if (!F.length || rnd(S) > 0.012) return;
  S.milKv = S.day + 25; D.milL = S.day; D.milK = F.includes('leg_chip') ? 'leg_chip' : pick(S, F); M.legKnow(S, D.milK); inc(S, 'milAnn');
  log(S, { text: 'Gerücht aus der Kaserne: Im Militärdepot am Stadtrand lagert ' + TREAS[D.milK].name + ' – schlecht bewacht. Wer sich traut, plant einen Coup.', type: 'coup', color: '#b46bff', gangs: [], prio: 1 }); }
M.milLoot = (S, g, out) => { const D = S.mk; let t = ''; const n = out === 'voll' ? 1 : 0.5; [['g77', 3], ['bollwerk', 3], ['c4', 1], ['emp', 1], ['habicht', 1]].forEach(([k, c]) => { const m = Math.round(c * n * rr(S, 0.6, 1.4)); if (m > 0) addM(S, g, k, m); });
  t = 'Militärgerät (Sturmgewehre, Plattenträger, Sprengstoff)'; const k = D.milK && !(S.tres || {})[D.milK] ? D.milK : null;
  if (k && out === 'voll' && rnd(S) < 0.65) { armLegGive(S, g, k, 'holen beim Coup im Militärdepot'); D.lh.push({ d: S.day, k, g: g.id, how: 'Coup Militärdepot', p: 0 }); D.milK = null; inc(S, 'milLeg'); t += ' – und ' + TREAS[k].name; }
  S.milKv = 0; return t; };

/* ===================== Täglich ===================== */
function mkInit(S) { if (S.mk) return S.mk; const D = S.mk = { t: {}, disc: {}, off: {}, offD: -99, q: [], qh: [], legK: {}, lh: [], ah: [], auc: null, aucN: 40 + ri(S, 0, 20), so: null, soN: 50 };
  DK.forEach(dk => { D.t[dk] = {}; }); S.gangs.forEach(g => { D.t.schieber[g.id] = ri(S, 8, 24); D.t.witwe[g.id] = (I.armHasDeal && I.armHasDeal(S, g) ? 14 : 4) + ri(S, 0, 8); D.t.militaer[g.id] = ri(S, 0, 8); D.t.techie[g.id] = 0; });
  Object.keys(S.tres || {}).forEach(k => { if (LEGX[k]) D.legK[k] = S.tres[k].d || 1; }); return D; }
M.init = mkInit;
M.daily = S => { const D = mkInit(S); const al = alive(S);
  al.forEach(g => { DK.forEach(dk => { if (D.t[dk][g.id] == null) D.t[dk][g.id] = dk === 'schieber' ? 12 : 2; }); sync(S, g); });
  if (S.day - D.offD >= 7) { DK.forEach(dk => { D.off[dk] = mkOffers(S, dk); }); D.offD = S.day; }
  /* Einkäufe: ≈ 4 pro Woche stadtweit */
  al.forEach(g => { if (rnd(S) < 0.045 && g.money > 4000) buy(S, g); });
  /* Netrunner entdecken */
  al.forEach(g => { if (M.known(S, 'techie', g.id)) return; const A = g.arm || {}; const p = 0.0025 + ((A.funk || 0) + (A.tech || 0) >= 3 ? 0.003 : 0) + (gLvl(g) >= 3 ? 0.002 : 0); if (rnd(S) < p) { (D.disc[g.id] = D.disc[g.id] || {}).techie = S.day; D.t.techie[g.id] = Math.max(D.t.techie[g.id] || 0, 10); inc(S, 'disc');
    if (memOk(S, 'mkdisc', 10)) { memSet(S, 'mkdisc'); log(S, { text: 'Die ' + gname(g.id) + ' haben Kontakt zu einem geheimen Händler: Der Netrunner ' + DEAL.techie.who + ' verkauft High-Tech aus dem Darknet.', type: 'besitz', color: DEAL.techie.col, gangs: [g.id], prio: 1 }); } } });
  /* Aufträge */
  D.q.filter(q => !q.done && S.day >= q.end).forEach(q => qEnd(S, q)); const done = D.q.filter(q => q.done); if (done.length) { D.qh.push(...done.map(q => ({ id: q.id, k: q.k, dk: q.dk, g: q.g, x: q.x, d: q.d, done: q.done, res: q.res, txt: q.txt, txt2: q.txt2 }))); if (D.qh.length > 40) D.qh.splice(0, D.qh.length - 40); D.q = D.q.filter(q => !q.done); }
  DK.forEach(dk => { if (rnd(S) > 0.06) return; const cs = al.filter(g => M.known(S, dk, g.id) && M.lvl(M.trust(S, dk, g.id)) >= (dk === 'schieber' ? 1 : 2) && !D.q.some(q => q.g === g.id)); if (cs.length) qStart(S, dk, pick(S, cs)); });
  /* langsames Vergessen ohne Geschäfte */
  if (S.day % 10 === 0) DK.forEach(dk => { for (const gid in D.t[dk]) { const v = D.t[dk][gid]; if (v > 30 && v < 100) D.t[dk][gid] = Math.round((v - 0.4) * 10) / 10; } });
  secretDaily(S); aucDaily(S); milDaily(S); };

/* ===================== Spieler-Haken ===================== */
M.manip = (S, gid) => { const D = mkInit(S); const g = S.gangs[gid]; if (!g || !g.alive) return { ok: false, msg: 'Diese Gang gibt es nicht mehr.' };
  if (D.auc) { if (!D.auc.by.includes(gid)) D.auc.by.push(gid); D.auc.force = gid; return { ok: true, msg: 'Der Auktionator ist gekauft: Bei der Versteigerung von ' + aucName(D.auc) + ' (Tag ' + D.auc.at + ') fällt der Hammer für die ' + gname(gid) + ' – zum Mindestgebot von ' + money$(D.auc.min) + ', wenn sie es zahlen können.' }; }
  if (!legFree(S).length) return { ok: false, msg: 'Es gibt kein freies legendäres Stück mehr zu versteigern.' };
  D.force = gid; D.aucN = Math.min(D.aucN, S.day + 1); return { ok: true, msg: 'Ein Wort beim Auktionator: Die nächste Schwarzmarkt-Auktion beginnt bald – und die ' + gname(gid) + ' stehen auf der Bieterliste mit gutem Ausblick auf den Zuschlag.' }; };

M.migrate = S => { mkInit(S); alive(S).forEach(g => sync(S, g)); };
M._t = { buy, qStart, qEnd, secretDaily, aucDaily, milDaily, mkOffers, legFree };
return M; }
const API = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.NS_ARMS = API;
})(typeof window !== 'undefined' ? window : this);
