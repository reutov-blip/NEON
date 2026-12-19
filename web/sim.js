/* NEON/SYNDIKAT – Simulationskern (ohne DOM, auch in Node lauffähig) */
(function (root) {
'use strict';

const W = 44, H0 = 26, NY = 4, SY = 5, H = H0 + NY + SY; /* v2.0: Karte nach Norden (Tannengrund, NY Reihen) und Süden (Glutwüste, SY Reihen) erweitert */
const GANG_DEFS = [
  { name: 'Block 404', dat: 'Block 404', noArt: 1, short: '404', color: '#3cff8f', first: 'Marco', nick: 'Mamba', fam: 'Reyes', sex: 'm', traits: { gier: 82, loyal: 31, paranoia: 64, ehrgeiz: 90, grausam: 55, charisma: 70 }, hq: [5, 8] },
  { name: 'Kings', dat: 'Kings', short: 'K', color: '#ffc23d', first: 'Darnell', nick: 'King', fam: 'Hayes', sex: 'm', traits: { gier: 60, loyal: 62, paranoia: 58, ehrgeiz: 68, grausam: 52, charisma: 72 }, hq: [4, 2], bonus: { members: 9, money: 16000 } },
  { name: 'Bluthände', dat: 'Bluthänden', short: 'B', color: '#ff2e55', first: 'Ivo', nick: 'Schlachter', fam: 'Brandt', sex: 'm', traits: { gier: 55, loyal: 52, paranoia: 45, ehrgeiz: 70, grausam: 88, charisma: 44 }, hq: [4, 17], bonus: { members: 5, money: 6000 } },
  { name: 'VIP Syndicate', dat: 'VIP Syndicate', noArt: 1, short: 'VIP', color: '#a855f7', first: 'Silas', nick: 'Motte', fam: 'Lind', sex: 'm', traits: { gier: 45, loyal: 62, paranoia: 38, ehrgeiz: 78, grausam: 35, charisma: 80 }, hq: [31, 4] },
  { name: 'Docker', dat: 'Dockern', short: 'D', color: '#22d3ee', first: 'Emeka', nick: 'Bosun', fam: 'Okafor', sex: 'm', traits: { gier: 70, loyal: 70, paranoia: 55, ehrgeiz: 45, grausam: 40, charisma: 58 }, hq: [31, 13] },
  { name: 'Drachen', dat: 'Drachen', short: 'R', color: '#ff7a1a', first: 'Mei', nick: 'Jade', fam: 'Chen', sex: 'w', traits: { gier: 66, loyal: 75, paranoia: 60, ehrgeiz: 58, grausam: 52, charisma: 66 }, hq: [22, 4] },
  { name: 'Schatten Bande', dat: 'Schatten Bande', noArt: 1, short: 'SB', color: '#8e9ab0', glow: '#cdd5e4', first: 'Anton', nick: 'Phantom', fam: 'Wolff', sex: 'm', traits: { gier: 40, loyal: 58, paranoia: 85, ehrgeiz: 60, grausam: 45, charisma: 48 }, hq: [14, 4] },
  { name: 'Capital Crime', dat: 'Capital Crime', noArt: 1, short: '$', color: '#4f7bff', first: 'Viktor', nick: 'Baron', fam: 'Lazarescu', sex: 'm', traits: { gier: 90, loyal: 40, paranoia: 50, ehrgeiz: 72, grausam: 38, charisma: 75 }, hq: [21, 14] },
  { name: 'Gleiswölfe', dat: 'Gleiswölfen', short: 'GW', color: '#c08457', first: 'Lutz', nick: 'Kanal', fam: 'Novak', sex: 'm', traits: { gier: 72, loyal: 45, paranoia: 68, ehrgeiz: 55, grausam: 62, charisma: 42 }, hq: [13, 16] },
  { name: 'Saints', dat: 'Saints', short: 'S', color: '#c6f432', first: 'Tyrell', nick: 'Preacher', fam: 'Baptiste', sex: 'm', traits: { gier: 50, loyal: 66, paranoia: 40, ehrgeiz: 62, grausam: 44, charisma: 86 }, hq: [22, 19] },
  { name: 'Zaren', dat: 'Zaren', short: 'Z', color: '#f4f4f8', first: 'Grigori', nick: 'Zar', fam: 'Wolkow', sex: 'm', cult: 'ru', traits: { gier: 75, loyal: 80, paranoia: 70, ehrgeiz: 70, grausam: 78, charisma: 55 }, hq: [5, 9], desc: 'Die Bratwa von Klein-Moskau' },
  { name: 'Oni', dat: 'Oni', short: 'O', color: '#fef08a', first: 'Hiroshi', nick: 'Shogun', fam: 'Kurokawa', sex: 'm', cult: 'jp', traits: { gier: 55, loyal: 88, paranoia: 58, ehrgeiz: 60, grausam: 60, charisma: 64 }, hq: [33, 9], desc: 'Der Kurokawa-Clan aus Klein-Tokio' },
  { name: 'Cuervos', dat: 'Cuervos', short: 'U', color: '#2dd4bf', first: 'Rosario', nick: 'La Reina', fam: 'Castillo', sex: 'w', cult: 'lat', traits: { gier: 85, loyal: 50, paranoia: 62, ehrgeiz: 84, grausam: 66, charisma: 78 }, hq: [11, 22], desc: 'Das Kartell von Klein-Havanna' },
  /* v2.0: zwei neue Gangs am Stadtrand – Wald im Norden, Wüste im Süden */
  { name: 'Holzfäller', dat: 'Holzfällern', short: 'H', color: '#9bbf6a', first: 'Gunnar', nick: 'Axt', fam: 'Hollerbach', sex: 'm', cult: 'wald', traits: { gier: 58, loyal: 82, paranoia: 66, ehrgeiz: 56, grausam: 64, charisma: 52 }, hq: [21, 2], bonus: { members: 3, money: 6000 }, desc: 'Der Hollerbach-Clan aus dem Tannengrund' },
  { name: 'Kojoten', dat: 'Kojoten', short: 'Y', color: '#ff8fa3', first: 'Dolly', nick: 'Klapperschlange', fam: 'Rourke', sex: 'w', cult: 'wue', traits: { gier: 80, loyal: 48, paranoia: 60, ehrgeiz: 78, grausam: 70, charisma: 68 }, hq: [12, 32], bonus: { members: 3, money: 6000 }, desc: 'Die Schmugglerbande aus der Glutwüste' },
];
const CULT = {
  ru: { m: ['Grigori', 'Dmitri', 'Wadim', 'Juri', 'Oleg', 'Arkadi', 'Boris', 'Pjotr', 'Ilja', 'Lew', 'Sergej', 'Anatoli', 'Kostja', 'Wanja', 'Timur'], w: ['Swetlana', 'Olga', 'Katja', 'Mascha', 'Irina', 'Nadja', 'Tanja', 'Ljuba', 'Wera', 'Anja'], f: ['Wolkow', 'Morosow', 'Sokolow', 'Iwanow', 'Smirnow', 'Orlow', 'Below', 'Lebedew', 'Kusnezow', 'Popow', 'Gromow', 'Sorokin'], n: ['Medwed', 'Wolk', 'Kosak', 'Sibirjak', 'Pope', 'Matrose', 'Graf', 'Eisbär', 'Samowar', 'Kalasch', 'Kapitän', 'Zigeunerbaron'] },
  jp: { m: ['Hiroshi', 'Kenji', 'Takeshi', 'Ryo', 'Daiki', 'Haruto', 'Shin', 'Kaito', 'Yuto', 'Jiro', 'Makoto', 'Sota'], w: ['Yuki', 'Akemi', 'Hana', 'Rin', 'Sakura', 'Mei', 'Ayaka', 'Naomi', 'Kumiko'], f: ['Kurokawa', 'Tanaka', 'Mori', 'Saito', 'Yamada', 'Ishida', 'Kato', 'Fujita', 'Nakamura', 'Ono', 'Hayashi'], n: ['Shogun', 'Ronin', 'Kitsune', 'Tengu', 'Katana', 'Kobra', 'Taifun', 'Ninja', 'Origami', 'Sake', 'Kranich'] },
  lat: { m: ['Rafael', 'Miguel', 'Ernesto', 'Diego', 'Julio', 'Alejandro', 'Mateo', 'Hector', 'Ramón', 'Luis', 'Pablo', 'Esteban'], w: ['Rosario', 'Carmen', 'Lucía', 'Marisol', 'Valentina', 'Isabel', 'Paloma', 'Yolanda', 'Celia'], f: ['Castillo', 'Ortega', 'Vargas', 'Herrera', 'Delgado', 'Fuentes', 'Navarro', 'Mendoza', 'Rojas', 'Cabrera', 'Salazar'], n: ['El Toro', 'Chico', 'Habano', 'Rumba', 'El Flaco', 'Machete', 'La Viuda', 'Mambo', 'Tequila', 'El Gato', 'Cuchillo'] },
};
Object.assign(CULT, {
  wald: { m: ['Gunnar', 'Jörg', 'Henrik', 'Sepp', 'Korbinian', 'Alois', 'Lorenz', 'Wendelin', 'Matthis', 'Ole', 'Bastian', 'Hannes', 'Veit', 'Ruprecht', 'Jakob'], w: ['Birte', 'Frieda', 'Hedwig', 'Liesel', 'Wiebke', 'Agnes', 'Thea', 'Marlene', 'Ronja', 'Gesa'], f: ['Hollerbach', 'Tanner', 'Eichler', 'Waldner', 'Moosbrugger', 'Köhler', 'Forster', 'Rindler', 'Haselmaier', 'Kranewitter', 'Steinbrecher', 'Harzer'], n: ['Säge', 'Keiler', 'Harz', 'Köhler', 'Uhu', 'Borke', 'Wilderer', 'Schnaps', 'Fichte', 'Hirsch', 'Kettensäge', 'Waldschrat'] },
  wue: { m: ['Wade', 'Colt', 'Jesse', 'Hank', 'Dusty', 'Travis', 'Rhett', 'Bo', 'Cody', 'Clint', 'Earl', 'Waylon', 'Luke', 'Amos'], w: ['Dolly', 'Rae', 'Lou', 'Darla', 'Jolene', 'Cassidy', 'Peg', 'Tallulah', 'June', 'Loretta'], f: ['Rourke', 'Calloway', 'McCready', 'Boone', 'Harlan', 'Pruitt', 'Tate', 'Holt', 'Gentry', 'Sloane', 'Barlow', 'Crane'], n: ['Geier', 'Staub', 'Kaktus', 'Sandsturm', 'Revolver', 'Dynamit', 'Präriewolf', 'Mesquite', 'Coyote', 'Sidewinder', 'Tumbleweed', 'Bussard'] },
});
const SPLINTER_DEFS = [
  { name: 'Turncoats', dat: 'Turncoats', short: 'A' },
  { name: 'Chrom-Brüder', dat: 'Chrom-Brüdern', short: 'C' },
  { name: 'Glasbrecher', dat: 'Glasbrechern', short: 'L' },
  { name: 'Schakale', dat: 'Schakalen', short: 'J' },
  { name: 'Hyänen', dat: 'Hyänen', short: 'Y' },
  { name: 'Skorpione', dat: 'Skorpionen', short: 'X' },
];
const PALETTE = ['#3cff8f', '#ffc23d', '#ff2e55', '#a855f7', '#22d3ee', '#ff7a1a', '#e8eef7', '#4f7bff', '#c08457', '#c6f432', '#f59e9e', '#94a3b8', '#fde68a', '#14b8a6', '#d946ef', '#84cc16'];
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function freeColor(S) { const used = alive(S).map(g => hexRgb(g.color)); let best = PALETTE[0], bd = -1; PALETTE.forEach(c => { const r = hexRgb(c); const d = used.length ? Math.min(...used.map(u => (u[0] - r[0]) ** 2 + (u[1] - r[1]) ** 2 + (u[2] - r[2]) ** 2)) : 1e9; if (d > bd) { bd = d; best = c; } }); return best; }
const NAMES = ['Smoke', 'Snake', "Lil' Tee", 'Ghost', 'Razor', 'Nina', 'Kofi', 'Mirko', 'Yusuf', 'Lena', 'Taz', 'Dimi', 'Rocco', 'Jade', 'Vex', 'Bruno', 'Kaya', 'Elif', 'Juri', 'Sly', 'Nox', 'Paco', 'Ines', 'Zoran', 'Mo', 'Kenji', 'Dara', 'Viktor', 'Lulu', 'Bex'];
const TYPES = {
  wohn: { name: 'Wohnblock', inc: 300 }, markt: { name: 'Schwarzmarkt', inc: 520 }, club: { name: 'Club', inc: 450 },
  industrie: { name: 'Lagerhallen', inc: 380 }, hafen: { name: 'Hafenbecken', inc: 600 }, park: { name: 'Stadtpark', inc: 120 },
  bruecke: { name: 'Brücke', inc: 160 }, fluss: { name: 'Fluss', inc: 0 }, meer: { name: 'Meer', inc: 0 }, wald: { name: 'Stadtwald', inc: 0 }, revier: { name: 'Polizeirevier', inc: 0 }, rathaus: { name: 'Rathaus', inc: 0 },
  villa: { name: 'Villen', inc: 420 }, turm: { name: 'Bürotürme', inc: 560 }, strand: { name: 'Strandpromenade', inc: 260 },
  bahnhof: { name: 'Hauptbahnhof', inc: 720, lm: 1 }, casino: { name: 'Casino „Goldene 7“', inc: 900, lm: 1 }, tempel: { name: 'Drachentor-Tempel', inc: 380, lm: 1 },
  stadion: { name: 'Stadion', inc: 520, lm: 1 }, rummel: { name: 'Riesenrad & Rummel', inc: 480, lm: 1 }, terminal: { name: 'Containerterminal', inc: 820, lm: 1 }, fernsehturm: { name: 'Fernsehturm', inc: 300, lm: 1 },
};
/* ---------- Zufall ---------- */
function rnd(S) { let t = (S.rng = (S.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function rr(S, a, b) { return a + rnd(S) * (b - a); }
function ri(S, a, b) { return Math.floor(rr(S, a, b + 1)); }
function pick(S, arr) { return arr[Math.floor(rnd(S) * arr.length)]; }
function shuffle(S, arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Geografie v0.5: organische Stadt (Fluss, Küste, Stadtwald, unregelmäßige Viertel) ---------- */
function hsh2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vn(x, y) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hsh2(xi, yi), b = hsh2(xi + 1, yi), c = hsh2(xi, yi + 1), d = hsh2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function riverF(x) { return NY + 12.4 + 2.3 * Math.sin(x / 5.3 + 0.6) + 0.8 * Math.sin(x / 2.4 + 1.3) - (x - 22) * 0.04; }
function riverY(x) { return Math.round(riverF(x + 0.5) - 0.5); }
function seaF(x, y) { y -= NY; return (x - 30) / 14 + (y - 13) / 12.5 + 0.42 * (vn(x / 3.7 + 11, y / 3.7 + 5) - 0.5); }
function isSea(x, y) { return seaF(x, y) > 1.02; }
/* v2.0.1: zusammenhängende Stadt – Tannengrund und Glutwüste sind Viertel direkt am Stadtrand (Ausbuchtung nach Norden/Süden);
   Nadelwald und Wüste liegen nur noch AUSSEN herum, nie zwischen den Vierteln. */
function tgIn(x, y) { const yo = y - NY; if (yo >= 0 || y < 1) return false; const hw = [0, 11, 13, 14.5][yo + 4] + 3 * (vn(x / 3.3 + 5, y / 2 + 2) - 0.5); return Math.abs(x + 0.5 - 22) < hw; }
function gsIn(x, y) { const yo = y - NY; if (yo < H0 || yo > H0 + 3 || x < 2) return false; const hw = [12.5, 11.5, 10, 6.5][yo - H0] + 3 * (vn(x / 3.3 + 17, y / 2 + 6) - 0.5); return Math.abs(x + 0.5 - 13) < hw; }
function isWald(x, y) { const yo = y - NY;
  if (yo < 0) return !tgIn(x, y); /* Nadelwald-Rand im Norden */
  if (yo >= H0) return !gsIn(x, y); /* Wüstenrand im Süden */
  const e = Math.min(x, W - 1 - x); return e < -0.9 + 3.6 * vn(x / 3.4 + 40, yo / 3.4 + 17) || e === 0 && vn(x / 2 + 7, yo / 2 + 3) > 0.25; } /* Stadtwald nur an West-/Ostkante */
/* Randart eines Waldfelds (für Grafik): Wüste im Süden (auch um die Südecken), Nadelwald im Norden, sonst Stadtwald */
function rimKind(x, y) { const yo = y - NY; if (yo >= H0 - 3) return 'wueste'; if (yo < 1) return 'nadel'; return 'stadt'; }
const NORD_Q = 'Tannengrund', SUED_Q = 'Glutwüste';
const BRIDGES = [3, 9, 15, 21, 27, 33, 39];
const QUARTER_LIST = ['Villenhügel', 'Nordblock', 'Altstadt', 'Chinatown', 'Neon-Meile', 'Industriegürtel', 'Bahnhofsviertel', 'Finanzviertel', 'Strandpromenade', 'Hafenviertel', 'Klein-Moskau', 'Klein-Tokio', 'Klein-Havanna', 'Tannengrund', 'Glutwüste'];
const Q_SEEDS = { 'Villenhügel': [6, 3, 1.18, 0], 'Klein-Moskau': [5, 9, 0.95, 0], 'Nordblock': [13, 5, 1.0, 0], 'Altstadt': [20, 6, 1.1, 0], 'Chinatown': [27, 4, 1.0, 0], 'Klein-Tokio': [33, 9, 0.88, 0], 'Neon-Meile': [38, 3, 1.15, 0],
  'Industriegürtel': [4, 19, 1.05, 1], 'Klein-Havanna': [10, 22, 1.2, 1], 'Bahnhofsviertel': [15, 16, 0.95, 1], 'Finanzviertel': [23, 16, 0.85, 1], 'Strandpromenade': [27, 22, 1.05, 1], 'Hafenviertel': [37, 17, 1.1, 1] };
/* v2.0: Saatpunkte der Randviertel (alte Koordinaten); QS(q) liefert neue Kartenkoordinaten */
const Q_EXTRA = { Tannengrund: [21, -2], 'Glutwüste': [12, 28] };
function QS(q) { const s = Q_SEEDS[q] || Q_EXTRA[q]; return s ? [s[0], s[1] + NY] : null; }
const GANG_HOME = { 'Block 404': 'Nordblock', Kings: 'Villenhügel', 'Bluthände': 'Industriegürtel', 'VIP Syndicate': 'Neon-Meile', Docker: 'Hafenviertel', Drachen: 'Chinatown', 'Schatten Bande': 'Altstadt', 'Capital Crime': 'Finanzviertel', 'Gleiswölfe': 'Bahnhofsviertel', Saints: 'Strandpromenade', Zaren: 'Klein-Moskau', Oni: 'Klein-Tokio', Cuervos: 'Klein-Havanna', 'Holzfäller': 'Tannengrund', Kojoten: 'Glutwüste' };
const QCACHE = {};
function quarterOf(x, y) { const k = x + ',' + y; if (QCACHE[k]) return QCACHE[k];
  { const yo = y - NY; if (yo < 0) return (QCACHE[k] = NORD_Q); if (yo >= H0) return (QCACHE[k] = SUED_Q); y = yo; } /* v2.0.1: Randviertel genau oberhalb/unterhalb der alten Stadt */
  const side = y + 0.5 > riverF(x + 0.5) - NY ? 1 : 0; const wx = x + 3.2 * (vn(x / 4.3 + 3, y / 4.3 + 9) - 0.5), wy = y + 3.2 * (vn(x / 4.3 + 21, y / 4.3 + 2) - 0.5);
  let best = null, bd = 1e9; for (const q in Q_SEEDS) { const [sx, sy, sw, ss] = Q_SEEDS[q]; if (ss !== side) continue; const d = Math.hypot(wx - sx, (wy - sy) * 1.15) / sw; if (d < bd) { bd = d; best = q; } }
  return (QCACHE[k] = best); }
const RAIL_Y = 16 + NY;
/* ---------- Neues Spiel ---------- */
function newGame(seed, opts) {
  opts = opts || {};
  const S = { v: 10, sv: SAVE_V, v23b: 1, mapV: 2, blkV: 2, seed: seed >>> 0, /* v2.3: sv = Speicherstand-Version (Migrationen nur für ältere Stände), v23b = Startwerte gewürfelt */ rng: seed | 0, day: 1, W, H, cells: [], gangs: [], rel: [], spies: [], rumors: [], meetings: [], plans: [], events: [], evId: 1,
    fx: [], city: { festival: 0, heatwave: 0, budget: 1, budgetUntil: 0 },
    player: { cash: opts.sandbox ? 9999999 : 50000, spentCash: 0, sandbox: !!opts.sandbox, cd: {}, exposure: 0, chaos: 0, spent: 0, intel: {}, thoughts: {}, spyCount: 0 },
    nameIdx: 0, splinterIdx: 0, stats: { battles: 0, betrayals: 0, coups: 0, revenge: 0, wars: 0, talks: 0, talksOk: 0, talksFail: 0, talksTrap: 0, cease: 0, warLvl: [0, 0, 0, 0, 0], stories: 0 }, ch: {}, chId: 1, fate: {}, news: [], hist: [], blood: {}, ten: {}, talks: [], wars: [], treaties: [], mood: {}, officials: [], turf: { next: 9, hist: [] } };
  S.city.wx = { k: 'klar', until: 3 }; S.player.ach = []; S.player.used = {}; S.player.touched = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let type = 'wohn'; const ry = riverY(x); const q = quarterOf(x, y); const r = rnd(S);
    if (isSea(x, y)) type = 'meer';
    else if (y === ry) type = BRIDGES.includes(x) ? 'bruecke' : 'fluss';
    else if (isWald(x, y)) type = 'wald';
    else if (q === 'Villenhügel') type = r < 0.7 ? 'villa' : r < 0.85 ? 'park' : 'wohn';
    else if (q === 'Industriegürtel') type = r < 0.6 ? 'industrie' : r < 0.7 ? 'markt' : 'wohn';
    else if (q === 'Hafenviertel') type = seaF(x, y) > 0.7 && r < 0.7 ? 'hafen' : r < 0.75 ? 'industrie' : 'wohn';
    else if (q === 'Neon-Meile') type = r < 0.5 ? 'club' : r < 0.65 ? 'markt' : 'wohn';
    else if (q === 'Finanzviertel') type = r < 0.7 ? 'turm' : 'wohn';
    else if (q === 'Strandpromenade') type = seaF(x, y) > 0.72 ? 'strand' : r < 0.35 ? 'club' : r < 0.45 ? 'strand' : 'wohn';
    else if (q === 'Chinatown') type = r < 0.3 ? 'markt' : r < 0.42 ? 'club' : 'wohn';
    else if (q === 'Bahnhofsviertel') type = r < 0.25 ? 'markt' : r < 0.35 ? 'club' : 'wohn';
    else if (q === 'Klein-Moskau') type = r < 0.2 ? 'markt' : r < 0.32 ? 'club' : r < 0.38 ? 'industrie' : 'wohn';
    else if (q === 'Klein-Tokio') type = r < 0.25 ? 'markt' : r < 0.5 ? 'club' : r < 0.56 ? 'park' : 'wohn';
    else if (q === 'Klein-Havanna') type = r < 0.22 ? 'markt' : r < 0.42 ? 'club' : r < 0.48 ? 'park' : 'wohn';
    else if (q === NORD_Q) type = r < 0.12 ? 'markt' : r < 0.17 ? 'club' : r < 0.36 ? 'industrie' : r < 0.46 ? 'park' : 'wohn'; /* Dorf im Wald: Höfe, Sägewerke, Lichtungen, Dorfkrug */
    else if (q === SUED_Q) type = r < 0.14 ? 'markt' : r < 0.26 ? 'club' : r < 0.46 ? 'industrie' : r < 0.5 ? 'park' : 'wohn'; /* Wüstensiedlung: Adobe, Trailer, Motels, Schrott & Minen, Oase */
    else if (r < 0.14) type = 'markt'; else if (r < 0.22) type = 'club';
    S.cells.push({ x, y, type, owner: -1, heat: 0, hot: -99, drug: 0 });
  }
  const setT = (x, y, t) => { const c = cell(S, x, y); if (c && c.type !== 'fluss' && c.type !== 'bruecke' && c.type !== 'meer' && c.type !== 'wald') c.type = t; };
  const near = (q, dx, dy) => { const [sx, sy] = QS(q); let best = null, bd = 1e9; S.cells.forEach(c => { if (c.q0 === 1 || quarterOf(c.x, c.y) !== q || c.type === 'fluss' || c.type === 'bruecke' || c.type === 'meer' || c.type === 'wald' || (c.x === sx && c.y === sy)) return; const d = Math.hypot(c.x - sx - dx, c.y - sy - dy); if (d < bd) { bd = d; best = c; } }); return best; };
  const put = (q, dx, dy, t) => { const c = near(q, dx, dy); if (c) { c.type = t; c.q0 = 1; } return c; };
  // Stadtpark (Altstadt am Fluss) und kleine Parks
  { const c0 = put('Altstadt', 0, 3, 'park'); if (c0) neigh(S, c0).slice(0, 3).forEach(n => { if (n.type !== 'bruecke' && quarterOf(n.x, n.y) === 'Altstadt') { n.type = 'park'; n.q0 = 1; } }); }
  put('Nordblock', -2, 2, 'park'); put('Finanzviertel', 3, 2, 'park'); put('Industriegürtel', 2, 3, 'park'); put('Neon-Meile', 2, 3, 'park'); put('Klein-Moskau', 2, -2, 'park');
  // Landmarken
  put('Altstadt', -1, -3, 'rathaus'); put('Altstadt', 3, -1, 'fernsehturm'); put('Bahnhofsviertel', 1, -1, 'bahnhof'); put('Neon-Meile', -2, 1, 'casino'); put('Chinatown', 1, -2, 'tempel'); put('Industriegürtel', 3, -2, 'stadion'); put('Strandpromenade', -2, 1, 'rummel'); put('Hafenviertel', 2, 1, 'terminal');
  put('Nordblock', 2, -1, 'revier'); put('Finanzviertel', -2, -2, 'revier'); put('Chinatown', -3, 2, 'revier'); put('Hafenviertel', -3, -2, 'revier'); put('Klein-Havanna', 3, -1, 'revier'); put('Tannengrund', 5, 0, 'revier'); put('Glutwüste', 6, -1, 'revier');
  S.cells.forEach(c => { delete c.q0; });
  GANG_DEFS.forEach((d) => { const hq = hqSpot(S, GANG_HOME[d.name], d.hq); const sw = rr(S, 0.8, 1.25); /* v2.3: Startstärke je Spiel gewürfelt (±20 %) */ const g0 = addGang(S, d, hq[0], hq[1], { members: Math.round((18 + ri(S, 0, 10) + ((d.bonus || {}).members || 0)) * sw), money: Math.round((12000 + ri(S, 0, 8000) + ((d.bonus || {}).money || 0)) * rr(S, 0.75, 1.35)) }); g0.respect = clamp(Math.round(g0.respect * rr(S, 0.85, 1.2)), 20, 80); });
  S.gangs.forEach(g => {
    const want = HOME_POI + 1 + ri(S, 0, 1); /* v2.1: Startgebiet fair 11–12 Felder – genug Platz für die eigenen Gang-Orte */ let front = [[g.hq[0], g.hq[1]]]; let n = 0; const seen = {};
    while (front.length && n < want) { const [x, y] = front.shift(); const k = x + ',' + y; if (seen[k]) continue; seen[k] = 1; const c = cell(S, x, y); if (!c || !capturable(c) || (c.owner !== -1 && c.owner !== g.id)) continue; if (c.owner === -1) { c.owner = g.id; n++; } neigh(S, c).forEach(nb => front.push([nb.x, nb.y])); }
  });
  S.gangs.forEach(a => S.gangs.forEach(b => { if (a.id !== b.id) { const r = S.rel[a.id][b.id]; r.op = ri(S, -25, 20); r.trust = ri(S, 20, 45); } }));
  setRel2(S, 0, 1, -40); setRel2(S, 5, 6, -30); setRel2(S, 3, 4, 25); setRel2(S, 2, 8, -30); setRel2(S, 7, 9, -25); setRel2(S, 5, 3, 15); /* v2.0: */ setRel2(S, 13, 1, -30); setRel2(S, 13, 10, 15); setRel2(S, 14, 12, -30); setRel2(S, 14, 8, 15);
  initCity(S); assignPOIs(S); S.teller = { k: opts.teller && TXT.TELLERS[opts.teller] ? opts.teller : 'kassandra', pts: 0, last: 0 }; S.hof = Array.isArray(opts.hof) ? opts.hof.slice(0, 10) : []; S.cases = []; S.decisions = []; S.hostages = []; S.marriages = []; S.schemes = []; S.mem = {}; S.hmem = {};
  syncWorld(S); chars(S).forEach(c => { c.money = c.role === 'boss' ? ri(S, 40000, 120000) : c.role === 'kader' ? ri(S, 5000, 30000) : ri(S, 200, 4000); c.age = c.role === 'boss' ? ri(S, 32, 52) : c.role === 'kader' ? ri(S, 24, 40) : c.age; });
  tresInit(S);
  copsInit(S); vipsInit(S); S.player.known = { cop: {}, ch: {}, inc: {}, g: {} }; S._recV = 1; recMigrate(S, 'Startbesitz'); rolesMigrate(S); pstInit(S); evInit(S); if (OPS) OPS.init(S); if (PAT) PAT.migrate(S); if (GCH) GCH.migrate(S); if (MKF()) MKF().migrate(S); if (PX) PX.ensure(S); bridgeInit(S); S._brI = 1;
  log(S, { text: 'Tag 1. Die Stadt schläft nicht. Fünfzehn Gangs, fünfzehn Viertel, ein Pate: du.', type: 'info', color: '#ff3ea5' });
  return S;
}
function hqSpot(S, q, fb) { const s = QS(q) || fb; const c0 = cell(S, s[0], s[1]); if (c0 && capturable(c0) && c0.type !== 'bruecke') return s; let best = null, bd = 1e9; S.cells.forEach(c => { if (!capturable(c) || c.type === 'bruecke' || quarterOf(c.x, c.y) !== q) return; const d = Math.hypot(c.x - s[0], c.y - s[1]); if (d < bd) { bd = d; best = c; } }); return best ? [best.x, best.y] : s; }
function setRel2(S, a, b, op) { S.rel[a][b].op = op; S.rel[b][a].op = op; }
function genTraits(S, base) { const t = {}; ['gier', 'loyal', 'paranoia', 'ehrgeiz', 'grausam', 'charisma'].forEach(k => t[k] = clamp(Math.round((base && base[k] != null ? base[k] : 50) + rr(S, -25, 25)), 5, 98)); return t; }

/* v1.6: Persönlichkeits-Merkmale für ALLE Figuren – aus den Persönlichkeitswerten abgeleitet (max. 3, sonst das ausgeprägteste) */
const MERKMALE = {
  ehrgeizig: { n: 'Ehrgeizig', col: '#ffc23d', k: 'ehrgeiz', hi: 1, th: 75, kurz: 'greift eher nach der Macht', fx: 'Hoher Ehrgeiz: steigert den Putschdruck als Führungskraft und, als Boss, Kriegslust und Intrigen.' },
  treulos: { n: 'Treulos', col: '#ff2e55', k: 'loyal', hi: 0, th: 35, kurz: 'leicht abzuwerben, verrät eher', fx: 'Geringe Loyalität: lässt sich leichter abwerben, verweigert eher den Treueschwur und wechselt eher die Seiten.' },
  loyal: { n: 'Loyal', col: '#3cff8f', k: 'loyal', hi: 1, th: 70, kurz: 'kaum abzuwerben, putscht selten', fx: 'Hohe Loyalität: senkt Putschdruck und Verratsneigung, kaum abzuwerben.' },
  paranoid: { n: 'Paranoid', col: '#a855f7', k: 'paranoia', hi: 1, th: 70, kurz: 'entgeht eher den Ermittlern', fx: 'Hohe Paranoia: bis zu spürbar seltener im Visier der Ermittler; als Boss deckt sie Intrigen schneller auf.' },
  brutal: { n: 'Brutal', col: '#ff2e55', k: 'grausam', hi: 1, th: 75, kurz: 'mordet und rächt sich eher', fx: 'Hohe Grausamkeit: begeht eher Morde, gewinnt Duelle häufiger, rächt sich eher; als Boss kriegslustig.' },
  charismatisch: { n: 'Charismatisch', col: '#ff3ea5', k: 'charisma', hi: 1, th: 75, kurz: 'steigt schneller auf', fx: 'Hohes Charisma: wird eher befördert; als Boss mehr Bündnisse und weniger Putschdruck in der Führung.' },
  gierig: { n: 'Gierig', col: '#ffc23d', k: 'gier', hi: 1, th: 75, kurz: 'raubt eher, für Coups zu haben', fx: 'Hohe Gier: raubt eher und lässt sich für Coups und schnelle Deals gewinnen; als Boss mehr Geld-Entscheidungen und Sabotage.' },
  bescheiden: { n: 'Bescheiden', col: '#22d3ee', k: 'gier', hi: 0, th: 20, kurz: 'raubt selten', fx: 'Wenig Gier: raubt selten und ist für schnelle Deals schwer zu ködern.' },
  sorglos: { n: 'Sorglos', col: '#22d3ee', k: 'paranoia', hi: 0, th: 20, kurz: 'kein Schutz vor Ermittlern', fx: 'Kaum Paranoia: kein Bonus gegen Ermittlungen; als Boss werden Intrigen später entdeckt.' },
  bequem: { n: 'Bequem', col: '#22d3ee', k: 'ehrgeiz', hi: 0, th: 20, kurz: 'kaum Putschgefahr', fx: 'Wenig Ehrgeiz: kaum Putschdruck, kaum eigene Komplotte.' },
  besonnen: { n: 'Besonnen', col: '#22d3ee', k: 'grausam', hi: 0, th: 20, kurz: 'meidet Gewalt', fx: 'Wenig Grausamkeit: mordet selten, sucht kaum Rache, verliert Duelle eher.' },
  unscheinbar: { n: 'Unscheinbar', col: '#8a90a8', k: 'charisma', hi: 0, th: 20, kurz: 'wird selten befördert', fx: 'Wenig Charisma: wird seltener befördert; als Boss schwache Diplomatie.' } };
function merkmale(t, max) { if (!t) return []; max = max || 3; const L = [];
  Object.keys(MERKMALE).forEach(id => { const M = MERKMALE[id], v = t[M.k]; if (v == null) return; if (M.hi ? v > M.th : v < M.th) L.push([id, M.hi ? v - M.th : M.th - v]); });
  if (!L.length) { let best = null, bd = -1; Object.keys(MERKMALE).forEach(id => { const M = MERKMALE[id], v = t[M.k]; if (v == null) return; const d = M.hi ? v - 50 : 50 - v; if (d > bd) { bd = d; best = id; } }); if (best) L.push([best, 0]); }
  const seen = {}; return L.filter(([id]) => { const k = MERKMALE[id].k; if (seen[k]) return false; seen[k] = 1; return true; }).slice(0, max).map(x => x[0]); }
function mkMigrate(S) { let n = 0; chars(S).forEach(c => { if (!c.tr) { c.tr = genTraits(S); n++; } if (!c.mk) { c.mk = merkmale(c.tr); n++; } }); if (n) S.stats.v16mk = (S.stats.v16mk || 0) + n; }
function newName(S) { const n = NAMES[S.nameIdx % NAMES.length] + (S.nameIdx >= NAMES.length ? ' ' + (1 + Math.floor(S.nameIdx / NAMES.length)) : ''); S.nameIdx++; return n; }
function addGang(S, d, hx, hy, o) {
  const id = S.gangs.length;
  const g = { id, name: d.name, dat: d.dat || d.name, short: d.short, color: d.color, noArt: d.noArt || 0, glow: d.glow || null, key: d.key || d.name, pkey: d.pkey || null, cult: d.cult || null, desc: d.desc || null, alive: true, money: o.money || 8000, respect: o.respect || 50, members: o.members || 12, weapons: o.weapons || Math.round((o.members || 12) * 0.6), heat: o.heat || 15,
    hq: [hx, hy], leader: { name: '', traits: d.traits ? (S.v23b && S.day <= 1 ? v23Traits(S, d.traits) : Object.assign({}, d.traits)) : genTraits(S, o.baseTraits), since: S.day, cid: d.cid != null ? d.cid : null },
    lts: [], beliefs: { str: [], mole: 0 }, honor: rnd(S) < 0.3, lowUntil: 0, forced: null, defeats: 0, bribe: 0, tipped: -99, tribute: null, born: S.day, ehre: 50, vassal: null, cause: [], biz: [], ach: [], kills: 0, pend: [], copB: 0, polB: 0, inf: { strasse: 0, wirtschaft: 0, polizei: 0, politik: 0 } };
  S.gangs.push(g);
  if (g.leader.cid == null) { const lc = mkChar(S, { gang: id, role: 'boss', first: d.first, nick: d.nick || (d.leader ? d.leader.replace(/[„“]/g, '') : undefined), fam: d.fam, sex: d.sex || (rnd(S) < 0.15 ? 'w' : 'm'), tr: g.leader.traits, rep: ri(S, 300, 400), age: ri(S, 30, 50), bio: 'Führt die ' + gname(id) + '.' }); g.leader.cid = lc.id; achC(S, lc, 'boss'); }
  else { const lc = S.ch[g.leader.cid]; if (lc) { lc.tr.ehrgeiz = Math.max(lc.tr.ehrgeiz, 70); g.leader.traits = Object.assign({}, lc.tr); } }
  g.leader.name = S.ch[g.leader.cid] ? fullName(S.ch[g.leader.cid]) : g.leader.name;
  for (let i = 0; i < 2 + ri(S, 0, 1); i++) g.lts.push(newCharLt(S, g));
  S.rel.forEach(row => row.push(mkRel()));
  S.rel.push(S.gangs.map(() => mkRel()));
  S.gangs.forEach(o2 => { g.beliefs.str[o2.id] = strength(o2); o2.beliefs.str[id] = strength(g); });
  return g;
}
function mkRel() { return { op: 0, trust: 30, fear: 20, pact: 'none', intent: 'honest', since: 0, lastAtk: -99 }; }

/* ---------- Hilfen ---------- */
function cell(S, x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return null; return S.cells[y * W + x]; }
function capturable(c) { return c.type !== 'fluss' && c.type !== 'revier' && c.type !== 'meer' && c.type !== 'rathaus' && c.type !== 'wald'; }
function neigh(S, c) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => cell(S, c.x + dx, c.y + dy)).filter(n => n && n.type !== 'wald' && n.type !== 'fluss' && n.type !== 'meer'); }
function owned(S, gid) { return S.cells.filter(c => c.owner === gid); }
function alive(S) { return S.gangs.filter(g => g.alive); }
function incomeOf(S, c) { return Math.round(TYPES[c.type].inc * (c.drug > S.day ? 3 : 1) * (S.mood && c.q ? 0.9 + (S.mood[c.q] != null ? S.mood[c.q] : 50) / 500 : 1) * (c.poi ? poiE(c, 'inc', 1) : 1) * (S.city && S.city.mods && S.city.mods.length ? cityMod(S, c) : 1)); }
function strength(g) { if (!g.alive) return 0; const wr = Math.min(1.25, armQ(g)); return g.members * (1 + 0.6 * wr) * (0.8 + g.respect / 250); }
function T(g) { return g.leader.traits; }
function gname(i) { return '{g' + i + '}'; }
let GAPC = null; function gapInfo(S) { if (GAPC && GAPC.S === S && GAPC.d === S.day) return GAPC; let cap = 0, fr = 0, own = 0; for (const c of S.cells) { if (!capturable(c)) continue; cap++; if (c.owner < 0) fr++; else own++; } const n = Math.max(1, alive(S).length); GAPC = { S, d: S.day, free: fr / Math.max(1, cap), avg: own / n, cap }; return GAPC; }
function frontier(S, gid) { const res = []; owned(S, gid).forEach(c => neigh(S, c).forEach(n => { if (n.owner !== gid && capturable(n)) res.push({ from: c, to: n }); })); return res; }
function hourStr(S) { return String(ri(S, 0, 23)).padStart(2, '0') + ':' + String(ri(S, 0, 59)).padStart(2, '0'); }
/* ---------- Update 2 (tmp/verbessern/update2/SCHNITTSTELLE.md): Schalter + Kurier-Hilfen ---------- */
const U2 = { ROUTE_MELD: 'gewalt' /* 'gewalt' = nur Hinterhalt/Beschlagnahme im Ticker · 'aus' = gar keine Routen-Meldung im Ticker · 'alle' */, AUTO_RENNEN: false };
const RENN_RE = /[Rr]ennen|Drift-Show|Pink-Slip/;
function isRouteEv(e) { return e && (e.type === 'route' || (e.cv != null && e.hs == null)); }
function vtAdd(S, c, art, killer) { if (!S || !c) return; let V = S._vt; if (!V || V.d !== S.day) V = S._vt = { d: S.day, L: {} }; const o = V.L[c.id]; const rank = { tot: 3, verletzt: 2, knast: 1 }; if (!o || rank[art] > rank[o.art]) V.L[c.id] = { art, by: killer ? killer.id : (o ? o.by : null) }; }
let NKC = null; function nickIdx(S) { if (NKC && NKC.S === S && NKC.d === S.day && NKC.n === Object.keys(S.ch).length) return NKC.m; const m = {}; chars(S).forEach(c => { if (c.nick && c.nick.length >= 2) m['„' + c.nick + '“'] = c.id; }); NKC = { S, d: S.day, n: Object.keys(S.ch).length, m }; return m; }
function newsPeople(S, txt, cid0) { const out = []; if (cid0 != null && S.ch[cid0]) out.push(cid0); if (!txt) return out; const M = nickIdx(S); let p = 0; while ((p = txt.indexOf('„', p)) >= 0) { const q = txt.indexOf('“', p); if (q < 0) break; const id = M[txt.slice(p, q + 1)]; if (id != null && !out.includes(id)) out.push(id); p = q + 1; } return out; }
function kurierX(S, e, n) { if (!n) return; try {
  const L = newsPeople(S, (e.text || '') + ' ' + (e.story || ''), e.cid); const V = S._vt && S._vt.d === S.day ? S._vt.L : {};
  const vic = L.filter(id => V[id]).sort((a, b) => ({ tot: 3, verletzt: 2, knast: 1 }[V[b].art] - { tot: 3, verletzt: 2, knast: 1 }[V[a].art]))[0];
  n.opfer = vic != null ? vic : null; n.opferArt = vic != null ? V[vic].art : null;
  let t = vic != null && V[vic].by != null ? V[vic].by : null; if (t == null && vic != null) { const vc = S.ch[vic]; t = L.find(id => id !== vic && S.ch[id] && vc && S.ch[id].gang !== vc.gang && !V[id]); if (t === undefined) t = null; }
  n.taeter = t; n.leute = (vic != null ? [vic] : []).concat(t != null ? [t] : []).concat(L.filter(id => id !== vic && id !== t)).slice(0, 6);
  const an = HDS && HDS.anlassOf ? HDS.anlassOf(e) : 'allgemein'; const kat = HDS ? HDS.katOf(e) : 'allgemein';
  n.anlass = an; n.bilder = HDS && HDS.bilderOf ? HDS.bilderOf(e) : ['_fallback']; n.bild = 'img/kurier/' + n.bilder[0] + '.webp'; /* bilder = Schlüssel aus Neons Liste, bild = Pfad des ersten */
  if (HDS && HDS.lead) { const A = e.gangs && e.gangs[0] != null ? gname(e.gangs[0]) : '', B = e.gangs && e.gangs[1] != null ? gname(e.gangs[1]) : ''; const r = HDS.lead(S, e, A, B, newsCtx(S, e)); n.lead = r.t; n.var = r.v; }
} catch (x) { } }
/* Update 2 (Punkt 7): Kosten & Folgen jeder Entscheidungs-Option als Chips */
const FXC = { rot: '#ff2e55', gruen: '#3cff8f', blau: '#7fe3ff', gold: '#ffc23d', grau: '#8c88a6' };
function fxChip(k, t, good, i) { return { k, t, col: good == null ? FXC.grau : good ? FXC.gruen : FXC.rot, i: i || FX_I[k] || 'circle' }; }
const FX_I = { geld: 'coins', ans: 'shield', hitze: 'flame', loy: 'heart', mor: 'smile', hq: 'castle', ten: 'zap', rek: 'users', waffe: 'crosshair', knast: 'lock', verletzt: 'bandage', tod: 'skull', krieg: 'swords', frieden: 'handshake', ruf: 'crown', kasse: 'wallet', stimmung: 'home', beweise: 'file-search', block: 'map', ehre: 'award', schatz: 'gem', fahndung: 'siren', integ: 'scale', budget: 'siren', paranoia: 'eye', ehrgeiz: 'flame', risiko: 'dice-5', rival: 'target' };
const pm = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('de-DE');
const usd = v => pm(v) + ' $';
/* Update 3: Wort-Stufen statt Prozenten. stW(p): p in Prozentpunkten (auch negativ); chW(q): Wahrscheinlichkeit 0..1 */
const stW = p => { const a = Math.abs(+p || 0); return a < 5 ? 'kaum' : a < 12 ? 'leicht' : a < 25 ? 'spürbar' : a < 45 ? 'deutlich' : 'massiv'; };
const chW = q => { q = +q || 0; return q < 0.15 ? 'kaum Aussicht' : q < 0.35 ? 'eher unwahrscheinlich' : q < 0.5 ? 'ungewiss' : q < 0.65 ? 'offen' : q < 0.8 ? 'gute Aussichten' : q < 0.93 ? 'wahrscheinlich' : 'so gut wie sicher'; };
const stP = (p, neg) => (neg ? '−' : '+').repeat(Math.abs(p) < 6 ? 1 : Math.abs(p) < 15 ? 2 : 3); /* Update 2: keine Prozente in der Oberfläche (Wunsch E R) – Plus-Stufen */
const riskW = r => r >= 0.6 ? 'hoch' : r >= 0.3 ? 'mittel' : 'gering';
function fxFromE(S, e, K, ctx) { const L = []; if (!e) return L; const R = ctx && ctx.r != null && S.gangs[ctx.r] ? ' (' + gname(ctx.r) + ')' : ' (Rivale)';
  const add = (k, t, good) => L.push(fxChip(k, t, good));
  if (K === 'gd') {
    if (e.m) add('geld', usd(e.m), e.m > 0); if (e.r) add('ans', 'Ansehen ' + pm(e.r), e.r > 0); if (e.h) add('hitze', 'Hitze ' + pm(e.h), e.h < 0); if (e.w) add('waffe', 'Waffen ' + pm(e.w), e.w > 0); if (e.mem) add('rek', 'Mitglieder ' + pm(e.mem), e.mem > 0); if (e.pk) add('knast', e.pk + ' Festnahmen', false);
    if (e.ten) add('ten', 'Spannung' + R + ' ' + pm(e.ten), e.ten < 0); if (e.op) add('rival', 'Meinung' + R + ' ' + pm(e.op), e.op > 0); if (e.rr) add('rival', 'Ansehen' + R + ' ' + pm(e.rr), e.rr < 0); if (e.rm) add('rival', 'Kasse' + R + ' ' + usd(e.rm), e.rm < 0); if (e.rmem) add('rival', 'Mitglieder' + R + ' ' + pm(e.rmem), e.rmem < 0);
    if (e.war) add('krieg', 'Krieg' + R, false); if (e.peace) add('frieden', 'Waffenstillstand', true); if (e.trib) add('frieden', 'Frieden gegen Tribut', true);
    if (e.loy) add('loy', 'Loyalität ' + pm(e.loy), e.loy > 0); if (e.crep) add('ans', 'Ruf der Figur ' + pm(e.crep), e.crep > 0); if (e.jail) add('knast', e.jail + ' Tage Haft', false); if (e.free) add('knast', 'Befreiung aus der Haft', true);
    if (e.hq) add('hq', { up: 'Hauptquartier Stufe +1', fix: 'Hauptquartier repariert', dmg: 'Hauptquartier beschädigt', down: 'Hauptquartier Stufe −1' }[e.hq] || 'Hauptquartier', e.hq === 'up' || e.hq === 'fix');
    if (e.cap) add('block', e.cap + ' Block erobern', true); if (e.lose) add('block', e.lose + ' Block verlieren', false); if (e.cas) add('verletzt', e.cas + ' eigene Verluste', false); if (e.rcas) add('verletzt', e.rcas + ' Verluste' + R, true);
    if (e.wy) add('mor', 'Kriegsmüdigkeit ' + pm(e.wy), e.wy < 0); if (e.rwy) add('mor', 'Kriegsmüdigkeit' + R + ' ' + pm(e.rwy), e.rwy > 0); if (e.ehre) add('ehre', 'Ehre ' + pm(e.ehre), e.ehre > 0); if (e.civ) add('stimmung', 'Zivile Opfer – Hitze, Stimmung −', false);
    if (e.gv) add('ten', 'Groll' + R, false); if (e.lux) add('schatz', 'Luxusstück bis ' + e.lux.toLocaleString('de-DE') + ' $', true); if (e.tres) add('schatz', 'Neuer Gang-Schatz', true); if (e.steal || e.rob) add('schatz', 'Raub bei' + R, true); if (e.back) add('schatz', 'Schatz zurückholen', true); if (e.fence) add('geld', e.fence === 2 ? 'Beute zurückgeben' : 'Beute verhökern', e.fence !== 2); }
  else { const G = p => p === 'g' ? '' : p === 'r' ? R : ' (Ziel)';
    ['g', 'r'].forEach(p => { if (e[p + 'm']) add(p === 'g' ? 'geld' : 'rival', (p === 'g' ? '' : 'Kasse' + G(p) + ' ') + usd(e[p + 'm']), p === 'g' ? e[p + 'm'] > 0 : e[p + 'm'] < 0); if (e[p + 'r']) add(p === 'g' ? 'ans' : 'rival', 'Ansehen' + G(p) + ' ' + pm(e[p + 'r']), p === 'g' ? e[p + 'r'] > 0 : e[p + 'r'] < 0); if (e[p + 'h']) add('hitze', 'Hitze' + G(p) + ' ' + pm(e[p + 'h']), p === 'g' ? e[p + 'h'] < 0 : e[p + 'h'] > 0); if (e[p + 'k']) add('knast', e[p + 'k'] + ' Festnahmen' + G(p), p !== 'g'); if (e[p + 'kl']) add('knast', 'Führungskraft' + G(p) + ' in Haft', p !== 'g'); });
    if (e.gw) add('waffe', 'Waffen ' + pm(e.gw), e.gw > 0); if (e.grec) add('rek', 'Rekruten ' + pm(e.grec), true); if (e.gmem) add('rek', 'Mitglied verlässt die Gang', false); if (e.qm) add('stimmung', 'Stimmung im Viertel ' + pm(e.qm), e.qm > 0); if (e.ten) add('ten', 'Spannung' + R + ' ' + pm(e.ten), e.ten < 0);
    if (e.vm) add('geld', 'Geld des Promis ' + usd(e.vm), e.vm > 0); if (e.vf) add('ans', 'Bekanntheit ' + pm(e.vf), e.vf > 0); if (e.vl) add('loy', 'Loyalität des Promis ' + pm(e.vl), e.vl > 0); if (e.vleave) add('rek', 'Promi verlässt die Gang', false); if (e.vjoin) add('rek', 'Promi schließt sich an', true); if (e.vfeud) add('ten', 'Promi-Fehde', false); if (e.cr) add('integ', 'Ruf des Beamten ' + pm(e.cr), null); if (e.gk) add('knast', e.gk + ' Festnahmen', false); if (e.bribe) add('geld', '≈ ' + usd(-Math.round(e.bribe * 1000)) + ' Bestechung', false); if (e.kh) add('hitze', 'Hitze ' + pm(e.kh), e.kh < 0); if (e.kill) add('tod', 'Tote möglich', false); if (e.ci) add('integ', 'Integrität ' + pm(e.ci), null); if (e.cs || e.cr || e.cm) add('budget', 'Folgen für die Beamten-Karriere', null); }
  return L; }
const FX_LBL = [[/Hitze|Heat/, 'hitze', -1], [/Spannung|Groll|Paranoia|Kriegsmüdigkeit|Risiko|Unterhalt|Schmiergeld|Fahndung|Löhne/, 'ten', -1], [/Ansehen|Respekt|Ruf|Ehre/, 'ans', 1], [/Stimmung/, 'stimmung', 1], [/Beweise/, 'beweise', 0], [/Waffen(?!preise)/, 'waffe', 1], [/Waffenpreise|Preise/, 'geld', -1], [/Rekrut|Zulauf|Mitglieder/, 'rek', 1], [/Loyalität|Meinung|Vertrauen/, 'loy', 1], [/Integrität|Budget|Ehrgeiz|Politik|Einfluss/, 'integ', 0], [/Einnahmen|Einkommen|Gewinn/, 'geld', 1], [/Abwehr|Verteidigung/, 'hq', 1]];
function fxFromText(d) { const L = []; if (!d) return L; const t = String(d).replace(/\{g\d+\}/g, m => m); const seen = {};
  const reM = /([+−\-])\s?(\d{1,3}(?:\.\d{3})+|\d+)\s?\$/g; let m; while ((m = reM.exec(t))) { const v = (m[1] === '+' ? 1 : -1) * +m[2].replace(/\./g, ''); L.push(fxChip('geld', usd(v), v > 0)); }
  const reL = /([A-ZÄÖÜ][A-Za-zÄÖÜäöüß\-]+(?:\/[A-Za-zäöüß]+)?(?:[ -][a-zäöüß\-]+)?)\s?([+−\-]\s?\d+(?:,\d+)?)(\s?%)?/g;
  while ((m = reL.exec(t))) { const lbl = m[1].trim(), num = m[2].replace(/\s/g, '').replace('-', '−'), pc = !!m[3]; if (seen[lbl]) continue; seen[lbl] = 1; const hit = FX_LBL.find(([re]) => re.test(lbl)); const sgn = num[0] === '+' ? 1 : -1; const k = hit ? hit[1] : 'info'; const good = hit && hit[2] ? sgn * hit[2] > 0 : null; L.push(fxChip(k, lbl + ' ' + (pc ? stP(parseFloat(num.slice(1).replace(',', '.')), sgn < 0) : num), good)); }
  if (!L.length) { if (/Krieg wird wahrscheinlich|eskaliert|Krieg!/.test(t)) L.push(fxChip('krieg', 'Krieg wird wahrscheinlicher', false)); if (/stirbt|getötet|tot\b/.test(t)) L.push(fxChip('tod', 'Tote möglich', false)); if (/Festnahme|verhaftet|Haft/.test(t)) L.push(fxChip('knast', 'Festnahmen möglich', null)); if (/Bündnis-Stufe \+1/.test(t)) L.push(fxChip('frieden', 'Bündnis-Stufe +1', true)); }
  return L; }
/* Update 3: Audienz-Chips ([text, +1/0/−1]) → fx. Geldbeträge gelten für die Gang des Bittstellers; die Paten-Kasse bewegt sich gegenläufig (paten.js ledHook). */
function fxFromAudChips(L) { let gang = 0, risiko = null; const chips = L.map(([t, v]) => { const m = /^([+−\-])(\d+(?:[.,]\d+)?)k \$/.exec(t); if (m) { const n = +m[2].replace(',', '.') * 1000 * (m[1] === '+' ? 1 : -1); gang += n; return fxChip('geld', t + ' (Gang)', n > 0); }
    if (/^(Chance|Weigerung)/.test(t)) return fxChip('risiko', t, null);
    const hit = FX_LBL.find(([re]) => re.test(t)); return fxChip(/Gefallen/.test(t) ? 'ehre' : hit ? hit[1] : 'info', t, v > 0 ? true : v < 0 ? false : null); });
  return { kosten: Math.max(0, gang), zahlt: gang > 0 ? 'pate' : gang < 0 ? 'gang' : 'pate', kasse: -gang, chips: chips.length ? chips : [fxChip('ruhe', 'Keine direkten Folgen', null, 'circle-dashed')], risiko, fail: null, src: 'aud' }; }
function decFx(S, o, ctx, D, uo) { if (!o) return null; const K = o.fxK || null; const pate = D && D.npc === 'pate';
  if (pate && ctx && Array.isArray(ctx.chips) && uo && Array.isArray(ctx.chips[uo.i])) return fxFromAudChips(ctx.chips[uo.i]); /* Update 3: Audienzen – fx aus derselben Quelle wie ctx.chips (vorher Text-Parsing, widersprüchlich) */
  let chips = K ? fxFromE(S, o.fxE, K, ctx) : []; if (!chips.length) chips = fxFromText(uo ? uo.d : o.d);
  const fail = o.fxF && K ? fxFromE(S, o.fxF, K, ctx) : null; let risiko = o.fxP != null ? Math.round((1 - o.fxP) * 100) / 100 : null; if (risiko == null) { const m = /(\d{1,2})\s?%[^.]*?(Rettung|klappt|Chance|:)/.exec(uo ? uo.d : o.d || ''); if (m) risiko = Math.round((1 - m[1] / 100) * 100) / 100; }
  const money = chips.filter(c => c.k === 'geld'); let kosten = 0; money.forEach(c => { const v = +String(c.t).replace(/[^\d−\-]/g, '').replace('−', '-'); if (v < 0) kosten += -v; });
  chips = chips.filter(c => !/NaN|undefined/.test(c.t)); if (pate) chips.forEach(c => { if (c.k === 'geld' && /\$/.test(c.t)) { c.k = 'kasse'; c.i = FX_I.kasse; c.t = c.t + ' (Paten-Kasse)'; } });
  if (risiko) chips.push(fxChip('risiko', 'Risiko ' + riskW(risiko), null));
  if (!chips.length) chips.push(fxChip('ruhe', 'Keine direkten Folgen', null, 'circle-dashed'));
  return { kosten, zahlt: pate ? 'pate' : 'gang', chips, risiko: risiko || null, fail: fail && fail.length ? fail : null }; }
function decWho(S, ctx) { if (!ctx) return []; const W = []; const has = id => W.some(w => w.cid === id); const push = (cid, rolle) => { if (cid != null && S.ch[cid] && !has(cid)) W.push({ cid, rolle }); };
  push(ctx.c, 'handelnd'); ['k', 'd', 'v2'].forEach(f => { const o = ctx[f]; if (o && o.id != null) push(o.id, f === 'd' ? 'opfer' : 'betroffen'); }); if (ctx.c2 != null) push(typeof ctx.c2 === 'object' ? ctx.c2.id : ctx.c2, 'gegner');
  newsPeople(S, ctx.txt || '', null).forEach(id => push(id, 'betroffen')); if (ctx.g != null && S.gangs[ctx.g] && S.gangs[ctx.g].leader && !W.length) push(S.gangs[ctx.g].leader.cid, 'betroffen');
  if (ctx.cop != null) W.push({ cop: ctx.cop, rolle: 'polizist' }); if (ctx.vip != null) W.push({ vip: ctx.vip, rolle: 'promi' }); return W.slice(0, 6); }
const HEAD_OK = { 'Sonderkommission': 1, 'Erpresserbrief': 1, 'Verräter im Hof': 1, 'Rat der Bosse': 1, 'Zerfall': 1, 'Schwarzmarkt-Auktion': 1, 'Legendäre Ladung': 1, 'Neue Ära': 1, 'Kriegsziel erreicht': 1, 'Großprojekt': 1, 'Luxus-Konvoi überfallen': 1, 'Legendäre Waffe': 1, 'Alte Rechnung': 1, 'Wahlnacht': 1, 'Geschluckt!': 1, 'Imperium zerbricht': 1, 'Großer Coup': 1, 'Blutbad': 1, 'Hauptquartier gefallen!': 1, 'Kriegsbeginn': 1, 'Kriegsende': 1, 'Machtvakuum': 1, 'Putsch!': 1, 'Ausgelöscht': 1, 'Ruhmeshalle': 1, 'Fusion': 1, 'Abspaltung!': 1, 'Skandal!': 1, 'Schatzraub': 1, 'Gala der Unterwelt': 1, 'Friedensgipfel': 1, 'Ausbruch': 1, 'Pink-Slip-Rennen': 1, 'Promi-Coup': 1, 'Hit gelandet': 1, 'Zivile Opfer': 1, 'Bündnis': 1, 'Ultra-Luxus': 1, 'Abgehoben': 1, 'Hehlerring': 1, 'Rote Hochzeit': 1, 'Neuer Polizeipräsident': 1, 'Polizistenmord': 1, 'Korruptionsskandal': 1, 'Promi-Mord': 1, 'Trauer': 1, 'Promi verhaftet': 1, 'Promi angeschossen': 1, 'Dynastie': 1, 'Bombe!': 1, 'Konvoi überfallen': 1, 'Gang des Monats': 1, 'Koalition': 1, 'Koalition zerbricht': 1 };
// v0.9: exakter Ort für Meldungen – Namen aller Orte (längster Treffer gewinnt, nur eindeutige Namen)
const PN_IDX = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
function placeHit(S, text) { if (!PN_IDX) return null; let ix = PN_IDX.get(S); if (!ix || ix.day !== S.day) { const m = {}; S.cells.forEach(c => { if (!c.poi) return; const n = poiName(c); if (!n || n.length < 6) return; (m[n] = m[n] || []).push([c.x, c.y]); }); ix = { day: S.day, keys: Object.keys(m).filter(k => m[k].length === 1).sort((a, b) => b.length - a.length), m }; PN_IDX.set(S, ix); }
  for (const k of ix.keys) if (text.indexOf(k) >= 0) return ix.m[k][0]; return null; }
function log(S, e) {
  if (isRouteEv(e) && (U2.ROUTE_MELD === 'aus' || !e.cvK)) { if (e.big) { e.big = false; e.wasRouteBig = 1; } e.hd = false; if (e.prio > 1) e.prio = 1; } /* Update 2 (Punkt 3): Routen nie im Kurier, Routine-Routen nur intern */
  if (e.type === 'route' && routeMute(S, e)) { S.stats.routeMute = (S.stats.routeMute || 0) + 1; return e; } /* Mega 2.6 (FELDER §12): keine Routine-Routenmeldungen in Kriegszeiten */
  if (!S._inTick) e.live = 1;
  if (e.big && !e.hd && !HEAD_OK[e.title]) { e.big = false; e.prio = Math.max(e.prio || 0, 2); e.wasBig = 1; }
  e.id = S.evId++; e.day = S.day; if (!e.time) { if (!S._inTick && S.nowMin != null) { e.time = hm(S.nowMin); e.fixT = 1; } else e.time = S._inTick ? '00:00' : hourStr(S); }
  if (!e.cell && S._pl && e.text && e.text.indexOf(S._pl.t) >= 0) e.cell = S._pl.c; if (!e.cell && e.text && S.cells && S.cells.length) { const hit = placeHit(S, e.text); if (hit) e.cell = hit; } e.causes = e.causes || []; if (e.prio == null) e.prio = e.big ? 2 : e.type === 'story' ? 0 : 1; if (e.big) e.prio = 2; S.events.push(e);
  if (e.cid == null && e.gangs && e.gangs[0] != null && S.gangs[e.gangs[0]] && e.big) e.cid = S.gangs[e.gangs[0]].leader.cid;
  const tl = S.stats.ev || (S.stats.ev = {}); tl[e.type] = (tl[e.type] || 0) + 1;
  wEvAdd(S, wEvOf(S, e), e); /* v0.9: Kriegsereignis → Kriegsverlauf */
  if (S.events.length > 800) S.events.splice(0, S.events.length - 800);
  if (e.big && S.news) { S.news.push({ id: e.id, day: e.day, time: e.time, title: e.title, head: newsHead(S, e), sub: newsSub(S, e), img: newsImg(S, e), kat: HDS ? HDS.katOf(e) : null, text: e.text, story: e.story, type: e.type, gangs: e.gangs || [], cell: e.cell, place: e.place, cid: e.cid, war: e.war, hof: e.hof, caseId: e.caseId }); kurierX(S, e, S.news[S.news.length - 1]); if (S.news.length > 250) S.news.shift(); }
  if ((e.big || e.wasBig) && S.news) pressNews(S, e); /* v1.1: Presse-Image */
  if (e.chaos) S.player.chaos += e.chaos;
  (e.gangs || []).forEach(gi => { const g = S.gangs[gi]; if (g) { g.cause.push(e.id); if (g.cause.length > 6) g.cause.shift(); } });
  return e;
}
function inWar(S, gid) { return (S.wars || []).some(w => !w.result && (w.a === gid || w.b === gid || (w.A || []).includes(gid) || (w.B || []).includes(gid))); }
function routeMute(S, e) { if (e.big || e.tier === 3 || e.cvK === 'schuss' || e.prio >= 2) return false; if (/Hinterhalt|beschlagnahm|Asservaten|Legendäre/i.test(e.text || '')) return false; return (e.gangs || []).some(g => g != null && g >= 0 && inWar(S, g)); }
function causesOf(S, ...gids) { const out = []; gids.forEach(i => { const g = S.gangs[i]; if (g) g.cause.slice(-3).forEach(c => { if (!out.includes(c)) out.push(c); }); }); return out.slice(-4); }
function fx(S, kind, x, y, color) { S.fx.push({ kind, x, y, color, day: S.day, born: 0 }); if (S.fx.length > 60) S.fx.shift(); }
function knows(S, key) { return !!S.player.intel[key]; }
function learn(S, key) { if (!S.player.intel[key]) { S.player.intel[key] = S.day; return true; } return false; }

/* ---------- Glauben & Gerüchte ---------- */
const CLAIMS = {
  verrat: { label: '{s} plant Verrat an euch', needOther: false, desc: 'Der Hörer glaubt, die Gang plane einen Verrat an ihm.' },
  schwach: { label: '{s} ist pleite und schwach', needOther: false, desc: 'Lässt die Gang schwächer erscheinen – lädt zu Angriffen ein.' },
  cops: { label: '{s} verkauft Namen an die Cops', needOther: false, desc: 'Wer es glaubt, hasst die Gang.' },
  maulwurf: { label: 'Bei {s} sitzt ein Maulwurf', needOther: false, desc: 'Am besten der Gang selbst erzählen – macht paranoid, Säuberungen drohen.' },
  pakt: { label: '{s} hat einen Geheimpakt mit {o}', needOther: true, desc: 'Der Hörer misstraut beiden.' },
  angriff: { label: '{s} will euch überfallen', needOther: false, desc: 'Der Hörer erwartet einen Angriff und schlägt evtl. zuerst zu.' },
};
function claimTruth(S, r, hearer) {
  const s = S.gangs[r.subj];
  switch (r.claim) {
    case 'verrat': return S.rel[r.subj][hearer] && S.rel[r.subj][hearer].intent === 'betray' ? 1 : 0;
    case 'schwach': { const avg = avgStr(S); return strength(s) < avg * 0.8 || s.money < 3000 ? 1 : 0; }
    case 'cops': return s.tipped > S.day - 10 ? 1 : 0;
    case 'maulwurf': return S.spies.some(sp => sp.host === r.subj) ? 1 : 0;
    case 'pakt': return r.other != null && S.rel[r.subj][r.other] && S.rel[r.subj][r.other].pact !== 'none' ? 1 : 0;
    case 'angriff': return S.rel[r.subj][hearer] && (S.rel[r.subj][hearer].op < -40 || S.plans.some(p => p.g === r.subj && p.target === hearer)) ? 1 : 0;
  }
  return 0;
}
function rumorText(S, r) { return CLAIMS[r.claim].label.replace('{s}', gname(r.subj)).replace('{o}', r.other != null ? gname(r.other) : ''); }
function credibility(S, r, hearer, fromGang) {
  const h = S.gangs[hearer]; if (!h || !h.alive) return 0;
  const src = fromGang == null || fromGang < 0 ? 0.62 : clamp(S.rel[hearer][fromGang].trust / 100 + 0.25, 0.1, 1);
  const truth = claimTruth(S, r, hearer);
  const op = hearer !== r.subj && S.rel[hearer][r.subj] ? S.rel[hearer][r.subj].op : 0;
  const plaus = clamp(1 - op / 160, 0.55, 1.4);
  return clamp(src * (0.5 + 0.5 * truth) * (1 + T(h).paranoia / 100) * plaus, 0, 1);
}
function spreadRumor(S, claim, subj, other, hearer, origin, causes) {
  const r = { id: S.evId, claim, subj, other, origin, heard: {}, believed: {}, age: 0, causes: causes || [] };
  S.rumors.push(r); hearRumor(S, r, hearer, origin); return r;
}
function hearRumor(S, r, hearer, from) {
  if (r.heard[hearer] != null) return;
  if (hearer === r.subj && r.claim !== 'maulwurf') { r.heard[hearer] = 0; return; }
  const cred = credibility(S, r, hearer, from); r.heard[hearer] = cred;
  if (cred > 0.5) { r.believed[hearer] = cred; applyBelief(S, r, hearer, cred); }
}
function rumorLine(S, r, hs, cr) { const t = '„' + rumorText(S, r).replace('an euch', 'an ihnen').replace('euch', 'sie') + '“'; const n = hs.length; /* v2.3: eine Tickerzeile je Gerücht und Tag statt einer pro Gang */
  if (n === 1) return gname(hs[0]) + ' glauben: ' + t + ' (' + chW(cr) + ')';
  const L = hs.map(x => gname(x)); return 'Gerücht macht die Runde: ' + (n <= 3 ? L.slice(0, -1).join(', ') + ' und ' + L[n - 1] : L.slice(0, 2).join(', ') + ' und ' + (n - 2) + ' weitere Gangs') + ' glauben: ' + t; }
function applyBelief(S, r, h, cred) {
  const g = S.gangs[h], s = r.subj;
  let e = r.ag && r.ag.d === S.day ? S.events.find(x => x.id === r.ag.id) : null; /* v2.3: gleiche Gerüchte am selben Tag in einer Zeile zusammenfassen */
  if (e) { r.ag.h.push(h); e.text = rumorLine(S, r, r.ag.h, cred); if (!e.gangs.includes(h)) { e.gangs.push(h); const gg = S.gangs[h]; if (gg) { gg.cause.push(e.id); if (gg.cause.length > 6) gg.cause.shift(); } } S.stats.rumAgg = (S.stats.rumAgg || 0) + 1; }
  else { e = log(S, { text: rumorLine(S, r, [h], cred), type: 'geruecht', color: '#a855f7', gangs: [h, s], causes: r.causes.slice() }); r.ag = { d: S.day, id: e.id, h: [h] }; }
  if (h === s) { if (r.claim === 'maulwurf') { g.beliefs.mole = clamp(g.beliefs.mole + 0.55, 0, 1); T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99); } return; }
  const R = S.rel[h][s];
  switch (r.claim) {
    case 'verrat': R.op -= 30; R.trust = Math.max(0, R.trust - 35); if (R.pact !== 'none' && cred > 0.7) breakPact(S, h, s, 'misstrauen', e.id); g.alert = { from: s, until: S.day + 4 }; break;
    case 'schwach': g.beliefs.str[s] *= 0.55; break;
    case 'cops': R.op -= 25; R.trust = Math.max(0, R.trust - 15); break;
    case 'maulwurf': break;
    case 'pakt': R.op -= 15; if (r.other != null && S.rel[h][r.other]) S.rel[h][r.other].op -= 15; break;
    case 'angriff': R.op -= 25; g.alert = { from: s, until: S.day + 4 }; withG(S, 'revier', 'Angriffspläne auf das Revier', () => addTen(S, h, s, 8)); break;
  }
  R.op = clamp(R.op, -100, 100);
}
function phasePerception(S) {
  S.rumors.slice().forEach(r => {
    r.age++;
    Object.keys(r.heard).map(Number).forEach(k => {
      alive(S).forEach(o => {
        if (o.id === k || r.heard[o.id] != null || !S.gangs[k].alive) return;
        const contact = S.rel[k][o.id].op > -10 ? 1 : 0.35;
        const cha = r.origin != null && r.origin >= 0 && S.gangs[r.origin] ? T(S.gangs[r.origin]).charisma : 60;
        if (rnd(S) < (0.22 + 0.004 * cha) * contact) {
          if (!r.mutated && rnd(S) < 0.03) { const others = alive(S).filter(x => x.id !== r.subj); if (others.length) { const m = Object.assign({}, r, { heard: {}, believed: {}, ag: null, subj: pick(S, others).id, mutated: true, causes: r.causes.slice() }); /* v2.3: Mutation 10 % → 3 %, Ableger mutieren nicht weiter (Gerüchte-Flut) */ if (m.other === m.subj) m.other = r.subj; r.heard[o.id] = 0; S.rumors.push(m); hearRumor(S, m, o.id, k); return; } }
          hearRumor(S, r, o.id, k);
        }
      });
    });
  });
  S.rumors = S.rumors.filter(r => r.age < 8);
  S.spies.slice().forEach(sp => {
    const host = S.gangs[sp.host]; if (!host || !host.alive) { removeSpy(S, sp); return; }
    const pDetect = 0.035 + 0.0015 * T(host).paranoia + 0.02 * sp.uses + host.beliefs.mole * 0.12 + rbo(host, 'spaeher') * 0.6 + 0.02 * bfx(host, 'spy') + 0.04 * armSh(host, 'funk'); /* v1.2 Funk & Abhörtechnik */
    if (sp.uses > 0 && rnd(S) < pDetect) {
      removeSpy(S, sp); T(host).paranoia = clamp(T(host).paranoia + 4, 0, 99); host.beliefs.mole = 0; { const sv = chars(S).find(x => x.gang === host.id && x.rl === 'spaeher' && x.st === 'frei'); if (sv) { rpAdd(sv, 4); bio(S, sv, 'Enttarnt einen Spitzel.'); } }
      if (sp.owner === 'P') {
        const traced = rnd(S) < 0.5;
        log(S, { text: gname(sp.host) + ' enttarnen deinen Spitzel „' + sp.name + '“.' + (traced ? ' Gerüchte über den Paten machen die Runde.' : ''), type: 'spion', color: '#ff3ea5', gangs: [sp.host], chaos: 3 });
        if (traced) expose(S);
      } else if (S.gangs[sp.owner]) {
        const R = S.rel[sp.host][sp.owner]; R.op = clamp(R.op - 30, -100, 100); R.trust = Math.max(0, R.trust - 30); grv(S, sp.host, sp.owner, 'spitzel', 'Spitzel „' + sp.name + '“ enttarnt', 9); addTen(S, sp.host, sp.owner, 5);
        if (R.pact !== 'none') breakPact(S, sp.host, sp.owner, 'spitzel');
        const spxNew = memOk(S, 'spx' + sp.host + '_' + sp.owner, 20); memSet(S, 'spx' + sp.host + '_' + sp.owner); /* v1.1: Wiederholungen gleicher Paare nur intern */
        log(S, { secret: spxNew ? undefined : 1, text: vary(S, 'spx', [gname(sp.host) + ' enttarnen „' + sp.name + '“ – einen Spitzel der ' + gname(sp.owner) + '.', 'Aufgeflogen: „' + sp.name + '“ hat für die ' + gname(sp.owner) + ' spioniert. Die ' + gname(sp.host) + ' sind außer sich.', 'Ein Handy mit falscher SIM-Karte verrät „' + sp.name + '“ – Spitzel der ' + gname(sp.owner) + ' bei den ' + gname(sp.host) + '.', 'Die ' + gname(sp.host) + ' stellen „' + sp.name + '“ eine Falle – und erwischen einen Maulwurf der ' + gname(sp.owner) + '.']), type: 'spion', color: '#3b82f6', gangs: [sp.host, sp.owner], chaos: 3 });
      }
      return;
    }
    if (sp.owner !== 'P' && !sp.turned && sp.loyal < 40 && rnd(S) < 0.05) { sp.turned = true; log(S, { text: gname(sp.host) + ' haben den Spitzel „' + sp.name + '“ umgedreht – er liefert den ' + gname(sp.owner) + ' jetzt falsche Infos.', type: 'spion', color: '#3b82f6', gangs: [sp.host, sp.owner], secret: true }); learnMaybe(S, sp.host, 'turned:' + sp.id); }
    sp.uses++;
    reportSpy(S, sp);
  });
  alive(S).forEach(g => alive(S).forEach(o => { if (o.id === g.id) return; const truth = strength(o); let b = g.beliefs.str[o.id] == null ? truth : g.beliefs.str[o.id]; b += (truth - b) * 0.18; g.beliefs.str[o.id] = b; }));
}
function reportSpy(S, sp) {
  const host = S.gangs[sp.host];
  if (sp.owner === 'P') {
    const found = [];
    alive(S).forEach(o => { if (o.id === sp.host) return; const r = S.rel[sp.host][o.id];
      if (r.pact === 'secret' && learn(S, 'pact:' + Math.min(sp.host, o.id) + '-' + Math.max(sp.host, o.id))) found.push('Geheimpakt zwischen ' + gname(sp.host) + ' und ' + gname(o.id));
      if (r.intent === 'betray' && learn(S, 'intent:' + sp.host + '-' + o.id)) found.push(gname(sp.host) + ' planen Verrat an ' + gname(o.id));
    });
    S.spies.forEach(s2 => { if (s2.host === sp.host && s2.owner !== 'P' && learn(S, 'spy:' + s2.id)) found.push('Spitzel der ' + gname(s2.owner) + ' bei ' + gname(sp.host) + ': „' + s2.name + '“'); });
    S.spies.forEach(s2 => { if (s2.owner === sp.host && learn(S, 'spy:' + s2.id)) found.push(gname(sp.host) + ' haben einen Spitzel bei ' + gname(s2.host)); });
    if (found.length) log(S, { text: 'Dein Spitzel „' + sp.name + '“ meldet: ' + found[0] + '.', type: 'spion', color: '#ff3ea5', gangs: [sp.host] });
    return;
  }
  const owner = S.gangs[sp.owner]; if (!owner || !owner.alive) { removeSpy(S, sp); return; }
  if (sp.turned) { owner.beliefs.str[sp.host] = strength(host) * 0.45; owner.trap = { host: sp.host, until: S.day + 4 }; return; }
  owner.beliefs.str[sp.host] = strength(host);
  const r = S.rel[sp.host][sp.owner];
  if (r.intent === 'betray' && !sp.toldBetray) { sp.toldBetray = true; S.rel[sp.owner][sp.host].op = clamp(S.rel[sp.owner][sp.host].op - 40, -100, 100); S.rel[sp.owner][sp.host].trust = 0; owner.alert = { from: sp.host, until: S.day + 4 };
    log(S, { text: 'Spitzel „' + sp.name + '“ warnt die ' + gname(sp.owner) + ': ' + gname(sp.host) + ' planen Verrat!', type: 'spion', color: '#3b82f6', gangs: [sp.owner, sp.host], secret: true }); learnMaybe(S, sp.owner, 'warn:' + sp.id); }
  alive(S).forEach(o => { if (o.id !== sp.host && o.id !== sp.owner && S.rel[sp.host][o.id].pact === 'secret') { owner.secretOn = owner.secretOn || {}; owner.secretOn[sp.host] = { kind: 'pakt', other: o.id }; } });
}
function removeSpy(S, sp) { const i = S.spies.indexOf(sp); if (i >= 0) S.spies.splice(i, 1); }
function expose(S) { S.player.exposure = Math.min(3, S.player.exposure + 1); alive(S).forEach(g => T(g).paranoia = clamp(T(g).paranoia + 5, 0, 99)); }
function learnMaybe(S, gid, key) { if (S.spies.some(sp => sp.owner === 'P' && sp.host === gid)) learn(S, key); }

/* ---------- Pakte ---------- */
function makePact(S, a, b, kind, causes) {
  [[a, b], [b, a]].forEach(([i, j]) => { const r = S.rel[i][j]; r.pact = kind; r.since = S.day; r.intent = 'honest'; r.al = Math.max(1, r.al || 0); r.alDay = S.day; r.op = clamp(r.op + 15, -100, 100); r.trust = clamp(r.trust + 12, 0, 100); });
  if (kind === 'secret') { log(S, { text: vary(S, 'sk', [gname(a) + ' und ' + gname(b) + ' schließen heimlich einen Pakt.', 'Geheimtreffen: ' + gname(a) + ' und ' + gname(b) + ' einigen sich – niemand soll es wissen.']), type: 'pakt', color: '#ff3ea5', gangs: [a, b], secret: true, causes }); learnMaybe(S, a, 'pact:' + Math.min(a, b) + '-' + Math.max(a, b)); learnMaybe(S, b, 'pact:' + Math.min(a, b) + '-' + Math.max(a, b)); }
  else log(S, { text: vary(S, 'pk', [gname(a) + ' und ' + gname(b) + ' schließen einen Nichtangriffspakt.', 'Handschlag ' + placeIn(S, hqQ(S, S.gangs[a]), a) + ': ' + gname(a) + ' und ' + gname(b) + ' versprechen, sich nicht anzugreifen.', gname(a) + ' und ' + gname(b) + ' teilen die Straße – vorerst. Ein Nichtangriffspakt ist besiegelt.', 'Zwei Anführer, ein Tisch, eine Flasche: ' + gname(a) + ' und ' + gname(b) + ' werden Partner.']), type: 'pakt', color: '#3cff8f', gangs: [a, b], causes, title: 'Bündnis', prio: 1 });
}
function breakPact(S, a, b, why, cause) {
  if (S.rel[a][b].pact === 'none') return;
  [[a, b], [b, a]].forEach(([i, j]) => { const r = S.rel[i][j]; r.pact = 'none'; r.intent = 'honest'; r.al = 0; });
  S.meetings = S.meetings.filter(m => !((m.a === a && m.b === b) || (m.a === b && m.b === a)) || m.reason === 'spieler');
  const txt = { misstrauen: ' kündigen den Pakt mit den ', spitzel: ' brechen mit den ', putsch: ' – die neue Führung kündigt den Pakt mit den ' }[why];
  if (txt) log(S, { text: gname(a) + txt + gname(b) + '.', type: 'pakt', color: '#ff2e55', gangs: [a, b], causes: cause ? [cause] : [] });
}

/* ---------- Utility-KI ---------- */
function avgStr(S) { const a = alive(S); return a.reduce((s, g) => s + strength(g), 0) / Math.max(1, a.length); }
function betrayalCalc(S, g, o) {
  const t = T(g), R = S.rel[g.id][o.id];
  const weak = clamp(1 - (g.beliefs.str[o.id] || strength(o)) / Math.max(1, strength(g)), 0, 1);
  const loot = Math.min(15, (o.biz || []).length * 3 + Math.max(0, o.money) / 25000);
  const temp = 0.4 * t.gier + 0.4 * t.ehrgeiz + 20 * weak + g.bribe * 0.5 + loot + Math.min(12, Math.max(0, S.day - R.since - 6) / 3) + (S.city.wx && S.city.wx.k === 'nebel' ? 4 : 0);
  const rest = 0.6 * t.loyal + 0.4 * R.trust + 0.3 * R.fear + (g.honor ? 15 : 0) + Math.max(0, 12 - (S.day - R.since) * 2);
  return { temp, rest, diff: temp - rest };
}
function cellName(c) { const y = c.y; return (y < 26 ? String.fromCharCode(65 + y) : 'Z' + String.fromCharCode(65 + y - 26)) + (c.x + 1); } /* v2.0.2: ab Zeile 27 ZA, ZB … statt Sonderzeichen ([, `, …) */
function forcedOn(S, g, mode, ti) { return g.forced && g.forced.until > S.day && g.forced.mode === mode && g.forced.target === ti; }
function think(S, g) {
  const t = T(g), opts = [];
  const myStr = strength(g); const ownedC = owned(S, g.id); const fr = frontier(S, g.id);
  const wartime = warsOf(S, g.id).length > 0;
  const low = g.lowUntil > S.day;
  const add = (o) => { if (o.score > 0) opts.push(o); };
  const neutral = fr.filter(f => f.to.owner === -1);
  if (neutral.length && g.members >= 4 && g.money >= 500 && !low) {
    /* v2.0: Lücken füllen – freie Blocks werden attraktiver, solange die Stadt Löcher hat; große Gangs bekommen keinen Bonus (kein Schneeball) */
    const gp = gapInfo(S); const big = ownedC.length / Math.max(1, gp.avg); const gap = S.day > 40 ? clamp((gp.free - 0.06) / 0.22, 0, 1) : 0; const gapB = big < 1.2 ? gap * (0.22 + 0.25 * (1.2 - big)) : 0;
    const fillV = c => incomeOf(S, c) + (gap ? 90 * neigh(S, c).filter(n => n.owner === g.id).length : 0);
    const best = neutral.reduce((a, b) => fillV(b.to) > fillV(a.to) ? b : a);
    const marg = Math.max(0, ownedC.length - 19 - Math.round(30 * gap * (big < 1.2 ? 1 : 0))) * 10; const net = (g.income || 0) - (g.upkeep || 0);
    add({ type: 'expand', cell: best.to, score: 0.32 + gapB + 0.25 * (1 - clamp(g.money / 40000, 0, 1)) + 0.2 * t.ehrgeiz / 100 + incomeOf(S, best.to) / 3000 - (g.members < ownedC.length * 2 ? 0.2 * (1 - gap * 0.7) : 0) - (marg > incomeOf(S, best.to) ? 0.45 : 0) - (net < 0 ? 0.3 : 0),
      label: 'Block ' + cellName(best.to) + ' übernehmen', why: '+' + incomeOf(S, best.to) + ' $/Tag · Ehrgeiz ' + t.ehrgeiz });
  }
  if (!low && S.city.festival <= S.day && g.members >= 5) {
    const byTarget = {};
    fr.filter(f => f.to.owner >= 0).forEach(f => { (byTarget[f.to.owner] = byTarget[f.to.owner] || []).push(f.to); });
    Object.keys(byTarget).map(Number).forEach(ti => {
      const tg = S.gangs[ti]; const R = S.rel[g.id][ti];
      if (R.pact !== 'none') return;
      if (forcedOn(S, g, 'frieden', ti)) return;
      if (g.vassal && g.vassal.to === ti && g.vassal.until > S.day) return;
      const wr = warBetween(S, g.id, ti);
      if (!wr) { if (treatyOf(S, g.id, ti) || talkOf(S, g.id, ti)) return; const hate0 = clamp(-R.op / 100, 0, 1); const psc = 0.04 + 0.22 * hate0 + 0.08 * t.grausam / 100 + (forcedOn(S, g, 'angriff', ti) ? 0.5 : 0) + (R.lastAtk > S.day - 6 ? 0.08 : 0);
        add({ type: 'provoke', target: ti, score: psc, label: gname(ti) + ' provozieren', why: 'kein Krieg – Druck aufbauen · Hass ' + Math.round(hate0 * 100) }); return; }
      if (wr.lvl === 1 && (S.day + g.id) % 2) return;
      const bel = g.beliefs.str[ti] || strength(tg);
      const adv = clamp((myStr - bel * 0.9) / Math.max(1, myStr), -1, 1);
      const hate = clamp(-R.op / 100, 0, 1);
      const revenge = R.lastAtk > S.day - 6 ? 0.18 : 0;
      const alertB = g.alert && g.alert.from === ti && g.alert.until > S.day ? 0.15 : 0;
      const wb0 = warBetween(S, g.id, ti); const val = (c) => incomeOf(S, c) + (c.hqi != null && S.hqb && S.hqb[c.hqi].orig === g.id ? 800 : 0) + (c.hqi != null && S.hqb && wb0 && wb0.lvl >= 2 && S.hqb[c.hqi].orig === ti && (S.hqb[c.hqi].dmg || 0) >= 2 ? 900 : c.x === tg.hq[0] && c.y === tg.hq[1] ? -400 : 0) + (wb0 && wb0.goal && wb0.goal.k === 'block' && wb0.goal.by === g.id && !wb0.goal.done && wb0.goal.x === c.x && wb0.goal.y === c.y ? 1500 : 0) + (1 - ctlOf(S, c)) * 1200; /* v1.3: Kriegsziel · v2.3: lose gehaltene Blocks locken */
      const cell0 = byTarget[ti].reduce((a, b) => val(b) > val(a) ? b : a);
      let sc = 0.16 + 0.38 * adv + 0.18 * t.ehrgeiz / 100 + 0.12 * t.grausam / 100 + 0.28 * hate + revenge + alertB + incomeOf(S, cell0) / 5000 - 0.25 * g.heat / 100 - (R.fear / 100) * 0.15 + (S.city.heatwave > S.day ? 0.08 : 0) + (S.city.wx && S.city.wx.k === 'smog' ? -0.03 : S.city.wx && S.city.wx.k === 'nebel' ? 0.04 : 0);
      if (forcedOn(S, g, 'angriff', ti)) sc += 0.6; if (wb0 && wb0.goal && wb0.goal.k === 'block' && wb0.goal.by === g.id && !wb0.goal.done && wb0.goal.x === cell0.x && wb0.goal.y === cell0.y) sc += 0.15; /* Update 3: Kriegsziel zieht an */
      sc = sc * [0, 0.7, 0.85, 1, 1.1][wr.lvl] + 0.08 * wr.lvl;
      add({ type: 'attack', target: ti, cell: cell0, war: wr.id, score: sc, label: gname(ti) + ' angreifen (' + cellName(cell0) + ')', why: 'Stärke-Vorteil ' + stW(adv * 100) + ' · Hass ' + Math.round(hate * 100) + (revenge ? ' · Rache' : '') });
    });
  }
  alive(S).forEach(o => {
    if (o.id === g.id) return; const R = S.rel[g.id][o.id]; if (R.pact !== 'none') return;
    const common = alive(S).some(x => x.id !== g.id && x.id !== o.id && S.rel[g.id][x.id].op < -30 && S.rel[o.id][x.id].op < -30) ? 1 : 0;
    const weak = clamp(1 - myStr / Math.max(1, avgStr(S)), 0, 1);
    const pacts = alive(S).filter(x => x.id !== g.id && S.rel[g.id][x.id].pact !== 'none').length;
    const secret = common > 0 || t.paranoia > 55;
    const sc = 0.26 + 0.25 * t.charisma / 100 + 0.3 * common + 0.25 * R.op / 100 + 0.2 * weak - 0.15 * t.paranoia / 100 - 0.14 * pacts + (S.city.festival > S.day ? 0.2 : 0);
    if (R.op > -20) add({ type: 'pact', target: o.id, secret, score: sc, label: (secret ? 'Geheimpakt mit ' : 'Bündnis mit ') + gname(o.id), why: (common ? 'gemeinsamer Feind · ' : '') + 'Meinung ' + Math.round(R.op) });
  });
  alive(S).forEach(o => {
    if (o.id === g.id) return; const R = S.rel[g.id][o.id]; if (R.pact === 'none' || R.intent === 'betray') return;
    const v = betrayalCalc(S, g, o);
    if ((v.diff > 20 && !(g.lastBetray > S.day - 60) && !(S.lastBetray > S.day - 30) && !warsOf(S, g.id).length) || forcedOn(S, g, 'angriff', o.id)) add({ type: 'betray', target: o.id, score: clamp((v.diff - 8) / 40, 0.3, 1) + 0.12 + (forcedOn(S, g, 'angriff', o.id) ? 0.4 : 0), label: 'Hinterhalt beim Treffen mit ' + gname(o.id), why: 'Versuchung ' + Math.round(v.temp) + ' vs. Hemmung ' + Math.round(v.rest) });
  });
  if (g.money >= 2000) add({ type: 'recruit', score: 0.1 + 0.42 * (1 - clamp(g.members / 45, 0, 1)) + 0.15 * t.charisma / 100 + g.respect / 500 + (wartime ? 0.1 : 0) + clamp(g.money / 200000, 0, 0.15) - (g.money < 5000 ? 0.15 : 0) - (g.members > ownedC.length * 3 ? 0.35 : 0), label: 'Neue Leute rekrutieren', why: g.members + ' Mitglieder · Respekt ' + Math.round(g.respect) });
  if (g.heat > 55 && !low) add({ type: 'lowkey', score: (g.heat - 45) / 60 + t.paranoia / 400, label: 'Untertauchen', why: 'Hitze ' + Math.round(g.heat) });
  if (g.money >= 2200) add({ type: 'weapons', score: 0.12 + 0.45 * (1 - clamp(g.weapons / Math.max(1, g.members), 0, 1)) + (wartime ? 0.15 : 0), label: 'Waffen kaufen', why: g.weapons + ' Waffen für ' + g.members + ' Leute' });
  if (g.money >= 2500 && !(g.spyCd > S.day) && S.spies.filter(sp => sp.owner === g.id).length < 2) { /* v2.3: Abklingzeit gegen das Spitzel-Karussell */ const tgt = alive(S).filter(o => o.id !== g.id && !S.spies.some(sp => sp.owner === g.id && sp.host === o.id)).sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op)[0];
    if (tgt) add({ type: 'spy', target: tgt.id, score: 0.02 + 0.26 * t.paranoia / 100 + clamp(-S.rel[g.id][tgt.id].op / 400, 0, 0.15), label: 'Spitzel zu ' + gname(tgt.id) + ' schicken', why: 'Paranoia ' + t.paranoia }); }
  if (g.beliefs.mole > 0.3) add({ type: 'purge', score: g.beliefs.mole * 0.75 + t.paranoia / 300, label: 'Eigene Reihen säubern', why: 'Maulwurf-Verdacht ' + stW(g.beliefs.mole * 100) });
  alive(S).forEach(o => { if (o.id === g.id) return; const R = S.rel[g.id][o.id]; if (R.op < -40 && strength(o) > myStr) add({ type: 'tip', target: o.id, score: 0.05 + 0.25 * (-R.op / 100) + 0.1 * (1 - t.loyal / 100) - (S.day - g.tipped < 8 ? 1 : 0), label: gname(o.id) + ' bei den Cops verpfeifen', why: 'zu stark für offenen Kampf' }); });
  const hated = alive(S).filter(o => o.id !== g.id && S.rel[g.id][o.id].op < -35);
  if (hated.length >= 2 && g.members >= 8) { const [a, b] = hated; add({ type: 'falseflag', victim: a.id, framed: b.id, score: 0.04 + 0.2 * t.grausam / 100 + 0.12 * t.paranoia / 100, label: 'Falsche Flagge: ' + gname(a.id) + ' im Namen der ' + gname(b.id), why: 'zwei Feinde gegeneinander' }); }
  if (g.secretOn) Object.keys(g.secretOn).map(Number).forEach(ti => { const tg = S.gangs[ti]; if (tg && tg.alive && !tg.tribute) add({ type: 'blackmail', target: ti, score: 0.2 + 0.4 * t.gier / 100, label: gname(ti) + ' erpressen', why: 'kennt deren Geheimpakt' }); });
  alive(S).forEach(o => { if (o.id === g.id) return; const R = S.rel[g.id][o.id]; if (R.op < -30 && !(g.rumCd > S.day)) add({ type: 'rumor', target: o.id, /* v2.3: Abklingzeit je Gang */ score: 0.04 + 0.2 * t.charisma / 100 + 0.1 * (-R.op / 100), label: 'Gerücht über ' + gname(o.id) + ' streuen', why: 'Charisma ' + t.charisma }); });
  const bch = bizChoice(S, g, g.money - (15000 + g.members * 400));
  { const V = BIZ.villahq, vb = g.money - (15000 + g.members * 400); if (V && !hasBiz(g, 'villahq') && vb >= V.price * 1.5 && gLvl(g) >= 6 && !wartime) add({ type: 'invest', k: 'villahq', x: g.hq[0], y: g.hq[1], up: 0, cost: V.price, score: 0.15 + 0.25 * t.gier / 100 + clamp((vb - V.price * 1.5) / (V.price * 10), 0, 0.25), label: V.name + ' kaufen', why: V.price.toLocaleString('de-DE') + ' $ · ' + V.desc }); } /* v2.3: Luxus-Villa (HQ) wird wirklich gekauft – bizChoice schließt HQ-Geschäfte aus; Schritt 3: Schwelle 3× → 1,5× Preis (Geld fließt jetzt auch in Anwesen) */
  if (bch) { const d = BIZ[bch.k];
    add({ type: 'invest', k: bch.k, x: bch.c ? bch.c.x : null, y: bch.c ? bch.c.y : null, up: bch.up ? 1 : 0, cost: bch.cost, score: 0.3 + 0.25 * t.gier / 100 + clamp(g.money / (bch.cost * 4), 0, 0.25) - (wartime ? 0.1 : 0), label: (bch.up ? d.name + ' ausbauen (Stufe ' + ((bch.b.lv || 1) + 1) + ')' : d.name + ' eröffnen'), why: bch.cost.toLocaleString('de-DE') + ' $ · ' + bizDesc(d, bch.up ? (bch.b.lv || 1) + 1 : 1) }); }
  if (g.heat > 40 && g.money > 15000 && (g.copB || 0) < 40) add({ type: 'schmieren', score: 0.12 + (g.heat - 40) / 120 + t.gier / 600, label: 'Polizisten schmieren', why: 'Hitze ' + Math.round(g.heat) + ' · 8.000 $' });
  if (g.money > 60000 && (g.polB || 0) < 40) add({ type: 'spende', score: 0.08 + t.ehrgeiz / 400 + t.charisma / 500, label: 'Wahlkampfspende', why: 'Politik-Einfluss · 20.000 $' });
  opts.forEach(o => { if (g.bribe > 0 && (o.type === 'attack' || o.type === 'betray' || o.type === 'expand')) o.score += g.bribe / 100; });
  opts.sort((a, b) => b.score - a.score);
  return opts;
}
function quote(S, g, opts) {
  const o = opts[0]; if (!o || o.score < 0.35) return '„Abwarten. Wer sich zuerst bewegt, verliert.“';
  const n = (i) => S.gangs[i] ? gname(i) : '?';
  switch (o.type) {
    case 'betray': return '„Die ' + n(o.target) + ' vertrauen mir. Das wird ihr letzter Fehler.“';
    case 'provoke': return '„Die ' + n(o.target) + ' sollen spüren, wem die Straße gehört. Noch ohne Blut.“';
    case 'attack': return '„Die ' + n(o.target) + ' werden schwach. Zeit, ihnen ' + cellName(o.cell) + ' abzunehmen.“';
    case 'expand': return '„Da draußen liegt Geld auf der Straße. Wir nehmen es uns.“';
    case 'pact': return o.secret ? '„Niemand muss wissen, dass ich mit den ' + n(o.target) + ' rede.“' : '„Zusammen mit den ' + n(o.target) + ' sind wir unantastbar.“';
    case 'recruit': return '„Wir brauchen mehr Leute. Hungrige Leute.“';
    case 'lowkey': return '„Die Cops sind überall. Kopf runter, bis es abkühlt.“';
    case 'weapons': return '„Ohne Eisen sind wir nur ein Jugendclub.“';
    case 'spy': return '„Ich will wissen, was die ' + n(o.target) + ' hinter verschlossenen Türen sagen.“';
    case 'purge': return '„Einer von uns redet. Ich finde ihn.“';
    case 'tip': return '„Sollen doch die Bullen die Drecksarbeit machen.“';
    case 'falseflag': return '„Wenn ' + n(o.victim) + ' und ' + n(o.framed) + ' sich zerfleischen, lache ich zuletzt.“';
    case 'blackmail': return '„Ich weiß etwas, das die ' + n(o.target) + ' teuer zu stehen kommt.“';
    case 'rumor': return '„Ein paar Worte am richtigen Tresen, und die ' + n(o.target) + ' haben ein Problem.“';
  }
  return '„…“';
}
const DIPLO = { pact: 1, betray: 1, spy: 1, rumor: 1, blackmail: 1, tip: 1, falseflag: 1, purge: 1 };
function phaseDecide(S) {
  alive(S).forEach(g => {
    if ((S.day + g.id) % (T(g).ehrgeiz > 70 ? 1 : 2) !== 0) return;
    const opts = think(S, g);
    opts.forEach(o => o.score *= rr(S, 0.9, 1.1));
    opts.sort((a, b) => b.score - a.score);
    const main = opts.find(o => !DIPLO[o.type]), dip = opts.find(o => DIPLO[o.type]);
    muse(S, g, opts, main && main.score >= 0.35 ? main : dip);
    const causes = causesOf(S, g.id);
    if (main && main.score >= 0.35) S.plans.push(Object.assign({ g: g.id, causes }, main));
    if (!dip || dip.score < 0.33) return;
    const best = dip;
    if (best.type === 'betray') {
      S.rel[g.id][best.target].intent = 'betray'; g.lastBetray = S.day; S.lastBetray = S.day;
      log(S, { text: g.leader.name + ' (' + gname(g.id) + ') plant heimlich einen Hinterhalt gegen die ' + gname(best.target) + '.', type: 'plan', color: '#ff3ea5', gangs: [g.id], secret: true, causes });
      learnMaybe(S, g.id, 'intent:' + g.id + '-' + best.target);
      S.meetings.push({ a: g.id, b: best.target, day: S.day + 2, reason: 'verrat', causes });
      return;
    }
    S.plans.push(Object.assign({ g: g.id, causes }, best));
  });
}

/* ---------- Auflösung ---------- */
function phaseResolve(S) {
  const plans = S.plans; S.plans = [];
  plans.forEach(p => {
    const g = S.gangs[p.g]; if (!g || !g.alive) return;
    const tg = p.target != null ? S.gangs[p.target] : null;
    if (tg && !tg.alive) return;
    switch (p.type) {
      case 'expand': if (p.cell.owner === -1 && g.money >= 500) { g.money -= 500; led(S, g, 'Expansion (neue Straßen)', -500); p.cell.owner = g.id; g.respect = clamp(g.respect + 1, 0, 100); if (incomeOf(S, p.cell) >= 450 || rnd(S) < 0.15) log(S, { text: vary(S, 'exp', [gname(g.id) + ' übernehmen ' + poiName(p.cell) + ' (' + p.cell.q + ').', 'Neues Revier: Die ' + gname(g.id) + ' stecken ' + poiName(p.cell) + ' ' + inQ(p.cell.q) + ' ab.', gname(g.id) + ' kassieren ab sofort ' + poiAt(p.cell) + ' (' + p.cell.q + ').', 'Graffiti in Gangfarben ' + poiAt(p.cell) + ': Das gehört jetzt den ' + gname(g.id) + '.']), type: 'revier', color: g.color, gangs: [g.id], cell: [p.cell.x, p.cell.y] }); } break;
      case 'attack': if (warBetween(S, g.id, tg.id)) battle(S, g.id, tg, p.cell, null, p.causes); break;
      case 'provoke': { withG(S, rnd(S) < 0.5 ? 'beleid' : 'revier', rnd(S) < 0.5 ? 'Provokation an der Grenze' : 'Übersprühte Graffiti im Revier', () => addTen(S, g.id, tg.id, ri(S, 2, 4) + (forcedOn(S, g, 'angriff', tg.id) ? 15 : 0))); S.rel[tg.id][g.id].op = clamp(S.rel[tg.id][g.id].op - 3, -100, 100);
        if (rnd(S) < 0.3) { const x = pickActor(S, g.id); const q = hqQ(S, tg); log(S, { text: pick(S, ['Die ' + gname(g.id) + ' übersprühen Graffiti der ' + gname(tg.id) + ' ' + inQ(q) + '.', (x ? '„' + x.nick + '“ (' + gname(g.id) + ')' : 'Ein Trupp der ' + gname(g.id)) + ' taucht provozierend ' + placeIn(S, q) + ' auf, dem Treffpunkt der ' + gname(tg.id) + '.', 'Die ' + gname(g.id) + ' verkaufen demonstrativ auf Gebiet der ' + gname(tg.id) + '.', 'Drohbotschaft: Die ' + gname(g.id) + ' schicken den ' + gname(tg.id) + ' eine Patrone in einem Briefumschlag.']), type: 'spannung', color: '#ff8a3d', gangs: [g.id, tg.id], cid: x ? x.id : null, prio: 1 }); }
        break; }
      case 'pact': {
        if (S.rel[g.id][tg.id].pact !== 'none') break;
        const common = alive(S).some(x => x.id !== g.id && x.id !== tg.id && S.rel[g.id][x.id].op < -30 && S.rel[tg.id][x.id].op < -30) ? 0.3 : 0;
        const acc = 0.4 + ((g.ehre == null ? 50 : g.ehre) - 50) / 200 + S.rel[tg.id][g.id].op / 200 + common + S.rel[tg.id][g.id].trust / 250 - T(tg).paranoia / 250 + (S.city.festival > S.day ? 0.2 : 0);
        if (acc + rr(S, -0.15, 0.15) > 0.5) makePact(S, g.id, tg.id, p.secret ? 'secret' : 'open', p.causes);
        else S.rel[g.id][tg.id].op -= 5;
        break; }
      case 'recruit': { const n = Math.min(Math.floor(g.money / 700), 2 + Math.round(g.respect / 25) + Math.min(3, owned(S, g.id).filter(c => c.type === 'club').length) + (g.money > 60000 ? 3 : 0) + Math.floor(((g.inf && g.inf.strasse) || 0) / 35) + Math.round(bfx(g, 'recruit')) + (g.pe && g.pe.rec > 0 ? g.pe.rec : 0)); const nM = Math.round(n * (0.6 + moodOf(S, hqQ(S, g)) / 125) * (1 + rbo(g, 'anwerber') * 3) * (1 + pB(S, g, 'rec')) * (1 + pressOf(g) / 240) * ((g.recruitB || 0) > S.day ? 1.15 : 1) * (PAT ? PAT.mul(S, g, 'rec') : 1)); /* v1.2: Aufsteiger der Woche spürbar höher Zulauf */ const n2 = Math.min(nM, Math.max(0, Math.floor(((g.income || 0) - (g.upkeep || 0)) / 55) + 2), Math.max(0, gCap(g) - g.members)); if (n2 <= 0) break; { const n = Math.floor(n2 * 0.65 + rnd(S)); /* Mega 2.6: langsamerer Zulauf */ if (n <= 0) break; g.money -= n * 700; g.members += n; led(S, g, 'Anwerbung neuer Leute', -n * 700); if (n >= 6 && memOk(S, 'rec' + g.id, 40)) log(S, { /* v2.3: 6 → 12 → 40 Tage */ text: (memSet(S, 'rec' + g.id), vary(S, 'rc', [gname(g.id) + ' rekrutieren ' + n + ' neue Leute.', n + ' junge Gesichter tragen ab heute die Farben der ' + gname(g.id) + '.', 'Zulauf bei den ' + gname(g.id) + ': ' + n + ' Neue schwören Treue.', 'Die ' + gname(g.id) + ' werben ' + n + ' Leute ' + placeIn(S, hqQ(S, g), g.id) + ' an.'])), type: 'info', color: g.color, gangs: [g.id] }); } break; }
      case 'invest': { const d = BIZ[p.k]; if (!d || g.money < p.cost) break;
        if (d.hq) { if (hasBiz(g, p.k)) break; g.money -= d.price; led(S, g, 'Investition · ' + d.name, -d.price); g.biz.push({ k: p.k, x: g.hq[0], y: g.hq[1], day: S.day, lv: 1 }); S.stats.villa = (S.stats.villa || 0) + 1; /* v2.3: HQ-Ausbau direkt am Hauptquartier */
          log(S, { text: vary(S, 'vil', ['Die ' + gname(g.id) + ' kaufen eine Luxus-Villa als Hauptquartier – Mauern, Kameras, ein Pool mit Blick auf die Stadt.', 'Neues Zuhause für die ' + gname(g.id) + ': eine Luxus-Villa mit Wachhäuschen. Wer sie angreifen will, braucht mehr als Mut.']), type: 'besitz', color: g.color, gangs: [g.id], cell: [g.hq[0], g.hq[1]], prio: 2 }); fx(S, 'kauf', g.hq[0], g.hq[1], g.color); break; }
        if (p.up) { const b = (g.biz || []).find(x => x.k === p.k); if (!b || (b.lv || 1) >= 3) break; g.money -= p.cost; led(S, g, 'Ausbau · ' + d.name, -p.cost); b.lv = (b.lv || 1) + 1; const c = cell(S, b.x, b.y);
          log(S, { text: bizStory(S, g, d, c, 1, b.lv), type: 'besitz', color: g.color, gangs: [g.id], cell: [b.x, b.y] }); S.stats.bizUp = (S.stats.bizUp || 0) + 1; break; }
        const c = p.x != null ? cell(S, p.x, p.y) : null; if (!c || c.owner !== g.id || !bizFit(c, p.k) || !bizAllowed(S, g, p.k) || alive(S).some(o => (o.biz || []).some(b => b.x === c.x && b.y === c.y))) break;
        g.money -= d.price; led(S, g, 'Investition · ' + d.name, -d.price); g.biz.push({ k: p.k, x: c.x, y: c.y, day: S.day, lv: 1 });
        log(S, { text: bizStory(S, g, d, c, 0), type: 'besitz', color: g.color, gangs: [g.id], cell: [c.x, c.y], story: 1 }); fx(S, 'kauf', c.x, c.y, g.color); break; }
      case 'schmieren': g.money -= 8000; led(S, g, 'Schmiergeld an Polizei', -8000, true); g.copB = (g.copB || 0) + 20; g.heat = clamp(g.heat - 12, 0, 100); log(S, { text: vary(S, 'sm', ['Die ' + gname(g.id) + ' schmieren ein paar Polizisten.', 'Umschläge für die Wache: Die ' + gname(g.id) + ' kaufen sich Ruhe.']), type: 'intrige', color: '#7fb0ff', gangs: [g.id], secret: true }); learnMaybe(S, g.id, 'cops:' + g.id); break;
      case 'spende': g.money -= 20000; led(S, g, 'Wahlkampfspende (Strohmänner)', -20000, true); g.polB = (g.polB || 0) + 18; if (memOk(S, 'spd' + g.id, 15)) memSet(S, 'spd' + g.id); else break; log(S, { text: vary(S, 'sp', ['Die ' + gname(g.id) + ' spenden über Strohmänner für den Wahlkampf. Der Stadtrat hört jetzt besser zu.', 'Ein Benefizdinner im Rathaus – bezahlt von Firmen, die den ' + gname(g.id) + ' gehören.', 'Wahlkampfgeld aus dunklen Kanälen: Die ' + gname(g.id) + ' kaufen sich Gehör im Stadtrat.']), type: 'intrige', color: '#ffc23d', gangs: [g.id] }); break;
      case 'lowkey': g.lowUntil = S.day + 3; if (!memOk(S, 'lk' + g.id, 90)) break; memSet(S, 'lk' + g.id); /* v2.3: Füllmeldung höchstens alle 90 Tage je Gang (Schritt 3: mehr überlebende Gangs) */ log(S, { text: vary(S, 'lk', [gname(g.id) + ' tauchen unter – die Straßen werden ruhiger.', 'Die ' + gname(g.id) + ' halten die Füße still. Keine Deals, keine Farben.', 'Rollläden runter: Die ' + gname(g.id) + ' warten, bis die Polizei sich beruhigt.']), type: 'info', color: g.color, gangs: [g.id] }); break;
      case 'weapons': { const n = owned(S, g.id).some(c => c.type === 'hafen') ? 9 : 6; g.money -= 2200; g.weapons += n; led(S, g, 'Waffenkauf', -2200, true); g.heat = clamp(g.heat + 4, 0, 100); break; }
      case 'spy': { g.money -= 2500; led(S, g, 'Spitzel bezahlt', -2500, true); g.spyCd = S.day + ri(S, 8, 14); S.spies.push({ id: S.evId, owner: g.id, host: tg.id, name: newName(S), loyal: ri(S, 20, 80), uses: 0, turned: false, since: S.day });
        log(S, { text: vary(S, 'spi', [gname(g.id) + ' schleusen einen Spitzel bei den ' + gname(tg.id) + ' ein.', 'Ein neues Gesicht bei den ' + gname(tg.id) + ' – geschickt von den ' + gname(g.id) + '.', 'Die ' + gname(g.id) + ' kaufen sich einen Informanten bei den ' + gname(tg.id) + '.']), type: 'spion', color: '#3b82f6', gangs: [g.id, tg.id], secret: true }); learnMaybe(S, g.id, 'spyplant:' + S.evId); break; }
      case 'purge': purge(S, g, p.causes); break;
      case 'tip': { tg.heat = clamp(tg.heat + 20, 0, 100); tg.raidBonus = 0.06; g.tipped = S.day; { const v = chars(S).filter(c => c.gang === tg.id && c.st === 'frei').sort((x, y) => (y.wanted || 0) * 60 + y.rep - (x.wanted || 0) * 60 - x.rep)[0]; if (v) { const k0 = (S.cases || []).find(k => k.cid === v.id && k.st === 'ermittlung'); if (k0) k0.ev += 25; else openCase(S, v, crimeFor(S, v), null, { ev: 38, why: 'Anonymer Hinweis' }); } }
        log(S, { text: vary(S, 'tp', ['Jemand hat die ' + gname(tg.id) + ' bei den Cops verpfiffen.', 'Anonymer Anruf bei der Polizei: Es geht um die ' + gname(tg.id) + '.', 'Ein Brief ohne Absender landet bei der Kripo – Thema: die ' + gname(tg.id) + '.']), type: 'polizei', color: '#3b82f6', gangs: [tg.id], causes: p.causes }); learnMaybe(S, g.id, 'tip:' + g.id + '-' + tg.id); break; }
      case 'falseflag': falseFlag(S, g.id, p.victim, p.framed, p.causes); break;
      case 'blackmail': { const sec = g.secretOn[tg.id]; delete g.secretOn[tg.id]; if (g.lastBm > S.day - 15) break; g.lastBm = S.day;
        if (T(tg).ehrgeiz > 75 && rnd(S) < 0.5) {
          if (sec && S.rel[tg.id][sec.other] && S.rel[tg.id][sec.other].pact === 'secret') leakPact(S, tg.id, sec.other);
          S.rel[tg.id][g.id].op = clamp(S.rel[tg.id][g.id].op - 30, -100, 100);
          log(S, { text: 'Die ' + gname(tg.id) + ' lassen sich nicht erpressen – die ' + gname(g.id) + ' machen ihren Geheimpakt öffentlich.', type: 'intrige', color: '#ffc23d', gangs: [g.id, tg.id], causes: p.causes, chaos: 4 });
        } else { tg.tribute = { to: g.id, amount: 800, until: S.day + 6 }; S.rel[tg.id][g.id].op = clamp(S.rel[tg.id][g.id].op - 25, -100, 100);
          log(S, { text: vary(S, 'bm', ['Die ' + gname(g.id) + ' erpressen die ' + gname(tg.id) + ': 800 $ Tribut pro Tag.', 'Ein Umschlag mit Fotos: Die ' + gname(tg.id) + ' zahlen den ' + gname(g.id) + ' ab sofort Schweigegeld.', '„Wir wissen von eurem Pakt.“ Die ' + gname(g.id) + ' kassieren Tribut von den ' + gname(tg.id) + '.']), type: 'intrige', color: '#ffc23d', gangs: [g.id, tg.id], causes: p.causes, chaos: 3 }); }
        break; }
      case 'rumor': { const hearers = alive(S).filter(x => x.id !== tg.id && x.id !== g.id); if (!hearers.length) break; g.rumCd = S.day + ri(S, 10, 16); /* v2.3: Gerüchte-Abklingzeit je Gang (optional, alte Stände: undefined = frei) */
        const h = pick(S, hearers); const claim = pick(S, ['schwach', 'cops', 'angriff']); spreadRumor(S, claim, tg.id, null, h.id, g.id, p.causes); break; }
    }
  });
  const due = S.meetings.filter(m => m.day <= S.day); S.meetings = S.meetings.filter(m => m.day > S.day);
  due.forEach(m => resolveMeeting(S, m));
  alive(S).forEach(g => {
    const p = (Math.max(0, (g.heat - 80) / 900) * S.city.budget + (g.raidBonus || 0) + (moodOf(S, hqQ(S, g)) < 20 ? 0.005 : 0)) * (1 - ((g.inf && g.inf.polizei) || 0) / 140) * (officialOf(S, g.id, 'polizeipraesident') ? 0.4 : officialOf(S, g.id, 'kommissar') ? 0.75 : 1) * (offHonest(S, 'polizeipraesident') ? 1.25 : 1) * (PAT ? PAT.mul(S, g, 'raid') : 1);
    g.raidBonus = 0;
    if (S.day - (S.lastRaid || -99) > 14 && rnd(S) < p * 0.7) raid(S, g, 'Großrazzia');
  });
}
/* ===== v2.3 Schritt 3 „Bewegung“: Kontrolle & Entfernung, Koalition gegen den Stärksten, Anwesen als Geldsenke, Mitglieder-Softcap =====
   Alle Boni bewusst moderat. Neue Felder sind optional (g.est, S.coal, S.coalCd, w.coal) – alte Spielstände laden unverändert. */
const V23 = { REIGN0: 80, REIGNMAX: 0.25, REIGN: 150, SPOIL: 4, HOME: 1.3, CAPIT: 0.18, FRONT: [0, 0, 0.3, 0.42, 0.55], R0: 4, DK: 0.04, OVER: 0.15, OV0: 1.6, OVMAX: 0.3, /* v2.3 Fix: Überdehnung erst ab 1,6× (vorher 1,3×) fairem Anteil – Spitzen bis 15–20 % möglich */ CMIN: 0.55, CMAX: 1.1, DEF0: 0.3, DEFK: 0.7, FROM: 150, DEFECT: 0.006, DTH: 0.72, COAL_R: 1.22, COAL_S: 0.12, COAL_MAX: 0.16, /* Phase 2: früher gegen Übermacht */ COAL_CD: 60, COAL_TCD: 90, /* v2.3 Fix: Schwellen 9,5/13 % → 14/18 % (echter Aufstieg bis 15–20 %), Abklingzeit je Ziel wächst mit jedem Versuch */ COAL_ATK: 1.2, BIG0: 90, BIGK: 0.9, EST_MAX: 8, EST_UP: 0.0015 };
function v23Traits(S, base) { const t = {}; Object.keys(base).forEach(k => { t[k] = clamp(Math.round(base[k] + rr(S, -15, 15)), 5, 98); }); return t; } /* v2.3: Boss-Charakter je Spiel leicht gewürfelt */
let CTLC = null; /* Tagespuffer, wird nicht gespeichert */
function ctlMap(S) {
  if (CTLC && CTLC.S === S && CTLC.d === S.day) return CTLC;
  const n = {}; let tot = 0; S.cells.forEach(c => { if (c.owner != null && c.owner >= 0) { n[c.owner] = (n[c.owner] || 0) + 1; tot++; } });
  const al = alive(S).length || 1, fair = Math.max(10, tot / al); const m = new Float32Array(S.cells.length).fill(1); const ov = {};
  Object.keys(n).forEach(k => { ov[k] = Math.min(V23.OVMAX, Math.max(0, n[k] / fair - V23.OV0) * V23.OVER); }); /* v2.3 Fix: Schwelle V23.OV0 statt 1.3 */
  if (S.v23L && S.v23L.g != null && n[S.v23L.g]) ov[S.v23L.g] = (ov[S.v23L.g] || 0) + clamp((S.day - S.v23L.since - V23.REIGN0) / 1000, 0, V23.REIGNMAX); /* „Die Krone wiegt schwer“: lange Spitzenreiter halten Randgebiete schlechter */
  S.cells.forEach((c, i) => { if (c.owner == null || c.owner < 0) return; const g = S.gangs[c.owner]; if (!g || !g.alive || !g.hq) return;
    const dist = Math.hypot(c.x - g.hq[0], c.y - g.hq[1]); const nb = neigh(S, c); const own = nb.filter(x => x.owner === c.owner).length;
    m[i] = clamp(1.08 - V23.DK * Math.max(0, dist - V23.R0) - ov[c.owner] + 0.06 * ((nb.length ? own / nb.length : 1) - 0.5), V23.CMIN, V23.CMAX); });
  CTLC = { S, d: S.day, m, n, fair, ov }; return CTLC;
}
function ctlOf(S, c) { if (!c || c.owner == null || c.owner < 0) return 1; const M = ctlMap(S); const i = c.y * W + c.x; return M.m[i] || 1; }
function v23Battle(S, a, d, c, wr) { const ctl = ctlOf(S, c); let am = 1; const dm = V23.DEF0 + V23.DEFK * ctl;
  if (a.hq) am = clamp(1 - 0.012 * Math.max(0, Math.hypot(c.x - a.hq[0], c.y - a.hq[1]) - 10), 0.85, 1); /* Reichweite: weit weg vom eigenen HQ etwas schwächer */
  if (wr && wr.coal === d.id && wr.A.includes(a.id)) am *= V23.COAL_ATK; /* Koalition: gemeinsame Angriffe */
  let hm = 1; { const M = ctlMap(S); if ((M.n[d.id] || 0) < M.fair * 0.7 && d.hq && (quarterOf(c.x, c.y) === quarterOf(d.hq[0], d.hq[1]) || quarterOf(c.x, c.y) === GANG_HOME[d.name])) hm = V23.HOME; } /* Heimvorteil kleiner Gangs im eigenen Viertel */
  return { a: am, d: dm * hm }; }
function v23BigUp(g) { return Math.round(Math.max(0, (g.members || 0) - V23.BIG0) ** 2 * V23.BIGK); }
const ESTATES = {
  landsitz: { n: 'Landsitz', p: 180000, q: ['Villenhügel', 'Tannengrund', 'Strandpromenade'], fx: 'Ansehen steigt langsam' },
  unterschlupf: { n: 'Unterschlupf', p: 120000, q: ['Industriegürtel', 'Glutwüste', 'Hafenviertel'], fx: 'Hitze sinkt schneller' },
  camp: { n: 'Trainingslager', p: 150000, q: ['Glutwüste', 'Tannengrund', 'Industriegürtel'], fx: 'gelegentlich neue Rekruten' } };
function estPrice(g, k) { return Math.round(ESTATES[k].p * Math.pow(1.5, (g.est || []).length) / 1000) * 1000; }
function v23EstUp(g) { return Math.round((g.est || []).reduce((s, e) => s + (e.p || 0), 0) * V23.EST_UP); }
function v23Prune(S) { const o = Object.assign({}, S); delete o.ch; delete o.cells; delete o.events; let j = ''; try { j = JSON.stringify(o); } catch (e) { return; }
  const keep = new Set(); const re = /"(cid|c|by|victim|killer|kin|why|boss|ch|who|cids|lid|vid|kid|tgt)":\[?(\d+)/g; let m; while ((m = re.exec(j))) keep.add(+m[2]);
  S.events.forEach(e => { if (e.cid != null) keep.add(e.cid); }); const KA = { boss: 1, koenigsmoerder: 1, legende: 1, aufsteiger: 1 }; const L = chars(S);
  L.forEach(c => { if (c.st !== 'tot') { if (c.rev) { keep.add(c.rev.t); keep.add(c.rev.why); } if (c.kin != null) keep.add(c.kin); if (nemId(c) != null) keep.add(nemId(c)); } });
  let n = 0; L.forEach(c => { if (c.st === 'tot' && S.day - (c.died || 0) > 60 && c.rep < 300 && !keep.has(c.id) && !(c.ach || []).some(a => KA[a.k])) { delete S.ch[c.id]; n++; } }); S.stats.v23prune = (S.stats.v23prune || 0) + n; }
/* Update 3: Spielstand-Diät – Historien kürzen (Statisten stärker als Legenden), tote Statisten zu Stubs, alte Kriegschroniken kürzen. Felder bleiben erhalten (alte Saves laden unverändert). */
const CK_KA = { boss: 1, koenigsmoerder: 1, legende: 1, aufsteiger: 1 };
function chBig(S, c, nemK) { return (c.maxRep || c.rep || 0) >= 300 || c.role === 'boss' || (c.ach || []).some(a => CK_KA[a.k]) || nemK.has(c.id); }
function chCompact(S) { const nemK = new Set(); chars(S).forEach(c => { const n = c.nem && typeof c.nem === 'object' ? c.nem : null; if (n && (n.rank >= 2 || !n.end)) { nemK.add(c.id); nemK.add(n.id); } });
  const cut = (L, n, head) => { if (!Array.isArray(L) || L.length <= n) return L; head = head || 0; return L.slice(0, head).concat(L.slice(L.length - (n - head))); };
  chars(S).forEach(c => { const big = chBig(S, c, nemK); if (big) { if (c.car) c.car = cut(c.car, 20, 1); return; } const dead = c.st === 'tot'; const old = dead && S.day - (c.died || 0) > 30; const low = !dead && (c.maxRep || c.rep || 0) < 60 && c.role === 'mitglied';
    const L = old ? { car: 1, bio: 2, rec: 0, ms: 0, fr: 0 } : low ? { car: 2, bio: 4, rec: 2, ms: 2, fr: 3 } : { car: 8, bio: 8, rec: 5, ms: 5, fr: 6 };
    if (c.car) c.car = cut(c.car, L.car, 1); if (c.bio) c.bio = cut(c.bio, L.bio, 1); if (Array.isArray(c.friends) && c.friends.length > L.fr) c.friends = c.friends.slice(-L.fr);
    const r = c.rec; if (r) { if (!r.old) r.old = {}; ['m', 'k', 'w', 'j', 'a'].forEach(k => { const lim = k === 'k' && (c.kills || 0) > 0 ? Math.max(L.rec, 3) : k === 'j' && (c.arrests || 0) > 0 ? Math.max(L.rec, 1) : L.rec; if (Array.isArray(r[k]) && r[k].length > lim) { r.old[k] = (r.old[k] || 0) + r[k].length - lim; r[k] = lim ? r[k].slice(-lim) : []; } }); /* Akte bleibt: wer getötet hat, behält die letzten Kill-Einträge */
      if (r.io) Object.keys(r.io).forEach(k => { const e = r.io[k]; if (old || !(c.items || []).includes(k) || (low && !(CATALOG[k] && CATALOG[k].cat === 'auto'))) delete r.io[k]; else if (e && e.h && e.h.length > 40) e.h = e.h.slice(0, 39) + '…'; });
      if (r.ms) { const ks = Object.keys(r.ms); if (ks.length > Math.max(1, L.ms)) { ks.sort((x, y) => (r.ms[y][0] + r.ms[y][1]) - (r.ms[x][0] + r.ms[x][1])); const o = r.ms['Sonstiges'] || [0, 0]; ks.slice(Math.max(1, L.ms)).forEach(k => { if (k === 'Sonstiges') return; o[0] += r.ms[k][0]; o[1] += r.ms[k][1]; delete r.ms[k]; }); r.ms['Sonstiges'] = o; } } }
    if (old) { if (c.cx && Object.keys(c.cx).length) c.cx = {}; if (Array.isArray(c.lost) && c.lost.length) c.lost = []; if (Array.isArray(c.items) && c.items.length) c.items = []; } });
  const evIds = new Set((S.events || []).map(e => e.id)); (S.wars || []).forEach(w => { if (!Array.isArray(w.ev)) return; const last = w.ev[w.ev.length - 1]; const lim = w.result ? (last && S.day - (last.d || 0) > 20 ? 40 : 120) : 200; if (w.ev.length <= lim) return; const n = w.ev.length; w.ev = w.ev.filter((x, i) => i < 5 || i >= n - (lim - 5) || x.ty === 'cas' || (x.e != null && evIds.has(x.e))); }); /* Verlust-Einträge (Verluste-Tabelle) und noch im Ticker stehende Meldungen bleiben immer */
  const H = S.stats && S.stats.favH; if (H) Object.keys(H).forEach(k => { const nk = favHK(k); if (nk !== k) { const e = H[nk] || (H[nk] = [0, 0]); e[0] += H[k][0]; e[1] += H[k][1]; delete H[k]; } }); }
const favHK = how => String(how || '-').replace(/ (der|des|von|vom|beim|bei|an|für) .*$|[:(„].*$/, '').trim().slice(0, 18) || '-';
function v23Daily(S) {
  const al = alive(S); if (!al.length) return; const st = S.stats;
  // 1) Abfall weit entfernter, schlecht gehaltener Blocks (Überdehnung)
  if (S.day >= V23.FROM) { const M = ctlMap(S); const moved = {};
    const keep = {}; al.forEach(g => { (g.biz || []).forEach(b => { keep[b.x + ',' + b.y] = 1; }); if (g.hq) keep[g.hq[0] + ',' + g.hq[1]] = 1; });
    S.cells.forEach((c, i) => { if (c.owner == null || c.owner < 0 || c.hqi != null || keep[c.x + ',' + c.y] || !capturable(c)) return; const ctl = M.m[i]; if (ctl >= V23.DTH) return;
      if (rnd(S) > V23.DEFECT * (V23.DTH - ctl) / (V23.DTH - V23.CMIN)) return; const from = c.owner, g = S.gangs[from]; if (!g || !g.alive || (M.n[from] || 0) <= 12) return;
      const cand = {}; neigh(S, c).forEach(x => { if (x.owner >= 0 && x.owner !== from && S.gangs[x.owner] && S.gangs[x.owner].alive) cand[x.owner] = (cand[x.owner] || 0) + 1; });
      const ks = Object.keys(cand).sort((p, q) => cand[q] - cand[p]); const to = ks.length ? +ks[0] : -1; c.owner = to; c.hot = S.day; M.n[from]--; if (to >= 0) M.n[to] = (M.n[to] || 0) + 1;
      const k = from + '>' + to; (moved[k] = moved[k] || []).push(c); st.v23def = (st.v23def || 0) + 1; });
    Object.keys(moved).forEach(k => { const [f, t2] = k.split('>').map(Number); const L = moved[k]; const c = L[0]; const q = quarterOf(c.x, c.y);
      const tx = L.length === 1 ? (t2 >= 0 ? 'Abtrünnig: ' + poiName(c) + ' ' + inQ(q) + ' sagt sich von den ' + gname(f) + ' los und zahlt jetzt an die ' + gname(t2) + '.' : 'Abtrünnig: ' + poiName(c) + ' ' + inQ(q) + ' zahlt den ' + gname(f) + ' kein Schutzgeld mehr – zu weit weg vom Hauptquartier.')
        : (t2 >= 0 ? 'Abtrünnig: ' + L.length + ' Blocks ' + inQ(q) + ' laufen von den ' + gname(f) + ' zu den ' + gname(t2) + ' über.' : 'Abtrünnig: ' + L.length + ' Blocks ' + inQ(q) + ' sagen sich von den ' + gname(f) + ' los.');
      log(S, { text: tx, type: 'revier', color: t2 >= 0 ? S.gangs[t2].color : '#8a90a8', gangs: t2 >= 0 ? [f, t2] : [f], cell: [c.x, c.y], pk: 'abtr' /* v2.3 Schritt 5: Karten-Ping */, prio: L.length >= 2 ? 2 : 1 }); });
  }
  { const M = ctlMap(S); let L = null, b = -1; al.forEach(g => { const n = M.n[g.id] || 0; if (n > b) { b = n; L = g.id; } }); if (!S.v23L || S.v23L.g !== L) S.v23L = { g: L, since: S.day }; } /* Spitzenreiter und seit wann */
  // 1b) Frontkämpfe: in offenen Kriegen (ab Stufe 2) greift täglich eine Seite einen schwach gehaltenen Grenzblock an – Kriege bewegen die Karte
  activeWars(S).forEach(w => { const p = V23.FRONT[w.lvl] || 0; if (!p || rnd(S) > p) return; const si = rnd(S) < 0.5; const A0 = (si ? w.A : w.B).filter(x => S.gangs[x] && S.gangs[x].alive), B0 = (si ? w.B : w.A).filter(x => S.gangs[x] && S.gangs[x].alive); if (!A0.length || !B0.length) return;
    const att = S.gangs[pick(S, A0)]; const bs = B0.map(x => S.gangs[x]).filter(d => strength(att) > strength(d) * 0.7); if (!bs.length) return; const def = pick(S, bs);
    const fr = owned(S, def.id).filter(x => !(x.x === def.hq[0] && x.y === def.hq[1]) && neigh(S, x).some(n => n.owner === att.id)); if (!fr.length) return;
    const tc = fr.reduce((a2, b2) => ctlOf(S, b2) < ctlOf(S, a2) ? b2 : a2); battle(S, att.id, def, tc, null, []); st.v23front = (st.v23front || 0) + 1; });
  // 2) Koalition gegen den Stärksten
  if (S.coal) { const w = (S.wars || []).find(x => x.id === S.coal.w); const vs = S.gangs[S.coal.vs];
    if (!w || w.result || !vs || !vs.alive) { const won = w && w.winner != null && w.A.includes(w.winner) || !vs || !vs.alive; const lost = w && w.winner === S.coal.vs;
      st.coalEnd = (st.coalEnd || 0) + 1; if (won) st.coalWin = (st.coalWin || 0) + 1;
      if (won && vs && vs.alive) { let nb = 0; S.coal.m.forEach(mid => { if (!S.gangs[mid] || !S.gangs[mid].alive) return; owned(S, vs.id).filter(x => !(x.x === vs.hq[0] && x.y === vs.hq[1]) && x.hqi == null && neigh(S, x).some(n => n.owner === mid)).sort((p, q) => ctlOf(S, p) - ctlOf(S, q)).slice(0, V23.SPOIL).forEach(x => { x.owner = mid; x.hot = S.day; nb++; }); });
        vs.respect = clamp(vs.respect - 10, 0, 100); st.coalSpoil = (st.coalSpoil || 0) + nb; S.coal.spoil = nb; } /* Beute der Koalition: jeder Partner übernimmt Grenzblocks */
      log(S, { text: won ? 'Die Koalition gegen die ' + gname(S.coal.vs) + ' hat ihr Ziel erreicht – die Übermacht ist gebrochen' + (S.coal.spoil ? ', ' + S.coal.spoil + ' Blocks wechseln den Besitzer' : '') + '. Die Verbündeten gehen wieder getrennte Wege.' : lost ? 'Die ' + gname(S.coal.vs) + ' haben die Koalition gesprengt. Die Verbündeten ziehen sich zurück.' : 'Die Koalition gegen die ' + gname(S.coal.vs) + ' zerfällt ohne Sieger.', type: 'diplo', color: won ? '#3cff8f' : '#ff8a3d', gangs: [S.coal.vs].concat(S.coal.m.filter(x => S.gangs[x] && S.gangs[x].alive)), title: won || lost ? 'Koalition zerbricht' : undefined, big: !!(won || lost), prio: 2 });
      { const T0 = S.coalTg || (S.coalTg = {}); const t = T0[S.coal.vs] || (T0[S.coal.vs] = { n: 0, until: 0 }); t.n++; t.until = S.day + V23.COAL_TCD * t.n; t.nL = S.coal.nL || 0; } /* v2.3: dasselbe Ziel erst nach 90/180/270 … Tagen wieder (S.coalTg optional) */
      S.coal = null; S.coalCd = S.day + V23.COAL_CD; }
    else if (w.lvl >= 1) { /* gemeinsame Angriffe: jeder Partner hat täglich eine kleine Chance auf einen eigenen Vorstoß */
      w.A.forEach(mid => { const mg = S.gangs[mid]; if (!mg || !mg.alive || rnd(S) > 0.12) return; const fr = owned(S, vs.id).filter(x => !(x.x === vs.hq[0] && x.y === vs.hq[1]) && neigh(S, x).some(n => n.owner === mid)); if (!fr.length) return;
        const tc = fr.reduce((p, q) => ctlOf(S, q) < ctlOf(S, p) ? q : p); battle(S, mid, vs, tc, null, []); st.coalAtk = (st.coalAtk || 0) + 1; }); } }
  else if (S.day >= V23.FROM && S.day % 5 === 0 && !(S.coalCd > S.day)) { const M = ctlMap(S); const cap = S.cells.filter(capturable).length;
    const top = al.map(g => [g, M.n[g.id] || 0]).sort((p, q) => q[1] - p[1]); const [L, nL] = top[0], n2 = top[1] ? top[1][1] : 0; const lng = S.v23L && S.v23L.g === L.id && S.day - S.v23L.since >= V23.REIGN; /* lange Herrschaft macht Feinde */
    const TG = S.coalTg && S.coalTg[L.id]; if (TG && TG.until <= S.day - 400) { TG.n = Math.max(0, TG.n - 1); TG.until = S.day; } /* v2.3: nach langer Ruhe vergisst die Stadt */
    const tgOk = !TG || TG.until <= S.day || nL >= cap * 0.24 || nL >= (TG.nL || 0) * 1.35; /* v2.3: Abklingzeit je Ziel – nur ein neuer Anlass (deutlich mehr Blocks als beim letzten Mal) bricht sie */
    if (tgOk && ((nL >= n2 * V23.COAL_R && nL >= cap * V23.COAL_S) || nL >= cap * V23.COAL_MAX || (lng && nL >= n2 * 1.1 && nL >= cap * 0.08))) { /* v2.3: tgOk = Abklingzeit je Ziel */
      const bm = borderMap(S).m; const C = al.filter(x => x.id !== L.id && alOf(S, x.id, L.id) === 0 && !(x.vassal && x.vassal.to === L.id && x.vassal.until > S.day) && warsOf(S, x.id).length < 2 && ((bm[tk(x.id, L.id)] || 0) > 0 || (S.rel[x.id][L.id].op + S.rel[L.id][x.id].op) / 2 < -20))
        .map(x => [x, strength(x) * rr(S, 0.7, 1.3) + ((bm[tk(x.id, L.id)] || 0) * 20)]).sort((p, q) => q[1] - p[1]).slice(0, 4).map(x => x[0]);
      if (C.length >= 2) { const w = startWar(S, C[0].id, L.id, 'Koalition gegen die Übermacht der ' + L.name, 2, [], { story: 'Zu viel Macht in einer Hand: ' + C.map(x => x.name).join(', ') + ' legen ihre Fehden auf Eis und ziehen gemeinsam gegen die ' + L.dat + '.' });
        if (w && !w.result) { C.slice(1).forEach(x => { if (!w.A.includes(x.id) && !w.B.includes(x.id)) { w.A.push(x.id); wL(w, x.id); w.weary[x.id] = 0; addTen(S, x.id, L.id, 30); } });
          w.coal = L.id; C.forEach(x => C.forEach(y => { if (x.id !== y.id) S.rel[x.id][y.id].op = clamp(Math.max(S.rel[x.id][y.id].op, 0) + 15, -100, 100); }));
          S.coal = { w: w.id, vs: L.id, m: C.map(x => x.id), d: S.day, nL }; st.coal = (st.coal || 0) + 1; /* v2.3: nL = Blocks beim Start */
          log(S, { text: 'Koalition: ' + C.map(x => gname(x.id)).join(', ').replace(/, ([^,]*)$/, ' und $1') + ' verbünden sich gegen die ' + gname(L.id) + ', die ' + nL + ' Blocks halten. Gemeinsame Angriffe im ' + w.name + '.', type: 'diplo', color: '#ffc23d', gangs: [L.id].concat(C.map(x => x.id)), big: true, title: 'Koalition', war: w.id, cell: L.hq ? [L.hq[0], L.hq[1]] : undefined, pk: 'koal', prio: 2 }); } } } }
  // 3) Anwesen: reiche Gangs kaufen Landsitze, Unterschlüpfe und Trainingslager (echte Kosten, steigender Preis, laufender Unterhalt)
  al.forEach(g => { const E = g.est || []; if (E.length) {
      const cnt = k => E.filter(e => e.k === k).length; const f = n => n >= 2 ? 1.5 : n; /* zweites Anwesen derselben Art wirkt halb */
      const ls = f(cnt('landsitz')), us = f(cnt('unterschlupf')), cp = cnt('camp');
      if (ls && g.respect < 92) g.respect = clamp(g.respect + 0.08 * ls, 0, 100);
      if (us) g.heat = clamp(g.heat - 0.3 * us, 0, 100);
      if (cp && S.day % 8 === g.id % 8 && g.members < gCap(g)) g.members += Math.min(cp, gCap(g) - g.members);
      if (g.money < -5000) { const e = E.pop(); const back = Math.round((e.p || 0) * 0.5); g.money += back; led(S, g, 'Notverkauf · ' + ESTATES[e.k].n, back); st.estSold = (st.estSold || 0) + 1;
        log(S, { text: 'Die ' + gname(g.id) + ' müssen ' + (e.k === 'camp' ? 'ihr ' : 'ihren ') + ESTATES[e.k].n + ' ' + inQ(e.q) + ' unter Wert verkaufen (' + money$(back) + ').', type: 'besitz', color: g.color, gangs: [g.id], prio: 1 }); } }
    if (S.day < 60 || E.length >= V23.EST_MAX || S.day % 3 !== g.id % 3) return;
    const nk = x => E.filter(e => e.k === x).length; const k = g.heat > 60 && nk('unterschlupf') < 3 ? 'unterschlupf' : g.members < gCap(g) * 0.7 && nk('camp') < 3 ? 'camp' : nk('landsitz') < 3 ? 'landsitz' : ['unterschlupf', 'camp'].find(x => nk(x) < 3);
    if (!k) return; const p = estPrice(g, k); const reserve = 120000 + g.members * 1200 + (warsOf(S, g.id).length ? 80000 : 0) + (gLvl(g) >= 6 && BIZ.villahq && !hasBiz(g, 'villahq') ? BIZ.villahq.price * 1.5 : 0); /* v2.3: erst die Luxus-Villa, dann Anwesen */
    if (g.money - p < reserve || rnd(S) > 0.35) return;
    const q = pick(S, ESTATES[k].q); g.money -= p; led(S, g, 'Anwesen · ' + ESTATES[k].n, -p); const qc = S.cells.filter(c => c.q === q && c.type !== 'fluss' && c.type !== 'meer'); const ec = qc.length ? qc[(g.id * 7 + S.day + E.length * 13) % qc.length] : null; /* ohne Zufall: Simulationsverlauf bleibt unverändert */ (g.est = E).push(ec ? { k, q, d: S.day, p, x: ec.x, y: ec.y } : { k, q, d: S.day, p }); /* v2.3 Schritt 5: x/y optional (Kartenmarker) */ st.estBuy = (st.estBuy || 0) + 1; st.estSpent = (st.estSpent || 0) + p;
    log(S, { text: 'Die ' + gname(g.id) + ' kaufen ' + (k === 'camp' ? 'ein ' : 'einen ') + ESTATES[k].n + ' ' + inQ(q) + ' für ' + money$(p) + ' – ' + ESTATES[k].fx + '.', type: 'besitz', color: g.color, gangs: [g.id], prio: p >= 500000 ? 2 : 1, cid: g.leader.cid, cell: ec ? [ec.x, ec.y] : undefined, pk: 'anwesen' }); });
}
function attackPower(S, g, commit) { const wr = Math.min(1.25, armQ(g)) + (PX ? PX.cyMul(g) : 0); /* Mega 2.6: Chrom/Drohnen heben den Deckel bis 1,32 */ return commit * (1 + 0.6 * wr) * (0.8 + g.respect / 250) * (1 + ((g.mor == null ? 50 : g.mor) - 50) / 1000); } /* v1.5: Moral ±5 % */
function cohF(g) { return 1.4 - (g.coh == null ? 50 : g.coh) / 125; } /* v1.5: Zusammenhalt 50 → ×1,0 · 100 → ×0,6 · 0 → ×1,4 */
function battle(S, aid, d, c, framed, causes) {
  const a = S.gangs[aid]; if (!d || !d.alive || !a.alive || c.owner !== d.id) return null;
  causes = causes || []; if (S.evt && S.evt.fest && S.evt.fest.on) a.festAgg = 1;
  const wr = warBetween(S, aid, d.id); const lv = wr ? wr.lvl : 2;
  const commit = Math.min(a.members, 2 + Math.round(a.members * [0.3, 0.22, 0.3, 0.38, 0.46][lv]));
  let atk = attackPower(S, a, commit) * rr(S, 0.7, 1.3);
  let def = attackPower(S, d, Math.max(1, d.members * 0.35)) * rr(S, 0.7, 1.3) * (c.hqi != null && S.hqb ? hqDef(S, S.hqb[c.hqi], d.id) * (hasBiz(d, 'villahq') ? 1.2 : 1) : c.x === d.hq[0] && c.y === d.hq[1] ? (hasBiz(d, 'villahq') ? 1.6 : 1.3) : 1) * (c.type === 'bruecke' ? 1.2 : 1) * poiE(c, 'def', 1) * (S.city.wx && S.city.wx.k === 'nebel' ? 1.08 : 1);
  { const v = v23Battle(S, a, d, c, wr); atk *= v.a; def *= v.d; } /* v2.3: Kontrolle & Reichweite, Koalition */
  const trap = a.trap && a.trap.host === d.id && a.trap.until > S.day; if (trap) def *= 1.7; if (PAT) def *= PAT.mul(S, d, 'def'); /* v1.5: Ära/Dekret/Festung */ if (d.bon && d.bon.heli) def *= 1.1; def *= 1 + 0.08 * bfx(d, 'dfb'); if (wr) atk *= 1 + 0.05 * bfx(a, 'wwar'); def *= 1 + 0.25 * armSh(d, 'schrot') + (MKF() ? 0.06 * MKF().perk(S, d, 'def') : 0); if (wr) { atk *= 1 + 0.18 * armSh(a, 'sturm'); def *= 1 + 0.12 * armSh(d, 'sturm') + 0.2 * armSh(d, 'mg'); } /* v1.1 Arsenal, v1.2 MG */ if (vipBon(S, d, 'sportler')) def *= 1.04; if (alive(S).some(o => o.id !== d.id && o.id !== aid && alOf(S, d.id, o.id) >= 3 && alOf(S, aid, o.id) === 0)) def *= 1.06; /* v0.9: Informationspakt warnt */ if (a.bon && a.bon.heli) atk *= 1.05; /* v0.9: Hubschrauber bringt schnelle Hilfe */
  atk *= (1 + rbo(a, 'vollstrecker')) * (1 + pB(S, a, 'atk')); def *= 1 + pB(S, d, 'atk'); def *= 1 + rbo(d, 'vollstrecker') * 0.8 + rbo(d, 'spaeher') * 0.6 + (d._bzQ && d._bzQ[quarterOf(c.x, c.y)] != null ? 0.06 : 0); /* v0.9: Rollen-Boni */
  const hadPact = S.rel[aid][d.id].pact !== 'none';
  let text, aLoss, dLoss;
  const cmdr = pickActor(S, aid, 'ehrgeiz'); if (wr && cmdr) wSc(wr, cmdr.id).l = (wSc(wr, cmdr.id).l || 0) + 1; let extra = '';
  if (atk > def) { aLoss = ri(S, 0, 2); dLoss = ri(S, 1, 3); c.owner = aid; a.capM = (a.capM || 0) + 1; a.capT = (a.capT || 0) + 1; if (wr) { wL(wr, d.id).blocks++; wL(wr, aid).gain++; if (cmdr) wSc(wr, cmdr.id).c++; } a.respect = clamp(a.respect + 5, 0, 100); d.respect = clamp(d.respect - 5, 0, 100); d.defeats++; rufHit(S, d, RUFX.block, 'block'); /* v2.3 */
    if (wr && wr.lvl >= 2 && rnd(S) < 0.35) { const n2 = neigh(S, c).find(n => n.owner === d.id && !(n.x === d.hq[0] && n.y === d.hq[1]) && capturable(n)); if (n2) { n2.owner = aid; rufHit(S, d, RUFX.block, 'block'); /* v2.3 */ wL(wr, d.id).blocks++; wL(wr, aid).gain++; if (cmdr) wSc(wr, cmdr.id).c++; extra = ' Durchbruch: Auch ' + poiName(n2) + ' fällt.'; fx(S, 'kampf', n2.x, n2.y, a.color); } }
    const who = cmdr ? '„' + cmdr.nick + '“' : null;
    text = vary(S, 'bw', [gname(aid) + ' erobern ' + poiName(c) + ' (' + c.q + ') von den ' + gname(d.id) + (who ? ' – angeführt von ' + who : '') + '.', 'Sturm auf ' + poiName(c) + ': ' + gname(aid) + ' vertreiben die ' + gname(d.id) + '.' + (who ? ' Vorne dabei: ' + who + '.' : ''), (who ? who + ' und die ' : 'Die ') + gname(aid) + ' nehmen den ' + gname(d.id) + ' ' + poiName(c) + ' ab (' + c.q + ').', 'Nach einer Nacht voller Schüsse wehen ' + poiAt(c) + ' die Farben der ' + gname(aid) + '.', 'Die ' + gname(d.id) + ' verlieren ' + poiName(c) + ' ' + inQ(c.q) + ' an die ' + gname(aid) + '.']) + extra + (wr ? ' (' + wr.name + ')' : '');
  } else { aLoss = ri(S, 2, 4); dLoss = ri(S, 0, 1); a.respect = clamp(a.respect - 3, 0, 100); a.defeats++; rufHit(S, a, RUFX.angriff, 'angriff'); /* v2.3: gescheiterter Angriff */
    { const dc = pickActor(S, d.id, 'loyal'); if (wr && dc) { wSc(wr, dc.id).d = (wSc(wr, dc.id).d || 0) + 1; } }
    text = vary(S, 'bl', [gname(aid) + ' scheitern beim Angriff auf die ' + gname(d.id) + ' ' + poiAt(c) + '.', 'Abgewehrt: Die ' + gname(d.id) + ' halten ' + poiName(c) + ' gegen die ' + gname(aid) + '.', poiAt(c).charAt(0).toUpperCase() + poiAt(c).slice(1) + ' laufen die ' + gname(aid) + ' in eine Wand aus Blei. Die ' + gname(d.id) + ' halten stand.', 'Angriff der ' + gname(aid) + ' auf ' + poiName(c) + ' bricht zusammen.']) + (trap ? ' Es war eine Falle – ihr Spitzel war umgedreht.' : '') + (wr ? ' (' + wr.name + ')' : ''); }
  const kp = [0.5, 0.3, 0.45, 0.58, 0.68][lv]; const wid = wr ? wr.id : null;
  aLoss = armVest(S, a, aLoss); dLoss = armVest(S, d, dLoss); /* v1.1 Panzerwesten */
  a.members = Math.max(0, a.members - aLoss); d.members = Math.max(0, d.members - dLoss); a.pend.push({ n: aLoss, f: 'kampf', by: d.id, kp, war: wid, at: [c.x, c.y], how0: 'Angriff auf ' + poiName(c) }); d.pend.push({ n: dLoss, f: 'kampf', by: aid, kp, war: wid, at: [c.x, c.y], how0: 'Verteidigung von ' + poiName(c) });
  if (atk > def) chars(S).filter(x => x.gang === aid && x.st === 'frei' && x.role === 'mitglied').slice(0, 3).forEach(x => x.rep += 3);
  a.weapons = Math.max(0, a.weapons - ri(S, 0, 2)); d.weapons = Math.max(0, d.weapons - ri(S, 0, 2));
  a.heat = clamp(a.heat + 8, 0, 100); d.heat = clamp(d.heat + 5, 0, 100); c.heat = clamp(c.heat + 20, 0, 100); c.hot = S.day;
  const R = S.rel[d.id][aid]; R.op = clamp(R.op - 25, -100, 100); R.trust = Math.max(0, R.trust - 20); R.lastAtk = S.day; d.alert = { from: aid, until: S.day + 4 };
  S.stats.battles++;
  fx(S, 'kampf', c.x, c.y, a.color);
  const e = log(S, { text, type: 'kampf', color: a.color, gangs: [aid, d.id], cell: [c.x, c.y], chaos: 2, causes, war: wid, cid: cmdr ? cmdr.id : null, poi: c.poi ? c.poi.k : undefined });
  if (hadPact) { breakPact(S, aid, d.id, 'angriff'); betrayedBy(S, d.id, aid); S.stats.betrayals++; playerHook(S, 'betray', aid); grollHit(S, d.id, aid, 'verrat', 'Paktbruch: Überfall auf ' + poiName(c), 0, 0, { base: 18 });
    log(S, { text: 'Die ' + gname(aid) + ' brechen den Pakt und überfallen die ' + gname(d.id) + '!', type: 'verrat', color: '#ff2e55', gangs: [aid, d.id], big: true, title: 'Verrat!', chaos: 15, causes: causes.concat([e.id]), cell: [c.x, c.y], cid: a.leader.cid }); }
  checkDeath(S, d); checkDeath(S, a);
  return e;
}
function betrayedBy(S, victim, traitor) {
  if (S.gangs[traitor]) S.gangs[traitor].betrN = (S.gangs[traitor].betrN || 0) + 1; /* v1.2 Rekord */
  const v = S.gangs[victim]; T(v).paranoia = clamp(T(v).paranoia + 15, 0, 99); if (S.gangs[traitor]) ehre(S.gangs[traitor], -20);
  S.rel[victim][traitor].op = -100; S.rel[victim][traitor].trust = 0; S.rel[victim][traitor].lastAtk = S.day;
  alive(S).forEach(o => { if (o.id !== traitor && o.id !== victim) { S.rel[o.id][traitor].trust = Math.max(0, S.rel[o.id][traitor].trust - 20); if (T(o).loyal > 60) S.rel[o.id][traitor].op = clamp(S.rel[o.id][traitor].op - 15, -100, 100); } });
}
function falseFlag(S, framer, victim, framed, causes, isPlayer) {
  const v = S.gangs[victim]; if (!v || !v.alive || !S.gangs[framed] || !S.gangs[framed].alive) return null;
  const cs = owned(S, victim); if (!cs.length) return null; const c = pick(S, cs);
  const loss = ri(S, 2, 4); v.members = Math.max(0, v.members - loss); v.pend.push({ n: loss, f: 'kampf', by: isPlayer ? framed : framer, how: 'bei einem Überfall unter falscher Flagge erschossen' }); c.hot = S.day; c.heat = clamp(c.heat + 20, 0, 100);
  const R = S.rel[victim][framed]; R.op = clamp(R.op - 35, -100, 100); R.trust = Math.max(0, R.trust - 25); R.lastAtk = S.day; v.alert = { from: framed, until: S.day + 5 }; addTen(S, victim, framed, 25);
  fx(S, 'kampf', c.x, c.y, S.gangs[framed].color);
  const e = log(S, { text: 'Überfall in ' + cellName(c) + ': ' + loss + ' ' + v.name + ' tot. Zeugen erkennen die Farben der ' + gname(framed) + '.', type: 'kampf', color: '#ff2e55', gangs: [victim, framed], cell: [c.x, c.y], chaos: 4, causes });
  if (R.pact !== 'none') breakPact(S, victim, framed, 'misstrauen', e.id);
  const detect = (S.city.wx && S.city.wx.k === 'nebel' ? 0.6 : 1) * T(v).paranoia / 260 + (S.spies.some(sp => sp.owner === victim && sp.host === framed) ? 0.3 : 0);
  if (rnd(S) < detect) {
    R.op = clamp(R.op + 30, -100, 100); R.trust = clamp(R.trust + 15, 0, 100);
    if (isPlayer) { log(S, { text: 'Die ' + gname(victim) + ' durchschauen die falsche Flagge. „Jemand spielt uns gegeneinander aus.“', type: 'intrige', color: '#ff3ea5', gangs: [victim], chaos: 3, causes: [e.id] }); expose(S); }
    else { alive(S).forEach(o => { if (o.id !== framer) S.rel[o.id][framer].op = clamp(S.rel[o.id][framer].op - 40, -100, 100); }); log(S, { text: 'Die falsche Flagge fliegt auf: Hinter dem Überfall auf die ' + gname(victim) + ' steckten die ' + gname(framer) + '!', type: 'intrige', color: '#ff2e55', gangs: [framer, victim, framed], chaos: 6, causes: [e.id], big: true, title: 'Falsche Flagge', cid: S.gangs[framer].leader.cid }); addTen(S, victim, framer, 30); }
  } else if (!isPlayer) learnMaybe(S, framer, 'ff:' + e.id);
  checkDeath(S, v);
  return e;
}
function purge(S, g, causes) {
  const mine = S.spies.filter(sp => sp.host === g.id); let found = 0;
  mine.forEach(sp => { if (rnd(S) < 0.5 + T(g).paranoia / 200) { found++; removeSpy(S, sp);
    if (sp.owner === 'P') { log(S, { text: 'Die ' + gname(g.id) + ' finden bei einer Säuberung deinen Spitzel „' + sp.name + '“.', type: 'spion', color: '#ff3ea5', gangs: [g.id], causes }); if (rnd(S) < 0.5) expose(S); }
    else if (S.gangs[sp.owner]) { S.rel[g.id][sp.owner].op = clamp(S.rel[g.id][sp.owner].op - 30, -100, 100); log(S, { text: 'Die ' + gname(g.id) + ' entlarven bei einer Säuberung „' + sp.name + '“, Spitzel der ' + gname(sp.owner) + '.', type: 'spion', color: '#3b82f6', gangs: [g.id, sp.owner], causes }); } } });
  if (!found && g.lts.length && T(g).grausam > 55) { const lt = g.lts.splice(ri(S, 0, g.lts.length - 1), 1)[0]; g.members = Math.max(0, g.members - 1); g.lts.forEach(l => l.loyal -= 12); fate(S, lt.cid, 'tot', { killer: g.leader.cid, how: 'als angeblicher Verräter hingerichtet' });
    log(S, { text: 'Paranoia bei den ' + gname(g.id) + ': ' + g.leader.name + ' lässt ' + ltT(S, lt) + ' „' + lt.name + '“ hinrichten – unschuldig, wie sich zeigt.', type: 'intrige', color: g.color, gangs: [g.id], chaos: 5, causes });
    if (rnd(S) < 0.4) splinter(S, g, { name: lt.name + 's Leute', loyal: 10, ehrgeiz: 80 }, 'Die Anhänger von „' + lt.name + '“ laufen über und gründen eine eigene Gang.', causes); }
  g.beliefs.mole = 0;
}
function resolveMeeting(S, m) {
  const a = S.gangs[m.a], b = S.gangs[m.b]; if (!a || !b || !a.alive || !b.alive) return;
  const stance = (g, o) => { const R = S.rel[g.id][o.id];
    if (R.intent === 'betray') return 'falle';
    if (R.trust < 25 || T(g).paranoia > 75 || (g.alert && g.alert.from === o.id && g.alert.until >= S.day) || R.op < -40) return 'bewaffnet';
    return 'ehrlich'; };
  const sa = stance(a, b), sb = stance(b, a);
  const place = pick(S, ['Pier 9', 'dem alten Kino', 'der Tiefgarage am Markt', 'dem Schrottplatz', 'der Kirche St. Anna', 'dem Dach des Parkhauses']);
  const causes = (m.causes || []).concat(causesOf(S, a.id, b.id)).filter((v, i, arr) => arr.indexOf(v) === i).slice(-5);
  const loseFrac = (g, f) => { const n = Math.max(1, Math.round(g.members * f)); g.members = Math.max(0, g.members - n); g.pend.push({ n, f: 'kampf', by: g === a ? b.id : a.id, how: 'beim Treffen an ' + place + ' erschossen' }); return n; };
  const killLt = (g) => { if (!g.lts.length) return null; const l = g.lts.splice(ri(S, 0, g.lts.length - 1), 1)[0]; const o = g === a ? b : a; fate(S, l.cid, 'tot', { killer: (pickActor(S, o.id) || {}).id, how: 'beim Treffen an ' + place + ' erschossen' }); return l.name; };
  const hq = (g) => cell(S, g.hq[0], g.hq[1]);
  if (sa === 'falle' && sb === 'falle') { const n1 = loseFrac(a, 0.3), n2 = loseFrac(b, 0.3); breakPact(S, a.id, b.id, 'verrat'); setRel2(S, a.id, b.id, -100); S.rel[a.id][b.id].trust = S.rel[b.id][a.id].trust = 0;
    log(S, { text: 'Blutbad bei ' + place + ': ' + gname(a.id) + ' und ' + gname(b.id) + ' kamen beide mit einer Falle. ' + n1 + ' und ' + n2 + ' Tote.', type: 'verrat', color: '#ff2e55', gangs: [a.id, b.id], big: true, title: 'Blutbad!', chaos: 20, causes, place, cid: a.leader.cid });
    startWar(S, a.id, b.id, 'Blutbad bei ' + place, 3, causes); grollHit(S, a.id, b.id, 'hinterhalt', 'Blutbad bei ' + place, n1, 0, { war: false }); grollHit(S, b.id, a.id, 'hinterhalt', 'Blutbad bei ' + place, n2, 0, { war: false }); }
  else if (sa === 'falle' || sb === 'falle') {
    const tr = sa === 'falle' ? a : b, vi = sa === 'falle' ? b : a, vst = sa === 'falle' ? sb : sa;
    breakPact(S, tr.id, vi.id, 'verrat'); betrayedBy(S, vi.id, tr.id); S.stats.betrayals++; playerHook(S, 'betray', tr.id);
    if (vst === 'ehrlich') { const n = loseFrac(vi, rr(S, 0.3, 0.45)); const lt = killLt(vi); tr.respect = clamp(tr.respect + 10, 0, 100); vi.respect = clamp(vi.respect - 15, 0, 100); vi.defeats += 2;
      const c = hq(vi); if (c) fx(S, 'kampf', c.x, c.y, tr.color);
      log(S, { text: 'Die ' + gname(tr.id) + ' haben die ' + gname(vi.id) + ' beim Treffen an ' + place + ' verraten. ' + n + ' ' + vi.name + ' tot' + (lt ? ', darunter „' + lt + '“ aus der Führungsriege' : '') + '.', story: 'Das Friedenstreffen war eine Falle. ' + tr.leader.name + ' hatte Schützen versteckt, lange bevor ' + vi.leader.name + ' eintraf. Die ' + vi.name + ' schwören Blutrache – und alle anderen fragen sich, wem man noch trauen kann.', type: 'verrat', color: '#ff2e55', gangs: [tr.id, vi.id], big: true, title: 'Verrat!', chaos: 15, causes, place, cid: tr.leader.cid });
      grollHit(S, vi.id, tr.id, 'verrat', 'Verrat beim Treffen bei ' + place + ' (' + toteN(n) + (lt ? ', „' + lt + '“ aus der Führung' : '') + ')', n, lt ? 1 : 0); if (!warBetween(S, tr.id, vi.id) && activeWars(S).length < 3 && rnd(S) < 0.15) startWar(S, tr.id, vi.id, 'Verrat beim Treffen bei ' + place, 2, causes); else { addTen(S, tr.id, vi.id, 40); if (S.talkCd) S.talkCd[tk(tr.id, vi.id)] = 0; }
    } else { const n1 = loseFrac(tr, 0.15), n2 = loseFrac(vi, 0.15);
      log(S, { text: 'Die ' + gname(tr.id) + ' wollten die ' + gname(vi.id) + ' bei ' + place + ' in eine Falle locken – doch die kamen bewaffnet. Feuergefecht: ' + n1 + ' und ' + n2 + ' Tote.', story: 'Jemand hatte die ' + vi.name + ' gewarnt. Statt eines Massakers gab es ein Feuergefecht ohne Sieger.', type: 'verrat', color: '#ff2e55', gangs: [tr.id, vi.id], big: true, title: 'Hinterhalt!', chaos: 12, causes, place, cid: tr.leader.cid }); addTen(S, vi.id, tr.id, 30); }
  }
  else if (sa === 'ehrlich' && sb === 'ehrlich') {
    if (S.rel[a.id][b.id].pact === 'none') makePact(S, a.id, b.id, 'open', causes);
    else { [[a, b], [b, a]].forEach(([x, y]) => { S.rel[x.id][y.id].op = clamp(S.rel[x.id][y.id].op + 20, -100, 100); S.rel[x.id][y.id].trust = clamp(S.rel[x.id][y.id].trust + 15, 0, 100); }); log(S, { text: 'Treffen bei ' + place + ': ' + gname(a.id) + ' und ' + gname(b.id) + ' festigen ihr Bündnis.', type: 'pakt', color: '#3cff8f', gangs: [a.id, b.id], causes }); }
  }
  else if (sa === 'bewaffnet' && sb === 'bewaffnet') { [[a, b], [b, a]].forEach(([x, y]) => S.rel[x.id][y.id].op -= 5); log(S, { text: 'Treffen bei ' + place + ' platzt: ' + gname(a.id) + ' und ' + gname(b.id) + ' erscheinen schwer bewaffnet und ziehen wieder ab.', type: 'info', color: '#8c88a6', gangs: [a.id, b.id], causes }); }
  else { [[a, b], [b, a]].forEach(([x, y]) => { S.rel[x.id][y.id].op -= 10; S.rel[x.id][y.id].trust = Math.max(0, S.rel[x.id][y.id].trust - 5); }); log(S, { text: 'Misstrauen bei ' + place + ': Die ' + gname(sa === 'bewaffnet' ? a.id : b.id) + ' kamen bewaffnet. Keine Einigung.', type: 'info', color: '#8c88a6', gangs: [a.id, b.id], causes }); }
  checkDeath(S, a); checkDeath(S, b);
}
function raid(S, g, label, causes) {
  if (!g.alive) return; S.stats.raids = (S.stats.raids || 0) + 1; S.lastRaid = S.day; const JR = jlog(S, 'r', { g: g.id, gn: g.name, was: label, wo: quarterOf(g.hq[0], g.hq[1]), boss: g.leader && S.ch[g.leader.cid] ? fullName(S.ch[g.leader.cid]) : g.leader.name, heat: Math.round(g.heat) });
  const pol = (g.inf ? g.inf.polizei : 0) + (hasBiz(g, 'werkstatt') ? 10 : 0);
  const evd = (S.cases || []).filter(k => k.gang === g.id && (k.st === 'ermittlung' || k.st === 'uhaft')).reduce((s2, k) => s2 + k.ev, 0);
  const pOk = clamp(0.3 + evd / 260 + (label !== 'Großrazzia' ? 0.25 : 0) - pol / 300 - (officialOf(S, g.id, 'kommissar') ? 0.15 : 0), 0.15, 0.9);
  if (rnd(S) > pOk) { S.stats.raidFail = (S.stats.raidFail || 0) + 1; g.heat = clamp(g.heat - 12, 0, 100); const cs0 = owned(S, g.id); const c0 = cs0.length ? pick(S, cs0) : null; if (c0) fx(S, 'polizei', c0.x, c0.y, '#3b82f6'); JR.ur = 'Gescheitert – keine verwertbaren Beweise, alle wieder frei'; if (c0) JR.wo = cellName(c0) + ' (' + quarterOf(c0.x, c0.y) + ')';
    log(S, { text: vary(S, 'rfail', [label + ' bei den ' + gname(g.id) + ' ins Leere: Türen eingetreten, Keller durchsucht – aber keine verwertbaren Beweise. Alle Festgenommenen sind nach wenigen Stunden wieder frei.', label + ' gegen die ' + gname(g.id) + ' scheitert: Die Lager sind leer, die Zeugen schweigen. Die Polizei muss sich öffentlich entschuldigen.', 'Blamage für die Polizei: ' + label + ' bei den ' + gname(g.id) + ' bringt nichts außer kaputten Türen. ' + (officialOf(S, g.id, 'kommissar') ? 'Jemand hat geplaudert.' : 'Die Beweislage war zu dünn.')]), type: 'polizei', color: '#7fb0ff', gangs: [g.id], cell: c0 ? [c0.x, c0.y] : null, causes, prio: 2, title: 'Razzia gescheitert' }); return; }
  let arr = Math.max(1, Math.round(g.members * rr(S, 0.03, 0.09) * (1 - pol / 200) * (officialOf(S, g.id, 'kommissar') ? 0.6 : 1))); { const es = Math.min(0.4, bfx(g, 'esc') * 0.1); const sv = Math.round(arr * es); if (sv > 0) { arr -= sv; S.stats.bizEsc = (S.stats.bizEsc || 0) + sv; } } g.members = Math.max(0, g.members - arr); const wz = warsOf(S, g.id)[0]; g.pend.push({ n: arr, f: 'knast', war: wz ? wz.id : null });
  copRaid(S, g, arr, label); rufHit(S, g, RUFX.razzia, 'razzia'); /* v2.3 */
  const qq = hqQ(S, g); if (S.mood) S.mood[qq] = clamp(moodOf(S, qq) + 4, 0, 100);
  const w = Math.round(g.weapons * 0.3); { const z = armSeize(g, w); const zt = armList(z); if (zt) { (g.armLog = g.armLog || []).push({ d: S.day, t: 'Razzia beschlagnahmt: ' + zt }); if (g.armLog.length > 12) g.armLog.shift(); } } const m = Math.max(0, Math.round(g.money * 0.2)); g.money -= m; g.heat = clamp(g.heat - 30, 0, 100);
  const cs = owned(S, g.id); const c = cs.length ? pick(S, cs) : null; if (c) { fx(S, 'polizei', c.x, c.y, '#3b82f6'); c.heat = 0; } JR.ur = arr + ' Festnahmen, ' + w + ' Waffen und ' + money$(m) + ' beschlagnahmt'; JR.n = arr; if (c) JR.wo = cellName(c) + ' (' + quarterOf(c.x, c.y) + ')';
  if (g.lts.length > 1 && rnd(S) < 0.07 * (1 - pol / 120)) { const lt = g.lts.pop(); fate(S, lt.cid, 'knast', { days: ri(S, 15, 40) }); log(S, { text: ltT(S, lt) + ' „' + lt.name + '“ der ' + gname(g.id) + ' wird verhaftet.', type: 'polizei', color: '#3b82f6', gangs: [g.id] }); }
  log(S, { text: label + ' bei den ' + gname(g.id) + (c ? ' in ' + cellName(c) + ' (' + quarterOf(c.x, c.y) + ')' : '') + ': ' + arr + ' Festnahmen, ' + w + ' Waffen und ' + m.toLocaleString('de-DE') + ' $ beschlagnahmt.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cell: c ? [c.x, c.y] : null, chaos: 3, causes, big: true, title: 'Großrazzia', cid: g.leader.cid, story: true ? 'Blaulicht über ganzen Straßenzügen. Die Polizeiführung spricht von einem „schweren Schlag gegen das organisierte Verbrechen“ – auf der Straße weiß jeder: Irgendwer hat geredet.' : undefined });
  if ((g.biz || []).length && rnd(S) < 0.25 * (1 - pol / 100) * (bfx(g, 'safe') > 0 ? 0.5 : 1)) { const cand = g.biz.filter(b => !BIZ[b.k].hq && !BIZ[b.k].safe); if (cand.length) { const b = pick(S, cand); g.biz.splice(g.biz.indexOf(b), 1);
    log(S, { text: 'Beschlagnahmt: Die Polizei schließt ' + BIZ[b.k].name + ' der ' + gname(g.id) + ' in ' + cellName(cell(S, b.x, b.y)) + '.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cell: [b.x, b.y], big: BIZ[b.k].price >= 90000, title: 'Beschlagnahmt', chaos: 4, causes, cid: g.leader.cid }); } }
  checkDeath(S, g);
}
function leakPact(S, a, b) {
  [[a, b], [b, a]].forEach(([i, j]) => { if (S.rel[i][j].pact === 'secret') S.rel[i][j].pact = 'open'; });
  alive(S).forEach(o => { if (o.id !== a && o.id !== b) { S.rel[o.id][a].op = clamp(S.rel[o.id][a].op - 15, -100, 100); S.rel[o.id][b].op = clamp(S.rel[o.id][b].op - 15, -100, 100); } });
  learn(S, 'pact:' + Math.min(a, b) + '-' + Math.max(a, b));
}

/* ---------- Konsequenzen ---------- */
function phaseConsequences(S) {
  alive(S).forEach(g => {
    alive(S).forEach(o => { if (o.id === g.id) return; const R = S.rel[g.id][o.id];
      R.op = clamp(R.op * 0.985 + (R.pact !== 'none' ? 0.6 : 0), -100, 100); R.trust = clamp(R.trust + (R.pact !== 'none' ? 0.5 : 0.1), 0, 100);
      R.fear = clamp(Math.round(strength(o) / Math.max(1, strength(g)) * 30), 0, 100); });
    g.respect = clamp(g.respect + (50 - g.respect) * 0.01, 0, 100);
    g.defeats = Math.max(0, g.defeats - 0.15);
    g.bribe = Math.max(0, g.bribe - 4);
    if (g.forced && g.forced.until <= S.day) g.forced = null;
    if (strength(g) > avgStr(S) * 1.4 && rnd(S) < 0.1) T(g).ehrgeiz = clamp(T(g).ehrgeiz + 3, 0, 99);
    if (g.lts.length) {
      const big = owned(S, g.id).length;
      { const tb = T(g); /* v1.6: Charisma des Bosses bindet, ein paranoider Boss schüchtert ein, ein frischer Treueschwur hält 20 Tage */ g.lts.forEach(l => { const pv = (l.ehrgeiz - 0.7 * g.respect - 0.6 * l.loyal + 8 * g.defeats + (g.money < 0 ? 15 : 0) + Math.max(0, big - 30) * 0.5 - (tb.charisma - 50) * 0.15 - Math.max(0, tb.paranoia - 60) * 0.1) ; l.pressure = Math.round(pv > 0 && l.sworn > S.day ? pv * 0.5 : pv); }); }
      const lt = g.lts.reduce((a, b) => b.pressure > a.pressure ? b : a);
      if (lt.pressure > 48 && S.day - g.leader.since > 10 && rnd(S) < 0.045) coup(S, g, lt);
    }
    if (g.alive && g.lts.length < (S._roleV ? kaderCap(S, g) : 2) && g.members > 10 && rnd(S) < 0.15) promoteLt(S, g);
    checkDeath(S, g);
  });
  const capt = S.cells.filter(capturable).length; const al = alive(S);
  al.forEach(g => { const share = owned(S, g.id).length / capt; if (share > 0.3 && al.length > 2) { al.forEach(o => { if (o.id !== g.id) S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 1.5, -100, 100); });
    if (!g.coalitionWarned || g.coalitionWarned < S.day - 30) { g.coalitionWarned = S.day; log(S, { text: 'Die ' + gname(g.id) + ' kontrollieren ' + (share >= 0.5 ? 'die halbe Stadt' : share >= 0.33 ? 'ein Drittel der Stadt' : share >= 0.25 ? 'ein Viertel der Stadt' : 'einen großen Teil der Stadt') + '. Die anderen Gangs rücken zusammen.', type: 'intrige', color: g.color, gangs: [g.id] }); } } });
  if (al.length < 6 && S.day % 6 === 0) { if (!spawnGang(S) && al.length) { const big = al.reduce((x, y) => owned(S, y.id).length > owned(S, x.id).length ? y : x); const lt = big.lts.length ? big.lts.splice(0, 1)[0] : (promoteLt(S, big), big.lts.splice(big.lts.length - 1, 1)[0]); if (!splinter(S, big, lt, 'Die ' + gname(big.id) + ' sind zu groß geworden: „' + lt.name + '“ rebelliert mit einem Teil der Leute.', [])) fate(S, lt.cid, 'flucht', { how: 'Rebelliert und taucht unter.' }); } }
  if (S.city.budgetUntil && S.city.budgetUntil <= S.day) { S.city.budget = 1; S.city.budgetUntil = 0; }
  if (S.day % 20 === 0 && S.player.exposure > 0) S.player.exposure--;
  Object.keys(S.player.thoughts).forEach(k => { if (S.player.thoughts[k] < S.day) delete S.player.thoughts[k]; });
}
function coup(S, g, lt, bonus) {
  S.stats.coups++;
  const old = g.leader.name;
  const success = rnd(S) < 0.5 + (lt.ehrgeiz - T(g).charisma) / 200 + (bonus || 0);
  const causes = causesOf(S, g.id);
  g.lts.splice(g.lts.indexOf(lt), 1);
  const ltc = CH(S, lt.cid), oldc = g.leader.cid;
  if (success) {
    fate(S, oldc, 'tot', { killer: lt.cid, how: 'bei einem Putsch im Hinterzimmer getötet' });
    g.leader = { name: ltc ? fullName(ltc) : '„' + lt.name + '“', traits: ltc ? Object.assign({}, ltc.tr, { loyal: Math.min(ltc.tr.loyal, 40), ehrgeiz: Math.max(ltc.tr.ehrgeiz, lt.ehrgeiz) }) : genTraits(S, { gier: 60, loyal: 30, paranoia: 60, ehrgeiz: lt.ehrgeiz, grausam: 60, charisma: 50 }), since: S.day, cid: lt.cid }; if (GCH) GCH.onSucc(S, g, oldc, 'durch einen Putsch gestürzt'); /* v1.5 */
    if (ltc) { achC(S, ltc, 'thron'); bio(S, ltc, 'Stürzt ' + old + ' und übernimmt die ' + gname(g.id) + '.'); }
    playerHook(S, 'coup', g.id);
    alive(S).forEach(o => { if (o.id !== g.id) { S.rel[g.id][o.id].intent = 'honest'; S.rel[g.id][o.id].trust = Math.max(0, S.rel[g.id][o.id].trust - 20); if (S.rel[g.id][o.id].pact !== 'none' && rnd(S) < 0.4) breakPact(S, g.id, o.id, 'putsch'); } });
    g.lts.forEach(l => l.loyal = Math.max(5, l.loyal - 10)); g.defeats = 0;
    log(S, { text: 'Putsch bei den ' + gname(g.id) + ': ' + ltT(S, lt) + ' „' + lt.name + '“ stürzt ' + old + ' und übernimmt die Gang.', story: old + ' wurde im Hinterzimmer überrascht. Die alten Bündnisse stehen jetzt auf dem Prüfstand.', type: 'putsch', color: g.color, gangs: [g.id], big: true, title: 'Putsch!', chaos: 20, causes, cid: lt.cid });
  } else {
    log(S, { text: 'Putschversuch bei den ' + gname(g.id) + ' gescheitert. „' + lt.name + '“ flieht.', type: 'putsch', color: g.color, gangs: [g.id], chaos: 8, causes });
    g.defeats = Math.max(0, g.defeats - 2);
    if (!splinter(S, g, lt, '„' + lt.name + '“ gründet mit Überläufern eine eigene Gang.', causes)) fate(S, lt.cid, rnd(S) < 0.5 ? 'tot' : 'flucht', { killer: oldc, how: rnd(S) < 0.5 ? 'nach dem gescheiterten Putsch hingerichtet' : 'Flieht nach dem gescheiterten Putsch.' });
  }
}
function splinter(S, g, lt, text, causes, cap) {
  if (alive(S).length >= (cap || 15) || S.gangs.length >= 60) return null;
  const cs = owned(S, g.id).filter(c => !(c.x === g.hq[0] && c.y === g.hq[1]));
  if (cs.length < 3 || g.members < 8) return null;
  rufHit(S, g, RUFX.abspaltung, 'abspaltung'); /* v2.3: Abspaltung kostet Ruf */
  const d0 = SPLINTER_DEFS[S.splinterIdx % SPLINTER_DEFS.length]; const gen = Math.floor(S.splinterIdx / SPLINTER_DEFS.length); S.splinterIdx++;
  const suf = gen ? ' ' + ['II', 'III', 'IV'][Math.min(2, gen - 1)] : ''; const d = { name: d0.name + suf, dat: d0.dat + suf, short: d0.short, color: freeColor(S) };
  const seed = cs.sort((a, b) => (Math.abs(b.x - g.hq[0]) + Math.abs(b.y - g.hq[1])) - (Math.abs(a.x - g.hq[0]) + Math.abs(a.y - g.hq[1])))[0];
  const mem = Math.round(g.members * 0.3); g.members -= mem;
  const ng = addGang(S, { name: d.name, dat: d.dat, short: d.short, color: d.color, pkey: g.pkey || g.key, cult: g.cult, leader: '„' + lt.name + '“', cid: lt.cid != null && S.ch[lt.cid] && S.ch[lt.cid].st !== 'tot' ? lt.cid : null }, seed.x, seed.y, { members: mem, money: Math.max(2000, Math.round(g.money * 0.25)), respect: 40, baseTraits: { ehrgeiz: 80, loyal: 30, grausam: 60 } });
  g.pend.push({ n: Math.max(0, mem - 1 - ng.lts.length), f: 'split', by: ng.id });
  g.money = Math.round(g.money * 0.75);
  const take = [seed]; neigh(S, seed).forEach(n => { if (n.owner === g.id && take.length < 3 && !(n.x === g.hq[0] && n.y === g.hq[1])) take.push(n); });
  take.forEach(c => c.owner = ng.id);
  setRel2(S, g.id, ng.id, -70);
  alive(S).forEach(o => { if (o.id !== g.id && o.id !== ng.id) { S.rel[ng.id][o.id].op = S.rel[g.id][o.id].op < -30 ? 20 : 0; S.rel[o.id][ng.id].op = 0; } });
  log(S, { text: text + ' Willkommen, ' + gname(ng.id) + '.', story: 'Aus Verrat wird Konkurrenz: Die neue Gang kennt die Geheimnisse ihrer alten Familie – und hasst sie.', type: 'putsch', color: d.color, gangs: [g.id, ng.id], big: true, title: 'Abspaltung!', chaos: 15, causes, cid: ng.leader.cid });
  return ng;
}
function spawnGang(S) {
  const free = S.cells.filter(c => c.owner === -1 && capturable(c) && neigh(S, c).filter(n => n.owner === -1 && capturable(n)).length >= 2);
  if (!free.length || S.gangs.length >= 60) return null;
  const seed = pick(S, free); const d = SPLINTER_DEFS[S.splinterIdx % SPLINTER_DEFS.length]; const gen = Math.floor(S.splinterIdx / SPLINTER_DEFS.length); S.splinterIdx++;
  const suf = gen ? ' ' + ['II', 'III', 'IV'][Math.min(2, gen - 1)] : ''; const col = freeColor(S);
  const hd = GANG_DEFS.find(x => GANG_HOME[x.name] === seed.q); const ng = addGang(S, { name: d.name + suf, dat: d.dat + suf, short: d.short, color: col, pkey: hd ? (hd.key || hd.name) : null, cult: hd ? hd.cult : null }, seed.x, seed.y, { members: 12, money: 9000, respect: 35, baseTraits: { ehrgeiz: 75 } });
  const lname = S.ch[ng.leader.cid].nick;
  seed.owner = ng.id; neigh(S, seed).forEach(n => { if (n.owner === -1 && capturable(n)) n.owner = ng.id; });
  log(S, { text: 'Neue Gesichter auf der Straße: ' + gname(ng.id) + ' unter „' + lname + '“ besetzen ' + cellName(seed) + '.', story: 'Wo ein Machtvakuum entsteht, wächst etwas Neues. Hungrig, unberechenbar – und noch ohne Feinde.', type: 'putsch', color: d.color, gangs: [ng.id], big: true, title: 'Neue Gang!', chaos: 5, cid: ng.leader.cid });
  return ng;
}
function checkDeath(S, g) {
  if (!g.alive) return;
  const cs = owned(S, g.id);
  if (g.members <= 0 || cs.length === 0) {
    g.alive = false; g.members = 0; cs.forEach(c => c.owner = -1); g.endD = S.day; g.endHow = g.endHow || 'ausgelöscht';
    S.spies = S.spies.filter(sp => sp.host !== g.id && sp.owner !== g.id);
    S.meetings = S.meetings.filter(m => m.a !== g.id && m.b !== g.id);
    S.gangs.forEach(o => { if (o.id !== g.id) { S.rel[o.id][g.id].pact = 'none'; S.rel[g.id][o.id].pact = 'none'; } });
    playerHook(S, 'death', g.id); fate(S, g.leader.cid, 'flucht', { how: 'Taucht unter, als die Gang zerfällt.' });
    log(S, { cid: g.leader.cid, text: 'Die ' + gname(g.id) + ' sind Geschichte. Ihr Revier liegt brach.', story: g.leader.name + ' hat zu hoch gepokert. Die übrigen Gangs wittern Beute.', type: 'ende', color: g.color, gangs: [g.id], big: true, title: 'Ausgelöscht', chaos: 25 });
  }
}
function leaderDies(S, g, how, causes, quiet) {
  const old = g.leader.name, oldCid = g.leader.cid;
  if (!S.fate[g.leader.cid]) fate(S, g.leader.cid, 'tot', { how: how });
  if (!g.lts.length) promoteLt(S, g);
  const sx = l => { const c = CH(S, l.cid); return c && c.sex === 'w' ? 18 : 0; }; /* v0.9: Führung ~80–85 % männlich */ const rhB = l => { const c = CH(S, l.cid); return c && c.post === 'rh' && c.st === 'frei' ? 35 : 0; }; const sorted = g.lts.slice().sort((a, b) => (b.ehrgeiz - sx(b) + rhB(b)) - (a.ehrgeiz - sx(a) + rhB(a)));
  const heir = sorted[0]; g.lts.splice(g.lts.indexOf(heir), 1);
  const hc = CH(S, heir.cid); const byRH = hc && hc.post === 'rh'; S.stats[byRH ? 'succRH' : 'succVote'] = (S.stats[byRH ? 'succRH' : 'succVote'] || 0) + 1; if (hc) { rCar(S, hc, byRH ? 'Übernimmt als Rechte Hand die Führung (Nachfolge).' : 'Von der Führungsriege zum neuen Oberhaupt gewählt.'); hc.post = null; hc.bz = null; }
  g.leader = { name: hc ? fullName(hc) : '„' + heir.name + '“', traits: hc ? Object.assign({}, hc.tr) : genTraits(S, { ehrgeiz: heir.ehrgeiz, loyal: heir.loyal }), since: S.day, cid: heir.cid };
  g.respect = clamp(g.respect - 15, 0, 100);
  S.gangs.forEach(o => { if (o.id !== g.id) { S.rel[g.id][o.id].intent = 'honest'; S.rel[g.id][o.id].trust = Math.max(0, S.rel[g.id][o.id].trust - 15); } });
  const e = log(S, { text: old + ' (' + gname(g.id) + ') ' + how + '. ' + (byRH ? 'Die Rechte Hand „' + heir.name + '“ übernimmt.' : 'Die Führungsriege wählt „' + heir.name + '“ an die Spitze.'), story: 'Ein Machtvakuum. Die Bezirkschefs belauern sich, und die Nachbarn wittern ihre Chance.', type: 'tod', color: g.color, gangs: [g.id], big: !quiet, title: 'Machtvakuum', chaos: 15, causes, cid: oldCid, prio: 2 });
  const rival = sorted.find(l => l !== heir && l.ehrgeiz > 55);
  if (GCH) GCH.onSucc(S, g, oldCid, how); /* v1.5: Anführer-Verlauf */
  if (rival && rnd(S) < 0.45 * cohF(g)) { /* v1.5: Zusammenhalt senkt das Spaltungsrisiko */ g.lts.splice(g.lts.indexOf(rival), 1); fate(S, rival.cid, 'flucht', { how: 'Verlässt die Gang im Streit um die Nachfolge.' }); splinter(S, g, rival, 'Nachfolgekampf: „' + rival.name + '“ erkennt die neue Führung nicht an und spaltet sich ab.', [e.id]); }
  return e;
}

/* ---------- Einkommen ---------- */
function phaseIncome(S) {
  alive(S).forEach(g => {
    let inc = 0; const byT = {}; owned(S, g.id).forEach(c => { const v = incomeOf(S, c); inc += v; const k = c.drug > S.day ? 'drogen' : c.type; byT[k] = (byT[k] || 0) + v; }); const inf = g.inf || {}; const mul = (1 + (inf.wirtschaft || 0) / 250) * (officialOf(S, g.id, 'bauamt') ? 1.06 : 1); inc = Math.round(inc * mul + bizInc(g)); if (PAT) { const pm = PAT.mul(S, g, 'inc'); if (pm !== 1) { led(S, g, pm > 1 ? 'Ära, Dekret & Projekte' : 'Ära & Dekret (Nachteil)', inc * (pm - 1)); inc = Math.round(inc * pm); } }
    Object.keys(byT).forEach(k => led(S, g, k === 'drogen' ? 'Drogenhandel in den Revieren' : 'Schutzgeld · ' + TYPES[k].name, byT[k] * mul, k === 'drogen' || k === 'schwarz' || /Schwarz/.test(TYPES[k].name))); (g.biz || []).forEach(b => { const ib = bizIncOf(b); if (ib) led(S, g, 'Geschäft · ' + BIZ[b.k].name + (b.x != null && cell(S, b.x, b.y) ? ' (' + poiName(cell(S, b.x, b.y)) + ')' : ''), ib, !!BIZ[b.k].ill); });
    const n = owned(S, g.id).length;
    const bigUp = v23BigUp(g), estUp = v23EstUp(g); /* v2.3: Aufschlag ab 90 Leuten, Unterhalt der Anwesen */
    g.upkeep = Math.round((g.members * 55 + bigUp + estUp + Math.round(Math.max(0, n - 20) ** 2 * 5) + (g.biz || []).length * 120) * (PAT ? PAT.mul(S, g, 'upkeep') : 1));
    const pe = g.pe = gangPoi(S, g); if (pe.rec > 0 && rnd(S) < 0.06 * pe.rec && g.members < gCap(g)) { g.members++; S.stats.poiRec = (S.stats.poiRec || 0) + 1; } /* Update 2 (Punkt 6): Rekruten-Orte bringen Zulauf */ inc += pe.money; if (pe.money) led(S, g, 'Wahrzeichen & Hauptquartier', pe.money); if (pe.rep && g.respect < 90) g.respect = clamp(g.respect + pe.rep, 0, 100); if (alive(S).some(o => o.id !== g.id && alOf(S, g.id, o.id) >= 2)) { led(S, g, 'Handelsabkommen (Bonus)', inc * 0.04); inc = Math.round(inc * 1.04); } if (alive(S).some(o => o.id !== g.id && alOf(S, g.id, o.id) === 4)) { led(S, g, 'Partnerschaft (Bonus)', inc * 0.03); inc = Math.round(inc * 1.03); }
    { const base = inc; const rd = Math.round(base * rbo(g, 'dealer')), rh = Math.round(base * rbo(g, 'hacker')), rs = Math.round(base * rbo(g, 'schmuggler') * 0.6), rz = Math.round(base * 0.02 * Object.keys(g._bzQ || {}).length);
      if (rd) led(S, g, 'Rollen · Dealer-Netz', rd, true); if (rh) led(S, g, 'Rollen · Hacker: geknackte Konten & Erpressung', rh, true); if (rs) led(S, g, 'Rollen · Schmuggelrouten', rs, true); if (rz) led(S, g, 'Rollen · Bezirkschefs', rz); const pi = Math.round(base * pB(S, g, 'inc')); if (pi) led(S, g, 'Prestige-Schätze', pi); inc += rd + rh + rs + rz + pi;
      if (rnd(S) < rbo(g, 'schmuggler') * 12) g.weapons++; const rb = Math.round(g.members * 55 * rbo(g, 'buchhalter')); if (rb) { led(S, g, 'Rollen · Buchhalter: Geldwäsche spart Kosten', rb); inc += rb; } }
    g.income = inc; g.earnT = (g.earnT || 0) + Math.max(0, inc); if (pe.weap > 0 && rnd(S) < pe.weap) g.weapons++; g.heat = clamp(g.heat + pe.heat * 0.5, 0, 100);
    g.money += inc - g.upkeep; led(S, g, 'Unterhalt · Löhne der Mitglieder', -g.members * 55); if (bigUp) led(S, g, 'Unterhalt · große Truppe (Aufschlag)', -bigUp); if (estUp) led(S, g, 'Unterhalt · Anwesen', -estUp); if (g.upkeep - g.members * 55 - bigUp - estUp > 0) led(S, g, 'Unterhalt · Reviere & Geschäfte', -(g.upkeep - g.members * 55 - bigUp - estUp));
    if (n > 20) g.heat = clamp(g.heat + (n - 20) * 0.08, 0, 100);
    if (g.loan && g.loan.due <= S.day) loanDue(S, g); /* v1.0.1: Kredithai */
    if (g.tribute) { const t = g.tribute; if (t.until <= S.day || !S.gangs[t.to].alive) g.tribute = null; else { g.money -= t.amount; S.gangs[t.to].money += t.amount; led(S, g, 'Tribut an ' + gname(t.to), -t.amount, true); led(S, S.gangs[t.to], 'Tribut von ' + gname(g.id), t.amount, true); } }
    const hb0 = g.heat; g.heat = clamp(g.heat - (g.lowUntil > S.day ? 9 : 2.5) - (inf.politik || 0) / 40 - bfx(g, 'tarn') + bfx(g, 'hot') - (S.city.wx && S.city.wx.k === 'smog' ? 0.5 : 0) + (S.city.heatwave > S.day ? 1.5 : 0) - (officialOf(S, g.id, 'stadtrat') ? 1.2 : 0) - rbo(g, 'buchhalter') * 16, 0, 100); trkPut(S, g, 'h', g.lowUntil > S.day ? 'Abkühlung (untergetaucht)' : 'Abkühlung & Einfluss (täglich)', g.heat - hb0);
    if (g.money < -25000) { const cs = owned(S, g.id).filter(c => !(c.x === g.hq[0] && c.y === g.hq[1])); if (cs.length) { const c = cs.reduce((a, b) => incomeOf(S, b) < incomeOf(S, a) ? b : a); c.owner = -1; } g.money = Math.max(g.money, -40000); }
    if (g.money < 0) { const d = Math.min(g.members, Math.max(ri(S, 1, 2), Math.round(g.members * 0.05))); g.members -= d; g.pend.push({ n: d, f: 'pleite' }); g.lts.forEach(l => l.loyal = Math.max(0, l.loyal - 3)); if (d && rnd(S) < 0.3 && memOk(S, 'pl' + g.id, 8)) log(S, { text: (memSet(S, 'pl' + g.id), vary(S, 'pl', ['Die ' + gname(g.id) + ' sind pleite – ' + d + ' Leute laufen davon.', 'Kein Lohn, keine Treue: ' + d + ' Mitglieder verlassen die ' + gname(g.id) + '.', 'Leere Kassen bei den ' + gname(g.id) + '. ' + d + ' Leute suchen sich neue Arbeitgeber.'])), type: 'info', color: g.color, gangs: [g.id] }); }
  });
  S.cells.forEach(c => c.heat = Math.max(0, c.heat - 3));
}

const PHASES = ['Einkommen', 'Wahrnehmung', 'Entscheidungen', 'Auflösung', 'Konsequenzen'];
/* v1.6: Herkunft von Ansehen & Hitze – Tagesphasen werden vorher/nachher verglichen (echte Differenzen, keine Schätzung) */
const TRK_ST = [];
function trkB(S, g) { if (!g.trk || g.trk.d !== S.day) { if (g.trk && g.trk.d < S.day) { (g.trkH = g.trkH || []).push(g.trk); if (g.trkH.length > 8) g.trkH.shift(); } g.trk = { d: S.day, r: {}, h: {} }; } return g.trk; }
function trkPut(S, g, k, src, v) { if (Math.abs(v) < 0.005) return; const b = trkB(S, g)[k]; b[src] = (b[src] || 0) + v; TRK_ST.forEach(f => { const x = f.s[g.id]; if (x) x[k === 'r' ? 0 : 1] += v; }); }
function trkRun(S, src, fn) { /* v2.3: Gangliste gilt jetzt für den ganzen Tag (GLC.d), Konsumenten prüfen gang/st selbst */ const f = { s: {} }; S.gangs.forEach(g => { if (g.alive) f.s[g.id] = [g.respect, g.heat]; }); TRK_ST.push(f); let r; try { r = fn(); } finally { TRK_ST.pop(); S.gangs.forEach(g => { const x = f.s[g.id]; if (!x) return; trkPut(S, g, 'r', src, g.respect - x[0]); trkPut(S, g, 'h', src, g.heat - x[1]); }); } return r; }
function trkSum(S, g, k, days) { const o = {}; (g.trkH || []).concat(g.trk ? [g.trk] : []).filter(x => x.d > S.day - (days || 7)).forEach(x => Object.keys(x[k]).forEach(s => o[s] = (o[s] || 0) + x[k][s])); return Object.keys(o).map(s => ({ src: s, v: o[s] })).filter(x => Math.abs(x.v) >= 0.05).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); }
function tick(S) {
  S.day++; S._inTick = true; const ev0 = S.evId;
  alive(S).forEach(g => { g._m0 = g.money; g.ledD = { d: S.day, m: {} }; trkB(S, g); });
  trkRun(S, 'Geschäfte & Revier', () => phaseIncome(S));
  if (PX) trkRun(S, 'Tribut an den Paten', () => PX.dailyTrib(S)); /* Mega 2.6 */
  trkRun(S, 'Eigene Aktionen (Überfälle, Deals, Anschläge)', () => { phasePerception(S); phaseDecide(S); phaseResolve(S); });
  trkRun(S, 'Folgen, Razzien & Polizeidruck', () => phaseConsequences(S));
  trkRun(S, 'Kriege & Kämpfe', () => { phaseWar(S); alive(S).forEach(g => checkDeath(S, g)); syncWorld(S); });
  trkRun(S, 'Machtgefüge: Kontrolle, Koalitionen & Anwesen', () => { const sig = () => { const s = S.stats; return alive(S).reduce((n, g) => n + g.members * 7 + g.id, 0) + '|' + (s.v23def || 0) + '|' + (s.v23front || 0) + '|' + (s.coalSpoil || 0) + '|' + (s.coal || 0); }; const s0 = sig(); v23Daily(S); if (sig() !== s0) { alive(S).forEach(g => checkDeath(S, g)); syncWorld(S); } }); /* v2.3 Schritt 3 (Abgleich nur nach Änderungen – Tempo) */
  trkRun(S, 'Stadtgeschehen & Hauptquartier', () => { worldDaily(S); cityDaily(S); });
  trkRun(S, 'Intrigen, Diplomatie & Gang-Entscheidungen', () => v04Daily(S));
  trkRun(S, 'Auktionen, Galas & Vorfälle', () => v07Daily(S));
  trkRun(S, 'Polizei, Promis & Medien', () => v09Daily(S));
  if (OPS) trkRun(S, 'Warenrouten & Coups', () => OPS.daily(S)); /* v1.0: Warenrouten & Coups */
  trkRun(S, 'Stadtchronik', () => chrDaily(S)); /* v1.0.1: Stadtchronik-Mechaniken */
  trkRun(S, 'Presse, Wahlkampf, Ären & Rangliste', () => v11Daily(S)); /* v1.1: Auftakt, Presse, Wahlkampf, Aufstieg & Fall, Eingriffs-Bilanz */
  if (PX) trkRun(S, 'Der Pate: Veranstaltungen, Fehden & Chrom', () => PX.daily(S)); /* Mega 2.6 */
  if (MX) trkRun(S, 'Paten-Macht: Spur, Pläne, Rat, Kodex', () => MX.daily(S)); /* Update 3 Phase 2 */
  trkRun(S, 'Luxus-Waffen', () => fzWeekly(S));
  trkRun(S, 'Brücken & Kriegsziele', () => { bridgeDaily(S); goalSubDaily(S); });
  alive(S).forEach(g => { if (g.lts.length && !g.lts.some(l => S.ch[l.cid] && S.ch[l.cid].post === 'rh')) postsFix(S, g); }); /* v1.0: Rechte Hand am Tagesende nachbesetzen (Kopfgeld/Coup-Tote nach rolesDaily) */
  ledClose(S);
  alive(S).forEach(g => checkDeath(S, g));
  syncWorld(S);
  S._inTick = false; stampDay(S, ev0);
}
function v04Daily(S) { crimeDaily(S); diploDaily(S); schemesDaily(S); nemesisDaily(S); legendDaily(S); tellerDaily(S); alive(S).forEach(g => checkDeath(S, g)); syncWorld(S); decisionsDaily(S); memPrune(S); }

/* ---------- v0.9: Gang-Ruf (0–1000, 10 Stufen) & Mitglieder-Limit ---------- */
const GSTUFEN = [['Straßenbande', '#8c88a6'], ['Clique', '#7aa2ff'], ['Crew', '#22d3ee'], ['Bande', '#3cff8f'], ['Gang', '#b6f23d'], ['Familie', '#ffc23d'], ['Organisation', '#ff9a3d'], ['Kartell', '#ff5c3d'], ['Syndikat', '#ff3ea5'], ['Imperium', '#e879ff']];
const GCAP = [25, 35, 50, 65, 80, 88, 92, 96, 99, 102]; /* v2.3: obere Stufen gesenkt (vorher 100/120/145/170/200, jetzt 88–102; Spätspiel-Tempo) – Spätspiel-Tempo, weniger Riesengangs */
/* v2.3 Ruf-Verlust: Niederlagen kosten Gang-Respekt. g.rufMal (optional, Standard 0) ist ein Abzug im Ruf-Ziel, der langsam verheilt (Halbwertszeit ~46 Tage);
   ein Teil wirkt sofort auf g.ruf. Stufenwechsel meldet v09Daily („… steigen ab“), nicht jeder kleine Abzug. */
const RUFX = { MAX: 500, DECAY: 0.993, NOW: 0.3, LF: [0.3, 0.3, 0.3, 0.4, 0.6, 0.8, 1, 1.4, 2, 2.4], /* LF: wer oben steht, hat mehr zu verlieren – kleine Gangs geraten nicht in eine Abwärtsspirale */ mitglied: 1.2, kader: 18, boss: 45, block: 3, angriff: 2, krieg: 45, frieden: 25, ueberlaeufer: 1.5, abspaltung: 30, bossknast: 30, razzia: 10 };
function rufHit(S, g, pts, why) { if (!g || !g.alive || !(pts > 0)) return; pts = Math.min(pts, 120) * RUFX.LF[gLvl(g)]; g.rufMal = Math.min(RUFX.MAX, (g.rufMal || 0) + pts); g.ruf = Math.max(0, (g.ruf || 0) - pts * RUFX.NOW);
  const st = S.stats; st.rufLoss = (st.rufLoss || 0) + pts; const k = st.rufLossK || (st.rufLossK = {}); k[why] = Math.round(((k[why] || 0) + pts) * 10) / 10; }
function gLvl(g) { return Math.max(0, Math.min(9, Math.floor((g.ruf || 0) / 100))); }
function gCap(g) { return GCAP[gLvl(g)]; }
function rufParts(S, g) { const bl = owned(S, g.id).length; const vas = alive(S).filter(o => o.vassal === g.id).length;
  return { 'Gebiet': bl * 5, 'Ansehen': Math.round(g.respect * 2.2), 'Prestige': Math.round(Math.min(140, prestigeOf(S, g) / 6)), 'Schätze': tresOf(S, g.id).reduce((s, k) => s + (S.tres[k].pa ? 4 : 30), 0), 'Kills': Math.round(Math.min(120, (g.kills || 0) * 0.6)), 'Geschäfte': (g.biz || []).length * 6, 'Vasallen': vas * 30, 'Geschichte': Math.round(Math.min(60, (S.day - (g.born || 0)) / 5)), ...(g.rufMal >= 1 ? { 'Niederlagen': -Math.round(g.rufMal) } : {}) }; } /* v2.3: Ruf-Verlust (negativ) */
function rufTarget(S, g) { const p = rufParts(S, g); const raw = Object.keys(p).reduce((s, k) => s + p[k], 0); /* v0.9: abnehmender Ertrag ab Ruf 500 – Syndikat/Imperium nicht zu schnell */ return Math.min(1000, Math.round(raw <= 500 ? raw : 500 + (raw - 500) * 0.62)); }
// v0.9 Besitz-Sonderboni: Helikopter = schnelle Hilfe/Rettungsflug, Jet = Flucht vor Festnahme, Penthouse/Villa/Insel/Panzer = Sicherheit
function bonOf(c) { const b = { heli: 0, jet: 0, safe: 0 }; c.items.forEach(k => { const it = CATALOG[k]; if (!it) return; if (it.heli) b.heli = 1; if (it.jet) b.jet = 1; if (it.safe) b.safe = 1; }); return b; }
// Ultra-Luxus & Fluggerät: Anzahlung 20 %, Rest in 60 Tagesraten aus der Gangkasse – wer nicht zahlt, wird gepfändet
function ultraDaily(S) { const RT = richTop(S); alive(S).forEach(g => { const boss = S.ch[g.leader.cid];
  if (g.rate) { const r = g.rate, c = S.ch[r.cid], it = CATALOG[r.k];
    if (!c || c.st === 'tot' || !c.items.includes(r.k)) { g.rate = null; return; }
    const own = r.d ? Math.min(r.per, Math.max(0, Math.floor(c.money - 500))) : 0; /* v2.2: Händler-Raten zahlt zuerst der Käufer, den Rest die Gang (sie bürgt) */
    if (g.money >= r.per - own) { if (own > 0) cm(S, c, -own, 'Rate: ' + it.name); if (r.per - own > 0) { g.money -= r.per - own; led(S, g, 'Raten: ' + it.name, -(r.per - own)); } r.paid = (r.paid || 0) + r.per; r.left--; r.miss = 0; if (r.left <= 0) { g.rate = null; bio(S, c, 'Abbezahlt: ' + it.name + ' gehört jetzt wirklich ' + (c.sex === 'w' ? 'ihr' : 'ihm') + '.'); } }
    else if (++r.miss >= 6) { c.items.splice(c.items.indexOf(r.k), 1); g.rate = null; S.stats.pfand = (S.stats.pfand || 0) + 1; if (r.top) S.stats.pfandTop = (S.stats.pfandTop || 0) + 1; /* Balance-Runde 2: Pfändungen zählen */ c.rep = Math.max(0, c.rep - 25); g.respect = clamp(g.respect - 6, 0, 100); bio(S, c, 'Gepfändet: ' + it.name + '.');
      log(S, { text: 'Peinlich: Der Gerichtsvollzieher holt „' + c.nick + '“ (' + gname(g.id) + ') ' + it.name + ' ab – die Raten sind seit Tagen offen. Die halbe Stadt lacht.', type: 'luxus', color: '#ff6b86', gangs: [g.id], cid: c.id, prio: 2 }); }
    return; }
  if (dealerRate(S, g)) return; /* v2.2 */
  if (!boss || boss.st !== 'frei' || boss.kr || gLvl(g) < 5 || rnd(S) > (0.004 + g.leader.traits.gier / 30000) * (RT.includes(g.id) ? LUXRICH.ultraK : 1)) return;
  const fund = boss.money * 0.8 + Math.max(0, g.money - 40000) * 0.6;
  const opts = Object.keys(CATALOG).filter(k => { const it = CATALOG[k]; return (it.ultra || it.cat === 'flug') && it.price * 0.2 <= fund && it.price * 0.8 / 60 < Math.max(1, g.income - g.upkeep) * 1.6 && !boss.items.some(x => CATALOG[x].cat === it.cat && CATALOG[x].price >= it.price * 0.7); });
  if (!opts.length) return; opts.sort((x, y) => CATALOG[y].price - CATALOG[x].price); const k = rnd(S) < 0.6 ? opts[0] : pick(S, opts), it = CATALOG[k]; let dp = Math.round(it.price * 0.2); const fromBoss = Math.min(dp, Math.round(boss.money * 0.8)); cm(S, boss, -fromBoss, 'Anzahlung: ' + it.name); g.money -= dp - fromBoss; led(S, g, 'Anzahlung: ' + it.name, -(dp - fromBoss));
  const cur = boss.items.findIndex(x => CATALOG[x].cat === it.cat); if (cur >= 0) { cm(S, boss, CATALOG[boss.items[cur]].price * 0.3, 'Verkauf: ' + CATALOG[boss.items[cur]].name); boss.items.splice(cur, 1); }
  boss.items.push(k); iget(S, boss, k, 'Auf Raten gekauft (ein Fünftel angezahlt)'); repAdd(S, boss, it.rep, 'Statussymbol'); g.rate = { k, cid: boss.id, per: Math.round(it.price * 0.8 / 60), left: 60, miss: 0 }; bio(S, boss, 'Kauft ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $) – ein Fünftel an, der Rest in 60 Raten.'); ultraLog(S, boss, g, it, 0);
}); }
/* v2.2 Ratenkauf beim Autohändler: Boss oder Führungsriege, Autos ab 150.000 $, 20 % Anzahlung aus eigener Tasche, Rest in 30 Tagesraten (erst Käufer, dann Gang); höchstens 1 Ratenvertrag pro Gang (g.rate, gemeinsam mit Ultra-Raten); 6 offene Raten → Pfändung */
const RATE_MIN = 150000, RATE_N = 30, RATE_DP = 0.2;
function rateLock(S, c, k) { if (c && c.kr && (k == null || c.kr.k === k)) return true; const g = c && c.gang >= 0 ? S.gangs[c.gang] : null; return !!(g && g.rate && g.rate.cid === c.id && (k == null || g.rate.k === k)); } /* Wagen mit laufendem Ratenvertrag wird nicht verkauft/getauscht */
function dealerRate(S, g) {
  if (g.rate || g.money < 20000 || gLvl(g) < 2 || rnd(S) > 0.006 + g.leader.traits.gier / 25000) return false;
  const top = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && !c.kr && (c.role === 'boss' || c.role === 'kader') && c.money * 0.8 >= RATE_MIN * RATE_DP); /* v2.3: nur wer die Mindest-Anzahlung hat (vorher Münzwurf, ob der Gewählte zahlen kann) */ /* v2.2.1: wer schon einen Kleinkredit abzahlt, nimmt keinen zweiten Vertrag */ if (!top.length) return false;
  const c = top.find(x => x.role === 'boss') && rnd(S) < 0.55 ? top.find(x => x.role === 'boss') : pick(S, top);
  const best = autosOf(c).reduce((m, k) => Math.max(m, CATALOG[k].price), 0); const net = Math.max(1, (g.income || 0) - (g.upkeep || 0));
  const ok = k => { const it = CATALOG[k]; return it.cat === 'auto' && !it.ultra && it.price >= RATE_MIN && it.price * RATE_DP <= c.money * 0.8 && it.price * (1 - RATE_DP) / RATE_N <= net * 0.9 && best < it.price * 0.7; };
  const opts = luxKeys().filter(ok); if (!opts.length) return false;
  const f = favOf(S, c); const fo = opts.filter(k => carTags(k).includes(f)); const pool = fo.length && rnd(S) < FAV_P ? fo : opts;
  const k = pick(S, pool.slice().sort((a, b) => CATALOG[b].price - CATALOG[a].price).slice(0, 3)), it = CATALOG[k]; const dp = Math.round(it.price * RATE_DP);
  cm(S, c, -dp, 'Anzahlung: ' + it.name); const ch0 = autosOf(c).sort((a, b) => CATALOG[a].price - CATALOG[b].price)[0]; if (ch0) { carSell(S, c, ch0); c.items.splice(c.items.indexOf(ch0), 1); } /* der billigste Wagen geht an den Händler */
  c.items.push(k); iget(S, c, k, 'Auf Raten gekauft beim Autohändler (ein Fünftel angezahlt)'); repAdd(S, c, it.rep, 'Statussymbol'); g.respect = clamp(g.respect + it.rep * 0.05, 0, 100);
  g.rate = { k, cid: c.id, per: Math.round(it.price * (1 - RATE_DP) / RATE_N), left: RATE_N, miss: 0, d: 1, day: S.day, n: RATE_N };
  bio(S, c, 'Kauft ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $) beim Autohändler auf Raten – ein Fünftel an, der Rest in ' + RATE_N + ' Raten, die Gang bürgt.'); S.stats.dRate = (S.stats.dRate || 0) + 1;
  if (it.price >= 110000) g.heat = clamp(g.heat + 4, 0, 100);
  if (it.price >= 300000 || memOk(S, 'drate', 12)) { memSet(S, 'drate'); log(S, { text: vary(S, 'drate', ['„' + c.nick + '“ (' + gname(g.id) + ') fährt mit ' + it.name + ' vom Hof des Autohändlers – angezahlt mit ' + dp.toLocaleString('de-DE') + ' $, der Rest auf Raten.', '„' + c.nick + '“ (' + gname(g.id) + ') unterschreibt beim Autohändler für ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $). Die Gang bürgt für ' + RATE_N + ' Raten.']), type: 'luxus', color: it.col, gangs: [g.id], cid: c.id, title: 'Ratenkauf' }); }
  return true; }
/* v2.2.1 Kleiner Ratenkauf (Mittelklasse): jedes Gangmitglied in Freiheit (Gang ab Stufe 2), mit Erspartem (≥ Anzahlung + 4 Raten), Autos 30.000–149.999 $, 25 % Anzahlung, Rest in 20 Raten alle 3 Tage (60 Tage).
   Vertrag hängt an der Person (c.kr), höchstens 1 pro Person und 3 gleichzeitig pro Gang, unabhängig vom großen Vertrag (g.rate). Erst zahlt der Käufer; fehlt Geld, springt die Gang nur ein,
   wenn ihre Kasse danach noch ≥ 80.000 $ hat. 6 offene Raten → Pfändung wie beim großen Vertrag. Ticker still: nur seltene Pfändungen, sonst Lebenslauf/Garage/Fuhrpark. */
const KR_MIN = 30000, KR_MAX = 150000, KR_N = 20, KR_DP = 0.25, KR_EVERY = 3, KR_GANG = 3;
function krOf(S, g) { let n = 0; for (const k in S.ch) { const c = S.ch[k]; if (c.kr && c.gang === g.id && c.st !== 'tot') n++; } return n; }
function krPay(S, c) { const r = c.kr, it = CATALOG[r.k]; if (!it || c.st === 'tot' || !c.items.includes(r.k)) { delete c.kr; return; }
  const g = c.gang >= 0 ? S.gangs[c.gang] : null; const own = Math.min(r.per, Math.max(0, Math.floor(c.money - 200))); const rest = r.per - own;
  if (rest <= 0 || (g && g.alive !== false && g.money >= 80000 + rest)) { if (own > 0) cm(S, c, -own, 'Rate: ' + it.name); if (rest > 0) { g.money -= rest; led(S, g, 'Raten (Bürgschaft): ' + it.name, -rest); S.stats.kRateG = (S.stats.kRateG || 0) + rest; } r.left--; r.miss = 0;
    if (r.left <= 0) { delete c.kr; S.stats.kRatePaid = (S.stats.kRatePaid || 0) + 1; bio(S, c, 'Abbezahlt: ' + it.name + ' gehört jetzt wirklich ' + (c.sex === 'w' ? 'ihr' : 'ihm') + '.'); } }
  else if (++r.miss >= 6) { c.items.splice(c.items.indexOf(r.k), 1); delete c.kr; c.rep = Math.max(0, (c.rep || 0) - 10); if (g) g.respect = clamp(g.respect - 2, 0, 100); S.stats.kRatePf = (S.stats.kRatePf || 0) + 1; bio(S, c, 'Gepfändet: ' + it.name + ' – die Raten waren seit Wochen offen.');
    if (memOk(S, 'krpf', 25)) { memSet(S, 'krpf'); log(S, { text: 'Der Gerichtsvollzieher holt „' + c.nick + '“' + (g ? ' (' + gname(g.id) + ')' : '') + ' ' + it.name + ' ab – auf Raten gekauft, nie abbezahlt.', type: 'luxus', color: '#ff6b86', gangs: g ? [g.id] : [], cid: c.id }); } } }
function krBuy(S, g) {
  if (gLvl(g) < 2 || rnd(S) > 0.03 || krOf(S, g) >= KR_GANG) return false;
  const M = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && !c.kr && c.money >= KR_MIN * KR_DP + 2000); if (!M.length) return false;
  const c = pick(S, M); if (rateLock(S, c)) return false; const best = autosOf(c).reduce((m, k) => Math.max(m, CATALOG[k].price), 0);
  const ok = k => { const it = CATALOG[k]; if (it.cat !== 'auto' || it.ultra || it.price < KR_MIN || it.price >= KR_MAX || best >= it.price * 0.7) return false; const dp = it.price * KR_DP, per = it.price * (1 - KR_DP) / KR_N; return c.money >= dp + per * 4; };
  const opts = luxKeys().filter(ok); if (!opts.length) return false;
  const f = favOf(S, c); const fo = opts.filter(k => carTags(k).includes(f)); const pool = fo.length && rnd(S) < FAV_P ? fo : opts;
  const k = pick(S, pool.slice().sort((a, b) => CATALOG[b].price - CATALOG[a].price).slice(0, 4)), it = CATALOG[k]; const dp = Math.round(it.price * KR_DP);
  cm(S, c, -dp, 'Anzahlung: ' + it.name); const ch0 = autosOf(c).sort((a, b) => CATALOG[a].price - CATALOG[b].price)[0]; if (ch0) { carSell(S, c, ch0); c.items.splice(c.items.indexOf(ch0), 1); }
  c.items.push(k); iget(S, c, k, 'Auf Raten gekauft beim Autohändler (Kleinkredit, ein Viertel angezahlt)'); repAdd(S, c, Math.round((it.rep || 0) * 0.5), 'Neuer Wagen');
  c.kr = { k, per: Math.round(it.price * (1 - KR_DP) / KR_N), left: KR_N, n: KR_N, miss: 0, day: S.day };
  bio(S, c, 'Kauft ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $) beim Autohändler auf Raten – ein Viertel an, der Rest in ' + KR_N + ' Raten alle ' + KR_EVERY + ' Tage.'); S.stats.kRate = (S.stats.kRate || 0) + 1; return true; }
function krDaily(S) { if (S.day % KR_EVERY === 0) for (const k in S.ch) { const c = S.ch[k]; if (c.kr) krPay(S, c); } alive(S).forEach(g => krBuy(S, g)); }
function bonDaily(S) { ultraDaily(S); krDaily(S); const BG = byGang(S); alive(S).forEach(g => { const b = { heli: 0, jet: 0, safe: 0 }; (BG[g.id] || []).forEach(c => { if (c.gang !== g.id || c.st === 'tot') return; const o = bonOf(c); b.heli += o.heli; b.jet += o.jet; b.safe += o.safe; }); g.bon = b; }); }
function jetEscape(S, c) {
  if (c.st === 'tot' || c.gang < 0 || (c.jetCd || 0) > S.day) return false; const b = bonOf(c);
  const p = b.jet ? 0.6 : b.safe ? 0.12 : 0; if (!p || rnd(S) > p) return false;
  c.jetCd = S.day + (b.jet ? 75 : 40); c.wanted = (c.wanted || 0) + 1; const g = S.gangs[c.gang]; if (g) g.heat = clamp(g.heat + 6, 0, 100);
  if (b.jet) { const it = CATALOG[c.items.find(k => CATALOG[k] && CATALOG[k].jet)]; bio(S, c, 'Entkommt der Festnahme im eigenen ' + it.name + '.'); achC(S, c, 'jetflucht'); repAdd(S, c, 10, 'Jet-Flucht');
    log(S, { text: vary(S, 'jet', ['Die Polizei kommt zu spät: „' + c.nick + '“ (' + gname(c.gang) + ') hebt im ' + it.name + ' ab, bevor die Handschellen klicken.', 'Leere Wohnung, warme Kaffeetasse – „' + c.nick + '“ (' + gname(c.gang) + ') ist mit dem ' + it.name + ' längst über den Wolken.', 'Haftbefehl ins Leere: „' + c.nick + '“ (' + gname(c.gang) + ') sitzt im ' + it.name + ' Richtung Süden.']), type: 'polizei', color: '#22d3ee', gangs: [c.gang], cid: c.id, big: memOk(S, 'jetbig', 40), title: 'Abgehoben', head: '„' + c.nick + '“ flieht im Privatjet', story: 'Ein Startfenster, ein bestochener Lotse, ein Haftbefehl, der ins Leere läuft. Wer fliegen kann, muss nicht sitzen.' }); memSet(S, 'jetbig'); }
  else { bio(S, c, 'Taucht vor der Festnahme in der eigenen Festung ab.'); log(S, { text: '„' + c.nick + '“ (' + gname(c.gang) + ') verbarrikadiert sich im eigenen Anwesen – die Festnahme platzt.', type: 'polizei', color: '#3b82f6', gangs: [c.gang], cid: c.id }); }
  return true;
}
function bdOff(c) { return (c.id * 37) % 120; }
function bdayDaily(S) { chars(S).forEach(c => { if (c.st !== 'frei' || c.gang < 0 || (c.role !== 'boss' && c.role !== 'kader') || S.day <= c.born + 5 || ((S.day - c.born - bdOff(c)) % 120 + 120) % 120 !== 0) return; const g = S.gangs[c.gang]; if (!g || !g.alive || g.money < 30000 || rnd(S) > 0.6) return;
  const k = luxPick(S, c, Math.min(g.money * 0.25, 250000), 15000, 1.2); if (!k) { log(S, { text: vary(S, 'bdp', ['Party bei den ' + gname(g.id) + ': „' + c.nick + '“ wird ' + ageOf(S, c) + '. Die Torte ist in Gangfarben, die Gäste bewaffnet.', '„' + c.nick + '“ (' + gname(g.id) + ') feiert den ' + ageOf(S, c) + '. Geburtstag – mit Feuerwerk über dem Revier.']), type: 'ruhm', /* Bugfix 1: Party ohne Geschenk ist kein Luxus-Kauf (Luxus-Ticker erst ab 50.000 $) */ color: '#f9a8d4', gangs: [g.id], cid: c.id, prio: 1 }); return; }
  const it = CATALOG[k]; const cur = c.items.findIndex(x => CATALOG[x].cat === it.cat); if (cur >= 0) c.items.splice(cur, 1); g.money -= it.price; led(S, g, 'Luxus-Geschenke für die eigenen Leute', -it.price); c.items.push(k); iget(S, c, k, 'Geburtstagsgeschenk der ' + g.name); repAdd(S, c, it.rep + 3, 'Geburtstag'); bio(S, c, 'Geburtstagsgeschenk der Gang: ' + it.name + '.'); S.stats.bday = (S.stats.bday || 0) + 1;
  if (it.price >= LUX_TICK) log(S, { text: vary(S, 'bdg', ['Zum ' + ageOf(S, c) + '. Geburtstag schenken die ' + gname(g.id) + ' „' + c.nick + '“ ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $).', 'Happy Birthday, „' + c.nick + '“: Die ' + gname(g.id) + ' überraschen ' + (c.role === 'boss' ? (c.sex === 'w' ? 'ihre Anführerin' : 'ihren Anführer') : c.post === 'rh' ? 'ihre Rechte Hand' : (c.sex === 'w' ? 'ihre ' : 'ihren ') + roleTitle(S, c)) + ' mit ' + it.name + '.', 'Geburtstag im Revier der ' + gname(g.id) + ': „' + c.nick + '“ wird ' + ageOf(S, c) + ' und bekommt ' + it.name + ' – die ganze Crew singt.']), type: 'luxus', color: it.col, gangs: [g.id], cid: c.id, prio: 1 }); }); }
/* ---------- v0.9: Rollen & Karrieren (Rolle = was jemand macht, getrennt vom Respekt-Status) ---------- */
const RJOBS = ['vollstrecker', 'fahrer', 'dealer', 'buchhalter', 'spaeher', 'hacker', 'schmuggler', 'unterhaendler', 'leibwaechter', 'anwerber'];
const ROLES = {
  boss: { n: 'Anführer', i: 'crown', d: 'Führt die Gang – trifft alle großen Entscheidungen.' },
  rh: { n: 'Rechte Hand', i: 'hand', d: 'Vertraute(r) des Anführers. Übernimmt als Vize, wenn der Boss sitzt, und ist erste Wahl für die Nachfolge.' },
  bz: { n: 'Bezirkschef', i: 'map-pinned', d: 'Führt einen Bezirk: Einnahmen kaum höher, Verteidigung der Blocks leicht höher im eigenen Viertel.' },
  anw: { n: 'Anwärter', i: 'user-plus', d: 'Probezeit – noch ohne feste Aufgabe. Danach Fachrolle nach Talent und Taten.' },
  vollstrecker: { n: 'Vollstrecker', i: 'swords', b: 'Angriff & Verteidigung bei Kämpfen', share: 0.21, mx: 0.08 },
  fahrer: { n: 'Fahrer', i: 'car', b: 'Fluchten vor der Polizei, Konvois, Rennen des Paten', share: 0.1, mx: 0.05 },
  dealer: { n: 'Dealer', i: 'pill', b: 'Zusätzliche Geschäftseinnahmen', share: 0.15, mx: 0.05 },
  buchhalter: { n: 'Buchhalter', i: 'calculator', b: 'Geldwäsche: weniger Hitze, geringere Unterhaltskosten', share: 0.06, mx: 0.05 },
  spaeher: { n: 'Späher', i: 'binoculars', b: 'Enttarnt Spitzel, warnt vor Hinterhalten (Verteidigung)', share: 0.08, mx: 0.06 },
  hacker: { n: 'Hacker', i: 'cpu', b: 'Wanzen, Erpressung, geknackte Konten (Einnahmen)', share: 0.06, mx: 0.03 },
  schmuggler: { n: 'Schmuggler', i: 'package', b: 'Warenrouten: Waffennachschub und Schmuggelerlöse (Warenrouten-Ausbau in v1.0)', share: 0.1, mx: 0.03 },
  unterhaendler: { n: 'Unterhändler', i: 'handshake', b: 'Friedensverhandlungen und Bündnis-Aufstiege gelingen eher', share: 0.05, mx: 0.05 },
  leibwaechter: { n: 'Leibwächter', i: 'shield', b: 'Schützt den Anführer vor Anschlägen', share: 0.09, mx: 0.35 },
  anwerber: { n: 'Anwerber', i: 'megaphone', b: 'Mehr Rekruten, bessere Chancen bei Promi-Verträgen', share: 0.1, mx: 0.07 },
  netrunner: { n: 'Netrunner', i: 'cpu', b: 'Hacks: Kameras blind, Konten anzapfen, Ampeln kapern, Datenraub (braucht ein Cyberdeck)', share: 0, mx: 0.03 } /* Mega 2.6: nicht in RJOBS – wird nur über ein Cyberdeck vergeben */
};
const LEGACY_JOB = { Dealer: 'dealer', Fahrer: 'fahrer', 'Schläger': 'vollstrecker', 'Späher': 'spaeher', Schmuggler: 'schmuggler', Hacker: 'hacker', Geldeintreiber: 'vollstrecker', 'Türsteher': 'leibwaechter', 'Waffenhändler': 'schmuggler', Sprayer: 'anwerber' };
/* Gangtitel: b = Basis je Fachrolle, p = Rang-Muster (% = Basistitel) für Rang 2/3, f = weibliche Formen, en = keine automatische -in-Endung */
const RTITLE = {
  'Block 404': { boss: 'Root', rh: 'Admin', bz: 'Sektor-Admin', anw: 'Noob', en: 1, p: ['Level-2-%', 'Elite-%'],
    b: { vollstrecker: 'Breaker', fahrer: 'Courier', dealer: 'Pusher', buchhalter: 'Krypto-Kassierer', spaeher: 'Scanner', hacker: 'Coder', schmuggler: 'Packet-Runner', unterhaendler: 'Negotiator', leibwaechter: 'Firewall', anwerber: 'Recruiter' },
    f: { 'Krypto-Kassierer': 'Krypto-Kassiererin' } },
  'Kings': { boss: 'King', rh: 'Prince', bz: 'Duke', anw: 'Page', en: 1, p: ['Royal %', 'Crown %'],
    b: { vollstrecker: 'Knight', fahrer: 'Chauffeur', dealer: 'Merchant', buchhalter: 'Treasurer', spaeher: 'Lookout', hacker: 'Codebreaker', schmuggler: 'Smuggler', unterhaendler: 'Herald', leibwaechter: 'Guard', anwerber: 'Crier' },
    f: { King: 'Queen', Prince: 'Princess', Duke: 'Duchess', Knight: 'Dame', Chauffeur: 'Chauffeuse' } },
  'Bluthände': { boss: 'Blutfürst', rh: 'Rechte Klaue', bz: 'Revierschlächter', anw: 'Frischblut', p: ['Blutiger %', 'Großer %'], pf: ['Blutige %', 'Große %'], pn: ['Blutiges %', 'Großes %'], ng: { Fleischschild: 'n' },
    b: { vollstrecker: 'Schlächter', fahrer: 'Fluchtfahrer', dealer: 'Stoffmann', buchhalter: 'Blutgeldzähler', spaeher: 'Spürhund', hacker: 'Wanzenleger', schmuggler: 'Blutkurier', unterhaendler: 'Blutsprecher', leibwaechter: 'Fleischschild', anwerber: 'Seelenwerber' },
    f: { Stoffmann: 'Stofffrau', 'Spürhund': 'Spürhündin', Fleischschild: 'Fleischschild', Frischblut: 'Frischblut', 'Rechte Klaue': 'Rechte Klaue' } },
  'VIP Syndicate': { boss: 'Chairman', rh: 'Vice Chair', bz: 'Club-Direktor', anw: 'Guest', en: 1, p: ['Gold-%', 'Platin-%'],
    b: { vollstrecker: 'Bouncer', fahrer: 'Valet', dealer: 'Host', buchhalter: 'Controller', spaeher: 'Watcher', hacker: 'Techie', schmuggler: 'Importeur', unterhaendler: 'Diplomat', leibwaechter: 'Security', anwerber: 'Promoter' },
    f: { Chairman: 'Chairwoman', 'Club-Direktor': 'Club-Direktorin', Host: 'Hostess', Importeur: 'Importeurin', Diplomat: 'Diplomatin' } },
  'Docker': { boss: 'Hafenmeister', rh: 'Erster Offizier', bz: 'Kaivorsteher', anw: 'Schiffsjunge', p: ['Erfahrener %', 'Chef-%'], pf: ['Erfahrene %', 'Chef-%'], ng: { Kaiwache: 'f' },
    b: { vollstrecker: 'Schauermann', fahrer: 'Kranfahrer', dealer: 'Ladungshändler', buchhalter: 'Frachtschreiber', spaeher: 'Ausguck', hacker: 'Funker', schmuggler: 'Schmuggler', unterhaendler: 'Tarifmann', leibwaechter: 'Kaiwache', anwerber: 'Heuerbaas' },
    f: { 'Erster Offizier': 'Erste Offizierin', Schiffsjunge: 'Schiffsmädchen', Schauermann: 'Schauerfrau', Ausguck: 'Ausguck', Tarifmann: 'Tariffrau', Kaiwache: 'Kaiwache', Heuerbaas: 'Heuerbaasin' } },
  'Drachen': { boss: 'Shan Chu', rh: 'Fu Shan Chu', bz: 'Hung Kwan', anw: 'Blauer Laternenträger', p: ['Goldener %', 'Roter %'], pf: ['Goldene %', 'Rote %'], pn: ['Goldenes %', 'Rotes %'], ng: { Tigerfaust: 'f', Drachenauge: 'n', Strohsandale: 'f' },
    b: { vollstrecker: 'Tigerfaust', fahrer: 'Wolkenfahrer', dealer: 'Jadehändler', buchhalter: 'Papierfächer', spaeher: 'Drachenauge', hacker: 'Seidenspinner', schmuggler: 'Dschunkenführer', unterhaendler: 'Strohsandale', leibwaechter: 'Tempelwächter', anwerber: 'Laternenträger' },
    f: { 'Blauer Laternenträger': 'Blaue Laternenträgerin', Tigerfaust: 'Tigerfaust', 'Papierfächer': 'Papierfächer', Drachenauge: 'Drachenauge', Strohsandale: 'Strohsandale' } },
  'Schatten Bande': { boss: 'Schattenfürst', rh: 'Zwielicht', bz: 'Nachtvogt', anw: 'Grauling', p: ['Grauer %', 'Dunkler %'], pf: ['Graue %', 'Dunkle %'], ng: { Klinge: 'f' },
    b: { vollstrecker: 'Klinge', fahrer: 'Nachtfahrer', dealer: 'Flüsterhändler', buchhalter: 'Nebelzähler', spaeher: 'Lauscher', hacker: 'Schattennetzer', schmuggler: 'Pfadgänger', unterhaendler: 'Mittler', leibwaechter: 'Schatten', anwerber: 'Seelenfänger' },
    f: { Zwielicht: 'Zwielicht', Nachtvogt: 'Nachtvögtin', Grauling: 'Grauling', Klinge: 'Klinge', Schatten: 'Schatten' } },
  'Capital Crime': { boss: 'CEO', rh: 'CFO', bz: 'Regional Manager', anw: 'Trainee', en: 1, p: ['Senior %', 'Chief %'],
    b: { vollstrecker: 'Liquidator', fahrer: 'Chauffeur', dealer: 'Sales Manager', buchhalter: 'Controller', spaeher: 'Analyst', hacker: 'IT-Security', schmuggler: 'Logistiker', unterhaendler: 'Lobbyist', leibwaechter: 'Personenschützer', anwerber: 'Headhunter' },
    f: { Liquidator: 'Liquidatorin', Logistiker: 'Logistikerin', Lobbyist: 'Lobbyistin', 'Personenschützer': 'Personenschützerin', Analyst: 'Analystin', Chauffeur: 'Chauffeuse' } },
  'Gleiswölfe': { boss: 'Leitwolf', rh: 'Beta-Wolf', bz: 'Rudelführer', anw: 'Welpe', p: ['Alter %', 'Alpha-%'], pf: ['Alte %', 'Alpha-%'],
    b: { vollstrecker: 'Reißer', fahrer: 'Lokführer', dealer: 'Bahnsteighändler', buchhalter: 'Fahrkartenzähler', spaeher: 'Spurenleser', hacker: 'Stellwerker', schmuggler: 'Güterzugspringer', unterhaendler: 'Weichensteller', leibwaechter: 'Rudelwächter', anwerber: 'Fährtenleger' },
    f: { Leitwolf: 'Leitwölfin', 'Beta-Wolf': 'Beta-Wölfin', Welpe: 'Welpe' } },
  'Saints': { boss: 'Heiliger Vater', rh: 'Kardinal', bz: 'Diakon', anw: 'Novize', p: ['Ehrwürdiger %', 'Erz-%'], pf: ['Ehrwürdige %', 'Erz-%'],
    b: { vollstrecker: 'Kreuzritter', fahrer: 'Pilgerfahrer', dealer: 'Ablasshändler', buchhalter: 'Kollektenmeister', spaeher: 'Seher', hacker: 'Schriftgelehrter', schmuggler: 'Reliquienträger', unterhaendler: 'Friedensbote', leibwaechter: 'Tempelritter', anwerber: 'Prediger' },
    f: { 'Heiliger Vater': 'Heilige Mutter', Kardinal: 'Kardinälin', Novize: 'Novizin', 'Schriftgelehrter': 'Schriftgelehrte', Friedensbote: 'Friedensbotin' } },
  'Zaren': { boss: 'Pachan', rh: 'Sowetnik', bz: 'Brigadier', anw: 'Schestjorka', p: ['Starschi %', 'Glawny %'], pf: ['Starschaja %', 'Glawnaja %'],
    b: { vollstrecker: 'Bojewik', fahrer: 'Woditel', dealer: 'Baryga', buchhalter: 'Obschtschak-Wart', spaeher: 'Nabljudatel', hacker: 'Chaker', schmuggler: 'Kontrabandist', unterhaendler: 'Diplomat', leibwaechter: 'Ochrannik', anwerber: 'Werbowschtschik' },
    f: { Pachan: 'Pachan', Sowetnik: 'Sowetniza', Schestjorka: 'Schestjorka', Bojewik: 'Bojewiza', Woditel: 'Woditelniza', Baryga: 'Baryga', 'Obschtschak-Wart': 'Obschtschak-Wartin', Nabljudatel: 'Nabljudatelniza', Chaker: 'Chakerscha', Ochrannik: 'Ochranniza', Werbowschtschik: 'Werbowschtschiza' } },
  'Oni': { boss: 'Oyabun', rh: 'Wakagashira', bz: 'Shateigashira', anw: 'Chinpira', en: 1, p: ['Kyodai-%', 'Kashira-%'],
    b: { vollstrecker: 'Teppodama', fahrer: 'Untenshu', dealer: 'Tekiya', buchhalter: 'Kaikei', spaeher: 'Mihari', hacker: 'Hakka', schmuggler: 'Hakobiya', unterhaendler: 'Chukainin', leibwaechter: 'Yojimbo', anwerber: 'Sukauto' }, f: {} },
  'Cuervos': { boss: 'El Jefe', rh: 'El Segundo', bz: 'Jefe de Plaza', anw: 'Halcón', en: 1, p: ['% Veterano', 'Gran %'], pf: ['% Veterana', 'Gran %'],
    b: { vollstrecker: 'Sicario', fahrer: 'Chofer', dealer: 'Puntero', buchhalter: 'Contador', spaeher: 'Ojo', hacker: 'Técnico', schmuggler: 'Lanchero', unterhaendler: 'Mediador', leibwaechter: 'Escolta', anwerber: 'Reclutador' },
    f: { 'El Jefe': 'La Jefa', 'El Segundo': 'La Segunda', 'Jefe de Plaza': 'Jefa de Plaza', 'Halcón': 'Halcona', Sicario: 'Sicaria', Chofer: 'Chofera', Puntero: 'Puntera', Contador: 'Contadora', 'Técnico': 'Técnica', Lanchero: 'Lanchera', Mediador: 'Mediadora', Reclutador: 'Reclutadora' } },
  'Holzfäller': { boss: 'Waldkönig', rh: 'Oberförster', bz: 'Revierjäger', anw: 'Holzknecht', p: ['Alter %', 'Meister-%'], pf: ['Alte %', 'Meister-%'], ng: { Axt: 'f' },
    b: { vollstrecker: 'Axt', fahrer: 'Langholzfahrer', dealer: 'Schnapshändler', buchhalter: 'Holzschreiber', spaeher: 'Fährtenleser', hacker: 'Funkwart', schmuggler: 'Flößer', unterhaendler: 'Dorfsprecher', leibwaechter: 'Keilerwache', anwerber: 'Hornbläser' },
    f: { 'Waldkönig': 'Waldkönigin', 'Oberförster': 'Oberförsterin', 'Revierjäger': 'Revierjägerin', Holzknecht: 'Holzmagd', Axt: 'Axt', Keilerwache: 'Keilerwache', 'Fährtenleser': 'Fährtenleserin' } },
  'Kojoten': { boss: 'Big Boss', rh: 'Rechte Hand', bz: 'Trail Boss', anw: 'Greenhorn', en: 1, p: ['Alter %', 'Wüsten-%'],
    b: { vollstrecker: 'Revolverheld', fahrer: 'Wüstenpilot', dealer: 'Händler', buchhalter: 'Kassenwart', spaeher: 'Fährtensucher', hacker: 'Funker', schmuggler: 'Grenzgänger', unterhaendler: 'Unterhändler', leibwaechter: 'Leibwache', anwerber: 'Anwerber' },
    f: { Revolverheld: 'Revolverheldin', 'Wüstenpilot': 'Wüstenpilotin', 'Händler': 'Händlerin', Kassenwart: 'Kassenwartin', 'Fährtensucher': 'Fährtensucherin', Funker: 'Funkerin', 'Grenzgänger': 'Grenzgängerin', 'Unterhändler': 'Unterhändlerin', Leibwache: 'Leibwache', Anwerber: 'Anwerberin', 'Rechte Hand': 'Rechte Hand', Greenhorn: 'Greenhorn' } }
};
const RT_GEN = { boss: 'Anführer', rh: 'Rechte Hand', bz: 'Bezirkschef', anw: 'Anwärter', p: ['Erfahrener %', 'Chef-%'], pf: ['Erfahrene %', 'Chef-%'], b: {}, f: { 'Rechte Hand': 'Rechte Hand' } };
RJOBS.forEach(k => { RT_GEN.b[k] = ROLES[k].n; });
const RANK_RP = [0, 6, 12]; const RANK_REP = [0, 35, 60];
function rtOf(g) { return g ? (RTITLE[g.key] || RTITLE[g.pkey] || RTITLE[g.name] || RT_GEN) : RT_GEN; }
function femT(T, t) { if (T.f && T.f[t] != null) return T.f[t]; if (RT_GEN.f[t] != null) return RT_GEN.f[t]; if (T.en) return t; return /(er|ist|ant|or|eur|at|ent|ling)$/.test(t) ? t + 'in' : t; }
function roleKey(c) { if (c.role === 'boss') return 'boss'; if (c.role === 'kader') return c.post === 'rh' ? 'rh' : 'bz'; if (c.rl === 'anw' || !c.rl) return 'anw'; return c.rl; }
function roleTitle(S, c, gen) { if (!gen && c.st === 'tot' && c.dRole && c.dRole.t) return c.dRole.t; /* v2.0: Tote behalten ihren Titel */ const g = c.gang >= 0 ? S.gangs[c.gang] : null; const T = gen ? RT_GEN : rtOf(g); const k = roleKey(c); const w = c.sex === 'w';
  if (k === 'boss' || k === 'rh' || k === 'bz' || k === 'anw') { const t = T[k] || RT_GEN[k]; return w ? femT(T, t) : t; }
  if (c.gang < 0) return ROLES[k].n + (w ? 'in' : '');
  const base = (T.b && T.b[k]) || ROLES[k].n; const bt = w ? femT(T, base) : base; const r = c.rr || 0; if (!r) return bt;
  const ng = (T.ng && T.ng[bt]) || (w && bt !== base ? 'f' : 'm'); /* Adjektiv richtet sich nach dem grammatischen Geschlecht des Titels */ const P = (ng === 'f' ? T.pf : ng === 'n' ? T.pn : null) || T.p || RT_GEN.p; return P[r - 1].replace('%', bt); }
function ltT(S, x) { const c = x && (x.first ? x : S.ch[x.cid != null ? x.cid : x]); return c ? roleTitle(S, c) : 'Bezirkschef'; }
function roleInfo(S, c) { if (c.st === 'tot' && c.dRole) c = Object.assign({}, c, { role: c.dRole.role, post: c.dRole.post, rl: c.dRole.rl, rr: c.dRole.rr }); const k = roleKey(c); const R0 = ROLES[k]; const g = c.gang >= 0 ? S.gangs[c.gang] : null; const job = c.role === 'mitglied' && c.rl && c.rl !== 'anw' && ROLES[c.rl] ? c.rl : null; const orig = !job && c.rl && ROLES[c.rl] && RJOBS.includes(c.rl) ? ROLES[c.rl].n + (c.sex === 'w' ? 'in' : '') : null; const r = c.rr || 0;
  const lad = job ? [0, 1, 2].map(i => roleTitle(S, Object.assign({}, c, { role: 'mitglied', rl: job, rr: i, dRole: null }))) : [];
  return { k, orig, t: roleTitle(S, c), gen: roleGen(c), icon: R0.i, d: R0.d || ('Fachrolle – ' + R0.b), job, jobN: job ? ROLES[job].n + (c.sex === 'w' ? 'in' : '') : null, jobB: job ? ROLES[job].b : null, jobI: job ? ROLES[job].i : null, gb: job && g && g.rb ? g.rb[job] || 0 : 0, mx: job ? ROLES[job].mx : 0, rr: r, rp: Math.floor(c.rp || 0), nextRp: r < 2 ? RANK_RP[r + 1] : null, nextRep: r < 2 ? RANK_REP[r + 1] : null, rep: Math.round(c.rep), lad, anw: c.rl === 'anw' ? c.anw : null, post: c.post || null, bz: c.bz || null, car: (c.car || []).slice() }; }
function roleGen(c) { const k = roleKey(c); const w = c.sex === 'w'; const n = ROLES[k].n; return k === 'rh' ? n : n + (w ? 'in' : ''); }
function zumT(S, c) { return (c.sex === 'w' ? 'zur ' : 'zum ') + roleTitle(S, c); }
function rbo(g, k) { return (g && g.rb && g.rb[k]) || 0; }
function rFit(c, k) { const t = c.tr;
  switch (k) { case 'vollstrecker': return t.grausam * 0.8 + c.kills * 6 + t.ehrgeiz * 0.2; case 'fahrer': return t.ehrgeiz * 0.5 + t.paranoia * 0.2 + (c.items || []).filter(x => CATALOG[x] && CATALOG[x].cat === 'auto').length * 25;
    case 'dealer': return t.gier * 0.8 + t.charisma * 0.2; case 'buchhalter': return (100 - t.grausam) * 0.4 + t.paranoia * 0.3 + t.gier * 0.3; case 'spaeher': return t.paranoia * 0.8 + (100 - t.gier) * 0.2;
    case 'hacker': return (100 - t.grausam) * 0.5 + t.paranoia * 0.3 + t.ehrgeiz * 0.2; case 'schmuggler': return t.gier * 0.5 + t.ehrgeiz * 0.3 + t.paranoia * 0.2 + 8; case 'unterhaendler': return t.charisma * 0.8 + (100 - t.grausam) * 0.2;
    case 'leibwaechter': return t.loyal * 0.6 + t.grausam * 0.4; case 'anwerber': return t.charisma * 0.6 + t.ehrgeiz * 0.4; }
  return 0; }
function rCounts(S, gid) { const n = {}; RJOBS.forEach(k => n[k] = 0); let tot = 0; gangList(S, gid).forEach(c => { /* v2.3: Gangliste statt aller Figuren */ if (c.gang === gid && c.st !== 'tot' && n[c.rl] != null) { n[c.rl]++; tot++; } }); return { n, tot }; }
function rPick(S, c, cnt, prefer) { let best = null, bs = -1e9; RJOBS.forEach(k => { const over = cnt ? (cnt.n[k] + 1) / Math.max(1, cnt.tot + 1) - ROLES[k].share : 0; const s = rFit(c, k) + (prefer === k ? 25 : 0) - Math.max(0, over) * 420 + rnd(S) * 22; if (s > bs) { bs = s; best = k; } }); return best; }
function rSet(S, c, k, rr) { c.rl = k; c.rr = rr || 0; c.job = ROLES[k].n; }
function rCar(S, c, t) { c.car = c.car || []; c.car.push([S.day, t]); if (c.car.length > 14) c.car.shift(); }
function rpAdd(c, v) { if (c && c.rl && c.rl !== 'anw') c.rp = (c.rp || 0) + v; }
function roleInit(S, c, legacy) { if (c.rl) return; if (c.gang < 0) { rSet(S, c, LEGACY_JOB[c.job] || 'vollstrecker', 0); return; }
  if (!legacy && S.day > 0 && c.role === 'mitglied') { c.rl = 'anw'; c.rr = 0; c.rp = 0; c.anw = S.day + ri(S, 14, 28); c.job = 'Anwärter'; return; }
  const k = rPick(S, c, rCounts(S, c.gang), LEGACY_JOB[c.job]); const rr = (c.rep >= RANK_REP[2] && rnd(S) < 0.5) ? 2 : c.rep >= RANK_REP[1] ? 1 : 0; rSet(S, c, k, rr); c.rp = RANK_RP[rr] + ri(S, 0, 4); }
function rolesMigrate(S) { chars(S).forEach(c => { if (c.role === 'lt') c.role = 'kader'; if (c.role === 'soldat') c.role = 'mitglied'; });
  chars(S).filter(c => c.st !== 'tot').forEach(c => roleInit(S, c, true)); chars(S).forEach(c => { if (c.st === 'tot' && !c.rl) { c.rl = LEGACY_JOB[c.job] || 'vollstrecker'; c.rr = 0; } });
  alive(S).forEach(g => postsFix(S, g)); S._roleV = 1; }
function kaderCap(S, g) { const qs = new Set(); owned(S, g.id).forEach(c => qs.add(quarterOf(c.x, c.y))); return 1 + Math.max(1, Math.min(3, 1 + Math.floor(gLvl(g) / 4), qs.size)); }
function gQuarters(S, g) { const m = {}; owned(S, g.id).forEach(c => { const q = quarterOf(c.x, c.y); m[q] = (m[q] || 0) + 1; }); return Object.keys(m).sort((a, b) => m[b] - m[a]); }
function rhScore(S, g, c) { const boss = S.ch[g.leader.cid]; return c.tr.loyal * 0.7 + c.tr.charisma * 0.15 + c.rep / 20 + (boss && boss.friends.includes(c.id) ? 25 : 0) - (c.tr.ehrgeiz > 80 ? 10 : 0); }
function postsFix(S, g, quiet) { const L = g.lts.map(l => S.ch[l.cid]).filter(c => c && c.st !== 'tot');
  let rh = L.find(c => c.post === 'rh'); if (L.filter(c => c.post === 'rh').length > 1) L.filter(c => c.post === 'rh').slice(1).forEach(c => { c.post = 'bz'; });
  if (!rh && L.length) { rh = L.slice().sort((a, b) => rhScore(S, g, b) - rhScore(S, g, a))[0]; const was = rh.post; rh.post = 'rh'; rh.bz = null; if (!quiet) { S.stats.postUp = (S.stats.postUp || 0) + 1; rCar(S, rh, 'Wird ' + roleTitle(S, rh) + ' (Rechte Hand) der ' + g.name + '.'); bio(S, rh, 'Wird ' + roleTitle(S, rh) + ' – die Rechte Hand ' + (S.ch[g.leader.cid] && S.ch[g.leader.cid].sex === 'w' ? 'der Anführerin' : 'des Anführers') + '.');
      if (memOk(S, 'rh' + g.id, 6)) { memSet(S, 'rh' + g.id); log(S, { text: vary(S, 'rhx', ['„' + rh.nick + '“ wird ' + roleTitle(S, rh) + ' der ' + gname(g.id) + ' – die neue Rechte Hand.', gname(g.id) + ': „' + rh.nick + '“ ' + (was === 'bz' ? 'steigt vom Bezirk an den Tisch des Anführers auf' : 'rückt an die Seite des Anführers') + ' – ' + roleTitle(S, rh) + '.']), type: 'ruhm', color: g.color, gangs: [g.id], cid: rh.id }); } } }
  const qs = gQuarters(S, g); const used = new Set(); L.forEach(c => { if (c.post !== 'rh') { c.post = 'bz'; if (c.bz && qs.includes(c.bz) && !used.has(c.bz)) used.add(c.bz); else c.bz = null; } });
  L.forEach(c => { if (c.post === 'bz' && !c.bz) { const q = qs.find(x => !used.has(x)) || qs[0] || null; c.bz = q; if (q) used.add(q); } });
  g._bzQ = {}; L.forEach(c => { if (c.post === 'bz' && c.bz && c.st === 'frei') g._bzQ[c.bz] = c.id; }); }
function demoteKader(S, g, c, why, quiet) { const i = g.lts.findIndex(l => l.cid === c.id); if (i < 0) return; g.lts.splice(i, 1); const t0 = roleTitle(S, c); c.role = 'mitglied'; c.post = null; c.bz = null; if (c.rr > 0 && why !== 'Zu viele Posten') c.rr--;
  S.stats.postDown = (S.stats.postDown || 0) + 1; rCar(S, c, 'Verliert den Posten als ' + t0 + ' (' + why + ').'); bio(S, c, 'Verliert den Posten als ' + t0 + ' – ' + why + '.');
  if (!quiet && memOk(S, 'dk' + g.id, 8)) { memSet(S, 'dk' + g.id); log(S, { text: vary(S, 'dkx', [gname(g.id) + ': „' + c.nick + '“ ist nicht mehr ' + t0 + ' (' + why + ').', 'Abgesägt: „' + c.nick + '“ (' + gname(g.id) + ') verliert ' + (c.sex === 'w' ? 'ihren' : 'seinen') + ' Posten – ' + why + '.']), type: 'intrige', color: g.color, gangs: [g.id], cid: c.id }); } }
function bodyguard(S, g, killer) { if (!g || !g.alive) return false; const p = rbo(g, 'leibwaechter'); if (p <= 0 || rnd(S) > p) return false;
  const bs = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.rl === 'leibwaechter' && c.role === 'mitglied'); if (!bs.length) return false; const b = bs.sort((x, y) => (y.rr || 0) - (x.rr || 0) || y.tr.loyal - x.tr.loyal)[0]; const boss = S.ch[g.leader.cid];
  S.stats.guardSave = (S.stats.guardSave || 0) + 1; rpAdd(b, 6); repAdd(S, b, 25, 'Leibwächter'); const dead = rnd(S) < 0.3;
  if (dead) { killChar(S, b, killer, 'wirft sich vor ' + (boss ? '„' + boss.nick + '“' : 'den Boss') + ' in die Schusslinie'); g.members = Math.max(1 + g.lts.length, g.members - 1); } else { injure(S, b, ri(S, 6, 14), 'Kugel für den Boss abgefangen'); }
  if (boss) bio(S, boss, 'Überlebt einen Anschlag – ' + roleTitle(S, b) + ' „' + b.nick + '“ ' + (dead ? 'stirbt an ' + (boss.sex === 'w' ? 'ihrer' : 'seiner') + ' Stelle' : 'fängt die Kugel ab') + '.');
  log(S, { text: vary(S, 'grd', ['Anschlag auf ' + g.leader.name + ' (' + gname(g.id) + ') vereitelt: ' + roleTitle(S, b) + ' „' + b.nick + '“ ' + (dead ? 'stirbt im Kugelhagel.' : 'fängt die Kugel ab.'), roleTitle(S, b) + ' „' + b.nick + '“ wirft sich vor ' + (boss ? '„' + boss.nick + '“' : 'den Boss') + ' – ' + (dead ? 'und bezahlt mit dem Leben.' : 'schwer verletzt, aber der Boss lebt.')]), type: 'gewalt', color: g.color, gangs: [g.id].concat(killer && killer.gang >= 0 ? [killer.gang] : []), cid: b.id, prio: 1 });
  return true; }
function rolesDaily(S) {
  const BG = byGang(S); alive(S).forEach(g => {
    // Bonus je Fachrolle: gewichteter Anteil (Rang zählt) im Verhältnis zur Sollverteilung
    const mem = (BG[g.id] || []).filter(c => c.gang === g.id && c.st === 'frei'); const w = {}; RJOBS.forEach(k => w[k] = 0); mem.forEach(c => { if (w[c.rl] != null && c.role === 'mitglied') w[c.rl] += 1 + 0.5 * (c.rr || 0); });
    const n = Math.max(6, mem.length); g.rb = {}; RJOBS.forEach(k => { g.rb[k] = +(ROLES[k].mx * Math.min(1.4, w[k] / (n * ROLES[k].share * 1.25))).toFixed(4); });
    // Führungsposten: Rechte Hand + Bezirkschefs (1–3 je Stufe/Bezirke)
    const cap = kaderCap(S, g);
    if (g.lts.length > cap && (S.day % 7 === g.id % 7 || g.lts.length > cap + 1)) { /* v2.0: deutlich zu viele Posten (Audienz-Beförderung, Seitenwechsel) sofort abbauen */ const L = g.lts.map(l => S.ch[l.cid]).filter(c => c && c.post !== 'rh').sort((a, b) => a.rep - b.rep); if (L[0]) demoteKader(S, g, L[0], 'Zu viele Posten', true); }
    g.lts.slice().forEach(l => { const c = S.ch[l.cid]; if (!c) return; if (c.st === 'knast' && c.until - S.day > 60) demoteKader(S, g, c, 'lange Haftstrafe');
      else if (c.post === 'rh' && c.tr.loyal < 25 && g.lts.length > 1 && rnd(S) < 0.01) { c.post = 'bz'; c.bz = null; S.stats.postDown = (S.stats.postDown || 0) + 1; rCar(S, c, 'Verliert das Vertrauen des Anführers – nur noch ' + roleTitle(S, c) + '.'); bio(S, c, 'Verliert das Vertrauen des Anführers und muss als Rechte Hand abtreten.'); } });
    postsFix(S, g);
  });
  // Anwärter, Ränge, Rollenwechsel (je Tag ein Fünftel der Charaktere)
  chars(S).forEach(c => { if (c.st === 'tot' || c.gang < 0 || (c.id + S.day) % 5) return; const g = S.gangs[c.gang]; if (!g || !g.alive) return;
    if (!c.rl) roleInit(S, c, true);
    if (c.rl === 'anw') { if (S.day < (c.anw || 0) || c.st !== 'frei') return;
      if (c.tr.loyal < 22 && rnd(S) < 0.5) { c.anw = S.day + 14; S.stats.anwExt = (S.stats.anwExt || 0) + 1; bio(S, c, 'Probezeit verlängert – der Anführer traut ' + (c.sex === 'w' ? 'ihr' : 'ihm') + ' noch nicht.'); return; }
      const k = rPick(S, c, rCounts(S, g.id)); rSet(S, c, k, 0); c.rp = 0; S.stats.anwOk = (S.stats.anwOk || 0) + 1; rCar(S, c, 'Probezeit bestanden – wird ' + roleTitle(S, c) + ' (' + ROLES[k].n + ').'); bio(S, c, 'Probezeit bestanden: wird ' + roleTitle(S, c) + '.'); return; }
    if (c.role !== 'mitglied') return; /* Ränge gelten nur in den Fachrollen; Führung hat Posten */
    c.rp = (c.rp || 0) + 0.2; const r = c.rr || 0;
    if (r < 2 && c.rp >= RANK_RP[r + 1] && c.rep >= RANK_REP[r + 1] && c.st === 'frei') { c.rr = r + 1; S.stats.rankUp = (S.stats.rankUp || 0) + 1; repAdd(S, c, 10, 'Beförderung'); const t = roleTitle(S, c); rCar(S, c, 'Befördert zum Rang ' + (r + 2) + ': ' + t + '.'); bio(S, c, 'Befördert: ' + t + '.');
      if (r + 1 === 2 && c.role === 'mitglied' && tierOf(c.rep) >= 2 && memOk(S, 'ru' + g.id, 25)) { memSet(S, 'ru' + g.id); log(S, { text: '„' + c.nick + '“ (' + gname(g.id) + ') steigt auf: ' + t + '.', type: 'ruhm', color: g.color, gangs: [g.id], cid: c.id }); } }
    else if (r > 0 && c.st === 'knast' && c.until - S.day > 45 && rnd(S) < 0.3) { c.rr = r - 1; S.stats.rankDown = (S.stats.rankDown || 0) + 1; rCar(S, c, 'Zurückgestuft wegen langer Haft: ' + roleTitle(S, c) + '.'); bio(S, c, 'Zurückgestuft – zu lange im Knast: ' + roleTitle(S, c) + '.'); }
    // Rollenwechsel nach besonderen Taten
    else if (c.role === 'mitglied' && c.st === 'frei' && rnd(S) < 0.08) { let nk = null, why = '';
      if (c.rl !== 'vollstrecker' && c.kills >= 4 + (c.rk || 0) * 3) { nk = 'vollstrecker'; why = c.kills + ' Kills'; }
      else if (c.rl !== 'fahrer' && (c.pinkW || 0) >= 2) { nk = 'fahrer'; why = c.pinkW + ' gewonnene Pink-Slip-Rennen'; }
      else if (c.rl !== 'anwerber' && (c.vipR || 0) >= 1) { nk = 'anwerber'; why = 'holt einen Promi zur Gang'; }
      if (nk) { const t0 = roleTitle(S, c); c.rk = (c.rk || 0) + 1; rSet(S, c, nk, Math.max(0, (c.rr || 0) - 1)); S.stats.roleSwitch = (S.stats.roleSwitch || 0) + 1; rCar(S, c, 'Rollenwechsel (' + why + '): von ' + t0 + ' zu ' + roleTitle(S, c) + '.'); bio(S, c, 'Wechselt die Rolle: ' + roleTitle(S, c) + ' (' + why + ').'); } }
  });
}
/* ---------- v0.9: Wiederkehrende Events mit Zielen & Trophäen ---------- */
const REVT = {
  gala: { n: 'Gala der Unterwelt', i: 'wine', tr: 'Gala-Pokal', tri: 'trophy', col: '#ffc23d', goal: 'Höchstes Ansehen am Galaabend: Respekt, Prestige, Promis und Schätze zählen.' },
  auktion: { n: 'Nachtauktion', i: 'gavel', tr: 'Unikat', tri: 'gem', col: '#e879ff', goal: 'Das höchste Gebot gewinnt das Unikat – bezahlt wird bar.' },
  pink: { n: 'Pink-Slip-Meisterschaft', i: 'flag', tr: 'Goldenes Lenkrad', tri: 'car', col: '#ff3ea5', goal: 'Die besten Fahrer jeder Gang im K.-o.-Rennen. Drei Titel in Folge → Goldenes Lenkrad.' },
  revier: { n: 'Revierkönig', i: 'crown', tr: 'Kronen-Banner', tri: 'flag', col: '#3cff8f', goal: 'Die meisten eroberten Blocks in diesem Monat (mind. 3).' },
  kopfgeld: { n: 'Kopfgeldjagd', i: 'crosshair', tr: 'Kopfgeldjäger', tri: 'skull', col: '#ff2e55', goal: 'Wer das Ziel ausschaltet, kassiert Kopfgeld und eine Auszeichnung.' },
  fest: { n: 'Stadtfest', i: 'party-popper', tr: 'Friedenspreis', tri: 'bird', col: '#22d3ee', goal: 'Waffenruhe halten: Wer während des Fests nicht angreift, gewinnt Ruf bei den Anwohnern.' } };
const AUK_ITEMS = ['Die Taschenuhr des letzten Paten', 'Ein Diamant namens „Neonherz“', 'Der Revolver aus dem Bahnhofsmord 1962', 'Die Original-Stadtkarte der Schmugglertunnel', 'Ein Fabergé-Manschettenknopf', 'Die Jukebox aus dem „Blue Moon“', 'Ein signierter Boxhandschuh des Weltmeisters', 'Die Krone der Karnevalskönigin 1975', 'Der Schlüssel zum alten Rathaustresor', 'Ein Gemälde aus dem Nachlass eines Kunstfälschers', 'Das goldene Mikrofon vom ersten Rap-Battle', 'Eine Flasche Cognac von 1811'];
/* v0.9 t48u: Trophäen werden nicht doppelt vergeben, sondern aufgewertet (2× Sieger, 3× … goldene Rekord-Trophäe); Serien, Hattrick „Dynastie“, Titelverteidiger-Bonus */
function trophy(S, g, k, txt, extra) { extra = extra || {}; S.stats.troph = (S.stats.troph || 0) + 1; S.stats['tr_' + k] = (S.stats['tr_' + k] || 0) + 1; /* v1.5: keine Trophäen mehr – eine Auszeichnung für ein Mitglied, verewigt in der Gang-Chronik */
  const ST = S.evStreak || (S.evStreak = {}); if (!extra.gold) { const s0 = ST[k]; ST[k] = s0 && s0.g === g.id ? { g: g.id, n: s0.n + 1, d: S.day } : { g: g.id, n: 1, d: S.day }; }
  const R0 = REVT[k] || {}; let c = extra.cid != null ? CH(S, extra.cid) : null; if (!c || c.gang !== g.id || c.st === 'tot') c = chars(S).filter(x => x.gang === g.id && x.st !== 'tot').sort((a, b) => (b.role === 'boss') - (a.role === 'boss') || b.rep - a.rep)[0] || null;
  if (GCH && c) GCH.award(S, g, c, extra.gold ? 'Goldenes Lenkrad' : (R0.tr || 'Auszeichnung'), R0.n || evName(k), R0.tri || 'award'); g.respect = clamp(g.respect + 1, 0, 100);
  if (!extra.gold && ST[k].n >= 3 && ST[k].n % 3 === 0) evDynasty(S, g, k, ST[k].n);
  return { k, t: txt, cid: c ? c.id : null }; }
/* t49u/t50u: Trophäen-Stufen Bronze (1) · Silber (ab 3) · Gold (ab 5) · Kristall (ab 10) – vor allem Prestige, Bonus minimal und gedeckelt */
const TR_TIER = [{ n: 'Bronze', col: '#cd7f32' }, { n: 'Silber', col: '#d8dde6' }, { n: 'Gold', col: '#ffc23d' }, { n: 'Kristall', col: '#9ff3ff' }];
function trTier(c) { return c >= 10 ? 3 : c >= 5 ? 2 : c >= 3 ? 1 : 0; }
function trBon(S, r) { S.stats.trBonR = (S.stats.trBonR || 0) + r; }
function trTierUp(S, g, t, tier) { t.tier = tier; t.tierD = S.day; S.stats['trTier' + tier] = (S.stats['trTier' + tier] || 0) + 1; const T = TR_TIER[tier]; const nm = REVT[t.k] ? (t.gold ? 'Goldenes Lenkrad' : t.k === 'auktion' ? 'Unikat-Sammlung' : REVT[t.k].tr) : t.k;
  const big = tier >= 2 && memOk(S, 'trtier', 15); if (big) memSet(S, 'trtier');
  log(S, { text: 'Trophäen-Aufstieg: Die ' + gname(g.id) + ' haben „' + nm + '“ jetzt ' + t.cnt + '× gewonnen – die Trophäe wird ' + T.n.toUpperCase() + '.', type: 'ruhm', color: T.col, gangs: [g.id], prio: tier >= 2 ? 2 : 1, big, hd: big, title: big ? 'Trophäe ' + T.n : undefined, head: big ? g.name + ': ' + nm + ' jetzt in ' + T.n : undefined, story: big ? (tier === 3 ? 'Zehn Siege. Im Hauptquartier steht jetzt eine Trophäe aus geschliffenem Kristall, die im Neonlicht schimmert – ein Statussymbol, kein Freifahrtschein.' : 'Fünf Siege, eine goldene Trophäe in der Vitrine. Die anderen Gangs zählen mit.') : undefined }); }
/* abnehmender, gedeckelter Prestige-Bonus aller Trophäen einer Gang: wöchentlich max. +0,4 Respekt */
function trWeekly(S) { if (S.day % 7) return; alive(S).forEach(g => { const pts = (g.troph || []).reduce((a, t) => a + trTier(t.cnt || 1), 0); if (!pts) return; const b = Math.min(0.4, 0.12 * Math.sqrt(pts)); g.respect = clamp(g.respect + b, 0, 100); trBon(S, b); }); }
function evDynasty(S, g, k, n) { S.stats.hattrick = (S.stats.hattrick || 0) + 1; const nm = REVT[k] ? REVT[k].n : k;
  S.evMot = S.evMot || {}; S.evMot[k] = { g: g.id, d: S.day };
  const riv = alive(S).filter(o => o.id !== g.id).sort((a, b) => S.rel[a.id][g.id].op - S.rel[b.id][g.id].op).slice(0, 3);
  riv.forEach(o => { S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 4, -100, 100); grv(S, o.id, g.id, 'serie', 'Neid auf den Seriensieger (' + nm + ')', 5); });
  log(S, { text: 'Serie! Die ' + gname(g.id) + ' gewinnen „' + nm + '“ zum ' + (n === 3 ? 'dritten' : n + '.') + ' Mal in Folge. Die Konkurrenz ist gereizt – beim nächsten Mal wollen alle die Serie brechen.', type: 'ruhm', color: '#ffc23d', gangs: [g.id].concat(riv.map(o => o.id)), prio: 2, big: true, title: 'Serie', head: 'Serie: ' + g.name + ' holen ' + nm + ' zum ' + (n === 3 ? 'dritten' : n + '.') + ' Mal in Folge', story: 'Champagner im Hauptquartier der ' + g.name + ', lange Gesichter bei den anderen. Drei Siege in Folge – so etwas vergisst die Unterwelt nicht. ' + (riv[0] ? 'Vor allem die ' + riv[0].name + ' schwören, dass es keinen vierten gibt.' : '') }); }
/* Motivation gegen den Titelverteidiger: Wer eine Serie hält, hat beim nächsten Mal alle gegen sich */
function evMot(S, k, g) { const s0 = S.evStreak && S.evStreak[k]; if (!s0 || s0.g === g.id) return 0; return s0.n >= 3 ? 18 : s0.n === 2 ? 6 : 0; }
function trophCnt(g) { return (g.troph || []).reduce((a, t) => a + (t.cnt || 1), 0); }
function trophMerge(S) { if (S._trV) return; S._trV = 1; S.gangs.forEach(g => { const L = g.troph || []; const M = []; L.forEach(t => { const ex = M.find(x => x.k === t.k && !!x.gold === !!t.gold); if (ex) { ex.cnt = (ex.cnt || 1) + 1; ex.hd.push(t.d); ex.ht = (ex.ht || []).concat(t.t).slice(-6); ex.d = t.d; ex.t = t.t; ex.tier = trTier(ex.cnt); } else M.push(Object.assign({}, t, { cnt: 1, hd: [t.d], ht: [t.t] })); }); g.troph = M; }); }
function evInit(S) { const d = S.day; S._trV = 1; S.evt = { gala: { next: d + ri(S, 50, 70) }, auktion: { next: d + ri(S, 21, 28) }, pink: { next: d + 40, champ: null, streak: 0 }, revier: { next: d + 30 }, kopfgeld: { next: d + ri(S, 10, 21) }, fest: { next: d + ri(S, 80, 100) }, hist: [] }; alive(S).forEach(g => { g.capM = 0; }); }
function evHist(S, k, txt, g) { S.evt.hist.push({ k, d: S.day, t: txt, g: g != null ? g : -1 }); if (S.evt.hist.length > 40) S.evt.hist.shift(); }
function galaScore(S, g) { return evMot(S, 'gala', g) + g.respect * 1.2 + prestigeOf(S, g) / 20 + vipsOf(S, g.id).length * 12 + tresOf(S, g.id).length * 6 + gLvl(g) * 5; }
function evDaily(S) { if (!S.evt) evInit(S); const E = S.evt, d = S.day, al = alive(S); if (PX) evBaseOff(E); /* Mega 2.6: Gala, Auktion, Pink-Slip, Revierkönig, Kopfgeld, Stadtfest laufen nicht mehr automatisch (Paten-Veranstaltungen / Werkzeug) */ if (al.length < 2) return; S.stats.incAll = (S.stats.incAll || 0) + al.reduce((a, g) => a + (g.income || 0), 0); S.stats.respAll = (S.stats.respAll || 0) + al.length;
  // v0.9 t45u: globaler Kalender – alle fälligen Termine melden, höchstens einer pro Tag findet statt
  const due = []; if (E.gala.on && d >= E.gala.at) due.push('gala'); if (E.auktion.on && d >= E.auktion.end) due.push('auktion'); if (d >= E.pink.next) due.push('pink'); if (d >= E.revier.next) due.push('revier');
  if (!E.kopfgeld.on && d >= E.kopfgeld.next && chars(S).some(c => c.st === 'frei' && c.gang >= 0 && c.role !== 'boss' && S.gangs[c.gang].alive && (c.kills >= 3 || (c.wanted || 0) >= 1.5))) due.push('kopfgeld'); if (!E.fest.on && d >= E.fest.next) due.push('fest');
  const pk0 = evPick(S, due.concat(evDueX(S))); const pk = pk0 && EV_BASE.includes(pk0) ? pk0 : null;
  if (pk0 && !pk) { const [k, hid] = pk0.split('#'); const r = evRun(S, k, hid != null ? +hid : null); if (hid != null) { const g = S.gangs[+hid]; if (g && g.gev) g.gev.next = d + (r ? ri(S, 110, 150) : ri(S, 12, 24)); } else if (k.indexOf('c_') === 0 && EVX.CEV[k.slice(2)] && !cevOff(k.slice(2))) cevOf(S, k.slice(2)).next = d + (r ? ri(S, 100, 125) : ri(S, 12, 24)); }
  if (pk) S.evs.tg = al.map(g => g.id);
  // Gala: 7 Tage vorher angekündigt
  const G = E.gala; if (!G.on && d >= G.next - 7) { G.on = 1; G.at = G.next; }
  if (G.on && d >= G.at && pk === 'gala') { const gr = galaRun(S); const w = gr ? gr.w : al.slice().sort((a, b) => galaScore(S, b) - galaScore(S, a))[0]; trophy(S, w, 'gala', 'Gala der Unterwelt Tag ' + d); w.respect = clamp(w.respect + 4, 0, 100); w.ruf = (w.ruf || 0) + 5;
    log(S, { text: 'Gala der Unterwelt im Grand Hotel: Die ' + gname(w.id) + ' nehmen den Gala-Pokal mit nach Hause.', type: 'ruhm', color: REVT.gala.col, gangs: [w.id], prio: 1, cid: w.leader.cid }); evHist(S, 'gala', 'Gala-Pokal an die ' + w.name, w.id); G.on = 0; G.next = d + ri(S, 50, 70); }
  // Nachtauktion: 5 Tage Bieterphase
  const A = E.auktion; if (!A.on && d >= A.next) { A.on = 1; A.end = d + 5; A.item = pick(S, AUK_ITEMS); A.bids = {}; }
  if (A.on) { al.forEach(g => { if (g.money > 40000 && rnd(S) < 0.35) { const max = Math.round(g.money * (0.08 + T(g).gier / 900 + T(g).ehrgeiz / 1200)); const cur = Math.max(0, ...Object.values(A.bids)); if (max > cur + 2000) A.bids[g.id] = Math.min(max, cur + ri(S, 3, 12) * 1000 + 5000); } });
    if (d >= A.end && pk === 'auktion') { auctionRun(S); const ks = Object.keys(A.bids).sort((a, b) => A.bids[b] - A.bids[a]); const w = ks.length ? S.gangs[+ks[0]] : null;
      if (w && w.alive && w.money >= A.bids[ks[0]]) { const p = A.bids[ks[0]]; w.money -= p; led(S, w, 'Nachtauktion: ' + A.item, -p); trophy(S, w, 'auktion', A.item, { v: p }); w.respect = clamp(w.respect + 2, 0, 100); log(S, { text: 'Nachtauktion: Die ' + gname(w.id) + ' ersteigern „' + A.item + '“ für ' + p.toLocaleString('de-DE') + ' $.' + (ks.length > 1 ? ' Unterboten: die ' + gname(+ks[1]) + '.' : ''), type: 'luxus', color: REVT.auktion.col, gangs: [w.id], prio: 0 }); evHist(S, 'auktion', A.item + ' an die ' + w.name + ' (' + p.toLocaleString('de-DE') + ' $)', w.id); }
      else evHist(S, 'auktion', A.item + ' – kein Zuschlag'); A.on = 0; A.next = d + ri(S, 21, 28); } }
  // Pink-Slip-Meisterschaft alle 40 Tage (ohne Einsatz – es geht um den Titel)
  const P = E.pink; if (d >= P.next && pk === 'pink') { const ds = al.map(g => { const L = pinkList(S, g.id); if (!L.length) return null; const x = L.slice().sort((a, b) => pinkSp(b) - pinkSp(a))[0]; return { g, x, v: pinkSp(x) + rnd(S) * 45 + rnd(S) * 45 }; }).filter(Boolean).sort((a, b) => b.v - a.v);
    if (ds.length >= 3) { const w = ds[0]; P.streak = P.champ === w.g.id ? P.streak + 1 : 1; P.champ = w.g.id; trophy(S, w.g, 'pink', 'Meistertitel · Fahrer „' + w.x.c.nick + '“', { title: 1 }); rpAdd(w.x.c, 4); repAdd(S, w.x.c, 15, 'Meisterschaft'); bio(S, w.x.c, 'Gewinnt die Pink-Slip-Meisterschaft im ' + CATALOG[w.x.k].name + '.'); w.x.c.pinkW = (w.x.c.pinkW || 0) + (w.x.c.rl === 'fahrer' ? 0 : 1);
      let gold = false; if (P.streak >= 3) { gold = true; trophy(S, w.g, 'pink', 'Goldenes Lenkrad (3 Titel in Folge)', { gold: 1 }); w.g.respect = clamp(w.g.respect + 6, 0, 100); P.streak = 0; P.champ = null; }
      log(S, { text: 'Pink-Slip-Meisterschaft: „' + w.x.c.nick + '“ (' + gname(w.g.id) + ') gewinnt im ' + CATALOG[w.x.k].name + ' vor „' + ds[1].x.c.nick + '“ (' + gname(ds[1].g.id) + ').' + (gold ? ' Dritter Titel in Folge – das Goldene Lenkrad!' : ''), type: 'ruhm', color: REVT.pink.col, gangs: [w.g.id], cid: w.x.c.id, prio: gold ? 2 : 0, big: gold, title: gold ? 'Goldenes Lenkrad' : undefined }); evHist(S, 'pink', 'Titel an die ' + w.g.name + (gold ? ' – Goldenes Lenkrad' : ''), w.g.id); }
    P.next = d + 40; }
  // Revierkönig: monatlich
  const Rv = E.revier; if (d >= Rv.next && pk === 'revier') { const w = al.slice().sort((a, b) => (b.capM || 0) - (a.capM || 0))[0]; if (w && (w.capM || 0) >= 3) { trophy(S, w, 'revier', w.capM + ' Blocks erobert', { v: w.capM }); w.respect = clamp(w.respect + 5, 0, 100);
      log(S, { text: 'Revierkönig des Monats: Die ' + gname(w.id) + ' – ' + w.capM + ' eroberte Blocks. Das Kronen-Banner hängt jetzt an ihrem Hauptquartier.', type: 'ruhm', color: REVT.revier.col, gangs: [w.id], prio: 0 }); evHist(S, 'revier', 'Kronen-Banner an die ' + w.name + ' (' + w.capM + ' Blocks)', w.id); } else evHist(S, 'revier', 'Kein Revierkönig – zu wenig Eroberungen');
    al.forEach(g => g.capM = 0); Rv.next = d + 30; }
  // Kopfgeldjagd: Ziel ausschalten innerhalb 2–3 Wochen
  const K = E.kopfgeld; if (!K.on && d >= K.next && pk === 'kopfgeld') { const cs = chars(S).filter(c => c.st === 'frei' && c.gang >= 0 && c.role !== 'boss' && S.gangs[c.gang].alive && (c.kills >= 3 || (c.wanted || 0) >= 1.5)).sort((a, b) => (b.kills + (b.wanted || 0) * 4) - (a.kills + (a.wanted || 0) * 4));
    const t = cs[ri(S, 0, Math.min(4, cs.length - 1))]; if (t) { K.on = 1; K.t = t.id; K.end = d + ri(S, 14, 21); K.sum = ri(S, 3, 9) * 5000; bio(S, t, 'Auf „' + t.nick + '“ ist ein Kopfgeld von ' + K.sum.toLocaleString('de-DE') + ' $ ausgesetzt.'); log(S, { text: 'Kopfgeldjagd: ' + K.sum.toLocaleString('de-DE') + ' $ auf „' + t.nick + '“ (' + gname(t.gang) + ') – ' + t.kills + ' Kills, gesucht in der ganzen Stadt.', type: 'gewalt', color: REVT.kopfgeld.col, gangs: [t.gang], cid: t.id, prio: 0 }); } else K.next = d + 7; }
  if (K.on) { const t = S.ch[K.t];
    if (!t || t.st === 'tot' || t.gang < 0 || d >= K.end) { if (t && t.st !== 'tot') { evHist(S, 'kopfgeld', '„' + t.nick + '“ überlebt die Kopfgeldjagd'); repAdd(S, t, 20, 'Kopfgeld überlebt'); } else if (!K.won) evHist(S, 'kopfgeld', 'Ziel anderweitig gestorben'); K.on = 0; K.won = 0; K.next = d + Math.max(4, Math.round(ri(S, 10, 21) / (PAT ? PAT.mod(S, 'bounty') : 1))); }
    else if (t.st === 'frei' && rnd(S) < 0.06) { const hs = al.filter(g => g.id !== t.gang && S.rel[g.id][t.gang].op < 10); if (hs.length) { const hg = pick(S, hs); const a = pickActor(S, hg.id, 'grausam'); if (a) { if (rnd(S) < 0.4) { S._ctx = { how: 'Kopfgeldjagd', by: hg.id }; killChar(S, t, a, 'für ein Kopfgeld erschossen'); delete S._ctx; const tg = S.gangs[t.gang]; if (tg && tg.alive) { tg.members = Math.max(1 + tg.lts.length, tg.members - (t.role === 'mitglied' ? 1 : 0)); if (t.role === 'kader') { const i = tg.lts.findIndex(l => l.cid === t.id); if (i >= 0) tg.lts.splice(i, 1); } } addTen(S, t.gang, hg.id, 10); grv(S, t.gang, hg.id, 'mord', 'Kopfgeld-Mord an „' + t.nick + '“', 18); } else { injure(S, a, ri(S, 3, 9), 'Kopfgeldjagd gescheitert'); } } } } }
  // Stadtfest: 2× im Jahr, 5 Tage Waffenruhe
  const F = E.fest; if (!F.on && d >= F.next && pk === 'fest') { F.on = 1; F.end = d + 5; S.city.festival = Math.max(S.city.festival || 0, F.end); al.forEach(g => g.festAgg = 0); log(S, { text: 'Stadtfest! Fünf Tage Musik in allen Vierteln – wer jetzt angreift, verliert die Anwohner.', type: 'stadt', color: REVT.fest.col, prio: 0 }); }
  if (F.on && d >= F.end) { const peace = al.filter(g => !g.festAgg); peace.forEach(g => { const q = hqQ(S, g); if (S.mood) S.mood[q] = clamp(moodOf(S, q) + 6, 0, 100); g.respect = clamp(g.respect + 1, 0, 100); });
    al.filter(g => g.festAgg).forEach(g => { const q = hqQ(S, g); if (S.mood) S.mood[q] = clamp(moodOf(S, q) - 6, 0, 100); });
    const w = peace.sort((a, b) => owned(S, b.id).length - owned(S, a.id).length)[0]; if (w) { trophy(S, w, 'fest', 'Friedenspreis beim Stadtfest'); w.ruf = (w.ruf || 0) + 4; log(S, { text: 'Friedenspreis beim Stadtfest an die ' + gname(w.id) + '. ' + peace.length + ' von ' + al.length + ' Gangs haben die Waffenruhe gehalten.', type: 'stadt', color: REVT.fest.col, gangs: [w.id], prio: 0 }); evHist(S, 'fest', 'Friedenspreis an die ' + w.name + ' · ' + peace.length + '/' + al.length + ' friedlich', w.id); }
    F.on = 0; F.next = d + ri(S, 170, 190); } }
/* ---------- v0.9 (t44u/t45u): globaler Event-Kalender, Gang-Signature-Events, große Stadt-Events, interne Gang-Feiern ---------- */
const EVX = (root && root.NS_EVX) || (typeof require === 'function' ? (function () { try { return require('./evx.js'); } catch (e) { return { GEV: {}, CEV: {}, MED: {}, IEV_N: {}, IEV_I: {} }; } })() : { GEV: {}, CEV: {}, MED: {}, IEV_N: {}, IEV_I: {} });
const EV_TKEY = {}; /* Event-Schlüssel → Schatz-Schlüssel */
function evxReg() { if (evxReg.done) return; evxReg.done = 1;
Object.keys(EVX.GEV).forEach((gk, i) => { const E = EVX.GEV[gk]; const k = 'g_' + gk.replace(/[^a-z0-9]/gi, '').toLowerCase(); E.key = k; E.gk = gk;
  REVT[k] = { n: E.n, i: E.i, tr: E.tr, tri: E.i, col: E.col, goal: E.intro, host: gk, sig: 1 };
  const tk = 'ev_' + k; TREAS[tk] = { cat: 'schatz', ev: 1, evk: k, name: E.schatz.name, price: 60000, r: E.schatz.pb.r || 0, loy: E.schatz.pb.loy || 0, inf: E.schatz.pb.inf || 0, def: E.schatz.pb.def || 0, icon: E.schatz.icon, col: E.schatz.col, d: E.schatz.d + ' Einzigartig – nur einmal zu gewinnen.' }; EV_TKEY[k] = [tk]; });
Object.keys(EVX.CEV).forEach(ck => { const E = EVX.CEV[ck]; const k = 'c_' + ck; E.key = k;
  REVT[k] = { n: E.n, i: E.i, tr: E.tr, tri: E.i, col: E.col, goal: E.goal, city: 1 };
  EV_TKEY[k] = E.sch.map((s, j) => { const tk = 'ev_' + k + '_' + j; TREAS[tk] = { cat: 'schatz', ev: 1, evk: k, name: s.name, price: 90000 + j * 30000, r: s.pb.r || 0, loy: s.pb.loy || 0, inf: s.pb.inf || 0, def: s.pb.def || 0, icon: s.icon, col: s.col, d: s.d + ' Einzigartig – nur einmal zu gewinnen.' }; return tk; }); }); }
const EV_BASE = ['gala', 'auktion', 'pink', 'revier', 'kopfgeld', 'fest'];
const EV_OFF = 1e9; function evBaseOff(E) { EV_BASE.forEach(k => { const x = E[k]; if (x && x.next !== EV_OFF) { x.on = 0; x.next = EV_OFF; } }); }
function evName(k) { k = String(k || '').split('#')[0]; return REVT[k] ? REVT[k].n : k; }
function evsInit(S) { S.evs = { td: -1, lastK: null, next: S.day + 2, since: {}, h: [], tg: [] }; }
function evGap(S) { const r = rnd(S); return 3 + (r < 0.4 ? 0 : r < 0.78 ? 1 : 2); }
/* Ein Termin pro Tag, Mindestabstand 3–5 Tage, wartende Events der Reihe nach, dasselbe Event nicht direkt doppelt */
function evPick(S, due) { if (!S.evs) evsInit(S); const X = S.evs, d = S.day;
  Object.keys(X.since).forEach(k => { if (!due.includes(k)) delete X.since[k]; }); due.forEach(k => { if (X.since[k] == null) X.since[k] = d; });
  if (!due.length || X.td === d || d < X.next) return null;
  let c = due.slice().sort((a, b) => X.since[a] - X.since[b] || EV_BASE.indexOf(b) - EV_BASE.indexOf(a));
  if (c.length > 1 && c[0] === X.lastK) c = c.slice(1).concat(c[0]);
  const k = c[0]; X.td = d; X.lastK = k; X.next = d + evGap(S); delete X.since[k]; X.h.push({ d, k }); if (X.h.length > 150) X.h.shift(); X.tg = []; S.stats.evTermin = (S.stats.evTermin || 0) + 1; return k; }
/* God-Tools: Termin nur, wenn der Kalender frei ist */
function evForce(S, k) { if (!S.evs) evsInit(S); const X = S.evs, d = S.day;
  if (X.td === d) return { ok: false, msg: 'Heute läuft bereits ein Event: ' + evName(X.lastK) + '. Nächster freier Termin: Tag ' + X.next + '.' };
  if (d < X.next) return { ok: false, msg: 'Event-Kalender: Der nächste freie Termin ist Tag ' + X.next + ' (zuletzt ' + evName(X.lastK) + ').' };
  X.td = d; X.lastK = k; X.next = d + evGap(S); X.h.push({ d, k, god: 1 }); X.tg = []; return { ok: true }; }
/* Bugfix 1: Stadt-Serien-Zähler sicher holen/anlegen (alte Saves, abgeschaltete Serien) */
function cevOf(S, ck) { const C = S.cev || (S.cev = {}); if (!C[ck] || typeof C[ck] !== 'object') C[ck] = { next: S.day + 30, n: 0 }; if (typeof C[ck].n !== 'number') C[ck].n = 0; if (typeof C[ck].next !== 'number') C[ck].next = S.day + 30; return C[ck]; }
const cevOff = ck => !!(PX && ck === 'box'); /* Mega 2.6: Stadt-Boxkampf ist durch den Paten-Boxkampf ersetzt */
function evDueX(S) { const d = S.day, out = []; S.cev = S.cev || {}; Object.keys(EVX.CEV).forEach((ck, i) => { if (cevOff(ck)) return; /* Boxkampf = Paten-Veranstaltung */ const C = S.cev[ck] || (S.cev[ck] = { next: d + 25 + i * 14 + ri(S, 0, 8) /* Update 2: etwas dichter, damit jede Serie im ersten Jahr dreimal läuft */, n: 0 }); if (d >= C.next) out.push('c_' + ck); });
  return out; } /* v1.5: Gang-Events laufen nur noch intern (gchron.js) – keine Einladungen fremder Gangs mehr */
function evChamp(S, g, E) { let cs = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && (E.boss ? c.role === 'boss' : c.role !== 'boss')); if (!cs.length) cs = chars(S).filter(c => c.gang === g.id && c.st === 'frei'); if (!cs.length) return null;
  const sc = c => Object.keys(E.s || {}).reduce((s, k) => s + (c.tr[k] || 50) * E.s[k], 0) + (E.rl && c.rl === E.rl ? 25 : 0) + Math.min(30, (c.rep || 0) / 30);
  return cs.sort((a, b) => sc(b) - sc(a))[0]; }
function evRun(S, key, hostId) { if (typeof key !== 'string') return null; const isG = key.indexOf('g_') === 0; if (!isG && (key.indexOf('c_') !== 0 || cevOff(key.slice(2)))) return null; /* Bugfix 1: c_box bei Paten-System abgelehnt */ const E = isG ? EVX.GEV[Object.keys(EVX.GEV).find(gk => EVX.GEV[gk].key === key)] : EVX.CEV[key.slice(2)]; if (!E) return null;
  const al = alive(S); const host = isG ? S.gangs[hostId] : null; if (isG && (!host || !host.alive)) return null;
  let ps; if (isG) { ps = [host].concat(shuffle(S, al.filter(o => o.id !== host.id && S.rel[host.id][o.id].op > -45 && !warBetween(S, host.id, o.id))).slice(0, ri(S, 3, 5))); }
  else { const hot = S.evStreak && S.evStreak[key] && S.evStreak[key].n >= 3; ps = E.rev ? al.slice() : shuffle(S, al.filter(g => g.money > 15000)).slice(0, hot ? 9 : ri(S, 5, 8)); }
  ps = ps.filter(g => g && g.alive); if (ps.length < 3) return null;
  const R = ps.map(g => { const c = evChamp(S, g, E); if (!c) return null; let v = Object.keys(E.s || {}).reduce((s, k) => s + (c.tr[k] || 50) * E.s[k], 0) + (E.rl && c.rl === E.rl ? 25 : 0) + Math.min(30, (c.rep || 0) / 30) + g.respect * 0.15 + rr(S, 0, 45);
    if (E.geld) v += Math.min(60, g.money / 40000) * E.geld * 10; if (host && g.id === host.id) v += 6; v += evMot(S, key, g); return { g, c, v }; }).filter(Boolean).sort((a, b) => b.v - a.v); if (R.length < 3) return null;
  const w = R[0], z = R[1]; const vips = (S.vips || []).filter(v => v.st === 'aktiv'); const vip = E.v && vips.length ? (host ? vips.find(v => v.gang === host.id) : null) || pick(S, vips) : null;
  const fill = t => String(t).replace(/\{H\}/g, host ? gname(host.id) : '').replace(/\{W\}/g, gname(w.g.id)).replace(/\{C\}/g, w.c.nick).replace(/\{Z\}/g, z.c.nick).replace(/\{V\}/g, vip ? vip.name : 'Ein Promi').replace(/\{O\}/g, E.o || '');
  // Einsatz & Preise (moderat)
  let pot = 0; ps.forEach(g => { const f = Math.min(Math.round(g.money * 0.05), (E.pot != null ? E.pot : 4) * 1000); if (f > 0 && g.id !== w.g.id) { g.money -= f; led(S, g, 'Startgeld: ' + E.n, -f, true); pot += f; } });
  if (pot) { w.g.money += pot; led(S, w.g, 'Gewinn: ' + E.n, pot); }
  let paid = 0; if (E.buy) { paid = Math.min(Math.round(w.g.money * 0.25), ri(S, 40, 90) * 1000); w.g.money -= paid; led(S, w.g, 'Zuschlag: ' + E.n, -paid); }
  w.g.respect = clamp(w.g.respect + 3, 0, 100); w.g.ruf = (w.g.ruf || 0) + 4; if (host && host.id !== w.g.id) host.respect = clamp(host.respect + 1, 0, 100);
  if (E.heat) ps.forEach(g => { g.heat = clamp(g.heat + E.heat, 0, 100); }); if (E.weap) w.g.weapons += ri(S, 3, 6);
  rpAdd(w.c, 3); repAdd(S, w.c, 18, E.n); bio(S, w.c, 'Gewinnt ' + E.n + ' für die ' + w.g.name + '.');
  /* t48u: jeder Event-Schatz pro Gang nur einmal; geraubter Schatz kommt beim Sieg zurück; sonst Ersatzpreis */
  let tres = null, back = null, ers = 0; const allT = EV_TKEY[key] || []; const mine = allT.find(tk => S.tres[tk] && S.tres[tk].o === w.g.id);
  if (mine && S.tres[mine].h !== w.g.id) { const th = S.tres[mine].h; S.tres[mine].h = w.g.id; S.tres[mine].by = null; S.tres[mine].d = S.day; back = { tk: mine, th }; S.stats.evTresBack = (S.stats.evTresBack || 0) + 1; if (S.gangs[th]) { S.gangs[th].respect = clamp(S.gangs[th].respect - 2, 0, 100); addTen(S, w.g.id, th, 4); } }
  else if (mine || allT.some(tk => S.tres[tk] && S.tres[tk].h === w.g.id)) ers = 1;
  else { const tks = allT.filter(tk => !S.tres[tk]); if (tks.length && (isG || rnd(S) < 0.6)) { tres = tks[0]; S.tres[tres] = { o: w.g.id, h: w.g.id, d: S.day, by: null, ev: key }; S.stats.evTres = (S.stats.evTres || 0) + 1; } else if (!tks.length) ers = 1; }
  if (ers) { ers = ri(S, 6, 12) * 1000; w.g.money += ers; led(S, w.g, 'Ersatzpreis: ' + E.n, ers); w.g.ruf = (w.g.ruf || 0) + 2; S.stats.evErs = (S.stats.evErs || 0) + 1; S.stats.trMoney = (S.stats.trMoney || 0) + ers; }
  trophy(S, w.g, key, fill(E.win).slice(0, 120), { cid: w.c.id, host: host ? host.id : null, tres });
  // Verrat (Pokernacht, Maskenball)
  let bt = ''; if (E.betray && rnd(S) < 0.4) { const a = pick(S, R.slice(1)), b = pick(S, R.filter(x => x !== a)); if (a && b) { grv(S, b.g.id, a.g.id, 'verrat', 'Verrat bei ' + E.n, 12); addTen(S, a.g.id, b.g.id, 10); bt = ' ' + (E.key === 'c_poker' ? '„' + a.c.nick + '“ (' + gname(a.g.id) + ') wird beim Falschspiel erwischt – die ' + gname(b.g.id) + ' schwören Rache.' : 'Hinter einer Maske verrät „' + a.c.nick + '“ (' + gname(a.g.id) + ') die Pläne der ' + gname(b.g.id) + '.'); S.stats.evBetray = (S.stats.evBetray || 0) + 1; } }
  if (host) { if (host.gev) host.gev.n = (host.gev.n || 0) + 1; } else cevOf(S, key.slice(2)).n++;
  S.evs.tg = ps.map(g => g.id); S.stats['ev_' + key] = (S.stats['ev_' + key] || 0) + 1;
  const cellHq = host ? host.hq : null; const story = shuffle(S, E.story.slice()).slice(0, 2).map(fill).join(' ');
  log(S, { text: (isG ? 'Einladung der ' + gname(host.id) + ': ' : '') + fill(isG ? E.intro : E.n + ': ' + E.goal) + ' Dabei: ' + R.map(x => gname(x.g.id)).join(', ') + '.', type: 'ruhm', color: E.col, gangs: R.map(x => x.g.id).slice(0, 4), prio: 0, evx: key, cell: cellHq ? [cellHq[0], cellHq[1]] : undefined });
  const big = !isG && memOk(S, 'evxbig', 20); if (big) memSet(S, 'evxbig');
  log(S, { text: E.n + ': ' + fill(E.win) + (pot ? ' Preisgeld: ' + pot.toLocaleString('de-DE') + ' $.' : '') + (paid ? ' Zuschlag: ' + paid.toLocaleString('de-DE') + ' $.' : '') + (tres ? ' Dazu ein einzigartiger Schatz: ' + TREAS[tres].name + '.' : '') + (back ? ' Und die Sieger holen sich ihren geraubten Schatz „' + TREAS[back.tk].name + '“ von den ' + gname(back.th) + ' zurück!' : '') + (ers ? ' Den Schatz haben sie schon – dafür gibt es ' + ers.toLocaleString('de-DE') + ' $ Ersatzpreis und den Titelverteidiger-Bonus.' : '') + bt, story: story + bt, type: 'ruhm', color: E.col, gangs: [w.g.id, z.g.id], cid: w.c.id, prio: 1, big, hd: big, title: big ? E.n : undefined, head: big ? E.n + ': ' + w.g.name + ' triumphieren' : undefined, evx: key, vip: vip ? vip.id : undefined });
  evHist(S, key, E.tr + ' an die ' + w.g.name + ' („' + w.c.nick + '“)' + (tres ? ' + ' + TREAS[tres].name : ''), w.g.id);
  return { w: w.g, c: w.c, z: z.g, pot, tres, n: R.length }; }
/* Auszeichnungen für Figuren (gang-spezifisch benannt) */
function medal(S, c, t, n, src) { if (!c) return; c.med = c.med || []; c.med.push({ t, n, d: S.day, g: c.gang, src: src || null }); if (c.med.length > 20) c.med.shift(); S.stats.medals = (S.stats.medals || 0) + 1; }
function ievDaily(S) { const d = S.day; const X = S.evs || {}; alive(S).forEach(g => { g.iev = g.iev || { next: d + ri(S, 12, 40), n: 0 }; if (d < g.iev.next) return;
    if (X.td === d && (X.tg || []).includes(g.id)) return; /* nicht am Tag eines Stadt-Events der Gang */
    g.iev.next = d + ri(S, 45, 70); const gk = g.pkey || g.key; const M = EVX.MED[gk] || EVX.MED[g.key]; if (!M) return;
    const mem = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role !== 'boss'); if (mem.length < 3) return;
    const wonWar = (S.wars || []).some(w => w.result && w.winner === g.id && d - w.end < 12); const dead = chars(S).filter(c => c.st === 'tot' && (c.hist || []).slice(-1)[0] === g.id && c.died != null && d - c.died < 12);
    const promo = mem.filter(c => (c.car || []).some(x => d - x[0] < 15 && /Befördert|Rang|Aufstieg/.test(x[1]))); const fresh = mem.filter(c => c.inGang != null && d - c.inGang < 25);
    const opts = []; if (wonWar) opts.push('sieg', 'sieg'); if (dead.length) opts.push('gedenk', 'gedenk'); if (promo.length) opts.push('bef'); if (fresh.length) opts.push('init'); opts.push('mdm', 'mdm', 'wett');
    const t = pick(S, opts); let c, txt;
    const best = arr => arr.slice().sort((a, b) => (b.rep + (b.kills || 0) * 15 + (b.rp || 0) * 5) - (a.rep + (a.kills || 0) * 15 + (a.rp || 0) * 5))[0];
    if (t === 'sieg') { c = best(mem); txt = 'Siegesfeier bei den ' + gname(g.id) + ': „' + c.nick + '“ erhält den ' + M.sieg + '.'; g.respect = clamp(g.respect + 1, 0, 100); }
    else if (t === 'gedenk') { const v = dead[0]; c = mem.find(x => (x.friends || []).includes(v.id)) || best(mem); txt = 'Gedenkfeier der ' + gname(g.id) + ' für „' + v.nick + '“ – „' + c.nick + '“ trägt das ' + M.gedenk + '.'; }
    else if (t === 'bef') { c = pick(S, promo); txt = 'Beförderungszeremonie bei den ' + gname(g.id) + ': „' + c.nick + '“ erhält ' + M.bef + '.'; }
    else if (t === 'init') { c = pick(S, fresh); txt = 'Initiation bei den ' + gname(g.id) + ': „' + c.nick + '“ besteht die ' + M.init + '.'; }
    else if (t === 'wett') { c = pick(S, mem.slice().sort((a, b) => (b.tr.ehrgeiz + b.tr.grausam) - (a.tr.ehrgeiz + a.tr.grausam)).slice(0, 4)); txt = 'Interner Wettkampf der ' + gname(g.id) + ': „' + c.nick + '“ holt den ' + M.wett + '.'; }
    else { c = best(mem); txt = gname(g.id) + ': „' + c.nick + '“ bekommt den ' + M.mdm + ' – Mitglied des Monats.'; }
    if (!c) return; medal(S, c, t, M[t], 'intern'); repAdd(S, c, 8, EVX.IEV_N[t]); rpAdd(c, 2); c.tr.loyal = clamp((c.tr.loyal || 50) + 3, 0, 100); bio(S, c, EVX.IEV_N[t] + ': ' + M[t] + '.');
    g.iev.n++; g.iev.last = { t, d, cid: c.id }; S.stats.iev = (S.stats.iev || 0) + 1; S.stats['iev_' + t] = (S.stats['iev_' + t] || 0) + 1;
    if (memOk(S, 'iev', 3)) { memSet(S, 'iev'); log(S, { text: txt, type: 'ruhm', color: g.color, gangs: [g.id], cid: c.id, prio: 0, iev: t }); } }); }
/* Kalender-Vorschau: laufendes und nächste Events */
function evPlan(S) { const d = S.day, E = S.evt || {}, X = S.evs || { next: d, h: [] }; const L = [];
  const add = (k, at, host) => { if (at != null && at < EV_OFF / 2 && !(PX && k === 'c_box')) L.push({ k, at: Math.max(d, at), host }); };
  if (E.gala) add('gala', E.gala.on ? E.gala.at : E.gala.next); if (E.auktion) add('auktion', E.auktion.on ? E.auktion.end : E.auktion.next + 5); if (E.pink) add('pink', E.pink.next); if (E.revier) add('revier', E.revier.next); if (E.kopfgeld && !E.kopfgeld.on) add('kopfgeld', E.kopfgeld.next); if (E.fest && !E.fest.on) add('fest', E.fest.next);
  Object.keys(S.cev || {}).forEach(ck => { const C = S.cev[ck]; if (C && typeof C === 'object' && EVX.CEV[ck]) add('c_' + ck, C.next); }); /* Bugfix 1: unbekannte/kaputte Serien aus alten Saves überspringen */
  L.sort((a, b) => a.at - b.at); let slot = Math.max(d + (X.td === d ? 1 : 0), X.next || d); const out = L.map(x => { const at = Math.max(x.at, slot); slot = at + 4; return { k: x.k, n: evName(x.k), host: x.host, d: at, in: at - d }; });
  const today = X.td === d ? { k: X.lastK, n: evName(X.lastK) } : null; const R = { today, next: out, last: (X.h || []).slice(-10).reverse(), free: X.next };
  if (PX && S.pate) { R.pate = S.pate.ev.active; R.lanes = PX.lanes(S, R); } return R; }
function evKill(S, c, killer) { const K = S.evt && S.evt.kopfgeld; if (!K || !K.on || K.t !== c.id || !killer || killer.gang < 0 || killer.gang === c.gang) return; const g = S.gangs[killer.gang]; if (!g || !g.alive) return; K.won = 1;
  g.money += K.sum; led(S, g, 'Kopfgeld auf „' + c.nick + '“', K.sum, true); killer.bty = (killer.bty || 0) + 1; trophy(S, g, 'kopfgeld', '„' + c.nick + '“ (' + c.fam + ') durch „' + killer.nick + '“', { v: K.sum, cid: c.id }); repAdd(S, killer, 30, 'Kopfgeld');
  log(S, { text: 'Kopfgeld kassiert: „' + killer.nick + '“ (' + gname(g.id) + ') schaltet „' + c.nick + '“ aus – ' + K.sum.toLocaleString('de-DE') + ' $ und die Auszeichnung „Kopfgeldjäger“.', type: 'gewalt', color: REVT.kopfgeld.col, gangs: [g.id, c.gang], cid: killer.id, prio: 1 }); evHist(S, 'kopfgeld', '„' + c.nick + '“ erledigt – Trophäe an die ' + g.name, g.id); }
function evView(S) { if (!S.evt) return []; if (PX) return []; /* Mega 2.6: Basis-Events entfallen, Kalender über evPlan(S).lanes */ const E = S.evt, d = S.day, L = [];
  L.push({ k: 'gala', st: E.gala.on ? 'angekündigt' : 'geplant', in: (E.gala.on ? E.gala.at : E.gala.next) - d, lead: alive(S).slice().sort((a, b) => galaScore(S, b) - galaScore(S, a)).slice(0, 3).map(g => g.id) });
  L.push({ k: 'auktion', st: E.auktion.on ? 'läuft' : 'geplant', in: (E.auktion.on ? E.auktion.end : E.auktion.next) - d, item: E.auktion.on ? E.auktion.item : null, lead: E.auktion.on ? Object.keys(E.auktion.bids).sort((a, b) => E.auktion.bids[b] - E.auktion.bids[a]).slice(0, 3).map(Number) : [], bid: E.auktion.on ? Math.max(0, ...Object.values(E.auktion.bids)) : 0 });
  L.push({ k: 'pink', st: 'geplant', in: E.pink.next - d, champ: E.pink.champ, streak: E.pink.streak });
  L.push({ k: 'revier', st: 'läuft', in: E.revier.next - d, lead: alive(S).filter(g => g.capM > 0).sort((a, b) => b.capM - a.capM).slice(0, 3).map(g => [g.id, g.capM]) });
  L.push({ k: 'kopfgeld', st: E.kopfgeld.on ? 'läuft' : 'geplant', in: (E.kopfgeld.on ? E.kopfgeld.end : E.kopfgeld.next) - d, t: E.kopfgeld.on ? E.kopfgeld.t : null, sum: E.kopfgeld.sum });
  L.push({ k: 'fest', st: E.fest.on ? 'läuft' : 'geplant', in: (E.fest.on ? E.fest.end : E.fest.next) - d, agg: E.fest.on ? alive(S).filter(g => g.festAgg).map(g => g.id) : [] });
  { const P = evPlan(S); L.forEach(v => { if (v.st === 'läuft' || v.st === 'angekündigt') { v.in = Math.max(0, v.in); return; } const x = P.next.find(y => y.k === v.k); v.in = x ? x.in : Math.max(0, v.in); if (x) v.at = x.d; }); }
  return L; }
function v09Daily(S) {
  mDaily(S);
  copDaily(S);
  vipDaily(S);
  vizeDaily(S);
  rolesDaily(S);
  evDaily(S); /* v1.5: gang-interne Events → gchron.js */
  bonDaily(S);
  bdayDaily(S);
  const BG1 = byGang(S); alive(S).forEach(g => {
    BGC = BG1; const tg = rufTarget(S, g); BGC = null; if (g.ruf == null) g.ruf = tg;
    const l0 = g.lvlL != null ? g.lvlL : gLvl(g); g.ruf = clamp(g.ruf + (tg - g.ruf) * (tg > g.ruf ? 0.05 : 0.03), 0, 1000); const l1 = gLvl(g); g.lvlL = l1; /* v2.3: g.lvlL = zuletzt gemeldete Stufe (auch Sofort-Abzüge zählen als Stufenwechsel) */
    if (g.rufMal) { g.rufMal *= RUFX.DECAY; if (g.rufMal < 0.5) delete g.rufMal; } /* v2.3: Niederlagen verheilen langsam */ g.lvlD = g.lvlD || {}; for (let l = 0; l <= l1; l++) { if (g.lvlD[l] == null) g.lvlD[l] = S.day; if (!(g.pstA || []).includes(l)) pstAward(S, g, l, l < l0); }
    if (l1 > l0 && memOk(S, 'gl' + g.id + '_' + l1, 30)) { memSet(S, 'gl' + g.id + '_' + l1); log(S, { text: gname(g.id) + ' steigen auf: Stufe ' + (l1 + 1) + ' · ' + GSTUFEN[l1][0] + '. Platz für bis zu ' + GCAP[l1] + ' Mitglieder.', type: 'ruhm', color: g.color, gangs: [g.id], big: l1 >= 8, title: l1 === 9 ? 'Ein Imperium' : l1 === 8 ? 'Ein Syndikat' : undefined, story: l1 >= 8 ? 'Wer in dieser Stadt Geschäfte macht, fragt zuerst bei den ' + gname(g.id) + ' nach.' : undefined }); }
    else if (l1 < l0) { g.capH = Math.max(g.capH || 0, GCAP[l0]); S.stats.lvlDown = (S.stats.lvlDown || 0) + 1; if (memOk(S, 'gd' + g.id + '_' + l1, 30)) { memSet(S, 'gd' + g.id + '_' + l1); log(S, { text: vary(S, 'gab', [gname(g.id) + ' steigen ab: zurück auf Stufe ' + (l1 + 1) + ' · ' + GSTUFEN[l1][0] + '. Die Niederlagen haben sich herumgesprochen.', 'Der Name zieht nicht mehr: ' + gname(g.id) + ' steigen ab auf Stufe ' + (l1 + 1) + ' · ' + GSTUFEN[l1][0] + '.', gname(g.id) + ' steigen ab – nur noch Stufe ' + (l1 + 1) + ' · ' + GSTUFEN[l1][0] + '. Auf der Straße wird schon gelästert.']), type: 'ruhm', color: g.color, gangs: [g.id], prio: l0 >= 7 ? 2 : 1 }); } } /* v2.3: echte Meldung nur bei Stufenwechsel */
    if (g.capH) { g.capH = Math.min(g.capH, Math.max(GCAP[l1], g.members)); if (g.capH <= GCAP[l1]) delete g.capH; } /* v2.3: nach einem Abstieg niemanden rauswerfen – nur keine neuen Leute (Anwerbung prüft gCap), Abbau über natürliche Abgänge */
    const cap = Math.max(GCAP[l1], g.capH || 0); /* v2.3: Halte-Grenze nach Abstieg */ if (g.members > cap) { const n = Math.max(1, Math.ceil((g.members - cap) * 0.2)); g.members -= n; if (n >= 4 && memOk(S, 'gx' + g.id, 25)) { memSet(S, 'gx' + g.id); log(S, { text: vary(S, 'gx', ['Zu groß für ihren Ruf: ' + n + ' Leute verlassen ' + gname(g.id) + '.', gname(g.id) + ' können ' + n + ' Mitläufer nicht mehr halten – der Name zieht nicht genug.']), type: 'info', color: g.color, gangs: [g.id] }); } }
    g.mcap = cap;
  });
}

/* ---------- v0.9: Polizei als eigene Charaktere ---------- */
const COP_RANK = [['Anwärter', '#8c88a6'], ['Polizeimeister', '#7aa2ff'], ['Obermeister', '#60a5fa'], ['Kommissar', '#22d3ee'], ['Oberkommissar', '#3cffd0'], ['Hauptkommissar', '#3cff8f'], ['Erster Hauptkommissar', '#ffc23d'], ['Polizeirat', '#ff9a3d'], ['Polizeioberrat', '#ff5c7a'], ['Polizeidirektor', '#ff3ea5']];
const COP_ABIL = [
  { k: 'spuernase', n: 'Spürnase', d: 'Findet Verstecke – mehr Festnahmen im Revier.' },
  { k: 'schuetze', n: 'Scharfschütze', d: 'Überlebt Schießereien fast immer.' },
  { k: 'verhoer', n: 'Verhörprofi', d: 'Festgenommene packen öfter aus – Gerüchte werden öffentlich.' },
  { k: 'undercover', n: 'Undercover', d: 'Deckt Bestechungen bei Kollegen auf.' },
  { k: 'sek', n: 'SEK-Führer', d: 'Führt Razzien – Verluste der Gangs steigen.' },
  { k: 'akten', n: 'Aktenfresser', d: 'Ermittlungen schneller abgeschlossen.' },
  { k: 'buergernah', n: 'Bürgernah', d: 'Das Viertel vertraut ihm – weniger Hitze, mehr Hinweise.' },
  { k: 'verkehr', n: 'Verkehrsjäger', d: 'Jagt Raser, Fluchtwagen und Autoschieber.' },
  { k: 'eisern', n: 'Unbestechlich', d: 'Nimmt kein Geld. Niemals.' },
  { k: 'spieler', n: 'Spielschulden', d: 'Hat Schulden beim Pokern – leicht zu kaufen.' }];
const COP_FIRST_M = ['Jens', 'Thomas', 'Markus', 'Stefan', 'Holger', 'Dirk', 'Kai', 'Sven', 'Torsten', 'Michael', 'Andreas', 'Frank', 'Murat', 'Dennis', 'Patrick', 'Ralf', 'Björn', 'Erik', 'Lars', 'Oliver', 'Tobias', 'Cem', 'Uwe', 'Bernd'];
const COP_FIRST_W = ['Sabine', 'Katrin', 'Melanie', 'Nicole', 'Sandra', 'Anja', 'Julia', 'Derya', 'Tanja', 'Petra', 'Svenja', 'Miriam'];
const COP_FAM = ['Krüger', 'Wagner', 'Hoffmann', 'Schröder', 'Neumann', 'Braun', 'Zimmermann', 'Hartmann', 'Lange', 'Werner', 'Kaya', 'Lehmann', 'Köhler', 'Engel', 'Voigt', 'Brandt', 'Seidel', 'Sommer', 'Winter', 'Haas', 'Graf', 'Dietrich', 'Kraus', 'Jung', 'Roth', 'Pohl', 'Arslan', 'Kuhn', 'Beck', 'Busch', 'Ostrowski', 'Marx'];
function copLvl(c) { return Math.max(0, Math.min(9, Math.floor((c.rep || 0) / 100))); }
function copRank(c) { return COP_RANK[copLvl(c)][0]; }
function copName(c) { return copRank(c) + (c.sex === 'w' ? 'in ' : ' ') + c.first + ' ' + c.fam; }
function copSal(c) { return 90 + copLvl(c) * 38; }
function copWealth(c) { return Math.round(Math.max(0, c.money) + c.items.reduce((s, k) => s + (CATALOG[k] ? CATALOG[k].price : 0), 0)); }
function copAb(c) { return COP_ABIL.find(a => a.k === c.ab) || COP_ABIL[0]; }
function mkCop(S, q, o) {
  o = o || {}; S.copId = (S.copId || 0) + 1; const sex = rnd(S) < 0.3 ? 'w' : 'm'; const ab = o.ab || pick(S, COP_ABIL).k;
  const used = new Set((S.cops || []).map(c => c.fam + c.first));
  let first, fam; for (let i = 0; i < 20; i++) { first = pick(S, sex === 'w' ? COP_FIRST_W : COP_FIRST_M); fam = pick(S, COP_FAM); if (!used.has(fam + first)) break; }
  const P = { m: 0, w: 0 }; (S.cops || []).forEach(c => P[c.sex]++);
  const c = { id: S.copId, first, fam, sex, q, ab, rep: o.rep != null ? o.rep : Math.round(Math.pow(rnd(S), 1.8) * 640 + 20), integ: ab === 'eisern' ? ri(S, 86, 99) : ab === 'spieler' ? ri(S, 8, 35) : ri(S, 15, 95), money: ri(S, 2, 20) * 1000, items: [], bribes: {}, bribeN: 0, arrests: 0, kills: 0, wounds: 0, st: 'dienst', until: 0, born: S.day, age: ri(S, 23, 58), pn: (S.copId * 7 + (sex === 'w' ? 3 : 0)) % 97, susp: 0, log: [] };
  c.pg = 'Polizei'; c.look = 'cop' + c.id; copLog(S, c, 'Dienstantritt im Revier ' + q + '.'); return c;
}
function copLog(S, c, t) { c.log.push({ d: S.day, t }); if (c.log.length > 14) c.log.splice(1, 1); }
function copsInit(S) { S.cops = []; QUARTER_LIST.forEach(q => { for (let i = 0; i < 2; i++) S.cops.push(mkCop(S, q)); }); const best = S.cops.slice().sort((a, b) => b.rep - a.rep)[0]; if (best) best.rep = Math.max(best.rep, 820); }
function copsIn(S, q) { return (S.cops || []).filter(c => c.q === q && c.st === 'dienst'); }
function gangQs(S, g) { const m = {}; owned(S, g.id).forEach(c => { const q = quarterOf(c.x, c.y); m[q] = (m[q] || 0) + 1; }); return m; }
function copKnown() { return true; } /* v0.9: Polizeiakten sind offen */
function knowCop(S, c, why) { const k = S.player.known || (S.player.known = { cop: {}, ch: {}, inc: {} }); if (!k.cop[c.id]) { k.cop[c.id] = why || 1; return true; } return false; }
function playerSeesGang(S, gid) { return !!(S.player.thoughts[gid] || S.spies.some(sp => sp.owner === 'P' && sp.host === gid) || (S.player.known && S.player.known.g && S.player.known.g[gid] > S.day)); }
// Festnahme einem Beamten zuschreiben (ändert die Balance nicht – nur Zuordnung)
function copCredit(S, ch, why) {
  if (!S.cops || !S.cops.length || !ch) return null; const g = S.gangs[ch.gang]; const q = g ? hqQ(S, g) : pick(S, QUARTER_LIST);
  let pool = copsIn(S, q); if (!pool.length) pool = S.cops.filter(c => c.st === 'dienst'); if (!pool.length) return null;
  const cop = pool.reduce((a, b) => (b.ab === 'spuernase' ? b.rep + 150 : b.rep) + rnd(S) * 300 > (a.ab === 'spuernase' ? a.rep + 150 : a.rep) + rnd(S) * 300 ? b : a);
  cop.arrests++; const l0 = copLvl(cop); cop.rep = Math.min(1000, cop.rep + 6 + Math.min(30, (ch.rep || 0) / 20)); ch.byCop = cop.id; ch.byCopD = S.day; recPush(cop, 'a', { d: S.day, cid: ch.id, why: why || 'Festnahme', g: ch.gang }, 20);
  if ((ch.rep || 0) >= 300 || ch.role === 'boss') { copLog(S, cop, 'Nimmt „' + ch.nick + '“ (' + gname(ch.gang) + ') fest.'); }
  if (copLvl(cop) > l0 && copLvl(cop) >= 4) { copLog(S, cop, 'Befördert: ' + copRank(cop) + '.'); log(S, { text: 'Beförderung im Präsidium: ' + copName(cop) + ' (Revier ' + cop.q + ') steigt auf – ' + cop.arrests + ' Festnahmen.', type: 'polizei', color: '#3b82f6', cop: cop.id }); }
  return cop;
}
function copDaily(S) {
  if (!S.cops) copsInit(S);
  const al = alive(S);
  S.cops.forEach(c => {
    if (c.st === 'tot' || c.st === 'pension' || c.st === 'suspendiert') return;
    if (c.st === 'verletzt' && S.day >= c.until) { c.st = 'dienst'; copLog(S, c, 'Zurück im Dienst.'); }
    cm(S, c, copSal(c), 'Gehalt'); if (c.integ >= 70) c.rep = Math.min(1000, c.rep + 0.25);
    if (S.day % 120 === 0) c.age++;
    if (c.age >= 64 && rnd(S) < 0.01) { c.st = 'pension'; copLog(S, c, 'Geht in Pension.'); log(S, { text: copName(c) + ' geht nach ' + (S.day - c.born + ri(S, 3000, 9000)) + ' Diensttagen in Pension. Das Revier ' + c.q + ' verabschiedet sich mit Kuchen und Blaulicht.', type: 'polizei', color: '#3b82f6', cop: c.id }); return; }
    // Einkäufe: Gehalt + Schmiergeld wollen ausgegeben werden
    if (rnd(S) < (c.money > 15000 ? 0.04 : 0.025) && c.money > 300) { const opts = Object.keys(CATALOG).filter(k => CATALOG[k].price <= c.money * (c.money > 15000 ? 0.7 : 0.4) && CATALOG[k].price >= (c.money > 15000 ? Math.max(4000, c.money * 0.25) : 0) && !c.items.includes(k) && !c.items.some(x => CATALOG[x] && CATALOG[x].cat === CATALOG[k].cat && CATALOG[x].price >= CATALOG[k].price) && ['auto', 'moto', 'schmuck', 'luxus', 'tech', 'haus', 'boot', 'uhr'].includes(CATALOG[k].cat));
      if (opts.length) { const k = luxPickW(S, opts, c), it = CATALOG[k]; cm(S, c, -it.price, 'Kauf: ' + it.name); c.items.push(k); iget(S, c, k, 'Gekauft'); if (OPS) OPS.luxBuy(S, c, it); if (c.items.length > 5) { c.items.sort((x, y) => CATALOG[y].price - CATALOG[x].price); c.items.pop(); } c.rep = Math.min(1000, c.rep + (it.rep || 0) * 0.5);
        const sal = copSal(c) * 365; const hot = it.price > sal * 0.4; if (hot) c.susp += it.price / sal;
        copLog(S, c, 'Kauft: ' + it.name + '.');
        if (it.price >= 20000 && memOk(S, 'copbuy' + c.id, 12)) { memSet(S, 'copbuy' + c.id); log(S, { text: vary(S, 'copbuy', [copName(c) + ' (Revier ' + c.q + ') fährt neuerdings vor mit: ' + it.name + '.' + (hot ? ' Mit einem Beamtengehalt?' : ''), 'Im Präsidium wird getuschelt: ' + copName(c) + ' hat sich ' + it.name + ' gegönnt.' + (hot ? ' Die Kollegen rechnen nach.' : ''), copName(c) + ' zeigt stolz ' + it.name + ' herum.' + (hot ? ' Woher das Geld kommt, fragt niemand laut.' : ' Lange dafür gespart, heißt es.')]), type: 'polizei', color: '#3b82f6', cop: c.id }); if (hot && rnd(S) < 0.3) knowCop(S, c, 'geruecht'); } } }
    // Dienstaufsicht
    if (c.susp > 1.2 && c.bribeN > 0 && rnd(S) < 0.02 + (S.cops.some(o => o !== c && o.ab === 'undercover' && o.st === 'dienst') ? 0.02 : 0)) {
      c.st = 'suspendiert'; knowCop(S, c, 'skandal'); const gs = Object.keys(c.bribes).map(Number).filter(i => S.gangs[i] && S.gangs[i].alive);
      gs.forEach(i => { S.gangs[i].heat = clamp(S.gangs[i].heat + 18, 0, 100); });
      log(S, { text: copName(c) + ' suspendiert! Die Dienstaufsicht findet ' + money$(c.money) + ' in bar' + (gs.length ? ' – und Spuren zu ' + gs.slice(0, 2).map(i => gname(i)).join(' und ') : '') + '.', story: 'Kontoauszüge, ein Schließfach, ein zweites Handy. Jahrelang hat ' + c.first + ' ' + c.fam + ' beide Seiten bedient. Die Gangs, die gezahlt haben, spüren jetzt die volle Aufmerksamkeit des Präsidiums.', type: 'polizei', color: '#3b82f6', gangs: gs, big: true, title: 'Korruptionsskandal', cop: c.id }); copLog(S, c, 'Suspendiert – Korruption.'); return; }
  });
  // Bestechung durch Gangs
  al.forEach(g => {
    if (g.money < 20000 || rnd(S) > (0.025 + (g.heat > 50 ? 0.02 : 0)) * (PAT ? PAT.mod(S, 'bribeN') : 1)) return; const qs = Object.keys(gangQs(S, g)); const pool = []; qs.forEach(q => copsIn(S, q).forEach(c => pool.push(c))); if (!pool.length) return;
    const c = pick(S, pool); const amt = Math.round(ri(S, 2, 10) * 1000 * (1 + copLvl(c) / 4) * (PAT ? PAT.mul(S, g, 'bribe') : 1));
    const acc = c.ab === 'eisern' ? 0 : clamp((72 - c.integ) / 70 + (c.ab === 'spieler' ? 0.3 : 0), 0, 0.95);
    if (rnd(S) < acc) { g.money -= amt; cm(S, c, amt, 'Bestechungsgeld: ' + g.name); led(S, g, 'Schmiergeld an Polizei', -amt, true); c.bribes[g.id] = (c.bribes[g.id] || 0) + amt; c.bribeN++; c.integ = Math.max(1, c.integ - 2); g.heat = clamp(g.heat - 4, 0, 100); g.copB = (g.copB || 0) + 1;
      const see = playerSeesGang(S, g.id); if (see) knowCop(S, c, 'spitzel');
      if (memOk(S, 'brb' + g.id, 6)) { memSet(S, 'brb' + g.id); log(S, { text: vary(S, 'brb', ['Ein Kuvert wechselt den Besitzer: ' + gname(g.id) + ' schmieren ' + copName(c) + ' (' + money$(amt) + ').', copName(c) + ' sieht bei den ' + gname(g.id) + ' künftig weg – für ' + money$(amt) + '.', 'Hinterzimmer, Revier ' + c.q + ': ' + gname(g.id) + ' kaufen sich ' + copName(c) + '.']), type: 'geheim', secret: true, color: '#64748b', gangs: [g.id], cop: c.id }); }
      copLog(S, c, 'Nimmt Geld (geheim).'); }
    else if (c.integ > 75 && rnd(S) < 0.4) { g.heat = clamp(g.heat + 8, 0, 100); c.rep = Math.min(1000, c.rep + 15); copLog(S, c, 'Lehnt Schmiergeld der ' + gname(g.id) + ' ab.'); if (memOk(S, 'brbno' + g.id, 15)) { memSet(S, 'brbno' + g.id); log(S, { text: copName(c) + ' (Revier ' + c.q + ') wirft einen Boten der ' + gname(g.id) + ' samt Geldumschlag aus dem Büro. Die Akte wird dicker.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cop: c.id }); } }
  });
  // Schießereien im Kriegsgebiet: Beamte selten verletzt, sehr selten getötet
  activeWars(S).forEach(w => { if (rnd(S) > 0.03) return; const pool = copsIn(S, w.q); if (!pool.length) return; const c = pick(S, pool); const gid = rnd(S) < 0.5 ? w.a : w.b; const g = S.gangs[gid]; if (!g || !g.alive) return;
    const killP = c.ab === 'schuetze' ? 0.05 : 0.22;
    if (rnd(S) < killP) copKilled(S, c, g, w); else { c.st = 'verletzt'; c.until = S.day + ri(S, 8, 30); c.wounds++; wrec(S, c, c.until - S.day, 'Im Dienst angeschossen'); c.rep = Math.min(1000, c.rep + 20); copLog(S, c, 'Bei einer Schießerei im ' + w.name + ' verletzt.'); log(S, { text: copName(c) + ' gerät ' + placeIn(S, w.q, gid) + ' zwischen die Fronten des ' + w.name + ' und wird angeschossen. Die Polizei zieht die Schrauben an.', type: 'polizei', color: '#3b82f6', gangs: [w.a, w.b], cop: c.id }); [w.a, w.b].forEach(i => { if (S.gangs[i]) S.gangs[i].heat = clamp(S.gangs[i].heat + 12, 0, 100); }); } });
  // Ersatz für ausgeschiedene Beamte
  QUARTER_LIST.forEach(q => { if (S.cops.filter(c => c.q === q && (c.st === 'dienst' || c.st === 'verletzt')).length < 2 && rnd(S) < 0.08) { const n = mkCop(S, q, { rep: ri(S, 20, 260) }); S.cops.push(n); } });
  if (S.cops.length > 90) S.cops = S.cops.filter(c => !(c.st === 'pension' && S.day - c.born > 200)).slice(-90);
  // Großfahndung nach Polizistenmord
  al.forEach(g => { if (!(g.copHunt > S.day)) return; if (rnd(S) < 0.5) { const n = Math.max(1, Math.round(g.members * 0.02)); g.members = Math.max(1, g.members - n); g.pend.push({ n, f: 'knast', by: -1, how: 'bei der Großfahndung festgenommen' }); } g.money = Math.round(g.money * 0.985); g.heat = Math.max(g.heat, 90); });
}
function copRaid(S, g, n, label) { if (!S.cops) return; let pool = copsIn(S, hqQ(S, g)); if (!pool.length) pool = S.cops.filter(c => c.st === 'dienst'); if (!pool.length) return; const c = pool.find(x => x.ab === 'sek') || pool.reduce((a, b) => b.rep > a.rep ? b : a);
  const l0 = copLvl(c); c.arrests += n; c.rep = Math.min(1000, c.rep + 8 + n * 1.5); copLog(S, c, 'Leitet ' + label + ' gegen die ' + gname(g.id) + ' – ' + n + ' Festnahmen.');
  if (copLvl(c) > l0 && copLvl(c) >= 4) log(S, { text: 'Beförderung im Präsidium: ' + copName(c) + ' (Revier ' + c.q + ') nach der ' + label + ' gegen die ' + gname(g.id) + '.', type: 'polizei', color: '#3b82f6', gangs: [g.id], cop: c.id });
  if (rnd(S) < 0.012 && c.ab !== 'schuetze') copKilled(S, c, g, null); }
function money$(n) { return (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' Mio. $' : Math.round(n).toLocaleString('de-DE') + ' $'); }
function copKilled(S, c, g, w) { c.dd = S.day; c.kg = g ? g.id : null;
  c.st = 'tot'; c.died = S.day; S.stats.copKills = (S.stats.copKills || 0) + 1; copLog(S, c, 'Im Dienst getötet.');
  const sold = chars(S).filter(x => x.gang === g.id && x.st === 'frei' && x.role === 'mitglied'); const killer = sold.length ? pick(S, sold) : null;
  if (killer) { killer.kills++; krec(S, killer, null, c, 'im Dienst erschossen'); bio(S, killer, 'Erschießt ' + copName(c) + '. Ab jetzt jagt ihn die ganze Stadt.'); killer.wanted = 5; if (rnd(S) < 0.5) killChar(S, killer, null, 'beim Zugriff des SEK erschossen'); else jail(S, killer, ri(S, 900, 1400), 'Polizistenmord'); c.killer = killer.id; }
  const n = Math.max(2, Math.round(g.members * rr(S, 0.12, 0.22))); g.members = Math.max(1, g.members - n); g.pend.push({ n, f: 'knast', by: -1, how: 'bei den Razzien nach dem Polizistenmord festgenommen' });
  const lts = chars(S).filter(x => x.gang === g.id && x.st === 'frei' && x.role === 'kader'); lts.slice(0, ri(S, 0, Math.min(2, lts.length))).forEach(l => jail(S, l, ri(S, 60, 200), 'Großrazzia nach Polizistenmord'));
  const seized = Math.round(g.money * 0.3); g.money -= seized; g.heat = 100; g.respect = clamp(g.respect - 8, 0, 100); g.copHunt = S.day + 30; g.ruf = Math.max(0, (g.ruf || 0) - 40);
  alive(S).forEach(o => { if (o.id !== g.id) { S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 12, -100, 100); } });
  S.cops.forEach(o => { if (o.st === 'dienst') o.integ = Math.min(99, o.integ + 6); });
  log(S, { text: copName(c) + ' (Revier ' + c.q + ') im Dienst erschossen – mutmaßlich von ' + (killer ? '„' + killer.nick + '“ (' + gname(g.id) + ')' : 'den ' + gname(g.id)) + '. Großrazzien in der ganzen Stadt: ' + n + ' Festnahmen, ' + money$(seized) + ' beschlagnahmt.', story: 'Die Stadt hält den Atem an. Hundertschaften durchkämmen jede Wohnung, jede Garage, jede Bar, die den ' + gname(g.id) + ' gehört. Selbst gekaufte Beamte machen jetzt Dienst nach Vorschrift. Wer jetzt noch mit ' + gname(g.id) + ' gesehen wird, wird mitgenommen.', type: 'polizei', color: '#3b82f6', gangs: [g.id], big: true, title: 'Polizistenmord', cid: killer ? killer.id : undefined, cop: c.id, war: w ? w.id : undefined, chaos: 25, prio: 3 });
}

/* ---------- v0.9: Einnahmen-Buchhaltung je Quelle (geheime Posten nur mit Einblick) ---------- */
function led(S, g, src, amt, hid) { if (PX && g && amt) PX.ledHook(S, g, src, amt); if (!g || !g.ledD || g.ledD.d !== S.day || !amt) return; const m = g.ledD.m; const e = m[src] || (m[src] = [0, hid ? 1 : 0]); e[0] += amt; }
function ledClose(S) { alive(S).forEach(g => { if (!g.ledD) return; const sum = Object.values(g.ledD.m).reduce((s, e) => s + e[0], 0); const rest = Math.round(g.money - (g._m0 || 0) - sum); if (Math.abs(rest) >= 50) led(S, g, rest > 0 ? 'Sonstige Einnahmen (Deals, Raub, Beute …)' : 'Sonstige Ausgaben (Käufe, Bestechung, Verluste …)', rest, true);
  g.ledH = (g.ledH || []).filter(x => x.d > S.day - 7); g.ledH.push(g.ledD); g.ledD = null; }); }
function ledger(S, g, days) { const out = {}; (g.ledH || []).filter(x => x.d > S.day - (days || 7)).forEach(x => Object.keys(x.m).forEach(k => { const e = out[k] || (out[k] = [0, x.m[k][1]]); e[0] += x.m[k][0]; })); return Object.keys(out).map(k => ({ src: k, amt: Math.round(out[k][0]), hid: !!out[k][1] })).filter(x => x.amt).sort((a, b) => b.amt - a.amt); }
/* ---------- v0.9: Spielstand-Migration (idempotent, ergänzt fehlende v0.9-Strukturen) ---------- */

/* ---------- v0.9 Berühmtheiten: Rapper, Sänger, DJs, Sportler, Schauspieler, Künstler ---------- */
const VIP_T = {
  rapper: { n: 'Rapper', nw: 'Rapperin', icon: 'mic-vocal', col: '#ff3ea5', sx: 0.3, ach: 'Hit gelandet', bon: 'Ansehen +, mehr Rekruten', likes: ['Block 404', 'Kings', 'Bluthände', 'Gleiswölfe'] },
  saenger: { n: 'Sänger', nw: 'Sängerin', icon: 'music', col: '#f9a8d4', sx: 1, ach: 'Nummer 1 der Charts', bon: 'Einnahmen kaum höher (Konzerte)', likes: ['VIP Syndicate', 'Saints', 'Cuervos', 'Kings', 'Kojoten'] },
  dj: { n: 'DJ', nw: 'DJ', icon: 'headphones', col: '#22d3ee', sx: 0, ach: 'Festival-Headliner', bon: 'Club-Einnahmen +, Respekt', likes: ['VIP Syndicate', 'Oni', 'Saints', 'Schatten Bande'] },
  sportler: { n: 'Sportler', nw: 'Sportlerin', icon: 'dumbbell', col: '#3cff8f', sx: 0.35, ach: 'Meistertitel', bon: 'Abwehr kaum höher, harte Rekruten', likes: ['Bluthände', 'Zaren', 'Docker', 'Block 404', 'Holzfäller'] },
  schauspiel: { n: 'Schauspieler', nw: 'Schauspielerin', icon: 'drama', col: '#ffc23d', sx: 0.5, ach: 'Filmpreis', bon: 'Gutes Image: Hitze sinkt', likes: ['VIP Syndicate', 'Capital Crime', 'Drachen', 'Cuervos'] },
  kunst: { n: 'Künstler', nw: 'Künstlerin', icon: 'brush', col: '#a855f7', sx: 0.5, ach: 'Große Ausstellung', bon: 'Geldwäsche über Kunst, Prestige', likes: ['Capital Crime', 'Schatten Bande', 'Drachen', 'Oni'] },
};
const VIP_K = Object.keys(VIP_T);
const VIP_NAMES = {
  rapper: { m: ['MC Betonherz', 'Kalle Kaputt', 'Yung Ghetto', 'Brudi Banger', 'Lil Plattenbau', 'Don Diss', 'Kaiser Kaos', 'Asphalt Ali', 'Flow Moritz', 'Big Bruno'], w: ['Queen Kobra', 'Lady Lautstark', 'Mira Molotow', 'Shirin Schrapnell', 'Nina Nachtschicht', 'Kitty Kaliber'] },
  saenger: { w: ['Lena Lavendel', 'Stella Starlight', 'Mona Mondschein', 'Carla Corazón', 'Ivy Ivory', 'Rosa Rubin', 'Bella Blau', 'Sina Seide', 'Jade Jasmin', 'Lou Lumière'], m: [] },
  dj: { m: ['DJ Neonfieber', 'DJ Subwoofer', 'Kollektiv Kassette', 'DJ Nachtfalter', 'DJ Kaltstart', 'Bassbaron', 'DJ Hafenkran', 'DJ Pixel', 'DJ Afterglow', 'DJ Tokyo Drift'], w: [] },
  sportler: { m: ['Boxer „Eisenfaust“ Kovač', 'Stürmer Dario Blitz', 'Kickboxer Kenji Mori', 'Ringer Igor Bär', 'Sprinter Ayo Okafor', 'Torwart Mats Mauer'], w: ['Boxerin „Gift“ Petrova', 'Läuferin Amara Wind', 'Kämpferin Yuki Sturm', 'Turnerin Lia Flick'] },
  schauspiel: { m: ['Max von Glanz', 'Rico Ramires', 'Jonas Leinwand', 'Leon Lichtspiel', 'Tobi Tatort'], w: ['Viktoria Velvet', 'Paula Premiere', 'Sophie Szene', 'Mei Lin Hoshi', 'Greta Gala'] },
  kunst: { m: ['Banksy-Bert', 'Pinsel-Paul', 'Graffiti-Gringo', 'Marmor-Mario', 'Neon-Nils'], w: ['Frida Farbe', 'Klara Kubus', 'Leni Leinwand', 'Yoko Ink', 'Zora Ziegel'] },
};
const VIP_ST = ['Unbekannt', 'Geheimtipp', 'Lokalgröße', 'Aufsteiger', 'Bekannt', 'Star', 'Großer Star', 'Superstar', 'Ikone', 'Legende'];
function vipLvl(v) { return clamp(Math.floor((v.fame || 0) / 100), 0, 9); }
function vipStufe(v) { return VIP_ST[vipLvl(v)]; }
function vipTyp(v) { const T = VIP_T[v.t]; return v.sex === 'w' ? T.nw : T.n; }
function vipLog(S, v, t) { v.log.push({ d: S.day, t }); if (v.log.length > 16) v.log.splice(1, 1); }
const VIPX = (root && root.NS_VIPX) || (typeof require === 'function' ? (function () { try { return require('./vipx.js'); } catch (e) { return null; } })() : null);
/* t47u: jeder Promi stammt aus dem festen Pool (eigener Name, Spitzname, Vorlieben, Abneigungen, eigenes Porträt) – nie doppelt, auch nicht nach dem Tod */
function vipFree(S, t) { const used = new Set((S.vips || []).map(v => v.name)); return VIPX && VIPX[t] ? VIPX[t].filter(x => !used.has(x.n)) : []; }
function mkVip(S, t, o) {
  o = o || {}; if (VIPX) { if (!vipFree(S, t).length) { const alt = VIP_K.filter(k => vipFree(S, k).length); if (!alt.length) return null; t = pick(S, alt); } }
  S.vipId = (S.vipId || 0) + 1; const T = VIP_T[t]; let sex = rnd(S) < T.sx ? 'w' : 'm'; let name, pn, px = null;
  if (VIPX) { const fr = vipFree(S, t); let fs = fr.filter(x => x.s === sex); if (!fs.length) fs = fr; px = pick(S, fs); name = px.n; sex = px.s; pn = px.p; }
  else { if (!VIP_NAMES[t][sex].length) sex = sex === 'w' ? 'm' : 'w'; const used = new Set((S.vips || []).map(v => v.name)); name = pick(S, VIP_NAMES[t][sex]); for (let i = 0; i < 12 && used.has(name); i++) name = pick(S, VIP_NAMES[t][sex]); if (used.has(name)) name += ' Jr.'; pn = S.vipId * 5 + ri(S, 0, 7); }
  const v = { id: S.vipId, name, t, sex, pg: 'VIP:' + t, pn, nick: px ? px.nick : null, mag: px ? px.mag : null, hasst: px ? px.hasst : null, arrests: 0, wounds: 0, look: 'vip' + S.vipId, fame: o.fame != null ? o.fame : Math.round(Math.pow(rnd(S), 1.4) * 520 + 60), age: ri(S, 19, 44), money: ri(S, 2, 30) * 10000,
    gang: -1, since: 0, likes: T.likes.slice(0, 2).concat([pick(S, T.likes.slice(2))]), hates: pick(S, Object.keys(TXT.HQ || {}).filter(k => !T.likes.includes(k))) || null, loyal: ri(S, 30, 80), greed: ri(S, 20, 90), ach: [], refused: {}, st: 'aktiv', log: [] };
  vipLog(S, v, vipTyp(v) + ', ' + v.age + ' Jahre – ' + vipStufe(v) + '.'); return v;
}
function vipsInit(S) { S.vips = []; S._vx = 1; VIP_K.forEach(t => { for (let i = 0; i < 4; i++) { const v = mkVip(S, t); if (v) S.vips.push(v); } }); }
function vipsOf(S, gid) { return (S.vips || []).filter(v => v.gang === gid && v.st === 'aktiv'); }
function vipBon(S, g, k) { return vipsOf(S, g.id).filter(v => v.t === k).length; }
function vipLogE(S, v, o) { return log(S, Object.assign({ type: 'promi', color: VIP_T[v.t].col, vip: v.id }, o)); }
function vipSign(S, v, g, how) {
  if (v.st !== 'aktiv' || ((v.foe || []).includes(g.id))) return false; /* t55u: nicht im Krankenhaus/Knast/Ausland, nicht bei verfeindeter Gang */
  { const aw = chars(S).filter(x => x.gang === g.id && x.st === 'frei' && x.role === 'mitglied'); const an = aw.find(x => x.rl === 'anwerber'); if (an) { rpAdd(an, 5); bio(S, an, 'Holt ' + v.name + ' zu den ' + g.name + '.'); } else if (aw.length) { const z = pick(S, aw); z.vipR = (z.vipR || 0) + 1; bio(S, z, 'Holt ' + v.name + ' zu den ' + g.name + '.'); } }
  const old = v.gang; v.gang = g.id; v.since = S.day; v.loyal = clamp(v.loyal + 10, 0, 100); g.respect = clamp(g.respect + 2 + vipLvl(v) * 0.6, 0, 100); g.ruf = (g.ruf || 0) + 6 + vipLvl(v) * 2;
  vipLog(S, v, (old >= 0 ? 'Wechselt von den ' + S.gangs[old].name + ' zu den ' : 'Unterschreibt bei den ') + g.name + (how ? ' (' + how + ')' : '') + '.'); S.stats.vipSign = (S.stats.vipSign || 0) + 1;
  const big = vipLvl(v) >= 6 && memOk(S, 'vipbig', 12); if (big) memSet(S, 'vipbig');
  vipLogE(S, v, { text: (old >= 0 ? 'Promi-Coup: ' + vipTyp(v) + ' ' + v.name + ' (' + vipStufe(v) + ') verlässt die ' + gname(old) + ' und läuft zu den ' + gname(g.id) + ' über.' : vary(S, 'vips', [vipTyp(v) + ' ' + v.name + ' zeigt sich ab sofort mit den ' + gname(g.id) + ' – ' + ({ rapper: 'Musikvideo im Revier', saenger: 'Gangfarben auf dem roten Teppich', dj: 'Residency im Club der Gang', sportler: 'Gang-Logo auf der Trainingsjacke', schauspiel: 'Premiere mit Leibwächtern der Gang', kunst: 'Wandbild im Revier' })[v.t] + '.', 'Neuer Star im Gefolge: ' + v.name + ' (' + vipTyp(v) + ', ' + vipStufe(v) + ') steht jetzt auf der Gehaltsliste der ' + gname(g.id) + '.', v.name + ' unterschreibt bei den ' + gname(g.id) + '. Offiziell: „Sponsoring“. Inoffiziell weiß jeder Bescheid.'])) + (how ? ' ' + how + '.' : ''),
    gangs: [g.id].concat(old >= 0 ? [old] : []), prio: 2, big, title: big ? 'Promi-Coup' : undefined, head: big ? v.name + ' wechselt zu den ' + g.name : undefined, story: big ? 'Paparazzi vor dem Hauptquartier, Fans in Gangfarben. Wer einen Star hat, hat die Stadt im Rücken – bis zum ersten Skandal.' : undefined });
  if (old >= 0) { addTen(S, old, g.id, 10); S.rel[old][g.id].op = clamp(S.rel[old][g.id].op - 10, -100, 100); }
}
function vipDaily(S) {
  if (!S.vips) vipsInit(S); const al = alive(S);
  S.vips.forEach(v => { if (v.st !== 'aktiv') return; const g = v.gang >= 0 ? S.gangs[v.gang] : null;
    if (v.fame < 300 && rnd(S) < 0.006 && v.money > 500) { v.items = v.items || []; const ks = Object.keys(CATALOG).filter(k => (CATALOG[k].cheap || CATALOG[k].mid) && CATALOG[k].price <= v.money * 0.3 && !v.items.some(x => CATALOG[x] && CATALOG[x].cat === CATALOG[k].cat)); if (ks.length) { const k = pick(S, ks), it = CATALOG[k]; cm(S, v, -it.price, 'Kauf: ' + it.name); v.items.push(k); iget(S, v, k, 'Gekauft'); vipLog(S, v, 'Kauft: ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $, ' + luxTier(it) + ').'); } }
    if (g && !g.alive) { vipLog(S, v, 'Die ' + g.name + ' gibt es nicht mehr – wieder frei.'); v.gang = -1; }
    // Ruhm wächst langsam, Gang-Größe färbt ab
    v.fame = clamp(v.fame + rr(S, -0.7, 0.75) + (g ? gLvl(g) * 0.06 : 0) - (v.fame > 700 ? 0.25 : 0), 0, 999);
    // Erfolge: Hit, Titel, Preis, Ausstellung
    if (rnd(S) < 0.004 + vipLvl(v) * 0.0003) { const T = VIP_T[v.t]; const pre = vipLvl(v); v.fame = clamp(v.fame + ri(S, 25, 70) * (v.fame > 750 ? 0.5 : 1), 0, 999); v.ach.push({ k: T.ach, d: S.day }); vipLog(S, v, T.ach + '!'); S.stats.vipAch = (S.stats.vipAch || 0) + 1;
      if (g) { g.respect = clamp(g.respect + 3, 0, 100); g.ruf = (g.ruf || 0) + 10; g.money += 8000 + vipLvl(v) * 2500; led(S, g, 'Promi-Erfolg: ' + v.name, 8000 + vipLvl(v) * 2500); }
      const what = { rapper: ['landet einen Hit: „' + pick(S, ['Beton & Gold', 'Blaulicht', 'Kein Zurück', 'Neonblut', 'Bruder', 'Asphaltkönig', 'Sirenen']) + '“ – Platz 1 im Stream'], saenger: ['stürmt mit „' + pick(S, ['Mitternachtsrot', 'Herz aus Glas', 'Stadt der Lichter', 'Corazón', 'Letzter Tanz']) + '“ an die Spitze der Charts'], dj: ['ist Headliner beim ' + pick(S, ['Hafen-Rave', 'Neon Nights Festival', 'Bunker-Open-Air', 'Strand-Elektro']) + ' – 40.000 Leute tanzen'], sportler: ['holt den ' + pick(S, ['Meistertitel', 'WM-Gürtel', 'Pokalsieg', 'Europameistertitel'])], schauspiel: ['gewinnt den ' + pick(S, ['Goldenen Bären', 'Filmpreis der Stadt', 'Publikumspreis', 'Kritikerpreis']) + ' für „' + pick(S, ['Neonkinder', 'Die Bande', 'Stadt ohne Gnade', 'Blutsbrüder']) + '“'], kunst: ['füllt mit der Ausstellung „' + pick(S, ['Beton & Seele', 'Grau ist bunt', 'Die Gang', 'Spray & Pray']) + '“ das Museum'] }[v.t][0];
      const big = vipLvl(v) >= 5 && memOk(S, 'vipach', 10); if (big) memSet(S, 'vipach');
      vipLogE(S, v, { text: vipTyp(v) + ' ' + v.name + ' ' + what + '.' + (g ? ' Die ' + gname(g.id) + ' feiern mit – und kassieren.' : ''), gangs: g ? [g.id] : [], prio: 2, big, title: big ? 'Hit gelandet' : undefined, head: big ? v.name + ': ' + T.ach + '!' : undefined, story: big ? 'Ganz oben angekommen. Und jeder in der Stadt weiß, wer in der ersten Reihe applaudiert hat.' : undefined });
      if (vipLvl(v) > pre) vipLog(S, v, 'Aufstieg: ' + vipStufe(v) + '.'); }
    // Skandal
    if (g && rnd(S) < 0.0025) { v.fame = Math.max(0, v.fame - ri(S, 30, 90)); g.heat = clamp(g.heat + 10, 0, 100); g.respect = clamp(g.respect - 2, 0, 100); vipLog(S, v, 'Skandal: Fotos mit Gangmitgliedern.'); S.stats.vipScandal = (S.stats.vipScandal || 0) + 1;
      vipLogE(S, v, { text: 'Skandal um ' + v.name + ': Fotos zeigen ' + (v.sex === 'w' ? 'die ' : 'den ') + vipTyp(v) + ' mit bewaffneten Leuten der ' + gname(g.id) + '. Sponsoren springen ab, die Polizei schaut genauer hin.', gangs: [g.id], prio: 2 }); }
    // Gage & Unzufriedenheit
    if (g && S.day % 10 === v.id % 10) { const fee = 1500 + vipLvl(v) * 1200; if (g.money > fee * 3) { g.money -= fee; led(S, g, 'Gage für ' + v.name, -fee, true); cm(S, v, fee, 'Gage: ' + g.name); } else { v.loyal -= 8; vipLog(S, v, 'Die Gage bleibt aus.'); } }
    if (g && v.loyal < 15 && rnd(S) < 0.05) { vipLog(S, v, 'Trennt sich von den ' + g.name + '.'); vipLogE(S, v, { text: v.name + ' kehrt den ' + gname(g.id) + ' den Rücken: „Ich bin Künstler' + (v.sex === 'w' ? 'in' : '') + ', kein Aushängeschild.“', gangs: [g.id], prio: 1 }); v.gang = -1; }
  });
  // Anwerbe-Wettstreit: starke Gangs werben um Promis
  if (rnd(S) < 0.08 && S.vips.some(x => x.st === 'aktiv')) { const v = pick(S, S.vips.filter(x => x.st === 'aktiv')); const cur = v.gang >= 0 ? S.gangs[v.gang] : null;
    const bid = al.filter(g => g.id !== v.gang && g.money > 25000 + vipLvl(v) * 8000 && gLvl(g) >= 2).map(g => { const gk = g.pkey || g.key; const offer = Math.round((10000 + vipLvl(v) * 9000) * rr(S, 0.8, 1.4) * (0.5 + T(g).gier / 200 + T(g).charisma / 200));
      const sc = gLvl(g) * 9 + (v.likes.includes(gk) ? 30 : 0) - (v.hates === gk ? 45 : 0) + offer / 2500 * (v.greed / 60) + T(g).charisma / 6 + rbo(g, 'anwerber') * 150 + rr(S, -10, 10); return { g, offer, sc }; }).filter(x => x.sc > 25).sort((a, b) => b.sc - a.sc);
    if (bid.length) { const top = bid[0]; const need = 55 + vipLvl(v) * 5 + (cur ? (v.loyal / 2 + gLvl(cur) * 6 + (v.likes.includes(cur.pkey || cur.key) ? 15 : 0)) : 0);
      if (bid.length >= 2 && bid[1].sc > need * 0.9 && memOk(S, 'vipwar', 8)) { memSet(S, 'vipwar'); addTen(S, bid[0].g.id, bid[1].g.id, 6); S.stats.vipWar = (S.stats.vipWar || 0) + 1; vipLogE(S, v, { text: 'Bieterkrieg um ' + v.name + ': Die ' + gname(bid[0].g.id) + ' und die ' + gname(bid[1].g.id) + ' überbieten sich gegenseitig.', gangs: [bid[0].g.id, bid[1].g.id], prio: 1 }); top.offer = Math.round(top.offer * 1.3); top.sc += 8; }
      if (top.sc >= need) { top.g.money -= top.offer; led(S, top.g, 'Promi-Vertrag: ' + v.name, -top.offer); cm(S, v, top.offer, 'Handgeld: ' + top.g.name); vipSign(S, v, top.g, top.offer >= 60000 ? 'Handgeld ' + top.offer.toLocaleString('de-DE') + ' $' : ''); }
      else { v.refused[top.g.id] = (v.refused[top.g.id] || 0) + 1; S.stats.vipNo = (S.stats.vipNo || 0) + 1; vipLog(S, v, 'Lehnt das Angebot der ' + top.g.name + ' ab.'); top.g.respect = clamp(top.g.respect - 1, 0, 100);
        if (vipLvl(v) >= 4 || rnd(S) < 0.35) vipLogE(S, v, { text: vary(S, 'vipno', [v.name + ' lässt die ' + gname(top.g.id) + ' abblitzen: „Nicht mal für ' + top.offer.toLocaleString('de-DE') + ' $.“', 'Abfuhr: ' + vipTyp(v) + ' ' + v.name + ' lehnt das Angebot der ' + gname(top.g.id) + ' ab' + (cur ? ' und bleibt bei den ' + gname(cur.id) : '') + '.', 'Die ' + gname(top.g.id) + ' wollten ' + v.name + ' – ' + (v.hates === (top.g.pkey || top.g.key) ? 'aber ' + v.name + ' kann sie nicht ausstehen.' : 'der Preis war zu niedrig.')]), gangs: [top.g.id].concat(cur ? [cur.id] : []), prio: 1 }); } } }
  // Newcomer
  if (S.day % 25 === 0 && S.vips.filter(v => v.st === 'aktiv' || v.st === 'knast' || v.st === 'verletzt').length < 30) { const v = mkVip(S, pick(S, VIP_K), { fame: ri(S, 30, 160) }); if (v) S.vips.push(v); if (v) vipLogE(S, v, { text: 'Neues Gesicht: ' + vipTyp(v) + ' ' + v.name + ' taucht in der Szene auf. Die Gangs werden aufmerksam.', prio: 1 }); }
  vipFate(S);
  // Effekte für die Gangs
  al.forEach(g => { const vs = vipsOf(S, g.id); if (!vs.length) return; vs.forEach(v => { const L = vipLvl(v) / 9;
    if (v.t === 'rapper') { g.respect = clamp(g.respect + 0.04 + L * 0.06, 0, 100); if (rnd(S) < 0.03 + L * 0.03 && g.members < gCap(g)) g.members++; }
    if (v.t === 'saenger' || v.t === 'dj') { const b = Math.round((g.income || 0) * (v.t === 'dj' && hasBiz(g, 'club') ? 0.004 : 0.003) * (1 + L)); if (b > 0) { g.money += b; led(S, g, 'Promi-Einnahmen: ' + v.name, b); } }
    if (v.t === 'sportler' && rnd(S) < 0.02 + L * 0.02 && g.members < gCap(g)) g.members++;
    if (v.t === 'schauspiel') g.heat = clamp(g.heat - 0.15 - L * 0.2, 0, 100);
    if (v.t === 'kunst') { g.heat = clamp(g.heat - 0.08, 0, 100); g.prestige = (g.prestige || 0) + 0.2; } }); });
}
/* ---------- v0.9 t47u: Promis können sterben und in den Knast kommen – selten, glaubwürdig, nach Typ ---------- */
const VFATE = { rapper: { g: 1.0, n: 1.0, j: 1.3 }, dj: { g: 0.45, n: 1.4, j: 0.9 }, sportler: { g: 0.3, n: 0.7, j: 1.0 }, saenger: { g: 0.22, n: 0.9, j: 0.7 }, schauspiel: { g: 0.07, n: 0.8, j: 0.8 }, kunst: { g: 0.06, n: 0.8, j: 1.0 } };
const VJAIL = [
  { k: 'steuer', n: 'Steuerhinterziehung', t: ['saenger', 'schauspiel', 'sportler', 'dj', 'rapper', 'kunst'], w: 3, d: [40, 120], kau: 4, txt: 'Steuerfahnder durchsuchen die Villa von {V}: Millionen am Fiskus vorbei, Briefkastenfirmen in der Karibik.' },
  { k: 'waesche', n: 'Geldwäsche für eine Gang', t: ['rapper', 'dj', 'kunst', 'saenger', 'schauspiel'], w: 3, gang: 1, d: [45, 140], kau: 5, txt: '{V} soll über Konzerte und Firmen Geld der {G} gewaschen haben. Die Konten sind eingefroren.' },
  { k: 'drogen', n: 'Drogenbesitz', t: ['rapper', 'dj', 'saenger', 'schauspiel'], w: 3, d: [12, 45], kau: 1, txt: 'Razzia nach der Aftershow-Party: Bei {V} findet die Polizei Kokain in der Garderobe.' },
  { k: 'alk', n: 'Trunkenheit am Steuer & Fahrerflucht', t: ['sportler', 'rapper', 'schauspiel', 'saenger', 'dj'], w: 2, d: [15, 50], kau: 1, txt: '{V} rammt mit 2,1 Promille einen geparkten Wagen und fährt davon. Die Dashcam eines Taxis kennt das Kennzeichen.' },
  { k: 'kv', n: 'Körperverletzung nach Clubstreit', t: ['rapper', 'sportler', 'dj'], w: 3, d: [20, 70], kau: 2, txt: 'Schlägerei vor dem Club: {V} schlägt einem Türsteher den Kiefer kaputt. Videos davon laufen die ganze Nacht.' },
  { k: 'wette', n: 'Wettbetrug & Spielmanipulation', t: ['sportler'], w: 5, gang: 0.6, d: [40, 120], kau: 4, txt: 'Verschobene Spiele, Absprachen per Wegwerfhandy: {V} soll für ein Wettsyndikat{GX} manipuliert haben.' },
  { k: 'faelsch', n: 'Kunstfälschung & Hehlerei', t: ['kunst'], w: 6, gang: 0.5, d: [40, 130], kau: 3, txt: 'Die „Neuentdeckung“ in der Galerie war eine Fälschung. {V} soll außerdem gestohlene Bilder weiterverkauft haben{GX}.' },
  { k: 'versich', n: 'Versicherungsbetrug', t: ['schauspiel', 'sportler', 'kunst', 'saenger'], w: 2, d: [25, 80], kau: 3, txt: 'Der „gestohlene“ Sportwagen von {V} steht in einer Scheune vor der Stadt. Die Versicherung zahlt nicht – der Staatsanwalt schon.' },
  { k: 'meineid', n: 'Meineid / Falschaussage für eine Gang', t: ['schauspiel', 'saenger', 'rapper', 'sportler', 'dj', 'kunst'], w: 2, gang: 1, d: [30, 90], kau: 3, txt: '{V} hat vor Gericht ein falsches Alibi für einen Mann der {G} geliefert. Ein Chatverlauf beweist es.' },
  { k: 'waffe', n: 'Illegaler Waffenbesitz', t: ['rapper'], w: 5, d: [25, 80], kau: 2, txt: 'Polizeikontrolle nach dem Videodreh: Im Handschuhfach von {V} liegt eine geladene Pistole.' },
];
const VDEATH_N = [
  { k: 'od', n: 'Überdosis', t: { rapper: 3, dj: 4, saenger: 3, schauspiel: 2, kunst: 2, sportler: 0.5 }, txt: '{V} wird nach einer Party leblos in einer Hotelsuite gefunden. Überdosis, sagen die Sanitäter.' },
  { k: 'auto', n: 'Autounfall (Raserei)', t: { rapper: 3, sportler: 3, dj: 2, schauspiel: 2, saenger: 1, kunst: 1 }, txt: 'Mit über 200 km/h auf der Stadtautobahn: Der Sportwagen von {V} prallt gegen einen Brückenpfeiler.' },
  { k: 'herz', n: 'Herzversagen nach Exzess', t: { dj: 3, saenger: 2, schauspiel: 2, kunst: 2, rapper: 1, sportler: 1 }, txt: 'Drei Tage ohne Schlaf, Aufputschmittel, ein Afterhour-Set zu viel: {V} bricht zusammen. Das Herz macht nicht mehr mit.' },
  { k: 'sturz', n: 'Absturz vom Hotelbalkon', t: { rapper: 1, saenger: 1, schauspiel: 1, kunst: 2, dj: 1, sportler: 0.5 }, txt: '{V} stürzt nach einer Feier vom Balkon eines Hotels. Die Polizei schließt Fremdeinwirkung vorerst aus.' },
];
const VDEATH_G = {
  rapper: ['Drive-by nach einem Diss-Track gegen die {K}', 'Vor dem Studio niedergeschossen – Racheakt der {K}', 'Kugelhagel beim Videodreh im Revier der {G}'],
  dj: ['Beim Set im Club der {G} von Schüssen der {K} getroffen', 'Im Kreuzfeuer vor dem Club – die {K} meinten die Türsteher'],
  sportler: ['Vor der Trainingshalle angeschossen – Rache der {K} für verlorene Wetten', 'In der Kampfsportschule der {G} von Männern der {K} überfallen'],
  saenger: ['Beim Auftritt in einer Bar der {G} vom Querschläger getroffen', 'Im Konvoi der {G} in einen Hinterhalt der {K} geraten'],
  schauspiel: ['Als Gast der {G} in einen Hinterhalt der {K} geraten'],
  kunst: ['Bei der Vernissage in der Galerie der {G} ins Kreuzfeuer der {K} geraten'],
};
function vipCtx(S, g) { const cs = g ? S.cells.filter(c => c.owner === g.id) : []; const cl = cs.filter(c => c.type === 'club' || c.type === 'bar'); const c = cl.length ? pick(S, cl) : cs.length ? pick(S, cs) : null; return c ? { at: [c.x, c.y], l: poiName(c) + ' (' + c.q + ')' } : { l: g && g.alive ? hqQ(S, g) : '' }; }
function vipInteg(S) { const cs = (S.cops || []).filter(c => c.st !== 'tot' && c.st !== 'pension' && c.integ != null); return cs.length ? cs.reduce((a, c) => a + c.integ, 0) / cs.length : 50; }
function vipKill(S, v, how, kg, L, kind) { const g = v.gang >= 0 ? S.gangs[v.gang] : null; const lvl = vipLvl(v);
  v.st = 'tot'; v.dd = S.day; v.dk = kind; v.dhow = how; v.kg = kg != null ? kg : null; v.dg = v.gang; recOf(v).t = { d: S.day, how, kind, kg: v.kg, g: v.gang, at: L && L.at, l: L && L.l };
  vipLog(S, v, '† ' + how + '.'); S.stats.vipDead = (S.stats.vipDead || 0) + 1; S.stats['vipDead_' + kind] = (S.stats['vipDead_' + kind] || 0) + 1;
  const T = vipTyp(v); const age = v.age + Math.floor(S.day / 365);
  const head = kind === 'gewalt' ? (v.name + ' erschossen!') : (v.name + ' ist tot');
  vipLogE(S, v, { text: (kind === 'gewalt' ? 'Promi-Mord: ' + T + ' ' + v.name + ' (' + age + ') ist tot – ' + how + '.' + (g ? ' Die ' + gname(g.id) + ' schwören Rache.' : '') : 'Die Stadt trauert: ' + T + ' ' + v.name + ' (' + age + ') ist tot – ' + how + '.'),
    gangs: [v.gang, kg].filter(x => x != null && x >= 0), prio: 2, big: lvl >= 3 || kind === 'gewalt', title: kind === 'gewalt' ? 'Promi-Mord' : 'Trauer', head, cell: L && L.at ? L.at : undefined, color: '#e5e7eb',
    story: kind === 'gewalt' ? 'Blumen, Kerzen, Fans in ' + (g ? 'den Farben der ' + g.name : 'Schwarz') + ' vor ' + (L && L.l ? L.l : 'dem Tatort') + '. Die Mordkommission ermittelt mit Hochdruck' + (kg != null ? ', und alle Spuren führen zu den ' + gname(kg) : '') + '. „' + (v.nick || v.name) + '“ wurde ' + age + '.' : 'Fans legen Blumen nieder, die Radiosender spielen die Hits rauf und runter. ' + (v.nick ? '„' + v.nick + '“' : v.name) + ' wurde ' + age + ' Jahre alt.' });
  if (kg != null && S.gangs[kg]) { const K = S.gangs[kg]; K.heat = clamp(K.heat + 15, 0, 100);
    log(S, { text: 'Die Polizei richtet eine Sonderkommission „' + (v.nick || v.name) + '“ ein. Razzien in den Clubs der ' + gname(kg) + '.', type: 'polizei', color: '#3b82f6', gangs: [kg], prio: 1 }); }
  if (g && g.alive) { g.respect = clamp(g.respect - 2, 0, 100);
    if (kg != null && S.gangs[kg] && S.gangs[kg].alive && kg !== g.id) { addTen(S, g.id, kg, 25); S.rel[g.id][kg].op = clamp(S.rel[g.id][kg].op - 30, -100, 100); grv(S, g.id, kg, 'promi', 'Mord an ' + T + ' ' + v.name, 25);
      if (!warBetween(S, g.id, kg) && lvl >= 5 && rnd(S) < 0.4) { const w = startWar(S, g.id, kg, 'Mord an ' + T + ' ' + v.name, 2, [], { story: 'Die ' + gname(g.id) + ' tragen ' + v.name + ' zu Grabe – und erklären den ' + gname(kg) + ' noch am Friedhof den Krieg.' }); if (w) { w.rk = 'promi'; S.stats.vipWar2 = (S.stats.vipWar2 || 0) + 1; } } }
    chainDec(S, 'promi_trauer', 1, { v: v.id, g: g.id, kg }); }
  v.gang = -1; }
function vipJail(S, v, J) { const g = v.gang >= 0 ? S.gangs[v.gang] : null; const days = ri(S, J.d[0], J.d[1]); const kau = Math.round((J.kau * 15000 + vipLvl(v) * 6000) / 1000) * 1000;
  v.st = 'knast'; v.until = S.day + days; v.kau = kau; v.jk = J.k; v.arrests = (v.arrests || 0) + 1; const lost = ri(S, 30, 90); v.fame = Math.max(0, v.fame - lost); v.knick = S.day;
  const cop = (S.cops || []).filter(c => c.st !== 'tot' && c.st !== 'pension' && c.integ >= 50); const cp = cop.length ? pick(S, cop) : null; if (cp) { cp.rep = Math.min(1000, cp.rep + 6); copLog(S, cp, 'Nimmt ' + v.name + ' fest (' + J.n + ').'); }
  recPush(v, 'j', { d: S.day, why: J.n, days, cop: cp ? cp.id : null, out: null, kau }); vipLog(S, v, 'Festgenommen: ' + J.n + ' – ' + days + ' Tage, Kaution ' + kau.toLocaleString('de-DE') + ' $.');
  S.stats.vipJail = (S.stats.vipJail || 0) + 1; S.stats['vipJail_' + J.k] = (S.stats['vipJail_' + J.k] || 0) + 1;
  const txt = J.txt.replace('{V}', vipTyp(v) + ' ' + v.name).replace('{G}', g ? g.name : 'Unterwelt').replace('{GX}', g ? ' – mit Kontakten zu den ' + g.name : '');
  vipLogE(S, v, { text: 'Promi in Haft: ' + txt + ' ' + days + ' Tage' + (kau ? ', Kaution ' + kau.toLocaleString('de-DE') + ' $' : '') + '.', gangs: g ? [g.id] : [], prio: 2, big: vipLvl(v) >= 4, title: 'Promi verhaftet', head: v.name + ' in Handschellen', story: 'Blitzlichtgewitter vor dem Präsidium. ' + (v.nick ? '„' + v.nick + '“' : v.name) + ' verbirgt das Gesicht unter der Jacke. Sponsoren kündigen, die Fans streiten im Netz.' + (g ? ' Die ' + g.name + ' verlieren ihr Aushängeschild – vorerst.' : '') });
  if (g) { g.heat = clamp(g.heat + (J.gang ? 10 : 4), 0, 100); if (g.money > kau * 3 && v.loyal > 40 && rnd(S) < 0.55) { v.bail = S.day + ri(S, 2, 6); } } }
function vipFate(S) { const integ = vipInteg(S); vipStateDaily(S);
  S.vips.forEach(v => { const F = VFATE[v.t] || VFATE.kunst; const g = v.gang >= 0 ? S.gangs[v.gang] : null;
    if (v.st === 'knast') { const r = recOf(v).j; const e = r[r.length - 1];
      if (v.bail && S.day >= v.bail && g && g.alive && g.money > v.kau) { g.money -= v.kau; led(S, g, 'Kaution für ' + v.name, -v.kau, true); g.heat = clamp(g.heat + 3, 0, 100); v.st = 'aktiv'; v.bail = null; if (e) { e.out = 'Kaution'; e.end = S.day; } vipLog(S, v, 'Kaution bezahlt von den ' + g.name + '.'); v.loyal = clamp(v.loyal + 12, 0, 100); v.cb = S.day + ri(S, 25, 70);
        vipLogE(S, v, { text: 'Die ' + gname(g.id) + ' zahlen ' + v.kau.toLocaleString('de-DE') + ' $ Kaution für ' + v.name + '. Vor dem Gefängnis wartet eine Limousine in Gangfarben.', gangs: [g.id], prio: 1 }); }
      else if (S.day >= v.until) { v.st = 'aktiv'; if (e) { e.out = 'Haft verbüßt'; e.end = S.day; } vipLog(S, v, 'Wieder frei nach ' + (S.day - (e ? e.d : S.day)) + ' Tagen.'); v.cb = S.day + ri(S, 20, 60); vipLogE(S, v, { text: vipTyp(v) + ' ' + v.name + ' ist wieder auf freiem Fuß. Die Karriere liegt in Trümmern – oder kommt das Comeback?', gangs: g ? [g.id] : [], prio: 1 }); }
      return; }
    if (v.st === 'verletzt') { if (S.day >= v.until) { v.st = 'aktiv'; vipLog(S, v, 'Aus dem Krankenhaus entlassen.'); } return; }
    if (v.st !== 'aktiv') return;
    if (v.cb && S.day >= v.cb) { if (rnd(S) < 0.5) { const up = ri(S, 40, 95); v.fame = clamp(v.fame + up, 0, 999); vipLog(S, v, 'Comeback!'); S.stats.vipComeback = (S.stats.vipComeback || 0) + 1; vipLogE(S, v, { text: 'Comeback: ' + v.name + ' meldet sich nach der Haft zurück – ' + ({ rapper: 'das Knast-Album geht durch die Decke', saenger: 'mit einer Ballade über die Zelle', dj: 'mit einem ausverkauften „Freiheit“-Rave', sportler: 'mit einem Sieg im ersten Wettkampf', schauspiel: 'mit der Hauptrolle in einem Gefängnisdrama', kunst: 'mit einer Ausstellung aus Zeichnungen der Haftzeit' })[v.t] + '.', gangs: g ? [g.id] : [], prio: 1 }); } v.cb = null; }
    // Gewalt: nur mit Gang-Bindung im Krieg (Kollateral, Anschlag, Racheakt)
    if (g && g.alive) { const ws = warsOf(S, g.id); let p = 0; let foe = null;
      if (ws.length) { const w = ws[0]; foe = w.A.includes(g.id) ? w.b : w.a; if (w.B.includes(g.id)) foe = w.a; p = 0.014 * F.g * (0.5 + 0.35 * (w.lvl || 1)); }
      if (!foe && v.t === 'rapper') { const h = alive(S).filter(o => o.id !== g.id && S.rel[o.id][g.id].op <= -60); if (h.length) { foe = pick(S, h).id; p = 0.0005; } }
      if (foe != null && S.gangs[foe] && rnd(S) < p) { const L = vipCtx(S, g); const how = pick(S, VDEATH_G[v.t] || VDEATH_G.kunst).replace('{K}', S.gangs[foe].name).replace('{G}', g.name); S.stats.vipHit = (S.stats.vipHit || 0) + 1;
        if (rnd(S) < 0.55) { vipKill(S, v, how, foe, L, 'gewalt'); return; }
        const days = ri(S, 8, 28); v.st = 'verletzt'; v.until = S.day + days; v.wounds = (v.wounds || 0) + 1; v.fame = clamp(v.fame + 15, 0, 999); recPush(v, 'w', { d: S.day, days, sev: days <= 12 ? 'mittel' : 'schwer', by: foe, why: how.replace(/niedergeschossen|erschossen/, 'angeschossen'), w: ctxWar(S, null, g.id, foe), at: L.at, l: L.l }); S.stats.vipWound = (S.stats.vipWound || 0) + 1;
        addTen(S, g.id, foe, 12); grv(S, g.id, foe, 'anschlag', 'Anschlag auf ' + v.name, 12); S.gangs[foe].heat = clamp(S.gangs[foe].heat + 6, 0, 100);
        vipLogE(S, v, { text: vipTyp(v) + ' ' + v.name + ' angeschossen: ' + how + '. Notoperation, Zustand stabil. Die ' + gname(g.id) + ' sinnen auf Rache.', gangs: [g.id, foe], prio: 2, big: vipLvl(v) >= 5, title: 'Promi angeschossen', head: v.name + ' niedergeschossen!', cell: L.at, story: 'Polizeiband, Blaulicht, Fans in Tränen vor der Notaufnahme. Die Ermittler sprechen von einem gezielten Angriff im Krieg der ' + g.name + ' gegen die ' + S.gangs[foe].name + '.' }); return; } }
    // natürliche Ursachen – selten
    const pn = 0.00014 * F.n * (1 + ((v.greed || 50) - 50) / 120) * (v.knick && S.day - v.knick < 90 ? 1.6 : 1) * (v.fame > 600 ? 1.3 : 1);
    if (rnd(S) < pn) { const L0 = VDEATH_N.map(x => [x, x.t[v.t] || 1]); let r = rnd(S) * L0.reduce((a, x) => a + x[1], 0), D = L0[0][0]; for (const [x, w0] of L0) { r -= w0; if (r <= 0) { D = x; break; } }
      vipLogE(S, v, { text: D.txt.replace('{V}', vipTyp(v) + ' ' + v.name), gangs: g ? [g.id] : [], prio: 1 }); vipKill(S, v, D.n, null, { l: '' }, 'natur'); return; }
    // Verhaftung: Gang-Nähe, Skandale, Integrität der Polizei, Hitze der Gang
    const pj = 0.00055 /* v2.0: 0,0007 → 0,00055, weil Gang-Hitze durch mehr Groll/Kriege höher liegt */ * F.j * (g ? 1.5 + g.heat / 70 : 0.7) * ((v.log || []).some(l => /Skandal/.test(l.t) && S.day - l.d < 90) ? 1.8 : 1) * (0.5 + integ / 100) * (v.jk ? 1.3 : 1);
    if (rnd(S) < pj) { const Js = VJAIL.filter(J => J.t.includes(v.t) && (!J.gang || g || J.gang < 1)); let tot = Js.reduce((a, J) => a + J.w * (J.gang && g ? 1.5 : 1), 0), r = rnd(S) * tot, J = Js[0]; for (const x of Js) { r -= x.w * (x.gang && g ? 1.5 : 1); if (r <= 0) { J = x; break; } } vipJail(S, v, J); }
  }); }
function vipMigrate47(S) { if (S._vx || !VIPX || !S.vips) return; S._vx = 1; S.vips.forEach(v => { let e = (VIPX[v.t] || []).find(x => x.n === v.name);
    if (!e) { const fr = vipFree(S, v.t); e = fr.find(x => x.s === v.sex) || fr[0]; if (e) { vipLog(S, v, 'Nennt sich ab sofort ' + e.n + '.'); v.name = e.n; } }
    if (e) { v.pn = e.p; v.sex = e.s; v.nick = e.nick; v.mag = e.mag; v.hasst = e.hasst; } v.arrests = v.arrests || 0; v.wounds = v.wounds || 0; }); }
function luxMigrate(S) { if (S.luxV >= 2) return; S.luxV = 2; let n = 0; Object.values(S.ch || {}).forEach(c => { if (c.st === 'tot' || c.gang < 0 || c.role === 'boss' || (c.items || []).length) return; if (rnd(S) < 0.8) { luxStarter(S, c, ri(S, 1, 2)); n++; } }); S.stats = S.stats || {}; S.stats.luxMig = n; }
function migrate9(S) { bizMigrate(S); luxMigrate(S); stufenMigrate(S); if (S.events) S.events = S.events.filter(e => e.type !== 'abwaegung'); if (S.city) delete S.city.blackout; /* v0.9: Stromausfall-Mechanik entfernt */ if (!S._recV) { S._recV = 1; recMigrate(S, 'Vor Version 0.9 erworben'); }
  if (S.v === 7 || S.v === 8) S.gangs.forEach(a => S.gangs.forEach(b => { const r = S.rel[a.id] && S.rel[a.id][b.id]; if (r && r.al === 3) r.al = 5; }));
  S.gangs.forEach(g => { if (g.name === 'Schatten Bande' || g.key === 'Schatten Bande') { g.color = '#8e9ab0'; g.glow = '#cdd5e4'; } if (g.alive && g.ruf == null) g.ruf = rufTarget(S, g); });
  if (!S.cops) copsInit(S); if (!S.vips) vipsInit(S); vipMigrate47(S); trophMerge(S); if (!S.player.known) S.player.known = { cop: {}, ch: {}, inc: {}, g: {} };
  if (!S._roleV) rolesMigrate(S);
  if (!S._pstV) pstInit(S); if (!S.evt) evInit(S);
  if (!S._wevV) wevMigrate(S); /* v0.9 t42u: Kriegsverlauf aus Ticker nachtragen */
  S.v = 9; return S;
}
/* v2.0: alte Spielstände (26 Zeilen) auf die erweiterte Karte heben – Tannengrund oben, Glutwüste unten, zwei neue Gangs */
function mapShift(o, seen) { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  if (Array.isArray(o)) { o.forEach(v => mapShift(v, seen)); return; }
  const isI = v => typeof v === 'number' && Number.isInteger(v); const inX = v => isI(v) && v >= 0 && v < W, inY = v => isI(v) && v >= 0 && v < H0;
  if (inX(o.x) && inY(o.y)) o.y += NY;
  [['hx', 'hy'], ['tx', 'ty'], ['dx', 'dy']].forEach(([a, b]) => { if (inX(o[a]) && inY(o[b])) o[b] += NY; });
  for (const k of Object.keys(o)) { const v = o[k]; if (k === 'cells') continue;
    if ((k === 'cell' || k === 'hq' || k === 'at' || k === 'c') && Array.isArray(v) && v.length === 2 && inX(v[0]) && inY(v[1])) { v[1] += NY; continue; }
    if (k === 'P' && Array.isArray(v) && v.length && v.every(p => Array.isArray(p) && p.length === 2 && isI(p[1]))) { v.forEach(p => { p[1] += NY; }); continue; }
    mapShift(v, seen); } }
function mapMigrate(S) { if (!S || !Array.isArray(S.cells) || S.cells.length !== W * H0) return false;
  mapShift(S, new Set([S.cells]));
  const N = newGame(S.seed >>> 0); const old = S.cells, cells = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (y >= NY && y < NY + H0) { const c = old[(y - NY) * W + x]; c.y = y; cells.push(c); continue; }
    const n = N.cells[y * W + x]; const c = { x, y, type: n.type, owner: -1, heat: 0, hot: -99, drug: 0 }; if (n.q) c.q = n.q; if (n.poi && n.hqi == null) c.poi = Object.assign({}, n.poi); cells.push(c); }
  S.cells = cells; S.H = H; S.mood = S.mood || {}; [NORD_Q, SUED_Q].forEach(q => { if (S.mood[q] == null) S.mood[q] = 50; });
  GANG_DEFS.slice(13).forEach(d => { if (S.gangs.some(g => g.key === d.name || g.name === d.name)) return;
    const hq = hqSpot(S, GANG_HOME[d.name], d.hq); const g = addGang(S, d, hq[0], hq[1], { members: 18 + ri(S, 0, 10) + ((d.bonus || {}).members || 0), money: 12000 + ri(S, 0, 8000) + ((d.bonus || {}).money || 0) }); g.born = 1;
    const want = 8 + ri(S, 0, 3); let front = [[hq[0], hq[1]]]; let n = 0; const seen = {};
    while (front.length && n < want) { const [x, y] = front.shift(); const k = x + ',' + y; if (seen[k]) continue; seen[k] = 1; const c = cell(S, x, y); if (!c || !capturable(c) || (c.owner !== -1 && c.owner !== g.id)) continue; if (c.owner === -1) { c.owner = g.id; n++; } neigh(S, c).forEach(nb => front.push([nb.x, nb.y])); }
    S.gangs.forEach(o => { if (o.id !== g.id) { S.rel[g.id][o.id].op = S.rel[o.id][g.id].op = ri(S, -25, 20); S.rel[g.id][o.id].trust = S.rel[o.id][g.id].trust = ri(S, 20, 45); } });
    const h = TXT.HQ && TXT.HQ[g.key]; const c = cell(S, hq[0], hq[1]); if (h && c && c.hqi == null) { S.hqb = S.hqb || []; c.hqi = S.hqb.length; S.hqb.push({ gk: g.key, x: c.x, y: c.y, lvl: 1, orig: g.id, dmg: 0, lost: 0 }); c.poi = { k: h.k, n: h.name, at: h.at, st: (TXT.STREETS[c.q || quarterOf(c.x, c.y)] || ['Hauptstraße'])[0], no: 1 }; c.owner = g.id; }
    const rel = (key, op) => { const o = S.gangs.find(x => x.key === key && x.alive); if (o) setRel2(S, g.id, o.id, op); };
    if (d.name === 'Holzfäller') { rel('Kings', -30); rel('Zaren', 15); } else { rel('Cuervos', -30); rel('Gleiswölfe', 15); }
    log(S, { text: 'Die Stadt wächst: ' + gname(g.id) + ' melden sich ' + (d.name === 'Holzfäller' ? 'aus dem Tannengrund im Norden' : 'aus der Glutwüste im Süden') + ' – eine neue Macht am Stadtrand.', type: 'event', color: d.color, gangs: [g.id], big: true, title: 'Neue Gang', cid: g.leader.cid }); });
  try { syncWorld(S); } catch (e) { }
  return true; }
/* v2.0.1: Spielstände mit der alten Randlage (Wüste/Wald zwischen den Vierteln) auf die zusammenhängende Karte umbauen.
   Felder, die Rand werden, verlieren Besitz; benannte Orte ziehen ins eigene Viertel um, Geschäfte auf ein anderes Gang-Feld;
   jede Gang bekommt so viele neue Stadtfelder direkt an ihrem Gebiet zurück, wie sie an den Rand verloren hat. */
function layoutMigrate(S, N) { if (!S || !Array.isArray(S.cells) || S.cells.length !== W * H || S.mapV >= 2) return false;
  N = N || newGame(S.seed >>> 0); const lost = {}, lostPoi = [], lostBiz = [], fresh = []; let toRim = 0;
  const hqCell = {}; S.gangs.forEach(g => { if (g.hq) hqCell[g.hq[0] + ',' + g.hq[1]] = 1; });
  const names = {}, motifs = {};
  S.cells.forEach((o, i) => { const n = N.cells[i]; const ow = o.type === 'wald', nw = n.type === 'wald'; o.q = n.q || quarterOf(o.x, o.y);
    if (!ow && nw) { if (o.hqi != null || hqCell[o.x + ',' + o.y] || o.type === 'meer' || o.type === 'fluss' || o.type === 'bruecke') return;
      if (o.owner >= 0) lost[o.owner] = (lost[o.owner] || 0) + 1;
      S.gangs.forEach(g => { (g.biz || []).forEach(b => { if (b.x === o.x && b.y === o.y) lostBiz.push([g, b]); }); });
      if (o.poi && !o.poi.blk) lostPoi.push({ poi: o.poi, q: o.q, t: o.type });
      o.type = 'wald'; o.owner = -1; delete o.poi; o.heat = 0; o.drug = 0; toRim++; return; } });
  /* erst danach freie Motive/Namen zählen: was zum Rand wurde, gibt sein Motiv frei */
  S.cells.forEach(c => { if (c.poi) { names[c.poi.n] = 1; motifs[c.poi.k] = 1; } }); lostPoi.forEach(L => { names[L.poi.n] = 1; });
  S.cells.forEach((o, i) => { const n = N.cells[i]; const ow = o.type === 'wald', nw = n.type === 'wald';
    if (ow && !nw && n.type !== 'meer' && n.type !== 'fluss') { o.type = n.type; o.owner = -1; o.heat = 0; o.drug = 0; delete o.poi;
      if (n.poi && n.hqi == null) { const p = Object.assign({}, n.poi); if (p.blk ? !motifs[p.k] : !names[p.n]) { o.poi = p; names[p.n] = 1; motifs[p.k] = 1; } }
      if (!o.poi) { const st = (TXT.STREETS[o.q] || ['Hauptstraße']); const str = st[(o.x * 7 + o.y * 3) % st.length]; let no = 1 + (o.x * 13 + o.y * 7) % 99; while (names[str + ' ' + no]) no++; o.poi = { k: 'blk', blk: 1, n: str + ' ' + no, st: str, no }; names[o.poi.n] = 1;
        if (BLKD) { const g = BLK_GRP[o.type]; const same = t => g === 'strasse' ? (t[2] === 'wohn' || t[2] === 'markt' || t[2] === 'club') : t[2] === g; const fnd = f => (BLKD.tiles[o.q] || []).find(t => !motifs[t[0]] && f(t)) || Object.keys(BLKD.tiles).map(q => BLKD.tiles[q].find(t => !motifs[t[0]] && f(t))).find(Boolean); const stf = t => t[2] === 'wohn' || t[2] === 'markt' || t[2] === 'club';
          let t = g && fnd(same); if (g && !t) { t = fnd(stf); if (t) o.type = 'wohn'; }
          if (t) { motifs[t[0]] = 1; const nm = t[1] + ' ' + o.poi.n; o.poi = { k: t[0], blk: 1, img: 1, typ: t[1], n: nm, at: t[4] + ' ' + o.poi.n, st: str, no }; names[nm] = 1; } } }
      fresh.push(o); } });
  /* benannte Orte ins eigene Viertel umziehen (auf einen gewöhnlichen Straßenblock) */
  lostPoi.forEach(L => { const d = POI_IDX[L.poi.k]; const iN = S.cells.findIndex((c, i) => N.cells[i].poi && N.cells[i].poi.k === L.poi.k && c.type !== 'wald' && c.hqi == null && (!c.poi || c.poi.blk) && !S.gangs.some(g => (g.biz || []).some(b => b.x === c.x && b.y === c.y)));
    if (iN >= 0) { const c = S.cells[iN], n = N.cells[iN]; if (c.poi && c.poi.img) delete motifs[c.poi.k]; c.type = n.type; c.poi = Object.assign({}, L.poi, { st: n.poi.st, no: n.poi.no }); return; } /* gleicher Ort an seiner neuen Stelle */
    const cand = S.cells.filter(c => c.q === L.q && capturable(c) && c.hqi == null && c.poi && c.poi.blk && !S.gangs.some(g => (g.biz || []).some(b => b.x === c.x && b.y === c.y)));
    const c = cand.find(c => !d || !d.t || d.t.includes(c.type)) || cand[0]; if (!c) return; if (d && d.t && !d.t.includes(c.type)) c.type = d.t[0]; c.poi = Object.assign({}, L.poi, { st: c.poi.st, no: c.poi.no }); });
  /* Gebiet zurückgeben: neue Stadtfelder an der eigenen Grenze */
  S.gangs.forEach(g => { let k = lost[g.id] || 0; if (!k || !g.alive) return; const F = new Set(fresh); for (let pass = 0; pass < 12 && k > 0; pass++) (pass < 4 ? fresh : S.cells).forEach(c => { if (k <= 0 || c.owner !== -1 || !capturable(c) || c.type === 'bruecke') return; if (neigh(S, c).some(n => n.owner === g.id) && (F.has(c) || pass >= 4)) { c.owner = g.id; k--; } }); }); /* zuerst neue Stadtfelder, dann freie Nachbarfelder */
  /* Geschäfte auf verlorenen Feldern: auf ein freies eigenes Feld umziehen, sonst schließen */
  lostBiz.forEach(([g, b]) => { const c = S.cells.find(c => c.owner === g.id && bizFit(c, b.k) && !S.gangs.some(o => (o.biz || []).some(x => x !== b && x.x === c.x && x.y === c.y))); if (c) { b.x = c.x; b.y = c.y; } else g.biz = g.biz.filter(x => x !== b); });
  S.mapV = 2; S.stats.mapV2 = { rim: toRim, city: fresh.length, poi: lostPoi.length, biz: lostBiz.length };
  try { syncWorld(S); } catch (e) { }
  return true; }
/* v2.0.2: Wald/Wüste – Blöcke mit fremden (Neon-)Motiven aus älteren Ständen bekommen ein freies Motiv des eigenen Viertels */
function natMigrate(S) { if (!S || !Array.isArray(S.cells) || S.blkV >= 2 || !BLKD) return 0; let n = 0;
  const used = {}, names = {}; S.cells.forEach(c => { if (c.poi) { used[c.poi.k] = 1; names[c.poi.n] = 1; } });
  const bizAt = {}; (S.gangs || []).forEach(g => (g.biz || []).forEach(b => { bizAt[b.x + ',' + b.y] = 1; }));
  S.cells.forEach(c => { if (!NATQ[c.q] || !c.poi || !c.poi.blk || c.type === 'wald') return; const pre = c.q === 'Tannengrund' ? 'bk_tg_' : 'bk_gs_'; if (c.poi.img && c.poi.k.startsWith(pre)) return;
    const L = (BLKD.tiles[c.q] || []).filter(t => !used[t[0]]); const hasB = bizAt[c.x + ',' + c.y];
    const t = L.find(t => t[2] === c.type) || (!hasB && L[0]); if (!t) return;
    if (t[2] !== c.type) c.type = t[2];
    const own = BLKD.own[c.q] || []; let nm = null; if (t[3]) nm = own.map(o => t[1] + ' ' + o).find(x => !names[x]) || null;
    if (!nm) { nm = t[1] + ' ' + (c.poi.st || c.q) + (c.poi.no ? ' ' + c.poi.no : ''); let i = 2; while (names[nm]) nm = t[1] + ' ' + (c.poi.st || c.q) + ' ' + (c.poi.no || '') + '-' + i++; }
    if (c.poi.img) delete used[c.poi.k]; used[t[0]] = 1; names[nm] = 1;
    c.poi = { k: t[0], blk: 1, img: 1, typ: t[1], n: nm, at: t[4] + ' ' + nm.slice(t[1].length + 1), st: c.poi.st, no: c.poi.no }; n++; });
  S.blkV = 2; S.stats = S.stats || {}; S.stats.blkV2 = n; return n; }
const SAVE_V = 24; /* Mega-Update 2.6: Paten-Kasse statt Schatten-Punkte, keine Migration alter Stände nötig (PX.ensure legt fehlende Felder an) */ /* v2.3: aktuelle Speicherstand-Version – Stände mit sv === SAVE_V überspringen beim Laden die Migrationen (ui.js loadAsync) */
/* Update 3 (Neon-Punkt 1): saveSlim lässt Standardwerte, leere Listen und rec.ms/io/old weg – unslim setzt alles wieder ein (idempotent, auch für tote Statisten) */
const SLIM_DEF = { wounds: 0, kills: 0, arrests: 0, money: 0, until: 0, died: 0, how: '', killer: null, kin: null, gen: 1, rev: null, wanted: 0, post: null, bz: null, scar: null };
const SLIM_ARR = ['items', 'ach', 'friends', 'lost', 'bio', 'car', 'med', 'hist'] /* mk nicht: mkMigrate vergibt fehlende Merkmale */, SLIM_SCAL = { job: '', rl: '', rr: 0, rp: 0, _m: 0, joined: 0, inGang: 0, pn: 0, maxRep: 0, rep: 0, age: 30, born: 0, look: 0 };
function unslim(S) { if (!S || !S.ch) return S; Object.keys(S.ch).forEach(id => { const c = S.ch[id]; if (!c || typeof c !== 'object') return;
    Object.keys(SLIM_DEF).forEach(k => { if (c[k] === undefined) c[k] = SLIM_DEF[k]; }); Object.keys(SLIM_SCAL).forEach(k => { if (c[k] === undefined) c[k] = SLIM_SCAL[k]; });
    SLIM_ARR.forEach(k => { if (!Array.isArray(c[k])) c[k] = []; }); if (!c.tr || typeof c.tr !== 'object') c.tr = { gier: 50, grausam: 50, ehrgeiz: 50, paranoia: 50, loyal: 50 };
    const r = c.rec && typeof c.rec === 'object' ? c.rec : (c.rec = {}); ['m', 'j', 'k', 'w', 'a'].forEach(k => { if (!Array.isArray(r[k])) r[k] = []; }); ['ms', 'io', 'old'].forEach(k => { if (!r[k] || typeof r[k] !== 'object' || Array.isArray(r[k])) r[k] = {}; }); });
  return S; }
function hydrate(S) { /* v2.3: Laufzeit-Register (z. B. Heist-Schätze cp_*) auch für aktuelle Stände, die ohne Migrationen geladen werden */ unslim(S); if (OPS && OPS.restore) OPS.restore(S); if (PX) PX.ensure(S); if (MX) MX.ensure(S); bridgeInit(S); return S; }
function migrate10(S) { /* v2.3: läuft beim Laden nur noch für ältere Stände (ui.js prüft S.sv); Tests rufen sie direkt auf */ unslim(S); if (S.v === 7 || S.v === 8 || S.v === 9 || S.v === 10) migrate9(S); mkMigrate(S); nickMigrate(S); dRoleMigrate(S); revMigrate(S); if (PAT) PAT.migrate(S); if (GCH) GCH.migrate(S); if (OPS) OPS.migrate(S); if (MKF()) MKF().migrate(S); if (S.player && S.player.cd) TOOLS_GONE.forEach(k => { delete S.player.cd[k]; }); mapMigrate(S); layoutMigrate(S); natMigrate(S); v22Migrate(S); if (PX) PX.ensure(S); S.v = 10; S.sv = SAVE_V; return S; }
/* v2.2: Gang-Lackierung entfernt (Daten aus v2.1-Ständen säubern), Gang-Spitznamen */
function v22Migrate(S) { if (!S || !S.ch) return; nickMigrate22(S); if (!S._v22l) { S._v22l = 1; let n = 0; Object.values(S.ch).forEach(c => { if (c.cx) for (const k in c.cx) if (c.cx[k] && c.cx[k].lack != null) { delete c.cx[k].lack; n++; } if (c.bio) c.bio = c.bio.filter(b => !/ lackieren\.$/.test(b.t || '')); }); (S.gangs || []).forEach(g => { if (g.fleet) delete g.fleet.l; }); if (S.stats) delete S.stats.lack; S.stats && (S.stats.v22lack = n); } }

/* ---------- Welt: Charaktere, Besitz, Einfluss, Errungenschaften ---------- */
const FIRST_M = ['Deniz', 'Marek', 'Jonas', 'Kofi', 'Yusuf', 'Mirko', 'Dimi', 'Rocco', 'Bruno', 'Juri', 'Paco', 'Zoran', 'Kenji', 'Viktor', 'Emre', 'Luca', 'Sascha', 'Tariq', 'Nico', 'Arda', 'Igor', 'Malik', 'Ben', 'Hakan', 'Andrej', 'Lio', 'Kai', 'Omar', 'Jannik', 'Tomasz', 'Ilyas', 'Milan'];
const FIRST_W = ['Nina', 'Lena', 'Kaya', 'Elif', 'Ines', 'Dara', 'Lulu', 'Bex', 'Jade', 'Mila', 'Selin', 'Zora', 'Anja', 'Yara', 'Mira', 'Sanja', 'Lea', 'Noor', 'Tess', 'Vika'];
const NICKS = ['Smoke', 'Snake', 'Ghost', 'Razor', 'Taz', 'Vex', 'Sly', 'Nox', 'Ace', 'Blade', 'Zero', 'Fuchs', 'Krähe', 'Hammer', 'Spinne', 'Funke', 'Dolch', 'Bulle', 'Schatten', 'Kobra', 'Joker', 'Neon', 'Rost', 'Bomber', 'Wiesel', 'Eis', 'Kralle', 'Glas', 'Tiger', 'Pfeffer', 'Domino', 'Kippe', 'Prinz', 'Hexe', 'Flash', 'Biest', 'Zahn', 'Kater', 'Echo', 'Schrott', 'Pixel', 'Rabe', 'Diesel', 'Nadel', 'Lil\' Tee', 'Mücke', 'Brecher', 'Silber', 'Jojo', 'Kugel', 'Täubchen', 'Narbe', 'Turbo', 'Hai'];
/* v2.0: Spitznamen stadtweit eindeutig (unter Lebenden) – Zusatz-Pool und Präfixe für Kombinationen */
const NICKS2 = ['Bolzen', 'Rost', 'Kralle', 'Biber', 'Dachs', 'Elster', 'Falke', 'Geier', 'Hyäne', 'Igel', 'Kater', 'Luchs', 'Marder', 'Natter', 'Otter', 'Puma', 'Rabe', 'Skorpion', 'Tiger', 'Viper', 'Wiesel', 'Zecke', 'Anker', 'Beil', 'Bombe', 'Domino', 'Eisen', 'Faust', 'Granit', 'Haken', 'Klinge', 'Kugel', 'Lunte', 'Messer', 'Nagel', 'Pfeffer', 'Rakete', 'Säbel', 'Stahl', 'Turbo', 'Würfel', 'Zange', 'Asche', 'Blitz', 'Donner', 'Frost', 'Glut', 'Hagel', 'Nebel', 'Orkan', 'Regen', 'Sturm', 'Taifun', 'Zunder', 'Bingo', 'Chip', 'Dandy', 'Elvis', 'Gringo', 'Hippie', 'Jackpot', 'Kaiser', 'Lord', 'Mönch', 'Pater', 'Prinz', 'Rambo', 'Sheriff', 'Tango', 'Vegas', 'Whisky', 'Zocker', 'Bandit', 'Cowboy', 'Doc', 'Fixer', 'Gaucho', 'Hustler', 'Indianer', 'Jinx', 'Kid', 'Lefty', 'Maverick', 'Ninja', 'Outlaw', 'Pike', 'Rook', 'Scar', 'Tank', 'Ugly', 'Voodoo', 'Wolf', 'Yeti', 'Zorro', 'Brecher', 'Kobold', 'Pilot', 'Schmied', 'Stinger', 'Tremor', 'Wespe'];
const NICK_PRE = ['Big', 'Lil', 'Mad', 'Old', 'Young', 'Crazy', 'Silent', 'Dirty', 'Lucky', 'Iron', 'Ice', 'Cold', 'Sweet', 'Baby', 'Doc', 'Fast', 'Black', 'Red', 'Golden', 'Wild', 'Slick', 'Smokey', 'Rusty', 'Diamond'];
function nickTaken(S, n, self) { for (const k in S.ch) { const x = S.ch[k]; if (x !== self && x.st !== 'tot' && x.nick === n) return true; } return false; }
function nickSet(S, self) { const T = new Set(); for (const k in S.ch) { const x = S.ch[k]; if (x !== self && x.st !== 'tot') T.add(x.nick); } return T; }
/* v2.2: eigene Spitznamen-Liste je Gang (web/nicks.js, je ≥ 200, exklusiv). NICK_OWN: Name → Gang-Schlüssel. Zivilisten/Abspaltungen ohne Heimat: neutrale Liste ohne Gang-Namen. */
const NICKG = (root && root.NS_NICK) || (typeof require === 'function' ? (function () { try { return require('./nicks.js'); } catch (e) { return {}; } })() : {});
const NICK_OWN = {}; Object.keys(NICKG).forEach(k => NICKG[k].forEach(n => { NICK_OWN[n] = k; }));
const NICK_GEN = NICKS.concat(NICKS2).filter((n, i, a) => !NICK_OWN[n] && a.indexOf(n) === i);
function nickBase(n) { n = String(n || ''); if (NICK_OWN[n]) return n; const b = n.replace(/ (II|III|IV|V|VI|VII|VIII|IX|X)(-\d+)?$/, ''); return NICK_OWN[b] ? b : n; } /* „Mister X“ bleibt „Mister X“ */
function nickOwner(n) { return NICK_OWN[nickBase(n)] || null; }
function gangNickKey(g) { if (!g) return null; const k = g.pkey || g.key || g.name; return NICKG[k] ? k : (NICKG[g.key] ? g.key : null); }
function gangNicks(g) { const k = gangNickKey(g); return k ? NICKG[k] : null; }
function uniqNick(S, want, pool, self, T0) { if (want && !(T0 ? T0.has(want) : nickTaken(S, want, self))) return want; /* v2.3: schneller Fall ohne Set-Aufbau (gleiches Ergebnis) */ const T = T0 || nickSet(S, self); const P = pool || NICK_GEN;
  for (let i = 0; i < 40; i++) { const n = pick(S, P); if (!T.has(n)) return n; }
  { const o = ri(S, 0, P.length - 1); for (let i = 0; i < P.length; i++) { const n = P[(o + i) % P.length]; if (!T.has(n)) return n; } } /* v2.2: ganze Liste durchsuchen, bevor kombiniert wird */
  const base = (want && (!pool || pool.includes(nickBase(want))) ? nickBase(want) : null) || pick(S, P);
  if (!pool) for (let i = 0; i < 80; i++) { const n = pick(S, NICK_PRE) + ' ' + (i < 20 ? base : pick(S, P)); if (!T.has(n) && !NICK_OWN[n]) return n; }
  for (let i = 2; i < 999; i++) { const b = i < 12 ? base : pick(S, P); const n = b + ' ' + ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(8, (i - 2) % 9)] + (i > 10 ? '-' + i : ''); if (!T.has(n)) return n; } return base + ' #' + self.id; }
/* v2.2 Gangwechsel: Wer ohne passenden Spitznamen in einer Gang landet (neutral, oder Überläufer aus einer anderen Gang), bekommt dort einen Namen aus der Gang-Liste –
   außer er ist in der Stadt schon bekannt (Ruf ≥ 100 oder Boss/Führungsriege): Dann behält er seinen Namen, der Ruf hängt daran (c.nkKeep = Gang).
   v2.2.1: Amtierende Bosse werden nie umbenannt – weder bei der Migration noch beim Gangwechsel. */
const NICK_KEEP_REP = 100;
function nickRename(S, c, nn, why) { const old = c.nick; if (!nn || nn === old) return false; c.nick = nn; (S.gangs || []).forEach(g => { (g.lts || []).forEach(l => { if (l.cid === c.id) l.name = c.nick; }); if (g.leader && g.leader.cid === c.id) g.leader.name = fullName(c); }); bio(S, c, why.replace('{N}', '„' + nn + '“').replace('{O}', '„' + old + '“')); return true; }
function nickKnown(c) { return (c.rep || 0) >= NICK_KEEP_REP || c.role === 'boss' || c.role === 'kader'; } /* stadtbekannt (Ruf ≥ 100) oder Führung */
function nickFit(S, c, mig, T0) { if (!c || c.st === 'tot' || c.gang == null || c.gang < 0) return false; const g = S.gangs[c.gang]; const P = gangNicks(g); if (!P) return false; const my = gangNickKey(g), ow = nickOwner(c.nick);
  if (ow === my || (ow && c.nkKeep === c.gang)) return false;
  if (c.role === 'boss' || c.nkBoss === c.gang) { if (c.nkBoss !== c.gang) { c.nkBoss = c.gang; c.nkKeep = c.gang; if (ow !== my) S.stats.v221boss = (S.stats.v221boss || 0) + 1; } return false; } /* v2.2.1: Bosse behalten ihren Namen immer (z. B. „King“, „Nox“), auch nach dem Sturz, solange sie in der Gang bleiben (c.nkBoss); er bleibt stadtweit vergeben (nickSet), andere Gang-Listen überspringen ihn */
  if (ow && nickKnown(c) && (c.hist || []).some(h => S.gangs[h] && gangNickKey(S.gangs[h]) === ow)) { c.nkKeep = c.gang; return false; } /* bekannter Überläufer aus der Gang, zu der sein Name gehört: Name bleibt */
  const nn = uniqNick(S, null, P, c, T0); const og = ow && GANG_DEFS.find(d => (d.key || d.name) === ow);
  if (nickRename(S, c, nn, mig ? 'Ist in der Stadt jetzt als {N} bekannt (vorher {O}) – ein Name, wie ihn die ' + gname(g.id) + ' vergeben.' : ow ? 'Neue Gang, neuer Name: Bei den ' + gname(g.id) + ' heißt ' + (c.sex === 'w' ? 'sie' : 'er') + ' jetzt {N} (bei den ' + (og ? og.dat || og.name : ow) + ' war es {O}).' : 'Bekommt bei den ' + gname(g.id) + ' den Spitznamen {N} (vorher {O}).')) { S.stats[mig ? 'v22mig' : 'v22nick'] = (S.stats[mig ? 'v22mig' : 'v22nick'] || 0) + 1; return true; } return false; }
function nickDaily(S) { if (S.day % 3) return; const T = nickSet(S, null); /* v2.3: Namensliste einmal je Durchlauf statt je Figur */ for (const k in S.ch) { const c = S.ch[k]; if (c.st !== 'tot' && c.gang >= 0 && c.nkKeep !== c.gang) { T.delete(c.nick); nickFit(S, c, 0, T); T.add(c.nick); } } }
/* Alte Stände: dieselbe Regel einmalig für alle Lebenden; Tote behalten ihren Namen (Chronik, Rekorde, Ehrenhalle bleiben stimmig) */
function nickMigrate22(S) { if (S._v22n) return 0; S._v22n = 1; let n = 0; Object.keys(S.ch).map(Number).sort((a, b) => a - b).forEach(k => { if (nickFit(S, S.ch[k], 1)) n++; }); return n; }
function nickMigrate(S) { const seen = new Set(); let n = 0; const bz = k => (S.ch[k].role === 'boss' && S.ch[k].st !== 'tot') ? 0 : 1; Object.keys(S.ch).map(Number).sort((a, b) => bz(a) - bz(b) || a - b).forEach(k => { const c = S.ch[k]; if (c.st === 'tot') return;
    if (seen.has(c.nick)) { const old = c.nick; c.nick = uniqNick(S, null, c.gang >= 0 ? gangNicks(S.gangs[c.gang]) : null, c); n++; (S.gangs || []).forEach(g => { (g.lts || []).forEach(l => { if (l.cid === c.id) l.name = c.nick; }); if (g.leader && g.leader.cid === c.id) g.leader.name = fullName(c); }); bio(S, c, 'Ist in der Stadt jetzt als „' + c.nick + '“ bekannt (vorher „' + old + '“).'); }
    seen.add(c.nick); }); if (n) S.stats.v20nick = (S.stats.v20nick || 0) + n; return n; }
const FAMILIES = ['Reyes', 'Brandt', 'Lind', 'Okafor', 'Kovač', 'Yılmaz', 'Petrov', 'Novak', 'Schulz', 'Moretti', 'Haddad', 'Krüger', 'Wójcik', 'Demir', 'Santos', 'Becker', 'Ivanov', 'Nguyen', 'Popescu', 'Hoxha', 'Weber', 'Kaya', 'Morales', 'Lange', 'Bauer', 'Rossi', 'Jansen', 'Çelik', 'Mendes', 'Vogel', 'Hayes', 'Marić'];
const JOBS = ['Dealer', 'Fahrer', 'Schläger', 'Späher', 'Schmuggler', 'Hacker', 'Geldeintreiber', 'Türsteher', 'Waffenhändler', 'Sprayer'];
const TIERS = [['Niemand', 0, '#8c88a6'], ['Grünschnabel', 40, '#22d3ee'], ['Respektiert', 120, '#3cff8f'], ['Berüchtigt', 300, '#ffc23d'], ['Legende', 900, '#ff3ea5']]; // grobe Stufen (interne Logik)
// v0.9: 10 sichtbare Charakter-Stufen à 100 Punkte – Stufe 10 = Legende
const STUFEN = [['Niemand', 0, '#8c88a6'], ['Grünschnabel', 100, '#7aa2ff'], ['Bekanntes Gesicht', 200, '#22d3ee'], ['Respektiert', 300, '#3cffd0'], ['Angesehen', 400, '#3cff8f'], ['Gefürchtet', 500, '#b6f23d'], ['Berüchtigt', 600, '#ffc23d'], ['Unantastbar', 700, '#ff9a3d'], ['Mythos', 800, '#ff5c7a'], ['Legende', 900, '#ff3ea5']]; /* t60u: keine Militär-/Mafia-Ränge mehr als Status */
const STUFEN_OLD = ['Straßenratte', 'Laufbursche', 'Soldat', 'Haudegen', 'Frontmann', 'Capo', 'Schwergewicht', 'Unterwelt-Größe', 'Ikone', 'Legende'];
function stufenMigrate(S) { if (S.stufV >= 2) return; S.stufV = 2; const re = new RegExp('(Stufe (\\d+) · )(' + STUFEN_OLD.join('|') + ')', 'g'); const re2 = new RegExp('(gilt jetzt auf der Straße als )(' + STUFEN_OLD.join('|') + ')', 'g'); const fx = t => typeof t === 'string' ? t.replace(re, (m, a, n, o) => a + STUFEN[Math.min(9, Math.max(0, n - 1))][0]).replace(re2, (m, a, o) => a + STUFEN[STUFEN_OLD.indexOf(o)][0]) : t; let n = 0;
  Object.values(S.ch || {}).forEach(c => { (c.bio || []).forEach((b, i) => { if (b && typeof b === 'object') { const t = fx(b.t); if (t !== b.t) { b.t = t; n++; } } else if (typeof b === 'string') { const t = fx(b); if (t !== b) { c.bio[i] = t; n++; } } }); (c.log || []).forEach(b => { if (b && b.t) { const t = fx(b.t); if (t !== b.t) { b.t = t; n++; } } }); (c.car || []).forEach(x => { if (x && typeof x[1] === 'string') { const t = fx(x[1]); if (t !== x[1]) { x[1] = t; n++; } } }); });
  (S.events || []).forEach(e => { const t = fx(e.text); if (t !== e.text) { e.text = t; n++; } }); S.stats = S.stats || {}; S.stats.stufMig = n; return n; }
function stufeOf(rep) { return Math.max(0, Math.min(9, Math.floor((rep || 0) / 100))); }
function tierOf(rep) { let t = 0; for (let i = 0; i < TIERS.length; i++) if (rep >= TIERS[i][1]) t = i; return t; }
const LUXD = (root && root.NS_LUX) || (typeof require === 'function' ? (function () { try { return require('./lux.js'); } catch (e) { return {}; } })() : {});
const CATALOG = {}, TREAS = {}; Object.keys(LUXD).forEach(k => { if (LUXD[k].cat === 'schatz') TREAS[k] = LUXD[k]; else CATALOG[k] = LUXD[k]; });
/* Mega 2.6: 100 neue Fahrzeuge + 30 Waffen (web/fahrzeuge.js); Fahrräder eigene Klasse, Haltbarkeit dur, Ultra-Luxus empfindlich, Flugwagen ganz oben */
const FZ = (root && root.NS_FZ) || (typeof require === 'function' ? (function () { try { return require('./fahrzeuge.js'); } catch (e) { return null; } })() : null);
if (FZ) { Object.keys(FZ.CARS).forEach(k => { if (!CATALOG[k]) CATALOG[k] = FZ.CARS[k]; }); Object.keys(FZ.CYLUX || {}).forEach(k => { if (!CATALOG[k]) CATALOG[k] = FZ.CYLUX[k]; }); }
Object.keys(CATALOG).forEach(k => { const it = CATALOG[k]; if (it.cat !== 'auto') return; if (it.cls === 'Roller' && /BMX|Fahrrad|Rennrad|Mountainbike|Cityrad|Faltrad|Lastenrad|E-Bike/i.test(it.name) && !/Trike/i.test(it.name)) it.cls = 'Fahrrad';
  if (it.price >= 1000000) { it.ultra = 1; if (!it.dur) it.dur = 'empfindlich'; } if (!it.dur) it.dur = it.cls === 'Truck' || it.cls === 'Pickup' || it.cls === 'Panzer' ? 'robust' : 'normal'; });
const DUR_K = (FZ && FZ.DUR_K) || { robust: 0.5, normal: 1, empfindlich: 2 }; function durK(it) { return it && DUR_K[it.dur] || 1; }
/* ---------- v0.9: Prestige-Schätze je Gangstufe (13 Gangs × 10 Varianten) ---------- */
const PST = [
  { n: 'Graffiti-Tag am Stammplatz', i: 'spray-can', p: 5000, pb: { resp: 2 }, b: '+2 Respekt' },
  { n: 'Gang-Jacke mit Aufnäher', i: 'shirt', p: 9000, pb: { rec: 0.03 }, b: 'Rekrutierung kaum höher' },
  { n: 'Erste Goldkette', i: 'link', p: 18000, pb: { resp: 5 }, b: '+5 Respekt' },
  { n: 'Getunter Wagen fürs HQ', i: 'car', p: 45000, pb: { esc: 0.05 }, b: 'Fluchtchance bei Festnahmen leicht höher' },
  { n: 'Trophäenwand', i: 'trophy', p: 70000, pb: { moral: 0.05 }, b: 'Moral im Krieg leicht höher (weniger Kriegsmüdigkeit)' },
  { n: 'Familienring der Führung', i: 'gem', p: 120000, pb: { loy: 0.1 }, b: 'Loyalität leicht höher' },
  { n: 'Gemälde aus Museumsraub', i: 'image', p: 300000, pb: { inc: 0.08 }, b: 'Einnahmen leicht höher' },
  { n: 'Goldene Waffe', i: 'crosshair', p: 250000, pb: { atk: 0.1 }, b: 'Kampfkraft leicht höher' },
  { n: 'Juwelen-Krone / Diamantschädel', i: 'crown', p: 650000, pb: { resp: 15, al: 0.5 }, b: '+15 Respekt, Bündnisaufstieg leichter' },
  { n: 'Legendäres Unikat', i: 'sparkles', p: 1500000, pb: { all: 0.2 }, b: 'Spürbar besser in allem, stadtweite Ehrfurcht' }];
const PST_V = {
  'Block 404': ['Tag „404“ an der Hofmauer', 'Bomberjacke mit 404-Patch', 'Goldkette „Error 404“', 'Getunter Golf „Plattenbau-Rakete“', 'Trophäenwand im Treppenhaus', 'Siegelring „Root“', 'Graffiti-Original aus dem Museumsraub', 'Goldene Maschinenpistole „Kernel Panic“', 'Diamantschädel „Blue Screen“', 'Goldener Server „Mainframe 404“'],
  'Kings': ['Kronen-Tag am Villentor', 'Purpurjacke mit Kronenwappen', 'Goldkette „Royal Flush“', 'Staatskarosse „Phantom des Königs“', 'Trophäenwand im Thronsaal', 'Ring der Thronfolge', 'Königsporträt aus dem Museumsraub', 'Goldene Großkaliber-Pistole „Excalibur“', 'Juwelenkrone „Neon Majesty“', 'Der Thron von Neon City'],
  'Bluthände': ['Blutige Handabdrücke am Werkstor', 'Kutte mit roter Hand', 'Goldkette aus Hochofen-Gliedern', 'Getunter Pick-up „Schlachtross“', 'Trophäenwand der Werkhalle', 'Blutring des Gründers', 'Gemälde „Die Schlachtbank“ aus dem Museumsraub', 'Goldene Schrotflinte „Hochofen“', 'Diamantschädel mit Rubinaugen', 'Die Eiserne Hand aus Hochofenstahl'],
  'VIP Syndicate': ['Neon-Tag „VIP only“ am Club', 'Samtjacke mit goldenem Aufnäher', 'Goldkette „Champagne Supernova“', 'Getunter Supersportler „Velvet“', 'Trophäenwand der VIP-Lounge', 'Platinring des Vorsitzes', 'Warhol aus dem Museumsraub', 'Goldene Pistole mit Perlmuttgriff', 'Diamant-Krone „Afterhour“', 'Die diamantene Champagnerflöte'],
  'Docker': ['Anker-Tag an Kai 7', 'Ölzeugjacke mit Hafen-Patch', 'Goldkette mit Ankeranhänger', 'Getunter Hafen-Truck „Kielholer“', 'Trophäenwand im Lagerhaus', 'Siegelring des Hafenmeisters', 'Turner-Seestück aus dem Museumsraub', 'Goldene Harpune', 'Diamantschädel aus dem Wrack', 'Das goldene Steuerrad'],
  'Drachen': ['Drachen-Tag am Chinatown-Tor', 'Seidenjacke mit Drachenstickerei', 'Goldkette mit Jade-Anhänger', 'Getunter Sportwagen „Roter Drache“', 'Trophäenwand im Teehaus', 'Jadering des Shan Chu', 'Ming-Rollbild aus dem Museumsraub', 'Goldene Machete „Drachenzahn“', 'Drachenkrone aus Jade und Diamant', 'Der Perlendrache'],
  'Schatten Bande': ['Schattenzeichen an der Domtreppe', 'Grauer Mantel mit Schattenaufnäher', 'Silberkette „Mitternacht“', 'Schwarze Limousine ohne Kennzeichen', 'Trophäenwand der Masken', 'Onyxring der Schatten', 'Rembrandt-Studie aus dem Museumsraub', 'Goldener Dolch „Lautlos“', 'Diamantschädel „Der Namenlose“', 'Der Schattenthron'],
  'Capital Crime': ['Logo-Tag an der Börse', 'Maßanzug mit Firmenpin', 'Goldkette „Dividende“', 'Gepanzerte Luxuslimousine', 'Trophäenwand der Übernahmen', 'Siegelring des Vorstands', 'Monet aus dem Museumsraub', 'Goldene Dienstpistole „Hostile Takeover“', 'Diamantschädel „Bull Market“', 'Der goldene Bulle von Neon City'],
  'Gleiswölfe': ['Wolfs-Tag am Stellwerk', 'Kutte mit Wolfskopf-Aufnäher', 'Goldkette mit Wolfszahn', 'Getunter Pick-up „Grauer Wolf“', 'Trophäenwand im Lokschuppen', 'Rudelring des Leitwolfs', 'Menzel-Eisenbahnbild aus dem Museumsraub', 'Goldene Pumpgun „Schienenbruch“', 'Diamantschädel eines Wolfs', 'Die goldene Lok'],
  'Saints': ['Heiligenschein-Tag an der Strandkapelle', 'Kutte mit Heiligen-Patch', 'Goldkreuz an der Kette', 'Getunter Straßenkreuzer „Halleluja“', 'Trophäenwand der Sünden', 'Bischofsring des Heiligen Vaters', 'Altarbild aus dem Museumsraub', 'Goldene Pistole „Jüngstes Gericht“', 'Diamant-Tiara der Madonna', 'Die goldene Monstranz'],
  'Zaren': ['Abzeichen im Hinterhof', 'Matrosen-Streifenhemd (Telnjaschka)', 'Silberkreuz an der Kette', 'Schwarzer Wolga', 'Bärenfell in der Banja', 'Siegelring des Pachan', 'Ikone aus Sankt Petersburg', 'Goldene Kalaschnikow', '=tzaa', 'Die Zarenkrone'],
  'Oni': ['Oni-Tag an der Pachinko-Halle', 'Sukajan-Jacke mit Dämonenstickerei', 'Goldkette mit Kirschblüte', 'Getunter Skyline „Kurokawa“', 'Trophäenwand im Dojo', 'Siegelring des Oyabun', 'Hokusai-Holzschnitt aus dem Museumsraub', 'Goldenes Wakizashi', 'Diamantschädel mit Oni-Hörnern', 'Die goldene Rüstung des Shogun'],
  'Cuervos': ['Raben-Tag in der Gasse', 'Guayabera mit Rabenstickerei', 'Goldkette „Santa Muerte“', 'Getunter Lowrider „Noche Negra“', 'Trophäenwand der Hacienda', 'Siegelring des Jefe', 'Frida-Kahlo-Gemälde aus dem Museumsraub', 'Goldene AK „Cuervo de Oro“', 'Diamantschädel „La Calavera“', 'Der goldene Rabe'],
  'Holzfäller': ['Axtkerbe an der Dorflinde', 'Karohemd mit Clanwappen', 'Hirschhorn-Anhänger', 'Getunter Langholz-Truck', 'Geweihwand in der Jagdhütte', 'Siegelring des Waldkönigs', 'Altarbild aus der Klosterkirche', 'Goldene Jagdflinte „Hubertus“', 'Bernstein-Krone „Harzgold“', 'Der Thron aus Mooreiche'],
  'Kojoten': ['Kojotenpfote am Wasserturm', 'Lederweste mit Kojotenschädel', 'Türkis-Halskette', 'Getunter Wüstenbuggy', 'Trophäenwand im Saloon', 'Siegelring des Big Boss', 'Goldsucher-Karte aus dem Museumsraub', 'Goldener Revolver „Sidewinder“', 'Kristallschädel „Mojave“', 'Der goldene Kojote'] };
const PST_ICON9 = { 'Block 404': 'skull', 'Bluthände': 'skull', 'Docker': 'skull', 'Schatten Bande': 'skull', 'Capital Crime': 'skull', 'Gleiswölfe': 'skull', 'Oni': 'skull', 'Cuervos': 'skull' };
const PST_KEY = {}; /* gangKey|stufe → Schatz-Schlüssel */
(function () { const col = { 'Block 404': '#3cff8f', 'Kings': '#ffc23d', 'Bluthände': '#ff2e55', 'VIP Syndicate': '#ff3ea5', 'Docker': '#22d3ee', 'Drachen': '#ff5c3d', 'Schatten Bande': '#cbd5e1', 'Capital Crime': '#ffc23d', 'Gleiswölfe': '#9ca3af', 'Saints': '#2dd4bf', 'Zaren': '#ffc23d', 'Oni': '#ff2e55', 'Cuervos': '#a855f7', 'Holzfäller': '#9bbf6a', Kojoten: '#ff8fa3' };
  Object.keys(PST_V).forEach((gk, gi) => PST_V[gk].forEach((nm, l) => { const P = PST[l];
    if (nm[0] === '=') { const k = nm.slice(1); if (TREAS[k]) { TREAS[k].pst = l + 1; TREAS[k].pb = P.pb; TREAS[k].pbT = P.b; PST_KEY[gk + '|' + l] = k; } return; }
    const k = 'p' + gi + '_' + l; TREAS[k] = { cat: 'schatz', gk, name: nm, price: P.p, r: 0, loy: 0, inf: 0, icon: l === 8 && PST_ICON9[gk] ? PST_ICON9[gk] : P.i, col: l >= 7 ? '#ffc23d' : col[gk] || '#22d3ee', d: 'Prestige-Schatz der Stufe ' + (l + 1) + ' (' + GSTUFEN[l][0] + ') – ' + P.b + '.', pst: l + 1, pb: P.pb, pbT: P.b }; PST_KEY[gk + '|' + l] = k; })); })();
function pstKey(g, l) { return PST_KEY[(g.pkey || g.key) + '|' + l] || PST_KEY[g.key + '|' + l] || null; }
/* Wirkung: hält die Gang den Schatz selbst → volle Wirkung, geraubt → halbe Wirkung beim Dieb; „all“ (Unikat) wirkt auf alle Boni */
function pB(S, g, f) { if (!g || !S.tres) return 0; let v = 0; for (const k in S.tres) { const t = S.tres[k]; if (t.h !== g.id || !t.pa) continue; const it = TREAS[k]; if (!it || !it.pb) continue; const m = t.o === g.id ? 1 : 0.5; v += ((it.pb[f] || 0) + (f !== 'resp' && f !== 'al' && it.pb.all ? it.pb.all : 0)) * m; } return v; }
function pstAward(S, g, l, quiet) { g.pstA = g.pstA || []; if (g.pstA.includes(l)) return; g.pstA.push(l); const k = pstKey(g, l); if (!k) return; const it = TREAS[k];
  if (S.tres[k]) S.tres[k].pa = 1; else S.tres[k] = { o: g.id, h: g.id, d: S.day, by: null, pa: 1 };
  if (it.pb.resp) g.respect = clamp(g.respect + it.pb.resp, 0, 100); S.stats.pst = (S.stats.pst || 0) + 1; S.stats['pst' + (l + 1)] = (S.stats['pst' + (l + 1)] || 0) + 1;
  if (quiet) return;
  if (l === 9) { alive(S).forEach(o => { if (o.id !== g.id) { const R = S.rel[o.id][g.id]; R.op = clamp(R.op + 6, -100, 100); } }); }
  log(S, { text: (l === 9 ? 'Ein Imperium braucht ein Wahrzeichen: Die ' + gname(g.id) + ' stellen ' + it.name + ' im Hauptquartier aus. Die ganze Stadt spricht davon.' : 'Neuer Prestige-Schatz im Hauptquartier der ' + gname(g.id) + ': ' + it.name + ' (' + it.pbT + ').'), type: 'luxus', color: it.col, gangs: [g.id], cid: g.leader.cid, prio: l >= 7 ? 2 : 0, big: l === 9, title: l === 9 ? 'Ein Unikat für das Imperium' : undefined, head: l === 9 ? gname(g.id) + ' enthüllen ' + it.name : undefined }); }
function pstInit(S) { alive(S).forEach(g => { const L = gLvl(g); for (let l = 0; l <= L; l++) pstAward(S, g, l, true); }); S._pstV = 1; }
const ITEM_CATS = { auto: 'Fahrzeuge', schmuck: 'Schmuck', uhr: 'Uhren', tech: 'Smartphones', kristall: 'Kristalle', haus: 'Immobilien', kunst: 'Kunst & Kurioses', boot: 'Boote', flug: 'Hubschrauber & Jets', luxus: 'Ultra-Luxus', schatz: 'Gang-Schätze' };
const BIZ = {
  imbiss: { name: 'Imbiss (Geldwäsche)', price: 20000, inc: 150, tarn: 0.4, icon: 'store', col: '#ffc23d', max: 2, desc: '+150 $/Tag, Hitze sinkt schneller' },
  werkstatt: { name: 'Autowerkstatt', price: 45000, inc: 250, pol: 5, icon: 'car', col: '#22d3ee', max: 1, desc: '+250 $/Tag, Fluchtwagen: weniger Festnahmen' },
  spielhalle: { name: 'Spielhalle', price: 70000, inc: 420, icon: 'dice-5', col: '#a855f7', max: 2, desc: '+420 $/Tag' },
  club: { name: 'Nachtclub', price: 120000, inc: 650, rep: 0.15, recruit: 2, icon: 'wine', col: '#ff3ea5', max: 2, on: 'club', desc: '+650 $/Tag, Respekt, mehr Rekruten' },
  lager: { name: 'Waffenlager', price: 50000, inc: 0, weap: 1, icon: 'warehouse', col: '#ff2e55', max: 1, desc: '+1 Waffe pro Tag' },
  safehouse: { name: 'Safehouse', price: 35000, inc: 0, tarn: 0.3, pol: 8, safe: 1, icon: 'key-round', col: '#3cff8f', max: 1, desc: 'Weniger Beschlagnahmungen, Polizei +8' },
  kanzlei: { name: 'Anwaltskanzlei', price: 90000, inc: 0, pol: 25, icon: 'gavel', col: '#7fb0ff', max: 1, desc: 'Polizei-Einfluss +25: seltener Razzien' },
  stadtrat: { name: 'Stadtrat in der Tasche', price: 160000, inc: 0, polit: 35, icon: 'landmark', col: '#ffc23d', max: 1, desc: 'Politik-Einfluss +35' },
  hafenlager: { name: 'Hafen-Lagerhaus', price: 100000, inc: 500, weap: 0.5, icon: 'package-open', col: '#22d3ee', max: 1, on: 'hafen', desc: '+500 $/Tag, Schmuggelwaffen' },
  // v0.9: neue Geschäfte (ill = Einnahmen geheim, heal = Privatklinik, dfb = Abwehr-Bonus); gk = gangexklusiv
  tattoo: { name: 'Tattoo-Studio', price: 30000, inc: 190, tarn: 0.2, icon: 'pen-tool', col: '#ff3ea5', max: 1, desc: '+190 $/Tag, etwas Tarnung' },
  barber: { name: 'Barbershop', price: 25000, inc: 160, tarn: 0.3, recruit: 1, icon: 'scissors', col: '#e5e7eb', max: 2, desc: '+160 $/Tag, Treffpunkt: mehr Rekruten' },
  pfandhaus: { name: 'Pfandhaus', price: 55000, inc: 320, tarn: 0.2, icon: 'coins', col: '#ffc23d', max: 1, desc: '+320 $/Tag, Hehlerware verschwindet' },
  wettbuero: { name: 'Wettbüro', price: 60000, inc: 380, ill: 1, icon: 'ticket', col: '#3cff8f', max: 2, desc: '+380 $/Tag (davon viel schwarz – geheim)' },
  shisha: { name: 'Shisha-Bar', price: 40000, inc: 240, rep: 0.05, icon: 'cloud', col: '#a855f7', max: 2, desc: '+240 $/Tag, ein bisschen Respekt' },
  taxi: { name: 'Taxizentrale', price: 65000, inc: 280, pol: 4, icon: 'car-taxi-front', col: '#ffc23d', max: 1, desc: '+280 $/Tag, Augen auf der Straße (Polizei +4)' },
  waescherei: { name: 'Wäscherei (Geldwäsche)', price: 50000, inc: 200, tarn: 0.6, icon: 'shirt', col: '#7fe3ff', max: 1, desc: '+200 $/Tag, Hitze sinkt deutlich schneller' },
  falschgeld: { name: 'Falschgeld-Druckerei', price: 110000, inc: 700, ill: 1, icon: 'printer', col: '#3cff8f', max: 1, desc: '+700 $/Tag – streng geheim' },
  security: { name: 'Sicherheitsfirma', price: 95000, inc: 200, dfb: 1, icon: 'shield-check', col: '#3b82f6', max: 1, desc: '+200 $/Tag, Abwehr aller Blocks leicht höher' },
  klinik: { name: 'Diskrete Privatklinik', price: 140000, inc: 150, heal: 1, icon: 'stethoscope', col: '#3cff8f', max: 1, desc: 'Verletzte sind deutlich schneller zurück, keine Fragen' },
  bau: { name: 'Bauunternehmen', price: 150000, inc: 450, polit: 12, icon: 'hard-hat', col: '#ff7a1a', max: 1, desc: '+450 $/Tag, Politik +12 (Aufträge vom Rathaus)' },
  stundenhotel: { name: 'Stundenhotel', price: 45000, inc: 260, tarn: 0.2, icon: 'bed', col: '#ff6b86', max: 1, desc: '+260 $/Tag, diskrete Treffen' },
  // gangexklusive Geschäfte
  sneaker: { gk: 'Block 404', name: 'Sneaker- & Streetwear-Laden', price: 40000, inc: 240, recruit: 1, icon: 'footprints', col: '#3cff8f', max: 1, desc: 'Exklusiv Block 404: +240 $/Tag, Kids aus dem Block wollen dazugehören' },
  rapstudio: { gk: 'Kings', name: 'Rap-Studio „Kronjuwel“', price: 85000, inc: 420, rep: 0.2, recruit: 1, icon: 'mic-vocal', col: '#ffc23d', max: 1, desc: 'Exklusiv Kings: +420 $/Tag, Respekt, Promis kommen vorbei' },
  fightclub: { gk: 'Bluthände', name: 'Untergrund-Fightclub', price: 60000, inc: 380, ill: 1, rep: 0.1, icon: 'swords', col: '#ff2e55', max: 1, desc: 'Exklusiv Bluthände: +380 $/Tag (Wetten geheim), harte Rekruten' },
  viplounge: { gk: 'VIP Syndicate', name: 'VIP-Lounge „Velvet“', price: 130000, inc: 720, rep: 0.25, recruit: 1, icon: 'gem', col: '#a855f7', max: 1, desc: 'Exklusiv VIP Syndicate: +720 $/Tag, Respekt, Promis' },
  reederei: { gk: 'Docker', name: 'Schmuggel-Reederei', price: 150000, inc: 650, ill: 1, weap: 0.5, icon: 'ship', col: '#22d3ee', max: 1, desc: 'Exklusiv Docker: +650 $/Tag (geheim), Schmuggelwaffen' },
  teehaus: { gk: 'Drachen', name: 'Mahjong-Teehaus', price: 65000, inc: 380, tarn: 0.3, icon: 'coffee', col: '#ff7a1a', max: 1, desc: 'Exklusiv Drachen: +380 $/Tag, Tarnung, alte Kontakte' },
  faelscher: { gk: 'Schatten Bande', name: 'Fälscherwerkstatt im Gewölbe', price: 70000, inc: 420, ill: 1, tarn: 0.2, icon: 'stamp', col: '#cdd5e4', max: 1, desc: 'Exklusiv Schatten Bande: +420 $/Tag (geheim): Pässe, Urkunden, Kunst' },
  krypto: { gk: 'Capital Crime', name: 'Krypto-Börse', price: 160000, inc: 800, ill: 1, icon: 'bitcoin', col: '#3b82f6', max: 1, desc: 'Exklusiv Capital Crime: +800 $/Tag (geheim), Geldwäsche per Blockchain' },
  chopshop: { gk: 'Gleiswölfe', name: 'Chop-Shop', price: 75000, inc: 450, ill: 1, weap: 0.3, icon: 'wrench', col: '#b45309', max: 1, desc: 'Exklusiv Gleiswölfe: +450 $/Tag (geheim), gestohlene Autos in Teilen' },
  surfclub: { gk: 'Saints', name: 'Beachclub „Halo“', price: 90000, inc: 480, rep: 0.15, icon: 'waves', col: '#facc15', max: 1, desc: 'Exklusiv Saints: +480 $/Tag, Respekt an der Promenade' },
  banja: { gk: 'Zaren', name: 'Banja „Sibirskaja“', price: 70000, inc: 360, tarn: 0.3, pol: 6, icon: 'flame', col: '#ece9f5', max: 1, desc: 'Exklusiv Zaren: +360 $/Tag, Beamte schwitzen mit (Polizei +6)' },
  pachinko: { gk: 'Oni', name: 'Pachinko-Palast', price: 95000, inc: 560, icon: 'dice-5', col: '#ff2e55', max: 1, desc: 'Exklusiv Oni: +560 $/Tag, Tausende Kugeln, ein Gewinner' },
  zigarren: { gk: 'Cuervos', name: 'Zigarrenmanufaktur', price: 80000, inc: 430, rep: 0.1, icon: 'cigarette', col: '#b45309', max: 1, desc: 'Exklusiv Cuervos: +430 $/Tag, handgerollt, Respekt' },
  schwarzbrand: { gk: 'Holzfäller', name: 'Schwarzbrennerei im Wald', price: 70000, inc: 420, rep: 0.1, icon: 'flask-conical', col: '#9bbf6a', max: 1, desc: 'Exklusiv Holzfäller: +420 $/Tag, Tannenschnaps ohne Steuermarke' },
  wuestenmotel: { gk: 'Kojoten', name: 'Schmugglermotel „Mirage“', price: 85000, inc: 420, rep: 0.1, icon: 'bed', col: '#ff8fa3', max: 1, desc: 'Exklusiv Kojoten: +420 $/Tag, Zimmer nach Stunden, Ware im Kofferraum' },
  villahq: { name: 'Luxus-Villa (HQ)', price: 420000, inc: 0, rep: 0.3, polit: 10, def: 1, hq: 1, icon: 'castle', col: '#ffc23d', max: 1, desc: 'Respekt, Politik +10, HQ-Verteidigung deutlich höher' },
};
const ACH = {
  ultra: { n: 'Ultra-Luxus', d: 'Ein Statussymbol über 1 Mio. $ gekauft.', i: 'diamond', who: 'c' },
  jetflucht: { n: 'Abgehoben', d: 'Mit dem Privatjet einer Festnahme entkommen.', i: 'plane', who: 'c' },
  blut: { n: 'Erstes Blut', d: 'Den ersten Gegner erledigt.', i: 'skull', who: 'c' },
  killer: { n: 'Killer', d: '10 Gegner erledigt.', i: 'crosshair', who: 'c' },
  koenigsmoerder: { n: 'Königsmörder', d: 'Einen Anführer getötet.', i: 'crown', who: 'c' },
  thron: { n: 'Thronräuber', d: 'Per Putsch an die Macht gekommen.', i: 'swords', who: 'c' },
  aufsteiger: { n: 'Aufsteiger', d: 'In die Führungsriege befördert (Rechte Hand oder Bezirkschef).', i: 'medal', who: 'c' },
  boss: { n: 'An der Spitze', d: 'Anführer oder Anführerin einer Gang geworden.', i: 'crown', who: 'c' },
  legende: { n: 'Legende', d: 'Respekt-Stufe „Legende“ erreicht.', i: 'sparkles', who: 'c' },
  million: { n: 'Erste Million', d: 'Vermögen über 1 Mio. $.', i: 'gem', who: 'c' },
  protz: { n: 'Protz', d: 'Besitz im Wert von über 200.000 $.', i: 'car', who: 'c' },
  knast: { n: 'Knastbruder', d: 'Aus dem Knast zurückgekehrt.', i: 'lock', who: 'c' },
  zaeh: { n: 'Unkaputtbar', d: 'Drei schwere Verletzungen überlebt.', i: 'heart-pulse', who: 'c' },
  raecher: { n: 'Rächer', d: 'Blutrache vollzogen.', i: 'flame', who: 'c' },
  ueberlaeufer: { n: 'Überläufer', d: 'Die Farben gewechselt.', i: 'footprints', who: 'c' },
  veteran: { n: 'Veteran', d: '100 Tage auf der Straße überlebt.', i: 'award', who: 'c' },
  mow: { n: 'Man of the War', d: 'Prägende Figur eines Krieges.', i: 'swords', who: 'c' },
  champion: { n: 'Champion', d: 'Ein Untergrund-Turnier gewonnen.', i: 'trophy', who: 'c' },
  soeldner: { n: 'Söldner', d: 'Für Geld in einen fremden Krieg gezogen.', i: 'banknote', who: 'c' },
  g_million: { n: 'Erste Million', d: '1 Mio. $ in der Gangkasse.', i: 'gem', who: 'g' },
  g_bruecken: { n: 'Brückenherrscher', d: 'Drei der fünf Brücken kontrolliert.', i: 'castle', who: 'g' },
  g_hafen: { n: 'Hafenkönige', d: '8 Hafenblocks kontrolliert.', i: 'package-open', who: 'g' },
  g_imperium: { n: 'Imperium', d: 'Ein Viertel der Stadt kontrolliert.', i: 'crown', who: 'g' },
  g_nacht: { n: 'Herren der Nacht', d: '2 Nachtclubs und 4 Club-Blocks.', i: 'wine', who: 'g' },
  g_blut: { n: 'Blutige Hände', d: '50 Gegner getötet.', i: 'skull', who: 'g' },
  g_phoenix: { n: 'Phönix', d: 'Von höchstens 2 auf 10 Blocks zurückgekämpft.', i: 'flame', who: 'g' },
  g_politik: { n: 'Stadtrat gekauft', d: 'Politik-Einfluss 60.', i: 'landmark', who: 'g' },
  g_polizei: { n: 'Unantastbar', d: 'Polizei-Einfluss 60.', i: 'shield', who: 'g' },
  g_konzern: { n: 'Geschäftsimperium', d: '5 Geschäfte gleichzeitig.', i: 'briefcase', who: 'g' },
  g_alt: { n: 'Überlebenskünstler', d: '150 Tage bestanden.', i: 'hourglass', who: 'g' },
  p_first: { n: 'Puppenspieler', d: 'Den ersten Eingriff gewagt.', i: 'ghost', who: 'p' },
  p_rumor: { n: 'Gerüchteküche', d: '10 Gerüchte gestreut.', i: 'megaphone', who: 'p' },
  p_betray: { n: 'Saat des Verrats', d: 'Eine Gang verrät, kurz nachdem du an ihr gedreht hast.', i: 'heart-crack', who: 'p' },
  p_king: { n: 'Königsmacher', d: 'Ein Putsch in einer Gang, in die du eingegriffen hast.', i: 'crown', who: 'p' },
  p_grave: { n: 'Totengräber', d: 'Eine Gang geht unter, kurz nachdem du an ihr gedreht hast.', i: 'skull', who: 'p' },
  p_chaos: { n: 'Chaosfürst', d: '300 Chaos-Punkte gesammelt.', i: 'zap', who: 'p' },
  p_ghost: { n: 'Phantom', d: 'Tag 60 ohne jedes Misstrauen der Gangs.', i: 'eye', who: 'p' },
  p_chron: { n: 'Chronist', d: 'Tag 100 erreicht.', i: 'scroll-text', who: 'p' },
  p_all: { n: 'Arsenal-Meister', d: '15 verschiedene Werkzeuge benutzt.', i: 'zap', who: 'p' },
  p_auftrag: { n: 'Vertrauensmann', d: 'Drei Aufträge des Auftraggebers erfüllt.', i: 'briefcase', who: 'p' },
  p_frieden: { n: 'Friedensstifter', d: 'Einen Krieg durch Vermittlung beendet.', i: 'handshake', who: 'p' },
};
const WEATHER = { klar: { n: 'Klar', i: 'moon' }, smog: { n: 'Smog', i: 'factory' }, nebel: { n: 'Nebel', i: 'cloud-fog' }, gewitter: { n: 'Wetterleuchten', i: 'cloud-lightning' }, regen: { n: 'Regen', i: 'cloud-rain' } };

function fullName(c) { return c.first + ' „' + c.nick + '“ ' + c.fam; }
function CH(S, id) { return id != null ? S.ch[id] : null; }
function chars(S) { return Object.values(S.ch); }
function ldN(S, g) { const out = id => { const c = id != null ? S.ch[id] : null; return c && c.hurtOut && c.st === 'verletzt' ? 1 : 0; }; return 1 + g.lts.length - out(g.leader.cid) - g.lts.reduce((n, l) => n + out(l.cid), 0); } /* v2.3: anwesende Führung (verletzte zählen nicht) */
function byGang(S) { const m = {}; const V = Object.values(S.ch); for (let i = 0; i < V.length; i++) { const c = V[i]; if (c.st === 'tot' || c.gang == null || c.gang < 0) continue; (m[c.gang] || (m[c.gang] = [])).push(c); } return m; } /* v2.3: Lebende je Gang in einem Durchlauf (Spätspiel-Tempo: vorher Gangs × alle Figuren) */
let BGC = null; /* v2.3: kurzlebiger byGang-Puffer innerhalb einer Gang-Schleife (prestigeOf) */
function bio(S, c, t) { c.bio.push({ d: S.day, t }); if (c.bio.length > ((c.maxRep || c.rep) >= 120 ? 30 : 11)) c.bio.splice(2, 1); }
function mkChar(S, o) {
  const sex = o.sex || (rnd(S) < 0.3 ? 'w' : 'm'); const gg = o.gang >= 0 ? S.gangs[o.gang] : null; const CU = gg && gg.cult && CULT[gg.cult] && rnd(S) < 0.8 ? CULT[gg.cult] : null;
  const c = { id: S.chId++, first: o.first || pick(S, CU ? CU[sex] : sex === 'w' ? FIRST_W : FIRST_M), nick: o.nick || null, fam: o.fam || pick(S, CU ? CU.f : FAMILIES), sex, age: o.age || ri(S, 17, 33), gang: o.gang, role: o.role || 'mitglied', st: 'frei', until: 0,
    rep: o.rep != null ? o.rep : ri(S, 0, 22), tr: o.tr ? Object.assign({}, o.tr) : genTraits(S, o.base), job: pick(S, JOBS), kills: 0, arrests: 0, wounds: 0, money: o.money || ri(S, 200, 1800), items: [], ach: [], bio: [], friends: [], rev: null,
    joined: S.day, born: S.day, died: 0, how: '', killer: null, hist: o.gang >= 0 ? [o.gang] : [], look: ri(S, 1, 999999), gen: o.gen || 1, kin: o.kin != null ? o.kin : null, inGang: S.day  };
  { const pk = gg ? (gg.pkey || gg.key) : pick(S, GANG_DEFS).name; S.porN = S.porN || {}; S.porOff = S.porOff != null ? S.porOff : ri(S, 0, 997); const nk = pk + '|' + sex; c.pg = pk; c.pn = S.porN[nk] = (S.porN[nk] == null ? S.porOff % 23 : S.porN[nk] + 1); }
  c.mk = merkmale(c.tr); /* v1.6: Merkmale */
  c.nick = uniqNick(S, c.nick, gangNicks(gg), c); /* v2.0: stadtweit eindeutig; v2.2: aus der Liste der eigenen Gang */
  S.ch[c.id] = c; glAdd(S, c); if (o.gang >= 0 && S._roleV) roleInit(S, c); if (o.role !== 'boss' && !o.noItems && rnd(S) < 0.75) luxStarter(S, c, ri(S, 1, 2)); /* t61u: Startstücke */
  if (o.bio) bio(S, c, o.bio); else if (o.gang >= 0) bio(S, c, 'Schließt sich den ' + gname(o.gang) + ' an.');
  // Freundschaften in der eigenen Gang
  if (o.gang >= 0) { const mates = gangList(S, o.gang).filter(x => x.gang === o.gang && x.st !== 'tot' && x.id !== c.id); /* v2.3: Gangliste statt aller Figuren */ for (let i = 0; i < 2 && mates.length; i++) { const f = mates.splice(ri(S, 0, mates.length - 1), 1)[0]; if (!c.friends.includes(f.id)) { c.friends.push(f.id); f.friends.push(c.id); if (f.friends.length > 4) f.friends.shift(); } } }
  return c;
}
function ageOf(S, c) { return c.age + Math.floor((S.day - c.born) / 120); }
function itemValue(c) { return c.items.reduce((s, k) => s + (CATALOG[k] ? (c.cx && CATALOG[k].cat === 'auto' ? carValK(c, k) : CATALOG[k].price) : 0), 0); } /* v2.1: Autos zum Zeitwert (Zustand, Tuning, Oldtimer) */
function wealthOf(c) { return Math.round(Math.max(0, c.money) + itemValue(c)); }
function repAdd(S, c, n, why) {
  if (n > 0) n *= REP_K;
  const t0 = stufeOf(c.rep); c.rep = Math.max(0, c.rep + n); if (c.rep > (c.maxRep || 0)) c.maxRep = c.rep; const t1 = stufeOf(c.rep);
  if (t1 > t0 && stufeOf(c.maxRep) === t1 && !(c.stMax >= t1)) { c.stMax = t1; bio(S, c, 'Steigt auf: Stufe ' + (t1 + 1) + ' · ' + STUFEN[t1][0] + (why ? ' (' + why + ')' : '') + '.');
    if (t1 >= 6 && c.gang >= 0 && !(t1 < 8 && c.role === 'boss')) log(S, { text: '„' + c.nick + '“ (' + gname(c.gang) + ') steigt auf: Stufe ' + (t1 + 1) + ' · ' + STUFEN[t1][0] + '.', type: 'ruhm', color: STUFEN[t1][2], gangs: [c.gang], cid: c.id, big: t1 === 9, title: t1 === 9 ? 'Eine Legende' : undefined, story: t1 === 9 ? 'Man erzählt sich Geschichten über ' + fullName(c) + ' – in Kneipen, in Zellen, auf Schulhöfen. Wer diesen Namen trägt, muss keine Waffe mehr ziehen.' : undefined });
    if (t1 === 9) achC(S, c, 'legende'); }
}
const REP_K = 1.35;
function achC(S, c, k) { c.lastAch = { k, d: S.day }; if (c.ach.some(a => a.k === k)) return false; c.ach.push({ k, d: S.day }); bio(S, c, 'Errungenschaft: ' + ACH[k].n + '.'); c.rep += 6; return true; }
function achG(S, g, k) { g.ach = g.ach || []; if (g.ach.some(a => a.k === k)) return false; g.ach.push({ k, d: S.day }); g.respect = clamp(g.respect + 4, 0, 100);
  log(S, { text: 'Errungenschaft für die ' + gname(g.id) + ': „' + ACH[k].n + '“ – ' + ACH[k].d, type: 'erfolg', color: '#ffc23d', gangs: [g.id] }); return true; }
function achP(S, k) { const p = S.player; p.ach = p.ach || []; if (p.ach.some(a => a.k === k)) return false; p.ach.push({ k, d: S.day });
  log(S, { text: 'Deine Errungenschaft: „' + ACH[k].n + '“ – ' + ACH[k].d, type: 'erfolg', color: '#ff3ea5', pAch: k }); return true; }
function touched(S, gid, days) { const t = S.player.touched && S.player.touched[gid]; return t != null && S.day - t <= (days || 3); }
function playerHook(S, kind, gid) {
  if (kind === 'betray' && touched(S, gid, 3)) achP(S, 'p_betray');
  if (kind === 'coup' && touched(S, gid, 5)) achP(S, 'p_king');
  if (kind === 'death' && touched(S, gid, 5)) achP(S, 'p_grave');
}
function placeBiz(S, g, k) {
  const d = BIZ[k]; const used = new Set(); alive(S).forEach(o => (o.biz || []).forEach(b => used.add(b.x + ',' + b.y)));
  let cs = owned(S, g.id).filter(c => !used.has(c.x + ',' + c.y) && c.type !== 'bruecke' && (d.hq || bizFits(c, k)));
  if (d.hq) cs = cs.filter(c => c.x === g.hq[0] && c.y === g.hq[1]);
  else if (d.on) cs = cs.filter(c => c.type === d.on);
  else cs = cs.filter(c => !(c.x === g.hq[0] && c.y === g.hq[1]));
  if (!cs.length) return null;
  cs.sort((a, b) => incomeOf(S, b) - incomeOf(S, a)); return cs[Math.min(cs.length - 1, ri(S, 0, 2))];
}
function bizOptions(S, g) {
  g.biz = g.biz || []; const reserve = 15000 + g.members * 400;
  return Object.keys(BIZ).filter(k => { const d = BIZ[k]; if (d.gk && d.gk !== (g.pkey || g.key)) return false; return g.biz.filter(b => b.k === k).length < d.max && g.money >= d.price + reserve && placeBiz(S, g, k); });
}
function infOf(S, g) {
  const capt = S.cells.filter(capturable).length; const n = owned(S, g.id).length; const B = (g.biz || []).map(b => BIZ[b.k]);
  const bizInc = (g.biz || []).reduce((s, b) => s + bizIncOf(b), 0);
  const tb = S.tres ? tresBonus(S, g, 'inf') : 0; g.prest = prestigeOf(S, g);
  return { strasse: Math.round(clamp(n / capt * 220 + g.respect * 0.45 + tb + Math.min(10, g.prest / 25), 0, 100)), wirtschaft: Math.round(clamp(bizInc / 25 + Math.max(0, g.money) / 15000, 0, 100)),
    polizei: Math.round(clamp(bfx(g, 'pol') + (g.copB || 0), 0, 100)), politik: Math.round(clamp(bfx(g, 'polit') + (g.polB || 0) + (officialOf(S, g.id, 'stadtrat') ? 20 : 0), 0, 100)) };
}
function bizInc(g) { return (g.biz || []).reduce((s, b) => s + bizIncOf(b), 0); }
function hasBiz(g, k) { return (g.biz || []).some(b => b.k === k); }
function newCharLt(S, g, o) { const c = mkChar(S, Object.assign({ gang: g.id, role: 'kader', rep: ri(S, 120, 190), base: o && o.base, sex: rnd(S) < 0.2 ? 'w' : 'm' }, o || {})); return { name: c.nick, loyal: c.tr.loyal, ehrgeiz: c.tr.ehrgeiz, cid: c.id }; }
function promoteLt(S, g) {
  const cand = chars(S).filter(c => c.gang === g.id && c.role === 'mitglied' && c.st === 'frei' && c.rl !== 'anw').sort((a, b) => (b.rep + b.tr.loyal * 1.5 + b.tr.charisma * 0.3) - (a.rep + a.tr.loyal * 1.5 + a.tr.charisma * 0.3))[0];
  if (!cand) { const lt = newCharLt(S, g); g.lts.push(lt); return lt; }
  cand.role = 'kader'; cand.post = g.lts.some(l => S.ch[l.cid] && S.ch[l.cid].post === 'rh') ? 'bz' : 'rh'; { const qs = gQuarters(S, g); const used = new Set(g.lts.map(l => S.ch[l.cid] && S.ch[l.cid].bz)); cand.bz = cand.post === 'bz' ? (qs.find(q => !used.has(q)) || qs[0] || null) : null; }
  repAdd(S, cand, 40, 'Beförderung'); achC(S, cand, 'aufsteiger'); S.stats.postUp = (S.stats.postUp || 0) + 1; const tt = roleTitle(S, cand); const wo = cand.post === 'bz' && cand.bz ? ' ' + inQ(cand.bz) : '';
  rCar(S, cand, 'Wird ' + tt + ' (' + (cand.post === 'rh' ? 'Rechte Hand' : 'Bezirkschef' + (cand.sex === 'w' ? 'in' : '')) + ')' + wo + '.'); bio(S, cand, 'Steigt in die Führungsriege der ' + gname(g.id) + ' auf: ' + tt + wo + '.');
  const lt = { name: cand.nick, loyal: cand.tr.loyal, ehrgeiz: cand.tr.ehrgeiz, cid: cand.id }; g.lts.push(lt);
  if (cand.rep > 80) log(S, { text: vary(S, 'kdr', ['„' + cand.nick + '“ wird ' + tt + ' der ' + gname(g.id) + wo + '.', 'Beförderung bei den ' + gname(g.id) + ': „' + cand.nick + '“ sitzt jetzt mit am Tisch des Anführers – als ' + tt + '.', '„' + cand.nick + '“ steigt bei den ' + gname(g.id) + ' auf – ' + tt + (cand.post === 'bz' ? ', mit eigenem Bezirk' + wo : '') + '.', 'Aufstieg: Der Anführer der ' + gname(g.id) + ' macht „' + cand.nick + '“ ' + zumT(S, cand) + '.']), type: 'ruhm', color: g.color, gangs: [g.id], cid: cand.id });
  return lt;
}
function fate(S, cid, st, o) { if (cid == null) return; S.fate[cid] = Object.assign({ st }, o || {}); }
let GLC = null; /* v2.3: Mitgliederlisten je Gang, gültig pro Tag und neue Figuren werden nachgetragen – nur zum Auswählen, Treffer werden geprüft */
function gangList(S, gid) { if (!GLC || GLC.S !== S || GLC.d !== S.day) GLC = { S, d: S.day, m: byGang(S) }; return GLC.m[gid] || []; }
function glAdd(S, c) { if (GLC && GLC.S === S && c.gang != null && c.gang >= 0) { const L = GLC.m[c.gang] || (GLC.m[c.gang] = []); if (!L.includes(c)) L.push(c); } } /* neue Figuren / Gangwechsel nachtragen */
function pickActor(S, gid, w) {
  const cs = gangList(S, gid).filter(c => c.gang === gid && c.st === 'frei' && c.role !== 'boss'); if (!cs.length) return null;
  let tot = 0; const ws = cs.map(c => { const v = 1 + c.tr[w || 'grausam'] / 25 + c.rep / 80; tot += v; return v; }); let r = rnd(S) * tot;
  for (let i = 0; i < cs.length; i++) { r -= ws[i]; if (r <= 0) return cs[i]; } return cs[cs.length - 1];
}
function dFreeze(S, c) { if (c.dRole) return; c.dRole = { role: c.role, post: c.post || null, rl: c.rl || null, rr: c.rr || 0, t: roleTitle(S, c), g: c.gang }; }
function dRoleMigrate(S) { chars(S).forEach(c => { if (c.st === 'tot' && !c.dRole) { const st = c.st; c.st = 'x'; dFreeze(S, c); c.st = st; } }); }
/* v2.0: Offene Rechnungen schließen, sobald einer der beiden tot ist */
function revClose(S, c, killer) { if (c.rev) { c.revEnd = { t: c.rev.t, d: S.day, k: 'tot' }; c.rev = null; }
  chars(S).forEach(h => { if (!h.rev || h.rev.t !== c.id || h === c) return; if (!killer || killer.id !== h.id) bio(S, h, 'Die Rechnung mit „' + c.nick + '“ ist geschlossen – ' + (killer ? 'ein anderer war schneller' : 'der Tod kam ihm zuvor') + '.'); h.revEnd = { t: c.id, d: S.day, k: killer && killer.id === h.id ? 'rache' : 'tot' }; h.rev = null; S.stats.revClosed = (S.stats.revClosed || 0) + 1; }); }
function revMigrate(S) { chars(S).forEach(h => { if (h.rev && (h.st === 'tot' || !S.ch[h.rev.t] || S.ch[h.rev.t].st === 'tot')) h.rev = null; }); }
function killChar(S, c, killer, how) {
  if (!c || c.st === 'tot') return; vtAdd(S, c, 'tot', killer); dFreeze(S, c); c.st = 'tot'; c.died = S.day; c.how = how || 'getötet'; c.killer = killer ? killer.id : null; if (GCH) GCH.onDeath(S, c, killer); /* v1.5: Gedenkstätte */
  bio(S, c, 'Stirbt: ' + c.how + (killer ? ' – durch „' + killer.nick + '“ (' + gname(killer.gang) + ')' : '') + '.');
  const g = S.gangs[c.gang]; if (g && c.items.length) { g.money += Math.round(itemValue(c) * 0.25); c.lost = c.items.slice(); c.items = []; }
  if (g && g.alive) rufHit(S, g, (c.role === 'boss' || g.leader.cid === c.id ? RUFX.boss : c.role === 'kader' ? RUFX.kader : RUFX.mitglied) * (killer ? 1 : 0.5), c.role === 'boss' || g.leader.cid === c.id ? 'boss' : c.role === 'kader' ? 'kader' : 'mitglied'); /* v2.3: Tote kosten Ruf */
  if (killer) { killer.kills++; rpAdd(killer, killer.rl === 'vollstrecker' ? 2 : 0.5); const kg = S.gangs[killer.gang]; if (kg) kg.kills = (kg.kills || 0) + 1;
    if (kg && g && kg.id !== g.id && !warBetween(S, kg.id, g.id) && (c.role !== 'mitglied' || tierOf(c.rep) >= 1 || rnd(S) < 0.35)) { grv(S, g.id, kg.id, 'mord', 'Mord an „' + c.nick + '“', c.role === 'boss' ? 40 : c.role === 'kader' ? 25 : 10); addTen(S, g.id, kg.id, c.role === 'mitglied' ? 2 : 8); }
    repAdd(S, killer, 8 + (c.role === 'boss' ? 90 : c.role === 'kader' ? 30 : 0) + tierOf(c.rep) * 6, 'Kill'); bio(S, killer, 'Tötet „' + c.nick + '“ (' + gname(c.gang) + ').');
    achC(S, killer, 'blut'); if (killer.kills >= 10) achC(S, killer, 'killer'); if (c.role === 'boss') achC(S, killer, 'koenigsmoerder');
    // Rache der Freunde
    c.friends.map(id => S.ch[id]).filter(f => f && f.st !== 'tot' && f.gang !== killer.gang && !f.rev && (f.tr.grausam > 55 || f.tr.loyal > 70)).slice(0, c.role === 'mitglied' ? 1 : 2).forEach(f => { { f.rev = { t: killer.id, why: c.id, since: S.day }; bio(S, f, 'Schwört Rache für „' + c.nick + '“.'); } });
    if (c.role !== 'mitglied' || tierOf(c.rep) >= 1) S.blood[c.fam] = { fam: c.fam, vs: killer.gang, by: killer.id, gen: c.gen, day: S.day, victim: c.id, from: c.gang };
    killer.wanted = clamp((killer.wanted || 0) + 0.7, 0, 5);
  }
  if (killer) { krec(S, killer, c, null, c.how); evKill(S, c, killer); }
  revClose(S, c, killer);
  if (killer && g) { const kg = S.gangs[killer.gang]; if (kg && kg.id !== g.id && (c.role === 'boss' || g.leader.cid === c.id)) { S.revWar = S.revWar || []; S.revWar.push({ a: g.id, b: kg.id, cid: c.id, k: killer.id, d: S.day }); S.stats.bossKillE = (S.stats.bossKillE || 0) + 1; } }
  if (c.spouse && S.ch[c.spouse] && S.ch[c.spouse].st !== 'tot') { const sp = S.ch[c.spouse]; bio(S, sp, 'Verliert den Ehepartner „' + c.nick + '“.'); if (killer && killer.gang !== sp.gang && !sp.rev) sp.rev = { t: killer.id, why: c.id, since: S.day }; }
  hofCheck(S, c);
}
function injure(S, c, days, why) { vtAdd(S, c, 'verletzt', null); if (c.chrom && c.chrom.slots && c.chrom.slots.panzer && days > 1) days = Math.max(1, Math.round(days * 0.65)); /* Mega 2.6: Panzerhaut */ wrec(S, c, days, why); const hg = S.gangs[c.gang]; if (hg && PAT && days > 1) days = Math.max(1, Math.round(days * PAT.mul(S, hg, 'hosp'))); /* v1.5: Krankenhauszeit */ if (hg && days > 2) { const hl = bfx(hg, 'heal'); if (hl) days = Math.ceil(days * (1 - Math.min(0.45, 0.25 * hl))); } if (hg && hg.pe && hg.pe.heal && days > 2) days = Math.ceil(days * 0.75); /* Update 2 (Punkt 6): Klinik/Apotheke-Orte wirken */ if (hg && hg.bon && hg.bon.heli && days > 3) { days = Math.ceil(days * 0.6); if (rnd(S) < 0.3) bio(S, c, 'Per Hubschrauber in die Privatklinik ausgeflogen.'); } c.st = 'verletzt'; c.until = S.day + days; c.wounds++; bio(S, c, 'Schwer verletzt – ' + days + ' Tage außer Gefecht.'); if (c.wounds >= 3) achC(S, c, 'zaeh'); }
function arrest(S, c, days, why) { vtAdd(S, c, 'knast', null); why = why || (S._ctx && S._ctx.how) || 'Festnahme';
  if (days < 900 && c.role !== 'boss' && c.gang >= 0 && rnd(S) < 0.3) { S.stats.arrSoft = (S.stats.arrSoft || 0) + 1; if (rnd(S) < 0.2) bio(S, c, 'Wird festgenommen, aber nach ein paar Stunden mangels Beweisen wieder freigelassen.'); return false; } /* Mega 2.6: weniger Verhaftungen */
  S.stats.arrN = (S.stats.arrN || 0) + 1;
  if (days < 900 && jetEscape(S, c)) return false;
  if (days < 900 && c.role !== 'boss' && c.gang >= 0 && rnd(S) < pB(S, S.gangs[c.gang], 'esc')) { bio(S, c, 'Entkommt der Festnahme im getunten Wagen der Gang.'); S.stats.pstEsc = (S.stats.pstEsc || 0) + 1; return false; }
  if (days < 900 && c.role !== 'boss' && c.gang >= 0 && S.gangs[c.gang] && rnd(S) < Math.min(0.4, bfx(S.gangs[c.gang], 'esc') * 0.1)) { bio(S, c, 'Taucht über einen Fluchtpunkt der Gang ab, bevor die Handschellen klicken.'); S.stats.bizEsc = (S.stats.bizEsc || 0) + 1; return false; }
  if (days < 900 && c.rl === 'fahrer' && c.role !== 'boss' && rnd(S) < 0.08 + 0.05 * (c.rr || 0)) { bio(S, c, 'Hängt die Streife in einer Verfolgungsjagd ab.'); rpAdd(c, 1); S.stats.drvEsc = (S.stats.drvEsc || 0) + 1; return false; }
  if (days >= 900) { c.st = 'knast'; c.until = S.day + days; c.arrests++; c.rep += 4; bio(S, c, 'Sitzt in Untersuchungshaft.'); jrec(S, c, days, 'U-Haft: ' + why); return; }
  if (officialOf(S, c.gang, 'richterin')) days = Math.max(2, Math.ceil(days / 2));
  { const bg = S.gangs[c.gang]; if (bg && bg.alive && bg.leader.cid === c.id) { if (rnd(S) < 0.2) jailBoss(S, bg, c, days, why); else bio(S, c, 'Entwischt einer Festnahme – Anwälte, Leibwächter, Hintertür.'); return; } }
  c.st = 'knast'; c.until = S.day + days; c.arrests++; bio(S, c, 'Verhaftet – ' + days + ' Tage Knast.'); c.rep += 4; copCredit(S, c, why); jrec(S, c, days, why);
  if (c.items.length && rnd(S) < 0.5) { const k = c.items.splice(ri(S, 0, c.items.length - 1), 1)[0]; bio(S, c, CATALOG[k].name + ' beschlagnahmt.'); }
}
function joinGang(S, c, g, why) { c.joinD = S.day; if (GLC && GLC.S === S) GLC.m[g.id] && GLC.m[g.id].push(c); /* v2.3 */
  const old = c.gang; c.gang = g.id; c.role = 'mitglied'; c.post = null; c.bz = null; c.st = 'frei'; c.inGang = S.day; if (S._roleV) { c.rl = null; roleInit(S, c); } if (!c.hist.includes(g.id)) c.hist.push(g.id); g.members++;
  bio(S, c, (old >= 0 && old !== g.id ? 'Läuft über zu den ' : 'Schließt sich den ') + gname(g.id) + ' an' + (why ? ' (' + why + ')' : '') + '.');
  if (old >= 0 && old !== g.id) { rufHit(S, S.gangs[old], RUFX.ueberlaeufer * (tierOf(c.rep) >= 2 ? 3 : 1), 'ueberlaeufer'); /* v2.3 */ achC(S, c, 'ueberlaeufer'); if (tierOf(c.rep) >= 2) log(S, { text: '„' + c.nick + '“ läuft von den ' + gname(old) + ' zu den ' + gname(g.id) + ' über.', type: 'intrige', color: g.color, gangs: [g.id, old], cid: c.id }); }
}
function recruitChar(S, g) {
  const fams = Object.values(S.blood).filter(b => b.from === g.id || rnd(S) < 0.3);
  if (fams.length && rnd(S) < 0.1) { const b = pick(S, fams); const victim = S.ch[b.victim]; const killer = S.ch[b.by];
    const c = mkChar(S, { gang: g.id, fam: b.fam, gen: b.gen + 1, kin: b.victim, age: ri(S, 16, 22), base: { grausam: 70, loyal: 70 }, bio: (rnd(S) < 0.5 ? 'Kind' : 'Neffe/Nichte') + ' von „' + (victim ? victim.nick : '?') + '“ ' + b.fam + '. Schließt sich den ' + gname(g.id) + ' an – mit einer offenen Rechnung.' });
    let tgt = killer && killer.st !== 'tot' ? killer : null; if (!tgt && S.gangs[b.vs] && S.gangs[b.vs].alive) tgt = CH(S, S.gangs[b.vs].leader.cid);
    if (tgt && tgt.gang !== g.id) { c.rev = { t: tgt.id, why: b.victim, since: S.day, blood: 1 }; log(S, { text: 'Blutfehde in ' + (b.gen + 1) + '. Generation: ' + fullName(c) + ' (' + gname(g.id) + ') sucht „' + tgt.nick + '“' + (tgt.gang >= 0 ? ' (' + gname(tgt.gang) + ')' : '') + '.', type: 'rache', color: '#ff2e55', gangs: tgt.gang >= 0 ? [g.id, tgt.gang] : [g.id], cid: c.id }); }
    return c; }
  return mkChar(S, { gang: g.id, rep: ri(S, 0, 15) });
}
/* Gleicht Charakter-Liste mit den Gang-Zahlen ab (nach jedem Tick und Eingriff) */
function syncWorld(S) {
  const lead = {}; S.gangs.forEach(g => { if (!g.alive) return; if (g.leader.cid != null) lead[g.leader.cid] = [g.id, 'boss']; g.lts.forEach(l => { if (l.cid != null) lead[l.cid] = [g.id, 'kader']; }); });
  // Anführer & Führungsriege ohne Charakter anlegen
  S.gangs.forEach(g => { if (!g.alive) return;
    if (g.leader.cid == null || !S.ch[g.leader.cid] || S.ch[g.leader.cid].st === 'tot') { const nm = (g.leader.name || '').match(/„([^“]+)“/); const c = mkChar(S, { gang: g.id, role: 'boss', nick: nm ? nm[1] : undefined, tr: g.leader.traits, rep: ri(S, 300, 380) }); g.leader.cid = c.id; lead[c.id] = [g.id, 'boss']; }
    g.lts.forEach(l => { if (l.cid == null || !S.ch[l.cid] || S.ch[l.cid].st === 'tot') { const c = mkChar(S, { gang: g.id, role: 'kader', nick: l.name, rep: ri(S, 120, 180), base: { loyal: l.loyal, ehrgeiz: l.ehrgeiz } }); l.cid = c.id; lead[c.id] = [g.id, 'kader']; } }); });
  // Rollen & Wechsel
  chars(S).forEach(c => { if (c.st === 'tot') return; const L = lead[c.id];
    if (L) { const [gid, role] = L; const g = S.gangs[gid];
      if (c.gang !== gid) { if (!c.hist.includes(gid)) c.hist.push(gid); bio(S, c, role === 'boss' ? 'Gründet/führt die ' + gname(gid) + '.' : 'Wechselt in die Führungsriege der ' + gname(gid) + '.'); c.gang = gid; c.inGang = S.day; }
      if (role === 'boss' && c.role !== 'boss') { achC(S, c, 'boss'); repAdd(S, c, 100, anf(c)); bio(S, c, 'Wird ' + anf(c) + ' der ' + gname(gid) + '.'); }
      if (role === 'kader' && c.role === 'mitglied') { achC(S, c, 'aufsteiger'); repAdd(S, c, 30, 'Führungsposten'); }
      c.role = role; const vz = role === 'boss' && g.vize && g.vize.boss === c.id && c.st === 'knast'; const hurt = c.st === 'verletzt' && c.until > S.day; /* v2.3: Verletzungen der Führung bleiben bestehen; solange zählt die Figur – wie verletztes Fußvolk – nicht als Mitglied */ if (hurt && !c.hurtOut) { c.hurtOut = 1; g.members = Math.max(0, g.members - 1); } if (!vz && !hurt) c.st = 'frei'; if (role === 'boss') { if (!g.vize) c.tr = Object.assign({}, g.leader.traits); g.leader.name = fullName(c); } else { const l = g.lts.find(x => x.cid === c.id); if (l) l.name = c.nick; }
      return; }
    if (c.role === 'boss' || c.role === 'kader') { const f = S.fate[c.id] || { st: S.gangs[c.gang] && S.gangs[c.gang].alive ? 'tot' : 'flucht', how: 'verschwindet spurlos' };
      const wasBoss = c.role === 'boss'; if (f.st === 'tot') dFreeze(S, c); /* v2.0: Titel vor dem Zurückstufen einfrieren */ c.role = 'mitglied'; c.post = null; c.bz = null;
      if (f.st === 'tot') killChar(S, c, CH(S, f.killer), f.how || (wasBoss ? 'gestürzt und getötet' : 'getötet'));
      else if (f.st === 'knast') arrest(S, c, f.days || ri(S, 15, 35));
      else if (f.st === 'flucht') { bio(S, c, f.how || 'Taucht unter.'); c.gang = -1; c.st = 'frei'; }
      else c.st = 'frei'; }
  });
  S.fate = {};
  // tote Gangs: Mitglieder verstreuen sich
  S.gangs.forEach(g => { if (g.alive) return; chars(S).forEach(c => { if (c.gang === g.id && c.st !== 'tot') { bio(S, c, 'Die ' + gname(g.id) + ' gibt es nicht mehr.'); c.gang = -1; c.role = 'mitglied'; } }); });
  // Fußvolk abgleichen – Pass 1: Verluste mit Ursache
  const deficits = [];
  const BG = byGang(S); alive(S).forEach(g => {
    const need = Math.max(0, g.members - ldN(S, g));
    const sold = (BG[g.id] || []).filter(c => c.gang === g.id && c.role === 'mitglied' && c.st === 'frei');
    let excess = sold.length - need;
    (g.pend || []).forEach(p => { S._ctx = p; while (p.n > 0 && excess > 0 && sold.length) { const v = sold.splice(ri(S, 0, sold.length - 1), 1)[0]; p.n--; excess--;
      if (p.f === 'kampf') { if (rnd(S) < (p.kp != null ? p.kp : 0.55)) { const k = pickActor(S, p.by); killChar(S, v, k, p.how || 'im Straßenkampf erschossen'); if (p.war) warRec(S, p.war, g.id, 'tot', k, v, p.how || 'im Straßenkampf erschossen' + (k ? ' (Täter: „' + k.nick + '“)' : '')); } else { injure(S, v, ri(S, 5, 14)); if (p.war) warRec(S, p.war, g.id, 'verl', null, v); if (p.by != null && rnd(S) < 0.35) makeNemesis(S, v, pickActor(S, p.by)); } }
      else if (p.f === 'knast') { if (arrest(S, v, ri(S, 8, 26)) === false) { g.members++; S.stats.arrEsc = (S.stats.arrEsc || 0) + 1; /* entkommen: bleibt Mitglied */ if (p.war) { const w9 = warById(S, p.war); if (w9) wEvAdd(S, w9, { id: -1 - (S.evId || 0), day: S.day, time: null, text: '„' + v.nick + '“ (' + gname(g.id) + ') entkommt der Polizei.', cid: v.id, type: 'polizei', gangs: [g.id] }); } } else if (p.war) warRec(S, p.war, g.id, 'knast', null, v); }
      else if (p.f === 'split' && S.gangs[p.by] && S.gangs[p.by].alive) { v.gang = p.by; v.inGang = S.day; if (!v.hist.includes(p.by)) v.hist.push(p.by); bio(S, v, 'Folgt der Abspaltung zu den ' + gname(p.by) + '.'); }
      else { v.gang = -1; bio(S, v, p.f === 'pleite' ? 'Steigt aus – die Gang zahlt nicht mehr.' : 'Verlässt die Gang.'); } } }); delete S._ctx;
    g.pend = [];
    while (excess > 0 && sold.length) { /* v2.0: Coup-Crew (c.hs) steigt zuletzt aus */ const nh = sold.filter(c => !c.hs); const v = nh.length ? sold.splice(sold.indexOf(nh[ri(S, 0, nh.length - 1)]), 1)[0] : sold.splice(ri(S, 0, sold.length - 1), 1)[0]; excess--; v.gang = -1; bio(S, v, 'Verlässt die Gang.'); }
    if (excess < 0) deficits.push([g, -excess]);
  });
  // Pass 2: fehlende Leute – Abspaltungen zuerst, dann neue Rekruten
  deficits.forEach(([g, n]) => { const sold = chars(S).filter(c => c.gang === g.id && c.role === 'mitglied' && c.st === 'frei').length; const need = Math.max(0, g.members - ldN(S, g)); for (let i = sold; i < need; i++) recruitChar(S, g); });
  // Besitz der Gangs prüfen (Blocks verloren → Geschäft weg oder übernommen)
  alive(S).forEach(g => { g.biz = (g.biz || []).filter(b => { const c = cell(S, b.x, b.y); if (c && c.owner === g.id) return true;
    const ng = c && c.owner >= 0 ? S.gangs[c.owner] : null; const d = BIZ[b.k];
    if (ng && ng.alive && rnd(S) < 0.55 && (() => { ng.biz = ng.biz || []; const nb = { k: b.k, x: b.x, y: b.y, day: S.day, from: g.id, lv: b.lv || 1 }; if ((d.gk && d.gk !== (ng.pkey || ng.key)) || ng.biz.some(x => x.k === b.k)) { if (!bizConvert(S, ng, nb)) return false; } else if (bizAff(ng, d) < 1) { const off = ng.biz.filter(x => BIZ[x.k] && !BIZ[x.k].gk && bizAff(ng, BIZ[x.k]) < 1).length; if ((off + 1) / (ng.biz.length + 1) > 0.3) bizConvert(S, ng, nb); } /* Update 3: neue Besitzer bauen charakterfremde Läden um (wie bizChoice, höchstens ~30 % fremd) */ ng.biz.push(nb); return true; })()) {
      log(S, { text: 'Die ' + gname(ng.id) + ' übernehmen ' + d.name + ' der ' + gname(g.id) + ' in ' + cellName(c) + '.', type: 'besitz', color: ng.color, gangs: [ng.id, g.id], cell: [b.x, b.y], big: d.price >= 120000, title: 'Übernahme', chaos: 3, cid: ng.leader.cid }); }
    else if (c) log(S, { text: d.name + ' der ' + gname(g.id) + ' in ' + cellName(c) + ' brennt nieder.', type: 'besitz', color: '#ff8a3d', gangs: [g.id], cell: [b.x, b.y] });
    return false; }); });
  S.gangs.forEach(g => { if (!g.alive) g.biz = []; });
}
/* ---------- v0.6: Hauptquartiere ---------- */
function hqPerk(S, h, gid) { const T0 = TXT.HQ[h.gk]; if (!T0) return {}; const f = (gid === h.orig ? 1 : 0.5) * (0.6 + 0.4 * h.lvl); const r = {}; Object.keys(T0.perk).forEach(k => { const v = T0.perk[k]; r[k] = k === 'cop' ? 1 - (1 - v) * f : k === 'heal' ? v : k === 'def' ? v : v * f; }); return r; }
function hqDef(S, h, gid) { const T0 = TXT.HQ[h.gk] || { perk: {} }; const g = S.gangs[gid]; return 1.3 + 0.15 * (h.lvl - 1) + (gid === h.orig ? (T0.perk.def || 0) + (g && S.tres ? tresBonus(S, g, 'def') : 0) : 0) - 0.08 * (h.dmg || 0); }
function hqName(h) { return (TXT.HQ[h.gk] || {}).name || 'Hauptquartier'; }
function hqMid(h) { return hqName(h).replace(/^Die /, 'die ').replace(/^Der /, 'der ').replace(/^Das /, 'das '); }
function hqDaily(S) { const st = S.hqSt = S.hqSt || { sieg: 0, fall: 0, back: 0, up: 0 };
  (S.hqb || []).forEach(h => { const c = cell(S, h.x, h.y); if (!c) return; const og = S.gangs[h.orig]; const own = c.owner >= 0 ? S.gangs[c.owner] : null;
    if (!og || !og.alive) return;
    if (c.owner !== h.orig && !h.lost) { st.fall++; h.lost = S.day; h.by = c.owner; h.lvl = Math.max(1, h.lvl - 1); h.dmg = 0;
      const loot = Math.max(0, Math.round(og.money * 0.15)); og.money -= loot; if (own) { own.money += loot; own.respect = clamp(own.respect + 8, 0, 100); }
      og.respect = clamp(og.respect - 12, 0, 100); og.defeats += 2;
      const alt = owned(S, og.id).sort((a, b) => incomeOf(S, b) - incomeOf(S, a))[0]; if (alt) og.hq = [alt.x, alt.y];
      log(S, { text: (own ? gname(own.id) + ' stürmen ' + hqMid(h) : 'Gefallen: ' + hqName(h)) + ', das Hauptquartier der ' + gname(og.id) + '. ' + (loot ? 'Beute: ' + loot.toLocaleString('de-DE') + ' $. ' : '') + (alt ? 'Die ' + gname(og.id) + ' ziehen sich in ein Notquartier ' + poiAt(alt) + ' zurück.' : ''), type: 'krieg', color: own ? own.color : '#ff2e55', gangs: own ? [own.id, og.id] : [og.id], cell: [h.x, h.y], big: true, title: 'Hauptquartier gefallen!', chaos: 14, cid: og.leader.cid });
      fx(S, 'boom', h.x, h.y, own ? own.color : '#ff2e55'); return; }
    if (c.owner === h.orig && h.lost) { st.back++; h.lost = 0; og.hq = [h.x, h.y]; og.respect = clamp(og.respect + 10, 0, 100);
      log(S, { text: 'Rückeroberung: Die ' + gname(og.id) + ' holen sich ' + hqMid(h) + ' zurück. Die Gangfarbe weht wieder über dem Hauptquartier.', type: 'krieg', color: og.color, gangs: [og.id], cell: [h.x, h.y], prio: 2, chaos: 6 }); return; }
    if (h.lost) return;
    // Belagerung im Krieg: Feinde direkt am HQ
    const foes = []; warsOf(S, og.id).forEach(w => (w.A.includes(og.id) ? w.B : w.A).forEach(x => foes.push(x))); const adj = neigh(S, c).filter(n => n.owner >= 0 && foes.includes(n.owner));
    if (adj.length && rnd(S) < 0.07 * adj.length) { st.sieg++; const f = S.gangs[adj[0].owner]; h.dmg = (h.dmg || 0) + 1; og.members = Math.max(1, og.members - 1); og.money = Math.max(0, og.money - 2500);
      let t = 'Belagerung: Die ' + gname(f.id) + ' beschießen ' + hqMid(h) + ' der ' + gname(og.id) + '.';
      if (h.dmg >= 3 && h.lvl > 1) { h.lvl--; h.dmg = 0; t += ' Der Ausbau ist zerstört – nur noch ' + TXT.HQ_LVL[h.lvl] + '.'; } else t += ' Schäden an Mauern und Fenstern.';
      log(S, { text: t, type: 'krieg', color: f.color, gangs: [f.id, og.id], cell: [h.x, h.y], prio: h.dmg >= 2 ? 2 : 1 }); fx(S, 'kampf', h.x, h.y, f.color); return; }
    if (!adj.length && h.dmg && rnd(S) < 0.15) h.dmg--;
    // Ausbau
    const cost = 60000 * h.lvl * h.lvl; if (h.lvl < 3 && !h.dmg && S.day > 20 * h.lvl && og.money > cost * 2 + 30000 && rnd(S) < 0.02) { st.up++; og.money -= cost; led(S, og, 'Ausbau des Hauptquartiers', -cost); h.lvl++; og.hqUp = S.day;
      log(S, { text: 'Die ' + gname(og.id) + ' bauen ' + hqMid(h) + ' aus (' + TXT.HQ_LVL[h.lvl] + ', ' + cost.toLocaleString('de-DE') + ' $): mehr Mauern, mehr Kameras, mehr Boni.', type: 'besitz', color: og.color, gangs: [og.id], cell: [h.x, h.y], prio: 1 }); }
  });
}
function worldDaily(S) { hqDaily(S);
  const all = chars(S); let ON = null; const ownN = gid => { if (!ON) { ON = {}; S.cells.forEach(c => { if (c.owner >= 0) ON[c.owner] = (ON[c.owner] || 0) + 1; }); } return ON[gid] || 0; }; /* v2.3: Blockzahl einmal zählen statt je Figur */
  // Wetter
  const wx = S.city.wx; if (wx.until <= S.day) { const r = rnd(S); const k = r < 0.5 ? 'klar' : r < 0.64 ? 'regen' : r < 0.78 ? 'smog' : r < 0.9 ? 'nebel' : 'gewitter'; const ch = k !== wx.k; wx.k = k; wx.until = S.day + ri(S, 2, 5);
    if (ch && k !== 'klar') log(S, { text: { smog: 'Neon-Smog hängt über der Stadt. Die Sicht ist schlecht, die Polizei fährt langsamer.', nebel: 'Dichter Nebel über der Stadt – ideales Wetter für Hinterhalte.', gewitter: 'Wetterleuchten über der Bucht. Donner rollt durch die Häuserschluchten.', regen: 'Regen über der Stadt. Die Straßen spiegeln das Neon, die Passanten bleiben zu Hause.' }[k], type: 'wetter', color: '#7fb0ff' }); }
  // Status: Genesung, Entlassung
  all.forEach(c => { if (c.st === 'tot') return;
    if ((c.st === 'verletzt' || c.st === 'knast') && c.until <= S.day) { const was = c.st; c.st = 'frei'; const g = S.gangs[c.gang];
      if (was === 'knast') { achC(S, c, 'knast'); bio(S, c, 'Kommt aus dem Knast.'); c.lastOut = S.day; jclose(S, c); }
      if (c.hurtOut) { delete c.hurtOut; if (g && g.alive && c.gang === g.id) g.members++; } /* v2.3: verletzte Führung kehrt zurück */
      else if (g && g.alive && g.leader.cid === c.id) { /* Boss kehrt zurück – zählte die ganze Zeit als Mitglied */ }
      else if (g && g.alive && !(was === 'knast' && c.tr.loyal < 30 && rnd(S) < 0.4) && (c.role !== 'mitglied' || g.members <= ownN(g.id) * 3 + 6)) { g.members++; if (was === 'knast' && tierOf(c.rep) >= 2 && (tierOf(c.rep) >= 3 || memOk(S, 'out' + g.id, 25)) && (memSet(S, 'out' + g.id), 1)) log(S, { /* v2.3: Entlassungen einfacher Leute höchstens alle 25 Tage je Gang */ text: vary(S, 'out', ['„' + c.nick + '“ ist wieder draußen und zurück bei den ' + gname(g.id) + '.', 'Das Tor der JVA öffnet sich: „' + c.nick + '“ (' + gname(g.id) + ') ist frei. Draußen wartet ein schwarzer Wagen.', 'Entlassen: „' + c.nick + '“ kehrt zu den ' + gname(g.id) + ' zurück – mit neuen Kontakten aus dem Knast.', '„' + c.nick + '“ (' + gname(g.id) + ') hat die Zeit abgesessen. Erster Weg: zum Barbier.']), type: 'info', color: g.color, gangs: [g.id], cid: c.id }); }
      else { c.gang = -1; c.role = 'mitglied'; } }
    c.rep += c.role === 'mitglied' ? 0.12 : 0.25;
    if (S.day - c.inGang === 100 && c.gang >= 0) achC(S, c, 'veteran');
  });
  // Lose Charaktere suchen eine neue Gang
  const al = alive(S);
  all.forEach(c => { if (c.st !== 'frei' || c.gang !== -1 || !al.length || rnd(S) > 0.18) return;
    let best = null, bs = -1e9; al.forEach(g => { if (g.members > ownN(g.id) * 2.5 + 6) return; const s = strength(g) * rr(S, 0.6, 1.4) + (c.rev && S.ch[c.rev.t] && S.ch[c.rev.t].gang !== g.id ? 30 : 0) - (c.hist.includes(g.id) ? 25 : 0); if (s > bs) { bs = s; best = g; } });
    if (best) joinGang(S, c, best, 'auf der Suche nach Schutz'); else if (S.day - (c.bio.length ? c.bio[c.bio.length - 1].d : 0) > 30 && rnd(S) < 0.1) { bio(S, c, 'Verlässt die Stadt.'); c.st = 'tot'; c.died = S.day; c.how = 'hat die Stadt verlassen'; c.gone = 1; } });
  // Überläufer aus schwachen Gangs
  al.forEach(g => { if (g.defeats < 2.5 && g.money >= 0) return; const others = al.filter(o => o.id !== g.id && strength(o) > strength(g)); if (!others.length) return;
    chars(S).filter(c => c.gang === g.id && c.role === 'mitglied' && c.st === 'frei').forEach(c => { if (rnd(S) < 0.012 * (100 - c.tr.loyal) / 50 * (PAT ? PAT.mul(S, g, 'verrat') : 1) * cohF(g) && g.members > 4) { const to = others.reduce((a, b) => S.rel[b.id][g.id].op < S.rel[a.id][g.id].op ? b : a); g.members--; joinGang(S, c, to, 'die alte Gang geht unter'); } }); });
  // Blutrache
  all.forEach(c => { if (!c.rev || c.st !== 'frei' || c.gang < 0) return; const t = S.ch[c.rev.t];
    if (!t || t.st === 'tot' || t.gang === c.gang || S.day - c.rev.since > 120) { if (t && t.st === 'tot' && t.killer !== c.id) bio(S, c, 'Die Rache an „' + t.nick + '“ hat ein anderer erledigt.'); c.rev = null; return; }
    if (t.gang < 0 || t.st !== 'frei' || rnd(S) > 0.007 + c.tr.grausam / 6000 + (S.city.wx.k === 'nebel' ? 0.008 : 0) + (c.rev.bounty ? 0.03 : 0)) return;
    const tg = S.gangs[t.gang], cg = S.gangs[c.gang]; if (!tg || !tg.alive || !cg) return;
    const safe = t.items.some(k => CATALOG[k].safe) ? 0.2 : 0;
    const victim = S.ch[c.rev.why]; const vn = c.rev.bounty ? 'ein Kopfgeld' : victim ? '„' + victim.nick + '“' : 'einen Freund';
    S.rel[tg.id][cg.id].op = clamp(S.rel[tg.id][cg.id].op - 20, -100, 100); S.rel[tg.id][cg.id].lastAtk = S.day; withG(S, c.rev.bounty ? 'anschlag' : 'mord', c.rev.bounty ? 'Kopfgeldjagd auf „' + t.nick + '“' : 'Blutrache an „' + t.nick + '“', () => addTen(S, tg.id, cg.id, 5));
    const waited = S.day - c.rev.since; S.stats.revenge = (S.stats.revenge || 0) + 1; /* v2.3: Racheakte zählen */
    if (rnd(S) < 0.5 + (c.rep - t.rep) / 900 - safe) {
      achC(S, c, 'raecher'); repAdd(S, c, 25, 'Rache'); c.rev = null;
      if (t.role === 'boss' && bodyguard(S, tg, c)) { /* Leibwächter */ } else if (t.role === 'boss') { fate(S, t.id, 'tot', { killer: c.id, how: 'aus Blutrache erschossen' }); const e = leaderDies(S, tg, 'wird von „' + c.nick + '“ (' + gname(cg.id) + ') aus Blutrache für ' + vn + ' erschossen', []); if (e) { e.title = 'Blutrache'; const nw = S.news.find(n => n.id === e.id); if (nw) { nw.title = 'Blutrache'; nw.head = newsHead(S, e); } } }
      else if (t.role === 'kader') { const i = tg.lts.findIndex(l => l.cid === t.id); if (i >= 0) tg.lts.splice(i, 1); tg.members = Math.max(0, tg.members - 1); fate(S, t.id, 'tot', { killer: c.id, how: 'aus Blutrache erschossen' });
        log(S, { text: 'Blutrache: „' + c.nick + '“ (' + gname(cg.id) + ') erschießt ' + roleTitle(S, t) + ' „' + t.nick + '“ der ' + gname(tg.id) + ' – für ' + vn + '.', story: 'Es gibt Schulden, die man nicht mit Geld bezahlt. ' + fullName(c) + ' hat ' + waited + ' Tage gewartet. Jetzt wird zurückgeschossen.', type: 'rache', color: '#ff2e55', gangs: [cg.id, tg.id], big: true, title: 'Blutrache', chaos: 10, cid: c.id }); }
      else { tg.members = Math.max(0, tg.members - 1); killChar(S, t, c, c.rev && c.rev.bounty ? 'für ein Kopfgeld erschossen' : 'aus Blutrache erschossen'); if (tierOf(t.rep) >= 1 || tierOf(c.rep) >= 2) log(S, { text: vary(S, 'rvk', ['Blutrache: „' + c.nick + '“ (' + gname(cg.id) + ') erschießt „' + t.nick + '“ (' + gname(tg.id) + ') – für ' + vn + '.', 'Rechnung beglichen: „' + t.nick + '“ (' + gname(tg.id) + ') stirbt durch „' + c.nick + '“ (' + gname(cg.id) + '). Es ging um ' + vn + '.', '„' + c.nick + '“ (' + gname(cg.id) + ') hat ' + waited + ' Tage gewartet. Heute stirbt „' + t.nick + '“ (' + gname(tg.id) + ') – für ' + vn + '.', 'Auge um Auge: „' + c.nick + '“ rächt ' + vn + ' und tötet „' + t.nick + '“ (' + gname(tg.id) + ').']), type: 'rache', color: '#ff2e55', gangs: [cg.id, tg.id], chaos: 4, cid: c.id }); }
      checkDeath(S, tg);
    } else {
      cg.members = Math.max(0, cg.members - 1);
      const notable = tierOf(c.rep) >= 2 || tierOf(t.rep) >= 2;
      if (rnd(S) < 0.45) { killChar(S, c, t, 'beim Racheversuch erschossen'); if (notable) log(S, { text: '„' + c.nick + '“ (' + gname(cg.id) + ') wollte „' + t.nick + '“ töten – und stirbt selbst.', type: 'rache', color: '#ff2e55', gangs: [cg.id, tg.id], cid: c.id }); }
      else { injure(S, c, ri(S, 6, 14), 'Bei einem Racheversuch angeschossen'); if (notable) log(S, { text: vary(S, 'rvf', ['Racheakt gescheitert: „' + c.nick + '“ (' + gname(cg.id) + ') verfehlt „' + t.nick + '“ und wird verletzt.', '„' + c.nick + '“ (' + gname(cg.id) + ') lauert „' + t.nick + '“ auf – und zieht den Kürzeren. Verletzt.', 'Die Rache muss warten: „' + t.nick + '“ (' + gname(tg.id) + ') entkommt, „' + c.nick + '“ landet im Krankenhaus.']), type: 'rache', color: '#ff8a3d', gangs: [cg.id, tg.id], cid: c.id }); }
      checkDeath(S, cg);
    }
  });
  // Lohn & Luxus
  const BG = byGang(S); al.forEach(g => {
    const mem = (BG[g.id] || []).filter(c => c.gang === g.id && c.st === 'frei');
    const pool = Math.max(0, (g.income || 0) - (g.upkeep || 0)) * 0.3 + (g.money > 80000 ? (g.money - 80000) * 0.006 : 0);
    if (pool > 0 && g.money > 3000) { g.money -= pool; led(S, g, 'Anteile an Anführer, Führungsriege & Leute', -pool); const sol = mem.filter(c => c.role === 'mitglied'); const lts = mem.filter(c => c.role === 'kader'); const boss = mem.find(c => c.role === 'boss');
      if (boss) cm(S, boss, pool * 0.46, 'Gang-Anteil'); lts.forEach(c => cm(S, c, pool * 0.22 / Math.max(1, lts.length), 'Gang-Anteil')); sol.forEach(c => cm(S, c, pool * 0.35 / Math.max(1, sol.length) * (0.6 + c.rep / 150), 'Gang-Anteil')); }
    mem.forEach(c => { if (!c.fav) favOf(S, c); if (rnd(S) > 0.12 + c.tr.gier / 400) return; if (usedBuy(S, c, g)) return; /* v2.1: Gebrauchtwagen */
      const k = luxPick(S, c, c.money * 0.85, 0, 2.5); if (!k) return; const it = CATALOG[k]; if (it.price < 5000 && rnd(S) > 0.12) return; if (it.price < LUX_TICK && rnd(S) > 0.5) return; /* t61u: Kleinkram seltener kaufen */
      const cur = c.items.findIndex(x => CATALOG[x].cat === it.cat); if (cur >= 0 && rateLock(S, c, c.items[cur])) return; /* v2.2: Ratenwagen wird nicht getauscht */ let old = null; if (cur >= 0) { old = CATALOG[c.items[cur]]; if (old.cat === 'auto') carSell(S, c, c.items[cur]); else cm(S, c, old.price * 0.3, 'Verkauf: ' + old.name); c.items.splice(cur, 1); }
      cm(S, c, -it.price, 'Kauf: ' + it.name); c.items.push(k); iget(S, c, k, 'Gekauft'); if (OPS) OPS.luxBuy(S, c, it); /* v1.0: Verdacht nach Coup */ repAdd(S, c, it.rep, 'Statussymbol'); g.respect = clamp(g.respect + it.rep * 0.05, 0, 100); bio(S, c, old ? 'Tauscht ' + old.name + ' gegen ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $, ' + luxTier(it) + ').' : 'Kauft: ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $, ' + luxTier(it) + ').'); S.stats.luxBuy = S.stats.luxBuy || {}; S.stats.luxBuy[luxTier(it)] = (S.stats.luxBuy[luxTier(it)] || 0) + 1;
      const bx = buyCtx(S, c, g, it, 0); if (bx) bio(S, c, 'Anlass: ' + bx.n + '.');
      if (it.ultra) ultraLog(S, c, g, it, 0); else if (it.price >= LUX_TICK) log(S, { text: vary(S, 'buy' + (bx ? bx.k : ''), ['„' + c.nick + '“ (' + gname(g.id) + ') gönnt sich ' + catWord(it, 1) + it.name + ' für ' + it.price.toLocaleString('de-DE') + ' $' + (bx ? bx.t : '') + '.', 'Neu in der Garage, am Handgelenk oder im Grundbuch von „' + c.nick + '“ (' + gname(g.id) + '): ' + it.name + ', ' + it.price.toLocaleString('de-DE') + ' $' + (bx ? bx.t : '') + '.', '„' + c.nick + '“ (' + gname(g.id) + ') legt ' + it.price.toLocaleString('de-DE') + ' $ bar auf den Tisch – für ' + it.name + (bx ? bx.t : '') + '.']), type: 'luxus', color: it.col, gangs: [g.id], cid: c.id, big: it.price >= 110000 && !S.luxNews, title: it.price >= 110000 ? 'Luxus-Rausch' : undefined, story: it.price >= 110000 ? 'Die ganze Stadt redet darüber. Für die Cops ist so ein Kauf eine Einladung, für die Rivalen eine Provokation.' : undefined });
      if (it.price >= 110000) { g.heat = clamp(g.heat + 6, 0, 100); S.luxNews = S.day > 0 && rnd(S) < 0.6; }
      if (itemValue(c) >= 200000) achC(S, c, 'protz'); if (wealthOf(c) >= 1e6) achC(S, c, 'million'); });
    // Die Gang kauft aus der Kasse Statussymbole für ihre Spitze
    const top = mem.filter(c => c.role === 'boss' || c.role === 'kader'); if (top.length && g.money > 40000 && rnd(S) < 0.07 + g.leader.traits.gier / 1200) {
      const c = top.find(x => x.role === 'boss') && rnd(S) < 0.6 ? top.find(x => x.role === 'boss') : top[ri(S, 0, top.length - 1)];
      const k = luxPick(S, c, g.money / 1.1, 20000, 1.8);
      if (k) { const it = CATALOG[k];
        const cur = c.items.findIndex(x => CATALOG[x].cat === it.cat); if (cur >= 0) { g.money += CATALOG[c.items[cur]].price * 0.3; c.items.splice(cur, 1); }
        g.money -= it.price; led(S, g, 'Luxus-Geschenke für die eigenen Leute', -it.price); c.items.push(k); iget(S, c, k, 'Geschenk der ' + g.name); repAdd(S, c, it.rep, 'Statussymbol'); g.respect = clamp(g.respect + it.rep * 0.08, 0, 100); bio(S, c, 'Die Gang schenkt: ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $).');
        if (it.ultra) ultraLog(S, c, g, it, 1); const bg = it.price >= 110000 && !S.luxNews && !it.ultra;
        const gbx = buyCtx(S, c, g, it, 1);
        if (it.price >= LUX_TICK) log(S, { text: 'Die ' + gname(g.id) + ' kaufen ' + (c.role === 'boss' ? (c.sex === 'w' ? 'ihrer Anführerin' : 'ihrem Anführer') : c.post === 'rh' ? 'ihrer Rechten Hand' : (c.sex === 'w' ? 'ihrer ' : 'ihrem ') + roleTitle(S, c)) + ' „' + c.nick + '“ ' + catWord(it, 0) + it.name + ' für ' + it.price.toLocaleString('de-DE') + ' $' + (gbx ? gbx.t : '') + '.', type: 'luxus', color: it.col, gangs: [g.id], cid: c.id, big: bg, title: bg ? 'Luxus-Rausch' : undefined, story: bg ? 'Die ganze Stadt redet darüber. Für die Cops ist so ein Kauf eine Einladung, für die Rivalen eine Provokation.' : undefined });
        if (it.price >= 110000) { g.heat = clamp(g.heat + 6, 0, 100); S.luxNews = rnd(S) < 0.6; }
        if (itemValue(c) >= 200000) achC(S, c, 'protz'); }
    }
  });
  if (S.day % 10 === 0) S.luxNews = false;
  // Raubüberfälle zwischen verfeindeten Gangs
  al.forEach(g => al.forEach(o => { if (o.id === g.id || S.rel[g.id][o.id].op > -40 || rnd(S) > 0.025) return;
    const rob = pickActor(S, g.id); const vic = chars(S).filter(c => c.gang === o.id && c.st === 'frei' && c.items.some(k => CATALOG[k].cat !== 'haus')); if (!rob || !vic.length) return;
    const v = pick(S, vic); const ks = v.items.filter(k => CATALOG[k].cat !== 'haus'); const k = pick(S, ks); v.items.splice(v.items.indexOf(k), 1); const loot = Math.round(CATALOG[k].price * 0.4);
    const keep = CATALOG[k].price >= 4000 && rnd(S) < 0.75; if (keep) { rob.hot = (rob.hot || []).concat([{ k, from: v.id, fg: o.id, d: S.day }]).slice(-5); } else cm(S, rob, loot, 'Raub: ' + CATALOG[k].name + ' von „' + v.nick + '“'); repAdd(S, rob, 5, 'Raub');
    withG(S, null, null, () => grv(S, o.id, g.id, CATALOG[k].price >= 40000 ? 'lux' : 'raub', CATALOG[k].price >= 40000 ? 'Gestohlenes Luxusgut: ' + CATALOG[k].name : 'Raubüberfall auf „' + v.nick + '“', CATALOG[k].price >= 40000 ? 22 : 12)); S.stats.robs = (S.stats.robs || 0) + 1; bio(S, rob, 'Raubt „' + v.nick + '“ (' + gname(o.id) + ') aus: ' + CATALOG[k].name + '.'); bio(S, v, 'Ausgeraubt: ' + CATALOG[k].name + ' weg.'); v.rep = Math.max(0, v.rep - 4);
    S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - (CATALOG[k].price >= 40000 ? 16 : 8), -100, 100); addTen(S, o.id, g.id, CATALOG[k].price >= 40000 ? 8 : 3);
    if (CATALOG[k].price >= 9000) log(S, { text: '„' + rob.nick + '“ (' + gname(g.id) + ') raubt „' + v.nick + '“ (' + gname(o.id) + ') aus: ' + CATALOG[k].name + ' weg.' + (keep ? ' Die Beute trägt ' + (rob.sex === 'w' ? 'sie' : 'er') + ' jetzt offen zur Schau.' : ''), type: 'besitz', color: g.color, gangs: [g.id, o.id], cid: rob.id }); }));
  // Einfluss, Geschäfte, Errungenschaften der Gangs
  const capt = S.cells.filter(capturable).length;
  const BG0 = byGang(S); al.forEach(g => { g.copB = (g.copB || 0) * 0.97; g.polB = (g.polB || 0) * 0.97; BGC = BG0; g.inf = infOf(S, g); BGC = null;
    (g.biz || []).forEach(b => { const d = BIZ[b.k]; if (!d) return; const m = bizLvM(b); if (d.weap) g.weapons += d.weap * m >= 1 ? 1 : (rnd(S) < d.weap * m ? 1 : 0); if (d.rep) g.respect = clamp(g.respect + d.rep * m, 0, 100); }); g.cap = Math.round(bfx(g, 'cap'));
    const cs = owned(S, g.id); g.minCells = Math.min(g.minCells == null ? cs.length : g.minCells, cs.length);
    if (g.money >= 1e6) achG(S, g, 'g_million');
    if (cs.filter(c => c.type === 'bruecke').length >= 3) achG(S, g, 'g_bruecken');
    if (cs.filter(c => c.type === 'hafen').length >= 8) achG(S, g, 'g_hafen');
    if (cs.length / capt >= 0.25) achG(S, g, 'g_imperium');
    if ((g.biz || []).filter(b => b.k === 'club').length >= 2 && cs.filter(c => c.type === 'club').length >= 4) achG(S, g, 'g_nacht');
    if ((g.kills || 0) >= 50) achG(S, g, 'g_blut');
    if (g.minCells <= 2 && cs.length >= 10) achG(S, g, 'g_phoenix');
    if (g.inf.politik >= 60) achG(S, g, 'g_politik'); if (g.inf.polizei >= 60) achG(S, g, 'g_polizei');
    if ((g.biz || []).length >= 5) achG(S, g, 'g_konzern'); if (S.day - g.born >= 150) achG(S, g, 'g_alt');
  });
  // Spieler
  const p = S.player; if (p.chaos >= 300) achP(S, 'p_chaos'); if (S.day >= 60 && p.exposure === 0 && Object.keys(p.used || {}).length) achP(S, 'p_ghost'); if (S.day >= 100) achP(S, 'p_chron');
  // Verlauf für Diagramme
  if (S.day % 2 === 0) { S.hist.push({ d: S.day, g: al.map(g => [g.id, owned(S, g.id).length, g.members, Math.round(g.money / 1000)]) }); if (S.hist.length > 240) S.hist = S.hist.filter((h, i) => i % 2 === 0 || i > 200); }
  // Charakter-Archiv klein halten
  if (S.day % 10 === 5) chCompact(S); if (S.day % 10 === 0) { const dead = chars(S).filter(c => c.st === 'tot' && S.day - c.died > 30 && tierOf(c.rep) < 2 && !c.ach.some(a => a.k === 'boss' || a.k === 'koenigsmoerder' || a.k === 'legende')); dead.forEach(c => { if (!Object.values(S.blood).some(b => b.victim === c.id || b.by === c.id)) delete S.ch[c.id]; }); }
  if (S.day % 30 === 15) v23Prune(S); /* v2.3: auch „respektierte“ Tote ohne Verweise nach 60 Tagen archivieren (Spätspiel-Tempo) */
}

/* ---------- Spannung, Verhandlungen & Kriege (v0.3) ---------- */
const WAR_LVL = ['', 'Scharmützel', 'Fehde', 'Offener Krieg', 'Totaler Krieg'];
const WAR_NAMES = { 'Tannengrund': 'Tannenkrieg', 'Glutwüste': 'Wüstenkrieg', 'Villenhügel': 'Hügelkrieg', 'Nordblock': 'Nordblock-Krieg', 'Altstadt': 'Altstadtkrieg', 'Chinatown': 'Drachentor-Krieg', 'Neon-Meile': 'Neonkrieg', 'Industriegürtel': 'Rostkrieg', 'Bahnhofsviertel': 'Bahnhofskrieg', 'Finanzviertel': 'Bankenkrieg', 'Strandpromenade': 'Strandkrieg', 'Hafenviertel': 'Hafenkrieg', 'Klein-Moskau': 'Wodkakrieg', 'Klein-Tokio': 'Kirschblütenkrieg', 'Klein-Havanna': 'Zigarrenkrieg' };
const toteN = n => n === 1 ? '1 Toter' : n + ' Tote'; /* v2.3: „1 Toter“ statt „1 Tote“ */
const DEMANDS = { tribut: 'Tribut', grenze: 'Grenzvertrag', block: 'Abtretung eines Blocks', entschuldigung: 'Entschuldigung & Entschädigung', auslieferung: 'Auslieferung', blutgeld: 'Blutgeld', schweigegeld: 'Schweigegeld', wegerecht: 'Wegerecht für Konvois', waffen: 'Waffenlieferung', geisel: 'Freilassung einer Geisel', promi: 'Finger weg vom Promi', ehre: 'Öffentliche Demütigung', revier: 'Revier räumen' };
const HARSH = { tribut: 0.08, grenze: -0.04, block: 0.14, entschuldigung: -0.02, auslieferung: 0.2, blutgeld: 0.04, schweigegeld: 0, wegerecht: -0.02, waffen: 0.06, geisel: 0.02, promi: 0.08, ehre: 0.1, revier: 0.06 };
const DEMAND_W = { tribut: 'Tributforderung', grenze: 'Grenzverlauf', block: 'Gebietsforderung', entschuldigung: 'Entschädigung', auslieferung: 'Auslieferung verweigert', blutgeld: 'Blutgeld verweigert', schweigegeld: 'Schweigegeld', wegerecht: 'Streit um Konvoi-Routen', waffen: 'Waffenforderung', geisel: 'Geiselstreit', promi: 'Streit um einen Promi', ehre: 'Ehrverletzung', revier: 'Revierstreit' };
const TREATY_N = { grenze: 'Grenzvertrag', abkommen: 'Abkommen', waffenstillstand: 'Waffenstillstand', frieden: 'Friedensvertrag' };
const MEDIATORS = ['„Der Notar“ Albrecht Kessel', 'Pater Benedikt', 'Mama Rosa vom Hafenimbiss', 'Box-Promoter Sal Ferrante', 'die alte Madame Wu'];
const PLACES = {
  'Villenhügel': ['im Golfclub „Grüne Höhe“', 'in der Weinbar „Belvedere“', 'auf der Terrasse der Villa Sonnhalde', 'im Tennisclub Rot-Weiß'],
  'Nordblock': ['im Hof hinter Block 7', 'am Kiosk von Ali', 'im Jugendzentrum „Bunker“', 'auf dem Bolzplatz an der Gagarinstraße'],
  'Altstadt': ['in der Kneipe „Zum Anker“', 'auf dem Marktplatz', 'unter dem Fernsehturm', 'am Springbrunnen im Stadtpark'],
  'Chinatown': ['im Restaurant „Goldener Drache“', 'am Drachentor-Tempel', 'in der Mahjong-Halle', 'auf dem Nachtmarkt'],
  'Neon-Meile': ['im Club „Velvet“', 'vor dem Casino „Goldene 7“', 'in der Shisha-Bar „Nirvana“', 'in der Karaoke-Bar „Tokyo Nights“'],
  'Industriegürtel': ['auf dem Schrottplatz', 'in der alten Brauerei', 'am Kanal hinter Halle 4', 'vor dem Stadion'],
  'Bahnhofsviertel': ['am Hauptbahnhof', 'im Pfandhaus „Glück“', 'in der Spielhalle „Jackpot“', 'im Döner-Imbiss an Gleis 1'],
  'Finanzviertel': ['in der Skybar im 40. Stock', 'in der Tiefgarage des Tower One', 'im Sushi-Restaurant „Kaito“', 'vor der Börse'],
  'Strandpromenade': ['am Riesenrad', 'in der Strandbar „Palmen“', 'auf dem Boardwalk', 'im Surfclub „Welle 9“'],
  'Hafenviertel': ['an Pier 9', 'im Fischimbiss von Mama Rosa', 'am Containerterminal', 'in der Seemannskneipe „Leuchtturm“'],
  'Klein-Moskau': ['in der Banja „Wolga“', 'im Schachclub „Weiße Dame“', 'hinter der Kathedrale', 'in der Pelmeni-Stube „Babuschka“'],
  'Klein-Tokio': ['in der Izakaya „Tanuki“', 'am Inari-Schrein', 'in einer Karaoke-Box', 'im Onsen „Sento Fuji“'],
  'Tannengrund': ['im Dorfkrug „Zum Hirschen“', 'an der Köhlerhütte', 'auf dem Hochsitz am Waldrand', 'im Sägewerk Hollerbach'],
  'Glutwüste': ['im Saloon „Dusty Rose“', 'am Truckstop an der Route 9', 'unter dem Wasserturm', 'in Zimmer 7 des Mirage-Motels'],
  'Klein-Havanna': ['im Domino-Park', 'in der Salsa-Bar „Tropicana“', 'auf der Plaza de la Luna', 'in der Zigarrenfabrik „La Corona“'],
};
function tk(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
function tenOf(S, a, b) { return (S.ten && S.ten[tk(a, b)]) || 0; }
function kinOf(S, a, b) { return (S.kin || []).find(x => x.until > S.day && tk(x.a, x.b) === tk(a, b)) || null; }
function addTen(S, a, b, v) { if (!S.ten || a == null || b == null || a < 0 || b < 0 || a === b || !S.gangs[a] || !S.gangs[b]) return; const k = tk(a, b); if (v > 0 && S.kin && kinOf(S, a, b)) v *= 0.5; if (v > 0 && PAT) v *= PAT.mod(S, 'ten'); /* v1.5: Ära/Dekret */ S.ten[k] = clamp((S.ten[k] || 0) + v, 0, 100); if (v >= 2 && S.gctx && S.gctx.k && !warBetween(S, a, b)) grv(S, a, b, S.gctx.k, S.gctx.l, v); }
function activeWars(S) { return (S.wars || []).filter(w => !w.result); }
function warBetween(S, a, b) { return (S.wars || []).find(w => !w.result && ((w.A.includes(a) && w.B.includes(b)) || (w.A.includes(b) && w.B.includes(a)))) || null; }
function warsOf(S, g) { return activeWars(S).filter(w => w.A.includes(g) || w.B.includes(g)); }
function warById(S, id) { return (S.wars || []).find(w => w.id === id) || null; }
function treatyOf(S, a, b) { return (S.treaties || []).find(t => t.until > S.day && !t.broken && tk(t.a, t.b) === tk(a, b)) || null; }
function talkOf(S, a, b) { return (S.talks || []).find(t => !t.res && tk(t.a, t.b) === tk(a, b)) || null; }
function hqQ(S, g) { return quarterOf(g.hq[0], g.hq[1]); }
function anf(c) { return c && c.sex === 'w' ? 'Anführerin' : 'Anführer'; }
function anfD(c) { return c && c.sex === 'w' ? 'Anführerin' : 'Anführer'; }
function bossOf(S, gid) { const g = S.gangs[gid]; return g ? CH(S, g.leader.cid) : null; }
function borderMap(S) {
  const m = {}, qs = {};
  S.cells.forEach(c => { if (c.owner < 0) return; [[1, 0], [0, 1]].forEach(([dx, dy]) => { const n = cell(S, c.x + dx, c.y + dy); if (!n || n.owner < 0 || n.owner === c.owner || n.type === 'fluss' || n.type === 'meer') return; const k = tk(c.owner, n.owner); m[k] = (m[k] || 0) + 1; (qs[k] = qs[k] || {})[c.q || quarterOf(c.x, c.y)] = ((qs[k] || {})[c.q || quarterOf(c.x, c.y)] || 0) + 1; }); });
  return { m, qs };
}
function mkLoss() { return { tot: 0, verl: 0, knast: 0, blocks: 0, geld: 0, gain: 0 }; }
function wL(w, gid) { return w.loss[gid] || (w.loss[gid] = mkLoss()); }
function wSc(w, cid) { return w.score[cid] || (w.score[cid] = { k: 0, c: 0, a: 0, w: 0 }); }
/* v0.9 (t42u): Jedes einem Krieg zugeordnete Ticker-Ereignis landet im Kriegsverlauf (w.ev); Verluste erzeugen eigene Verlaufseinträge */
const WEV_SKIP = ['luxus', 'ruhm', 'info', 'wetter', 'stadt', 'buerger', 'erfolg'];
function wEvOf(S, e) { if (!S.wars || !S.wars.length) return null; if (e.wh) { const w = e.war != null ? warById(S, e.war) : null; if (w) { if (e.wh === 2) { w.endE = { e: e.id, t: e.time, c: e.cell || null, cid: e.cid != null ? e.cid : null }; } else { const h = w.hist.slice().reverse().find(x => x.d === S.day && x.e == null); if (h) { h.e = e.id; h.tm = e.time; h.c = e.cell || null; h.cid = e.cid != null ? e.cid : null; } } } return null; } let w = e.war != null ? warById(S, e.war) : null;
  if (!w && !WEV_SKIP.includes(e.type)) { const gs = e.gangs || []; for (let i = 0; i < gs.length && !w; i++) for (let j = i + 1; j < gs.length && !w; j++) if (gs[i] !== gs[j]) w = warBetween(S, gs[i], gs[j]);
    if (!w && e.text) { let best = null; S.wars.forEach(x => { if (!x.result && e.text.indexOf(x.name) >= 0 && (!best || x.name.length > best.name.length)) best = x; }); w = best; }
    if (w) e.war = w.id; }
  return w; }
function wEvAdd(S, w, e) { if (!w || e.wh) return; w.ev = w.ev || []; if (w.ev.some(x => x.e === e.id)) return; v12BF(S, w, e); w.ev.push({ e: e.id, d: e.day, t: e.time, x: e.text, c: e.cell || null, cid: e.cid != null ? e.cid : null, ty: e.type, g: e.gangs || [] }); if (w.ev.length > 500) w.ev.splice(0, w.ev.length - 500); }
function wevMigrate(S) { S._wevV = 1; const src = []; const seen = new Set(); (S.events || []).concat(S.news || []).forEach(e => { if (seen.has(e.id)) return; seen.add(e.id); src.push(e); }); src.sort((a, b) => a.id - b.id);
  (S.wars || []).forEach(w => { if (w.ev) return; w.ev = []; w.evOld = 1; const end = w.end || S.day;
    src.forEach(e => { const d = e.day; if (d < w.start || (d > end && !(e.war === w.id && d <= end + 5))) return; /* Nachmeldungen (z. B. Wettsensation) gehören noch dazu */ const isW = e.war === w.id || (e.war == null && e.text && e.text.indexOf(w.name) >= 0) || (e.war == null && !WEV_SKIP.includes(e.type) && (e.gangs || []).length >= 2 && ((w.A.includes(e.gangs[0]) && w.B.includes(e.gangs[1])) || (w.B.includes(e.gangs[0]) && w.A.includes(e.gangs[1])))); if (!isW) return;
      if (/^(Kriegsbeginn|Eskalation|Kriegsende)$/.test(e.title || '') || /^Der .* beginnt: /.test(e.text || '')) return;
      w.ev.push({ e: e.id, d, t: e.time, x: e.text, c: e.cell || null, cid: e.cid != null ? e.cid : null, ty: e.type, g: e.gangs || [] }); }); }); }
function wCasEv(S, w, gid, kind, c, how) { w.ev = w.ev || []; const m = ((S.evId || 0) * 37 + (c ? c.id : 0) * 13 + w.ev.length * 7) % 1440; const t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const nm = c ? '„' + c.nick + '“ (' + gname(gid) + ')' : 'Ein Mitglied der ' + gname(gid);
  const hw = how || 'fällt im Krieg'; const x = kind === 'tot' ? nm + ' ' + (/^(wird|fällt|stirbt)/.test(hw) ? hw : 'wird ' + hw) + '.' : kind === 'verl' ? nm + ' wird ' + (how || 'im Straßenkampf verwundet') + '.' : nm + ' wird ' + (how || 'im Zuge des Kriegs festgenommen') + '.';
  w.ev.push({ d: S.day, t, x, c: null, cid: c ? c.id : null, ty: 'cas', k: kind, g: [gid] }); if (w.ev.length > 500) w.ev.splice(0, w.ev.length - 500); }
function warRec(S, wid, gid, kind, killer, c, how) {
  const w = warById(S, wid); if (!w) return; wL(w, gid)[kind]++; wCasEv(S, w, gid, kind, c, how);
  if (killer && (w.A.includes(killer.gang) || w.B.includes(killer.gang)) && kind === 'tot') wSc(w, killer.id).k++;
}
function warSide(w, gid) { return w.A.includes(gid) ? 'A' : w.B.includes(gid) ? 'B' : null; }
function sideScore(S, w, side) { const me = side === 'A' ? w.A : w.B, en = side === 'A' ? w.B : w.A; let s = 0; me.forEach(g => { s += wL(w, g).gain * 3; }); en.forEach(g => { const L = wL(w, g); s += L.tot * 1.2 + L.verl * 0.4 + L.knast * 0.3; }); return s; }
function startWar(S, a, b, reason, lvl, causes, ex) {
  const ga = S.gangs[a], gb = S.gangs[b]; if (!ga || !gb || !ga.alive || !gb.alive || a === b) return null;
  const why = warWhy(S, a, b, reason); reason = why.r; reason = String(reason || '').replace(/\{R\d?\}/g, 'Rivalen').replace(/\{G\}/g, 'Gang').replace(/\{[A-Z]+\d?\}/g, '').replace(/\s{2,}/g, ' ').trim(); if (!reason || /^\(/.test(reason)) reason = 'Alter Streit' + (reason ? ' ' + reason : ''); /* Update 3 */
  const ex0 = warBetween(S, a, b); if (ex0) { if (lvl > ex0.lvl) escalate(S, ex0, lvl, reason); return ex0; }
  (S.treaties || []).forEach(t => { if (tk(t.a, t.b) === tk(a, b) && t.until > S.day && !t.broken) t.broken = S.day; });
  (S.talks || []).forEach(t => { if (!t.res && tk(t.a, t.b) === tk(a, b)) { t.res = 'abgebrochen'; t.end = S.day; } });
  if (S.rel[a][b].pact !== 'none') breakPact(S, a, b, 'misstrauen');
  const bm = borderMap(S).qs[tk(a, b)]; let q = hqQ(S, gb); if (bm) q = Object.keys(bm).reduce((x, y) => bm[y] > bm[x] ? y : x);
  const nth = S.wars.filter(w => w.q === q).length + 1; const base = WAR_NAMES[q] || 'Bandenkrieg';
  const name = nth === 1 ? base : nth + '. ' + base; /* v2.3: „im 6. Hafenkrieg“ statt „im Sechster …“ / „… Nr. 7“ */
  S.warId = (S.warId || 0) + 1;
  const w = { id: S.warId, name, q, a, b, A: [a], B: [b], start: S.day, end: 0, reason, lvl, maxLvl: lvl, hist: [{ d: S.day, lvl, t: reason }], ev: [], loss: {}, score: {}, weary: {}, snap: {}, result: null, winner: null, loser: null, mow: null, mercs: [], causes: causes || [], med: 0, rk: why.k, orig: why.orig || null };
  wL(w, a); wL(w, b); w.weary[a] = 0; w.weary[b] = 0;
  S.wars.push(w); S.stats.wars++; S.stats.warLvl[lvl]++; if (S.wars.length > 80) S.wars.splice(0, S.wars.findIndex(x => x.result) + 1 || 1);
  setRel2(S, a, b, Math.min(S.rel[a][b].op, -55)); S.ten[tk(a, b)] = Math.max(tenOf(S, a, b), 60);
  const boss = bossOf(S, a);
  log(S, { text: 'Der ' + name + ' beginnt: ' + gname(a) + ' gegen ' + gname(b) + '. Grund: ' + reason + '. Stufe: ' + WAR_LVL[lvl] + '.', head: 'Krieg: ' + gname(a) + ' gegen ' + gname(b) + ' – ' + reason, story: (why.orig ? 'Auslöser: ' + reason + '. Eine Verhandlung darüber ist gescheitert. ' : '') + ((ex && ex.story) || 'Was als Streit um ein paar Straßenecken begann, hat jetzt einen Namen. ' + (boss ? fullName(boss) : 'Die Führung') + ' lässt verkünden, man werde „nicht zurückweichen“. ' + inQ(q).charAt(0).toUpperCase() + inQ(q).slice(1) + ' bleiben die Rollläden unten.'), type: 'krieg', color: '#ff2e55', gangs: [a, b], big: lvl >= 2 || /Alte Rechnung|Grenzzwischenfall|Verrat|Blutrache|Rache/.test(String(reason)) || warTopG(S, a, b), title: 'Kriegsbeginn', wh: 1, wname: name, chaos: 8, causes, cid: boss ? boss.id : null, war: w.id, prio: 2 });
  if (PAT) PAT.onWar(S, w); /* v1.3: Kriegsziel */
  allyDuty(S, w);
  return w;
}
function escalate(S, w, lvl, why) {
  if (lvl <= w.lvl) return; w.lvl = Math.min(4, lvl); if (w.lvl > w.maxLvl) { w.maxLvl = w.lvl; S.stats.warLvl[w.lvl]++; }
  w.hist.push({ d: S.day, lvl: w.lvl, t: why || 'Die Gewalt schaukelt sich hoch' });
  const big = w.lvl >= 3;
  if (w.lvl >= 3) joinAllies(S, w);
  if (w.lvl === 4) { S.city.budget = Math.max(S.city.budget, 1.5); S.city.budgetUntil = Math.max(S.city.budgetUntil || 0, S.day + 6); }
  log(S, { text: 'Der ' + w.name + ' eskaliert: ' + WAR_LVL[w.lvl] + '! ' + (why ? why + '.' : '') + (w.lvl === 4 ? ' Die Polizei verdoppelt die Streifen.' : ''), story: big ? ['', '', '', 'Aus Nadelstichen ist ein offener Krieg geworden. Tagsüber Schüsse, nachts Sirenen – und noch immer redet niemand von Frieden.', 'Totaler Krieg. Jetzt geht es nicht mehr um Blocks, sondern um Köpfe. Die Anführer schlafen jede Nacht woanders.'][w.lvl] : undefined,
    type: 'krieg', color: '#ff2e55', gangs: [w.a, w.b], big, title: big ? 'Eskalation' : undefined, wh: 1, wname: w.name, chaos: 4, war: w.id, cid: (bossOf(S, w.a) || {}).id, prio: 2 });
}
function joinAllies(S, w) {
  [['A', w.a, w.b], ['B', w.b, w.a]].forEach(([side, me, en]) => {
    alive(S).forEach(x => { if (x.id === me || x.id === en || warSide(w, x.id)) return; if (S.rel[me][x.id].pact === 'none' || S.rel[en][x.id].pact !== 'none') return;
      if (warsOf(S, x.id).length >= 2 || rnd(S) > T(x).loyal / 100 * 0.85) return;
      (side === 'A' ? w.A : w.B).push(x.id); wL(w, x.id); w.weary[x.id] = 0; addTen(S, x.id, en, 30);
      w.hist.push({ d: S.day, lvl: w.lvl, t: x.name + ' treten an der Seite der ' + S.gangs[me].name + ' ein' });
      log(S, { text: 'Bündnistreue: ' + gname(x.id) + ' treten an der Seite der ' + gname(me) + ' in den ' + w.name + ' ein.', type: 'krieg', color: x.color, gangs: [x.id, me, en], war: w.id, wh: 1, prio: 2 }); });
  });
}
/* Update 3: Teilerfolg – endet ein Krieg ohne erreichtes Ziel, der Angreifer stand aber kurz davor (Fortschritt ≥ 50), gibt es einen kleinen Gewinn statt nichts */
function goalPartial(S, w, result) { const G = w.goal; if (!G || G.done || G.ab || G.part) return; const a = S.gangs[G.by], b = S.gangs[G.vs]; if (!a || !b || !a.alive) return; let gi = null; try { gi = goalInfo(S, w); } catch (e) { return; } if (!gi || gi.fort < 0.5) return;
  G.part = S.day; S.stats.goalPart = (S.stats.goalPart || 0) + 1; a.respect = clamp(a.respect + 1, 0, 100); if (b.alive) { const v = Math.round(Math.max(0, b.money) * 0.04); if (v > 0) { b.money -= v; a.money += v; led(S, b, 'Kriegsziel: Zugeständnis', -v, true); led(S, a, 'Kriegsziel: Zugeständnis', v, true); } }
  log(S, { text: 'Teilerfolg im Krieg „' + w.name + '“: Die ' + gname(a.id) + ' haben ihr Ziel nicht ganz erreicht (' + (gi.txt || 'Kriegsziel') + '), handeln aber ein Zugeständnis heraus.', type: 'krieg', color: '#8c88a6', gangs: [a.id, b.id], war: w.id, wh: 1, prio: 0, v13: 'goal' }); }
function endWar(S, w, result, winner, loser, extra) {
  if (w.result) return; goalPartial(S, w, result); w.result = result; w.end = S.day; w.winner = winner; w.loser = loser; if (loser != null && winner != null && (result === 'Kapitulation' || result === 'Frieden')) rufHit(S, S.gangs[loser], result === 'Kapitulation' ? RUFX.krieg : RUFX.frieden, 'krieg'); /* v2.3: verlorener Krieg */ if (winner != null && S.gangs[winner]) S.gangs[winner].lastWin = { d: S.day, w: w.name, vs: loser }; v12WarEnd(S, w);
  if (w.pmed && result !== 'Auslöschung' && w.med >= S.day - 1) achP(S, 'p_frieden');
  let best = null, bs = 0;
  Object.keys(w.score).forEach(cid => { const c = S.ch[cid]; if (!c) return; const s = w.score[cid]; const v = s.k * 3 + s.c * 2 + s.a * 5 + (s.l || 0) * 0.6 + (s.d || 0) * 1.2 + (c.st !== 'tot' ? 1 : 0) + (winner != null && warSide(w, c.gang) === warSide(w, winner) ? 2 : 0); if (v > bs) { bs = v; best = c; } });
  if (best) { const s = w.score[best.id]; const why = []; if (s.k) why.push(s.k + (s.k === 1 ? ' Gegner erledigt' : ' Gegner erledigt')); if (s.c) why.push(s.c + (s.c === 1 ? ' Block erobert' : ' Blocks erobert')); if (s.l) why.push('führte ' + s.l + (s.l === 1 ? ' Angriff' : ' Angriffe')); if (s.d) why.push('hielt ' + s.d + (s.d === 1 ? ' Verteidigung' : ' Verteidigungen')); if (s.a) why.push('Anschlag auf die Führung'); if (best.st === 'tot') why.push('fiel im Krieg'); else if (s.w) why.push('überlebte ' + s.w + ' Verwundung' + (s.w > 1 ? 'en' : ''));
    w.mow = { cid: best.id, name: fullName(best), nick: best.nick, gang: best.gang, k: s.k, c: s.c, why: why.join(' · ') || 'hielt die Front' };
    if (best.st !== 'tot') repAdd(S, best, 60, 'Man of the War'); else best.maxRep = Math.max(best.maxRep || 0, best.rep + 60); best.mowN = (best.mowN || 0) + 1; best.mowW = w.name; achC(S, best, 'mow'); bio(S, best, 'Man of the War im ' + w.name + ' (' + (w.mow.why) + ').'); }
  const days = S.day - w.start; const all = w.A.concat(w.B);
  Object.keys(w.score).forEach(cid => { const c = S.ch[cid]; if (c) { c.wars = c.wars || []; if (!c.wars.includes(w.name)) { c.wars.push(w.name); if (c.wars.length > 8) c.wars.shift(); } } });
  all.forEach(gid => { const b = bossOf(S, gid); if (b) { b.wars = b.wars || []; if (!b.wars.includes(w.name)) b.wars.push(w.name); } });
  const tDays = { Frieden: 30, Kapitulation: 35, Waffenstillstand: 14, Patt: 20 }[result];
  if (tDays && S.gangs[w.a].alive && S.gangs[w.b].alive) S.treaties.push({ id: S.evId, a: w.a, b: w.b, kind: result === 'Waffenstillstand' ? 'waffenstillstand' : 'frieden', since: S.day, until: S.day + tDays + (extra && (extra.goal || extra.komp) ? 20 : 0), war: w.id, broken: 0 });
  if (S.treaties.length > 60) S.treaties = S.treaties.filter(t => t.until > S.day - 40).slice(-60);
  w.A.forEach(x => w.B.forEach(y => { if (S.gangs[x] && S.gangs[y]) { S.ten[tk(x, y)] = 12; S.talkCd[tk(x, y)] = S.day + 25; S.rel[x][y].op = clamp(S.rel[x][y].op + 20, -100, 100); S.rel[y][x].op = clamp(S.rel[y][x].op + 20, -100, 100); } }));
  // Söldner gehen
  w.mercs.forEach(id => { const c = S.ch[id]; if (!c || c.st === 'tot' || c.gang < 0 || rnd(S) < 0.4) return; const g = S.gangs[c.gang]; if (g && g.alive && c.role === 'mitglied') { g.members = Math.max(1, g.members - 1); c.gang = -1; c.merc = 0; bio(S, c, 'Kassiert nach dem ' + w.name + ' ab und verschwindet.'); } });
  let tribT = extra && extra.tribDone ? extra.tribDone : '';
  if (!tribT && winner != null && loser != null && (result === 'Frieden' || result === 'Kapitulation') && S.gangs[loser] && S.gangs[loser].alive) tribT = tribute(S, w, winner, loser);
  if (tribT) w.trib = tribT;
  if (GCH) GCH.onWarEnd(S, w); /* v1.5: Alte Rivalitäten */
  const W0 = winner != null ? gname(winner) : '', L0 = loser != null ? gname(loser) : '';
  const heads = { Frieden: 'Frieden! Der ' + w.name + ' ist vorbei', Kapitulation: L0 + ' kapitulieren – ' + W0 + ' gewinnen den ' + w.name, Waffenstillstand: 'Waffenstillstand im ' + w.name, Patt: 'Patt: Der ' + w.name + ' endet ohne Sieger', Auslöschung: W0 + ' löschen die ' + L0 + ' aus' };
  const tl = w.A.concat(w.B).reduce((s, g) => s + wL(w, g).tot, 0);
  const txt = { Frieden: 'Frieden im ' + w.name + ': ' + gname(w.a) + ' und ' + gname(w.b) + ' legen die Waffen nieder' + (winner != null ? ' – ' + W0 + ' gehen als Sieger vom Platz' + (extra && extra.blocks ? ' und bekommen ' + extra.blocks + (extra.blocks === 1 ? ' Block' : ' Blocks') : '') : '') + '.',
    Kapitulation: L0 + ' kapitulieren im ' + w.name + '. ' + W0 + ' diktieren die Bedingungen' + (extra && extra.blocks ? ': ' + extra.blocks + ' Blocks und Tribut' : '') + '.',
    Waffenstillstand: 'Waffenstillstand im ' + w.name + ' zwischen ' + gname(w.a) + ' und ' + gname(w.b) + ' – vorerst für ' + tDays + ' Tage.',
    Patt: 'Der ' + w.name + ' endet im Patt. Keine Seite kann mehr.', Auslöschung: 'Der ' + w.name + ' ist entschieden: ' + W0 + ' haben die ' + L0 + ' ausgelöscht.' }[result];
  const mow = (tribT ? ' Tribut: ' + tribT + '.' : '') + (w.mow ? ' Man of the War: „' + w.mow.nick + '“' + (w.mow.gang >= 0 ? ' (' + gname(w.mow.gang) + ')' : '') + '.' : '');
  log(S, { text: txt + ' ' + days + ' Tage, ' + toteN(tl) + '.' + mow, story: 'Bilanz nach ' + days + ' Tagen: ' + toteN(tl) + ', ' + all.reduce((s, g) => s + wL(w, g).verl, 0) + ' Verletzte, ' + all.reduce((s, g) => s + wL(w, g).knast, 0) + ' Festnahmen. ' + (w.mow ? 'Auf der Straße spricht man nur von einem Namen: ' + w.mow.name + ' – ' + w.mow.why + '.' : ''), type: 'krieg', color: result === 'Auslöschung' || result === 'Kapitulation' ? '#ffc23d' : '#3cff8f', gangs: winner != null ? [winner, loser] : [w.a, w.b], big: days >= 25 || tl >= 4 || w.lvl >= 2 || result === 'Auslöschung' || result === 'Kapitulation', title: 'Kriegsende', wh: 2, head: heads[result], wname: w.name, chaos: 5, war: w.id, cid: w.mow ? w.mow.cid : null, prio: 2 });
}
function peaceCheck(S, w) {
  if (PAT && PAT.goalHold(S, w)) return false; /* v1.3: Kriegsziel in Reichweite */
  const a = S.gangs[w.a], b = S.gangs[w.b]; const days = S.day - w.start;
  const wa = w.weary[w.a] || 0, wb = w.weary[w.b] || 0, avg = (wa + wb) / 2, mx = Math.max(wa, wb);
  /* v0.9: tägliche Chance auf Friedensverhandlungen – je stärker/intensiver der Krieg (Eskalation, Verluste, Dauer, Kriegsmüdigkeit), desto höher; Scharmützel etwas niedriger, aber möglich */
  const all = w.A.concat(w.B); const tl = all.reduce((s, g) => s + wL(w, g).tot + wL(w, g).blocks * 0.5, 0); const sz = Math.max(20, all.reduce((s, g) => s + (S.gangs[g] ? S.gangs[g].members : 0), 0));
  const wear = Math.max(0, (avg - 25) / 260 + (mx - 55) / 420), lvlT = [0, -0.006, 0.006, 0.025, 0.06][w.lvl] || 0, lossT = Math.min(0.09, tl / sz * 0.35), durT = Math.min(0.06, days / 900) + (days > 45 ? 0.04 : 0);
  let p = 0.008 + wear + lvlT * (1 + days / 30) + lossT + durT + (S.city.festival > S.day ? 0.15 : 0) + (w.med > S.day ? 0.2 : 0)
    + (forcedOn(S, a, 'frieden', b.id) || forcedOn(S, b, 'frieden', a.id) ? 0.3 : 0) - (forcedOn(S, a, 'angriff', b.id) || forcedOn(S, b, 'angriff', a.id) ? 0.3 : 0) + (T(a).charisma + T(b).charisma - 120) / 1200 + (rbo(a, 'unterhaendler') + rbo(b, 'unterhaendler')) * 0.25 + (PAT ? PAT.mod(S, 'peace') - 1 : 0); /* v1.3: Ära der Syndikate */
  p = clamp(p, 0.004, 0.6); w.pP = p; if (rnd(S) > p) return false; S.stats.peaceTalk = (S.stats.peaceTalk || 0) + 1; [a, b].forEach(g => { const u = chars(S).find(x => x.gang === g.id && x.rl === 'unterhaendler' && x.st === 'frei'); if (u) rpAdd(u, 3); });
  const sA = sideScore(S, w, 'A'), sB = sideScore(S, w, 'B');
  const gB = w.goal && !w.goal.done && !w.goal.ab ? w.goal.by : null; /* v1.4: wer ein Kriegsziel verfolgt und vorn liegt, setzt es am Verhandlungstisch durch */ const winner = sA > sB + (gB === w.a ? 0.5 : 3) ? w.a : sB > sA + (gB === w.b ? 0.5 : 3) ? w.b : null, loser = winner == null ? null : winner === w.a ? w.b : w.a;
  if (days > 50 && Math.abs(sA - sB) < 6) { endWar(S, w, 'Patt', null, null); return true; }
  if (winner != null) { const wg = S.gangs[winner], lg = S.gangs[loser];
    if (strength(wg) > strength(lg) * 1.5 && (w.weary[loser] || 0) > 40) {
      const give = owned(S, loser).filter(c => !(c.x === lg.hq[0] && c.y === lg.hq[1]) && neigh(S, c).some(n => n.owner === winner)).slice(0, Math.max(3 + ri(S, 0, 2), owned(S, loser).length >= 30 ? Math.round(owned(S, loser).length * V23.CAPIT) : 0)); /* v2.3: Kapitulation kostet mehr Gebiet (bis 18 % der Blocks an der Front; kleine Gangs ab 30 Blocks verschont) */ give.forEach(c => { c.owner = winner; wL(w, loser).blocks++; wL(w, winner).gain++; });
      lg.tribute = { to: winner, amount: 500 + ri(S, 0, 4) * 100, until: S.day + 15 }; endWar(S, w, 'Kapitulation', winner, loser, { blocks: give.length }); if (lg.alive && !lg.vassal && rnd(S) < 0.6) vassalize(S, w, lg, wg); return true; } }
  if (w.lvl <= 2 && rnd(S) < 0.5) { endWar(S, w, 'Waffenstillstand', winner, loser); S.stats.cease++; return true; }
  endWar(S, w, 'Frieden', winner, loser, {}); return true;
}
function warViolence(S, w) {
  const sides = [w.A, w.B]; const si = rnd(S) < 0.5 ? 0 : 1; const att = pick(S, sides[si]), def = pick(S, sides[1 - si]);
  const ga = S.gangs[att], gd = S.gangs[def]; if (!ga || !gd || !ga.alive || !gd.alive) return;
  const P = [0, 0.4, 0.38, 0.5, 0.6][w.lvl]; if (rnd(S) > P) return;
  const q = hqQ(S, gd); const pl = placeIn(S, q); const actor = pickActor(S, att, 'grausam');
  const hurt = (g, n, kp, how, by) => { n = armVest(S, g, Math.min(n, Math.max(0, g.members - 1))); if (n <= 0) return 0; g.members -= n; g.pend.push({ n, f: 'kampf', by, how, kp, war: w.id, q }); return n; };
  const cs = owned(S, def); const c = cs.length ? pick(S, cs) : null; if (c) { c.hot = S.day; c.heat = clamp(c.heat + 10, 0, 100); fx(S, 'kampf', c.x, c.y, ga.color); }
  if (S.mood && S.mood[q] != null) S.mood[q] = clamp(S.mood[q] - w.lvl * 0.8, 0, 100);
  if (w.lvl >= 2 && rnd(S) < 0.22 && strength(ga) > strength(gd) * 0.8) { const sm = (ctlMap(S).n[def] || 0) < ctlMap(S).fair * 0.7, hq0 = quarterOf(gd.hq[0], gd.hq[1]); const fr = owned(S, def).filter(x => !(x.x === gd.hq[0] && x.y === gd.hq[1]) && neigh(S, x).some(n => n.owner === att) && !(sm && quarterOf(x.x, x.y) === hq0)); /* v2.3: kleine Gangs halten ihr Heimatviertel */ if (fr.length) { const t = pick(S, fr); t.owner = att; wL(w, def).blocks++; wL(w, att).gain++; if (actor) wSc(w, actor.id).c++; fx(S, 'kampf', t.x, t.y, ga.color); log(S, { text: vary(S, 'vst', ['Vorstoß im ' + w.name + ': Die ' + gname(att) + ' besetzen ' + poiName(t) + ' (' + t.q + ').', 'Die Front verschiebt sich: ' + poiName(t) + ' gehört jetzt den ' + gname(att) + '. (' + w.name + ')', 'Nachts rücken die ' + gname(att) + ' vor und nehmen den ' + gname(def) + ' ' + poiName(t) + ' ab. (' + w.name + ')']), type: 'krieg', color: ga.color, gangs: [att, def], cell: [t.x, t.y], war: w.id, cid: actor ? actor.id : null, prio: 1 }); } }
  if (w.lvl === 1) { const n = hurt(gd, 1, 0.12, 'bei einer Schlägerei ' + pl + ' verletzt', att); hurt(ga, rnd(S) < 0.5 ? 1 : 0, 0.12, 'bei einer Schlägerei ' + pl + ' verletzt', def);
    if (n) log(S, { text: vary(S, 'wv1', [pick(S, ['Schlägerei ', 'Messerstecherei ', 'Flaschenwürfe ']) + pl + ': ' + (actor ? '„' + actor.nick + '“ und ' + (actor.sex === 'w' ? 'ihre' : 'seine') + ' Leute' : gname(att)) + ' gehen auf die ' + gname(def) + ' los.', 'Baseballschläger ' + pl + ': Die ' + gname(att) + ' überfallen einen Trupp der ' + gname(def) + '.', (actor ? '„' + actor.nick + '“ (' + gname(att) + ')' : 'Ein Trupp der ' + gname(att)) + ' lauert den ' + gname(def) + ' ' + pl + ' auf. Ein Verletzter.', 'Kurz nach Mitternacht ' + pl + ': Fäuste, Flaschen, ein Messer. ' + gname(att) + ' gegen ' + gname(def) + '.']) + ' (' + w.name + ')', type: 'krieg', color: '#ff8a3d', gangs: [att, def], cell: c ? [c.x, c.y] : null, war: w.id, cid: actor ? actor.id : null, prio: 1 }); return; }
  if (w.lvl === 2) { const n = hurt(gd, ri(S, 1, 2) + (rnd(S) < armSh(ga, 'mp') * 1.5 ? 1 : 0), 0.5, 'bei einem Drive-by ' + pl + ' erschossen', att); ga.heat = clamp(ga.heat + 5, 0, 100);
    if (n) log(S, { text: vary(S, 'wv2', ['Drive-by ' + pl + ': Ein Wagen der ' + gname(att) + ' feuert auf die ' + gname(def) + '. ' + (n === 1 ? 'Einer' : n) + ' getroffen.', 'Schüsse aus einem fahrenden Auto ' + pl + ' – ' + (n === 1 ? 'ein Mann' : n + ' Männer') + ' der ' + gname(def) + ' getroffen. Die Spur führt zu den ' + gname(att) + '.', (actor ? '„' + actor.nick + '“ (' + gname(att) + ')' : 'Ein Schütze der ' + gname(att)) + ' eröffnet ' + pl + ' das Feuer auf die ' + gname(def) + '. ' + (n === 1 ? 'Ein Treffer' : n + ' Treffer') + '.', 'Motorrad, zwei Männer, ein Magazin: Anschlag auf die ' + gname(def) + ' ' + pl + '.']) + ' (' + w.name + ')', type: 'krieg', color: '#ff2e55', gangs: [att, def], cell: c ? [c.x, c.y] : null, war: w.id, cid: actor ? actor.id : null, prio: 1, chaos: 2 }); return; }
  const n1 = hurt(gd, ri(S, 1, 3), 0.6, 'bei einer Straßenschlacht ' + pl + ' erschossen', att), n2 = hurt(ga, ri(S, 0, 2), 0.6, 'bei einer Straßenschlacht ' + pl + ' erschossen', def);
  ga.heat = clamp(ga.heat + 4, 0, 100); gd.heat = clamp(gd.heat + 3, 0, 100);
  const nn = n1 + n2, opf = nn === 1 ? 'ein Opfer' : nn + ' Opfer', gm = nn === 1 ? 'ein Gangmitglied' : nn + ' Gangmitglieder'; /* Update 3: Einzahl/Mehrzahl, 0 Opfer = Patt-Text */
  log(S, { text: (nn ? vary(S, 'wv3', ['Straßenschlacht ' + pl + ': ' + gname(att) + ' gegen ' + gname(def) + ' – ' + opf + '.', 'Kriegszustand ' + pl + ': Stundenlange Schusswechsel zwischen ' + gname(att) + ' und ' + gname(def) + ', ' + opf + '.', 'Barrikaden aus brennenden Autos ' + pl + '. ' + gname(att) + ' und ' + gname(def) + ' kämpfen um jede Ecke – ' + opf + '.', 'Sirenen bis zum Morgen: Bei Gefechten ' + pl + ' trifft es ' + gm + '.']) : vary(S, 'wv3z', ['Schusswechsel ' + pl + ': ' + gname(att) + ' und ' + gname(def) + ' leeren ihre Magazine – getroffen wird niemand.', 'Stundenlanges Belauern ' + pl + ': ' + gname(att) + ' gegen ' + gname(def) + '. Am Morgen sind alle noch da.'])) + ' (' + w.name + ')', type: 'krieg', color: '#ff2e55', gangs: [att, def], cell: c ? [c.x, c.y] : null, war: w.id, cid: actor ? actor.id : null, prio: nn ? 1 : 0, chaos: nn ? 3 : 1 });
  if ((gd.biz || []).length && rnd(S) < 0.12 * (w.lvl - 1) + (armSync(ga).spreng > 0 ? 0.08 : 0)) { if (armSync(ga).spreng > 0) armTake(ga, 'spreng', 1); const bz = pick(S, gd.biz.filter(x => x.k !== 'villahq').length ? gd.biz.filter(x => x.k !== 'villahq') : gd.biz); gd.biz.splice(gd.biz.indexOf(bz), 1); fx(S, 'kampf', bz.x, bz.y, '#ff8a3d'); wL(w, def).geld += Math.round(BIZ[bz.k].price * 0.5);
    log(S, { text: (w.lvl === 4 ? 'Bombenanschlag: ' : 'Brandanschlag: ') + BIZ[bz.k].name + ' der ' + gname(def) + ' geht in Flammen auf. (' + w.name + ')', type: 'krieg', color: '#ff8a3d', gangs: [att, def], cell: [bz.x, bz.y], war: w.id, prio: 1, chaos: 3 }); }
  const kG = w.goal && w.goal.k === 'kopf' && w.goal.by === att && !w.goal.done && gd.leader.cid === w.goal.cid; /* v1.3: Kriegsziel „Kopf“ – gezielte Anschläge */
  { const kT = w.goal && w.goal.k === 'kopf' && w.goal.by === att && !w.goal.done && gd.leader.cid !== w.goal.cid ? S.ch[w.goal.cid] : null; /* Update 3: Kopf-Ziele ohne Anführer (Rache, Nemesis) werden jetzt gezielt gejagt */
    if (kT && kT.gang === def && kT.st === 'frei' && actor && w.lvl >= 2 && rnd(S) < 0.15) { if (rnd(S) < 0.6) { { const li = gd.lts.findIndex(l => l.cid === kT.id); if (li >= 0) gd.lts.splice(li, 1); } fate(S, kT.id, 'tot', { killer: actor.id, how: 'im ' + w.name + ' gezielt ausgeschaltet' }); gd.members = Math.max(0, gd.members - 1); warRec(S, w.id, def, 'tot', null, kT, 'im Krieg gezielt von „' + actor.nick + '“ ausgeschaltet'); wSc(w, actor.id).k++; S.stats.kopfHit = (S.stats.kopfHit || 0) + 1; } else injure(S, kT, ri(S, 4, 9), 'Gezielter Anschlag im ' + w.name); } }
  if ((w.lvl === 4 || (kG && w.lvl >= 2)) && actor && rnd(S) < (w.lvl === 4 ? 0.16 : 0.07)) { const boss = rnd(S) < (kG ? 0.6 : 0.3); const snp = armSync(ga).sniper > 0; const ok = rnd(S) < 0.38 + (snp ? 0.14 : 0); if (snp) { S.stats.arm = S.stats.arm || {}; S.stats.arm.snp = (S.stats.arm.snp || 0) + 1; }
    if (ok) { wSc(w, actor.id).a++; if ((boss || !gd.lts.length) && bodyguard(S, gd, actor)) { /* Leibwächter */ } else if (boss || !gd.lts.length) { fate(S, gd.leader.cid, 'tot', { killer: actor.id, how: 'bei einem Attentat im ' + w.name + ' erschossen' }); const vb = S.ch[gd.leader.cid]; const e = leaderDies(S, gd, 'wird bei einem Attentat von „' + actor.nick + '“ (' + gname(att) + ') erschossen', []); warRec(S, w.id, def, 'tot', null, vb, 'wird bei einem Attentat von „' + actor.nick + '“ erschossen – Anführer'); if (e) { e.war = w.id; e.cid = actor.id; wEvAdd(S, w, e); } }
      else { const lt = gd.lts.splice(ri(S, 0, gd.lts.length - 1), 1)[0]; gd.members = Math.max(0, gd.members - 1); fate(S, lt.cid, 'tot', { killer: actor.id, how: 'bei einem Attentat erschossen' }); warRec(S, w.id, def, 'tot', null, S.ch[lt.cid], 'bei einem Attentat von „' + actor.nick + '“ erschossen'); wSc(w, actor.id).k++;
        log(S, { text: 'Attentat: „' + actor.nick + '“ (' + gname(att) + ') erschießt ' + ltT(S, lt) + ' „' + lt.name + '“ der ' + gname(def) + '.', type: 'krieg', color: '#ff2e55', gangs: [att, def], war: w.id, cid: actor.id, prio: 2, chaos: 6 }); } }
    else { actor.st === 'frei' && injure(S, actor, ri(S, 6, 12), 'Bei einer Kriegsaktion verwundet'); wSc(w, actor.id).w++; log(S, { text: 'Attentat gescheitert: „' + actor.nick + '“ (' + gname(att) + ') wollte ' + (boss ? 'den Anführer' : 'einen Bezirkschef') + ' der ' + gname(def) + ' töten und wird angeschossen.', type: 'krieg', color: '#ff8a3d', gangs: [att, def], war: w.id, cid: actor.id, prio: 1 }); }
    checkDeath(S, gd); }
}
function hireMerc(S, w, gid) {
  const g = S.gangs[gid]; if (!g || !g.alive || g.money < 25000) return;
  const cand = chars(S).filter(c => c.gang === -1 && c.st === 'frei' && !c.gone && c.rep >= 45).sort((x, y) => y.rep - x.rep)[0]; if (!cand) return;
  const fee = 8000 + Math.round(cand.rep * 60); g.money -= fee; wL(w, gid).geld += fee;
  joinGang(S, cand, g, 'als Söldner angeheuert'); cand.merc = w.id; w.mercs.push(cand.id); achC(S, cand, 'soeldner');
  log(S, { text: 'Söldner: Die ' + gname(gid) + ' heuern ' + fullName(cand) + ' für ' + fee.toLocaleString('de-DE') + ' $ an. (' + w.name + ')', type: 'krieg', color: '#ffc23d', gangs: [gid], cid: cand.id, war: w.id, prio: 1 });
}
function startTalk(S, a, b, med) {
  const ga = S.gangs[a], gb = S.gangs[b]; const t0 = tenOf(S, a, b);
  const sa = strength(ga), sb = strength(gb); const cont = (borderMap(S).m[tk(a, b)] || 0);
  const DP = demandPick(S, ga, gb, sa, sb, cont); const demand = DP.demand;
  if (!med) { const third = alive(S).filter(x => x.id !== a && x.id !== b && S.rel[x.id][a].op > 15 && S.rel[x.id][b].op > 15 && !warBetween(S, x.id, a) && !warBetween(S, x.id, b)).sort((x, y) => T(y).charisma - T(x).charisma)[0];
    med = third ? { k: 'gang', id: third.id, n: third.name } : rnd(S) < 0.45 ? { k: 'npc', n: pick(S, MEDIATORS) } : null; }
  const q = rnd(S) < 0.5 ? hqQ(S, ga) : hqQ(S, gb);
  const amount = demand === 'tribut' ? 300 + ri(S, 1, 6) * 100 : demand === 'entschuldigung' ? ri(S, 5, 20) * 1000 : DP.amount || 0;
  const t = { id: S.evId, a, b, start: S.day, due: S.day + ri(S, 2, 3), demand, amount, fd: DP.fd || null, med, place: placeIn(S, q), q, ten: Math.round(t0), res: null, end: 0 };
  S.talks.push(t); S.stats.talks++; S.talkCd[tk(a, b)] = S.day + 12;
  const dtxt = { tribut: 'Tribut von ' + amount + ' $ pro Tag', grenze: 'einen festen Grenzverlauf', block: 'die Abtretung eines Grenzblocks', entschuldigung: 'eine Entschuldigung und ' + amount.toLocaleString('de-DE') + ' $ Entschädigung' }[demand] || (t.fd && t.fd.txt) || DEMANDS[demand];
  log(S, { text: 'Spannung zwischen ' + gname(a) + ' und ' + gname(b) + ' (' + (t0 >= 75 ? 'kurz vor dem Knall' : t0 >= 50 ? 'hoch' : 'spürbar') + '): Verhandlung ' + t.place + ' angesetzt. ' + gname(a) + ' fordern ' + dtxt + '.' + (med ? ' Vermittler: ' + (med.k === 'gang' ? gname(med.id) : med.k === 'P' ? 'du – aus dem Schatten' : med.n) + '.' : ''), type: 'verhandlung', color: '#7fe3ff', gangs: [a, b], talk: t.id, cid: (bossOf(S, a) || {}).id, prio: 1 });
  if (S.talks.length > 60) S.talks = S.talks.filter(x => !x.res || x.end > S.day - 60).slice(-60);
  return t;
}
/* Update 2 (Punkt 20): Forderungen nach Lage – Fehden (c.nem), Tote, Geiseln, Konvoi-Überfälle, Promis, Stärke */
function demandPick(S, ga, gb, sa, sb, cont) { const W = {}, F = {}; const add = (k, w, fd) => { W[k] = (W[k] || 0) + w; if (fd && !F[k]) F[k] = fd; };
  const nemP = chars(S).filter(c => c.gang === ga.id && c.st !== 'tot' && c.nem && typeof c.nem === 'object' && !c.nem.end).map(c => ({ c, t: S.ch[c.nem.id] })).filter(x => x.t && x.t.gang === gb.id && x.t.st === 'frei' && x.t.role !== 'boss');
  if (nemP.length) { const x = nemP.sort((p, q) => (q.c.nem.rank || 1) - (p.c.nem.rank || 1))[0]; add('auslieferung', 2.5 + (x.c.nem.rank || 1) * 0.5, { cid: x.t.id, nem: x.c.id, txt: 'die Auslieferung von „' + x.t.nick + '“, dem Erzfeind von „' + x.c.nick + '“' }); add('blutgeld', 2, { cid: x.t.id, nem: x.c.id, txt: 'Blutgeld für die Fehde zwischen „' + x.c.nick + '“ und „' + x.t.nick + '“' }); }
  const dead = chars(S).filter(c => c.st === 'tot' && c.died != null && S.day - c.died <= 15 && (c.hist || []).slice(-1)[0] === ga.id && c.killer != null && S.ch[c.killer] && S.ch[c.killer].gang === gb.id);
  if (dead.length) { const v = dead[dead.length - 1], k = S.ch[v.killer]; add('blutgeld', 3, { cid: k.id, vic: v.id, txt: 'Blutgeld für den Tod von „' + v.nick + '“' }); if (k.st === 'frei' && k.role !== 'boss') add('auslieferung', 2, { cid: k.id, vic: v.id, txt: 'die Auslieferung von „' + k.nick + '“, der „' + v.nick + '“ getötet hat' }); }
  const hs = (S.hostages || []).find(h => !h.done && h.by === gb.id && h.from === ga.id && S.ch[h.cid]); if (hs) add('geisel', 6, { cid: hs.cid, h: hs.id, txt: 'die Freilassung von „' + S.ch[hs.cid].nick + '“' });
  const raids = ((S.cv && S.cv.hist) || []).filter(h => h.g === ga.id && h.by === gb.id && h.res === 'raid' && S.day - h.d <= 20); if (raids.length) add('wegerecht', 2 + raids.length, { n: raids.length, txt: 'freie Fahrt für ihre Konvois und Ersatz für ' + raids.length + ' überfallene Ladung' + (raids.length > 1 ? 'en' : '') });
  const vs = vipsOf(S, gb.id); if (vs.length) { const v = vs.slice().sort((p, q) => (q.fame || 0) - (p.fame || 0))[0]; add('promi', 0.8 + (ga.vipWant ? 1 : 0), { vip: v.id, txt: 'dass sich die ' + gb.name + ' von ' + v.name + ' trennen' }); }
  const jailed = chars(S).filter(c => c.gang === ga.id && c.st === 'knast' && c.until > S.day + 5).length; if (jailed) add('schweigegeld', 0.6, { txt: 'Schweigegeld, damit niemand vor Gericht redet' });
  const EHRE = { txt: 'einen Kniefall des Anführers vor dem ganzen Viertel – öffentlich, mit Kameras' }; /* Update 3: Ehre = öffentliche Demütigung (Ansehen), Entschuldigung = Geld */
  const strong = sa > sb * 1.25; if (strong) { add('tribut', 1.1); add('block', 1.4); add('waffen', 1.2, { txt: 'eine Waffenlieferung' }); add('ehre', 0.8, EHRE); add('revier', 0.7, { txt: 'den Rückzug aus einem Grenzblock' }); } else { add('tribut', 0.45); add('block', 0.4); add('waffen', 0.45, { txt: 'eine Waffenlieferung' }); } /* Update 3: Schwelle 1,5 → 1,25; block/waffen auch ohne Übermacht möglich */
  if (cont >= 3) { add('grenze', 1.2); add('revier', 0.6, { txt: 'den Rückzug aus einem Grenzblock' }); } else add('grenze', 0.7);
  add('entschuldigung', 0.8); add('ehre', 0.4, EHRE);
  const ks = Object.keys(W); let r = rnd(S) * ks.reduce((a, k) => a + W[k], 0); let demand = ks[ks.length - 1]; for (const k of ks) { r -= W[k]; if (r <= 0) { demand = k; break; } }
  const fd = F[demand] || null; const sfv = Math.max(1, (gb.income || 0) / 40000); let amount = 0;
  if (demand === 'blutgeld') amount = Math.round(ri(S, 15, 40) * 1000 * sfv / 1000) * 1000; else if (demand === 'schweigegeld') amount = Math.round(ri(S, 8, 20) * 1000 * sfv / 1000) * 1000; else if (demand === 'wegerecht') amount = Math.round(ri(S, 6, 14) * 1000 * (fd ? fd.n : 1) / 1000) * 1000; else if (demand === 'waffen') amount = clamp(Math.round((gb.weapons || 0) * ri(S, 8, 15) / 100), 10, 250); /* Update 3: Lieferung im Verhältnis zum Arsenal (vorher 6–15 Stück) */
  if (fd && amount) fd.amt = amount; if (fd && demand === 'waffen') { fd.stk = amount; fd.amt = amount = Math.round(amount * 1500 / 1000) * 1000; fd.txt = 'eine Waffenlieferung (' + fd.stk + ' Stück)'; } /* Waffen: t.amount/fd.amt = Wert in $ (für die Anzeige), fd.stk = Stück */ S.stats.demK = S.stats.demK || {}; S.stats.demK[demand] = (S.stats.demK[demand] || 0) + 1;
  return { demand, amount, fd }; }
function demandApply(S, t, ga, gb) { const fd = t.fd || {}; const N = n => n.toLocaleString('de-DE');
  const pay = v => { const m = Math.min(v, Math.max(0, gb.money)); gb.money -= m; ga.money += m; led(S, gb, DEMANDS[t.demand], -m, true); led(S, ga, DEMANDS[t.demand], m, true); return m; };
  switch (t.demand) {
    case 'auslieferung': { const c = S.ch[fd.cid]; if (!c || c.st === 'tot' || c.gang !== gb.id) return 'die Gesuchte ist nicht mehr greifbar'; const k = pickActor(S, ga.id); const n0 = fd.nem != null ? S.ch[fd.nem] : null;
      if (PX && PX.nemEnd && n0 && n0.nem && typeof n0.nem === 'object') PX.nemEnd(S, n0, 'ausgeliefert', 'Ausgeliefert nach Verhandlung'); if (PX && PX.nemEnd && c.nem && typeof c.nem === 'object') PX.nemEnd(S, c, 'ausgeliefert', 'Ausgeliefert nach Verhandlung');
      if (rnd(S) < 0.55) { fate(S, c.id, 'tot', { killer: k ? k.id : null, how: 'von der eigenen Gang an die ' + ga.name + ' ausgeliefert' }); gb.members = Math.max(1, gb.members - 1); return gb.name + ' liefern „' + c.nick + '“ aus – man sieht ' + (c.sex === 'w' ? 'sie' : 'ihn') + ' nie wieder'; }
      fate(S, c.id, 'flucht', { how: 'Von der eigenen Gang verstoßen und an die ' + ga.name + ' verraten – flieht aus der Stadt.' }); gb.members = Math.max(1, gb.members - 1); return gb.name + ' verstoßen „' + c.nick + '“ – ' + (c.sex === 'w' ? 'sie' : 'er') + ' flieht aus der Stadt'; }
    case 'blutgeld': { const m = pay(t.amount); const c = fd.nem != null ? S.ch[fd.nem] : null; if (PX && PX.nemSettle && c && c.nem && typeof c.nem === 'object' && !c.nem.end) PX.nemSettle(S, c.id, 'Blutgeld'); return gb.name + ' zahlen ' + N(m) + ' $ Blutgeld' + (c ? ' – die Fehde ist beigelegt' : ''); }
    case 'schweigegeld': { const m = pay(t.amount); return gb.name + ' zahlen ' + N(m) + ' $ Schweigegeld'; }
    case 'wegerecht': { const m = pay(t.amount); ga.wegerecht = { by: gb.id, until: S.day + 20 }; return gb.name + ' zahlen ' + N(m) + ' $ Ersatz und lassen 20 Tage lang die Konvois der ' + ga.name + ' passieren'; }
    case 'waffen': { const k = ARM_W.find(x => armSync(gb)[x] > 0); const n = k ? armTake(gb, k, fd.stk || (t.amount > 500 ? Math.round(t.amount / 1500) : t.amount)) : 0; if (n) armAdd(ga, k, n); return n ? gb.name + ' liefern ' + n + ' ' + (ARM[k].n || 'Waffen') + ' ab' : gb.name + ' haben nichts zu liefern'; }
    case 'geisel': { const h = (S.hostages || []).find(z => z.id === fd.h && !z.done); const c = h && S.ch[h.cid]; if (!h || !c || c.st === 'tot') return 'die Geisel lebt nicht mehr'; h.done = S.day; h.how = 'verhandlung'; c.st = 'frei'; if (ga.alive) { c.gang = ga.id; ga.members++; } bio(S, c, 'Nach Verhandlungen freigelassen.'); return '„' + c.nick + '“ kommt frei'; }
    case 'promi': { const v = vipById(S, fd.vip); if (!v || v.gang !== gb.id) return 'der Promi ist längst weg'; v.gang = -1; vipLog(S, v, 'Trennt sich nach einer Verhandlung zwischen ' + ga.name + ' und ' + gb.name + ' von den ' + gb.name + '.'); return v.name + ' trennt sich von den ' + gb.name; }
    case 'ehre': { gb.respect = clamp(gb.respect - 6, 0, 100); ga.respect = clamp(ga.respect + 4, 0, 100); ehre(gb, -5); return 'der Anführer der ' + gb.name + ' geht vor dem ganzen Viertel in die Knie – die Schmach bleibt hängen'; } /* Update 3: klar unterscheidbar von der Entschuldigung */
    case 'revier': { const c = owned(S, t.b).find(c => !(c.x === gb.hq[0] && c.y === gb.hq[1]) && c.hqi == null && neigh(S, c).some(n => n.owner === t.a)); if (!c) return 'man einigt sich auf Abstand'; c.owner = -1; return gb.name + ' räumen ' + cellName(c); }
  } return ''; }
function talkInfo(S, t) { if (!t) return null; const fd = t.fd || null; const N = n => (n || 0).toLocaleString('de-DE');
  const base = { tribut: 'Tribut von ' + N(t.amount) + ' $ pro Tag (12 Tage)', grenze: 'Fester Grenzverlauf (25 Tage)', block: 'Abtretung eines Grenzblocks', entschuldigung: 'Entschuldigung und ' + N(t.amount) + ' $ Entschädigung' }[t.demand];
  const txt = base || (fd && fd.txt ? fd.txt.charAt(0).toUpperCase() + fd.txt.slice(1) + (fd.amt && t.demand !== 'waffen' ? ' (' + N(fd.amt) + ' $)' : fd.amt && t.demand === 'waffen' ? ', Wert etwa ' + N(fd.amt) + ' $' : '') : DEMANDS[t.demand]);
  const ch = []; const C = (k, tx, good) => ch.push(fxChip(k, tx, good));
  if (['tribut', 'entschuldigung', 'blutgeld', 'schweigegeld', 'wegerecht'].includes(t.demand) && t.amount) C('geld', N(t.demand === 'tribut' ? t.amount * 12 : t.amount) + ' $ an ' + gname(t.a), null);
  if (t.demand === 'auslieferung') C('tod', 'Ausgelieferte Person verschwindet', null); if (t.demand === 'blutgeld' && fd && fd.nem != null) C('frieden', 'Fehde wird beigelegt', true); if (t.demand === 'geisel') C('frieden', 'Geisel kommt frei', true);
  if (t.demand === 'block' || t.demand === 'revier') C('block', 'Ein Grenzblock wechselt', null); if (t.demand === 'ehre') C('ans', 'Öffentliche Schmach: Ansehen ' + gname(t.b) + ' −6, ' + gname(t.a) + ' +4', null); if (t.demand === 'waffen') C('waffe', 'Waffen gehen an ' + gname(t.a), null); if (t.demand === 'promi') C('rek', 'Promi verlässt ' + gname(t.b), null);
  C('ten', 'Bei Scheitern: Krieg möglich', false);
  return { demand: t.demand, demandN: DEMANDS[t.demand] || t.demand, txt, fd, chips: ch, harte: Math.round((HARSH[t.demand] || 0) * 100) }; }
function resolveTalk(S, t) {
  const ga = S.gangs[t.a], gb = S.gangs[t.b]; t.end = S.day;
  if (!ga || !gb || !ga.alive || !gb.alive) { t.res = 'abgebrochen'; return; }
  const ta = T(ga), tb = T(gb); const ten = tenOf(S, t.a, t.b);
  const trap = (S.rel[t.a][t.b].intent === 'betray' ? 0.45 : 0) + 0.02 + Math.max(0, ta.grausam - 65) / 500 + (forcedOn(S, ga, 'angriff', t.b) ? 0.3 : 0) + (S.city.wx.k === 'nebel' ? 0.02 : 0);
  if (rnd(S) < trap) {
    t.res = 'falle'; S.stats.talksTrap++;
    const n = Math.max(1, Math.round(gb.members * rr(S, 0.12, 0.22))); gb.members = Math.max(1, gb.members - n);
    let ltn = null; if (gb.lts.length && rnd(S) < 0.5) { const l = gb.lts.splice(ri(S, 0, gb.lts.length - 1), 1)[0]; ltn = l.name; fate(S, l.cid, 'tot', { killer: (pickActor(S, t.a) || {}).id, how: 'bei der Verhandlung ' + t.place + ' in einen Hinterhalt gelockt' }); }
    betrayedBy(S, t.b, t.a); S.stats.betrayals++; playerHook(S, 'betray', t.a);
    const w = startWar(S, t.a, t.b, 'Hinterhalt bei der Verhandlung ' + t.place, 2, [], { story: 'Es sollte ein Gespräch werden. ' + ga.leader.name + ' hatte Schützen auf den Dächern postiert. Wer jetzt noch an Verhandlungen glaubt, ist lebensmüde.' });
    gb.pend.push({ n, f: 'kampf', by: t.a, how: 'bei der Verhandlung ' + t.place + ' in einen Hinterhalt gelockt', kp: 0.7, war: w ? w.id : null });
    grollHit(S, t.b, t.a, 'hinterhalt', 'Falle bei der Verhandlung ' + t.place + ' (' + n + ' getroffen' + (ltn ? ', „' + ltn + '“ tot' : '') + ')', Math.round(n * 0.6), ltn ? 1 : 0, { war: false });
    log(S, { text: 'Verrat ' + t.place + ': Die Verhandlung war eine Falle der ' + gname(t.a) + '. ' + n + ' ' + gb.name + ' getroffen' + (ltn ? ', „' + ltn + '“ aus der Führungsriege tot' : '') + '.', type: 'verrat', color: '#ff2e55', gangs: [t.a, t.b], big: true, title: 'Verhandlungsfalle', head: 'Falle statt Frieden: ' + gname(t.a) + ' schießen bei Verhandlung', chaos: 12, cid: (bossOf(S, t.a) || {}).id, talk: t.id, prio: 2 });
    return;
  }
  const medB = !t.med ? 0 : t.med.k === 'P' ? 0.3 : t.med.k === 'gang' ? 0.17 : 0.12;
  const fear = ['tribut', 'block', 'waffen', 'revier', 'ehre'].includes(t.demand) ? clamp((strength(ga) / Math.max(1, strength(gb)) - 1) * 0.12, -0.15, 0.18) : 0;
  const sc = 0.5 + (ta.charisma + tb.charisma - 110) / 380 - (ta.grausam + tb.grausam - 100) / 420 - (ten - 48) / 110 + medB - HARSH[t.demand] + fear + rr(S, -0.24, 0.24)
    + (forcedOn(S, ga, 'frieden', t.b) || forcedOn(S, gb, 'frieden', t.a) ? 0.5 : 0) - (forcedOn(S, gb, 'angriff', t.a) ? 0.5 : 0) - (ga.bribe + gb.bribe) / 250 + (S.city.festival > S.day ? 0.2 : 0);
  t.score = Math.round(sc * 100);
  if (sc > 0.5) {
    t.res = 'einigung'; S.stats.talksOk++;
    let det = '';
    if (t.demand === 'tribut') { gb.tribute = { to: t.a, amount: t.amount, until: S.day + 12 }; det = gb.name + ' zahlen 12 Tage lang ' + t.amount + ' $ pro Tag'; }
    else if (t.demand === 'block') { const c = owned(S, t.b).find(c => !(c.x === gb.hq[0] && c.y === gb.hq[1]) && neigh(S, c).some(n => n.owner === t.a)); if (c) { c.owner = t.a; det = gb.name + ' treten ' + cellName(c) + ' ab'; } else det = 'man einigt sich auf Abstand'; }
    else if (t.demand === 'entschuldigung') { const m = Math.min(t.amount, Math.max(0, gb.money)); gb.money -= m; ga.money += m; det = gb.name + ' entschuldigen sich und zahlen ' + m.toLocaleString('de-DE') + ' $'; }
    else if (DEMANDS[t.demand] && t.demand !== 'grenze') det = demandApply(S, t, ga, gb) || 'man einigt sich';
    else det = 'ein Grenzvertrag für 25 Tage';
    S.treaties.push({ id: S.evId, a: t.a, b: t.b, kind: t.demand === 'grenze' ? 'grenze' : 'abkommen', since: S.day, until: S.day + (t.demand === 'grenze' ? 25 : 14), talk: t.id, broken: 0 });
    S.ten[tk(t.a, t.b)] = 12; [[ga, gb], [gb, ga]].forEach(([x, y]) => { S.rel[x.id][y.id].op = clamp(S.rel[x.id][y.id].op + 14, -100, 100); S.rel[x.id][y.id].trust = clamp(S.rel[x.id][y.id].trust + 10, 0, 100); });
    if (t.med && t.med.k === 'gang' && S.gangs[t.med.id]) S.gangs[t.med.id].respect = clamp(S.gangs[t.med.id].respect + 3, 0, 100);
    t.det = det;
    log(S, { text: 'Einigung ' + t.place + ': ' + gname(t.a) + ' und ' + gname(t.b) + ' schließen Frieden – ' + det + '.', type: 'verhandlung', color: '#3cff8f', gangs: [t.a, t.b], talk: t.id, cid: (bossOf(S, t.b) || {}).id, prio: 1 });
  } else {
    t.res = 'gescheitert'; S.stats.talksFail++; addTen(S, t.a, t.b, 12); [[ga, gb], [gb, ga]].forEach(([x, y]) => S.rel[x.id][y.id].op = clamp(S.rel[x.id][y.id].op - 10, -100, 100));
    const ten2 = tenOf(S, t.a, t.b);
    if (((ten2 >= 85 && rnd(S) < 0.35) || (ta.grausam > 75 && rnd(S) < 0.1)) && activeWars(S).length < 3 && warsOf(S, t.a).length < 1) { t.war = 1; const w = startWar(S, t.a, t.b, 'Verhandlung gescheitert (' + (DEMAND_W[t.demand] || 'Forderung') + ')', 1, []); if (w) t.war = w.id; }
    else { S.talkCd[tk(t.a, t.b)] = S.day + 10; log(S, { text: 'Verhandlung ' + t.place + ' gescheitert: ' + gname(t.b) + ' lehnen ab. Noch bleibt es ruhig zwischen ' + gname(t.a) + ' und ' + gname(t.b) + '.', type: 'verhandlung', color: '#ff8a3d', gangs: [t.a, t.b], talk: t.id, prio: 1 }); }
  }
}
function borderIncident(S, a, b) {
  const ga = S.gangs[a], gb = S.gangs[b]; const x = pickActor(S, a), y = pickActor(S, b); const q = rnd(S) < 0.5 ? hqQ(S, ga) : hqQ(S, gb); const pl = placeIn(S, q);
  const k = ri(S, 0, 7); let txt;
  if (k === 0) txt = 'Grenzstreit ' + pl + ': ' + (x ? '„' + x.nick + '“ (' + gname(a) + ')' : gname(a)) + ' übersprüht ein Graffiti der ' + gname(b) + '.';
  else if (k === 1) txt = 'Zoff ' + pl + ': ' + gname(a) + ' und ' + gname(b) + ' streiten um eine Straßenecke. Es fliegen Flaschen.';
  else if (k === 2) txt = (y ? '„' + y.nick + '“ (' + gname(b) + ')' : gname(b)) + ' verkauft ' + pl + ' auf Gebiet der ' + gname(a) + '. Das spricht sich herum.';
  else if (k === 3) txt = 'Provokation ' + pl + ': Ein Wagen der ' + gname(a) + ' fährt dreimal langsam an einem Treffpunkt der ' + gname(b) + ' vorbei.';
  else if (k === 4) txt = 'Schubserei ' + pl + ': ' + (x ? '„' + x.nick + '“' : 'Ein Mann der ' + gname(a)) + ' und ' + (y ? '„' + y.nick + '“' : 'einer der ' + gname(b)) + ' geraten aneinander.';
  else if (k === 5) txt = 'Reifen zerstochen: Ein Auto der ' + gname(b) + ' steht ' + pl + ' auf vier Platten. Auf der Motorhaube: das Zeichen der ' + gname(a) + '.';
  else if (k === 6) txt = (x ? '„' + x.nick + '“ (' + gname(a) + ')' : 'Einer der ' + gname(a)) + ' lacht ' + pl + ' öffentlich über den Anführer der ' + gname(b) + '. Das Video geht viral.';
  else txt = 'Ein Kunde der ' + gname(b) + ' wird ' + pl + ' von den ' + gname(a) + ' „umgeleitet“. Die Kasse der ' + gname(b) + ' bleibt leer.';
  const bk = [['revier', 'Revierverletzung: übersprühtes Graffiti'], ['revier', 'Streit um eine Straßenecke ' + inQ(q)], ['revier', 'Dealen auf fremdem Revier ' + inQ(q)], ['beleid', 'Provokation vor dem Treffpunkt'], ['beleid', 'Schlägerei zwischen „' + (x ? x.nick : '?') + '“ und „' + (y ? y.nick : '?') + '“'], ['beleid', 'Zerstochene Reifen'], ['beleid', 'Öffentliche Beleidigung des Anführers'], ['deal', 'Abgeworbene Kundschaft']][k];
  withG(S, bk[0], bk[1], () => addTen(S, a, b, ri(S, 5, 10))); log(S, { text: txt, type: 'spannung', color: '#ff8a3d', gangs: [a, b], cid: x ? x.id : null, prio: 1 });
}
/* v0.9: Mord am Anführer durch eine fremde Gang → garantierte Kriegserklärung der Opfer-Gang */
function revWarDaily(S) { const L = S.revWar; if (!L || !L.length) return; S.revWar = [];
  L.forEach(r => { const ga = S.gangs[r.a], gb = S.gangs[r.b]; if (!ga || !gb || !ga.alive || !gb.alive || r.a === r.b) return; const v = S.ch[r.cid], k = S.ch[r.k]; const vn = v ? '„' + v.nick + '“' : 'den Anführer';
    const ex = warBetween(S, r.a, r.b); if (ex) { if (ex.lvl < 3) escalate(S, ex, 3, 'Mord an Anführer ' + vn); return; }
    const nb = bossOf(S, r.a); grv(S, r.a, r.b, 'mord', 'Mord an Anführer ' + vn, 40);
    const w = startWar(S, r.a, r.b, 'Mord an Anführer ' + vn, 3, [], { story: (nb ? fullName(nb) : 'Die neue Führung') + ' steht am Grab von ' + vn + ' und schwört Rache an den ' + gname(r.b) + (k ? ' – und an „' + k.nick + '“, der abgedrückt hat' : '') + '. Die Kriegserklärung kommt noch am selben Abend. Verhandelt wird nicht.' });
    if (w) { w.rk = 'mord'; S.stats.bossWar = (S.stats.bossWar || 0) + 1; } }); }
/* v0.9: Abgrundtiefer Groll (Beziehung ≤ −70) → stark erhöhte tägliche Chance einer offiziellen Kriegserklärung */
function grollWar(S, a, b, op) { const ga = S.gangs[a], gb = S.gangs[b]; if (!ga || !gb) return false; if (!isFinite(op)) op = S.rel[a] && S.rel[a][b] ? S.rel[a][b].op : -70; /* Update 3: nie NaN */ if (warsOf(S, a).length >= 2 || warsOf(S, b).length >= 2) return false;
  const tr = treatyOf(S, a, b); if (tr || (S.talkCd[tk(a, b)] || 0) > S.day) return false; let p = 0.0012 + Math.min(0.016, Math.max(0, -80 - op) / 600); if (S.rel[a][b].pact !== 'none') p *= 0.3; if (activeWars(S).length >= 3) p *= 0.4; p *= 0.7 + (T(ga).grausam + T(gb).grausam) / 330;
  if (rnd(S) > p) return false;
  const R1 = S.rel[a][b], R2 = S.rel[b][a]; const dec = R1.op < R2.op ? a : R2.op < R1.op ? b : (strength(ga) >= strength(gb) ? a : b), vs = dec === a ? b : a;
  const gr = grvPick(S, dec, vs); const why = gr ? gr.l : 'Abgrundtiefer Groll'; const op0 = Math.round(op);
  const w = startWar(S, dec, vs, why, 2, [], { story: 'Kein Treffen, kein Ultimatum mehr: Die ' + gname(dec) + ' erklären den ' + gname(vs) + ' offiziell den Krieg. Der Groll sitzt zu tief (Beziehung ' + op0 + ')' + (gr ? ' – im Viertel nennt man nur einen Grund: ' + gr.l + '.' : '.') });
  if (w) { if (gr) w.rk = gr.k; w.groll = 1; S.stats.grollWar = (S.stats.grollWar || 0) + 1; return true; } return false; }
/* v0.9: Akten je Person – Geldquellen, Besitz-Herkunft, Haft, Kills, Wunden (mit Limit; ältere werden gezählt) */
const REC_LIM = { m: 10, j: 12, k: 15, w: 12, a: 20 };
function recOf(c) { return c.rec || (c.rec = { m: [], ms: {}, io: {}, j: [], k: [], w: [], a: [], old: {} }); }
function recPush(c, key, e, lim) { const r = recOf(c); const L = r[key] || (r[key] = []); L.push(e); const mx = lim || REC_LIM[key] || 12; while (L.length > mx) { const o = L.shift(); r.old[key] = (r.old[key] || 0) + 1; if (key === 'k' && o.r) { r.old.kr = r.old.kr || {}; r.old.kr[o.r] = (r.old.kr[o.r] || 0) + 1; } } }
function mrec(S, c, amt, src) { amt = Math.round(amt); if (!amt) return; const r = recOf(c); c._m = (c._m || 0) + amt; const L = r.m;
  let l = null; for (let i = L.length - 1; i >= Math.max(0, L.length - 3); i--) if (L[i][1] === src && S.day - (L[i][3] || L[i][0]) <= 20) { l = L[i]; break; }
  if (l) { l[2] += amt; l[3] = S.day; } else { L.push([S.day, src, amt]); while (L.length > REC_LIM.m) { L.shift(); r.old.m = (r.old.m || 0) + 1; } }
  const k = src.replace(/:.*$/, ''); const e = r.ms[k] || (r.ms[k] = [0, 0]); if (amt > 0) e[0] += amt; else e[1] -= amt; }
function mInit(S, c) { if (c._m != null) return; c._m = 0; mrec(S, c, c.money || 0, 'Startkapital / Erspartes'); c._m = c.money || 0; }
function cm(S, c, amt, src) { if (!c) return; amt = Math.round(amt || 0); if (!amt) return; mInit(S, c); c.money += amt; mrec(S, c, amt, src || 'Sonstiges'); }
function mDaily(S) { const one = c => { if (!c || c.st === 'tot') return; if (c._m == null) { mInit(S, c); return; } const d = Math.round(c.money - c._m); if (Math.abs(d) >= 1) mrec(S, c, d, d > 0 ? 'Sonstige Einnahmen' : 'Sonstige Ausgaben'); c._m = c.money; };
  chars(S).forEach(one); (S.cops || []).forEach(one); (S.vips || []).forEach(one); }
function iget(S, c, k, how, from) { if (!c || !k) return; if (CATALOG[k] && CATALOG[k].cat === 'auto') { favOf(S, c); favStat(S, c, k, how); if (S.stats) { const H = S.stats.favH || (S.stats.favH = {}); const hk = favHK(how); /* Update 3: Schlüssel ohne Namen */ const e = H[hk] || (H[hk] = [0, 0]); e[0]++; if (favHit(S, c, k)) e[1]++; } } const io = recOf(c).io; Object.keys(io).forEach(x => { if (!c.items.includes(x)) delete io[x]; }); io[k] = { d: S.day, h: how || 'Erworben' }; if (from != null) io[k].f = from; }
function locOf(S, ctx, c) { if (ctx && ctx.at) return { at: ctx.at, l: (() => { const cl = cell(S, ctx.at[0], ctx.at[1]); return cl ? poiName(cl) + ' (' + cl.q + ')' : ''; })() }; if (ctx && ctx.q) return { l: ctx.q }; const g = c && S.gangs[c.gang]; return g && g.alive ? { l: hqQ(S, g) } : { l: '' }; }
function ctxWar(S, ctx, a, b) { const w = ctx && ctx.war ? S.wars.find(x => x.id === ctx.war) : (a != null && b != null ? warBetween(S, a, b) : null); return w ? w.name : null; }
function krec(S, k, v, cop, how) { const ctx = S._ctx; const L = locOf(S, ctx, v || k); const role = cop ? 'cop' : v ? (v.vip ? 'vip' : v.role === 'boss' ? 'boss' : v.exBoss != null ? 'exboss' : v.role) : '';
  recPush(k, 'k', { d: S.day, v: v ? v.id : null, cop: cop ? cop.id : null, n: cop ? copName(cop) : (v.first ? v.first + ' „' + v.nick + '“ ' + v.fam : v.nick), g: v ? v.gang : -1, r: role, rl: v && !cop && v.first && !v.vip ? roleTitle(S, v) : '', why: (ctx && ctx.how0) || how || '', how: how || '', w: ctxWar(S, ctx, k.gang, v ? v.gang : null), at: L.at, l: L.l }); }
function wrec(S, c, days, why) { const ctx = S._ctx; const L = locOf(S, ctx, c); const by = ctx && ctx.by != null && ctx.by >= 0 && S.gangs[ctx.by] ? ctx.by : null;
  recPush(c, 'w', { d: S.day, days, sev: days <= 4 ? 'leicht' : days <= 9 ? 'mittel' : 'schwer', by, why: why || (ctx && (ctx.how0 || (ctx.how ? ctx.how.replace(/erschossen|getötet/, 'verletzt') : ''))) || 'Verletzung', w: ctxWar(S, ctx, c.gang, by), at: L.at, l: L.l }); }
function jrec(S, c, days, why) { const r = recOf(c); const open = r.j.length && !r.j[r.j.length - 1].out ? r.j[r.j.length - 1] : null; const cop = c.byCopD === S.day ? c.byCop : null;
  const kase = (S.cases || []).filter(k => k.cid === c.id && (k.st === 'uhaft' || k.st === 'ermittlung' || k.st === 'haft')).slice(-1)[0];
  if (open) { open.why = open.why === why ? why : open.why + ' → ' + why; open.days = days; if (cop != null) open.cop = cop; return; }
  recPush(c, 'j', { d: S.day, why: why || 'Festnahme', days: days >= 900 ? null : days, cop, kid: kase ? kase.id : null, out: null }); }
function jclose(S, c, out) { const r = c.rec; if (!r || !r.j.length) return; const e = r.j[r.j.length - 1]; if (e.out) return;
  if (!out) { const k = (S.cases || []).filter(x => x.cid === c.id && x.day >= e.d - 1).slice(-1)[0] || (e.kid ? (S.cases || []).find(x => x.id === e.kid) : null);
    out = c._esc === S.day ? 'Ausgebrochen' : k ? ({ frei: 'Freispruch', haft: 'Verurteilt – Strafe verbüßt', flucht: 'Ausgebrochen', eingestellt: 'Verfahren eingestellt', kronzeuge: 'Kronzeuge – frei' }[k.st] || (k.bail ? 'Gegen Kaution frei' : 'Entlassen')) : 'Strafe verbüßt'; }
  e.out = out; e.end = S.day; }
function recMigrate(S, why) { chars(S).concat(S.cops || []).forEach(c => { (c.items || []).forEach(k => { const r = recOf(c); if (!r.io[k]) r.io[k] = { d: S.day, h: why }; }); });
  chars(S).forEach(v => { if (v.st !== 'tot' || v.killer == null) return; const k = S.ch[v.killer]; if (!k) return; const r = recOf(k); if (r.k.some(e => e.v === v.id)) return; recPush(k, 'k', { d: v.died || 0, v: v.id, n: v.first ? v.first + ' „' + v.nick + '“ ' + v.fam : v.nick, g: v.gang, r: v.role === 'boss' ? 'boss' : v.role, why: v.how || '', how: v.how || '', l: '', old: 1 }); });
  chars(S).forEach(k => { if (k.rec && k.rec.k.length > 1) k.rec.k.sort((a, b) => a.d - b.d); }); }
function phaseWar(S) {
  revWarDaily(S);
  const al = alive(S); const bm = borderMap(S).m; let newTalks = 0;
  // 1) Spannung
  for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) {
    const a = al[i].id, b = al[j].id, k = tk(a, b); const R1 = S.rel[a][b], R2 = S.rel[b][a]; const op = (R1.op + R2.op) / 2; const cont = Math.min(5, bm[k] || 0);
    const tr = treatyOf(S, a, b), pact = R1.pact !== 'none', war = warBetween(S, a, b);
    let t = S.ten[k] || 0;
    t = t * 0.955 + (pact ? -1.2 : 0) + cont * (tr ? 0.02 : 0.1) + Math.max(0, -op - 15) / 100 * (tr ? 0.4 : cont ? 1.1 : 0.45) + (S.city.heatwave > S.day && cont ? 0.4 : 0);
    if (war) t = Math.max(t, 50);
    S.ten[k] = clamp(t, 0, 100);
    if (!war && op <= -70 && grollWar(S, a, b, op)) continue;
    if (cont && !pact && !war && !tr && rnd(S) < 0.0032 * cont * (1 + Math.max(0, -op) / 60)) borderIncident(S, a, b);
    // 2) Verhandlungen statt sofortiger Gewalt
    if (!war && !pact && S.ten[k] >= 50 && newTalks < 1 && !talkOf(S, a, b) && (S.talkCd[k] || 0) <= S.day && warsOf(S, a).length < 1 && warsOf(S, b).length < 2) {
      if (tr) { if (S.ten[k] >= 80 && activeWars(S).length < 3 && rnd(S) < 0.03) breakTreaty(S, tr, S.ten[k]); }
      else { const init = R1.op < R2.op || strength(al[i]) > strength(al[j]) * 1.3 ? a : b; startTalk(S, init, init === a ? b : a, null); newTalks++; }
    }
  }
  // Verträge können gebrochen werden
  S.treaties.forEach(t => { if (t.broken || t.until <= S.day || t.kind === 'frieden' && rnd(S) > 0.2) return; const ga = S.gangs[t.a], gb = S.gangs[t.b]; if (!ga || !gb || !ga.alive || !gb.alive) return;
    const br = rnd(S) < 0.5 ? ga : gb; const v = betrayalCalc(S, br, br === ga ? gb : ga); if (v.diff > 25 && activeWars(S).length < 3 && rnd(S) < 0.004 * (t.kind === 'waffenstillstand' ? 2 : 1)) breakTreaty(S, t, tenOf(S, t.a, t.b), br.id); });
  // 3) fällige Verhandlungen
  S.talks.filter(t => !t.res && t.due <= S.day).forEach(t => resolveTalk(S, t));
  // 4) Laufende Kriege
  activeWars(S).forEach(w => {
    w.A = w.A.filter(g => S.gangs[g].alive); w.B = w.B.filter(g => S.gangs[g].alive);
    if (!S.gangs[w.a].alive || !S.gangs[w.b].alive) { const win = S.gangs[w.a].alive ? w.a : S.gangs[w.b].alive ? w.b : null; endWar(S, w, win != null ? 'Auslöschung' : 'Patt', win, win != null ? (win === w.a ? w.b : w.a) : null); return; }
    const days = S.day - w.start; const all = w.A.concat(w.B);
    all.forEach(gid => { const g = S.gangs[gid]; const cost = Math.round(g.members * 9 * w.lvl); g.money -= cost; led(S, g, 'Kriegskosten', -cost); wL(w, gid).geld += cost; g.heat = clamp(g.heat + [0, 0.2, 0.6, 1.2, 2][w.lvl], 0, 100);
      const L = wL(w, gid); const tot = L.tot * 2 + L.verl + L.knast + L.blocks * 2; const d = tot - (w.snap[gid] || 0); w.snap[gid] = tot;
      w.weary[gid] = (w.weary[gid] || 0) + (1 - Math.min(0.5, pB(S, g, 'moral'))) * (0.7 + w.lvl * 0.3 + d * 1.1 + (g.money < 0 ? 2.5 : 0) + g.heat / 90 - (T(g).grausam - 50) / 120); });
    warViolence(S, w); if (w.lvl >= 3) warViolence(S, w);
    if (w.lvl >= 2 && rnd(S) < 0.1) hireMerc(S, w, rnd(S) < 0.5 ? w.a : w.b);
    if (days > 0 && days % 3 === 0 && w.lvl < 4) { const ga = S.gangs[w.a], gb = S.gangs[w.b]; const hate = clamp(-(S.rel[w.a][w.b].op + S.rel[w.b][w.a].op) / 200, 0, 1); const recent = all.reduce((s, g) => s + wL(w, g).tot, 0) / Math.max(1, days) * 3;
      const avgW = (w.weary[w.a] + w.weary[w.b]) / 2; const p = 0.09 + hate * 0.2 + recent / 14 - (w.lvl === 3 ? 0.1 : 0) + (T(ga).grausam + T(gb).grausam - 100) / 450 - avgW / 160 + (forcedOn(S, ga, 'angriff', w.b) ? 0.3 : 0);
      if (rnd(S) < p) escalate(S, w, w.lvl + 1, pick(S, ['Ein Toter zu viel', 'Rache für die letzten Opfer', 'Keine Seite will das Gesicht verlieren', 'Die Anführer ziehen die Daumenschrauben an', 'Ein Gerücht über einen Hinterhalt'])); }
    if (days >= 3 && !w.result) peaceCheck(S, w);
    if (!w.result && days > 90) endWar(S, w, 'Patt', null, null);
  });
}
function breakTreaty(S, t, ten, breaker) {
  t.broken = S.day; S.stats.treatyBroken = (S.stats.treatyBroken || 0) + 1;
  const br = breaker != null ? breaker : (T(S.gangs[t.a]).ehrgeiz > T(S.gangs[t.b]).ehrgeiz ? t.a : t.b), vi = br === t.a ? t.b : t.a;
  betrayedBy(S, vi, br);
  log(S, { text: 'Vertragsbruch: ' + gname(br) + ' brechen den ' + (TREATY_N[t.kind] || 'Vertrag') + ' mit den ' + gname(vi) + '.', type: 'verrat', color: '#ff2e55', gangs: [br, vi], big: true, title: 'Vertragsbruch', head: gname(br) + ' brechen den ' + (TREATY_N[t.kind] || 'Vertrag'), chaos: 10, cid: (bossOf(S, br) || {}).id, prio: 2 });
  startWar(S, br, vi, 'Bruch des ' + (t.kind === 'grenze' ? 'Grenzvertrags' : t.kind === 'waffenstillstand' ? 'Waffenstillstands' : t.kind === 'frieden' ? 'Friedensvertrags' : 'Abkommens'), t.kind === 'waffenstillstand' || t.kind === 'frieden' ? 2 : 1, [], { story: 'Unterschriften sind auf dieser Straße nichts wert. ' + S.gangs[br].leader.name + ' hat entschieden, dass der Vertrag mit den ' + S.gangs[vi].dat + ' nicht mehr gilt.' });
}

/* ---------- Stadtleben (v0.3): Stimmung, Beamte, Turf-Events, Aufträge, Geschichten ---------- */
const OFFICIAL_DEFS = [
  { k: 'buergermeisterin', role: 'Bürgermeisterin', ic: 'landmark', names: ['Dr. Helene Kranz', 'Carla Brückner', 'Margit Seidel', 'Esra Yilmaz', 'Johanna Albers', 'Dr. Vera Lindqvist'], price: 120000, fee: 1800, integ: [35, 90], eff: 'Gekauft: Hitze der Gang sinkt täglich, Feste nach Wunsch. · Ehrlich: fordert mehr Polizei gegen die gefährlichste Gang.' },
  { k: 'polizeipraesident', role: 'Polizeipräsident', ic: 'shield', names: ['Horst Wendler', 'Dr. Axel Morgenroth', 'Bernd Lüttich', 'Frank Osterhagen', 'Kai Rademacher', 'Dieter Schall'], price: 95000, fee: 1500, integ: [40, 92], eff: 'Gekauft: Großrazzien gegen die Gang massiv niedriger. · Ehrlich: Razzien gegen die heißeste Gang werden wahrscheinlicher.' },
  { k: 'kommissar', role: 'Polizeikommissar', ic: 'search', names: ['Heiko Brandl', 'Sabine Ortmann', 'Rüdiger Falk', 'Mehmet Aksoy', 'Tanja Weller', 'Jörg Pietsch'], price: 45000, fee: 800, integ: [25, 85], eff: 'Gekauft: Ermittlungen sammeln deutlich weniger Beweise. · Ehrlich: Spuren werden schneller gesichert.' },
  { k: 'staatsanwalt', role: 'Staatsanwalt', ic: 'scroll-text', names: ['Dr. Leon Hartwig', 'Dr. Miriam Falkenberg', 'Gregor Quast', 'Dr. Ines Wohlleben', 'Thorsten Ruppert', 'Dr. Can Erdem'], price: 70000, fee: 1100, integ: [40, 95], eff: 'Gekauft: Anklagen gegen die Gang werden oft fallen gelassen. · Ehrlich: zusätzliche Beweise gegen Anführer und Führungsriege.' },
  { k: 'richterin', role: 'Richterin', ic: 'gavel', names: ['Dr. Ulla Stern', 'Dr. Konrad Weiß', 'Dr. Petra Vahl', 'Dr. Hans Ebert', 'Dr. Gisela Brandt', 'Dr. Ole Feddersen'], price: 60000, fee: 950, integ: [35, 95], eff: 'Gekauft: Freisprüche, halbe Strafen. · Ehrlich: härtere Urteile.' },
  { k: 'zollchef', role: 'Zollchef', ic: 'package-open', names: ['Werner Grote', 'Svenja Holm', 'Uwe Matthiesen', 'Raik Petersen', 'Nadine Kühl', 'Boris Lenz'], price: 50000, fee: 800, integ: [25, 85], eff: 'Gekauft: +2 Waffen alle 2 Tage. · Ehrlich: beschlagnahmt Waffenlieferungen.' },
  { k: 'hafenmeister', role: 'Hafenmeister', ic: 'anchor', names: ['Jens Kröger', 'Olaf Timm', 'Ayla Demir', 'Knut Behrens', 'Hinnerk Ohlsen', 'Grete Jansen'], price: 40000, fee: 600, integ: [20, 80], eff: 'Gekauft: +450 $ Schmuggelgeld pro Tag. · Ehrlich: Containerkontrollen kosten Hafen-Gangs Geld.' },
  { k: 'bauamt', role: 'Bauamtsleiter', ic: 'construction', names: ['Klaus-Dieter Baum', 'Renate Fiedler', 'Achim Wolters', 'Silke Ruhnau', 'Paul Ziegler', 'Detlef Krämer'], price: 45000, fee: 700, integ: [15, 80], eff: 'Gekauft: Einnahmen der Gang leicht höher. · Ehrlich: versiegelt illegale Geschäfte.' },
  { k: 'gewerkschaft', role: 'Gewerkschaftschef', ic: 'users', names: ['„Eisen-Kalle“ Brömmel', 'Ingrid Schuster', 'Mario Lukasch', 'Rolf Hennig', 'Dagmar Wiese', 'Sergej Lewandowski'], price: 55000, fee: 900, integ: [15, 75], eff: 'Gekauft: Rekruten aus den Docks (+1 Mitglied alle 3 Tage). · Ehrlich: Streiks treffen die Gangs im Hafen.' },
  { k: 'journalistin', role: 'Journalistin', ic: 'newspaper', names: ['Lea Sommerfeld', 'Nina Castell', 'Ruth Adebayo', 'Mara Quint', 'Jana Wolkenstein', 'Pia Okafor'], price: 35000, fee: 600, integ: [45, 98], eff: 'Gekauft: Skandale um die Gang werden seltener. · Ehrlich: deckt gekaufte Beamte auf.' },
  { k: 'gefaengnis', role: 'Gefängnisdirektor', ic: 'lock', names: ['Egon Strasser', 'Dr. Birgit Lohse', 'Manfred Kluge', 'Heinz Ballhaus', 'Claudia Rehm', 'Ludger Pohl'], price: 60000, fee: 900, integ: [20, 85], eff: 'Gekauft: Ausbrüche viel leichter, frühere Entlassungen. · Ehrlich: kaum Ausbrüche.' },
  { k: 'steuerfahnderin', role: 'Steuerfahnderin', ic: 'badge-dollar-sign', names: ['Annegret Hoff', 'Dr. Felix Brink', 'Sevgi Arslan', 'Hartmut Eggers', 'Kerstin Vogt', 'Malte Iwersen'], price: 55000, fee: 850, integ: [45, 98], eff: 'Gekauft: keine Steuerverfahren gegen die Gang. · Ehrlich: friert Konten reicher Gangs ein.' },
  { k: 'stadtrat', role: 'Stadtrat', ic: 'building-2', names: ['Gerd Pohlmann', 'Iris Hagedorn', 'Bernd Klotz', 'Yvonne Marx', 'Ralf Steinke', 'Monika Brauer'], price: 70000, fee: 1100, integ: [10, 75], eff: 'Gekauft: Hitze sinkt schneller, Bauprojekte im eigenen Viertel. · Ehrlich: blockiert Lizenzen für Gang-Läden.' },
];
const OFF_STAGE = ['', 'Annäherung', 'Gefälligkeiten', 'Gehaltsliste'];
function offDef(k) { return OFFICIAL_DEFS.find(d => d.k === k); }
function newOfficial(S, d, avoid) { const nm = d.names.filter(n => n !== avoid); return { k: d.k, role: d.role, name: pick(S, nm.length ? nm : d.names), owner: -1, since: S.day, price: d.price, fee: d.fee, eff: d.eff, sc: 0, integ: ri(S, d.integ[0], d.integ[1]), bought: 0, court: null, hunt: null, hist: [] }; }
function offHist(S, o, t) { o.hist = o.hist || []; o.hist.push({ d: S.day, t }); if (o.hist.length > 8) o.hist.shift(); }
function officialOf(S, gid, k) { return (S.officials || []).some(o => o.k === k && o.owner === gid); }
function offHonest(S, k) { const o = (S.officials || []).find(x => x.k === k); return o && o.owner < 0 && o.integ >= 65 ? o : null; }
function offBy(S, k) { return (S.officials || []).find(x => x.k === k); }
function offCost(o, st) { return Math.round(o.price * [0, 0.08, 0.3, 1][st] * (1 + 0.35 * (o.bought || 0)) * (0.7 + o.integ / 160)); }
function replaceOfficial(S, o, why) { const d = offDef(o.k); const old = o.name; const n = newOfficial(S, d, old); n.hist = [{ d: S.day, t: 'Folgt auf ' + old + ' (' + why + ').' }]; Object.keys(o).forEach(k => delete o[k]); Object.assign(o, n); S.stats.offTurn = (S.stats.offTurn || 0) + 1; return old; }
function offScandal(S, o, og, how, causes) {
  const st = S.stats; st.offScandal = (st.offScandal || 0) + 1; o.sc++; og.heat = clamp(og.heat + 25, 0, 100); const role = o.role; const old = replaceOfficial(S, o, 'Rücktritt nach Skandal');
  const huge = og.alive && (strength(og) > 60 || ['buergermeisterin', 'polizeipraesident', 'staatsanwalt', 'richterin'].includes(o.k));
  log(S, { text: 'Korruptionsskandal: ' + role + ' ' + old + ' stand auf der Gehaltsliste der ' + gname(og.id) + '. ' + how + ' Rücktritt, Ermittlungen – Nachfolge: ' + o.name + '.', story: 'Kontoauszüge, Fotos aus einer Tiefgarage, ein Umschlag voller Scheine. Die Opposition fordert Konsequenzen, die ' + og.name + ' fordern ihr Geld zurück.', type: 'korruption', color: '#ffc23d', gangs: [og.id], big: huge, title: huge ? 'Skandal!' : 'Korruption', head: 'Skandal! ' + role + ' auf der Gehaltsliste der ' + gname(og.id), chaos: 6, cid: og.leader.cid, prio: 2, causes });
  if (og.alive) { og.raidBonus = (og.raidBonus || 0) + 0.05; const b = lead(S, og); if (b && b.st === 'frei') openCase(S, b, 'bestechung', null, { ev: 30, why: 'Skandal um ' + role + ' ' + old }); }
}
function officialsDaily(S) {
  const al = alive(S); const st = S.stats;
  // Wahlen alle ~60 Tage
  if (S.day > 0 && S.day % 60 === 0) ['buergermeisterin', 'stadtrat'].forEach(k => { const o = offBy(S, k); if (!o) return; const og = o.owner >= 0 ? S.gangs[o.owner] : null;
    const keep = rnd(S) < (og && og.alive && og.money > o.price ? 0.6 : 0.4); if (keep) { o.integ = clamp(o.integ + ri(S, -5, 5), 5, 99); offHist(S, o, 'Wiedergewählt.'); log(S, { text: (k === 'stadtrat' ? 'Stadtratswahl' : 'Bürgermeisterwahl') + ': ' + o.role + ' ' + o.name + ' bleibt im Amt.' + (og && og.alive ? ' Die ' + gname(og.id) + ' haben den Wahlkampf großzügig „unterstützt“.' : ''), type: 'beamte', color: '#facc15', gangs: og ? [og.id] : [], prio: 2 }); if (og) og.money -= Math.round(o.price * 0.4); return; }
    const role = o.role; const old = replaceOfficial(S, o, 'Wahl verloren'); if (og) og.respect = clamp(og.respect - 3, 0, 100);
    log(S, { text: (k === 'stadtrat' ? 'Stadtratswahl' : 'Bürgermeisterwahl') + ': ' + old + ' verliert. Neu im Amt: ' + o.name + ' – ' + (o.integ >= 70 ? 'gilt als unbestechlich und verspricht, „die Gangs auszutrocknen“.' : o.integ < 35 ? 'gilt als offen für „Gespräche“.' : 'ein unbeschriebenes Blatt.') + (og && og.alive ? ' Die ' + gname(og.id) + ' verlieren ihren Kontakt.' : ''), type: 'beamte', color: '#facc15', gangs: og ? [og.id] : [], prio: 2 }); });
  S.officials.forEach(o => {
    let og = o.owner >= 0 ? S.gangs[o.owner] : null;
    // Ruhestand / Tod
    if (rnd(S) < 0.0012) { const role = o.role; const why = pick(S, ['Ruhestand', 'Versetzung', 'Burn-out']); const old = replaceOfficial(S, o, why); log(S, { text: role + ' ' + old + ' geht (' + why + '). Nachfolge: ' + o.name + (o.integ >= 70 ? ' – gilt als unbestechlich.' : '.') + (og && og.alive ? ' Die ' + gname(og.id) + ' müssen von vorn anfangen.' : ''), type: 'beamte', color: '#94a3b8', gangs: og ? [og.id] : [], prio: 1 }); return; }
    if (rnd(S) < 0.0004) { const role = o.role; const how = pick(S, ['Herzinfarkt beim Joggen', 'Autounfall auf der Küstenstraße', 'Treppensturz im Rathaus']); const old = replaceOfficial(S, o, 'Tod'); log(S, { text: role + ' ' + old + ' ist tot – ' + how + '. Nachfolge: ' + o.name + '.' + (og && og.alive ? ' Bei den ' + gname(og.id) + ' herrscht Katerstimmung.' : ''), type: 'beamte', color: '#94a3b8', gangs: og ? [og.id] : [], prio: 2 }); return; }
    if (og && (!og.alive || og.money < 0)) { offHist(S, o, 'Lässt die ' + og.name + ' fallen.'); log(S, { text: o.role + ' ' + o.name + ' lässt die ' + gname(og.id) + ' fallen – kein Geld, keine Freunde.', type: 'korruption', color: '#94a3b8', gangs: [og.id], prio: 1 }); o.owner = -1; return; }
    if (og) { og.money -= o.fee; st.offPaid = (st.offPaid || 0) + o.fee;
      if (o.k === 'hafenmeister') og.money += 450; if (o.k === 'zollchef' && S.day % 2 === 0) og.weapons += 2; if (o.k === 'gewerkschaft' && S.day % 3 === 0) og.members += 1;
      if ((o.k === 'buergermeisterin' || o.k === 'stadtrat') && og.heat > 0) og.heat = Math.max(0, og.heat - 1);
      const jo = offBy(S, 'journalistin'); const press = jo && jo.owner < 0 && jo.integ >= 65 ? 0.003 : 0; const prot = officialOf(S, og.id, 'journalistin') ? 0.4 : 1;
      if (rnd(S) < (0.002 + og.heat / 30000 + press + (o.integ > 60 ? 0.002 : 0)) * prot) { offScandal(S, o, og, press ? jo.role + ' ' + jo.name + ' hat recherchiert.' : 'Ein anonymer Hinweis.'); return; }
      if (o.integ > 55 && rnd(S) < 0.004) { offHist(S, o, 'Steigt aus dem Deal mit den ' + og.name + ' aus.'); log(S, { text: o.role + ' ' + o.name + ' kann nicht mehr schlafen und kündigt den Deal mit den ' + gname(og.id) + '. Das Geld kommt zurück – in einem Umschlag ohne Absender.', type: 'korruption', color: '#94a3b8', gangs: [og.id], prio: 1 }); o.owner = -1; o.integ = clamp(o.integ + 10, 0, 99); return; }
      return; }
    // Anwerbung läuft
    if (o.court) { const C = o.court; const g = S.gangs[C.g]; if (!g || !g.alive) { o.court = null; return; } if (rnd(S) > 0.3) return;
      const cost = offCost(o, C.st); if (g.money < cost) { if (S.day - C.d > 12) o.court = null; return; }
      g.money -= cost; led(S, g, 'Beamte kaufen', -cost, true); st.bribeTry = (st.bribeTry || 0) + 1; o.tries = (o.tries || 0) + 1;
      const pOk = clamp((100 - o.integ) / 100 * (C.dr ? 0.85 : 0.8) + (C.dr ? 0.1 : 0.04) - C.st * 0.03, 0.02, 0.85);
      if (rnd(S) < pOk) { offHist(S, o, (C.dr ? 'Unter Druck: ' : '') + OFF_STAGE[C.st] + ' mit den ' + g.name + '.'); if (C.st < 3) { C.st++; C.d = S.day; return; }
        o.owner = g.id; o.since = S.day; o.bought = (o.bought || 0) + 1; o.court = null; o.integ = clamp(o.integ - 6, 0, 99); st.bribeOk = (st.bribeOk || 0) + 1;
        log(S, { text: vary(S, 'offok', ['Gerüchte im Rathaus: ' + o.role + ' ' + o.name + ' kassiert neuerdings von den ' + gname(g.id) + '.', o.role + ' ' + o.name + ' fährt seit Neuestem einen sehr teuren Wagen. Die ' + gname(g.id) + ' lächeln.', (C.dr ? 'Erpresst: ' : 'Gekauft: ') + o.role + ' ' + o.name + ' steht jetzt auf der Gehaltsliste der ' + gname(g.id) + '.']), type: 'korruption', color: '#ffc23d', gangs: [g.id], prio: 1, secret: rnd(S) < 0.5 }); return; }
      // abgelehnt
      st.bribeFail = (st.bribeFail || 0) + 1;
      if (o.integ < 68 && !(C.dr && o.integ >= 50) && rnd(S) < 0.6) { offHist(S, o, 'Zögert bei den ' + g.name + ' (' + OFF_STAGE[C.st] + ').'); return; }
      o.court = null;
      if (o.integ >= 68 || C.dr && o.integ >= 50) { st.bribeRep = (st.bribeRep || 0) + 1; o.integ = clamp(o.integ + 5, 0, 99); o.hunt = g.id; g.heat = clamp(g.heat + 18, 0, 100); g.respect = clamp(g.respect - 2, 0, 100);
        offHist(S, o, 'Zeigt die ' + g.name + ' wegen Bestechung an.'); const b = lead(S, g); const k = b && b.st === 'frei' ? openCase(S, b, 'bestechung', null, { ev: 20 + (C.st * 6), why: o.role + ' ' + o.name + ' sagt aus' }) : null;
        log(S, { text: vary(S, 'offrep', [o.role + ' ' + o.name + ' lässt sich nicht kaufen – und zeigt die ' + gname(g.id) + ' an. Der Umschlag liegt jetzt in der Asservatenkammer.', 'Bestechung gescheitert: ' + o.role + ' ' + o.name + ' nimmt das Treffen mit den ' + gname(g.id) + ' heimlich auf und geht damit zur Polizei.', 'Falsche Adresse: Die ' + gname(g.id) + ' wollten ' + o.role + ' ' + o.name + ' kaufen. Jetzt ' + (C.dr ? 'ermittelt die Staatsanwaltschaft wegen Nötigung.' : 'ermittelt die Staatsanwaltschaft.')]), type: 'korruption', color: '#3cff8f', gangs: [g.id], prio: 2, cid: b ? b.id : null, caseId: k ? k.id : undefined });
        if (C.dr && T(g).grausam > 75 && rnd(S) < 0.25) { const role = o.role, old = replaceOfficial(S, o, 'ermordet'); st.offKilled = (st.offKilled || 0) + 1; g.heat = 100; g.raidBonus = (g.raidBonus || 0) + 0.15; const bb = lead(S, g); if (bb && bb.st === 'frei') openCase(S, bb, 'mord', null, { ev: 35, why: 'Mord an ' + role + ' ' + old });
          log(S, { text: role + ' ' + old + ' wird vor der eigenen Haustür erschossen – wenige Tage nach der Anzeige gegen die ' + gname(g.id) + '. Die Stadt steht unter Schock.', story: 'Kerzen vor dem Rathaus, Sondersitzung im Stadtrat, Hundertschaften in den Straßen. Wer einen Beamten tötet, hat die ganze Stadt gegen sich.', type: 'korruption', color: '#ff2e55', gangs: [g.id], big: true, hd: 1, title: 'Mord im Amt', head: 'Mord im Amt: ' + role + ' ' + old + ' erschossen', prio: 2, cid: g.leader.cid }); }
      } else if (rnd(S) < 0.5) log(S, { text: o.role + ' ' + o.name + ' weist die ' + gname(g.id) + ' ab – „noch nicht“. Das Geld ist trotzdem weg.', type: 'korruption', color: '#94a3b8', gangs: [g.id], prio: 0, secret: true });
      return; }
    // Ehrliche Beamte jagen Gangs
    if (o.integ >= 65 && rnd(S) < 0.07) { const tg = (o.hunt != null && S.gangs[o.hunt] && S.gangs[o.hunt].alive) ? S.gangs[o.hunt] : al.slice().sort((x, y) => (y.heat + strength(y) / 2) - (x.heat + strength(x) / 2))[0]; if (!tg) return; st.offHunt = (st.offHunt || 0) + 1; offAct(S, o, tg); return; }
    // neue Anwerbung
    if (rnd(S) > 0.035) return;
    const cand = al.filter(g => g.money > offCost(o, 1) * 6 && T(g).gier > 35 && S.officials.filter(x => x.owner === g.id).length < 3 && !S.officials.some(x => x.court && x.court.g === g.id)).sort((x, y) => y.money - x.money)[0]; if (!cand) return;
    o.court = { g: cand.id, st: 1, d: S.day, dr: T(cand).grausam > 62 && rnd(S) < 0.5 ? 1 : 0 };
  });
  // Überbieten
  if (rnd(S) < 0.02) { const o = pick(S, S.officials.filter(x => x.owner >= 0)); if (o) { const cand = al.filter(g => g.id !== o.owner && g.money > o.price * 4).sort((x, y) => y.money - x.money)[0];
    if (cand && rnd(S) < (100 - o.integ) / 120) { const old = o.owner; cm(S, cand, -Math.round(o.price * 1.6), 'Bestechung eines Beamten'); o.owner = cand.id; o.since = S.day; o.bought++; S.rel[old][cand.id].op = clamp(S.rel[old][cand.id].op - 15, -100, 100); addTen(S, old, cand.id, 10); offHist(S, o, 'Wechselt von den ' + S.gangs[old].name + ' zu den ' + cand.name + '.');
      log(S, { text: 'Überboten: Die ' + gname(cand.id) + ' kaufen ' + o.role + ' ' + o.name + ' von den ' + gname(old) + ' weg.', type: 'korruption', color: '#ffc23d', gangs: [cand.id, old], prio: 1 }); } } }
}
function offAct(S, o, g) {
  const say = (t, p) => { offHist(S, o, t.replace(/\{g\d+\}/g, g.name)); if (memOk(S, 'oa' + o.k, 5)) { memSet(S, 'oa' + o.k); log(S, { text: t, type: 'beamte', color: '#3cff8f', gangs: [g.id], prio: p == null ? 1 : p }); } };
  switch (o.k) {
    case 'buergermeisterin': S.city.budget = Math.max(S.city.budget || 1, 1.25); S.city.budgetUntil = Math.max(S.city.budgetUntil || 0, S.day + 8); say('Bürgermeisterin ' + o.name + ' stockt das Polizeibudget auf: „Die ' + gname(g.id) + ' regieren nicht diese Stadt.“', 2); break;
    case 'polizeipraesident': g.raidBonus = (g.raidBonus || 0) + 0.04; g.heat = clamp(g.heat + 6, 0, 100); say('Polizeipräsident ' + o.name + ' gründet eine Sonderkommission gegen die ' + gname(g.id) + '.'); break;
    case 'kommissar': (S.cases || []).filter(k => k.gang === g.id && k.st === 'ermittlung').forEach(k => { k.ev += 6; caseLog(S, k, 'Kommissar ' + o.name + ' sichert neue Spuren.'); }); say('Kommissar ' + o.name + ' arbeitet nachts an den Akten der ' + gname(g.id) + '.', 0); break;
    case 'staatsanwalt': { const ks = (S.cases || []).filter(k => k.gang === g.id && k.st === 'ermittlung'); ks.forEach(k => { k.ev += 9; caseLog(S, k, 'Staatsanwalt ' + o.name + ' legt nach.'); }); if (!ks.length) { const b = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role !== 'mitglied')[0]; if (b) openCase(S, b, crimeFor(S, b), null, { ev: 25, why: 'Vorermittlung durch ' + o.name }); }
      say('Staatsanwalt ' + o.name + ' nimmt die ' + gname(g.id) + ' ins Visier: neue Durchsuchungsbeschlüsse.'); break; }
    case 'richterin': say('Richterin ' + o.name + ' kündigt an, bei Gang-Verfahren „keine Milde“ walten zu lassen.', 0); break;
    case 'zollchef': { const w = Math.round(g.weapons * 0.2); if (w < 2) return; const z = armSeize(g, w); say('Zollchef ' + o.name + ' stoppt einen Lkw der ' + gname(g.id) + ': ' + w + ' Waffen beschlagnahmt (' + armList(z) + ').'); break; }
    case 'hafenmeister': { if (!owned(S, g.id).some(c => c.q === 'Hafenviertel')) return; const m = Math.min(Math.max(0, g.money), ri(S, 5, 14) * 1000); g.money -= m; say('Hafenmeister ' + o.name + ' lässt Container der ' + gname(g.id) + ' öffnen. Verlust: ' + m.toLocaleString('de-DE') + ' $.'); break; }
    case 'bauamt': { const b = (g.biz || []).filter(b => b.k !== 'villahq' && b.k !== 'safehouse'); if (!b.length || rnd(S) < 0.6) return; const x = pick(S, b); g.biz.splice(g.biz.indexOf(x), 1); say('Bauamtsleiter ' + o.name + ' versiegelt ' + BIZ[x.k].name + ' der ' + gname(g.id) + ' – „Brandschutzmängel“.', 2); break; }
    case 'gewerkschaft': if (!owned(S, g.id).some(c => c.q === 'Hafenviertel')) return; S.city.mods = (S.city.mods || []).concat({ t: 'hafen', m: 0.5, until: S.day + 2 }); say('Gewerkschaftschef ' + o.name + ' ruft einen Warnstreik aus – gegen „Gangster in den Docks“. Die ' + gname(g.id) + ' verdienen zwei Tage nichts im Hafen.'); break;
    case 'journalistin': { const v = S.officials.filter(x => x.owner >= 0 && x !== o); if (v.length && rnd(S) < 0.35) { const t = pick(S, v); const tg = S.gangs[t.owner]; offScandal(S, t, tg, 'Enthüllt von ' + o.role + ' ' + o.name + '.'); offHist(S, o, 'Enthüllt den Skandal um ' + t.role + '.'); return; } g.heat = clamp(g.heat + 5, 0, 100); say('Journalistin ' + o.name + ' veröffentlicht ein Dossier über die ' + gname(g.id) + '. Hitze steigt.'); break; }
    case 'gefaengnis': say('Gefängnisdirektor ' + o.name + ' lässt alle Zellen der ' + gname(g.id) + ' durchsuchen. Handys, Messer, ein halber Tunnel.', 0); break;
    case 'steuerfahnderin': { if (g.money < 60000) return; const m = Math.round(g.money * 0.12); g.money -= m; const b = lead(S, g); if (b && b.st === 'frei' && !officialOf(S, g.id, 'steuerfahnderin') && rnd(S) < 0.4) openCase(S, b, 'steuer', null, { ev: 28, why: 'Steuerfahndung' }); say('Steuerfahnderin ' + o.name + ' friert Konten der ' + gname(g.id) + ' ein: ' + m.toLocaleString('de-DE') + ' $.', 2); break; }
    case 'stadtrat': g.respect = clamp(g.respect - 2, 0, 100); say('Stadtrat ' + o.name + ' blockiert Lizenzen für Läden der ' + gname(g.id) + '.', 0); break;
  }
}
const CELEBS = ['Rapperin Kira Vey', 'DJ Malachit', 'Fußballstar Deniz Arslan', 'TV-Köchin Mona Lux', 'Boxer „Eisen-Erik“ Hahn', 'Influencerin Lulu Glanz', 'Schlagersänger Ronny Sonne', 'Schauspieler Anton Krell', 'Popstar Nova', 'Talkmaster Gregor Blum'];
const CITIZENS = ['Kioskbesitzer Ali', 'Oma Hertha', 'Taxifahrer Bogdan', 'Pfarrer Benedikt', 'Wirtin Rosi', 'Student Jonas', 'Nachtschwester Petra', 'Imbiss-Kalle', 'Blumenhändlerin Svetlana', 'Busfahrer Uwe', 'Friseurin Jacky', 'Rentner Horst', 'Lehrerin Frau Okoye', 'Pizzabäcker Enzo', 'Hausmeister Grabowski'];
const COPS = ['Streifenpolizist Kowalski', 'Polizistin Yıldız', 'Wachtmeister Hübner', 'Kommissarin Lorenz', 'Polizeianwärter Tim'];
function initCity(S) {
  S.cells.forEach(c => c.q = quarterOf(c.x, c.y));
  QUARTER_LIST.forEach(q => S.mood[q] = 50 + ri(S, 0, 15));
  S.officials = OFFICIAL_DEFS.map(d => newOfficial(S, d));
  S.talkCd = {}; S.player.missions = []; S.player.mDone = 0; S.storyRecent = [];
  for (let i = 0; i < 3; i++) newMission(S);
}
const QIN = { 'Tannengrund': 'im Tannengrund', 'Glutwüste': 'in der Glutwüste', 'Altstadt': 'in der Altstadt', 'Chinatown': 'in Chinatown', 'Neon-Meile': 'auf der Neon-Meile', 'Strandpromenade': 'an der Strandpromenade', 'Klein-Moskau': 'in Klein-Moskau', 'Klein-Tokio': 'in Klein-Tokio', 'Klein-Havanna': 'in Klein-Havanna' };
function inQ(q) { return QIN[q] || 'im ' + q; }
function moodOf(S, q) { return S.mood && S.mood[q] != null ? S.mood[q] : 50; }
function cityDaily(S) {
  const al = alive(S);
  // Stimmung der Viertel
  QUARTER_LIST.forEach(q => { let m = moodOf(S, q); const hot = S.cells.filter(c => c.q === q && c.hot === S.day).length; m += (55 - m) * 0.04 - hot * 2.2; S.mood[q] = clamp(m, 0, 100);
    if (m < 25 && rnd(S) < 0.06) { const gs = al.filter(g => hqQ(S, g) === q); gs.forEach(g => g.heat = clamp(g.heat + 8, 0, 100)); const v = gs.length ? chars(S).filter(c => gs.some(g => g.id === c.gang) && c.st === 'frei' && c.role === 'mitglied')[0] : null;
      if (v && rnd(S) < 0.5) { injure(S, v, ri(S, 3, 8), 'Bei einem Überfall verletzt'); const g = S.gangs[v.gang]; g.members = Math.max(1, g.members - 1); }
      log(S, { text: 'Bürgerwehr im Viertel ' + q + ': Anwohner patrouillieren mit Taschenlampen und Baseballschlägern.' + (v ? ' „' + v.nick + '“ (' + gname(v.gang) + ') wird verprügelt.' : '') + ' Die Polizei schaut genauer hin.', type: 'buerger', color: '#facc15', gangs: gs.map(g => g.id), cid: v ? v.id : null, prio: 1 }); S.mood[q] += 6; }
  });
  al.forEach(g => { if (g.money > 120000 && T(g).charisma > 60 && rnd(S) < 0.015) { const q = hqQ(S, g); const sum = ri(S, 5, 15) * 1000; g.money -= sum; S.mood[q] = clamp(moodOf(S, q) + 8, 0, 100); g.respect = clamp(g.respect + 2, 0, 100);
    log(S, { text: 'Robin Hood ' + inQ(q) + ': Die ' + gname(g.id) + ' spenden ' + sum.toLocaleString('de-DE') + ' $ für ' + pick(S, ['das Jugendzentrum', 'die Suppenküche', 'neue Spielplätze', 'die Kirchengemeinde', 'die Tafel']) + '. Die Nachbarn lieben sie dafür.', type: 'buerger', color: g.color, gangs: [g.id], cid: g.leader.cid, prio: 1 }); } });
  officialsDaily(S);
  turfDaily(S); missionsDaily(S); storiesDaily(S);
}
function turfDaily(S) {
  if (S.day < S.turf.next) return;
  S.turf.next = S.day + ri(S, 12, 18);
  const kind = U2.AUTO_RENNEN && S.turf.hist.length % 2 === 0 ? 'rennen' : 'turnier'; /* Update 2 (Punkt 12): keine automatischen Straßenrennen */
  const q = pick(S, kind === 'rennen' ? ['Neon-Meile', 'Hafenviertel', 'Industriegürtel', 'Strandpromenade', 'Finanzviertel'] : ['Industriegürtel', 'Chinatown', 'Bahnhofsviertel', 'Hafenviertel', 'Nordblock']);
  const gs = shuffle(S, alive(S).slice()).slice(0, 6); const parts = [];
  gs.forEach(g => { const c = chars(S).filter(x => x.gang === g.id && x.st === 'frei' && x.role !== 'boss').sort((x, y) => (y.rep + (y.rl === (kind === 'rennen' ? 'fahrer' : 'vollstrecker') ? 40 : 0)) - (x.rep + (x.rl === (kind === 'rennen' ? 'fahrer' : 'vollstrecker') ? 40 : 0)))[0]; if (c) parts.push(c); });
  if (parts.length < 3) return;
  const sc = parts.map(c => ({ c, v: c.rep / 8 + (kind === 'rennen' ? c.tr.ehrgeiz : c.tr.grausam) / 2 + rnd(S) * 70 + (kind === 'rennen' && c.items.some(k => CATALOG[k].cat === 'auto' && CATALOG[k].price >= 70000) ? 15 : 0) })).sort((a, b) => b.v - a.v);
  const win = sc[0].c, sec = sc[1].c; const prize = ri(S, 20, 45) * 1000; win.money += prize; repAdd(S, win, 30, 'Champion'); achC(S, win, 'champion'); const wg = S.gangs[win.gang]; wg.respect = clamp(wg.respect + 4, 0, 100);
  withG(S, 'rennen', kind === 'rennen' ? 'Niederlage beim Straßenrennen ' + inQ(q) : 'Schmach beim Turnier ' + inQ(q), () => addTen(S, win.gang, sec.gang, 7)); S.mood[q] = clamp(moodOf(S, q) + 3, 0, 100);
  let extra = ''; const crash = sc[sc.length - 1].c; if (rnd(S) < 0.35) { injure(S, crash, ri(S, 4, 10), 'Unfall beim Straßenrennen'); const cg = S.gangs[crash.gang]; if (cg) cg.members = Math.max(1, cg.members - 1); extra = kind === 'rennen' ? ' „' + crash.nick + '“ (' + gname(crash.gang) + ') baut einen Unfall und landet im Krankenhaus.' : ' „' + crash.nick + '“ (' + gname(crash.gang) + ') wird bewusstlos aus dem Ring getragen.'; }
  bio(S, win, (kind === 'rennen' ? 'Gewinnt das Straßenrennen ' : 'Gewinnt das Untergrund-Turnier ') + inQ(q) + ' (' + prize.toLocaleString('de-DE') + ' $).');
  S.turf.hist.push({ d: S.day, kind, q, win: win.id, gang: win.gang, sec: sec.id, prize, n: parts.length }); if (S.turf.hist.length > 30) S.turf.hist.shift();
  const pl = placeIn(S, q);
  log(S, kind === 'rennen'
    ? { text: 'Straßenrennen ' + pl + ': ' + parts.length + ' Fahrer, ' + parts.length + ' Gangs. „' + win.nick + '“ (' + gname(win.gang) + ') siegt vor „' + sec.nick + '“ (' + gname(sec.gang) + ') und kassiert ' + prize.toLocaleString('de-DE') + ' $.' + extra, story: 'Gesperrte Kreuzungen, aufheulende Motoren, Hunderte Schaulustige auf den Dächern. Als die Polizei eintraf, war nur noch Gummi auf dem Asphalt.', type: 'turf', color: '#22d3ee', gangs: [win.gang, sec.gang], big: true, title: 'Straßenrennen', head: 'Rennen der Nacht: „' + win.nick + '“ siegt ' + inQ(q), cid: win.id, prio: 2 }
    : { text: 'Untergrund-Turnier ' + pl + ': ' + parts.length + ' Kämpfer, ein Käfig. „' + win.nick + '“ (' + gname(win.gang) + ') schlägt im Finale „' + sec.nick + '“ (' + gname(sec.gang) + ') – ' + prize.toLocaleString('de-DE') + ' $ Preisgeld.' + extra, story: 'Kein Ringrichter, keine Regeln, nur Wetten. Die Gangs schicken ihre Besten – und wer verliert, verliert vor der ganzen Straße das Gesicht.', type: 'turf', color: '#ff8a3d', gangs: [win.gang, sec.gang], big: true, title: 'Untergrund-Turnier', head: 'Käfig-Champion: „' + win.nick + '“ (' + gname(win.gang) + ')', cid: win.id, prio: 2 });
  S.turf.last = S.turf.hist[S.turf.hist.length - 1];
}
/* Aufträge von „Der Auftraggeber“ */
function newMission(S) {
  const al = alive(S); if (al.length < 3) return;
  const bm = borderMap(S).m; const pairs = []; for (const k in bm) { const [a, b] = k.split('-').map(Number); if (S.gangs[a].alive && S.gangs[b].alive && !warBetween(S, a, b)) pairs.push([a, b]); }
  const kinds = ['krieg', 'sturz', 'pleite', 'aufstieg', 'champion']; if (activeWars(S).length) kinds.push('frieden', 'frieden'); else kinds.push('einigung');
  const used = S.player.missions.map(m => m.k); let k = pick(S, kinds.filter(x => !used.includes(x)).length ? kinds.filter(x => !used.includes(x)) : kinds);
  const m = { id: S.evId + '-' + ri(S, 0, 9999), k, since: S.day, done: false };
  if (k === 'krieg' || k === 'einigung') { if (!pairs.length) k = m.k = 'sturz'; else { const [a, b] = pick(S, pairs); m.a = a; m.b = b; m.until = S.day + 30; m.reward = k === 'krieg' ? 70 : 55; m.text = k === 'krieg' ? 'Bring ' + gname(a) + ' und ' + gname(b) + ' gegeneinander in einen Krieg.' : 'Sorge für eine Einigung am Verhandlungstisch zwischen ' + gname(a) + ' und ' + gname(b) + '.'; } }
  if (k === 'frieden') { const w = pick(S, activeWars(S)); m.w = w.id; m.until = S.day + 30; m.reward = 60; m.text = 'Beende den ' + w.name + ' – Frieden, Waffenstillstand oder Kapitulation.'; }
  if (k === 'sturz') { const g = al.slice().sort((x, y) => strength(y) - strength(x))[ri(S, 0, Math.min(2, al.length - 1))]; m.a = g.id; m.cid = g.leader.cid; m.until = S.day + 35; m.reward = 80; m.text = 'Der Anführer der ' + gname(g.id) + ', ' + g.leader.name + ', soll fallen.'; }
  if (k === 'pleite') { const g = al.slice().sort((x, y) => y.money - x.money)[0]; m.a = g.id; m.until = S.day + 30; m.reward = 50; m.text = 'Treib die ' + gname(g.id) + ' in die Pleite (Kasse unter 0 $).'; }
  if (k === 'aufstieg') { const g = al.slice().sort((x, y) => owned(S, x.id).length - owned(S, y.id).length)[0]; m.a = g.id; m.n = owned(S, g.id).length + 6; m.until = S.day + 40; m.reward = 60; m.text = 'Mach die ' + gname(g.id) + ' groß: ' + m.n + ' Blocks.'; }
  if (k === 'champion') { const g = pick(S, al); m.a = g.id; m.until = S.day + 40; m.reward = 40; m.text = 'Jemand von den ' + gname(g.id) + ' soll ein Untergrund-Turnier gewinnen.'; }
  if (!m.text) return; S.player.missions.push(m);
}
function missionHelped(S, m) { const p = S.player || {}; const hit = id => id != null && p.toolOn && p.toolOn[id] >= (m.since || 0);
  if (m.k === 'krieg' || m.k === 'einigung') return hit(m.a) || hit(m.b);
  if (m.k === 'frieden') { const w = warById(S, m.w); return !!(w && (hit(w.a) || hit(w.b) || (w.A || []).some(hit) || (w.B || []).some(hit))); }
  return hit(m.a); }
function missionsDaily(S) {
  const p = S.player; if (!p.missions) return;
  p.missions.forEach(m => { if (m.done) return; let ok = false; const g = m.a != null ? S.gangs[m.a] : null;
    if (m.k === 'krieg') ok = !!(S.wars || []).find(w => w.start >= m.since && ((w.A.includes(m.a) && w.B.includes(m.b)) || (w.A.includes(m.b) && w.B.includes(m.a))));
    if (m.k === 'einigung') ok = S.talks.some(t => t.res === 'einigung' && t.end >= m.since && tk(t.a, t.b) === tk(m.a, m.b));
    if (m.k === 'frieden') { const w = warById(S, m.w); ok = !!(w && w.result && w.result !== 'Auslöschung' && w.result !== 'Patt'); if (w && w.result && !ok) m.until = S.day; }
    if (m.k === 'sturz') ok = !g || !g.alive || g.leader.cid !== m.cid;
    if (m.k === 'pleite') ok = !!g && (g.money < 0 || !g.alive);
    if (m.k === 'aufstieg') ok = !!g && g.alive && owned(S, g.id).length >= m.n;
    if (m.k === 'champion') ok = S.turf.hist.some(h => h.d >= m.since && h.gang === m.a);
    if (ok) { m.done = S.day; const helped = missionHelped(S, m); if (!helped) { log(S, { text: 'Auftrag ohne dich erledigt: „' + plainG(S, m.text) + '“. Die Stadt hat das allein geschafft – die Paten-Kasse bleibt leer.', type: 'auftrag', color: '#8c88a6', prio: 1 }); return; } p.mDone = (p.mDone || 0) + 1; p.cd = {}; if (p.exposure > 0) p.exposure--; const pay = PX ? PX.missionPay(S, m) : 0; log(S, { text: 'Der Auftraggeber ist zufrieden: „' + plainG(S, m.text) + '“ erledigt. ' + (pay ? money$(pay) + ' für die Paten-Kasse, alle' : 'Alle') + ' Abklingzeiten zurückgesetzt, Misstrauen sinkt.', type: 'auftrag', color: '#ff3ea5', prio: 2 }); if (p.mDone >= 3) achP(S, 'p_auftrag'); }
    else if (m.until <= S.day) { m.done = -S.day; log(S, { text: 'Auftrag verfallen: „' + plainG(S, m.text) + '“', type: 'auftrag', color: '#8c88a6', prio: 1 }); } });
  const before = p.missions.length; p.missions = p.missions.filter(m => !m.done || (m.done > 0 ? m.done : -m.done) > S.day - 3);
  while (p.missions.filter(m => !m.done).length < 3) { const n = p.missions.length; newMission(S); if (p.missions.length === n) break; }
}
function plainG(S, t) { return String(t).replace(/\{g(\d+)\}/g, (m, i) => S.gangs[+i] ? S.gangs[+i].name : '?'); }
/* Geschichten für den Live-Ticker */
function er(c) { return c.sex === 'w' ? 'sie' : 'er'; }
function sein(c) { return c.sex === 'w' ? 'ihre' : 'seine'; }
const STORIES = [
  // Alltag
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') hilft ' + X.bg + ' ' + X.p + ', die Einkäufe nach Hause zu tragen. Auf der Straße wird getuschelt.', X => { X.c.rep += 1; }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') verliert ' + X.p + ' beim Pokern ' + X.n(1, 4) + '.300 $ – und schwört, dass gezinkt wurde.', X => { cm(X.S, X.c, -2000, 'Poker'); }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') lässt sich ' + X.p + ' das Wappen der ' + X.G + ' auf den Unterarm stechen.', X => { X.c.tr.loyal = Math.min(99, X.c.tr.loyal + 3); }],
  ['alltag', X => X.bg + ' beschwert sich ' + X.p + ' über dröhnende Bässe aus einem Wagen der ' + X.G + '.', X => { X.mood(-1); }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') feiert ' + X.p + ' Geburtstag – ' + X.n(20, 80) + ' Gäste, drei Torten, eine Schlägerei.', X => { X.c.rep += 1; }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') wird beim Schwarzfahren erwischt und zahlt grinsend mit einem Fünfhunderter.', null],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') gibt ' + X.p + ' eine Runde für die ganze Bar aus.', X => { cm(X.S, X.c, -800, 'Runde in der Bar'); X.c.rep += 1; }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') holt ' + sein(X.c) + ' kleine Schwester von der Schule ab – im Wagen mit getönten Scheiben.', null],
  ['alltag', X => 'Wasserrohrbruch ' + inQ(X.q) + '. ' + X.bg + ' verteilt Sandsäcke, die ' + X.G + ' verteilen Wasserflaschen mit ihrem Logo.', X => { X.g.respect = clamp(X.g.respect + 1, 0, 100); }],
  ['alltag', X => '„' + X.c.nick + '“ (' + X.G + ') wird ' + X.p + ' beim Karaoke gefilmt. Das Video hat 40.000 Aufrufe.', X => { X.c.rep += 2; }],
  // Liebe & Familie
  ['hochzeit', X => 'Hochzeit ' + X.p + ': „' + X.c.nick + '“ und „' + X.c3.nick + '“ (' + X.G + ') geben sich das Jawort. ' + X.boss + ' hält eine Rede, die keiner vergisst.', X => { X.c.tr.loyal = Math.min(99, X.c.tr.loyal + 5); X.c3.tr.loyal = Math.min(99, X.c3.tr.loyal + 5); bio(X.S, X.c, 'Heiratet „' + X.c3.nick + '“.'); bio(X.S, X.c3, 'Heiratet „' + X.c.nick + '“.'); X.g.respect = clamp(X.g.respect + 1, 0, 100); }, 'c3'],
  ['hochzeit', X => 'Liebe über Grenzen: „' + X.c.nick + '“ (' + X.G + ') heiratet „' + X.c2.nick + '“ (' + X.G2 + ') ' + X.p + '. Beide Gangs schicken Blumen – und Aufpasser.', X => { addTen(X.S, X.g.id, X.g2.id, -14); setRel2(X.S, X.g.id, X.g2.id, clamp((X.S.rel[X.g.id][X.g2.id].op + 6), -100, 100)); bio(X.S, X.c, 'Heiratet „' + X.c2.nick + '“ von den ' + gname(X.g2.id) + '.'); bio(X.S, X.c2, 'Heiratet „' + X.c.nick + '“ von den ' + gname(X.g.id) + '.'); }, 'c2'],
  ['geburt', X => '„' + X.c.nick + '“ (' + X.G + ') wird ' + (X.c.sex === 'w' ? 'Mutter' : 'Vater') + ': ' + X.pick(['ein Sohn namens ', 'eine Tochter namens ']) + X.pick(['Milan', 'Lia', 'Noah', 'Aylin', 'Mateo', 'Zoe', 'Elias', 'Nala']) + '. Die Gang spendiert einen Kinderwagen in Neon-Pink.', X => { X.c.tr.loyal = Math.min(99, X.c.tr.loyal + 6); X.c.tr.grausam = Math.max(5, X.c.tr.grausam - 4); bio(X.S, X.c, 'Wird ' + (X.c.sex === 'w' ? 'Mutter.' : 'Vater.')); }],
  ['romanze', X => 'Gerüchte ' + X.p + ': „' + X.c.nick + '“ (' + X.G + ') wurde Händchen haltend mit „' + X.c2.nick + '“ (' + X.G2 + ') gesehen.', null, 'c2'],
  ['romanze', X => '„' + X.c.nick + '“ (' + X.G + ') macht Schluss – per Sprachnachricht, laut genug für das ganze Viertel.', null],
  ['romanze', X => 'Eifersuchtsdrama ' + X.p + ': „' + X.c.nick + '“ (' + X.G + ') zerkratzt den Wagen von „' + X.c2.nick + '“ (' + X.G2 + ').', X => { addTen(X.S, X.g.id, X.g2.id, 4); }, 'c2'],
  ['romanze', X => '„' + X.c.nick + '“ (' + X.G + ') lässt ' + X.p + ' ' + X.n(50, 200) + ' rote Rosen liefern. Niemand weiß, für wen.', X => { cm(X.S, X.c, -600, 'Rosen'); }],
  // Partys & Promis
  ['party', X => 'Die ' + X.G + ' schmeißen ' + X.p + ' eine Party. ' + X.celeb + ' wurde gesichtet, die Polizei dreimal gerufen.', X => { X.g.respect = clamp(X.g.respect + 2, 0, 100); X.g.heat = clamp(X.g.heat + 3, 0, 100); }],
  ['party', X => 'Rooftop-Party der ' + X.G + ' ' + inQ(X.q) + ': Feuerwerk über der Stadt, Champagner für alle.', X => { X.g.money -= 3000; X.g.respect = clamp(X.g.respect + 2, 0, 100); X.mood(1); }],
  ['party', X => '„' + X.c.nick + '“ (' + X.G + ') mietet ' + X.p + ' den ganzen Laden für eine Nacht – nur für sich und ' + X.n(6, 12) + ' Freunde.', X => { cm(X.S, X.c, -4000, 'Party'); X.c.rep += 2; }],
  ['promi', X => X.celeb + ' wird ' + X.p + ' mit „' + X.c.nick + '“ (' + X.G + ') gesehen. Die Klatschpresse dreht durch.', X => { X.c.rep += 3; }],
  ['promi', X => X.celeb + ' dreht ' + X.p + ' ein Musikvideo – die ' + X.G + ' stellen die Autos und die Statisten.', X => { X.g.money += 3000; X.g.respect = clamp(X.g.respect + 1, 0, 100); }],
  ['promi', X => X.celeb + ' trägt im Fernsehen eine Jacke mit dem Wappen der ' + X.G + '. Der Bürgermeister ist „schockiert“.', X => { X.g.respect = clamp(X.g.respect + 2, 0, 100); }],
  ['promi', X => X.celeb + ' lässt sich ' + X.p + ' von „' + X.c.nick + '“ (' + X.G + ') eskortieren. Gage: unbekannt.', X => { cm(X.S, X.c, 2500, 'Promi-Eskorte'); }],
  // Reibereien
  ['zoff', X => 'Kneipenschlägerei ' + X.p + ': „' + X.c.nick + '“ (' + X.G + ') und „' + X.c2.nick + '“ (' + X.G2 + ') gehen wegen einer verschütteten Cola aufeinander los.', X => { addTen(X.S, X.g.id, X.g2.id, 3); if (X.r() < 0.25 && X.c.st === 'frei') { injure(X.S, X.c, ri(X.S, 2, 5)); X.g.members = Math.max(1, X.g.members - 1); } }, 'c2'],
  ['zoff', X => '„' + X.c.nick + '“ (' + X.G + ') schuldet „' + X.c2.nick + '“ (' + X.G2 + ') ' + X.n(2, 9) + '.000 $. Die Frist läuft heute ab.', X => { addTen(X.S, X.g.id, X.g2.id, 3); }, 'c2'],
  ['zoff', X => 'Die ' + X.G + ' treiben ' + X.p + ' Schulden ein. Ein Schaufenster geht zu Bruch.', X => { X.g.money += 2000; X.g.heat = clamp(X.g.heat + 2, 0, 100); X.mood(-2); }],
  ['zoff', X => 'Streit um einen Parkplatz ' + X.p + ': „' + X.c.nick + '“ (' + X.G + ') gegen ' + X.bg + '. ' + X.bg.split(' ').pop() + ' gewinnt.', X => { X.c.rep = Math.max(0, X.c.rep - 2); }],
  ['schulden', X => '„' + X.c.nick + '“ (' + X.G + ') hat sich verzockt und schuldet ' + X.bg + ' ' + X.n(3, 9) + '.000 $.', X => { cm(X.S, X.c, -3000, 'Spielschulden'); }],
  ['schulden', X => '„' + X.c.nick + '“ (' + X.G + ') verpfändet ' + X.p + ' ' + sein(X.c) + ' Goldkette – „nur bis Freitag“.', X => { cm(X.S, X.c, 1500, 'Pfandhaus'); }],
  // Mutproben & Rennen
  ['mut', X => 'Mutprobe: „' + X.c.nick + '“ (' + X.G + ') klettert nachts auf den Fernsehturm und sprüht das Wappen der ' + X.G + ' in 200 Metern Höhe.', X => { if (X.r() < 0.8) { repAdd(X.S, X.c, 6, 'Mutprobe'); X.g.respect = clamp(X.g.respect + 1, 0, 100); } else injure(X.S, X.c, ri(X.S, 5, 12)); }],
  ['mut', X => '„' + X.c.nick + '“ (' + X.G + ') wettet, ohne Licht über die Brücke zu rasen – und gewinnt ' + X.n(1, 5) + '.000 $.', X => { cm(X.S, X.c, 2000, 'Wette'); repAdd(X.S, X.c, 3, 'Wette'); }],
  ['mut', X => 'Mutprobe ' + X.p + ': Ein Neuling der ' + X.G + ' klaut einem Polizisten die Mütze. Das Foto geht viral.', X => { X.g.respect = clamp(X.g.respect + 1, 0, 100); X.g.heat = clamp(X.g.heat + 2, 0, 100); }],
  ['rennen', X => 'Illegales Rennen ' + X.p + ': „' + X.c.nick + '“ (' + X.G + ') schlägt „' + X.c2.nick + '“ (' + X.G2 + ') um eine Wagenlänge. Einsatz: 5.000 $.', X => { cm(X.S, X.c, 5000, 'Straßenrennen gewonnen'); cm(X.S, X.c2, -5000, 'Straßenrennen verloren'); repAdd(X.S, X.c, 2, 'Rennen'); addTen(X.S, X.g.id, X.g2.id, 2); }, 'c2'],
  ['rennen', X => 'Drift-Show ' + X.p + ': Die ' + X.G + ' legen den Verkehr ' + inQ(X.q) + ' für eine Stunde lahm.', X => { X.g.heat = clamp(X.g.heat + 3, 0, 100); X.mood(-1); }],
  // Gerüchte & Klatsch
  ['klatsch', X => 'Auf der Straße heißt es, ' + X.boss + ' (' + X.G + ') habe ' + X.p + ' heimlich ' + X.pick(['einen Anwalt', 'einen Schönheitschirurgen', 'eine Wahrsagerin', 'eine Immobilienmaklerin', 'einen Journalisten']) + ' getroffen.', null],
  ['klatsch', X => 'Man munkelt, die ' + X.G + ' hätten ' + inQ(X.q) + ' einen alten Schmugglertunnel freigelegt.', null],
  ['klatsch', X => 'Gerücht: „' + X.c.nick + '“ (' + X.G + ') soll früher Ballett getanzt haben. Wer das laut sagt, lebt gefährlich.', null],
  ['klatsch', X => X.pick(['In den Friseursalons', 'An den Kiosken', 'In den Shisha-Bars', 'In der Markthalle']) + ' ' + inQ(X.q).replace(/^(im|in der|in|auf der|an der) /, (m) => ({ 'im ': 'im ', 'in der ': 'in der ', 'in ': 'in ', 'auf der ': 'auf der ', 'an der ': 'an der ' })[m]) + ' erzählt man sich, ' + X.boss + ' sei krank. Die ' + X.G + ' dementieren.', null],
  // Polizei
  ['polizei', X => 'Verkehrskontrolle ' + X.p + ': ' + X.cop + ' stoppt „' + X.c.nick + '“ (' + X.G + '). Nach 20 Minuten darf ' + er(X.c) + ' weiterfahren.', null],
  ['polizei', X => 'Streife ' + X.p + ': ' + X.cop + ' beschlagnahmt zwei Messer. Niemand will etwas gesehen haben.', X => { X.g.heat = clamp(X.g.heat + 1, 0, 100); }],
  ['polizei', X => X.cop + ' verteilt ' + X.p + ' Flyer gegen Bandenkriminalität. Die meisten landen im Rinnstein.', null],
  ['polizei', X => X.cop + ' lässt „' + X.c.nick + '“ (' + X.G + ') ' + X.p + ' mit einer Verwarnung laufen. Kollegen wundern sich.', null],
  // Bürger & Geschäft
  ['buerger', X => X.bg + ' eröffnet ' + X.p + ' einen neuen Laden. Die ' + X.G + ' kommen vorbei – „zum Gratulieren“.', X => { X.g.money += 800; }],
  ['buerger', X => X.bg + ' findet ' + X.p + ' eine Sporttasche mit 10.000 $ und bringt sie zur Polizei. Die ' + X.G + ' suchen sie noch.', X => { X.g.money -= 10000; }],
  ['buerger', X => 'Bürgerinitiative ' + inQ(X.q) + ' sammelt Unterschriften für mehr Laternen und weniger Gangs.', X => { X.mood(2); }],
  ['buerger', X => X.bg + ' wird ' + X.p + ' 80 Jahre alt. Die ' + X.G + ' schicken einen Blumenstrauß und einen Umschlag.', X => { X.mood(1); X.g.respect = clamp(X.g.respect + 1, 0, 100); }],
  ['geschaeft', X => 'Die ' + X.G + ' eröffnen ' + X.p + ' eine Autowaschanlage. Gewaschen wird vor allem Geld.', X => { X.g.money += 1500; }],
  ['geschaeft', X => '„' + X.c.nick + '“ (' + X.G + ') verkauft ' + X.p + ' gefälschte Designer-Taschen – Umsatz: ' + X.n(4, 12) + '.000 $.', X => { X.g.money += 4000; cm(X.S, X.c, 1000, 'Fälschungen verkauft'); }],
  ['geschaeft', X => 'Neue Ware ' + inQ(X.q) + ': Die ' + X.G + ' bringen eine Ladung Sneaker unter die Leute, die es offiziell noch gar nicht gibt.', X => { X.g.money += 2500; }],
  // Sport
  ['sport', X => 'Stadtderby im Stadion: Die Fans der ' + X.G + ' und der ' + X.G2 + ' sitzen in getrennten Blocks. Noch.', X => { addTen(X.S, X.g.id, X.g2.id, 2); }, 'g2'],
  ['sport', X => '„' + X.c.nick + '“ (' + X.G + ') gewinnt ' + X.p + ' ein Armdrück-Turnier gegen einen Hafenarbeiter.', X => { repAdd(X.S, X.c, 2, 'Sieg'); }],
  ['sport', X => 'Streetball ' + X.p + ': Die ' + X.G + ' gegen den Rest der Straße. Endstand: 21:19.', X => { X.mood(1); }],
  // Knast & Krieg
  ['knast', X => 'Aus der JVA: „' + X.k.nick + '“ (' + X.G + ') schreibt Briefe an ' + X.bg + '. Die Wärter lesen mit.', null, 'k'],
  ['knast', X => 'Besuchstag in der JVA: ' + X.boss + ' besucht „' + X.k.nick + '“. Die Botschaft: „Du wirst nicht vergessen.“', X => { X.k.tr.loyal = Math.min(99, X.k.tr.loyal + 5); }, 'k'],
  ['krieg', X => 'Trauerfeier ' + X.p + ': Die ' + X.G + ' verabschieden „' + X.d.nick + '“. Hunderte kommen, die Polizei filmt.', X => { X.mood(-1); }, 'd'],
  ['krieg', X => X.bg + ' klebt Zeitungen vor die Fenster: „Seit dem ' + X.w.name + ' schlafe ich im Flur.“', X => { X.mood(-2); }, 'w'],
  ['krieg', X => 'Wegen der Kämpfe im ' + X.w.name + ' schließen ' + inQ(X.q) + ' die Läden schon um acht. ' + X.bg + ' macht trotzdem auf.', X => { X.mood(-1); }, 'w'],
  ['krieg', X => 'Im ' + X.w.name + ' wechseln Waffen den Besitzer wie sonst nur Zigaretten. ' + X.bg + ' hat aufgehört, die Schüsse zu zählen.', null, 'w'],
];
/* ======================= v0.4: Orte, Zeit, Texte ======================= */
const TXT = (root && root.NS_TEXTS) || (typeof require === 'function' ? require('./texts.js') : null) || { POI: {}, LM_POI: {}, STORIES: [], POI_STORIES: {}, HEADS: {}, TAILS: [], CRIMES: {}, STREETS: {}, NAME_ADJ: ['Alte'], NAME_NOUN: ['Ecke'], HEAD_PREFIX: [''], JUDGES: ['Richterin'], LAWYERS: ['Anwalt'], WITNESSES: ['ein Zeuge'], MUSE: [(b) => b], CHOICE: ['Entscheidung'], TELLERS: {} };
const POI_IDX = {};
Object.keys(TXT.POI).forEach(q => TXT.POI[q].forEach(p => { p.q = q; POI_IDX[p.k] = p; }));
Object.keys(TXT.LM_POI).forEach(t => { POI_IDX[TXT.LM_POI[t].k] = TXT.LM_POI[t]; TXT.LM_POI[t].lm = 1; });
Object.keys(TXT.REVIERE || {}).forEach(q => { const r = TXT.REVIERE[q]; POI_IDX[r.k] = Object.assign({}, TXT.LM_POI.revier, { k: r.k, n: 'Polizeirevier', name: r.name, at: r.at, d: r.d, lm: 1, q }); });
Object.keys(TXT.BRIDGE_IMG || {}).forEach(nm => { const k = TXT.BRIDGE_IMG[nm]; POI_IDX[k] = Object.assign({}, TXT.LM_POI.bruecke, { k, name: nm, lm: 1 }); });
Object.keys(TXT.HQ || {}).forEach(gk => { const h = TXT.HQ[gk]; POI_IDX[h.k] = { k: h.k, n: 'Hauptquartier', name: h.name, at: h.at, d: h.d, icon: 'castle', eff: {}, lm: 1, hq: 1, gk }; });
const BLK = { wohn: ['Wohnblock', 'im Wohnblock'], markt: ['Ladenzeile', 'in der Ladenzeile'], club: ['Barzeile', 'in der Barzeile'], industrie: ['Gewerbehof', 'im Gewerbehof'], turm: ['Bürohochhaus', 'im Bürohochhaus'], villa: ['Villa', 'in der Villa'], strand: ['Strandabschnitt', 'am Strandabschnitt'], hafen: ['Kaianlage', 'an der Kaianlage'], park: ['Grünanlage', 'in der Grünanlage'] };
/* Geschäfte nur an passenden Orten (v0.6) */
const BIZ_FIT = {
  imbiss: { t: ['wohn', 'markt', 'club', 'strand', 'industrie', 'hafen'], p: 'currywurst imbissmeile doener garkueche dimsum kiosk spaeti pelmeni ramen yakitori fischbude bodega cafecito cantina fischmarkt nachtmarkt' },
  werkstatt: { t: ['industrie', 'wohn', 'markt', 'hafen'], p: 'garagenhof schrauber autohaus lowrider tankstelle driftgarage garagenkoop kartbahn' },
  spielhalle: { t: ['markt', 'club', 'wohn'], p: 'spielothek spielhalle pachinko gamecenter wettbuero mahjong internetcafe billard bowling' },
  club: { t: ['club'], p: 'nachtclub cocktailbar variete tabledance karaoke_nm karaoke_ct beachclub russendisko salsabar afterhour burlesque hostclub izakaya wodkabar strandbar stehbier' },
  lager: { t: ['industrie', 'hafen', 'wohn'], p: 'lagerhalle lagerschuppen containerlager garagenhof garagenkoop kuehlhaus fabrikruine schliessfaecher' },
  safehouse: { t: ['wohn', 'villa', 'markt'], p: 'plattenbau hostel kapselhotel stundenhotel motel seemannsheim datscha gewoelbe' },
  kanzlei: { t: ['turm', 'wohn', 'markt', 'villa'], p: 'kanzlei_fv notariat' },
  stadtrat: { t: ['wohn', 'turm', 'villa', 'markt', 'club', 'industrie'], p: '' },
  hafenlager: { t: ['hafen'], p: 'containerlager lagerschuppen kran pier reederei kutterhafen' },
  tattoo: { t: ['wohn', 'markt', 'club'], p: 'tattoo irezumi' },
  barber: { t: ['wohn', 'markt'], p: 'barbershop barberia' },
  pfandhaus: { t: ['markt', 'wohn'], p: 'pfandhaus leihhaus wechselstube' },
  wettbuero: { t: ['markt', 'wohn', 'club'], p: 'wettbuero' },
  shisha: { t: ['club', 'wohn', 'markt'], p: 'shishabar teestube' },
  taxi: { t: ['wohn', 'markt', 'industrie'], p: 'taxistand limoservice busbahnhof' },
  waescherei: { t: ['wohn', 'markt', 'industrie'], p: 'waescherei waschsalon' },
  falschgeld: { t: ['industrie', 'wohn'], p: 'druckerei druckwerkstatt' },
  security: { t: ['turm', 'industrie', 'wohn'], p: 'versicherung tiefgarage' },
  klinik: { t: ['villa', 'wohn'], p: 'privatklinik schoenheitsklinik nachtapotheke apotheke' },
  bau: { t: ['industrie'], p: 'betonwerk' },
  stundenhotel: { t: ['wohn', 'club'], p: 'stundenhotel motel hostel' },
  sneaker: { t: ['wohn', 'markt'], p: 'handyladen kiosk jugendzentrum' },
  rapstudio: { t: ['villa', 'club', 'wohn'], p: 'galerie poolvilla weinkeller nachtclub afterhour' },
  fightclub: { t: ['industrie', 'club'], p: 'boxhalle boxclub fabrikruine' },
  viplounge: { t: ['club', 'turm'], p: 'cocktailbar variete burlesque rooftop' },
  reederei: { t: ['hafen'], p: 'reederei kutterhafen werft' },
  teehaus: { t: ['wohn', 'markt', 'park'], p: 'mahjong teehaus jadeladen' },
  faelscher: { t: ['wohn'], p: 'gewoelbe antiquariat druckwerkstatt' },
  krypto: { t: ['turm'], p: 'boerse rechenzentrum privatbank bankturm' },
  chopshop: { t: ['industrie', 'wohn'], p: 'schrauber garagenhof parkdeck stellwerk schrottplatz' },
  surfclub: { t: ['strand', 'club'], p: 'surfclub beachclub strandbar' },
  banja: { t: ['wohn', 'club'], p: 'banja festsaal' },
  pachinko: { t: ['markt', 'club', 'wohn'], p: 'pachinko gamecenter karaokebox' },
  zigarren: { t: ['industrie', 'markt', 'wohn'], p: 'zigarren rumdestille bodega' },
};
/* ---------- v0.9 t58u/t59u: Gang-Geschäfte – Passung Ort↔Typ↔Gang, ehrliche Effekte, Ausbaustufen ---------- */
const BIZX = (root && root.NS_BIZX) || (typeof require === 'function' ? (function () { try { return require('./bizx.js'); } catch (e) { return null; } })() : null);
const BFX_N = { inc: '$/Tag', tarn: 'Hitze sinkt', hot: 'Hitze steigt', weap: 'Waffen', wwar: 'Kampfkraft im Krieg', dfb: 'Abwehr', recruit: 'Rekruten', heal: 'Heilung', spy: 'Spionage & Spitzel-Abwehr', esc: 'Fluchtpunkt bei Razzien', safe: 'Schutz vor Beschlagnahme', cap: 'Lager', rep: 'Respekt', pol: 'Polizei-Einfluss', polit: 'Politik-Einfluss' };
const BIZ_LVM = [1, 1.5, 2];
function bizLvM(b) { return BIZ_LVM[Math.max(0, Math.min(2, ((b && b.lv) || 1) - 1))]; }
function bizIncOf(b) { const d = BIZ[b.k]; return d ? Math.round(d.inc * bizLvM(b)) : 0; }
function bfx(g, key) { let s = 0; (g.biz || []).forEach(b => { const d = BIZ[b.k]; if (d && d[key]) s += d[key] * bizLvM(b); }); return s; }
function bizDesc(d, lv) { const m = BIZ_LVM[(lv || 1) - 1] || 1; const P = []; if (d.inc) P.push('+' + Math.round(d.inc * m) + ' $/Tag' + (d.ill ? ' (schwarz)' : ''));
  if (d.tarn) P.push('Hitze −' + (d.tarn * m).toFixed(1) + '/Tag'); if (d.hot) P.push('Hitze +' + (d.hot * m).toFixed(2) + '/Tag'); if (d.weap) P.push(d.weap * m >= 1 ? '+1 Waffe/Tag' : 'ab und zu eine Waffe (' + chW(d.weap * m) + ')');
  if (d.wwar) P.push('Krieg: Angriff ' + stW(d.wwar * m * 5) + ' stärker'); if (d.dfb) P.push('Abwehr ' + stW(d.dfb * m * 8) + ' stärker'); if (d.def) P.push('HQ-Verteidigung deutlich höher'); if (d.recruit) P.push('+' + Math.round(d.recruit * m) + ' Rekruten je Anwerbung');
  if (d.heal) P.push('Verletzte ' + stW(Math.min(0.45, 0.25 * d.heal * m) * 100) + ' schneller zurück'); if (d.spy) P.push('Spitzel ' + stW(d.spy * m * 2) + ' schneller enttarnt');
  if (d.esc) P.push('Flucht bei Festnahme ' + stW(Math.min(0.4, d.esc * m * 0.1) * 100) + ' wahrscheinlicher'); if (d.safe) P.push('Beschlagnahme-Risiko halbiert'); if (d.cap) P.push('Lager ' + Math.round(d.cap * m));
  if (d.rep) P.push('Respekt +' + (d.rep * m).toFixed(2) + '/Tag'); if (d.pol) P.push('Polizei +' + Math.round(d.pol * m)); if (d.polit) P.push('Politik +' + Math.round(d.polit * m));
  return (d.gk ? 'Exklusiv ' + d.gk + ': ' : '') + (P.join(', ') || 'Prestige'); }
if (BIZX) { Object.keys(BIZX.BIZ).forEach(k => { const x = BIZX.BIZ[k]; const d = BIZ[k] || (BIZ[k] = {}); Object.assign(d, x); });
  Object.keys(BIZ).forEach(k => { const d = BIZ[k]; d.k = k; d.max = 1; delete d.on; if (d.k === 'safehouse') d.safe = 0; d.inc = d.inc || 0; d.icon = d.icon || 'store'; d.col = d.col || '#ffc23d'; d.price = d.price || 50000;
    d.mw = (d.m || '').toLowerCase().split(/\s+/).filter(Boolean); d.tw = (d.t || '').split(/\s+/).filter(Boolean); d.tg = (d.tags || '').split(/\s+/).filter(Boolean); d.desc = bizDesc(d, 1); }); }
function bizCellKey(c) { if (!c.poi) return c.type; return (c.type + ' ' + (c.poi.typ || '') + ' ' + (c.poi.k || '') + ' ' + (c.poi.blk ? '' : (c.poi.n || ''))).toLowerCase(); }
function bizFit(c, k) { const d = BIZ[k]; if (!d || d.hq) return 0; if (c.hqi != null || c.type === 'bruecke') return 0; const pd = poiDef(c); if (pd && pd.lm) return 0; const s = bizCellKey(c);
  if (d.mw && d.mw.some(w => s.includes(w))) return 3; if (d.tw && d.tw.includes(c.type)) return 1; return 0; }
function bizFits(c, k) { return bizFit(c, k) > 0; }
function bizAff(g, d) { const T = (BIZX && BIZX.GT[g.pkey || g.key] || '').split(' '); const n = d.tg.filter(t => T.includes(t)).length; return n ? 1 + 0.8 * n : 0.3; }
function bizAllowed(S, g, k) { const d = BIZ[k]; if (!d || d.hq) return false; if (d.gk && d.gk !== (g.pkey || g.key)) return false; if (d.lv && gLvl(g) < d.lv) return false; return !(g.biz || []).some(b => b.k === k); }
function bizChoice(S, g, budget) { g.biz = g.biz || []; const used = new Set(); alive(S).forEach(o => (o.biz || []).forEach(b => used.add(b.x + ',' + b.y)));
  const cs = owned(S, g.id).filter(c => !used.has(c.x + ',' + c.y) && !(c.x === g.hq[0] && c.y === g.hq[1])); let best = null;
  const ks = Object.keys(BIZ).filter(k => bizAllowed(S, g, k) && BIZ[k].price <= budget); const cnt = {}; alive(S).forEach(o => (o.biz || []).forEach(b => { cnt[b.k] = (cnt[b.k] || 0) + 1; }));
  const hasCom = g.biz.some(b => BIZ[b.k] && BIZ[b.k].com); const capT = Math.max(1, Math.round(Object.values(cnt).reduce((a, b) => a + b, 0) * 0.1)); const offC = g.biz.filter(b => BIZ[b.k] && bizAff(g, BIZ[b.k]) < 1 && !BIZ[b.k].gk).length;
  for (const k of ks) { const d = BIZ[k]; if (d.com && (hasCom || g.biz.length < 4)) continue; if (k === 'barber' && bizAff(g, d) < 1) continue; /* v2.0: Barbershop nur bei passenden Gangs (Street/Musik) */ if ((cnt[k] || 0) >= capT) continue; /* Stadt-Obergrenze je Typ (~10 %) */ /* Imbiss/Barbershop: höchstens einer davon je Gang */ if (bizAff(g, d) < 1 && !d.gk && (offC + 1) / (g.biz.length + 1) > 0.3) continue; /* höchstens ~30 % charakterfremde Läden */ const aff = bizAff(g, d) * (d.gk ? 1.8 : 1) * (d.com ? 0.2 : 1) / (1 + 0.6 * (cnt[k] || 0)) /* Sättigung in der Stadt */;
    for (const c of cs) { const f = bizFit(c, k); if (!f) continue; const sc = f * aff * (1 + Math.min(1, (d.inc || 0) / 800) * 0.3) * rr(S, 0.75, 1.25); if (!best || sc > best.sc) best = { k, c, sc }; } }
  // Ausbau statt Neukauf, wenn es nichts Passendes mehr gibt oder der Ausbau sich lohnt
  const ups = g.biz.filter(b => BIZ[b.k] && !BIZ[b.k].hq && (b.lv || 1) < 3 && BIZ[b.k].price * 0.6 * (b.lv || 1) <= budget);
  if (ups.length && (!best || best.sc < 2.2 || rnd(S) < 0.25)) { const b = ups.reduce((a, x) => bizAff(g, BIZ[x.k]) > bizAff(g, BIZ[a.k]) ? x : a); return { up: 1, b, k: b.k, cost: Math.round(BIZ[b.k].price * 0.6 * (b.lv || 1)) }; }
  if (best && BIZ[best.k].com && rnd(S) < 0.75) return null; /* lieber sparen als noch ein Imbiss */
  return best ? { k: best.k, c: best.c, cost: BIZ[best.k].price } : null; }
function bizConvert(S, g, b, why) { const c = cell(S, b.x, b.y); if (!c) return false; let best = null;
  Object.keys(BIZ).forEach(k => { const d = BIZ[k]; if (d.hq || d.com || (d.gk && d.gk !== (g.pkey || g.key)) || (g.biz || []).some(x => x !== b && x.k === k)) return; const f = bizFit(c, k); if (!f) return; const sc = f * bizAff(g, d) * (d.com ? 0.25 : 1) * (d.gk ? 1.5 : 1) + ((c.x * 31 + c.y * 7 + k.length) % 13) / 130; if (!best || sc > best.sc) best = { k, sc }; });
  if (!best) return false; b.from0 = b.k; b.k = best.k; b.lv = b.lv || 1; return true; }
function bizMigrate(S) { if (S.bizV >= 2) return; if (S.day === 0 || S.day == null) { S.bizV = 2; return; } S.bizV = 2; let n = 0, rm = 0; (S.gangs || []).forEach(g => { if (!g.biz) return; const keep = []; g.biz.forEach(b => { const c = cell(S, b.x, b.y); const d = BIZ[b.k]; if (!d) { rm++; return; } if (d.hq) { keep.push(b); return; }
    const bad = !c || !bizFit(c, b.k) || (d.gk && d.gk !== (g.pkey || g.key)) || d.com || keep.some(x => x.k === b.k);
    if (bad) { const tmp = g.biz; g.biz = keep; const ok = c && bizConvert(S, g, b); g.biz = tmp; if (ok) n++; else { rm++; return; } } b.lv = b.lv || 1; keep.push(b); }); g.biz = keep; });
  S.stats = S.stats || {}; S.stats.bizMig = n; S.stats.bizMigRm = rm; return n; }
function bizStory(S, g, d, c, up, lv) { const at = c ? (c.poi ? poiName(c) : cellName(c)) : ''; const q = c ? quarterOf(c.x, c.y) : '';
  const T = up ? [gname(g.id) + ' bauen ' + d.name + (at ? ' in ' + at : '') + ' auf Stufe ' + lv + ' aus.', 'Ausbau: ' + d.name + ' der ' + gname(g.id) + ' (' + q + ') – jetzt Stufe ' + lv + '.']
    : [gname(g.id) + ' eröffnen ' + d.name + (at ? ' im ' + at.replace(/^(der|die|das) /i, '') : '') + ' (' + q + ').', 'Neu im ' + q + ': ' + d.name + ' der ' + gname(g.id) + (at ? ' – getarnt als ' + at : '') + '.', 'Die ' + gname(g.id) + ' übernehmen ' + (at || 'einen Laden') + ' im ' + q + ' und machen daraus: ' + d.name + '.'];
  return vary(S, up ? 'bizup' : 'bizkauf', T); }
const BRIDGE_NAMES = ['Wolgabrücke', 'Eiserner Steg', 'Kaiserbrücke', 'Neonbrücke', 'Drachenbrücke', 'Kirschblütenbrücke', 'Hafenbrücke'];
/* v2.1 (t122u): Jede Gang besitzt am Start HOME_POI Orte ihres Heimatviertels (Holzfäller/Kojoten: alle 10 eigenen Orte) – gleich viele für alle 15 Gangs */
const HOME_POI = 10;
function homeGangOf(S, q) { return S.gangs.find(g => GANG_HOME[g.key] === q && g.hq && quarterOf(g.hq[0], g.hq[1]) === q) || null; }
function assignPOIs(S) {
  const used = {};
  S.hqb = S.hqb || [];
  // Hauptquartiere der Stammgangs
  S.gangs.forEach(g => { const h = TXT.HQ && TXT.HQ[g.key]; const c = cell(S, g.hq[0], g.hq[1]); if (!h || !c || c.hqi != null) return; c.hqi = S.hqb.length; S.hqb.push({ gk: g.key, x: c.x, y: c.y, lvl: 1, orig: g.id, dmg: 0, lost: 0 }); c.poi = { k: h.k, n: h.name, at: h.at, st: (TXT.STREETS[c.q] || ['Hauptstraße'])[0], no: 1 }; used[h.name] = 1; });
  S.cells.forEach(c => { const lm = TXT.LM_POI[c.type]; if (!lm || c.poi) return;
    if (c.type === 'bruecke') { const i = BRIDGES.indexOf(c.x); const nm = BRIDGE_NAMES[i >= 0 ? i : 0]; const k = (TXT.BRIDGE_IMG || {})[nm] || lm.k; c.poi = { k, n: nm, at: nm.startsWith('Eiserner') ? 'auf dem Eisernen Steg' : 'auf der ' + nm, st: nm, no: 0 }; used[nm] = 1; return; }
    if (c.type === 'revier' && TXT.REVIERE && TXT.REVIERE[c.q] && !used[TXT.REVIERE[c.q].name]) { const r = TXT.REVIERE[c.q]; c.poi = { k: r.k, n: r.name, at: r.at, st: (TXT.STREETS[c.q] || ['Hauptstraße'])[0], no: ri(S, 1, 40) }; used[r.name] = 1; return; }
    c.poi = { k: lm.k, n: lm.name, at: lm.at, st: (TXT.STREETS[c.q] || ['Hauptstraße'])[0], no: ri(S, 1, 40) }; used[lm.name] = 1; });
  QUARTER_LIST.forEach(q => {
    const defs = TXT.POI[q] || []; const streets = TXT.STREETS[q] || ['Hauptstraße']; const addr = {};
    const free = shuffle(S, S.cells.filter(c => c.q === q && capturable(c) && !c.poi));
    const fit = (d, c) => !d.t || d.t.includes(c.type);
    const place = (d, c) => { let nm = d.names.find(n => !used[n]) || d.names[0] + ' ' + q; used[nm] = 1; const st = streets[(c.x * 7 + c.y * 3) % streets.length]; c.poi = { k: d.k, n: nm, st, no: ri(S, 1, 99) }; };
    let left = shuffle(S, defs.slice());
    // v2.1: zuerst die Gang-Orte ins Startgebiet der Heimat-Gang (nächste Felder am HQ; passt kein Typ, wird das Feld umgewidmet)
    const hg = homeGangOf(S, q);
    if (hg) { const hx = hg.hq[0], hy = hg.hq[1]; const mine = free.filter(c => c.owner === hg.id).sort((a, b) => (Math.abs(a.x - hx) + Math.abs(a.y - hy)) - (Math.abs(b.x - hx) + Math.abs(b.y - hy)) || a.y - b.y || a.x - b.x).slice(0, HOME_POI);
      mine.forEach(c => { const i = left.findIndex(d => fit(d, c)); if (i >= 0) place(left.splice(i, 1)[0], c); });
      mine.forEach(c => { if (c.poi || !left.length) return; const d = left.shift(); if (d.t && d.t.length) c.type = d.t[0]; place(d, c); });
      for (let i = free.length - 1; i >= 0; i--) if (free[i].poi) free.splice(i, 1); }
    // jeder Ort-Typ genau einmal pro Viertel (und stadtweit eindeutig), nur auf passendem Feld
    left.forEach(d => { let i = free.findIndex(c => fit(d, c) && c.owner < 0); if (i < 0) i = free.findIndex(c => fit(d, c)); if (i < 0) return; const c = free.splice(i, 1)[0]; place(d, c); });
    // übrige Felder: normale Straßenblöcke mit eindeutiger Adresse, ohne eigenes Ortsbild
    free.forEach(c => { let st = streets[(c.x * 7 + c.y * 3) % streets.length], no = ri(S, 1, 99), t = 0; while (addr[st + no] && t++ < 200) { no = ri(S, 1, 180); if (t % 20 === 0) st = pick(S, streets); } addr[st + no] = 1; c.poi = { k: 'blk', blk: 1, n: st + ' ' + no, st, no }; });
  });
  assignBlocks(S, used);
}
/* v0.7: jeder Straßenblock wird ein echter Ort mit eigenem Bild (web/blk.js, 752 Motive) */
const BLKD = (root && root.NS_BLK) || (typeof require === 'function' ? (function () { try { return require('./blk.js'); } catch (e) { return null; } })() : null);
const BLK_GRP = { wohn: 'strasse', markt: 'strasse', club: 'strasse', villa: 'villa', turm: 'turm', industrie: 'industrie', hafen: 'hafen', strand: 'strand', park: 'park' };
const BLK_IDX = {}; if (BLKD) Object.keys(BLKD.tiles).forEach(q => BLKD.tiles[q].forEach(t => { BLK_IDX[t[0]] = { k: t[0], typ: t[1], sub: t[2], shop: t[3], at: t[4], q }; }));
const NATQ = { Tannengrund: 1, 'Glutwüste': 1 }; /* v2.0.2: Viertel mit eigenem Naturlicht-Bildstil (kein Neon) */
function assignBlocks(S, used) { if (!BLKD) return; const taken = {}; const names = {}; Object.keys(used).forEach(n => names[n] = 1);
  const cells = shuffle(S, S.cells.filter(c => c.poi && c.poi.blk && c.poi.k === 'blk'));
  const pool = (q, f) => (BLKD.tiles[q] || []).filter(t => !taken[t[0]] && f(t));
  const label = (c, t) => { const own = BLKD.own[c.q] || BLKD.own.Altstadt; if (t[3]) { for (const n of shuffle(S, own.slice())) { const nm = t[1] + ' ' + n; if (!names[nm]) return nm; } } let nm = t[1] + ' ' + c.poi.n, i = 2; while (names[nm]) nm = t[1] + ' ' + c.poi.n + '-' + i++; return nm; };
  // Reihenfolge: gleicher Bezirk + gleicher Feldtyp → gleicher Bezirk + gleiche Gruppe → anderer Bezirk, gleiche Gruppe
  const pickT = c => { const g = BLK_GRP[c.type]; if (!g) return null; const same = t => g === 'strasse' ? (t[2] === 'wohn' || t[2] === 'markt' || t[2] === 'club') : t[2] === g;
    let r = pool(c.q, t => t[2] === c.type)[0] || pool(c.q, same)[0]; if (r) return r;
    /* v2.0.2: Wald/Wüste nehmen nie Motive anderer Viertel (dort Neon) und werden zuerst belegt; nur übrige Motive gehen an die Stadt */
    if (NATQ[c.q]) { r = pool(c.q, () => true)[0]; if (r) c.type = r[2] === 'park' ? 'park' : r[2] === 'industrie' ? 'industrie' : r[2]; return r || null; }
    for (const q of shuffle(S, Object.keys(BLKD.tiles))) { r = pool(q, same)[0]; if (r) return r; } return null; };
  // seltene Gruppen zuerst, damit Straßenmotive nicht fremde Kontingente aufbrauchen
  cells.sort((a, b) => ((NATQ[b.q] ? 1 : 0) - (NATQ[a.q] ? 1 : 0)) || (BLK_GRP[a.type] === 'strasse') - (BLK_GRP[b.type] === 'strasse'));
  cells.forEach(c => { const t = pickT(c); if (!t) return; taken[t[0]] = 1; const nm = label(c, t); names[nm] = 1; c.poi = { k: t[0], blk: 1, img: 1, typ: t[1], n: nm, at: t[4] + ' ' + nm.slice(t[1].length + 1), st: c.poi.st, no: c.poi.no }; });
  /* v2.0: größere Karte (1540 Felder) – ist die eigene Motivgruppe (Villa/Strand/Industrie) erschöpft, nimmt der Block ein freies Straßenmotiv, zuerst aus dem eigenen Viertel; Motive bleiben stadtweit eindeutig */
  const rest = cells.filter(c => c.poi.k === 'blk' && BLK_GRP[c.type]); const st = t => t[2] === 'wohn' || t[2] === 'markt' || t[2] === 'club';
  rest.forEach(c => { let t = pool(c.q, st)[0]; if (!t && !NATQ[c.q]) for (const q of shuffle(S, Object.keys(BLKD.tiles))) { t = pool(q, st)[0]; if (t) break; } if (!t) return; taken[t[0]] = 1; if (!st([0, 0, c.type])) c.type = 'wohn'; /* v2.0.1: Feld wird zur Wohnstraße, damit Motiv und Feldtyp zusammenpassen */ const nm = label(c, t); names[nm] = 1; c.poi = { k: t[0], blk: 1, img: 1, typ: t[1], n: nm, at: t[4] + ' ' + nm.slice(t[1].length + 1), st: c.poi.st, no: c.poi.no }; });
}
function poiDef(c) { return c && c.poi ? POI_IDX[c.poi.k] : null; }
function poiName(c) { if (c && c.poi && c.poi.img) return c.poi.n; if (c && c.poi && c.poi.blk) return ((BLK[c.type] || BLK.wohn)[0]) + ' ' + c.poi.n; const d = poiDef(c); if (!d) return c ? TYPES[c.type].name : ''; return d.lm || String(c.poi.n).indexOf(d.n) === 0 ? c.poi.n : d.n + ' „' + c.poi.n + '“'; }
function poiAt(c) { if (c && c.poi && c.poi.img) return c.poi.at; if (c && c.poi && c.poi.blk) return ((BLK[c.type] || BLK.wohn)[1]) + ' ' + c.poi.n; const d = poiDef(c); if (!d) return 'in ' + cellName(c); if (c.poi.at) return c.poi.at; return d.lm ? d.at : String(c.poi.n).indexOf(d.n) === 0 ? d.at.replace(d.n, c.poi.n) : d.at + ' „' + c.poi.n + '“'; }
function poiE(c, k, def) { const e = poiEff(c); const v = e ? e[k] : undefined; return v == null ? def : v; }
/* Update 2 (Punkt 6): Boni auch für gewöhnliche Blocks (TX.BLK_FX nach Motiv, sonst TX.BLK_TYPE_FX nach Zelltyp) */
const BLK_FXC = {}; function blkEff(c) { if (!c || !c.poi || !c.poi.blk) return null; const key = (c.poi.typ || '') + '|' + c.type; if (BLK_FXC[key] !== undefined) return BLK_FXC[key]; let e = null; const t = c.poi.typ || ''; if (t && TXT.BLK_FX) { const r = TXT.BLK_FX.find(([re]) => re.test(t)); if (r) e = r[1]; } if (!e && TXT.BLK_TYPE_FX) e = TXT.BLK_TYPE_FX[c.type] || null; return (BLK_FXC[key] = e); }
function poiEff(c) { if (!c || !c.poi) return null; if (c.poi.blk) return blkEff(c); const d = poiDef(c); return d && d.eff ? d.eff : null; }
function gangPoi(S, g) { const r = { money: 0, heat: 0, weap: 0, rec: 0, cop: 1, heal: 0 }; owned(S, g.id).forEach(c => { if (c.hqi != null && S.hqb) { const e = hqPerk(S, S.hqb[c.hqi], g.id); r.money += e.money || 0; r.heat += e.heat || 0; r.weap += e.weap || 0; r.rec += (e.rec || 0) * 2; if (e.cop) r.cop = Math.min(r.cop, e.cop); if (e.heal) r.heal = 1; r.rep = (r.rep || 0) + (e.rep || 0); return; } const e = poiEff(c); if (!e) return; r.money += e.money || 0; r.heat += e.heat || 0; r.weap += e.weap || 0; r.rec += e.rec || 0; if (e.cop) r.cop = Math.min(r.cop, e.cop); if (e.heal) r.heal = 1; }); r.rec = clamp(Math.round(r.rec / 2), -1, 6); return r; }
/* Zeit: Meldungen werden über den Tag verteilt */
function hm(m) { m = clamp(Math.round(m), 0, 1439); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function minOf(t) { const p = String(t || '00:00').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
const LIVE_W = { coup: 30, route: 14, krieg: 34, tod: 34, putsch: 32, ende: 40, verrat: 26, korruption: 22, justiz: 16, polizei: 14, entscheidung: 30, kampf: 12, pakt: 16, rache: 18, intrige: 14, stadt: 20, ruhm: 12, verhandlung: 14, spannung: 8, luxus: 6, besitz: 6, story: 4, buerger: 8, turf: 10, verbrechen: 6, abwaegung: 3, info: 2, wetter: 2 };
const LIVE_MAX = 5;
function liveScore(S, e) { let v = (LIVE_W[e.type] || 6) + (e.prio || 0) * 14 + (e.big ? 200 : 0) + (e.wasBig ? 30 : 0) + (e.dec ? 120 : 0) + (e.title ? 8 : 0); const c = e.cid != null ? S.ch[e.cid] : null; if (c) v += c.role === 'boss' ? 14 : c.role === 'kader' ? 6 : 0; if (e.secret) v -= 20; return v + rnd(S) * 9; }
function stampDay(S, from) {
  const evs = S.events.filter(e => e.id >= from && e.day === S.day && !e.fixT); if (!evs.length) return;
  // Live-Ticker: nur die wichtigsten ~5 Meldungen pro Tag, Rest ins Archiv
  const sc = evs.filter(e => e.type !== 'spieler').map(e => ({ e, v: liveScore(S, e) })).sort((a, b) => b.v - a.v); const used = {}; const live = [];
  for (const o of sc) { if (live.length >= LIVE_MAX) break; const pen = (used[o.e.type] || 0) * 22; if (o.v - pen < 10 && live.length >= 2) continue; live.push(o.e); used[o.e.type] = (used[o.e.type] || 0) + 1; }
  if (live.length < LIVE_MAX) sc.forEach(o => { if (live.length < LIVE_MAX && !live.includes(o.e) && o.v > 40) live.push(o.e); });
  live.forEach(e => e.live = 1); evs.forEach(e => { if (e.type === 'spieler' || e.decRes) e.live = 1; });
  S.stats.live = (S.stats.live || 0) + live.length;
  // Zeiten: Live-Meldungen gleichmäßig über den Tag verteilt (Reihenfolge = Ursache → Wirkung)
  live.sort((a, b) => a.id - b.id); const n = live.length, span = 1380 - 400;
  live.forEach((e, i) => e.time = hm(400 + (i + 0.5) * span / n + ri(S, -Math.floor(span / n / 3), Math.floor(span / n / 3))));
  const rest = evs.filter(e => !live.includes(e)); const ts = rest.map(() => ri(S, 330, 1405)).sort((a, b) => a - b); rest.sort((a, b) => a.id - b.id).forEach((e, i) => e.time = hm(ts[i]));
  const byId = {}; evs.forEach(e => byId[e.id] = e); (S.news || []).forEach(n => { if (n.id >= from && byId[n.id]) n.time = byId[n.id].time; });
  (S.decisions || []).forEach(d => { if (d.ev >= from && byId[d.ev]) d.time = byId[d.ev].time; });
  (S.wars || []).forEach(w => { (w.hist || []).forEach(h => { if (h.e >= from && byId[h.e]) h.tm = byId[h.e].time; }); if (w.endE && byId[w.endE.e]) w.endE.t = byId[w.endE.e].time;
    let last = null, k = 0; (w.ev || []).forEach(x => { if (x.d !== S.day) return; if (x.e != null && x.e >= 0) { if (byId[x.e]) x.t = byId[x.e].time; last = x.t; k = 0; } else if (last) { k++; x.t = hm(Math.min(1439, minOf(last) + k * 4)); } }); }); /* v0.9 t42u: Kriegsverlauf-Zeiten = Tickerzeiten */
}
/* Anti-Wiederholung */
function memOk(S, key, days) { const m = S.mem || (S.mem = {}); return !(m[key] != null && S.day - m[key] < days); }
function memSet(S, key) { (S.mem || (S.mem = {}))[key] = S.day; }
function fresh(S, arr, pfx, days) { const m = S.mem || (S.mem = {}); const ok = []; for (let i = 0; i < arr.length; i++) if (memOk(S, pfx + i, days)) ok.push(i); let i; if (ok.length) i = pick(S, ok); else { i = 0; for (let j = 1; j < arr.length; j++) if ((m[pfx + j] || 0) < (m[pfx + i] || 0)) i = j; } memSet(S, pfx + i); return arr[i]; }
function vary(S, key, arr) { return fresh(S, arr, key, Math.max(3, Math.min(14, arr.length * 3))); }
function memPrune(S) { if (S.day % 40) return; const m = S.mem || {}; Object.keys(m).forEach(k => { if (S.day - m[k] > 60) delete m[k]; }); const h = S.hmem || {}; Object.keys(h).forEach(k => { if (S.day - h[k] > 40) delete h[k]; }); }
function freshHead(S, h, e) { const hmm = S.hmem || (S.hmem = {}); const R = S.stats.rep || (S.stats.rep = { st: 0, stRep: 0, hd: 0, hdRep: 0, tp: 0, tpRep: 0 }); R.hd++; let out = h; if (hmm[h] != null && S.day - hmm[h] < 30) { R.hdRep++; out = pick(S, TXT.HEAD_PREFIX) + h; } hmm[h] = S.day; return out; }
/* Orte für Meldungen (statt fester Liste: echte Orte der Karte) */
function placeCell(S, q, gid) { let cs = S.cells.filter(c => c.q === q && c.poi && capturable(c)); if (gid != null && rnd(S) < 0.6) { const o = cs.filter(c => c.owner === gid); if (o.length) cs = o; } return cs.length ? pick(S, cs) : null; }
function placeIn(S, q, gid) { const c = rnd(S) < 0.85 ? placeCell(S, q, gid) : null; if (!c) { const t = pick(S, PLACES[q] || PLACES.Altstadt); S._pl = null; return t; } const t = poiAt(c); S._pl = { t, c: [c.x, c.y] }; return t; }
/* Hintergrund eines Charakters als Einschub */
function refOf(S, c) {
  if (!c || rnd(S) < 0.5) return ''; const w = c.sex === 'w'; const der = w ? 'die' : 'der'; const o = [];
  if (c.mowW) o.push(', „Man of the War“ im ' + c.mowW + ',');
  if (c.ach.some(a => a.k === 'champion')) o.push(', ' + (w ? 'Championesse' : 'Champion') + ' der Straße,');
  if (c.lastOut && S.day - c.lastOut < 25) o.push(', erst vor Kurzem aus dem Knast gekommen,');
  if (c.kills >= 4) o.push(', ' + der + ' schon ' + c.kills + ' Gegner auf dem Gewissen hat,');
  if (c.wounds >= 2) o.push(', ' + der + ' ' + c.wounds + ' schwere Verletzungen überlebt hat,');
  if (c.rev && S.ch[c.rev.t]) o.push(', ' + der + ' noch eine Rechnung mit „' + S.ch[c.rev.t].nick + '“ offen hat,');
  if (c.spouse && S.ch[c.spouse]) o.push(', verheiratet mit „' + S.ch[c.spouse].nick + '“,');
  if (nemId(c) != null && !(c.nem && c.nem.end) && S.ch[nemId(c)]) o.push(', Erzfeind' + (w ? 'in' : '') + ' von „' + S.ch[nemId(c)].nick + '“,');
  if (c.scar) o.push(', mit der Narbe ' + c.scar + ',');
  if (c.kin != null && S.ch[c.kin] && S.ch[c.kin].st === 'tot') o.push(', ' + (w ? 'Tochter' : 'Sohn') + ' des getöteten „' + S.ch[c.kin].nick + '“,');
  if (c.escaped) o.push(', ' + der + ' einst aus der JVA ausgebrochen ist,');
  if (tierOf(c.rep) >= 3) o.push(', eine der gefürchtetsten Figuren der Stadt,');
  if (c.hist.length > 2) o.push(', ' + der + ' schon für ' + c.hist.length + ' Gangs gearbeitet hat,');
  return o.length ? pick(S, o) : '';
}
function mkX(S, c, q, place) {
  const g = S.gangs[c.gang]; const w = c.sex === 'w';
  const X = { S, c, g, G: gname(g.id), C: '„' + c.nick + '“ (' + gname(g.id) + ')', N: '„' + c.nick + '“', q, p: place || placeIn(S, q, g.id), inQ: inQ(q), bg: pick(S, CITIZENS), cop: pick(S, COPS), celeb: pick(S, CELEBS), boss: g.leader.name,
    er: w ? 'sie' : 'er', Er: w ? 'Sie' : 'Er', ihn: w ? 'sie' : 'ihn', ihm: w ? 'ihr' : 'ihm', sein: w ? 'ihre' : 'seine', Mutter: 'Die Mutter', ref: refOf(S, c),
    r: () => rnd(S), n: (a, b) => ri(S, a, b), pick: (arr) => pick(S, arr),
    mood: (v) => { S.mood[q] = clamp(moodOf(S, q) + v, 0, 100); }, rep: (x, n) => { if (x) repAdd(S, x, n, 'Geschichte'); }, gres: (v) => { g.respect = clamp(g.respect + v, 0, 100); }, heat: (v) => { g.heat = clamp(g.heat + v, 0, 100); },
    gm: (v) => { g.money += v; }, cm: (x, v) => { if (x) x.money += v; }, loyal: (x, v) => { if (x) x.tr.loyal = clamp(x.tr.loyal + v, 5, 99); }, para: (v) => { T(g).paranoia = clamp(T(g).paranoia + v, 0, 99); },
    hurt: (x) => { if (x && x.st === 'frei') { injure(S, x, ri(S, 3, 9), 'Bei einem Zwischenfall verletzt'); const gg = S.gangs[x.gang]; if (gg) gg.members = Math.max(1, gg.members - 1); } }, bio: (x, t) => { if (x) bio(S, x, t); }, wanted: (x, n) => { if (x) x.wanted = clamp((x.wanted || 0) + n, 0, 5); },
    ten: (v) => { if (X.g2) addTen(S, g.id, X.g2.id, v); } };
  const others = alive(S).filter(o => o.id !== g.id); X.G2opt = others.length ? gname(pick(S, others).id) : 'Konkurrenz';
  return X;
}
/* Geschichten: alte + neue Vorlagen, Orts-Geschichten, Reaktionen – mit Gedächtnis gegen Wiederholung */
const ALLST = STORIES.map((s, i) => ({ k: 'o' + i, cat: s[0], t: s[1], e: s[2], need: s[3] || '' })).concat((TXT.STORIES || []).map(s => ({ k: s[0], cat: s[1], need: s[2] || '', t: s[3], e: s[4] }))).filter(x => U2.AUTO_RENNEN || (x.cat !== 'rennen' && !RENN_RE.test(String(x.t)))); /* Update 2 (Punkt 12) */
if (!U2.AUTO_RENNEN && TXT.POI_STORIES) Object.keys(TXT.POI_STORIES).forEach(k => { TXT.POI_STORIES[k] = TXT.POI_STORIES[k].filter(f => !RENN_RE.test(String(f))); });
function storyFill(S, X, need, free, c) {
  if (need === 'c2' || need === 'g2') { const o = free.filter(x => x.gang !== c.gang); if (!o.length) return false; X.c2 = pick(S, o); X.g2 = S.gangs[X.c2.gang]; X.G2 = gname(X.g2.id); X.C2 = '„' + X.c2.nick + '“ (' + X.G2 + ')'; }
  if (need === 'c3') { const o = free.filter(x => x.gang === c.gang && x.id !== c.id && x.sex !== c.sex); if (!o.length) return false; X.c3 = pick(S, o); }
  if (need === 'k') { const o = chars(S).filter(x => x.gang === c.gang && x.st === 'knast'); if (!o.length) return false; X.k = pick(S, o); X.erK = X.k.sex === 'w' ? 'sie' : 'er'; X.seinK = X.k.sex === 'w' ? 'ihr' : 'sein'; }
  if (need === 'd') { const o = chars(S).filter(x => x.st === 'tot' && !x.gone && x.died >= S.day - 3 && S.gangs[x.gang] && S.gangs[x.gang].alive); if (!o.length) return false; X.d = pick(S, o); X.g = S.gangs[X.d.gang]; X.G = gname(X.g.id); X.p = placeIn(S, hqQ(S, X.g), X.g.id); }
  if (need === 'w') { const ws = activeWars(S); if (!ws.length) return false; X.w = pick(S, ws); X.q = X.w.q; X.inQ = inQ(X.w.q); }
  return true;
}
function storiesDaily(S) {
  const al = alive(S); if (!al.length) return;
  const free = chars(S).filter(c => c.gang >= 0 && c.st === 'frei' && S.gangs[c.gang] && S.gangs[c.gang].alive);
  if (free.length < 4) return;
  const R = S.stats.rep || (S.stats.rep = { st: 0, stRep: 0, hd: 0, hdRep: 0, tp: 0, tpRep: 0 });
  const n = 3 + ri(S, 0, 2) + (S.teller && S.teller.k === 'phoebe' ? 1 : 0);
  for (let i = 0; i < n; i++) {
    let done = false;
    for (let tries = 0; tries < 10 && !done; tries++) {
      const c = pick(S, free); const g = S.gangs[c.gang];
      if (rnd(S) < 0.42) { // Geschichte an einem konkreten Ort der eigenen Gang
        const cs = owned(S, g.id).filter(x => x.poi && TXT.POI_STORIES[x.poi.k]); if (!cs.length) continue;
        const cl = pick(S, cs); const L = TXT.POI_STORIES[cl.poi.k]; const ok = []; L.forEach((f, j) => { if (memOk(S, 'p' + cl.poi.k + j, 14)) ok.push(j); }); if (!ok.length) continue;
        const j = pick(S, ok); memSet(S, 'p' + cl.poi.k + j); const X = mkX(S, c, cl.q, poiAt(cl)); X.P = cl.poi; X.poiName = poiName(cl);
        let text; try { text = L[j](X); } catch (err) { continue; }
        R.st++; S.stats.stories++; S.stats.poiStories = (S.stats.poiStories || 0) + 1;
        log(S, { text: text + tailOf(S), type: 'story', cat: 'ort', color: '#9aa4c7', gangs: [g.id], cid: c.id, prio: 0, cell: [cl.x, cl.y], poi: cl.poi.k }); done = true; break;
      }
      const ok = ALLST.filter(s => memOk(S, 's' + s.k, 14)); if (!ok.length) break;
      const s = pick(S, ok); if (s.cat === 'krieg' && !activeWars(S).length && s.need !== 'd') continue;
      const q = rnd(S) < 0.7 ? hqQ(S, g) : pick(S, QUARTER_LIST);
      const X = mkX(S, c, q); const pl = S._pl; if (!storyFill(S, X, s.need, free, c)) continue;
      let text; try { text = s.t(X); const gk = STORY_GRV[s.cat]; if (s.e) withG(S, gk ? (gk === 'auto' ? grvKind(text) : gk) : null, gk ? (STORY_GL[s.cat] || 'Alter Streit') + (X.c2 ? ' („' + X.c2.nick + '“)' : '') : null, () => s.e(X)); } catch (err) { continue; }
      memSet(S, 's' + s.k); R.st++; S.stats.stories++;
      log(S, { text: text + tailOf(S), type: 'story', cat: s.cat, color: '#9aa4c7', gangs: [X.g.id].concat(X.g2 ? [X.g2.id] : []), cid: (X.k || X.d || X.c).id, prio: 0, cell: pl && text.indexOf(pl.t) >= 0 ? pl.c : undefined });
      done = true;
    }
  }
}
const STORY_GRV = { romanze: 'familie', hochzeit: 'familie', familie: 'familie', geburt: 'familie', zoff: 'auto', schulden: 'schuld', geschaeft: 'deal', rennen: 'rennen', sport: 'beleid', party: 'beleid', promi: 'beleid', klatsch: 'auto', medien: 'beleid', mut: 'auto', alltag: 'auto', buerger: 'auto' };
const STORY_GL = { zoff: 'Streit unter Männern', klatsch: 'Böses Gerede', mut: 'Eine Mutprobe, die eskaliert ist', alltag: 'Streit auf der Straße', buerger: 'Ärger mit den Nachbarn', romanze: 'Familienehre: Eifersucht', hochzeit: 'Familienehre: geplatzte Hochzeit', familie: 'Familienehre', geburt: 'Familienehre', schulden: 'Offene Schulden', geschaeft: 'Geplatzter Deal', rennen: 'Betrug beim Rennen', sport: 'Beleidigung im Stadion', party: 'Beleidigung auf einer Party', promi: 'Öffentliche Demütigung', medien: 'Spott in den Medien' };
function tailOf(S) { if (!TXT.TAILS || !TXT.TAILS.length || rnd(S) > 0.22) return ''; const ok = []; TXT.TAILS.forEach((t, i) => { if (memOk(S, 't' + i, 6)) ok.push(i); }); if (!ok.length) return ''; const i = pick(S, ok); memSet(S, 't' + i); return ' ' + TXT.TAILS[i]; }
const HDS = (root && root.NS_HEADS) || (typeof require === 'function' ? (function () { try { return require('./heads.js'); } catch (e) { return null; } })() : null);
function newsCtx(S, e) { const v = e.vip != null ? vipById(S, e.vip) : null; const w = e.war != null && S.wars ? S.wars.find(x => x.id === e.war) : null;
  let pl = typeof e.place === 'string' && e.place ? e.place : ''; if (!pl && e.cell && S.cells) { try { const cc = cell(S, e.cell[0], e.cell[1]); if (cc && cc.poi) pl = poiAt(cc); } catch (x) { pl = ''; } }
  return { P: pl && pl.length < 48 ? pl : '', who: v ? v.name : (e.who || ''), W: w && w.name ? w.name : '' }; }
function newsHead(S, e) {
  const A = e.gangs && e.gangs[0] != null ? gname(e.gangs[0]) : '', B = e.gangs && e.gangs[1] != null ? gname(e.gangs[1]) : '';
  const c = newsCtx(S, e);
  if (e.head) return freshHead(S, HDS ? HDS.head(S, e, A, B, c, e.head) : e.head, e);
  const L = TXT.HEADS && TXT.HEADS[e.title];
  if (L && L.length) { const ok = []; L.forEach((f, i) => { if (memOk(S, 'h' + e.title + i, 10)) ok.push(i); }); const i = ok.length ? pick(S, ok) : ri(S, 0, L.length - 1); memSet(S, 'h' + e.title + i); let h; try { h = L[i](A, B, e); } catch (err) { h = e.title; } return freshHead(S, HDS ? HDS.head(S, e, A, B, c, h) : h, e); }
  return freshHead(S, HDS ? HDS.head(S, e, A, B, c, e.title || 'Eilmeldung') : (e.title || 'Eilmeldung'), e);
}
function newsSub(S, e) { if (!HDS) return ''; const A = e.gangs && e.gangs[0] != null ? gname(e.gangs[0]) : '', B = e.gangs && e.gangs[1] != null ? gname(e.gangs[1]) : ''; return HDS.sub(S, e, A, B, newsCtx(S, e)); }
function newsImg(S, e) { return HDS ? HDS.img(S, e) : null; }
/* ---------- Justiz: Ermittlung → Festnahme → Prozess → Urteil (v0.4) ---------- */
const CASE_ST = { ermittlung: 'Ermittlung', uhaft: 'U-Haft', haft: 'Haft', frei: 'Freispruch', eingestellt: 'Eingestellt', flucht: 'Ausgebrochen', kronzeuge: 'Kronzeuge', tot: 'Tod' };
function notableC(c) { return c && (c.role !== 'mitglied' || tierOf(c.rep) >= 2); }
function crimeFor(S, c) {
  const j = c.job, w = { raub: 2, dealen: 3, kv: 2, mord: 0.4, steuer: 0.3, erpressung: 1.5, waffen: 1, autodieb: 1.5 };
  if (j === 'Dealer') w.dealen += 5; if (j === 'Schläger' || j === 'Türsteher') w.kv += 4; if (j === 'Fahrer') w.autodieb += 4; if (j === 'Waffenhändler' || j === 'Schmuggler') w.waffen += 4; if (j === 'Geldeintreiber') w.erpressung += 4;
  if (c.role !== 'mitglied') { w.steuer += 3; w.erpressung += 2; } if (c.tr.grausam > 70) { w.mord += 1.2; w.kv += 2; } if (c.tr.gier > 70) w.raub += 2;
  const ks = Object.keys(w).filter(k => TXT.CRIMES[k]); let tot = 0; ks.forEach(k => tot += w[k]); let r = rnd(S) * tot; for (const k of ks) { r -= w[k]; if (r <= 0) return k; } return ks[0];
}
/* v1.6: Justiz-Protokoll für die Kacheln „Abgeschlossen“ (Festnahmen, Urteile, Freisprüche, Großrazzien) – eigenständige Kopien, weil alte Akten gelöscht werden */
function jlog(S, k, e) { const J = S.jlog || (S.jlog = { since: S.day, a: [], u: [], f: [], r: [] }); e.d = S.day; J[k].push(e); if (J[k].length > 80) J[k].shift(); return e; }
function jCase(S, k, c, D, extra) { const cop = c.byCopD === S.day && c.byCop != null ? (S.cops || []).find(x => x.id === c.byCop) : null; return Object.assign({ kid: k.id, cid: c.id, nm: fullName(c), rl: c.role, gang: k.gang, gn: k.gang >= 0 && S.gangs[k.gang] ? S.gangs[k.gang].name : 'ohne Gang', was: D.n, wo: k.place || '', cell: k.cell, seit: k.day, ev: Math.round(k.ev), judge: k.judge, lawyer: k.lawyer, wit: k.wit, cop: cop ? copName(cop) : null }, extra || {}); }
function caseLog(S, k, t) { k.log.push({ d: S.day, t }); if (k.log.length > 12) k.log.splice(1, 1); }
function openCase(S, c, crime, cl, o) {
  S.cases = S.cases || []; if (S.cases.some(k => k.cid === c.id && (k.st === 'ermittlung' || k.st === 'uhaft'))) return null;
  const k = { id: S.caseId = (S.caseId || 0) + 1, cid: c.id, gang: c.gang, crime, day: S.day, st: 'ermittlung', ev: (o && o.ev) || ri(S, 12, 32), wit: rnd(S) < 0.55 ? pick(S, TXT.WITNESSES) : null, judge: null, trial: 0, sent: 0, place: cl ? poiAt(cl) : '', cell: cl ? [cl.x, cl.y] : null, log: [], by: o && o.by };
  caseLog(S, k, 'Ermittlungen wegen ' + TXT.CRIMES[crime].n + (k.place ? ' ' + k.place : '') + (k.wit ? '. Zeuge: ' + k.wit : '') + (o && o.why ? '. ' + o.why : '') + '.');
  S.cases.push(k); S.stats.cases = (S.stats.cases || 0) + 1; return k;
}
// v0.9 Vize-System: Ein Anführer im Knast bleibt Anführer. Ein Vize führt kommissarisch und übergibt bei der Entlassung – oder putscht.
function jailBoss(S, g, c, days, why) {
  if (days >= 3) rufHit(S, g, RUFX.bossknast, 'bossknast'); /* v2.3: Boss hinter Gittern */
  c.st = 'knast'; c.until = S.day + days; c.arrests++; c.rep += 4; bio(S, c, 'Festgenommen: ' + why + '. Bleibt aus der Zelle heraus ' + anf(c) + '.'); if (!/Polizistenmord/.test(why || '')) copCredit(S, c, why); jrec(S, c, days, why);
  /* Anführer zählt weiter als Mitglied (Roster: Boss + Führungsriege + Mitglieder) */ if (g.vize && g.vize.boss === c.id) return;
  vizePick(S, g, c, why);
}
function vizePick(S, g, boss, why) {
  if (!g.lts.length) promoteLt(S, g);
  const vs = c => c.tr.loyal * 0.6 + c.tr.charisma * 0.4 + c.rep / 20 + (c.post === 'rh' ? 60 : 0); /* v1.5 (ehem. v1.3: Familie führt kommissarisch (nach der Rechten Hand) */ /* v0.9: Rechte Hand ist erste Wahl als Vize */ const cand = g.lts.map(l => ({ l, c: S.ch[l.cid] })).filter(x => x.c && x.c.st === 'frei').sort((a, b) => vs(b.c) - vs(a.c));
  if (!cand.length) { g.vize = { cid: null, boss: boss.id, since: S.day, bossTr: g.vize ? g.vize.bossTr : Object.assign({}, g.leader.traits) }; return; }
  const v = cand[0].c; const bossTr = g.vize && g.vize.bossTr ? g.vize.bossTr : Object.assign({}, g.leader.traits);
  g.vize = { cid: v.id, boss: boss.id, since: S.day, bossTr, name: v.nick }; g.leader.traits = Object.assign({}, v.tr, { loyal: Math.max(v.tr.loyal, 50) }); S.stats.vize = (S.stats.vize || 0) + 1;
  bio(S, v, 'Führt die ' + gname(g.id) + ' kommissarisch, solange „' + boss.nick + '“ sitzt.'); repAdd(S, v, 25, 'Vize');
  log(S, { text: vary(S, 'vz', ['„' + boss.nick + '“ (' + gname(g.id) + ') sitzt – bleibt aber ' + anf(boss) + '. Vize „' + v.nick + '“ führt die Geschäfte, bis ' + (boss.sex === 'w' ? 'sie' : 'er') + ' wieder draußen ist.', 'Befehle aus der Zelle: ' + gname(g.id) + '-' + anf(boss) + ' „' + boss.nick + '“ ist in Haft. „' + v.nick + '“ übernimmt kommissarisch.', 'Die ' + gname(g.id) + ' ohne ' + anf(boss) + ' auf der Straße: „' + v.nick + '“ ist jetzt Vize. Die Frage ist nur, wie lange ' + (v.sex === 'w' ? 'sie' : 'er') + ' sich mit der zweiten Reihe zufriedengibt.']) + (why ? ' (' + why + ')' : ''), type: 'justiz', color: g.color, gangs: [g.id], cid: boss.id, prio: 2 });
}
function vizeTakeover(S, g, why, coupDone) {
  const vz = S.ch[g.vize.cid], old = S.ch[g.vize.boss]; if (!vz || vz.st === 'tot') { g.vize = null; return; }
  const li = g.lts.findIndex(l => l.cid === vz.id); if (li >= 0) g.lts.splice(li, 1);
  g.leader = { name: fullName(vz), traits: Object.assign({}, vz.tr), since: S.day, cid: vz.id }; g.vize = null; if (GCH) GCH.onSucc(S, g, old ? old.id : null, 'Der Vize übernimmt'); /* v1.5 */
  if (old && old.st !== 'tot') { old.role = 'mitglied'; old.exBoss = g.id; if (old.st === 'frei' && rnd(S) < 0.45) { killChar(S, old, vz, 'nach der Rückkehr aus dem Knast vom eigenen Vize beseitigt'); g.members = Math.max(1, g.members - 1); } else if (old.st === 'frei') { old.gang = -1; bio(S, old, 'Verlässt die ' + gname(g.id) + ' nach dem Machtwechsel.'); g.members = Math.max(1, g.members - 1); } }
  syncWorld(S); S.stats.vizeCoup = (S.stats.vizeCoup || 0) + (coupDone ? 1 : 0);
  log(S, { text: why, type: 'putsch', color: g.color, gangs: [g.id], big: !!coupDone, title: coupDone ? 'Putsch!' : undefined, cid: vz.id, prio: 2, story: coupDone ? 'Als die Tür der JVA aufging, wartete kein schwarzer Wagen. Die Schlösser im Hauptquartier waren längst ausgetauscht.' : undefined });
}
function vizeDaily(S) { alive(S).forEach(g => { const z = g.vize; if (!z) return; const boss = S.ch[z.boss];
  if (!boss || g.leader.cid !== z.boss) { g.vize = null; return; }
  if (boss.st === 'tot') { if (z.cid != null) vizeTakeover(S, g, '„' + boss.nick + '“ stirbt in Haft. Vize „' + (z.name || '?') + '“ wird neue' + (S.ch[z.cid] && S.ch[z.cid].sex === 'w' ? ' Anführerin' : 'r Anführer') + ' der ' + gname(g.id) + '.'); else g.vize = null; return; }
  let vz = z.cid != null ? S.ch[z.cid] : null; if (!vz || vz.st !== 'frei' || vz.gang !== g.id) { if (boss.st === 'knast') vizePick(S, g, boss); vz = g.vize && g.vize.cid != null ? S.ch[g.vize.cid] : null; if (!vz) return; }
  const dur = S.day - g.vize.since;
  if (boss.st === 'frei') { // Entlassung: Übergabe oder Putsch
    const p = clamp((vz.tr.ehrgeiz - vz.tr.loyal) / 140 + dur / 500 + (vz.tr.grausam - 50) / 400, 0.03, 0.55);
    if (rnd(S) < p) { achC(S, vz, 'thron'); vizeTakeover(S, g, 'Putsch nach der Haft: Vize „' + vz.nick + '“ denkt nicht daran, die ' + gname(g.id) + ' an „' + boss.nick + '“ zurückzugeben.', 1); return; }
    g.leader.traits = Object.assign({}, g.vize.bossTr || boss.tr); boss.tr = Object.assign({}, g.leader.traits); g.vize = null; vz.tr.loyal = clamp(vz.tr.loyal + 8, 0, 99); repAdd(S, vz, 15, 'Treue Übergabe'); bio(S, vz, 'Übergibt die Führung an „' + boss.nick + '“ zurück.'); bio(S, boss, 'Zurück aus der Haft – übernimmt die ' + gname(g.id) + ' wieder.'); S.stats.vizeBack = (S.stats.vizeBack || 0) + 1;
    log(S, { text: vary(S, 'vzb', ['„' + boss.nick + '“ ist frei und wieder ' + anf(boss) + ' der ' + gname(g.id) + '. Vize „' + vz.nick + '“ übergibt die Schlüssel – mit einer Umarmung.', 'Übergabe im Hauptquartier: „' + vz.nick + '“ legt die Führung der ' + gname(g.id) + ' zurück in die Hände von „' + boss.nick + '“.']), type: 'info', color: g.color, gangs: [g.id], cid: boss.id, prio: 2 }); return; }
  // Langer Knast: irgendwann will die Gang einen echten Boss
  if (dur > 140 && boss.until - S.day > 60 && rnd(S) < 0.012) { vizeTakeover(S, g, 'Nach ' + dur + ' Tagen ohne ' + anf(boss) + ' auf der Straße machen die ' + gname(g.id) + ' Vize „' + vz.nick + '“ offiziell zum Boss. „' + boss.nick + '“ erfährt es in der Zelle.', 0); return; }
  if (rnd(S) < 0.004 + Math.max(0, vz.tr.ehrgeiz - 70) / 8000) { vizeTakeover(S, g, 'Palastrevolte bei den ' + gname(g.id) + ': Vize „' + vz.nick + '“ erklärt den inhaftierten „' + boss.nick + '“ für abgesetzt.', 1); }
}); }
function jail(S, c, days, why) {
  if (days < 900 && !/Polizistenmord/.test(why || '') && jetEscape(S, c)) return false;
  const g = S.gangs[c.gang];
  if (g && g.alive && g.leader.cid === c.id && days < 900 && PAT && PAT.escape(S, c)) return false; /* v1.3: Tunnelnetz */
  if (g && g.alive && g.leader.cid === c.id) { jailBoss(S, g, c, days, why); return; }
  if (g && c.role === 'kader') { const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1); c.role = 'mitglied'; }
  if (g && g.alive) g.members = Math.max(1, g.members - 1);
  c.st = 'knast'; c.until = S.day + days; c.arrests++; c.rep += 4; bio(S, c, 'Festgenommen: ' + why + '.'); if (!/Polizistenmord/.test(why || '')) copCredit(S, c, why); jrec(S, c, days, why);
}
function crimeDaily(S) {
  S.cases = S.cases || []; const st = S.stats; const tm = S.teller && S.teller.k === 'phoebe' ? 0.8 : 1;
  alive(S).forEach(g => {
    if (rnd(S) > (0.04 + g.members / 900 + g.heat / 1600) * tm) return;
    const cs = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && !S.cases.some(k => k.cid === c.id && (k.st === 'ermittlung' || k.st === 'uhaft'))); if (!cs.length) return;
    let c = pick(S, cs); if (c.role === 'boss' && rnd(S) < 0.75) c = pick(S, cs);
    const crime = crimeFor(S, c), D = TXT.CRIMES[crime]; const mine = owned(S, g.id); const cl = mine.length ? pick(S, mine) : null;
    c.wanted = clamp((c.wanted || 0) + D.sev * 0.5, 0, 5); st.crimes = (st.crimes || 0) + 1;
    const X = mkX(S, c, cl ? cl.q : hqQ(S, g), cl ? poiAt(cl) : undefined);
    if (crime === 'raub' || crime === 'erpressung') { g.money += ri(S, 3, 12) * 1000; cm(S, c, ri(S, 1, 4) * 1000, crime === 'raub' ? 'Beute: Raub' : 'Beute: Erpressung'); }
    const pol = (g.inf && g.inf.polizei || 0) / 140, kom = officialOf(S, g.id, 'kommissar') ? 0.55 : 1, cop = cl ? poiE(cl, 'cop', 1) : 1;
    const pInv = clamp((0.05 + D.sev * 0.05 + (c.wanted || 0) * 0.03 + g.heat / 450) * (S.city.budget || 1) * (1 - pol) * kom * cop * (1 - Math.max(0, ((c.tr && c.tr.paranoia) || 50) - 50) / 250), 0.03, 0.92); /* v1.6: Paranoide sind vorsichtiger – bis zu spürbar seltener im Visier */
    const inv = rnd(S) < pInv;
    if (inv || D.sev >= 3 || notableC(c)) { const tx = vary(S, 'cr' + crime, D.deed)(X); const e = log(S, { text: tx, type: 'verbrechen', color: '#f97316', gangs: [g.id], cid: c.id, cell: cl ? [cl.x, cl.y] : undefined, prio: notableC(c) ? 1 : 0, crime });
      if (inv) { const k = openCase(S, c, crime, cl); if (k) { k.ev0 = e.id; st.casesC = (st.casesC || 0) + 1; } } } /* v2.1: casesC = Ermittlungen direkt aus Straßenverbrechen */
  });
  S.cases.forEach(k => progressCase(S, k));
  // alte Fälle aufräumen
  if (S.cases.length > 80) S.cases = S.cases.filter(k => !(k.st !== 'ermittlung' && k.st !== 'uhaft' && k.st !== 'haft') || S.day - k.day < 60).slice(-80);
  chars(S).forEach(c => { if (c.wanted) c.wanted = Math.max(0, c.wanted - 0.04); });
}
function progressCase(S, k) {
  const c = S.ch[k.cid]; const D = TXT.CRIMES[k.crime]; const st = S.stats;
  if (!c || c.st === 'tot') { if (k.st === 'ermittlung' || k.st === 'uhaft' || k.st === 'haft') { k.st = 'tot'; caseLog(S, k, 'Verfahren eingestellt – der Beschuldigte ist tot.'); } return; }
  const g = S.gangs[c.gang]; const gn = c.gang >= 0 ? gname(c.gang) : 'ohne Gang'; const who = '„' + c.nick + '“ (' + gn + ')';
  if (k.st === 'ermittlung') {
    const cop = g && g.alive ? (officialOf(S, g.id, 'kommissar') ? 0.6 : offHonest(S, 'kommissar') ? 1.2 : 1) * (officialOf(S, g.id, 'staatsanwalt') ? 0.7 : 1) * (1 - (g.inf && g.inf.polizei || 0) / 200) : 1.2;
    k.ev += ri(S, 0, 4) * cop * (k.wit ? 1.25 : 1) * (S.city.budget || 1) + (c.wanted || 0) * 0.4 + (offHonest(S, 'staatsanwalt') && c.role !== 'mitglied' ? 1.5 : 0);
    if (k.wit && g && g.alive && rnd(S) < 0.04 + T(g).grausam / 1400) {
      if (rnd(S) < 0.25 && T(g).grausam > 60) { k.ev = Math.max(0, k.ev - 35); caseLog(S, k, 'Zeuge (' + k.wit + ') tot aufgefunden.'); log(S, { text: vary(S, 'witd', ['Der wichtigste Zeuge gegen ' + who + ' wird tot aufgefunden. Die Polizei spricht von „Einschüchterung mit Todesfolge“.', 'Tragisch: ' + k.wit + ', Zeuge im Fall ' + who + ', stirbt bei einem „Unfall“. Niemand glaubt daran.']), type: 'verbrechen', color: '#ff2e55', gangs: [c.gang], cid: c.id, prio: 1 }); c.wanted = clamp((c.wanted || 0) + 1.5, 0, 5); }
      else { k.ev = Math.max(0, k.ev - 22); caseLog(S, k, 'Zeuge (' + k.wit + ') zieht die Aussage zurück.'); if (notableC(c) || rnd(S) < 0.4) log(S, { text: vary(S, 'witz', ['Zeuge zieht Aussage zurück: Im Fall ' + who + ' will sich ' + k.wit + ' plötzlich an nichts mehr erinnern.', k.wit + ' verweigert die Aussage gegen ' + who + '. Vor der Haustür stand gestern ein schwarzer SUV.', 'Gedächtnislücke: ' + k.wit + ' erkennt ' + who + ' auf einmal nicht mehr wieder.']), type: 'polizei', color: '#7fb0ff', gangs: [c.gang], cid: c.id, prio: 0 }); }
      k.wit = null; }
    if (S.day - k.day > 18 && k.ev < 65) { k.st = 'eingestellt'; st.dropped = (st.dropped || 0) + 1; caseLog(S, k, 'Verfahren mangels Beweisen eingestellt.'); if (notableC(c)) log(S, { text: vary(S, 'einst', ['Ermittlungen gegen ' + who + ' wegen ' + D.n + ' eingestellt – mangels Beweisen.', 'Akte geschlossen: Die Staatsanwaltschaft lässt die Vorwürfe gegen ' + who + ' fallen.']), type: 'polizei', color: '#7fb0ff', gangs: [c.gang], cid: c.id }); return; }
    if (k.ev >= 65 && c.st === 'frei') {
      // Haftbefehl: Die Richterin prüft die Beweislage
      if (S.day - (k.wTry || -9) >= 3) { k.wTry = S.day; const pW = clamp((k.ev - 45) / 45, 0.2, 0.95) * (officialOf(S, k.gang, 'staatsanwalt') ? 0.45 : 1);
        if (rnd(S) > pW) { k.ev -= ri(S, 8, 16); st.warrantFail = (st.warrantFail || 0) + 1; k.wf = (k.wf || 0) + 1; caseLog(S, k, 'Haftbefehl abgelehnt – die Beweise reichen nicht.'); if (notableC(c) && rnd(S) < 0.6) log(S, { text: vary(S, 'hbab', ['Kein Haftbefehl gegen ' + who + ': Die Ermittlungsrichterin hält die Beweise für zu dünn.', 'Rückschlag für die Staatsanwaltschaft: Der Haftbefehl gegen ' + who + ' wird abgelehnt. „Indizien sind keine Beweise.“', who + ' bleibt auf freiem Fuß – die Beweislage reicht nicht für einen Haftbefehl.']), type: 'justiz', color: '#7fb0ff', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: 1, caseId: k.id }); if (k.wf >= 3) { k.st = 'eingestellt'; st.dropped = (st.dropped || 0) + 1; caseLog(S, k, 'Ermittlung eingestellt.'); } return; }
        // Zugriff
        const pC = clamp(0.8 - (officialOf(S, k.gang, 'kommissar') ? 0.3 : 0) - (c.role === 'boss' ? 0.15 : 0), 0.3, 0.9);
        if (rnd(S) > pC) { st.arrestFail = (st.arrestFail || 0) + 1; c.wanted = clamp((c.wanted || 0) + 1, 0, 5); caseLog(S, k, 'Zugriff gescheitert – ' + (c.sex === 'w' ? 'sie' : 'er') + ' war gewarnt.'); if (notableC(c)) log(S, { text: vary(S, 'zgf', ['Zugriff gescheitert: Als das SEK die Tür von ' + who + ' aufbricht, ist die Wohnung leer. Der Kaffee ist noch warm.', who + ' entwischt der Polizei über die Dächer. Jemand muss gewarnt haben.']), type: 'justiz', color: '#7fb0ff', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: 1, caseId: k.id }); return; }
      } else return;
      k.st = 'uhaft'; k.trial = S.day + ri(S, 3, 6); k.judge = pick(S, TXT.JUDGES); k.lawyer = pick(S, TXT.LAWYERS); st.arrests = (st.arrests || 0) + 1;
      const big = c.role !== 'mitglied' || tierOf(c.rep) >= 3 || k.crime === 'mord' && tierOf(c.rep) >= 2;
      const wasRole = c.role;
      const bg0 = c.gang >= 0 ? S.gangs[c.gang] : null; if (c.role === 'boss' && bg0 && bg0.alive && bg0.money > 40000 && rnd(S) < 0.6) { const bail = 25000 + Math.round(bg0.money * 0.05); bg0.money -= bail; led(S, bg0, 'Kaution für ' + anf(c), -bail); k.bail = 1; caseLog(S, k, 'Festnahme – gegen ' + bail.toLocaleString('de-DE') + ' $ Kaution bis zum Prozess auf freiem Fuß.'); bio(S, c, 'Kommt gegen Kaution frei.'); S.stats.bail = (S.stats.bail || 0) + 1; } else
      jail(S, c, 999, D.n); if (!k.bail) caseLog(S, k, 'Festnahme. Untersuchungshaft. Prozess an Tag ' + k.trial + ' vor ' + k.judge + '.'); c.wanted = 0; jlog(S, 'a', jCase(S, k, c, D, { ur: k.bail ? 'Gegen Kaution frei bis zum Prozess an Tag ' + k.trial : 'Untersuchungshaft, Prozess an Tag ' + k.trial + ' vor ' + k.judge }));
      const tx = vary(S, 'fest', [
        'Festnahme: ' + who + ' wird ' + (k.place || 'auf offener Straße') + ' wegen ' + D.n + ' verhaftet. Prozess in wenigen Tagen.',
        'Handschellen klicken: ' + who + ' sitzt wegen ' + D.n + ' in U-Haft.' + (k.wit ? ' Belastet wird ' + (c.sex === 'w' ? 'sie' : 'er') + ' von ' + k.wit + '.' : ''),
        'Zugriff im Morgengrauen: Ein SEK holt ' + who + ' aus dem Bett. Vorwurf: ' + D.n + '.',
        'Die Polizei nimmt ' + who + ' fest. ' + k.lawyer + ' übernimmt die Verteidigung.',
        who + ' wird bei einer Verkehrskontrolle erkannt und wegen ' + D.n + ' festgenommen. Schlechter Tag.',
        'Nach ' + (S.day - k.day) + ' Tagen Ermittlung: Haftbefehl gegen ' + who + ' wegen ' + D.n + ' vollstreckt.']);
      log(S, { text: tx, type: 'justiz', color: '#3b82f6', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: 2, big: big && wasRole !== 'mitglied', title: 'Festnahme', who: fullName(c), story: big ? 'Für die ' + gn + ' ist das ein harter Schlag. ' + k.lawyer + ' kündigt an, „jede Lücke in der Beweiskette“ zu finden.' : undefined, caseId: k.id });
      }
    return;
  }
  if (k.st === 'uhaft' && S.day >= k.trial) {
    if (k.ev < 72 && rnd(S) < (82 - k.ev) / 60) { k.st = 'eingestellt'; c.until = S.day; st.chargeFail = (st.chargeFail || 0) + 1; caseLog(S, k, 'Anklage nicht zugelassen (Beweise ' + Math.round(k.ev) + ' von 100). Freilassung.');
      log(S, { text: vary(S, 'anf', ['Die Anklage gegen ' + who + ' platzt: Das Gericht lässt sie wegen zu dünner Beweise nicht zu. Freilassung noch heute.', 'Ermittlungspanne: Beweismittel im Fall ' + who + ' sind unbrauchbar. Die Staatsanwaltschaft zieht die Anklage zurück.', who + ' kommt aus der U-Haft frei – ' + k.judge + ' sieht keinen hinreichenden Tatverdacht.']), type: 'justiz', color: '#3cff8f', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: notableC(c) ? 2 : 1, title: 'Anklage geplatzt', caseId: k.id }); return; }
    st.trials = (st.trials || 0) + 1;
    const gg = S.gangs[k.gang]; const bribed = gg && gg.alive && officialOf(S, gg.id, 'richterin');
    const lawyer = gg && gg.alive && ((gg.biz || []).some(b => b.k === 'kanzlei') || owned(S, gg.id).some(x => x.poi && (x.poi.k === 'kanzlei_fv' || x.poi.k === 'kanzlei'))) ? 0.18 : 0;
    const conv = clamp(k.ev / 100 + 0.12 - lawyer + (k.crown ? 0.25 : 0) - (c.role === 'boss' ? 0.18 : 0), 0.1, 0.95);
    if (bribed && rnd(S) < 0.7) { k.st = 'frei'; st.acq = (st.acq || 0) + 1; st.bribed = (st.bribed || 0) + 1; c.until = S.day; caseLog(S, k, 'Freispruch durch ' + k.judge + '. Die Presse spricht von Bestechung.'); jlog(S, 'f', jCase(S, k, c, D, { ur: 'Freispruch durch ' + k.judge + ' – die Presse spricht von Bestechung' }));
      log(S, { text: vary(S, 'frb', ['Skandal im Gericht: ' + k.judge + ' spricht ' + who + ' trotz erdrückender Beweise frei.', 'Freispruch für ' + who + '. Im Saal fragt jemand laut, wie viel ' + k.judge + ' dafür bekommen hat.', who + ' verlässt das Gericht als freier Mensch. ' + k.judge + ' wirkt auffallend entspannt.']), type: 'justiz', color: '#ffc23d', gangs: gg ? [gg.id] : [], cid: c.id, prio: 2, big: notableC(c) || c.exBoss != null, title: 'Freispruch', who: fullName(c), story: 'Die Staatsanwaltschaft kündigt Revision an. Auf der Straße weiß jeder: Wer die richtige Richterin hat, braucht keinen guten Anwalt.', caseId: k.id });
      if (gg) gg.heat = clamp(gg.heat + 8, 0, 100); return; }
    if (rnd(S) < conv) {
      let days = ri(S, D.days[0], D.days[1]); if (lawyer) days = Math.round(days * 0.8); if (bribed) days = Math.ceil(days / 2); else if (offHonest(S, 'richterin')) days = Math.round(days * 1.2); if (officialOf(S, k.gang, 'gefaengnis')) days = Math.round(days * 0.8);
      if (c.st !== 'knast') jail(S, c, days, D.n); k.st = 'haft'; k.sent = days; c.until = S.day + days; st.conv = (st.conv || 0) + 1; caseLog(S, k, 'Urteil: ' + days + ' Tage Haft wegen ' + D.n + ' (' + k.judge + ').'); jlog(S, 'u', jCase(S, k, c, D, { ur: days + ' Tage Haft', days })); bio(S, c, 'Verurteilt: ' + days + ' Tage Haft wegen ' + D.n + '.');
      log(S, { text: vary(S, 'urt', ['Urteil: ' + who + ' muss wegen ' + D.n + ' für ' + days + ' Tage ins Gefängnis.', k.judge + ' verurteilt ' + who + ' zu ' + days + ' Tagen Haft. ' + D.n + ', kein Zweifel.', 'Schuldig! ' + who + ' bekommt ' + days + ' Tage. ' + k.lawyer + ' kündigt Berufung an.', 'Der Hammer fällt: ' + days + ' Tage JVA für ' + who + '. Die Gang verlässt den Saal ohne ein Wort.']), type: 'justiz', color: '#3b82f6', gangs: gg ? [gg.id] : [], cid: c.id, prio: notableC(c) ? 2 : 1, big: (c.exBoss != null || tierOf(c.rep) >= 3) && days >= 40, title: 'Urteil', who: fullName(c), caseId: k.id });
    } else { k.st = 'frei'; c.until = S.day; st.acq = (st.acq || 0) + 1; caseLog(S, k, 'Freispruch mangels Beweisen.'); jlog(S, 'f', jCase(S, k, c, D, { ur: 'Freispruch mangels Beweisen' + (k.lawyer ? ' (Verteidigung: ' + k.lawyer + ')' : '') }));
      log(S, { text: vary(S, 'frm', ['Freispruch mangels Beweisen: ' + who + ' ist wieder draußen. ' + k.lawyer + ' grinst in die Kameras.', 'Die Anklage gegen ' + who + ' bricht zusammen – Freispruch.', 'Zu wenig Beweise: ' + k.judge + ' muss ' + who + ' laufen lassen.']), type: 'justiz', color: '#3cff8f', gangs: gg ? [gg.id] : [], cid: c.id, prio: 1, title: 'Freispruch', who: fullName(c), caseId: k.id }); }
    return;
  }
  if (k.st === 'haft') {
    if (c.st !== 'knast') { k.st = 'entlassen'; caseLog(S, k, 'Entlassen.'); c.lastOut = S.day; return; }
    if (c.until <= S.day + 1) { k.st = 'entlassen'; caseLog(S, k, 'Haft verbüßt.'); c.lastOut = S.day + 1; return; }
    const gg = S.gangs[c.gang]; const rich = gg && gg.alive && gg.money > 120000 ? 0.002 : 0;
    if (rnd(S) < (0.0025 + rich + (c.role !== 'mitglied' || c.exBoss != null ? 0.002 : 0)) * (gg && officialOf(S, gg.id, 'gefaengnis') ? 4 : offHonest(S, 'gefaengnis') ? 0.4 : 1)) {
      k.st = 'flucht'; c.until = S.day; c.wanted = 5; c.escaped = 1; c._esc = S.day; st.escapes = (st.escapes || 0) + 1; caseLog(S, k, 'Ausbruch aus der JVA.'); bio(S, c, 'Bricht aus der JVA aus.');
      log(S, { text: vary(S, 'ausb', [who + ' bricht aus der JVA aus! Ein Bettlaken, eine Feile und viel Geduld.', 'Ausbruch: ' + who + ' entkommt beim Transport ins Krankenhaus. Ein Motorrad wartete schon.', 'Leere Zelle: ' + who + ' ist weg. Der Wärter schwört, er habe nur kurz geblinzelt.', 'Hubschrauber über der JVA! ' + who + ' klettert an einer Strickleiter in die Freiheit.']), type: 'justiz', color: '#ff7a1a', gangs: gg ? [gg.id] : [], cid: c.id, prio: 2, big: notableC(c) || c.exBoss != null, title: 'Ausbruch!', who: fullName(c), caseId: k.id, story: 'Die Polizei hat eine Großfahndung ausgerufen. Wer ' + c.nick + ' versteckt, macht sich strafbar – und verdient vermutlich gut daran.' });
      return; }
    const boss = gg && gg.alive ? S.ch[gg.leader.cid] : null;
    if (boss && boss.id !== c.id && c.tr.loyal < 38 && c.until - S.day > 30 && rnd(S) < 0.012) {
      k.st = 'kronzeuge'; st.crown = (st.crown || 0) + 1; c.until = S.day + 2; caseLog(S, k, 'Wird Kronzeuge gegen „' + boss.nick + '“.'); bio(S, c, 'Wird Kronzeuge gegen „' + boss.nick + '“.');
      const nk = openCase(S, boss, rnd(S) < 0.5 ? 'steuer' : 'mord', null, { ev: 48, why: 'Kronzeuge: „' + c.nick + '“' }); if (nk) nk.crown = 1;
      T(gg).paranoia = clamp(T(gg).paranoia + 10, 0, 99); gg.beliefs.mole = clamp(gg.beliefs.mole + 0.4, 0, 1);
      c.gang = -1; c.role = 'mitglied'; c.rev = null; c.crownVs = boss.id;
      log(S, { text: vary(S, 'krz', ['„' + c.nick + '“ packt aus: Als Kronzeuge belastet ' + (c.sex === 'w' ? 'sie' : 'er') + ' ' + (boss.sex === 'w' ? 'die eigene Anführerin' : 'den eigenen Anführer') + ' „' + boss.nick + '“ (' + gname(gg.id) + ').', 'Verrat hinter Gittern: „' + c.nick + '“ tauscht Strafrabatt gegen die Akten der ' + gname(gg.id) + '.', 'Die Staatsanwaltschaft hat einen Kronzeugen: „' + c.nick + '“. Ziel: „' + boss.nick + '“, Anführer der ' + gname(gg.id) + '.']), type: 'justiz', color: '#ff3ea5', gangs: [gg.id], cid: c.id, prio: 2, big: true, title: 'Kronzeuge', who: fullName(c), story: 'Im Zeugenschutzprogramm gibt es keine Namen, nur Nummern. Die ' + gname(gg.id) + ' haben ein Kopfgeld ausgesetzt, das offiziell niemand kennt.', caseId: k.id });
      if (rnd(S) < 0.35 + T(gg).grausam / 300) { c.rev = null; const kk = pickActor(S, gg.id); killChar(S, c, kk, 'als Kronzeuge zum Schweigen gebracht'); if (kk) log(S, { text: 'Der Kronzeuge „' + c.nick + '“ wird vor dem Zeugenschutz-Haus erschossen. Die ' + gname(gg.id) + ' schweigen.', type: 'verbrechen', color: '#ff2e55', gangs: [gg.id], cid: c.id, prio: 2 }); if (nk) nk.ev -= 30; }
    }
  }
}
/* ---------- KI-Abwägung sichtbar machen ---------- */
function muse(S, g, opts, chosen) {
  if (opts.length < 3 || !memOk(S, 'ki' + g.id, 6) || !memOk(S, 'kiall', 1) || rnd(S) > 0.16) return;
  memSet(S, 'ki' + g.id); memSet(S, 'kiall');
  const top = opts.slice(0, 3); const sum = top.reduce((s, o) => s + Math.max(0.01, o.score), 0);
  const pc = top.map(o => Math.round(Math.max(0.01, o.score) / sum * 100)); pc[0] += 100 - pc.reduce((a, b) => a + b, 0);
  const B = '„' + (S.ch[g.leader.cid] ? S.ch[g.leader.cid].nick : g.leader.name) + '“ (' + gname(g.id) + ')';
  const ch = chosen || top[0];
  /* t54u: Abwägungen nicht mehr im Ticker – nur ein kurzer Eintrag „Entschied: …“ in der Gang-Ansicht (ohne Balken). Das Ergebnis meldet der Ticker, wenn es wirklich passiert. */
  void B; void pc; const L = g.dlog || (g.dlog = []); L.push({ d: S.day, t: 'Entschied: ' + ch.label }); if (L.length > 6) L.shift(); S.stats.muse = (S.stats.muse || 0) + 1;
}
/* ---------- Entscheidungen für den Spieler (v0.4) ---------- */
function lead(S, g) { return S.ch[g.leader.cid]; }
function freeOf(S, gid, f) { return chars(S).filter(c => c.gang === gid && c.st === 'frei' && (!f || f(c))); }
function promoteTo(S, c, g) { // Charakter wird Teil der Führungsriege (Bezirkschef) in g
  if (S.gangs.some(x => x.alive && x.leader.cid === c.id)) return false;
  const old = S.gangs[c.gang]; if (old && old.alive && old.id !== g.id) { const i = old.lts.findIndex(l => l.cid === c.id); if (i >= 0) old.lts.splice(i, 1); old.members = Math.max(1, old.members - 1); }
  c.role = 'mitglied'; joinGang(S, c, g, 'Seitenwechsel'); c.role = 'kader'; g.lts.push({ name: c.nick, loyal: c.tr.loyal, ehrgeiz: c.tr.ehrgeiz, cid: c.id });
}
const DEC = {
  /* v0.9 t47u: Trauer um einen toten Promi der Gang (Kette nach vipKill) */
  promi_trauer: { t: 'Trauer um einen Promi', icon: 'flower-2', chain: 1, gen(S, x) { if (!x) return null; const v = vipById(S, x.v), g = S.gangs[x.g]; if (!v || !g || !g.alive) return null; const k = x.kg != null && S.gangs[x.kg] && S.gangs[x.kg].alive ? x.kg : null;
      return { g: g.id, b: k, vip: v.id, pn: (lead(S, g) || {}).nick ? '„' + lead(S, g).nick + '“' : null, txt: 'Die ' + gname(g.id) + ' trauern um ' + vipTyp(v) + ' ' + v.name + (k != null ? ' – ermordet im Krieg mit den ' + gname(k) : ' – ' + v.dhow) + '. Wie verabschiedet sich die Gang?' }; },
    opts: [
      { l: 'Großes Begräbnis', d: '−25.000 $, Ansehen und Gang-Respekt steigen, Fans vergessen das nicht.', f(S, x) { const g = S.gangs[x.g], v = vipById(S, x.vip); if (!g || !g.alive) return 'Zu spät.'; g.money -= 25000; led(S, g, 'Begräbnis für ' + (v ? v.name : 'einen Promi'), -25000, true); g.respect = clamp(g.respect + 4, 0, 100); g.ruf = (g.ruf || 0) + 12; chars(S).filter(c => c.gang === g.id && c.st === 'frei').forEach(c => { c.tr.loyal = clamp((c.tr.loyal || 50) + 2, 0, 100); }); return 'Weiße Limousinen, ein Meer aus Blumen, die halbe Stadt am Friedhof. Die ' + gname(g.id) + ' verabschieden ' + (v ? v.name : 'ihren Star') + ' wie eine Legende.'; } },
      { l: 'Rache schwören', d: 'Groll gegen die Täter, Krieg wird wahrscheinlicher.', f(S, x) { const g = S.gangs[x.g], v = vipById(S, x.vip); if (!g || !g.alive) return 'Zu spät.'; if (x.b == null || !S.gangs[x.b].alive) { g.respect = clamp(g.respect + 1, 0, 100); return 'Es gibt niemanden, an dem man sich rächen könnte. Die Wut bleibt.'; } addTen(S, g.id, x.b, 20); S.rel[g.id][x.b].op = clamp(S.rel[g.id][x.b].op - 15, -100, 100); grv(S, g.id, x.b, 'promi', 'Rache für ' + (v ? v.name : 'einen Promi'), 20);
          if (!warBetween(S, g.id, x.b) && rnd(S) < 0.5) { const w = startWar(S, g.id, x.b, 'Rache für ' + (v ? v.name : 'einen Promi'), 2, [], { story: 'Am offenen Grab schwört der Anführer der ' + gname(g.id) + ' Rache. Noch in derselben Nacht brennen die ersten Autos der ' + gname(x.b) + '.' }); if (w) w.rk = 'promi'; return 'Am Grab wird Rache geschworen – und die ' + gname(g.id) + ' erklären den ' + gname(x.b) + ' den Krieg.'; }
          const w = warBetween(S, g.id, x.b); if (w && w.lvl < 3) escalate(S, w, w.lvl + 1, 'Rache für ' + (v ? v.name : 'einen Promi')); return 'Am Grab wird Rache geschworen. Die ' + gname(x.b) + ' wissen, was kommt.'; } },
      { l: 'Still gedenken', d: 'Eine Mahnwache im Revier. Keine Eskalation.', def: 1, f(S, x) { const g = S.gangs[x.g], v = vipById(S, x.vip); if (!g || !g.alive) return 'Zu spät.'; g.respect = clamp(g.respect + 1, 0, 100); g.heat = clamp(g.heat - 3, 0, 100); return 'Kerzen, ein Wandbild, eine Schweigeminute im Revier der ' + gname(g.id) + '. ' + (v ? v.name : 'Der Star') + ' bleibt unvergessen.'; } }] },
  ueberlaeufer: { t: 'Überläufer', icon: 'user-x', gen(S) {
      for (const g of shuffle(S, alive(S).slice())) { const lt = g.lts.map(l => S.ch[l.cid]).filter(c => c && c.st === 'frei' && c.tr.loyal < 50)[0]; if (!lt) continue;
        const h = alive(S).filter(o => o.id !== g.id && S.rel[o.id][g.id].op < 0).sort((a, b) => strength(b) - strength(a))[0]; if (!h) continue;
        const nk = '„' + lt.nick + '“'; return { c: lt.id, g: g.id, h: h.id, ol: [['Fluchtwagen stellen', nk + ' wechselt zu den ' + gname(h.id) + '. Spannung steigt.'], ['An den Anführer verraten', 'Der Anführer rechnet ab. Die Gang wird paranoider.'], ['Ignorieren', 'Vielleicht versucht es ' + nk + ' allein.']], /* v2.3: echter Name statt „Nick“ */ txt: roleTitle(S, lt) + ' „' + lt.nick + '“ (' + gname(g.id) + ') hat genug. Über einen Mittelsmann lässt ' + er(lt) + ' fragen, ob du einen Wechsel zu den ' + gname(h.id) + ' einfädelst.' }; } return null; },
    opts: [
      { l: 'Fluchtwagen stellen', d: 'Der Überläufer wechselt zu den Rivalen. Spannung steigt.', f(S, x) { const c = S.ch[x.c], g = S.gangs[x.g], h = S.gangs[x.h]; if (!c || c.st !== 'frei' || !g.alive || !h.alive) return 'Zu spät – die Lage hat sich geändert.'; promoteTo(S, c, h); addTen(S, g.id, h.id, 18); S.rel[g.id][h.id].op = clamp(S.rel[g.id][h.id].op - 25, -100, 100); return '„' + c.nick + '“ läuft mitten in der Nacht zu den ' + gname(h.id) + ' über. Bei den ' + gname(g.id) + ' tobt der Anführer.'; } },
      { l: 'An den Anführer verraten', d: 'Der Anführer rechnet ab. Die Gang wird paranoider.', f(S, x) { const c = S.ch[x.c], g = S.gangs[x.g]; if (!c || c.st !== 'frei' || !g.alive) return 'Zu spät.'; const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1); g.members = Math.max(1, g.members - 1); c.role = 'mitglied'; killChar(S, c, lead(S, g), 'vom eigenen Anführer als Verräter hingerichtet'); T(g).paranoia = clamp(T(g).paranoia + 8, 0, 99); return 'Der Anführer der ' + gname(g.id) + ' erfährt von den Plänen. „' + c.nick + '“ wird nie wieder gesehen.'; } },
      { l: 'Ignorieren', d: 'Vielleicht versucht er es allein.', def: 1, f(S, x) { if (rnd(S) < 0.5) return DEC.ueberlaeufer.opts[0].f(S, x); return 'Ohne Hilfe traut sich niemand. Alles bleibt, wie es ist.'; } }] },
  zeuge: { t: 'Zeuge', icon: 'eye', gen(S) {
      const k = shuffle(S, (S.cases || []).filter(k => k.st === 'ermittlung' && k.wit && notableC(S.ch[k.cid])))[0]; if (!k) return null; const c = S.ch[k.cid];
      return { k: k.id, txt: k.wit + ' will gegen „' + c.nick + '“ (' + gname(c.gang) + ') aussagen – ' + TXT.CRIMES[k.crime].n + '. Die Gang sucht schon nach der Adresse.' }; },
    opts: [
      { l: 'Zeugen schützen', d: 'Beweise +30. Eine Festnahme wird wahrscheinlich.', f(S, x) { const k = (S.cases || []).find(z => z.id === x.k); if (!k || k.st !== 'ermittlung') return 'Der Fall ist schon weiter.'; k.ev += 30; caseLog(S, k, 'Zeuge unter Schutz gestellt.'); return 'Ein anonymer Hinweis bringt die Polizei dazu, den Zeugen in eine sichere Wohnung zu bringen.'; } },
      { l: 'Der Gang die Adresse stecken', d: 'Beweise -40. Risiko: Du fällst auf.', f(S, x) { const k = (S.cases || []).find(z => z.id === x.k); if (!k) return 'Zu spät.'; k.ev = Math.max(0, k.ev - 40); k.wit = null; caseLog(S, k, 'Zeuge eingeschüchtert.'); if (rnd(S) < 0.3) expose(S); return 'Am nächsten Morgen kann sich der Zeuge an nichts mehr erinnern.'; } },
      { l: 'Ignorieren', d: 'Die Dinge nehmen ihren Lauf.', def: 1, f() { return 'Du hältst dich raus.'; } }] },
  hochzeit: { t: 'Hochzeit', icon: 'heart', gen(S) {
      const al = alive(S); for (const a of shuffle(S, al.slice())) for (const b of al) { if (a.id >= b.id || warBetween(S, a.id, b.id) || S.rel[a.id][b.id].op < 5) continue; const p = marriagePair(S, a, b); if (p) return { a: a.id, b: b.id, c1: p[0].id, c2: p[1].id, txt: 'Die Familien von „' + p[0].nick + '“ (' + gname(a.id) + ') und „' + p[1].nick + '“ (' + gname(b.id) + ') planen eine Hochzeit. Aus Rivalen könnten Verbündete werden.' }; } return null; },
    opts: [
      { l: 'Hochzeit segnen', d: 'Die Gangs rücken zusammen (Bündnis-Stufe +1).', f(S, x) { return marry(S, x.a, x.b, S.ch[x.c1], S.ch[x.c2]) ? 'Die Hochzeit findet statt. Du hast sogar Blumen geschickt – anonym.' : 'Die Hochzeit platzt trotzdem.'; } },
      { l: 'Skandal streuen', d: 'Die Hochzeit platzt, Spannung +15.', f(S, x) { addTen(S, x.a, x.b, 15); S.rel[x.a][x.b].op -= 20; S.rel[x.b][x.a].op -= 20; return 'Fotos einer Affäre tauchen auf. Die Hochzeit ist abgesagt, beide Familien fühlen sich beleidigt.'; } },
      { l: 'Ignorieren', d: 'Wahrscheinlich wird geheiratet.', def: 1, f(S, x) { if (rnd(S) < 0.6) { marry(S, x.a, x.b, S.ch[x.c1], S.ch[x.c2]); return 'Ohne dein Zutun: Es wird geheiratet.'; } return 'Am Ende scheitert alles an der Sitzordnung.'; } }] },
  geisel: { t: 'Geiselnahme', icon: 'lock', gen(S) {
      const h = (S.hostages || []).find(z => !z.done && !z.asked); if (!h) return null; h.asked = 1; const c = S.ch[h.cid];
      return { h: h.id, txt: '„' + c.nick + '“ (' + gname(h.from) + ') ist in der Gewalt der ' + gname(h.by) + '. Lösegeld: ' + h.ransom.toLocaleString('de-DE') + ' $. Du kennst das Versteck.' }; },
    opts: [
      { l: 'Lösegeld vermitteln', d: 'Die Geisel kommt frei, das Geld wechselt den Besitzer.', f(S, x) { const h = (S.hostages || []).find(z => z.id === x.h); return h && !h.done ? endHostage(S, h, 'geld') : 'Zu spät.'; } },
      { l: 'Befreiung anstoßen', d: 'Rettung offen – sonst stirbt die Geisel.', f(S, x) { const h = (S.hostages || []).find(z => z.id === x.h); if (!h || h.done) return 'Zu spät.'; return endHostage(S, h, rnd(S) < 0.55 ? 'rettung' : 'tot'); } },
      { l: 'Ignorieren', d: 'Die Gangs regeln das selbst.', def: 1, f() { return 'Du schaust zu.'; } }] },
  waffenschiff: { t: 'Waffenschiff', icon: 'ship', gen(S) {
      const al = alive(S); if (al.length < 3) return null; const [a, b] = shuffle(S, al.slice()); return { a: a.id, b: b.id, n: ri(S, 14, 30), txt: 'Ein Frachter mit ' + 'Waffen liegt heute Nacht am Containerterminal. Niemand weiß davon – außer dir. Wem gibst du den Tipp?' }; },
    opts: [
      { l: 'Tipp an Gang A', d: '+Waffen für Gang A', f(S, x) { const g = S.gangs[x.a]; if (!g.alive) return 'Zu spät.'; g.weapons += x.n; return 'Die ' + gname(g.id) + ' räumen den Frachter leer: +' + x.n + ' Waffen.'; } },
      { l: 'Tipp an Gang B', d: '+Waffen für Gang B', f(S, x) { const g = S.gangs[x.b]; if (!g.alive) return 'Zu spät.'; g.weapons += x.n; return 'Die ' + gname(g.id) + ' räumen den Frachter leer: +' + x.n + ' Waffen.'; } },
      { l: 'Polizei informieren', d: 'Die Stadt wird ruhiger, die Polizei bekommt mehr Budget.', def: 1, f(S) { S.city.budget = Math.min(1.5, (S.city.budget || 1) + 0.15); S.city.budgetUntil = S.day + 10; return 'Der Zoll beschlagnahmt die Ladung. Der Polizeipräsident posiert vor den Kisten.'; } }] },
  journalistin: { t: 'Enthüllung', icon: 'newspaper', gen(S) {
      const g = alive(S).slice().sort((a, b) => strength(b) - strength(a))[ri(S, 0, 2)]; if (!g) return null; const b = lead(S, g); if (!b || b.st !== 'frei') return null;
      return { g: g.id, c: b.id, txt: 'Eine Investigativ-Journalistin recherchiert über „' + b.nick + '“, den Anführer der ' + gname(g.id) + '. Ihr fehlt nur noch ein Dokument – und du hast es.' }; },
    opts: [
      { l: 'Material zuspielen', d: 'Ermittlung gegen den Anführer (Beweise 50).', f(S, x) { const b = S.ch[x.c]; if (!b || b.st !== 'frei') return 'Zu spät.'; openCase(S, b, 'steuer', null, { ev: 50, why: 'Enthüllungsbericht' }); S.gangs[x.g].heat = clamp(S.gangs[x.g].heat + 15, 0, 100); return 'Der Artikel erscheint auf Seite 1. Die Staatsanwaltschaft leitet Ermittlungen ein.'; } },
      { l: 'Den Anführer warnen', d: 'Die Gang schuldet dir etwas (Hitze -15, Meinung zu Spitzeln sinkt).', f(S, x) { const g = S.gangs[x.g]; g.heat = clamp(g.heat - 15, 0, 100); T(g).paranoia = clamp(T(g).paranoia + 5, 0, 99); return 'Die Journalistin verlässt die Stadt überstürzt. Ihr Laptop bleibt verschwunden.'; } },
      { l: 'Ignorieren', d: 'Gut möglich, dass der Artikel trotzdem.', def: 1, f(S, x) { if (rnd(S) < 0.4) { S.gangs[x.g].heat = clamp(S.gangs[x.g].heat + 20, 0, 100); return 'Der Artikel erscheint – auch ohne dich. Hitze für die ' + gname(x.g) + '.'; } return 'Der Artikel verschwindet in der Schublade.'; } }] },
  putschplan: { t: 'Putschpläne', icon: 'crown', gen(S) {
      for (const g of shuffle(S, alive(S).slice())) { const l = g.lts.filter(l => (l.pressure || 0) > 25).sort((a, b) => b.pressure - a.pressure)[0]; if (l && S.ch[l.cid] && S.ch[l.cid].st === 'frei' && S.day - g.leader.since > 8) return { g: g.id, lt: l.cid, txt: ltT(S, l) + ' „' + l.name + '“ plant, den Anführer der ' + gname(g.id) + ' zu stürzen. Mit deiner Hilfe hätte ' + er(S.ch[l.cid]) + ' bessere Chancen.' }; } return null; },
    opts: [
      { l: 'Putsch unterstützen', d: 'Putsch jetzt, Erfolgschance deutlich höher.', f(S, x) { const g = S.gangs[x.g]; const lt = g.lts.find(l => l.cid === x.lt); if (!g.alive || !lt) return 'Zu spät.'; coup(S, g, lt, 0.25); return 'Du lieferst Waffen, Schlüssel und den Dienstplan der Leibwächter.'; } },
      { l: 'Den Anführer warnen', d: 'Der Verschwörer muss fliehen.', f(S, x) { const g = S.gangs[x.g]; const i = g.lts.findIndex(l => l.cid === x.lt); if (!g.alive || i < 0) return 'Zu spät.'; g.lts.splice(i, 1); fate(S, x.lt, 'flucht', { how: 'Flieht, als der Putschplan auffliegt.' }); T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99); return 'Der Anführer lässt die Türen bewachen. Der Verschwörer flieht in letzter Sekunde.'; } },
      { l: 'Ignorieren', d: 'Abwarten.', def: 1, f() { return 'Du wartest ab.'; } }] },
  ausbruch: { t: 'Ausbruchsplan', icon: 'lock-open', gen(S) {
      const k = shuffle(S, (S.cases || []).filter(k => k.st === 'haft' && S.ch[k.cid] && S.ch[k.cid].st === 'knast' && S.ch[k.cid].until - S.day > 15 && notableC(S.ch[k.cid])))[0]; if (!k) return null; const c = S.ch[k.cid];
      return { k: k.id, c: c.id, txt: '„' + c.nick + '“ (' + (c.gang >= 0 && S.gangs[c.gang] ? gname(c.gang) : 'ohne Gang') + ') sitzt noch ' + (c.until - S.day) + ' Tage. Im Gefängnis wird ein Ausbruch geplant. Du könntest helfen – oder ihn verraten.' }; },
    opts: [
      { l: 'Beim Ausbruch helfen', d: 'Die Person kommt frei und wird zur Fahndung ausgeschrieben.', f(S, x) { const c = S.ch[x.c]; const k = (S.cases || []).find(z => z.id === x.k); if (!c || c.st !== 'knast' || !k) return 'Zu spät.'; k.st = 'flucht'; c.until = S.day; c.wanted = 5; c.escaped = 1; c._esc = S.day; S.stats.escapes = (S.stats.escapes || 0) + 1; caseLog(S, k, 'Ausbruch mit Hilfe von außen.'); log(S, { text: 'Ausbruch: „' + c.nick + '“ entkommt aus der JVA – ein Wäschewagen, ein falscher Ausweis, ein Fluchtauto.', type: 'justiz', color: '#ff7a1a', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, big: true, title: 'Ausbruch!', who: fullName(c) }); return 'Der Plan funktioniert.'; } },
      { l: 'Plan verraten', d: '+30 Tage Haft für die Person.', f(S, x) { const c = S.ch[x.c]; if (!c || c.st !== 'knast') return 'Zu spät.'; c.until += 30; c.tr.loyal = clamp(c.tr.loyal - 10, 5, 99); return 'Die Wärter finden den Tunnel. 30 Tage mehr – und ein neuer Feind im Knast.'; } },
      { l: 'Ignorieren', d: 'Eher unwahrscheinlich, aber der Ausbruch kann trotzdem.', def: 1, f(S, x) { if (rnd(S) < 0.25) return DEC.ausbruch.opts[0].f(S, x); return 'Der Plan scheitert an einem Hund.'; } }] },
  gipfel: { t: 'Friedensgipfel', icon: 'handshake', gen(S) {
      const w = shuffle(S, activeWars(S).filter(w => S.day - w.start > 6))[0]; if (!w) return null; return { w: w.id, txt: 'Im ' + w.name + ' bitten Mütter beider Seiten um einen Gipfel. Ein neutraler Ort fehlt. Du könntest einen anbieten – oder den Gipfel platzen lassen.' }; },
    opts: [
      { l: 'Gipfel ermöglichen', d: 'Verhandlungen werden wahrscheinlich.', f(S, x) { const w = warById(S, x.w); if (!w || w.result) return 'Der Krieg ist schon vorbei.'; w.med = S.day + 4; addTen(S, w.a, w.b, -15); return 'Im Hinterzimmer eines Teehauses setzen sich die Unterhändler an einen Tisch.'; } },
      { l: 'Gipfel sabotieren', d: 'Der Krieg eskaliert.', f(S, x) { const w = warById(S, x.w); if (!w || w.result) return 'Zu spät.'; addTen(S, w.a, w.b, 20); if (w.lvl < 4) escalate(S, w, w.lvl + 1, 'Sabotierter Friedensgipfel'); return 'Kurz vor dem Gipfel fallen Schüsse. Jede Seite beschuldigt die andere.'; } },
      { l: 'Ignorieren', d: 'Alles bleibt offen.', def: 1, f() { return 'Der Gipfel kommt nie zustande.'; } }] },
  labor: { t: 'Drogenlabor', icon: 'flask-conical', gen(S) {
      const al = alive(S); if (al.length < 2) return null; const c = pick(S, S.cells.filter(x => capturable(x) && x.owner >= 0 && x.type !== 'bruecke')); if (!c) return null; const o = S.gangs[c.owner]; const r = al.filter(g => g.id !== o.id); if (!r.length) return null; const b = pick(S, r);
      return { x: c.x, y: c.y, a: o.id, b: b.id, txt: 'Unter ' + poiName(c) + ' (' + c.q + ') wurde ein Drogenlabor gebaut. Die ' + gname(o.id) + ' wissen nichts davon – die ' + gname(b.id) + ' würden viel dafür zahlen.' }; },
    opts: [
      { l: 'Labor den Besitzern zeigen', d: 'Block bringt 4 Tage dreifach Geld.', f(S, x) { const c = cell(S, x.x, x.y); c.drug = S.day + 4; return 'Die Gang übernimmt das Labor. Das Geld fließt.'; } },
      { l: 'An die Rivalen verkaufen', d: 'Die Rivalen greifen den Block an (Spannung +20).', f(S, x) { addTen(S, x.a, x.b, 20); return 'Die Rivalen wollen das Labor um jeden Preis.'; } },
      { l: 'Hochgehen lassen', d: 'Labor zerstört, Viertel beruhigt sich.', def: 1, f(S, x) { const c = cell(S, x.x, x.y); S.mood[c.q] = clamp(moodOf(S, c.q) + 4, 0, 100); fx(S, 'boom', c.x, c.y, '#ff7a1a'); return 'Eine Explosion um drei Uhr nachts. Niemand wird verletzt, das Labor ist Geschichte.'; } }] },
  buergermeister: { t: 'Bürgermeisterin', icon: 'landmark', gen(S) { return activeWars(S).length || S.day % 3 ? { txt: 'Die Bürgermeisterin will vor der Wahl Ruhe. Ihr Büro schlägt einen Deal vor: ein großes Stadtfest – oder sie lässt die Polizei von der Leine.' } : null; },
    opts: [
      { l: 'Stadtfest ausrufen', d: '3 Tage Stadtfest: keine Kämpfe, mehr Pakte.', f(S) { S.city.festival = S.day + 3; return 'Lampions in der ganzen Stadt. Die Gangs halten still – vorerst.'; } },
      { l: 'Polizei von der Leine lassen', d: 'Polizei-Budget deutlich höher für 12 Tage.', f(S) { S.city.budget = 1.4; S.city.budgetUntil = S.day + 12; return 'Hundertschaften auf den Straßen. Die Gangs ziehen die Köpfe ein.'; } },
      { l: 'Ignorieren', d: 'Nichts passiert.', def: 1, f() { return 'Die Bürgermeisterin wartet vergeblich auf eine Antwort.'; } }] },
  kopfgeld: { t: 'Kopfgeld', icon: 'crosshair', gen(S) {
      const c = shuffle(S, chars(S).filter(c => c.st === 'frei' && c.gang >= 0 && c.wanted >= 3.5))[0]; if (!c) return null; return { c: c.id, txt: '„' + c.nick + '“ (' + gname(c.gang) + ') steht ganz oben auf der Fahndungsliste (' + Math.round(c.wanted) + ' Sterne). Ein Informant weiß, wo ' + er(c) + ' sich versteckt.' }; },
    opts: [
      { l: 'An die Polizei verraten', d: 'Ermittlung mit hohen Beweisen.', f(S, x) { const c = S.ch[x.c]; if (!c || c.st !== 'frei') return 'Zu spät.'; const k = openCase(S, c, 'mord', null, { ev: 55, why: 'Hinweis eines Informanten' }); if (k) k.ev = Math.max(k.ev, 55); return 'Die Polizei hat jetzt eine Adresse.'; } },
      { l: 'Der Gang einen Tipp geben', d: 'Die Person taucht unter (Fahndung sinkt).', f(S, x) { const c = S.ch[x.c]; if (!c) return 'Zu spät.'; c.wanted = Math.max(0, c.wanted - 2.5); return '„' + c.nick + '“ wechselt das Versteck.'; } },
      { l: 'Ignorieren', d: '', def: 1, f() { return 'Du behältst die Adresse für dich.'; } }] },
};
/* ---------- v0.5: 50+ weitere Entscheidungen (überraschend, moralisch, komisch, mit Folgeketten) ---------- */
function dTwo(S) { const al = shuffle(S, alive(S).slice()); return al.length >= 2 ? [al[0], al[1]] : null; }
function dPoi(S, pred) { const cs = S.cells.filter(c => c.poi && capturable(c) && (!pred || pred(c))); return cs.length ? pick(S, cs) : null; }
function dPoiK(S, keys, own) { return dPoi(S, c => keys.includes(c.poi.k) && (!own || c.owner >= 0)); }
function dH(g, v) { if (g) g.heat = clamp(g.heat + v, 0, 100); }
function dR(g, v) { if (g) g.respect = clamp(g.respect + v, 0, 100); }
function dM(S, q, v) { if (q) S.mood[q] = clamp(moodOf(S, q) + v, 0, 100); }
function dSold(S, g, f) { if (!g) return null; return pick(S, freeOf(S, g.id, c => c.role === 'mitglied' && (!f || f(c)))) || null; }
function dCult(S, cu) { return alive(S).find(g => g.cult === cu); }
function dG(S, i) { const g = S.gangs[i]; return g && g.alive ? g : null; }
function dCase(S, c, crime, ev, why) { if (!c || c.st !== 'frei') return null; const k0 = (S.cases || []).find(k => k.cid === c.id && k.st === 'ermittlung'); if (k0) { k0.ev += ev; caseLog(S, k0, why); return k0; } return openCase(S, c, crime, null, { ev, why }); }
function dWho(c) { return '„' + c.nick + '“ (' + gname(c.gang) + ')'; }
function dCell(c) { return c ? { x: c.x, y: c.y } : {}; }
function dTake(g, v) { if (g) g.money -= Math.min(Math.max(0, g.money), v); }
function lt0(S, g) { const l = g.lts.length ? S.ch[pick(S, g.lts).cid] : null; return l && l.st === 'frei' ? l : dSold(S, g); }
const DEC2 = {
  lotto: { t: 'Lottoglück', icon: 'sparkles', gen(S) { const g = pick(S, alive(S)); const c = dSold(S, g); if (!c) return null; const sum = ri(S, 8, 25) * 100000;
      return { g: g.id, c: c.id, sum, txt: 'Unglaublich: ' + dWho(c) + ' hat im Lotto ' + sum.toLocaleString('de-DE') + ' $ gewonnen. Noch weiß es niemand in der Gang – außer dir. Am Telefon zittert die Stimme.' }; },
    opts: [
      { l: 'Rat: Teile mit der Gang', d: 'Die Gang wird reicher, der Anführer vertraut dem Glückspilz.', f(S, x) { const g = dG(S, x.g), c = S.ch[x.c]; if (!g || !c || c.st !== 'frei') return 'Zu spät.'; g.money += Math.round(x.sum * 0.4); c.tr.loyal = clamp(c.tr.loyal + 15, 0, 99); repAdd(S, c, 20, 'Lotto'); return '„' + c.nick + '“ legt den Scheck auf den Tisch des Anführers. Großes Fest, großes Vertrauen.'; } },
      { l: 'Rat: Hau ab, ganz weit', d: 'Ein Mitglied weniger – aber vielleicht hört man wieder voneinander.', f(S, x) { const g = dG(S, x.g), c = S.ch[x.c]; if (!g || !c || c.st !== 'frei') return 'Zu spät.'; fate(S, c.id, 'flucht', { how: 'Setzt sich mit dem Lottogewinn nach Übersee ab.' }); g.members = Math.max(1, g.members - 1); chainDec(S, 'lotto2', ri(S, 5, 9), { c: c.id, g: g.id }); return 'Ein Flug nach Rio, ein neuer Name. Die ' + gname(g.id) + ' suchen vergeblich.'; } },
      { l: 'Ignorieren', d: 'Mal sehen, ob das Geheimnis hält.', def: 1, f(S, x) { const g = dG(S, x.g), c = S.ch[x.c]; if (!g || !c) return 'Zu spät.'; if (rnd(S) < 0.5) { if (c.st === 'frei') injure(S, c, ri(S, 4, 9), 'Von der eigenen Gang abgestraft'); g.money += Math.round(x.sum * 0.7); return 'Das Geheimnis hält nicht. Die Gang nimmt sich den Gewinn – mit Nachdruck.'; } cm(S, c, x.sum, 'Heimlicher Gewinn'); cm(S, c, -Math.round(x.sum * 0.35), 'Eigentumswohnung'); return '„' + c.nick + '“ kauft heimlich eine Eigentumswohnung. Niemand merkt etwas. Noch nicht.'; } }] },
  lotto2: { chain: 1, t: 'Postkarte aus Rio', icon: 'sun', gen(S, d) { if (!d) return null; const c = S.ch[d.c]; const g = dG(S, d.g); if (!c || !g) return null; return { g: g.id, c: c.id, txt: 'Eine Postkarte aus Rio, adressiert an dich: „' + c.nick + '“ will zurückkommen und der alten Gang einen Teil des Gewinns schenken – als Entschuldigung. Die ' + gname(g.id) + ' halten den Glückspilz für tot.' }; },
    opts: [
      { l: 'Rückkehr vermitteln', d: 'Die Gang bekommt Geld und einen reuigen Heimkehrer.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 60000; dR(g, 2); return 'Ein Koffer voller Dollar und ein braun gebrannter Heimkehrer. Der Anführer lacht zum ersten Mal seit Wochen.'; } },
      { l: 'Rat: Bleib in Rio', d: 'Nichts passiert – außer Sonne.', def: 1, f() { return 'Am Strand von Ipanema hebt jemand ein Glas auf dich.'; } }] },
  tiger: { t: 'Tiger entlaufen', icon: 'bone', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const b = lead(S, g); if (!b) return null; const c = dPoi(S, x => x.q === 'Villenhügel') || dPoi(S);
      return { g: g.id, c: b.id, ...dCell(c), txt: 'Der zahme Tiger „Sultan“ von ' + anfD(b) + ' ' + dWho(b) + ' ist aus der Villa entwischt und schläft gerade auf einem Spielplatz am Villenhügel. Die Polizei weiß noch nicht, wem er gehört.' }; },
    opts: [
      { l: 'Den Zoo anrufen', d: 'Tiger gerettet, Hitze für den Anführer (+12).', f(S, x) { dH(dG(S, x.g), 12); dM(S, 'Villenhügel', 5); return 'Ein Tierarzt mit Betäubungsgewehr, ein Kinderchor applaudiert. Die Zeitung fragt, wer in dieser Stadt Tiger hält.'; } },
      { l: 'Dem Anführer Bescheid geben', d: 'Der Anführer ist dir dankbar – die Gang wird ruhiger.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; T(g).paranoia = clamp(T(g).paranoia - 6, 0, 99); dR(g, 2); return 'Drei Männer in Anzügen tragen „Sultan“ in einen Kühltransporter. Der Anführer schickt dir Pralinen.'; } },
      { l: 'Ignorieren', d: 'Der Tiger macht, was Tiger machen.', def: 1, f(S, x) { dM(S, 'Villenhügel', -6); dH(dG(S, x.g), 6); return '„Sultan“ frisst die Koi eines Bankiers und wird zur Stadtlegende. Niemand traut sich mehr nachts in den Park.'; } }] },
  kinderfest: { t: 'Kinderfest', icon: 'party-popper', gen(S) { const g = pick(S, alive(S).filter(g => g.money > 40000)); if (!g) return null; const q = hqQ(S, g); return { g: g.id, q, txt: 'Die ' + gname(g.id) + ' wollen ' + inQ(q) + ' ein riesiges Kinderfest sponsern – Hüpfburg, Zuckerwatte, Feuerwerk. Bezahlt wird mit Geld, über das niemand reden will.' }; },
    opts: [
      { l: 'Fest unterstützen', d: 'Stimmung +10, Ansehen der Gang +4, Hitze −5.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money -= 25000; dR(g, 4); dH(g, -5); dM(S, x.q, 10); return 'Ein perfekter Sonntag. Die Kinder lieben „die netten Onkel“.'; } },
      { l: 'Presse auf das Geld hetzen', d: 'Hitze +12, Ansehen −3.', f(S, x) { const g = dG(S, x.g); dH(g, 12); dR(g, -3); return '„Blutgeld-Hüpfburg“, titelt der Kurier. Das Fest findet trotzdem statt – mit Polizei am Eingang.'; } },
      { l: 'Ignorieren', d: 'Das Fest findet statt.', def: 1, f(S, x) { dM(S, x.q, 6); dR(dG(S, x.g), 2); return 'Zuckerwatte und Böller. Niemand fragt nach dem Geld.'; } }] },
  koffer: { t: 'Der Koffer', icon: 'briefcase', gen(S) { const g = pick(S, alive(S).filter(g => g.money > 30000)); if (!g) return null; return { g: g.id, txt: 'Taxifahrer Bogdan findet auf seiner Rückbank einen Koffer mit 250.000 $. Der Fahrgast trug ein Tattoo der ' + gname(g.id) + '. Bogdan ruft dich an – er hat Angst.' }; },
    opts: [
      { l: 'Zurückgeben lassen', d: 'Die Gang ist beeindruckt von Bogdans Ehrlichkeit.', f(S, x) { dR(dG(S, x.g), 1); return 'Bogdan stellt den Koffer vor das Clubhaus. Am nächsten Tag hat sein Taxi neue Reifen – geschenkt.'; } },
      { l: 'Zur Polizei bringen', d: 'Die Gang verliert 250.000 $ – und sucht den Finder.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dTake(g, 250000); dH(g, 10); return 'Die Asservatenkammer freut sich. Die ' + gname(g.id) + ' nicht.'; } },
      { l: 'Bogdan soll ihn behalten', d: 'Bogdan wird reich. Und gejagt.', def: 1, f(S, x) { chainDec(S, 'koffer2', ri(S, 2, 4), { g: x.g }); return 'Bogdan verschwindet mit dem Koffer. Sein Taxi steht verlassen am Bahnhof.'; } }] },
  koffer2: { chain: 1, t: 'Wo ist Bogdan?', icon: 'search', gen(S, d) { const g = d && dG(S, d.g); if (!g) return null; return { g: g.id, txt: 'Die ' + gname(g.id) + ' durchkämmen die Stadt nach Bogdan und dem Koffer. Er versteckt sich im Keller seiner Schwester – und du bist der Einzige, der davon weiß.' }; },
    opts: [
      { l: 'Bogdan außer Landes bringen', d: 'Bogdan ist sicher, die Gang wütend (Paranoia +8).', f(S, x) { const g = dG(S, x.g); if (g) T(g).paranoia = clamp(T(g).paranoia + 8, 0, 99); return 'Ein Fischkutter, eine Nacht auf See. Bogdan schickt später eine Karte aus Lissabon.'; } },
      { l: 'Bogdan verraten', d: 'Die Gang bekommt ihr Geld zurück.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 200000; dM(S, hqQ(S, g), -4); return 'Bogdan fährt wieder Taxi – mit zwei Gipsarmen. Vom Geld fehlt kein Schein.'; } },
      { l: 'Ignorieren', d: 'Das Schicksal entscheidet.', def: 1, f(S, x) { const g = dG(S, x.g); if (g && rnd(S) < 0.5) { g.money += 150000; return 'Sie finden ihn. Den Rest der Geschichte erzählt man sich nur flüsternd.'; } return 'Bogdan bleibt verschwunden. Manche sagen, er fährt jetzt Taxi in Lissabon.'; } }] },
  maulwurf: { t: 'Junger Polizist', icon: 'user', gen(S) { const g = pick(S, alive(S).filter(g => strength(g) > 30)); if (!g) return null; return { g: g.id, txt: 'Polizeianwärter Tim will sich undercover bei den ' + gname(g.id) + ' einschleusen. Er ist mutig, naiv – und du könntest ihm helfen oder ihn auffliegen lassen.' }; },
    opts: [
      { l: 'Tim helfen', d: 'Beweise gegen den Anführer steigen. Folgen später.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; const b = lead(S, g); if (b) dCase(S, b, crimeFor(S, b), 20, 'Verdeckter Ermittler eingeschleust.'); chainDec(S, 'maulwurf2', ri(S, 4, 7), { g: g.id }); return 'Tim bekommt eine Legende, eine Lederjacke und deine Telefonnummer.'; } },
      { l: 'Tim auffliegen lassen', d: 'Die Gang wird paranoider, Tim kommt mit dem Schrecken davon.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; T(g).paranoia = clamp(T(g).paranoia + 10, 0, 99); g.beliefs.mole = clamp(g.beliefs.mole + 0.3, 0, 1); return 'Tim wird am ersten Abend enttarnt und in Unterhosen auf der Autobahnbrücke ausgesetzt.'; } },
      { l: 'Ignorieren', d: 'Tim versucht es allein.', def: 1, f(S, x) { const g = dG(S, x.g); const b = g && lead(S, g); if (b && rnd(S) < 0.4) { dCase(S, b, crimeFor(S, b), 10, 'Hinweise eines Undercover-Polizisten.'); return 'Tim schlägt sich erstaunlich gut.'; } return 'Tim gibt nach drei Tagen auf. Die Lederjacke war zu eng.'; } }] },
  maulwurf2: { chain: 1, t: 'Tim in Gefahr', icon: 'siren', gen(S, d) { const g = d && dG(S, d.g); if (!g) return null; return { g: g.id, txt: 'Nachricht von Tim, nachts um drei: „Sie ahnen was. Ich brauche einen Ausweg – oder ich ziehe es durch und hole mir die Buchhaltung der ' + gname(g.id) + '.“' }; },
    opts: [
      { l: 'Rausholen', d: 'Tim ist sicher. Eine Razzia wird wahrscheinlicher.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.raidBonus = (g.raidBonus || 0) + 0.08; return 'Ein Streifenwagen „verhaftet“ Tim vor dem Clubhaus. Er ist in Sicherheit.'; } },
      { l: 'Durchziehen', d: 'Münzwurf: Beweise +35 gegen den Anführer. Sonst ist Tim tot.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; if (rnd(S) < 0.5) { dCase(S, lead(S, g), 'steuer', 35, 'Buchhaltung der Gang sichergestellt.'); return 'Tim kopiert die Festplatte und verschwindet. Die Staatsanwaltschaft jubelt.'; } dH(g, 25); dM(S, hqQ(S, g), -6); return 'Tims Leiche wird im Hafenbecken gefunden. Die ganze Polizei trägt Trauerflor – und Wut.'; } },
      { l: 'Ignorieren', d: 'Tim entscheidet selbst.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.raidBonus = (g.raidBonus || 0) + 0.03; return 'Tim taucht ab. Seine Notizen landen anonym bei der Polizei.'; } }] },
  pizza: { t: 'Pizzakrieg', icon: 'utensils', gen(S) { const p = dTwo(S); if (!p) return null; return { a: p[0].id, b: p[1].id, txt: 'Zwei Pizzerien – eine gehört den ' + gname(p[0].id) + ', eine den ' + gname(p[1].id) + ' – streiten öffentlich, wer die beste Pizza der Stadt backt. Es fliegen Teigklumpen und Beleidigungen.' }; },
    opts: [
      { l: 'Großes Pizza-Duell organisieren', d: 'Spannung −10, Stimmung steigt.', f(S, x) { addTen(S, x.a, x.b, -10); QUARTER_LIST.forEach(q => dM(S, q, 1)); return 'Live im Lokalfernsehen. Unentschieden – beide Pizzen sind „sensationell“. Die Anführer schütteln sich die mehligen Hände.'; } },
      { l: 'Ofen von Gang A sabotieren', d: 'Spannung +15 zwischen A und B.', f(S, x) { addTen(S, x.a, x.b, 15); return 'Ein Rauchmelder, ein Feuerwehreinsatz, ein Verdacht. Aus dem Pizzastreit wird ein Krieg der Blicke.'; } },
      { l: 'Ignorieren', d: 'Teig ist Teig.', def: 1, f(S, x) { addTen(S, x.a, x.b, 4); return 'Der Streit geht weiter – in den sozialen Medien.'; } }] },
  katze: { t: 'Mausi ist weg', icon: 'search', gen(S) { const p = dTwo(S); if (!p) return null; const b = lead(S, p[0]); if (!b) return null; return { a: p[0].id, b: p[1].id, c: b.id, txt: 'Die Lieblingskatze „Mausi“ von ' + anfD(b) + ' ' + dWho(b) + ' ist verschwunden. Die halbe Gang sucht das Viertel ab. Du weißt: Sie sitzt im Lagerhaus der ' + gname(p[1].id) + '.' }; },
    opts: [
      { l: 'Mausi zurückbringen', d: 'Der Anführer ist gerührt. Paranoia −8.', f(S, x) { const g = dG(S, x.a); if (!g) return 'Zu spät.'; T(g).paranoia = clamp(T(g).paranoia - 8, 0, 99); return 'Mausi schnurrt, der Anführer weint. Am Abend gibt es Freibier im ganzen Viertel.'; } },
      { l: 'Verraten, wo Mausi ist', d: 'Spannung zwischen A und B +20.', f(S, x) { addTen(S, x.a, x.b, 20); return '„Katzenentführer!“ Die ' + gname(x.a) + ' sehen Rot. Die ' + gname(x.b) + ' schwören, die Katze sei von allein gekommen.'; } },
      { l: 'Ignorieren', d: 'Katzen kommen immer zurück.', def: 1, f() { return 'Drei Tage später sitzt Mausi wieder vor der Villa. Dicker als vorher.'; } }] },
  wandbild: { t: 'Das Wandbild', icon: 'pen-tool', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const b = lead(S, g); if (!b) return null; const c = dPoi(S, x => x.owner === g.id) || dPoi(S); return { g: g.id, c: b.id, ...dCell(c), txt: 'Eine Street-Art-Künstlerin hat über Nacht ein zehn Meter hohes Wandbild ' + (c ? poiAt(c) : 'in der Stadt') + ' gemalt: ' + anf(b) + ' ' + dWho(b) + ' als Clown. Die halbe Stadt lacht – die Gang nicht.' }; },
    opts: [
      { l: 'Die Künstlerin verstecken', d: 'Stimmung +, Ansehen der Gang −4.', f(S, x) { dR(dG(S, x.g), -4); QUARTER_LIST.forEach(q => dM(S, q, 0.5)); return 'Die Künstlerin malt jetzt in Paris. Das Bild wird zur Touristenattraktion.'; } },
      { l: 'Der Gang den Namen geben', d: 'Die Gang rächt sich. Hitze +8, Stimmung −6.', f(S, x) { const g = dG(S, x.g); dH(g, 8); dM(S, g ? hqQ(S, g) : null, -6); return 'Das Bild wird übermalt, die Künstlerin liegt im Krankenhaus. Die Stadt hat einen Grund mehr, die Gang zu hassen.'; } },
      { l: 'Ignorieren', d: 'Kunst ist frei.', def: 1, f(S, x) { dR(dG(S, x.g), -2); return 'Das Wandbild bleibt drei Wochen, dann wäscht es der Regen ab.'; } }] },
  erbe: { t: 'Das Erbe', icon: 'cake', gen(S) { const p = dTwo(S); if (!p) return null; const c = dPoi(S, x => x.owner < 0) || dPoi(S); if (!c) return null; return { a: p[0].id, b: p[1].id, ...dCell(c), q: c.q, txt: 'Oma Hertha ist gestorben und hinterlässt ' + poiName(c) + ' (' + c.q + '). Kein Testament – aber die ' + gname(p[0].id) + ' und die ' + gname(p[1].id) + ' behaupten beide, sie habe es ihnen versprochen.' }; },
    opts: [
      { l: 'Gang A bekommt es', d: 'Block geht an A, Spannung +10.', f(S, x) { const c = cell(S, x.x, x.y); const g = dG(S, x.a); if (!g || !c || !capturable(c)) return 'Zu spät.'; c.owner = g.id; addTen(S, x.a, x.b, 10); syncWorld(S); return 'Ein Notar mit zitternden Händen bestätigt die Übergabe.'; } },
      { l: 'Gang B bekommt es', d: 'Block geht an B, Spannung +10.', f(S, x) { const c = cell(S, x.x, x.y); const g = dG(S, x.b); if (!g || !c || !capturable(c)) return 'Zu spät.'; c.owner = g.id; addTen(S, x.a, x.b, 10); syncWorld(S); return 'Die ' + gname(g.id) + ' feiern mit Omas Rezeptbuch.'; } },
      { l: 'An die Nachbarschaft', d: 'Stimmung +8. Beide Gangs gehen leer aus.', def: 1, f(S, x) { dM(S, x.q, 8); return 'Die Nachbarn gründen eine Genossenschaft. Omas Streuselkuchen lebt weiter.'; } }] },
  doktor: { t: 'Der Hinterhof-Doktor', icon: 'bandage', gen(S) { const g = pick(S, alive(S).filter(g => chars(S).some(c => c.gang === g.id && c.st === 'verletzt'))); if (!g) return null; return { g: g.id, txt: 'Dr. Petrow, früher Chirurg, flickt in einem Hinterzimmer verletzte Mitglieder der ' + gname(g.id) + ' zusammen. Die Polizei will seinen Namen. Und du hast ihn.' }; },
    opts: [
      { l: 'Den Doktor schützen', d: 'Verletzte der Gang werden schneller gesund.', f(S, x) { let n = 0; chars(S).forEach(c => { if (c.gang === x.g && c.st === 'verletzt') { c.until = Math.min(c.until, S.day + 1); n++; } }); return 'Dr. Petrow arbeitet weiter. ' + n + ' Patienten sind bald wieder auf den Beinen.'; } },
      { l: 'Den Namen verraten', d: 'Der Doktor wird verhaftet, die Gang sucht den Verräter.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dH(g, 8); T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99); return 'Dr. Petrow wird in Handschellen abgeführt. Im Hinterzimmer finden sie Blutkonserven und Morphium.'; } },
      { l: 'Ignorieren', d: 'Alles bleibt, wie es ist.', def: 1, f() { return 'Der Doktor näht weiter. Für Bargeld, ohne Fragen.'; } }] },
  wettbetrug: { t: 'Geschobener Kampf', icon: 'dumbbell', gen(S) { const p = dTwo(S); if (!p) return null; const c = dPoiK(S, ['boxhalle', 'boxclub', 'boxgym', 'stadion']); return { a: p[0].id, b: p[1].id, ...dCell(c), txt: 'Der Boxkampf heute Abend ist geschoben: Die ' + gname(p[0].id) + ' haben den Favoriten gekauft. Die Wettbüros der ' + gname(p[1].id) + ' würden ein Vermögen verlieren.' }; },
    opts: [
      { l: 'Die Wettbüros warnen', d: 'Gang A verliert ihren Einsatz, Spannung +12.', f(S, x) { dTake(dG(S, x.a), 40000); addTen(S, x.a, x.b, 12); return 'Die Quoten kippen in letzter Minute. Der Favorit fällt trotzdem – in der dritten Runde, sehr theatralisch.'; } },
      { l: 'Den Boxer umstimmen', d: 'Er gewinnt doch. Gang A tobt, Gang B lacht.', f(S, x) { const a = dG(S, x.a); dTake(a, 60000); dR(a, -3); addTen(S, x.a, x.b, 6); return 'Der Favorit schlägt in Runde eins k. o. – und reist am nächsten Morgen ab. Für immer.'; } },
      { l: 'Ignorieren', d: 'Gang A verdient groß.', def: 1, f(S, x) { const a = dG(S, x.a); if (a) a.money += 50000; dTake(dG(S, x.b), 50000); return 'Der Favorit geht in Runde vier zu Boden. Ein sehr leiser Schlag.'; } }] },
  stromklau: { t: 'Strom-Plantage', icon: 'zap', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const c = dPoi(S, x => x.owner === g.id); if (!c) return null; return { g: g.id, ...dCell(c), q: c.q, txt: 'Unter ' + poiName(c) + ' (' + c.q + ') zapfen die ' + gname(g.id) + ' das Stromnetz für eine riesige Hanfplantage an. Die Zähler drehen durch.' }; },
    opts: [
      { l: 'Den Stadtwerken melden', d: 'Hitze +12, Razzia wahrscheinlicher.', f(S, x) { const g = dG(S, x.g); dH(g, 12); if (g) g.raidBonus = (g.raidBonus || 0) + 0.03; return 'Techniker mit Stirnlampen finden 400 Pflanzen und ein sehr glückliches Kaninchen.'; } },
      { l: 'Laufen lassen', d: 'Die Gang verdient, aber ein Kabelbrand droht.', f(S, x) { const g = dG(S, x.g); if (g) g.money += 20000; if (rnd(S) < 0.4) { dH(g, 8); return 'Um 23:12 Uhr brennt der Verteilerkasten. Die Feuerwehr findet mehr als nur Kabel – Hitze +8.'; } return 'Die Ernte ist gut. Die Zähler laufen heiß, sonst nichts.'; } },
      { l: 'Ignorieren', d: 'Wird schon halten.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 12000; return 'Die Plantage wächst und wächst.'; } }] },
  rapper: { t: 'Diss-Track', icon: 'mic', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const r = pick(S, CELEBS); return { g: g.id, r, txt: r + ' veröffentlicht einen Diss-Track gegen die ' + gname(g.id) + '. Zwei Millionen Klicks in einer Nacht. Der Anführer hat das Lied gehört – mehrmals.' }; },
    opts: [
      { l: 'Den Star beschützen', d: 'Ansehen der Gang −4.', f(S, x) { dR(dG(S, x.g), -4); return x.r + ' bekommt Bodyguards und einen Platz-1-Hit.'; } },
      { l: 'Ein Feature einfädeln', d: 'Statt Krieg: Kollabo. Ansehen +5, Geld +15.000 $.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dR(g, 5); g.money += 15000; return 'Der Remix läuft in jedem Club: ' + x.r + ' feat. die ' + gname(g.id) + '. Die Polizei versteht die Welt nicht mehr.'; } },
      { l: 'Ignorieren', d: 'Die Gang regelt das.', def: 1, f(S, x) { dH(dG(S, x.g), 8); return 'Bei ' + x.r + ' fliegt nachts ein Ziegelstein durchs Fenster. Der nächste Track wird noch härter.'; } }] },
  abriss: { t: 'Abrissbagger', icon: 'construction', gen(S) { const c = dPoiK(S, ['plattenbau', 'jugendzentrum', 'garagenhof', 'kiosk']) || dPoi(S, x => x.q === 'Nordblock'); if (!c) return null; const g = c.owner >= 0 ? dG(S, c.owner) : pick(S, alive(S)); if (!g) return null;
      return { g: g.id, ...dCell(c), q: c.q, txt: 'Ein Investor will ' + poiName(c) + ' (' + c.q + ') abreißen und Luxuslofts bauen. Die Mieter protestieren. Die ' + gname(g.id) + ' bieten ihnen „Schutz“ an – gegen Gebühr.' }; },
    opts: [
      { l: 'Den Mietern helfen', d: 'Stimmung +8, die Gang wird zur Heldin des Viertels.', f(S, x) { dM(S, x.q, 8); dR(dG(S, x.g), 3); return 'Der Investor zieht sich zurück. Auf dem Hof grillt die Gang mit den Mietern.'; } },
      { l: 'Den Investor unterstützen', d: 'Gang +20.000 $, Stimmung −8.', f(S, x) { const g = dG(S, x.g); if (g) g.money += 20000; dM(S, x.q, -8); return 'Die Bagger rollen an. Die Gang kassiert die Umzugsprämie.'; } },
      { l: 'Ignorieren', d: 'Der Protest verpufft.', def: 1, f(S, x) { dM(S, x.q, -3); return 'Die Bagger kommen erst im Frühling.'; } }] },
};
Object.assign(DEC2, {
  falschgeld: { t: 'Falschgeld', icon: 'banknote', gen(S) { const g = pick(S, alive(S)); if (!g) return null; return { g: g.id, txt: 'Im ganzen Viertel tauchen perfekte 100-Dollar-Blüten auf. Die Spur führt zu einer Druckerei der ' + gname(g.id) + '. Du hast den Beweis in der Tasche.' }; },
    opts: [
      { l: 'Polizei informieren', d: 'Ermittlung gegen die Führungsriege (Beweise 35).', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dCase(S, lt0(S, g), 'steuer', 35, 'Falschgeld-Druckerei entdeckt.'); dH(g, 10); return 'Die Druckerei wird versiegelt. Die Druckplatten sind schon weg.'; } },
      { l: 'Die Gang warnen', d: 'Die Gang räumt auf, Hitze −8.', f(S, x) { dH(dG(S, x.g), -8); return 'Als die Polizei kommt, findet sie nur eine Druckerei für Hochzeitskarten.'; } },
      { l: 'Ignorieren', d: 'Die Blüten verbreiten sich weiter.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 25000; dH(g, 5); QUARTER_LIST.forEach(q => dM(S, q, -0.5)); return 'Bald zahlt die halbe Stadt mit Blüten. Die Kioske nehmen nur noch Karte.'; } }] },
  spielschuld: { t: 'Spielschulden', icon: 'dice-5', gen(S) { const p = dTwo(S); if (!p) return null; const c = dSold(S, p[0]); if (!c) return null; return { a: p[0].id, b: p[1].id, c: c.id, txt: dWho(c) + ' hat beim Pokern 80.000 $ an die ' + gname(p[1].id) + ' verloren. Die wollen ihr Geld – oder einen Finger.' }; },
    opts: [
      { l: 'Schulden anonym begleichen', d: 'Spannung −5. Jemand schuldet dir etwas.', f(S, x) { addTen(S, x.a, x.b, -5); const c = S.ch[x.c]; return 'Ein Umschlag ohne Absender. Die Schuld ist getilgt – und „' + (c ? c.nick : '?') + '“ fragt sich, wer der Engel war.'; } },
      { l: 'Seitenwechsel anbieten', d: 'Die Schulden werden bei Gang B abgearbeitet.', f(S, x) { const c = S.ch[x.c], b = dG(S, x.b); if (!c || c.st !== 'frei' || !b || c.role !== 'mitglied') return 'Zu spät.'; const old = S.gangs[c.gang]; if (old) old.members = Math.max(1, old.members - 1); joinGang(S, c, b, 'Spielschulden'); addTen(S, x.a, x.b, 10); return '„' + c.nick + '“ trägt jetzt die Farben der ' + gname(b.id) + '. Die alte Gang spricht von Verrat.'; } },
      { l: 'Ignorieren', d: 'Gang B treibt die Schulden ein.', def: 1, f(S, x) { const c = S.ch[x.c]; if (c && c.st === 'frei') injure(S, c, ri(S, 4, 10), 'Schulden mit Gewalt eingetrieben'); addTen(S, x.a, x.b, 12); return 'Ein Hinterhof, ein Baseballschläger. Die Schuld ist bezahlt, die Feindschaft beginnt.'; } }] },
  tunnel: { t: 'Der alte Tunnel', icon: 'train-front', gen(S) { const p = dTwo(S); if (!p) return null; return { a: p[0].id, b: p[1].id, txt: 'Bauarbeiter finden einen vergessenen Schmugglertunnel unter dem Fluss – aus der Zeit der Prohibition. Wer ihn hat, bringt Ware unbemerkt von Nord nach Süd.' }; },
    opts: [
      { l: 'Tipp an Gang A', d: 'Gang A: +15 Waffen, +20.000 $.', f(S, x) { const g = dG(S, x.a); if (!g) return 'Zu spät.'; g.weapons += 15; g.money += 20000; return 'Die ' + gname(g.id) + ' räumen den Tunnel aus und richten ihn neu ein.'; } },
      { l: 'Tipp an Gang B', d: 'Gang B: +15 Waffen, +20.000 $.', f(S, x) { const g = dG(S, x.b); if (!g) return 'Zu spät.'; g.weapons += 15; g.money += 20000; return 'Die ' + gname(g.id) + ' haben jetzt eine eigene U-Bahn.'; } },
      { l: 'Dem Denkmalschutz melden', d: 'Museum statt Schmuggel. Stimmung +.', def: 1, f(S) { QUARTER_LIST.forEach(q => dM(S, q, 0.3)); return 'Der Tunnel wird Museum. Führungen jeden Sonntag.'; } }] },
  fussballklub: { t: 'Der Fußballklub', icon: 'trophy', gen(S) { const g = pick(S, alive(S).filter(g => g.money > 80000)); if (!g) return null; const c = dPoiK(S, ['stadion', 'bolzplatz']); return { g: g.id, ...dCell(c), txt: 'Der Anführer der ' + gname(g.id) + ' will den kriselnden Stadtklub FC Neon kaufen. Die Fans sind gespalten, der Vorstand ist pleite.' }; },
    opts: [
      { l: 'Den Kauf unterstützen', d: '−60.000 $, Ansehen +6, Stimmung +.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money -= 60000; dR(g, 6); QUARTER_LIST.forEach(q => dM(S, q, 0.5)); return 'Neue Trikots, neuer Stürmer. In der Kurve singen sie den Namen des Anführers.'; } },
      { l: 'Die Herkunft des Geldes leaken', d: 'Hitze +10, der Deal platzt.', f(S, x) { dH(dG(S, x.g), 10); return 'Der Verband sperrt den Käufer. Der Klub bleibt pleite, aber sauber.'; } },
      { l: 'Ignorieren', d: 'Der Deal läuft.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) { g.money -= 50000; dR(g, 4); } return 'Der FC Neon hat einen neuen Besitzer. Die Bratwurst wird teurer.'; } }] },
  geburtstag: { t: 'Geburtstagsparty', icon: 'cake', gen(S) { const p = dTwo(S); if (!p) return null; const b = lead(S, p[0]); if (!b || b.st !== 'frei') return null; const c = dPoiK(S, ['nachtclub', 'russendisko', 'salsabar', 'beachclub', 'rooftop', 'karaoke_nm', 'cocktailbar']); return { a: p[0].id, b: p[1].id, c: b.id, ...dCell(c), txt: dWho(b) + ' feiert heute Nacht den 50. Geburtstag' + (c ? ' ' + poiAt(c) : '') + '. Die ' + gname(p[1].id) + ' überlegen, ob das nicht der perfekte Moment für einen Besuch ist.' }; },
    opts: [
      { l: 'Den Anführer warnen', d: 'Kein Anschlag, aber Spannung +6.', f(S, x) { addTen(S, x.a, x.b, 6); return 'Doppelte Türsteher, Metalldetektor am Eingang. Die Party wird trotzdem legendär.'; } },
      { l: 'Den Rivalen den Grundriss geben', d: 'Anschlag – der Anführer wird vielleicht verletzt. Spannung +25.', f(S, x) { const b = S.ch[x.c]; addTen(S, x.a, x.b, 25); if (b && b.st === 'frei' && rnd(S) < 0.5) { injure(S, b, ri(S, 5, 12), 'Bei einer Schlägerei verletzt'); return 'Schüsse auf der Tanzfläche. Der Anführer überlebt mit einer Kugel in der Schulter – und schwört Rache.'; } return 'Der Anschlag scheitert an einem aufmerksamen Barkeeper.'; } },
      { l: 'Ignorieren', d: 'Mal sehen.', def: 1, f(S, x) { if (rnd(S) < 0.3) addTen(S, x.a, x.b, 12); return 'Die Party endet um sechs Uhr früh – ohne Zwischenfälle, aber mit Kopfschmerzen.'; } }] },
  kritiker: { t: 'Der Restaurantkritiker', icon: 'utensils', gen(S) { const c = dPoiK(S, ['restaurant_ct', 'sternerestaurant', 'mamarosa', 'izakaya', 'pelmeni', 'cantina', 'sushi', 'garkueche'], true); if (!c) return null; const g = dG(S, c.owner); if (!g) return null;
      return { g: g.id, ...dCell(c), q: c.q, txt: 'Der gefürchtete Kritiker Gerd Gourmand testet morgen ' + poiName(c) + ' (' + c.q + '), das Lieblingslokal der ' + gname(g.id) + '. Die Gang will ihm vorher „ein Angebot“ machen.' }; },
    opts: [
      { l: 'Dem Koch heimlich helfen', d: 'Ehrlich gewonnen: Stimmung +5, Gang +10.000 $.', f(S, x) { const g = dG(S, x.g); if (g) g.money += 10000; dM(S, x.q, 5); return 'Fünf Sterne. „Die beste Ente der Stadt“, schreibt Gourmand – ganz ohne Umschlag.'; } },
      { l: 'Den Bestechungsversuch filmen', d: 'Hitze +10, Ansehen −3.', f(S, x) { const g = dG(S, x.g); dH(g, 10); dR(g, -3); return 'Das Video geht viral: Ein Gangster versucht, einem Kritiker eine Luxusuhr in die Suppe zu legen.'; } },
      { l: 'Ignorieren', d: 'Die Gang regelt das.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 5000; return 'Gourmand schreibt eine Hymne. Er wirkt dabei sehr nervös.'; } }] },
  wahlspende: { t: 'Wahlkampfspende', icon: 'landmark', gen(S) { const o = offBy(S, 'buergermeisterin'); const g = pick(S, alive(S).filter(g => g.money > 60000)); if (!o || !g || o.owner >= 0) return null; return { g: g.id, txt: 'Bürgermeisterin ' + o.name + ' braucht Geld für den Wahlkampf. Die ' + gname(g.id) + ' bieten eine „Spende“ an. Du kannst den Kontakt herstellen – oder verhindern.' }; },
    opts: [
      { l: 'Kontakt herstellen', d: 'Die Gang beginnt mit der Anwerbung (Stufe 2).', f(S, x) { const o = offBy(S, 'buergermeisterin'); const g = dG(S, x.g); if (!o || !g || o.owner >= 0) return 'Zu spät.'; o.court = { g: g.id, st: 2, d: S.day, dr: 0 }; return 'Ein Abendessen im Golfclub. Die Bürgermeisterin lacht viel.'; } },
      { l: 'Die Bürgermeisterin warnen', d: 'Ihre Integrität steigt (+15).', f(S) { const o = offBy(S, 'buergermeisterin'); if (o) o.integ = clamp(o.integ + 15, 0, 99); return 'Sie bedankt sich mit einem kurzen Nicken – und lässt ihr Büro nach Wanzen durchsuchen.'; } },
      { l: 'Ignorieren', d: 'Die Gang versucht es selbst.', def: 1, f(S, x) { const o = offBy(S, 'buergermeisterin'); const g = dG(S, x.g); if (o && g && !o.court && o.owner < 0) o.court = { g: g.id, st: 1, d: S.day, dr: 0 }; return 'Die Gang schickt einen Blumenstrauß. Und einen Scheck.'; } }] },
  revolte: { t: 'Gefängnisrevolte', icon: 'flame', gen(S) { const ks = chars(S).filter(c => c.st === 'knast' && c.gang >= 0); if (ks.length < 4) return null; const c = pick(S, ks); return { c: c.id, g: c.gang, txt: 'In der JVA brennt es: Häftlinge haben einen Trakt besetzt. Anführer ist ' + dWho(c) + '. Die Polizei will stürmen, die Gefangenen wollen reden.' }; },
    opts: [
      { l: 'Verhandlungen anregen', d: 'Keine Toten, aber 20 Tage mehr Haft für den Anführer.', f(S, x) { const c = S.ch[x.c]; if (c && c.st === 'knast') { c.until += 20; repAdd(S, c, 15, 'Revolte'); } return 'Nach 14 Stunden geben die Häftlinge auf. Bessere Matratzen gibt es trotzdem.'; } },
      { l: 'Im Chaos einen Ausbruch ermöglichen', d: 'Zwei Häftlinge entkommen. Fahndung!', f(S) { let n = 0; shuffle(S, chars(S).filter(c => c.st === 'knast' && c.gang >= 0)).slice(0, 2).forEach(c => { c.until = S.day; c.wanted = 5; c.escaped = 1; c._esc = S.day; n++; S.stats.escapes = (S.stats.escapes || 0) + 1; }); return n + ' Häftlinge sind im Rauch verschwunden. Die Polizei sperrt die Brücken.'; } },
      { l: 'Ignorieren', d: 'Die Polizei stürmt.', def: 1, f(S, x) { const c = S.ch[x.c]; if (c && c.st === 'knast' && rnd(S) < 0.3) c.until += 10; return 'Tränengas, Schilde, Stille. Die Revolte ist nach einer Stunde vorbei.'; } }] },
  yacht: { t: 'Die Yacht', icon: 'sailboat', gen(S) { const p = dTwo(S); if (!p || p[0].money < 50000) return null; const c = dPoiK(S, ['pier', 'bootsverleih', 'werft', 'surfclub']); return { a: p[0].id, b: p[1].id, ...dCell(c), txt: 'Die neue Luxusyacht des Anführers der ' + gname(p[0].id) + ' liegt im Hafen. Die ' + gname(p[1].id) + ' wollen sie heute Nacht versenken – aus „Stilgründen“.' }; },
    opts: [
      { l: 'Den Besitzer warnen', d: 'Yacht gerettet, Spannung +5.', f(S, x) { addTen(S, x.a, x.b, 5); return 'Taucher finden eine Haftmine am Rumpf. Der Anführer tauft die Yacht um: „Unsinkbar II“.'; } },
      { l: 'Beim Versenken zuschauen', d: 'Gang A verliert 60.000 $, Ansehen −5, Spannung +20.', f(S, x) { const g = dG(S, x.a); dTake(g, 60000); dR(g, -5); addTen(S, x.a, x.b, 20); return 'Ein dumpfer Knall, dann gurgelt es. Die halbe Strandpromenade filmt mit.'; } },
      { l: 'Ignorieren', d: 'Zufall.', def: 1, f(S, x) { if (rnd(S) < 0.5) { dTake(dG(S, x.a), 40000); addTen(S, x.a, x.b, 15); return 'Die Yacht sinkt. Nur der Champagner schwimmt.'; } return 'Die Saboteure verfahren sich im Hafen.'; } }] },
  floh: { t: 'Der kleine Floh', icon: 'baby', gen(S) { const g = pick(S, alive(S)); if (!g) return null; return { g: g.id, txt: 'Ein zwölfjähriger Taschendieb namens „Floh“ will unbedingt zu den ' + gname(g.id) + '. Er hat schon drei Brieftaschen von Polizisten geklaut – und eine von dir.' }; },
    opts: [
      { l: 'Ins Jugendzentrum bringen', d: 'Stimmung +5. Vielleicht wird was aus ihm.', f(S, x) { const g = dG(S, x.g); dM(S, g ? hqQ(S, g) : null, 5); chainDec(S, 'floh2', ri(S, 8, 14), { g: x.g, gut: 1 }); return 'Floh bekommt einen Basketball und eine Sozialarbeiterin, die nicht lockerlässt.'; } },
      { l: 'Ihn zur Gang lassen', d: 'Die Gang wächst. Die Stadt schaut weg.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.members += 1; chainDec(S, 'floh2', ri(S, 8, 14), { g: x.g, gut: 0 }); return 'Floh bekommt eine Jacke, die ihm viel zu groß ist. Er ist der stolzeste Junge der Stadt.'; } },
      { l: 'Ignorieren', d: 'Floh springt weiter.', def: 1, f() { return 'Floh klaut weiter Brieftaschen. Deine hat er behalten.'; } }] },
  floh2: { chain: 1, t: 'Floh kommt zurück', icon: 'baby', gen(S, d) { if (!d) return null; const g = dG(S, d.g); if (!g) return null; return { g: g.id, gut: d.gut, txt: d.gut ? 'Floh hat ein Stipendium für die Privatschule gewonnen – aber das Schulgeld fehlt. Die ' + gname(g.id) + ' würden zahlen, wenn er später „Gefallen“ tut.' : 'Floh ist jetzt Kurier der ' + gname(g.id) + ' und wurde mit einem Päckchen erwischt. Er sitzt weinend auf der Wache und nennt deinen Namen.' }; },
    opts: [
      { l: 'Ihm helfen, ohne Haken', d: 'Floh kommt raus aus dem Milieu. Stimmung +.', f(S) { QUARTER_LIST.forEach(q => dM(S, q, 0.4)); return 'Ein anonymer Gönner übernimmt alles. Floh will jetzt Anwalt werden. Für die Guten.'; } },
      { l: 'Die Gang regeln lassen', d: 'Floh bleibt im Milieu.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.members += 1; return 'Die Gang holt ihn raus. Floh trägt jetzt eine kleinere Jacke – seine eigene.'; } }] },
  hygiene: { t: 'Lebensmittelkontrolle', icon: 'rat', gen(S) { const c = dPoiK(S, ['imbissmeile', 'currywurst', 'fischbude', 'garkueche', 'pelmeni', 'ramen', 'cantina', 'restaurant_ct', 'mamarosa'], true); if (!c) return null; const g = dG(S, c.owner); if (!g) return null;
      return { g: g.id, ...dCell(c), txt: 'Die Lebensmittelkontrolle hat in ' + poiName(c) + ' (' + c.q + ') eine Ratte gefunden – mit Namen, Halsband und eigenem Social-Media-Account. Der Laden gehört den ' + gname(g.id) + '.' }; },
    opts: [
      { l: 'Kontrolleur beruhigen', d: 'Laden bleibt offen, Gang −5.000 $.', f(S, x) { dTake(dG(S, x.g), 5000); return 'Die Ratte heißt jetzt offiziell „Maskottchen“. Der Kontrolleur hat einen neuen Fernseher.'; } },
      { l: 'Video veröffentlichen', d: 'Die Gang blamiert sich, die Ratte wird ein Star.', f(S, x) { dR(dG(S, x.g), -2); QUARTER_LIST.forEach(q => dM(S, q, 0.3)); return '„Ratatouille aus dem Hinterhof“ – drei Millionen Aufrufe. Die Ratte bekommt einen Werbevertrag.'; } },
      { l: 'Ignorieren', d: 'Die Gang zahlt das Bußgeld.', def: 1, f(S, x) { dTake(dG(S, x.g), 3000); return 'Bußgeld bezahlt, Ratte umgezogen.'; } }] },
  drohne: { t: 'Drohnen-Video', icon: 'camera', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const c = lt0(S, g); if (!c) return null; return { g: g.id, c: c.id, txt: 'Ein Schüler hat mit seiner Drohne ' + dWho(c) + ' bei einem Waffendeal gefilmt. Er hat Angst und schickt dir die Datei. Die Gang sucht schon nach dem Jungen.' }; },
    opts: [
      { l: 'Video an die Polizei', d: 'Beweise +30. Der Junge kommt in Schutz.', f(S, x) { dCase(S, S.ch[x.c], 'waffen', 30, 'Drohnenvideo eines Schülers.'); return 'Kristallklares 4K. Die Staatsanwaltschaft ist begeistert.'; } },
      { l: 'Video der Gang geben', d: 'Der Junge ist sicher, die Gang schuldet dir etwas.', f(S, x) { dH(dG(S, x.g), -5); return 'Die Festplatte geht in Flammen auf. Der Junge bekommt eine neue Drohne – „als Dankeschön“.'; } },
      { l: 'Ignorieren', d: 'Der Junge entscheidet selbst.', def: 1, f(S, x) { if (rnd(S) < 0.5) { dH(dG(S, x.g), 15); return 'Das Video landet im Netz. Hitze für die ' + gname(x.g) + '.'; } return 'Der Junge löscht die Datei und verkauft die Drohne.'; } }] },
  bankraub: { t: 'Der große Coup', icon: 'landmark', gen(S) { const g = pick(S, alive(S).filter(g => strength(g) > 25 && T(g).ehrgeiz > 50)); if (!g) return null; const c = dPoiK(S, ['bankturm', 'juwelier', 'boerse']); return { g: g.id, ...dCell(c), txt: 'Die ' + gname(g.id) + ' planen einen Überfall' + (c ? ' auf ' + poiName(c) : ' auf den Bankturm') + ' – Tresorraum, Tunnel, Fluchtboot. Es fehlt nur noch deine Entscheidung, auf welcher Seite du stehst.' }; },
    opts: [
      { l: 'Die Polizei warnen', d: 'Der Coup scheitert: Ermittlungen, Hitze +25.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dH(g, 25); freeOf(S, g.id, c => c.role === 'mitglied').slice(0, 2).forEach(c => dCase(S, c, 'raub', 70, 'Auf frischer Tat beim Bankraub.')); return 'Das SEK wartet schon im Tresorraum. Der Tunnel endet in Handschellen.'; } },
      { l: 'Die Baupläne liefern', d: 'Riesenbeute (+150.000 $), aber Hitze +30.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 150000; dH(g, 30); dR(g, 6); return 'Der Tresor ist leer, das Fluchtboot weg. Die Stadt spricht von nichts anderem.'; } },
      { l: 'Ignorieren', d: '50/50.', def: 1, f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; if (rnd(S) < 0.5) { g.money += 80000; dH(g, 20); return 'Der Coup gelingt – knapp. Ein Fluchtwagen bleibt im Kreisverkehr liegen.'; } dH(g, 15); g.members = Math.max(1, g.members - 2); return 'Der Coup scheitert am Alarm. Zwei Mann bleiben im Tresor zurück.'; } }] },
  kunstraub: { t: 'Kunstraub', icon: 'image', gen(S) { const c = dPoiK(S, ['museum', 'galerie', 'kathedrale', 'tempel']); if (!c) return null; const g = pick(S, alive(S)); if (!g) return null; return { g: g.id, ...dCell(c), q: c.q, txt: 'Aus ' + poiName(c) + ' wurde ein Gemälde im Wert von 4 Millionen gestohlen. Du weißt, dass es im Keller der ' + gname(g.id) + ' liegt – eingewickelt in eine Duschmatte.' }; },
    opts: [
      { l: 'Anonym zurückgeben', d: 'Stimmung +6 im Viertel, die Gang ist sauer.', f(S, x) { dM(S, x.q, 6); const g = dG(S, x.g); if (g) T(g).paranoia = clamp(T(g).paranoia + 5, 0, 99); return 'Das Bild hängt wieder. Mit einem kleinen Kaffeefleck.'; } },
      { l: 'Käufer vermitteln', d: 'Die Gang verdient +90.000 $. Der Käufer will mehr …', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 90000; chainDec(S, 'kunst2', ri(S, 4, 8), { g: g.id }); return 'Ein Sammler aus Genf zahlt bar. Er hat da noch eine Wunschliste.'; } },
      { l: 'Ignorieren', d: 'Das Bild bleibt im Keller.', def: 1, f() { return 'Das Bild verschimmelt langsam. Kunstgeschichte verschwindet leise.'; } }] },
  kunst2: { chain: 1, t: 'Der Sammler aus Genf', icon: 'gem', gen(S, d) { const g = d && dG(S, d.g); if (!g) return null; return { g: g.id, txt: 'Der Sammler aus Genf ist zurück. Er will jetzt die Krone aus der Kathedrale – und bietet den ' + gname(g.id) + ' das Dreifache.' }; },
    opts: [
      { l: 'Vermitteln', d: '+200.000 $ für die Gang, aber Hitze +35.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 200000; dH(g, 35); QUARTER_LIST.forEach(q => dM(S, q, -1)); return 'Die Krone ist weg. Die ganze Stadt trauert, Interpol ermittelt.'; } },
      { l: 'Den Sammler auffliegen lassen', d: 'Die Gang verliert ihren Käufer, Interpol jubelt.', f(S, x) { dH(dG(S, x.g), 10); return 'Der Sammler wird am Flughafen verhaftet. In seinem Koffer: drei Picassos und ein Hamster.'; } },
      { l: 'Ignorieren', d: 'Der Deal kommt nicht zustande.', def: 1, f() { return 'Der Sammler reist ab. Seine Visitenkarte riecht nach Lavendel.'; } }] },
  pfarrer: { t: 'Der Pfarrer', icon: 'church', gen(S) { const w = shuffle(S, activeWars(S).slice())[0]; if (!w) return null; return { a: w.a, b: w.b, w: w.id, txt: 'Pfarrer Benedikt läutet seit drei Tagen die Glocken gegen den ' + w.name + '. Er will die Anführer beider Seiten in seine Kirche holen – zur Beichte, wie er sagt.' }; },
    opts: [
      { l: 'Den Pfarrer unterstützen', d: 'Spannung −15, Verhandlungen wahrscheinlicher.', f(S, x) { addTen(S, x.a, x.b, -15); const w = warById(S, x.w); if (w && !w.result) w.med = S.day + 3; return 'Zwei Anführer auf einer Kirchenbank. Was gesagt wird, wissen nur Gott und der Pfarrer.'; } },
      { l: 'Den Pfarrer diskreditieren', d: 'Der Krieg geht weiter.', f(S, x) { addTen(S, x.a, x.b, 6); return 'Ein Foto zeigt den Pfarrer im Wettbüro. Niemand hört mehr auf ihn.'; } },
      { l: 'Ignorieren', d: 'Die Glocken läuten.', def: 1, f(S, x) { addTen(S, x.a, x.b, -4); return 'Die Glocken läuten weiter. Ein paar Leute gehen heimlich zur Messe.'; } }] },
  unfall: { t: 'Unfall auf der Brücke', icon: 'car', gen(S) { const g = pick(S, alive(S).filter(g => g.weapons > 10)); if (!g) return null; const c = S.cells.find(x => x.type === 'bruecke'); return { g: g.id, ...dCell(c), txt: 'Ein Lieferwagen der ' + gname(g.id) + ' hat sich auf der Brücke überschlagen. Auf der Fahrbahn liegen Kisten – aus einer ragt ein Gewehrlauf. Die Polizei ist zehn Minuten entfernt.' }; },
    opts: [
      { l: 'Polizei rufen', d: 'Waffen weg, Ermittlung gegen den Fahrer.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; const w = Math.round(g.weapons * 0.25); g.weapons -= w; dCase(S, dSold(S, g), 'waffen', 55, 'Waffen auf der Brücke sichergestellt.'); return w + ' Waffen sichergestellt. Der Fahrer sitzt benommen am Geländer.'; } },
      { l: 'Beim Aufräumen helfen', d: 'Die Gang ist dir etwas schuldig. Hitze −5.', f(S, x) { dH(dG(S, x.g), -5); return 'Als die Polizei kommt, liegt nur noch ein Karton Bananen auf der Straße.'; } },
      { l: 'Ignorieren', d: 'Passanten bedienen sich.', def: 1, f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; const w = Math.round(g.weapons * 0.15); g.weapons -= w; const o = pick(S, alive(S).filter(z => z.id !== g.id)); if (o) o.weapons += w; return 'Ein paar Kisten verschwinden in fremden Kofferräumen.' + (o ? ' Kurz darauf haben die ' + gname(o.id) + ' auffällig viele neue Gewehre.' : ''); } }] },
});
Object.assign(DEC2, {
  affaere: { t: 'Verbotene Liebe', icon: 'heart', gen(S) { const g = pick(S, alive(S).filter(g => g.lts.length)); if (!g) return null; const l = S.ch[pick(S, g.lts).cid]; const b = lead(S, g); if (!l || !b || l.st !== 'frei') return null; return { g: g.id, c: l.id, txt: roleTitle(S, l) + ' ' + dWho(l) + ' hat eine Affäre mit der Ex von ' + anfD(b) + ' „' + b.nick + '“. Du hast die Fotos. Was nun?' }; },
    opts: [
      { l: 'Fotos vernichten', d: 'Die Führungskraft schuldet dir etwas.', f(S, x) { return 'Die Fotos brennen im Aschenbecher. „' + (S.ch[x.c] ? S.ch[x.c].nick : 'Der Kerl') + '“ schuldet dir etwas – und weiß es.'; } },
      { l: 'Dem Anführer zeigen', d: 'Die Führungskraft flieht oder stirbt.', f(S, x) { const g = dG(S, x.g); const c = S.ch[x.c]; if (!g || !c || c.st !== 'frei') return 'Zu spät.'; const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1); if (rnd(S) < 0.5) { fate(S, c.id, 'flucht', { how: 'Flieht vor der Rache des Anführers.' }); return '„' + c.nick + '“ flieht in derselben Nacht.'; } c.role = 'mitglied'; killChar(S, c, lead(S, g), 'vom eigenen Anführer aus Eifersucht getötet'); return 'Der Anführer tobt. „' + c.nick + '“ wird nie wieder gesehen.'; } },
      { l: 'Ignorieren', d: 'Liebe findet ihren Weg.', def: 1, f(S, x) { const g = dG(S, x.g); const l = g && g.lts.find(l => l.cid === x.c); if (l && rnd(S) < 0.3) { l.pressure = (l.pressure || 0) + 25; return 'Die Gerüchte wachsen. Und plötzlich denkt man über die Führung nach.'; } return 'Die Affäre bleibt geheim. Vorerst.'; } }] },
  aufzug: { t: 'Steckengeblieben', icon: 'building', gen(S) { const p = dTwo(S); if (!p) return null; const a = lead(S, p[0]), b = lead(S, p[1]); if (!a || !b || a.st !== 'frei' || b.st !== 'frei') return null; const c = dPoiK(S, ['bankturm', 'luxushotel', 'rooftop']); return { a: p[0].id, b: p[1].id, c: a.id, ...dCell(c), txt: 'Kurios: ' + dWho(a) + ' und ' + dWho(b) + ' stecken seit zwei Stunden im selben Aufzug fest' + (c ? ' – ' + poiAt(c) : '') + '. Ohne Bodyguards. Du hast Zugriff auf die Kameras.' }; },
    opts: [
      { l: 'Kameras abschalten, reden lassen', d: 'Spannung −20, Meinung +15.', f(S, x) { addTen(S, x.a, x.b, -20); [[x.a, x.b], [x.b, x.a]].forEach(([i, j]) => S.rel[i][j].op = clamp(S.rel[i][j].op + 15, -100, 100)); return 'Nach drei Stunden geht die Tür auf. Die beiden kommen lachend heraus und teilen sich ein Taxi.'; } },
      { l: 'Video leaken', d: 'Beide verlieren Ansehen, Spannung +10.', f(S, x) { dR(dG(S, x.a), -5); dR(dG(S, x.b), -5); addTen(S, x.a, x.b, 10); return 'Zwei gefürchtete Anführer, die verzweifelt an die Tür klopfen. Das Internet hat ein neues Lieblingsvideo.'; } },
      { l: 'Feuerwehr rufen', d: 'Nichts passiert.', def: 1, f() { return 'Die Feuerwehr ist schnell da. Im Aufzug fällt kein Wort, nur böse Blicke.'; } }] },
  neffe: { t: 'Der falsche Neffe', icon: 'venetian-mask', gen(S) { const p = dTwo(S); if (!p) return null; const a = lead(S, p[0]); if (!a) return null; return { a: p[0].id, b: p[1].id, txt: 'Ein Hochstapler gibt sich als Neffe von ' + anfD(a) + ' „' + a.nick + '“ (' + gname(p[0].id) + ') aus und kassiert bei den ' + gname(p[1].id) + ' „Familienrabatt“. Beide Gangs ahnen nichts.' }; },
    opts: [
      { l: 'Den Schwindel auffliegen lassen', d: 'Gang B blamiert sich, Ansehen −3.', f(S, x) { dR(dG(S, x.b), -3); return 'Der „Neffe“ wird am Bahnhof gefasst – mit zwei Koffern und einer Perücke.'; } },
      { l: 'Mitspielen', d: 'Spannung zwischen A und B +15.', f(S, x) { addTen(S, x.a, x.b, 15); return 'Gang B fühlt sich von Gang A betrogen. Gang A weiß von nichts. Herrlich.'; } },
      { l: 'Ignorieren', d: 'Der Hochstapler zieht weiter.', def: 1, f(S, x) { dTake(dG(S, x.b), 20000); return 'Der „Neffe“ ist mit 20.000 $ über alle Berge.'; } }] },
  film: { t: 'Gangsterfilm', icon: 'clapperboard', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const q = hqQ(S, g); return { g: g.id, q, txt: 'Ein Filmstudio dreht einen Gangsterfilm ' + inQ(q) + ' und will den echten Anführer der ' + gname(g.id) + ' als „Berater“. Gage: 30.000 $ und ein Cameo.' }; },
    opts: [
      { l: 'Deal einfädeln', d: 'Ansehen +6, Geld +30.000 $, Stimmung +4.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.money += 30000; dR(g, 6); dM(S, x.q, 4); return 'Der Anführer spielt sich selbst – und ist erschreckend gut. Die Premiere ist ausverkauft.'; } },
      { l: 'Dreh sabotieren', d: 'Stimmung −4, die Gang verliert Gesicht.', f(S, x) { dM(S, x.q, -4); dR(dG(S, x.g), -2); return 'Kameras gestohlen, Statisten bedroht. Das Studio dreht jetzt in Prag.'; } },
      { l: 'Ignorieren', d: 'Der Film wird gedreht.', def: 1, f(S, x) { dM(S, x.q, 2); return 'Der Film floppt. Aber die Szene mit dem brennenden Auto ist legendär.'; } }] },
  feuer: { t: 'Feuer im Lager', icon: 'flame', gen(S) { const g = pick(S, alive(S).filter(g => g.weapons > 8)); if (!g) return null; const c = dPoiK(S, ['lagerhalle', 'lagerschuppen', 'containerlager', 'schrottplatz', 'betonwerk']) || dPoi(S, x => x.owner === g.id); return { g: g.id, ...dCell(c), q: c ? c.q : null, txt: 'Großbrand ' + (c ? poiAt(c) : 'in einem Lager') + '! Die Feuerwehr will rein – aber drinnen lagern die Waffen der ' + gname(g.id) + '. Die Gang blockiert das Tor.' }; },
    opts: [
      { l: 'Feuerwehr durchlassen', d: 'Ein Teil der Waffen wird beschlagnahmt, Hitze +12.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.weapons = Math.round(g.weapons * 0.9); dH(g, 12); /* v2.3: nicht mehr schlechter als Ignorieren */ return 'Die Feuerwehr löscht – und findet ein Arsenal. Der Einsatzleiter ruft sofort die Kripo.'; } },
      { l: 'Löschen auf eigene Faust', d: 'Waffen gerettet, aber Verletzte in der Gang.', f(S, x) { const c = dSold(S, dG(S, x.g)); if (c) injure(S, c, ri(S, 5, 12), 'Beim Löschen eines Brandes verletzt'); return 'Mit Feuerlöschern und Gartenschläuchen. Ein Mitglied landet mit Rauchvergiftung im Krankenhaus.'; } },
      { l: 'Ignorieren', d: 'Das Feuer entscheidet: Waffen spürbar niedriger, Stimmung −4.', def: 1, f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; g.weapons = Math.round(g.weapons * 0.8); dM(S, x.q, -4); if (x.x != null) fx(S, 'boom', x.x, x.y, '#ff7a1a'); return 'Explosionen bis in den Morgen. Die Nachbarn wissen jetzt, was dort lagerte.'; } }] },
  oma: { t: 'Oma sagt Nein', icon: 'heart', gen(S) { const g = pick(S, alive(S)); const c = dSold(S, g); if (!c) return null; const q = hqQ(S, g); return { g: g.id, c: c.id, q, txt: 'Eine 84-jährige Kioskbesitzerin weigert sich, Schutzgeld an ' + dWho(c) + ' zu zahlen – und hält vor laufender Handykamera eine Standpauke. Das Video verbreitet sich rasend schnell.' }; },
    opts: [
      { l: 'Oma beschützen', d: 'Stimmung +6, die Gang verliert Ansehen.', f(S, x) { dM(S, x.q, 6); dR(dG(S, x.g), -3); return 'Das ganze Viertel holt seine Brötchen jetzt bei Oma. Sie hat jetzt einen Fanclub – und einen Hund namens Kalle.'; } },
      { l: 'Den Gangster blamieren', d: 'Der Ruf des Schutzgeldeintreibers sinkt.', f(S, x) { const c = S.ch[x.c]; if (c) c.rep = Math.max(0, c.rep - 20); return '„Der Gangster, der vor Oma weinte“ – den Spitznamen wird er nie wieder los.'; } },
      { l: 'Ignorieren', d: 'Die Gang reagiert.', def: 1, f(S, x) { const g = dG(S, x.g); if (g && T(g).grausam > 60) { dM(S, x.q, -8); dH(g, 10); return 'Am nächsten Morgen ist der Kiosk ausgebrannt. Das Viertel wird es nie vergessen.'; } dM(S, x.q, 3); return 'Die Gang lässt Oma in Ruhe. Klugerweise.'; } }] },
  richterschulden: { t: 'Die Schulden der Richterin', icon: 'gavel', gen(S) { const o = offBy(S, 'richterin'); const c = dPoiK(S, ['casino', 'spielothek', 'spielhalle', 'pachinko'], true); if (!o || o.owner >= 0 || !c) return null; const g = dG(S, c.owner); if (!g) return null; return { g: g.id, ...dCell(c), txt: o.role + ' ' + o.name + ' hat in ' + poiName(c) + ' Spielschulden angehäuft – 140.000 $. Der Laden gehört den ' + gname(g.id) + '. Die reiben sich schon die Hände.' }; },
    opts: [
      { l: 'Schulden anonym begleichen', d: 'Sie bleibt unabhängig (Integrität +10).', f(S) { const o = offBy(S, 'richterin'); if (o) o.integ = clamp(o.integ + 10, 0, 99); return 'Ein Kontoauszug mit einer Null. Ins Casino geht sie nie wieder.'; } },
      { l: 'Die Gang zugreifen lassen', d: 'Die Gang kann erpressen (Anwerbung Stufe 3).', f(S, x) { const o = offBy(S, 'richterin'); const g = dG(S, x.g); if (!o || !g || o.owner >= 0) return 'Zu spät.'; o.court = { g: g.id, st: 3, d: S.day, dr: 1 }; return 'Ein freundlicher Herr legt die Schuldscheine auf den Richtertisch. Und ein Foto der Tochter.'; } },
      { l: 'Ignorieren', d: 'Die Presse erfährt es vielleicht.', def: 1, f(S) { const o = offBy(S, 'richterin'); if (o && rnd(S) < 0.4) { const role = o.role; const old = replaceOfficial(S, o, 'Spielsucht'); return 'Die Presse erfährt davon. ' + role + ' ' + old + ' tritt zurück.'; } return 'Die Schulden werden in Raten abbezahlt. Sehr kleinen Raten.'; } }] },
  drohung: { t: 'Morddrohung', icon: 'skull', gen(S) { const o = offHonest(S, 'staatsanwalt'); const g = pick(S, alive(S).filter(g => T(g).grausam > 55)); if (!o || !g) return null; return { g: g.id, txt: o.role + ' ' + o.name + ' bekommt eine Patronenhülse in die Post. Absender: ziemlich sicher die ' + gname(g.id) + ', gegen die ermittelt wird.' }; },
    opts: [
      { l: 'Personenschutz organisieren', d: 'Die Ermittlungen gehen weiter – jetzt gezielt gegen die Gang.', f(S, x) { const o = offBy(S, 'staatsanwalt'); if (o) { o.hunt = x.g; o.integ = clamp(o.integ + 5, 0, 99); } dH(dG(S, x.g), 10); return 'Zwei LKA-Beamte weichen nicht mehr von der Seite. Die Anklagen werden schärfer.'; } },
      { l: 'Raten, kürzerzutreten', d: 'Integrität −15. Die Gang hat Ruhe.', f(S) { const o = offBy(S, 'staatsanwalt'); if (o) o.integ = clamp(o.integ - 15, 0, 99); return 'Einige Akten wandern auf den Stapel „später“. Die Kinder schlafen wieder ruhig.'; } },
      { l: 'Ignorieren', d: 'Es bleibt bei der Drohung – vielleicht.', def: 1, f(S, x) { const g = dG(S, x.g); if (g && rnd(S) < 0.15) { const o = offBy(S, 'staatsanwalt'); const role = o.role; const old = replaceOfficial(S, o, 'Anschlag'); dH(g, 40); g.raidBonus = (g.raidBonus || 0) + 0.1; return 'Eine Autobombe. ' + role + ' ' + old + ' überlebt schwer verletzt und quittiert den Dienst. Die Stadt ist entsetzt.'; } return 'Es bleibt bei der Drohung.'; } }] },
  praesidentensohn: { t: 'Der Sohn des Präsidenten', icon: 'shield', gen(S) { const o = offBy(S, 'polizeipraesident'); const g = pick(S, alive(S)); if (!o || !g || o.owner >= 0) return null; return { g: g.id, txt: 'Der Sohn von Polizeipräsident ' + o.name + ' dealt für die ' + gname(g.id) + '. Du hast Fotos. Die Gang weiß noch nicht, wen sie da beschäftigt.' }; },
    opts: [
      { l: 'Den Vater informieren', d: 'Der Präsident jagt die Gang (Integrität +10).', f(S, x) { const o = offBy(S, 'polizeipraesident'); if (o) { o.hunt = x.g; o.integ = clamp(o.integ + 10, 0, 99); } return 'Ein sehr leises Gespräch am Küchentisch. Am nächsten Morgen gibt es eine Sonderkommission.'; } },
      { l: 'Die Gang einweihen', d: 'Die Gang kann den Präsidenten erpressen (Stufe 3).', f(S, x) { const o = offBy(S, 'polizeipraesident'); const g = dG(S, x.g); if (!o || !g || o.owner >= 0) return 'Zu spät.'; o.court = { g: g.id, st: 3, d: S.day, dr: 1 }; return 'Die Gang legt dem Präsidenten ein Fotoalbum auf den Tisch. Familienbilder, sozusagen.'; } },
      { l: 'Ignorieren', d: 'Der Sohn dealt weiter.', def: 1, f() { return 'Der Junge wird irgendwann selbst erwischt. Sein Vater schweigt dazu.'; } }] },
  waescherei: { t: 'Die Waschmaschinen', icon: 'waves', gen(S) { const c = dPoiK(S, ['waescherei', 'geldtransfer', 'importexport', 'autohaus'], true); if (!c) return null; const g = dG(S, c.owner); if (!g) return null; return { g: g.id, ...dCell(c), txt: poiName(c) + ' (' + c.q + ') wäscht für die ' + gname(g.id) + ' täglich 50.000 $ – und nebenbei auch Hemden. Die Steuerfahndung sucht noch nach dem richtigen Laden.' }; },
    opts: [
      { l: 'Der Steuerfahndung stecken', d: 'Geld eingefroren, Ermittlung gegen den Anführer.', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät.'; dTake(g, Math.round(Math.max(0, g.money) * 0.15)); dCase(S, lead(S, g), 'steuer', 30, 'Geldwäsche aufgedeckt.'); return 'Die Fahnder kommen mit Taschenrechnern und Hunden, die Geld riechen können.'; } },
      { l: 'Die Gang warnen', d: 'Die Gang verlegt die Wäsche. Hitze −6.', f(S, x) { dH(dG(S, x.g), -6); return 'Als die Fahnder kommen, finden sie nur Socken.'; } },
      { l: 'Ignorieren', d: 'Die Trommeln drehen sich.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 15000; return 'Schleudergang, Tag und Nacht.'; } }] },
  chirurg: { t: 'Neues Gesicht', icon: 'user-round', gen(S) { const c = shuffle(S, chars(S).filter(c => c.st === 'frei' && c.gang >= 0 && c.wanted >= 2.5))[0]; if (!c) return null; return { c: c.id, g: c.gang, txt: dWho(c) + ' steht ganz oben auf der Fahndungsliste und will sich von einem Schönheitschirurgen ein neues Gesicht machen lassen. Der Arzt fragt dich, ob er es tun soll.' }; },
    opts: [
      { l: 'Operation durchführen lassen', d: 'Fahndung 0, laufende Ermittlungen werden schwächer.', f(S, x) { const c = S.ch[x.c]; if (!c || c.st !== 'frei') return 'Zu spät.'; c.wanted = 0; (S.cases || []).filter(k => k.cid === c.id && k.st === 'ermittlung').forEach(k => { k.ev = Math.max(0, k.ev - 30); caseLog(S, k, 'Verdächtiger nicht mehr wiederzuerkennen.'); }); return '„' + c.nick + '“ sieht jetzt aus wie ein Zahnarzt aus Bielefeld.'; } },
      { l: 'Den Arzt zur Polizei schicken', d: 'Eine Falle in der Praxis: Beweise +45.', f(S, x) { dCase(S, S.ch[x.c], 'mord', 45, 'Festnahme-Falle in der Schönheitsklinik.'); return 'Statt Narkose: Handschellen. Der Wartebereich applaudiert.'; } },
      { l: 'Ignorieren', d: 'Der Arzt entscheidet selbst.', def: 1, f(S, x) { const c = S.ch[x.c]; if (c && rnd(S) < 0.5) { c.wanted = Math.max(0, c.wanted - 2); return 'Die Nase ist anders, der Gang ist gleich. Die Fahndung wird schwieriger.'; } return 'Der Arzt lehnt ab. Er hat schon genug Ärger.'; } }] },
  hackerin: { t: 'Die Hackerin', icon: 'monitor', gen(S) { if ((S.cases || []).filter(k => k.st === 'ermittlung').length < 3) return null; return { txt: 'Eine 19-jährige Hackerin namens „Nullbyte“ hat die Datenbank der Kripo kopiert. Sie bietet sie dir an – oder dem Meistbietenden.' }; },
    opts: [
      { l: 'Kaufen und an die Gangs leaken', d: 'Alle laufenden Ermittlungen verlieren Beweise. Chaos!', f(S) { let n = 0; (S.cases || []).filter(k => k.st === 'ermittlung').forEach(k => { k.ev = Math.max(0, k.ev - 20); caseLog(S, k, 'Ermittlungsakten geleakt.'); n++; }); S.player.chaos += 6; return n + ' Ermittlungsakten liegen jetzt bei den Gangs. Die Polizei muss von vorn anfangen.'; } },
      { l: 'Der Polizei zurückgeben', d: 'Die Polizei schließt die Lücke, Budget leicht höher.', f(S) { S.city.budget = Math.min(1.5, (S.city.budget || 1) + 0.1); S.city.budgetUntil = Math.max(S.city.budgetUntil || 0, S.day + 10); return '„Nullbyte“ bekommt einen Job beim LKA. Das Gehalt ist peinlich niedrig.'; } },
      { l: 'Ignorieren', d: 'Sie verkauft woanders.', def: 1, f(S) { const g = pick(S, alive(S)); if (g) (S.cases || []).filter(k => k.gang === g.id && k.st === 'ermittlung').forEach(k => { k.ev = Math.max(0, k.ev - 25); caseLog(S, k, 'Akten in falsche Hände geraten.'); }); return 'Die Daten landen bei der zahlungskräftigsten Gang.' + (g ? ' Gerüchte nennen die ' + gname(g.id) + '.' : ''); } }] },
  tauben: { t: 'Die Diamantentauben', icon: 'bird', gen(S) { const g = pick(S, alive(S)); if (!g) return null; return { g: g.id, txt: 'Ein Taubenzüchter schmuggelt für die ' + gname(g.id) + ' Diamanten – per Brieftaube, quer über den Fluss. Eine Taube ist auf deinem Balkon gelandet.' }; },
    opts: [
      { l: 'Taube mitsamt Diamant zurückschicken', d: 'Die Gang ist beeindruckt.', f(S, x) { dR(dG(S, x.g), 1); return 'Die Taube fliegt heim. Am nächsten Tag landet eine zweite – mit einem Dankesbrief.'; } },
      { l: 'Den Diamanten der Polizei geben', d: 'Der Taubenschlag fliegt auf. Hitze +8.', f(S, x) { dH(dG(S, x.g), 8); return 'Die Polizei beschlagnahmt 340 Tauben. Die Asservatenkammer wird nie wieder sauber.'; } },
      { l: 'Ignorieren', d: 'Die Tauben fliegen weiter.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 12000; return 'Gurr. Glitzer. Gurr.'; } }] },
  eiswagen: { t: 'Eiswagenkrieg', icon: 'ice-cream-cone', gen(S) { const p = dTwo(S); if (!p) return null; const c = dPoiK(S, ['eisdiele', 'boardwalk', 'strandbar']); return { a: p[0].id, b: p[1].id, ...dCell(c), txt: 'An der Strandpromenade eskaliert der Eiswagenkrieg: Die Wagen der ' + gname(p[0].id) + ' und der ' + gname(p[1].id) + ' spielen sich mit immer lauteren Melodien gegenseitig in den Wahnsinn.' }; },
    opts: [
      { l: 'Reviere aufteilen', d: 'Spannung −8.', f(S, x) { addTen(S, x.a, x.b, -8); return 'Nördlich der Rettungsstation Gang A, südlich Gang B. Die Kinder bekommen doppelte Streusel.'; } },
      { l: 'Lautsprecher von Gang B manipulieren', d: 'Spannung +12, die Promenade lacht.', f(S, x) { addTen(S, x.a, x.b, 12); dR(dG(S, x.b), -2); return 'Der Wagen von Gang B spielt jetzt nur noch die Titelmelodie einer Polizeiserie.'; } },
      { l: 'Ignorieren', d: 'Die Melodien werden lauter.', def: 1, f(S, x) { addTen(S, x.a, x.b, 5); return 'Am Ende gewinnt der Wagen mit dem besseren Pistazieneis.'; } }] },
  brueckensperre: { t: 'Brücke gesperrt', icon: 'construction', gen(S) { const g = pick(S, alive(S).filter(g => owned(S, g.id).length > 4)); if (!g) return null; const c = S.cells.find(x => x.type === 'bruecke' && x.owner === g.id) || S.cells.find(x => x.type === 'bruecke'); return { g: g.id, ...dCell(c), txt: 'Das Bauamt will eine Brücke für drei Wochen sperren – „Sanierung“. Für die ' + gname(g.id) + ' wäre das ein Desaster: Ihr Lieferweg läuft genau darüber.' }; },
    opts: [
      { l: 'Sanierung verschieben lassen', d: 'Die Gang profitiert, das Bauamt wird misstrauisch.', f(S, x) { const o = offBy(S, 'bauamt'); if (o) o.integ = clamp(o.integ + 5, 0, 99); const g = dG(S, x.g); if (g) g.money += 10000; return 'Die Pläne verschwinden in einer Schublade. Der Bauamtsleiter sucht die Schublade.'; } },
      { l: 'Sperrung beschleunigen', d: 'Die Gang verliert Einnahmen (−25.000 $).', f(S, x) { dTake(dG(S, x.g), 25000); return 'Absperrgitter über Nacht. Die Lieferwagen der Gang stehen im Stau.'; } },
      { l: 'Ignorieren', d: 'Bürokratie nimmt ihren Lauf.', def: 1, f() { return 'Die Sanierung beginnt in elf Monaten. Vielleicht.'; } }] },
  schach: { t: 'Die Schachpartie', icon: 'crown', gen(S) { const g = dCult(S, 'ru'); const o = offBy(S, 'polizeipraesident'); if (!g || !o) return null; const b = lead(S, g); const c = dPoiK(S, ['schachclub']); return { g: g.id, c: b ? b.id : null, ...dCell(c), txt: 'Jeden Donnerstag spielt der Anführer der ' + gname(g.id) + ' im Schachclub von Klein-Moskau gegen Polizeipräsident ' + o.name + '. Heute hast du ein Teleobjektiv dabei.' }; },
    opts: [
      { l: 'Fotos an die Presse', d: 'Der Präsident gerät unter Druck. Hitze +10 für die Bratwa.', f(S, x) { const o = offBy(S, 'polizeipraesident'); const g = dG(S, x.g); if (o && g && o.owner === g.id) { offScandal(S, o, g, 'Fotos aus dem Schachclub.'); return 'Schachmatt: Der Präsident muss gehen.'; } dH(g, 10); if (o) o.integ = clamp(o.integ + 8, 0, 99); return 'Der Präsident erklärt, er habe „nur gewonnen“. Donnerstags spielt er nie wieder.'; } },
      { l: 'Mitspielen – und verlieren', d: 'Die Bratwa mag dich (Paranoia −6).', f(S, x) { const g = dG(S, x.g); if (g) T(g).paranoia = clamp(T(g).paranoia - 6, 0, 99); return 'Nach der Partie gibt es Wodka und Salzgurken. Man nennt dich jetzt „Towarischtsch“.'; } },
      { l: 'Ignorieren', d: 'Die Partie geht weiter.', def: 1, f(S, x) { const o = offBy(S, 'polizeipraesident'); const g = dG(S, x.g); if (o && g && o.owner < 0 && !o.court && rnd(S) < 0.5) o.court = { g: g.id, st: 2, d: S.day, dr: 0 }; return 'Remis. Wie immer.'; } }] },
  banja: { t: 'Gespräch in der Banja', icon: 'flame', gen(S) { const g = dCult(S, 'ru'); if (!g) return null; const o = pick(S, alive(S).filter(x => x.id !== g.id)); if (!o) return null; const c = dPoiK(S, ['banja']); return { a: g.id, b: o.id, ...dCell(c), txt: 'In der Banja von Klein-Moskau wollen die ' + gname(g.id) + ' und die ' + gname(o.id) + ' im Dampf über ein Bündnis reden. Ohne Waffen, ohne Kleidung – und ohne Vertrauen.' }; },
    opts: [
      { l: 'Den Aufguss sabotieren', d: 'Beide fühlen sich verraten. Spannung +18.', f(S, x) { addTen(S, x.a, x.b, 18); return 'Ein Eimer Eiswasser zur falschen Zeit. Beide glauben an einen Anschlag.'; } },
      { l: 'Birkenzweige und Ruhe garantieren', d: 'Spannung −15, Meinung +15.', f(S, x) { addTen(S, x.a, x.b, -15); [[x.a, x.b], [x.b, x.a]].forEach(([i, j]) => S.rel[i][j].op = clamp(S.rel[i][j].op + 15, -100, 100)); return 'Nach drei Stunden Dampf sind sie rot wie Hummer – und fast Freunde.'; } },
      { l: 'Ignorieren', d: 'Der Dampf entscheidet.', def: 1, f(S, x) { addTen(S, x.a, x.b, -5); return 'Viel Schweiß, wenig Worte.'; } }] },
  wodka: { t: 'Wodka mit Inhalt', icon: 'wine', gen(S) { const g = dCult(S, 'ru'); if (!g) return null; return { g: g.id, txt: 'Ein Lkw voller „Wodka“ für die ' + gname(g.id) + ' wartet am Zoll. In jeder dritten Flasche steckt keine Flüssigkeit, sondern Munition.' }; },
    opts: [
      { l: 'Dem Zoll einen Tipp geben', d: 'Die Bratwa verliert ihre Lieferung.', f(S, x) { const g = dG(S, x.g); if (g) g.weapons = Math.max(0, g.weapons - 8); dH(g, 8); return 'Der Zoll öffnet die Flaschen. Es klirrt sehr metallisch.'; } },
      { l: 'Den Zollchef ablenken', d: 'Die Bratwa bekommt +12 Waffen.', f(S, x) { const g = dG(S, x.g); if (g) g.weapons += 12; return 'Der Zollchef bekommt einen Anruf wegen eines entlaufenen Hundes. Der Lkw rollt durch.'; } },
      { l: 'Ignorieren', d: 'Hängt davon ab, wie ehrlich der Zollchef ist.', def: 1, f(S, x) { const g = dG(S, x.g); const o = offBy(S, 'zollchef'); if (o && o.owner < 0 && o.integ > 60) { if (g) g.weapons = Math.max(0, g.weapons - 6); return 'Zollchef ' + o.name + ' riecht den Braten.'; } if (g) g.weapons += 8; return 'Der Lkw rollt durch. Na sdorowje.'; } }] },
  teezeremonie: { t: 'Die Teezeremonie', icon: 'coffee', gen(S) { const g = dCult(S, 'jp'); if (!g) return null; const o = pick(S, alive(S).filter(x => x.id !== g.id && S.rel[g.id][x.id].op < 10)); if (!o) return null; const c = dPoiK(S, ['teehaus', 'schrein', 'onsen']); return { a: g.id, b: o.id, ...dCell(c), txt: 'Der Kurokawa-Clan (' + gname(g.id) + ') lädt den Anführer der ' + gname(o.id) + ' zu einer Teezeremonie ein. In Klein-Tokio heißt das: Frieden – oder die letzte Warnung.' }; },
    opts: [
      { l: 'Den Gast vorbereiten', d: 'Alles läuft perfekt: Meinung +20.', f(S, x) { [[x.a, x.b], [x.b, x.a]].forEach(([i, j]) => S.rel[i][j].op = clamp(S.rel[i][j].op + 20, -100, 100)); addTen(S, x.a, x.b, -12); return 'Drei Verbeugungen, keine Fehler. Der Shogun nickt. Das ist mehr, als die meisten je bekommen.'; } },
      { l: 'Dem Gast falsche Regeln beibringen', d: 'Beleidigung! Spannung +22.', f(S, x) { addTen(S, x.a, x.b, 22); dR(dG(S, x.b), -2); return 'Schlürfen, Rühren im Uhrzeigersinn, Lob für den falschen Becher. Im Teehaus wird es sehr, sehr still.'; } },
      { l: 'Ignorieren', d: 'Der Tee wird kalt.', def: 1, f(S, x) { addTen(S, x.a, x.b, -4); return 'Höflichkeit, Schweigen, grüner Tee.'; } }] },
  pachinko: { t: 'Gezinkte Kugeln', icon: 'circle-dot', gen(S) { const c = dPoiK(S, ['pachinko', 'gamecenter', 'spielhalle'], true); if (!c) return null; const g = dG(S, c.owner); if (!g) return null; return { g: g.id, ...dCell(c), txt: 'Die Automaten ' + poiAt(c) + ' (' + gname(g.id) + ') sind manipuliert: Nur Stammgäste mit roter Karte gewinnen. Ein Rentner hat den Trick durchschaut und will Anzeige erstatten.' }; },
    opts: [
      { l: 'Dem Rentner helfen', d: 'Ermittlung wegen Betrugs, Hitze +8.', f(S, x) { const g = dG(S, x.g); dH(g, 8); dCase(S, dSold(S, g), 'erpressung', 30, 'Manipulierte Spielautomaten.'); return 'Herr Watanabe wird zum Volkshelden. Er bekommt eine rote Karte auf Lebenszeit – vom Bürgermeisteramt.'; } },
      { l: 'Den Rentner „entschädigen“', d: 'Gang −8.000 $, alles bleibt still.', f(S, x) { dTake(dG(S, x.g), 8000); return 'Herr Watanabe fährt in den Urlaub. Sehr weit weg, sehr lange.'; } },
      { l: 'Ignorieren', d: 'Die Kugeln rollen.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 9000; return 'Klack, klack, klack. Die Bank gewinnt.'; } }] },
  domino: { t: 'Domino um die Plaza', icon: 'dice-5', gen(S) { const g = dCult(S, 'lat'); if (!g) return null; const o = pick(S, alive(S).filter(x => x.id !== g.id)); if (!o) return null; const c = dPoiK(S, ['dominopark', 'plaza']); return { a: g.id, b: o.id, ...dCell(c), txt: 'In Klein-Havanna entscheidet ein Dominospiel zweier alter Männer, wer die Plaza kontrolliert: Don Ramón spielt für die ' + gname(g.id) + ', der Schuster Ottavio für die ' + gname(o.id) + '. Die halbe Straße wettet.' }; },
    opts: [
      { l: 'Don Ramón einen Stein zustecken', d: 'Gang A gewinnt die Plaza (Ansehen +4).', f(S, x) { dR(dG(S, x.a), 4); addTen(S, x.a, x.b, 6); return '„¡Capicúa!“ Don Ramón knallt den letzten Stein auf den Tisch. Die Plaza tanzt.'; } },
      { l: 'Ottavio helfen', d: 'Gang B gewinnt (Ansehen +4), Gang A schäumt.', f(S, x) { dR(dG(S, x.b), 4); addTen(S, x.a, x.b, 12); return 'Ottavio gewinnt mit der Doppel-Sechs. Die Gegenseite verlangt eine Revanche – mit Messern.'; } },
      { l: 'Ehrlich spielen lassen', d: 'Das Glück entscheidet.', def: 1, f(S, x) { const w = rnd(S) < 0.5 ? x.a : x.b; dR(dG(S, w), 3); return 'Ein ehrliches Spiel, vier Stunden, drei Flaschen Rum. Am Ende gewinnen die ' + gname(w) + '.'; } }] },
  zigarren: { t: 'Zigarrenladung', icon: 'package-open', gen(S) { const g = dCult(S, 'lat'); if (!g) return null; const o = pick(S, alive(S).filter(x => x.id !== g.id)); if (!o) return null; return { a: g.id, b: o.id, txt: 'Eine Schiffsladung handgerollter Zigarren für die ' + gname(g.id) + ' liegt im Hafen – und unter jeder Kiste ein doppelter Boden mit Bargeld. Die ' + gname(o.id) + ' haben Wind davon bekommen.' }; },
    opts: [
      { l: 'Die Empfänger warnen', d: 'Die Ladung kommt durch: +40.000 $.', f(S, x) { const g = dG(S, x.a); if (g) g.money += 40000; return 'Die Kisten werden nachts umgeladen. Am Morgen riecht der ganze Hafen nach Tabak.'; } },
      { l: 'Den Rivalen den Liegeplatz verraten', d: 'Überfall: Gang B +40.000 $, Spannung +20.', f(S, x) { const b = dG(S, x.b); if (b) b.money += 40000; addTen(S, x.a, x.b, 20); return 'Ein Überfall im Nebel. Die Zigarren rauchen jetzt die ' + gname(x.b) + '.'; } },
      { l: 'Ignorieren', d: 'Wer zuerst kommt …', def: 1, f(S, x) { if (rnd(S) < 0.5) { const g = dG(S, x.a); if (g) g.money += 30000; return 'Die Empfänger sind schneller.'; } const b = dG(S, x.b); if (b) b.money += 30000; addTen(S, x.a, x.b, 12); return 'Die Rivalen sind schneller. In Klein-Havanna wird nicht mehr gelacht.'; } }] },
  drachentanz: { t: 'Der Drachentanz', icon: 'flame', gen(S) { const c = dPoi(S, x => x.q === 'Chinatown'); if (!c) return null; const g = pick(S, alive(S)); if (!g) return null; return { g: g.id, ...dCell(c), q: 'Chinatown', txt: 'Zum Laternenfest soll der große Drachentanz durch Chinatown ziehen. Die ' + gname(g.id) + ' wollen den Drachen „sponsern“ – und darin Ware transportieren.' }; },
    opts: [
      { l: 'Den Drachen kontrollieren lassen', d: 'Ermittlung gegen den Träger, Hitze +10.', f(S, x) { const g = dG(S, x.g); dH(g, 10); dCase(S, dSold(S, g), 'dealen', 50, 'Ware im Drachenkostüm.'); return 'Die Polizei zieht dem Drachen den Schwanz ab. Darin: zwei Kilo und ein sehr verlegener Handlanger.'; } },
      { l: 'Das Fest schützen', d: 'Stimmung +8, kein Schmuggel.', f(S) { dM(S, 'Chinatown', 8); return 'Der Drache tanzt, die Laternen leuchten, und alle Anführer halten für eine Nacht still.'; } },
      { l: 'Ignorieren', d: 'Der Drache tanzt – mit Füllung.', def: 1, f(S, x) { const g = dG(S, x.g); if (g) g.money += 15000; dM(S, 'Chinatown', 3); return 'Ein prächtiges Fest. Der Drache wirkt etwas schwerfällig.'; } }] },
  wahrsagerin: { t: 'Die Wahrsagerin', icon: 'moon-star', gen(S) { const g = pick(S, alive(S)); if (!g) return null; const b = lead(S, g); if (!b) return null; const c = dPoiK(S, ['botanica', 'kraeuter', 'schrein', 'tempel']); return { g: g.id, c: b.id, ...dCell(c), txt: anf(b) + ' ' + dWho(b) + ' trifft keine Entscheidung ohne die eigene Wahrsagerin. Die ist bestechlich – und fragt dich, was sie morgen „sehen“ soll.' }; },
    opts: [
      { l: '„Krieg bringt Unglück“', d: 'Der Anführer wird vorsichtiger (Ehrgeiz −10).', f(S, x) { const g = dG(S, x.g); if (g) T(g).ehrgeiz = clamp(T(g).ehrgeiz - 10, 0, 99); return 'Die Karten zeigen den Turm. Der Anführer sagt alle Angriffe für eine Woche ab.'; } },
      { l: '„Die Sterne stehen günstig“', d: 'Der Anführer wird kühner (Ehrgeiz +10).', f(S, x) { const g = dG(S, x.g); if (g) T(g).ehrgeiz = clamp(T(g).ehrgeiz + 10, 0, 99); return 'Die Kristallkugel glüht. Der Anführer bestellt neue Waffen.'; } },
      { l: 'Ignorieren', d: 'Sie sieht, was sie sieht.', def: 1, f() { return 'Die Wahrsagerin sieht Nebel. Am Abend kommt Nebel. Ihr Ruf ist gesichert.'; } }] },
  sturmwarnung: { t: 'Sturmwarnung', icon: 'cloud-lightning', gen(S) { const gs = alive(S).filter(g => owned(S, g.id).some(c => c.q === 'Hafenviertel' || c.q === 'Strandpromenade')); if (!gs.length) return null; const g = pick(S, gs); return { g: g.id, txt: 'Der Wetterdienst warnt vor einem Orkan heute Nacht. Die ' + gname(g.id) + ' haben ein Lager voller Ware direkt am Wasser – und keine Ahnung.' }; },
    opts: [
      { l: 'Die Gang warnen', d: 'Die Ware ist sicher. Die Gang vertraut dir.', f(S, x) { const g = dG(S, x.g); if (g) T(g).paranoia = clamp(T(g).paranoia - 4, 0, 99); return 'Lastwagen im Regen, Kisten auf Paletten. Als das Wasser kommt, ist alles längst im Trockenen.'; } },
      { l: 'Schweigen', d: 'Die Gang verliert 30.000 $ Ware.', def: 1, f(S, x) { dTake(dG(S, x.g), 30000); return 'Am Morgen treiben Kartons im Hafenbecken. Die Möwen sind sehr zufrieden.'; } }] },
  kopfgeldjaeger: { t: 'Der Kopfgeldjäger', icon: 'crosshair', gen(S) { const c = shuffle(S, chars(S).filter(c => c.st === 'frei' && c.gang >= 0 && c.kills >= 2 && c.role !== 'boss'))[0]; if (!c) return null; return { c: c.id, g: c.gang, txt: 'Ein Kopfgeldjäger aus dem Ausland ist in der Stadt. Sein Ziel: ' + dWho(c) + '. Er fragt dich nach der Adresse – und legt 20.000 $ auf den Tisch.' }; },
    opts: [
      { l: 'Adresse geben', d: 'Das Ziel wird vielleicht getötet.', f(S, x) { const c = S.ch[x.c]; if (!c || c.st !== 'frei') return 'Zu spät.'; if (rnd(S) < 0.4) { killChar(S, c, null, 'von einem Kopfgeldjäger erschossen'); return 'Ein einziger Schuss aus 400 Metern. Der Fremde ist am Abend schon wieder weg.'; } if (c.role === 'boss' || c.role === 'kader') { bio(S, c, 'Streifschuss von einem Kopfgeldjäger – im Hinterzimmer verbunden.'); repAdd(S, c, 5, 'überlebt Kopfgeldjäger'); return 'Der Kopfgeldjäger verfehlt knapp. Ein Streifschuss – „' + c.nick + '“ lässt sich im Hinterzimmer verbinden und sinnt auf Rache.'; } injure(S, c, ri(S, 5, 12), 'Von einem Kopfgeldjäger angeschossen'); return 'Der Kopfgeldjäger verfehlt knapp. „' + c.nick + '“ liegt verletzt im Krankenhaus und sinnt auf Rache.'; } },
      { l: 'Das Ziel warnen', d: 'Untertauchen, Fahndung sinkt.', f(S, x) { const c = S.ch[x.c]; if (!c) return 'Zu spät.'; c.wanted = Math.max(0, (c.wanted || 0) - 1); return '„' + c.nick + '“ verschwindet für ein paar Tage in einer Datscha am Stadtrand.'; } },
      { l: 'Ignorieren', d: 'Der Jäger sucht weiter.', def: 1, f() { return 'Der Kopfgeldjäger findet nichts und fliegt nach Hause. Die Spesen waren hoch.'; } }] },
  zwillinge: { t: 'Die Zwillinge', icon: 'users', gen(S) { const p = dTwo(S); if (!p) return null; const a = dSold(S, p[0]), b = dSold(S, p[1]); if (!a || !b) return null; return { a: p[0].id, b: p[1].id, c: a.id, txt: 'Überraschung: ' + dWho(a) + ' und ' + dWho(b) + ' sind Zwillinge, bei der Geburt getrennt. Nur du weißt es – dank eines alten Krankenhausarchivs.' }; },
    opts: [
      { l: 'Die beiden zusammenführen', d: 'Spannung zwischen den Gangs −12.', f(S, x) { addTen(S, x.a, x.b, -12); return 'Ein Treffen im Café, ein Blick, Tränen. Die Gangs wissen nicht, ob sie das rührend oder gefährlich finden sollen.'; } },
      { l: 'Einen als Spion nutzen', d: 'Gang B wird misstrauisch, Spannung +8.', f(S, x) { S.rel[x.b][x.a].op = clamp(S.rel[x.b][x.a].op - 10, -100, 100); addTen(S, x.a, x.b, 8); return 'Ein Zwilling erzählt dem anderen alles. Und der erzählt es dem eigenen Anführer.'; } },
      { l: 'Ignorieren', d: 'Das Geheimnis bleibt im Archiv.', def: 1, f() { return 'Das Archiv verstaubt weiter.'; } }] },
  streik: { t: 'Der Streik', icon: 'users', gen(S) { const o = offBy(S, 'gewerkschaft'); const g = pick(S, alive(S).filter(g => owned(S, g.id).some(c => c.q === 'Hafenviertel'))); if (!o || !g || o.owner >= 0) return null; return { g: g.id, txt: 'Gewerkschaftschef ' + o.name + ' plant einen Generalstreik im Hafen. Die ' + gname(g.id) + ' würden ihn gern „überzeugen“, das sein zu lassen.' }; },
    opts: [
      { l: 'Den Streik unterstützen', d: '3 Tage Hafen still, die Gang verliert Einnahmen.', f(S) { S.city.mods = (S.city.mods || []).concat({ t: 'hafen', m: 0.3, until: S.day + 3 }); const o = offBy(S, 'gewerkschaft'); if (o) o.integ = clamp(o.integ + 5, 0, 99); return 'Feuerfässer, Trillerpfeifen, keine Kräne. Der Hafen schweigt.'; } },
      { l: 'Den Kontakt zur Gang herstellen', d: 'Die Gang wirbt ihn an (Stufe 2).', f(S, x) { const o = offBy(S, 'gewerkschaft'); const g = dG(S, x.g); if (!o || !g || o.owner >= 0) return 'Zu spät.'; o.court = { g: g.id, st: 2, d: S.day, dr: 0 }; return 'Ein Abendessen mit viel Fleisch und noch mehr Versprechen.'; } },
      { l: 'Ignorieren', d: 'Mal sehen.', def: 1, f() { return 'Der Streik wird auf nächsten Monat verschoben.'; } }] },
  antrag: { t: 'Der Heiratsantrag', icon: 'gem', gen(S) { const g = pick(S, alive(S)); const c = dSold(S, g); if (!c) return null; return { g: g.id, c: c.id, txt: dWho(c) + ' will morgen einen Heiratsantrag machen – mit einem Ring, der eindeutig aus dem letzten Juwelierraub stammt. Die Angebetete ist Polizistin.' }; },
    opts: [
      { l: 'Den Ring austauschen', d: 'Romantik gerettet, keine Spur.', f(S, x) { const c = S.ch[x.c]; if (c) repAdd(S, c, 5, 'Antrag'); return 'Ein Ring aus dem Kaufhaus. Sie sagt Ja – und bemerkt nichts. Vorerst.'; } },
      { l: 'Sie warnen', d: 'Ermittlung gegen den Bräutigam (Beweise 40).', f(S, x) { dCase(S, S.ch[x.c], 'raub', 40, 'Hinweis der eigenen Verlobten.'); return 'Sie erkennt den Ring aus der Fahndungsliste. Statt Champagner gibt es Handschellen.'; } },
      { l: 'Ignorieren', d: 'Liebe ist blind.', def: 1, f(S, x) { if (rnd(S) < 0.35) { dCase(S, S.ch[x.c], 'raub', 30, 'Ring aus Juwelierraub identifiziert.'); return 'Sie sagt Ja. Dann sieht sie sich den Ring genauer an.'; } return 'Sie sagt Ja. Die Hochzeit wird groß.'; } }] },
  blutgruppe: { t: 'Blut ist dicker', icon: 'heart-pulse', gen(S) { const p = dTwo(S); if (!p) return null; const b = lead(S, p[0]); if (!b || b.st !== 'frei') return null; return { a: p[0].id, b: p[1].id, c: b.id, txt: anf(b) + ' ' + dWho(b) + ' liegt nach einem Unfall im Krankenhaus und braucht eine seltene Blutgruppe. Der einzige passende Spender der Stadt: ein Handlanger der verfeindeten ' + gname(p[1].id) + '.' }; },
    opts: [
      { l: 'Den Spender überzeugen', d: 'Der Anführer überlebt. Spannung −20.', f(S, x) { addTen(S, x.a, x.b, -20); S.rel[x.a][x.b].op = clamp(S.rel[x.a][x.b].op + 25, -100, 100); return 'Eine Infusion, eine Umarmung. Der Anführer schickt der anderen Gang einen Präsentkorb.'; } },
      { l: 'Den Spender verschwinden lassen', d: 'Der Anführer schwebt in Lebensgefahr.', f(S, x) { const b = S.ch[x.c]; const g = dG(S, x.a); if (b && b.st === 'frei' && g && g.leader.cid === b.id && rnd(S) < 0.45) { leaderDies(S, g, 'stirbt im Krankenhaus – für die seltene Blutgruppe fand sich kein Spender', []); return 'Die Ärzte kämpfen die ganze Nacht. Vergeblich.'; } if (b && b.st === 'frei') injure(S, b, 10, 'Schwer verwundet – Notoperation'); return 'Der Anführer überlebt knapp – dank einer Blutbank aus der Nachbarstadt.'; } },
      { l: 'Ignorieren', d: 'Die Ärzte tun, was sie können.', def: 1, f(S, x) { const b = S.ch[x.c]; if (b && b.st === 'frei') injure(S, b, 6, 'Schwer verwundet – Notoperation'); return 'Eine Blutbank aus der Nachbarstadt hilft. Der Anführer ist bald wieder auf den Beinen.'; } }] },
  sprayer: { t: 'Wettstreit der Sprayer', icon: 'pen-tool', gen(S) { const p = dTwo(S); if (!p) return null; const c = dPoiK(S, ['hbf', 'unterfuehrung', 'skaterpark', 'busbahnhof']); return { a: p[0].id, b: p[1].id, ...dCell(c), txt: 'Die Sprayer der ' + gname(p[0].id) + ' und der ' + gname(p[1].id) + ' wollen ihren Streit auf einer Mauer am Bahnhof austragen: Wer das bessere Bild malt, bekommt die Ecke.' }; },
    opts: [
      { l: 'Als Jury auftreten', d: 'Fairer Wettkampf: Spannung −10.', f(S, x) { addTen(S, x.a, x.b, -10); return 'Eine Nacht, zwei Bilder, eine begeisterte Menge. Am Morgen: Unentschieden – und ein Kunstwerk.'; } },
      { l: 'Farbe von Gang A verdünnen', d: 'Gang B gewinnt, Spannung +10.', f(S, x) { addTen(S, x.a, x.b, 10); dR(dG(S, x.b), 2); return 'Das Bild von Gang A läuft im Regen davon. Die Ecke gehört jetzt den anderen.'; } },
      { l: 'Ignorieren', d: 'Die Mauer wird bunt.', def: 1, f() { return 'Am nächsten Tag streicht die Stadt die Mauer grau. Beide Gangs sind sich einig: Banausen.'; } }] },
});
Object.assign(DEC, DEC2);
/* ---------- v0.6: gangspezifische Entscheidungen (Daten in gdec.js) ---------- */
const NDEC = (root && root.NS_NDEC) || (typeof require === 'function' ? (function () { try { return require('./ndec.js'); } catch (e) { return { COP: [], VIP: [] }; } })() : { COP: [], VIP: [] });
const GDEC = (root && root.NS_GDEC) || (typeof require === 'function' ? (function () { try { return require('./gdec.js'); } catch (e) { return {}; } })() : {});
function gdRival(S, g) { const w = warsOf(S, g.id)[0]; if (w) { const o = (w.A.includes(g.id) ? w.B : w.A).find(x => S.gangs[x] && S.gangs[x].alive); if (o != null) return S.gangs[o]; }
  return alive(S).filter(o => o.id !== g.id).sort((a, b) => (S.rel[g.id][a.id].op - (S.ten ? (S.ten[tk(g.id, a.id)] || 0) : 0)) - (S.rel[g.id][b.id].op - (S.ten ? (S.ten[tk(g.id, b.id)] || 0) : 0)))[0] || null; }
function gdHq(S, g) { return (S.hqb || []).find(h => h.orig === g.id) || null; }
function gdFill(t, x, S) { const c = x.c != null ? S.ch[x.c] : null; const h = x.hq != null ? S.hqb[x.hq] : null;
  return String(t).replace(/\{G\}/g, gname(x.g)).replace(/\{R\}/g, x.r != null ? gname(x.r) : 'die Konkurrenz').replace(/\{C\}/g, c ? '„' + c.nick + '“' : 'ein Handlanger').replace(/\{HQ\}/g, h ? hqName(h) : 'das Hauptquartier').replace(/\{Q\}/g, h ? quarterOf(h.x, h.y) : 'der Stadt'); }
function gdEff(S, x, e) { const g = dG(S, x.g); if (!g) return false; const r = x.r != null ? dG(S, x.r) : null; const c = x.c != null ? S.ch[x.c] : null; const h = x.hq != null && S.hqb ? S.hqb[x.hq] : null;
  if (e.m) g.money = Math.max(0, g.money + e.m); if (e.h) g.heat = clamp(g.heat + e.h, 0, 100); if (e.r) g.respect = clamp(g.respect + e.r, 0, 100); if (e.w) g.weapons = Math.max(0, g.weapons + e.w); if (e.mem) g.members = Math.max(1, g.members + e.mem); if (e.pk) { const n = Math.min(e.pk, Math.max(0, g.members - 3)); if (n > 0) { g.members -= n; g.pend.push({ n, f: 'knast', by: -1, how: 'festgenommen (' + (e.why || 'Razzia') + ')' }); } }
  if (r) { if (e.ten) addTen(S, g.id, r.id, e.ten); if (e.op) { S.rel[r.id][g.id].op = clamp(S.rel[r.id][g.id].op + e.op, -100, 100); S.rel[g.id][r.id].op = clamp(S.rel[g.id][r.id].op + e.op / 2, -100, 100); } if (e.rr) r.respect = clamp(r.respect + e.rr, 0, 100); if (e.rm) r.money = Math.max(0, r.money + e.rm); if (e.rmem) r.members = Math.max(1, r.members + e.rmem);
    if (e.war && !warBetween(S, g.id, r.id)) startWar(S, g.id, r.id, e.why ? gdFill(e.why, x, S) : 'Entscheidung im Hinterzimmer', e.war, []);
    if (e.peace) { const w = warBetween(S, g.id, r.id); if (w) endWar(S, w, 'Waffenstillstand', null, null); } }
  if (c && (c.st === 'frei' || e.free)) { if (e.loy) c.tr.loyal = clamp(c.tr.loyal + e.loy, 0, 99); if (e.crep) repAdd(S, c, e.crep, 'Entscheidung'); if (e.jail) jail(S, c, e.jail, e.jw || 'Entscheidung'); }
  if (h) { if (e.hq === 'up' && h.lvl < 3 && !h.lost) h.lvl++; if (e.hq === 'fix') h.dmg = 0; if (e.hq === 'dmg') h.dmg = (h.dmg || 0) + 1; if (e.hq === 'down' && h.lvl > 1) h.lvl--; }
  if (c && e.free && c.st === 'knast') { c.st = 'frei'; c.until = 0; jclose(S, c, 'Ausgebrochen'); bio(S, c, 'Bricht aus dem Gefängnis aus.'); }
  if (e.chain) chainDec(S, 'gd_' + e.chain, e.cd || ri(S, 4, 8), { g: g.id, c: x.c, r: x.r, gut: e.gut ? 1 : 0 });
  gdEff7(S, x, e, g, r, c); return true; }
function gdEff7(S, x, e, g, r, c) {
  // v0.9 Kriegseffekte
  if (r && (e.cap || e.lose)) { const take = (from, to, n) => { let k = 0; for (let i = 0; i < n; i++) { const cs = owned(S, from.id).filter(z => capturable(z) && !(z.x === from.hq[0] && z.y === from.hq[1]) && z.hqi == null && neigh(S, z).some(nb => nb.owner === to.id)); const z = cs.length ? pick(S, cs) : null; if (!z) break; z.owner = to.id; k++; fx(S, 'boom', z.x, z.y, to.color); } if (k) { const w = warBetween(S, g.id, r.id); if (w) { wL(w, from.id).blocks += k; wL(w, to.id).gain += k; } } return k; };
    if (e.cap) take(r, g, e.cap); if (e.lose) take(g, r, e.lose); }
  const wpend = (G2, n, by) => { if (!n || !G2) return; const w = warBetween(S, g.id, r ? r.id : -1); G2.members = Math.max(1, G2.members - n); G2.pend.push({ n, f: 'kampf', by, kp: 0.45, war: w ? w.id : null }); };
  if (e.cas) wpend(g, e.cas, r ? r.id : null); if (e.rcas && r) wpend(r, e.rcas, g.id);
  if (r && (e.wy || e.rwy)) { const w = warBetween(S, g.id, r.id); if (w) { if (e.wy) w.weary[g.id] = Math.max(0, (w.weary[g.id] || 0) + e.wy); if (e.rwy) w.weary[r.id] = Math.max(0, (w.weary[r.id] || 0) + e.rwy); } }
  if (e.ehre) ehre(g, e.ehre);
  if (e.civ) { const q = hqQ(S, g); g.heat = clamp(g.heat + 8 * e.civ, 0, 100); S.mood[q] = clamp(moodOf(S, q) - 5 * e.civ, 0, 100); S.stats.civ = (S.stats.civ || 0) + e.civ; if (e.civ >= 2 && memOk(S, 'civhead', 15)) { memSet(S, 'civhead'); log(S, { text: 'Unschuldige im Kreuzfeuer: Beim Krieg der ' + gname(g.id) + (r ? ' gegen die ' + gname(r.id) : '') + ' werden Passanten verletzt. Die Stadt ist wütend, die Polizei greift durch.', type: 'polizei', color: '#ff6b86', gangs: [g.id].concat(r ? [r.id] : []), big: true, title: 'Zivile Opfer', head: 'Passanten im Kugelhagel', story: 'Ein Kinderwagen, eine Bushaltestelle, ein zerschossenes Schaufenster. Für die Stadt ist eine Grenze überschritten.' }); } }
  if (e.gv && r) grv(S, r.id, g.id, e.gv, GRV[e.gv] + ' (' + (DEC[x.dk] ? DEC[x.dk].t : 'Entscheidung') + ')', 16);
  if (e.lux && c && c.st !== 'tot') { const ks = Object.keys(CATALOG).filter(k => CATALOG[k].price <= e.lux && CATALOG[k].price >= e.lux * 0.35); if (ks.length) { const k = ks.reduce((a, b) => CATALOG[b].price > CATALOG[a].price ? b : a); const it = CATALOG[k]; const cur = c.items.findIndex(z => CATALOG[z].cat === it.cat); if (cur >= 0 && CATALOG[c.items[cur]].price < it.price) c.items.splice(cur, 1); if (!c.items.some(z => CATALOG[z].cat === it.cat)) { c.items.push(k); iget(S, c, k, 'Erworben (Hinterzimmer-Entscheidung)'); repAdd(S, c, it.rep, 'Statussymbol'); bio(S, c, 'Bekommt: ' + it.name + '.'); } } }
  if (e.tres) { const gk = g.pkey || g.key; const ks = Object.keys(TREAS).filter(k => TREAS[k].gk === gk && !(S.tres || {})[k]); if (ks.length) { const k = ks[0]; g.money -= Math.min(Math.max(0, g.money), TREAS[k].price); S.tres[k] = { o: g.id, h: g.id, d: S.day, by: null }; log(S, { text: 'Die ' + gname(g.id) + ' erwerben einen neuen Gang-Schatz: ' + TREAS[k].name + '. ' + TREAS[k].d, type: 'luxus', color: TREAS[k].col, gangs: [g.id], prio: 1 }); } else g.money -= 8000; }
  if (e.steal && r) { const ks = tresOf(S, r.id); if (ks.length) tresCoup(S, g, r, pick(S, ks)); }
  if (e.back) { const ks = Object.keys(S.tres || {}).filter(k => S.tres[k].o === g.id && S.tres[k].h !== g.id && S.gangs[S.tres[k].h] && S.gangs[S.tres[k].h].alive); if (ks.length) { const k = ks[0]; const h = S.gangs[S.tres[k].h]; if (e.back === 2) { tresMove(S, k, g.id); h.money += 45000; log(S, { text: 'Rückkauf: Die ' + gname(g.id) + ' kaufen ' + TREAS[k].name + ' von den ' + gname(h.id) + ' zurück.', type: 'besitz', color: TREAS[k].col, gangs: [g.id, h.id], prio: 1 }); } else tresCoup(S, g, h, k, 1); } }
  if (e.rob && r && c && c.st === 'frei') { const vs = chars(S).filter(z => z.gang === r.id && z.st === 'frei' && z.items.some(k => CATALOG[k].cat !== 'haus')); if (vs.length) { const v = pick(S, vs); const ks = v.items.filter(k => CATALOG[k].cat !== 'haus'); const k = ks.reduce((a, b) => CATALOG[b].price > CATALOG[a].price ? b : a); v.items.splice(v.items.indexOf(k), 1); c.hot = (c.hot || []).concat([{ k, from: v.id, fg: r.id, d: S.day }]).slice(-5); bio(S, c, 'Raubt „' + v.nick + '“ (' + gname(r.id) + ') aus: ' + CATALOG[k].name + '.'); bio(S, v, 'Ausgeraubt: ' + CATALOG[k].name + ' weg.'); grv(S, r.id, g.id, CATALOG[k].price >= 40000 ? 'lux' : 'raub', 'Raubüberfall auf „' + v.nick + '“ (' + CATALOG[k].name + ')', 14); } }
  if (e.fence && c && c.hot && c.hot.length) { const h = c.hot.shift(); if (e.fence === 2) { const ow = S.ch[h.from]; if (ow && ow.st !== 'tot') ow.items.push(h.k); iget(S, ow, h.k, 'Zurückgekauft vom Hehler'); } else cm(S, c, Math.round(CATALOG[h.k].price * 0.4), 'Hehlerei: ' + CATALOG[h.k].name); }
  if (e.trib && r) { const w = warBetween(S, g.id, r.id); if (w && !w.result) { const tr = tribute(S, w, r.id, g.id); S.stats.peaceBought = (S.stats.peaceBought || 0) + 1; endWar(S, w, 'Frieden', r.id, g.id, { tribDone: tr || 'Unterwerfung' }); } }
}
Object.keys(GDEC).forEach(gk => (GDEC[gk] || []).forEach((D, i) => { const key = 'gd_' + (D.id || (gk.replace(/[^a-z0-9]/gi, '').toLowerCase() + i));
  DEC[key] = { t: D.t, icon: D.icon || 'flame', gk, chain: D.chain ? 1 : 0, gen(S, cd) {
      if (D.chain && !cd) return null;
      const g = cd ? dG(S, cd.g) : pick(S, alive(S).filter(o => gk === '*' || (o.pkey || o.key) === gk)); if (!g || (gk !== '*' && (g.pkey || g.key) !== gk)) return null;
      const hq = gdHq(S, g); if (D.q === 'hq' && (!hq || hq.lost)) return null; if (D.q === 'lost' && (!hq || !hq.lost)) return null; if (D.q === 'war' && !warsOf(S, g.id).length) return null; if (D.q === 'peace' && warsOf(S, g.id).length) return null;
      let r = cd && cd.r != null && dG(S, cd.r) ? S.gangs[cd.r] : gdRival(S, g); if (!r && /\{R\}/.test(JSON.stringify(D))) return null;
      if (D.need === 'rtres') { if (!r || !tresOf(S, r.id).length) { const o2 = alive(S).filter(o => o.id !== g.id && tresOf(S, o.id).length && S.rel[g.id][o.id].op < 0); if (!o2.length) return null; r = pick(S, o2); } }
      if (D.need === 'lost') { const ks = Object.keys(S.tres || {}).filter(k => S.tres[k].o === g.id && S.tres[k].h !== g.id && dG(S, S.tres[k].h)); if (!ks.length) return null; r = S.gangs[S.tres[ks[0]].h]; }
      if (D.need === 'loot') { const th = chars(S).find(z => z.gang === g.id && z.st === 'frei' && z.hot && z.hot.length); if (!th) return null; cd = Object.assign({}, cd || {}, { c: th.id }); const fg = dG(S, th.hot[0].fg); if (fg) r = fg; }
      const c = D.q === 'jail' ? pick(S, chars(S).filter(z => z.gang === g.id && z.st === 'knast' && z.until > S.day + 3 && z.until < S.day + 900)) : cd && cd.c != null && S.ch[cd.c] && S.ch[cd.c].st === 'frei' ? S.ch[cd.c] : (D.boss ? lead(S, g) : dSold(S, g)) || lead(S, g); if (!c) return null;
      const x = { g: g.id, r: r ? r.id : null, c: c.id, hq: hq ? S.hqb.indexOf(hq) : null, dk: key }; if (hq && /\{HQ\}/.test(D.txt)) { x.x = hq.x; x.y = hq.y; } x.txt = gdFill(D.txt, x, S); return x; },
    opts: D.o.map(o => ({ l: o.l, d: o.d, def: o.def ? 1 : 0, fxE: o.e, fxF: o.f, fxP: o.p, fxK: 'gd', f(S, x) { const g = dG(S, x.g); if (!g) return 'Zu spät – die Gang gibt es nicht mehr.';
        if (o.p != null && rnd(S) >= o.p) { gdEff(S, x, o.f || {}); return gdFill(o.no || 'Es geht schief.', x, S); }
        gdEff(S, x, o.e || {}); return gdFill(o.ok, x, S); } })) }; }));

/* ---------- v0.9 (t43u): Entscheidungen für Polizisten und Promis ---------- */
function ndPick(S, arr) { return arr.length ? arr[ri(S, 0, arr.length - 1)] : null; }
function ndTopGang(S, q) { const al = alive(S); if (!al.length) return null; if (q) { const m = al.map(g => [g, (gangQs(S, g)[q] || 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); if (m.length) return m[ri(S, 0, Math.min(2, m.length - 1))][0]; } return ndPick(S, al); }
function ndRival(S, g) { if (!g) return null; const o = alive(S).filter(x => x.id !== g.id).sort((a, b) => S.rel[g.id][a.id].op - S.rel[g.id][b.id].op); return o.length ? o[ri(S, 0, Math.min(2, o.length - 1))] : null; }
function ndFill(t, x, S) { const g = x.g != null ? S.gangs[x.g] : null, r = x.r != null ? S.gangs[x.r] : null; const c = x.cop != null ? copById(S, x.cop) : null, v = x.vip != null ? vipById(S, x.vip) : null; const k = x.k != null ? copById(S, x.k) : null, v2 = x.v2 != null ? vipById(S, x.v2) : null;
  return String(t || '').replace(/\{P\}/g, c ? copName(c) : v ? v.name : '').replace(/\{G\}/g, g ? gname(g.id) : 'Gang').replace(/\{R\}/g, r ? gname(r.id) : 'Rivalen').replace(/\{Q\}/g, x.q || '').replace(/\{K\}/g, k ? copName(k) : 'ein Kollege').replace(/\{V\}/g, v2 ? v2.name : 'ein anderer Promi'); }
function copById(S, id) { return (S.cops || []).find(c => c.id === id) || null; }
function vipById(S, id) { return (S.vips || []).find(v => v.id === id) || null; }
function ndAiCop(S, c, a) { const L = copLvl(c); return a === 'clean' ? c.integ + (c.ab === 'eisern' ? 40 : 0) : a === 'dirty' || a === 'greedy' ? 100 - c.integ + (c.ab === 'spieler' ? 20 : 0) - (c.ab === 'eisern' ? 120 : 0) : a === 'ambit' ? 35 + L * 6 + (c.rep > 500 ? 10 : 0) : a === 'brave' ? 35 + (c.ab === 'schuetze' || c.ab === 'sek' ? 25 : 0) + (c.integ > 60 ? 5 : 0) : 45 + (c.age > 55 ? 10 : 0); }
function ndAiVip(S, v, a) { return a === 'greedy' ? v.greed : a === 'loyal' ? v.loyal : a === 'fame' ? 20 + 100 - v.fame / 12 : a === 'wild' ? (v.greed + 100 - v.loyal) / 2 : 45; }
function ndCtx(S, kind, D) {
  if (kind === 'cop') { const pool = (S.cops || []).filter(c => c.st === 'dienst'); if (!pool.length) return null; const q0 = D.q;
    const ok = pool.filter(c => q0 === 'bribed' ? c.bribeN > 0 && Object.keys(c.bribes).some(i => S.gangs[i] && S.gangs[i].alive) : q0 === 'clean' ? c.integ >= 60 : q0 === 'dirty' ? c.integ <= 45 && c.ab !== 'eisern' : q0 === 'rank' ? copLvl(c) >= 4 : q0 === 'low' ? copLvl(c) <= 3 : q0 === 'old' ? c.age >= 56 : q0 === 'susp' ? c.susp > 0.5 : q0 === 'mate' ? pool.some(o => o !== c && o.q === c.q) : q0 === 'war' ? activeWars(S).some(w => w.q === c.q) : q0 === 'fallen' ? S.cops.some(o => o.st === 'tot' && o.dd != null && S.day - o.dd < 45 && o.kg != null && S.gangs[o.kg] && S.gangs[o.kg].alive) : true);
    const c = ndPick(S, ok); if (!c) return null; let g = null;
    if (q0 === 'bribed') g = S.gangs[+ndPick(S, Object.keys(c.bribes).filter(i => S.gangs[i] && S.gangs[i].alive))];
    else if (q0 === 'fallen') { const o = S.cops.filter(o => o.st === 'tot' && o.dd != null && S.day - o.dd < 45 && o.kg != null && S.gangs[o.kg] && S.gangs[o.kg].alive).sort((a, b) => b.dd - a.dd)[0]; g = S.gangs[o.kg]; }
    else g = ndTopGang(S, c.q); if (!g) return null;
    const r = /\{R\}/.test(JSON.stringify(D)) ? ndRival(S, g) : null; if (/\{R\}/.test(D.txt) && !r) return null;
    const k = q0 === 'mate' || /\{K\}/.test(JSON.stringify(D)) ? ndPick(S, pool.filter(o => o !== c && o.q === c.q)) || ndPick(S, pool.filter(o => o !== c)) : null;
    const x = { cop: c.id, g: g.id, r: r ? r.id : null, k: k ? k.id : null, q: c.q, pn: copName(c) };
    let best = -1, bi = 0; D.o.forEach((o, i) => { const sc = ndAiCop(S, c, o.ai || 'safe') + rr(S, -15, 15); if (sc > best) { best = sc; bi = i; } }); x.ai = bi; return x; }
  const pool = (S.vips || []).filter(v => v.st === 'aktiv'); if (!pool.length) return null; const q0 = D.q;
  const ok = pool.filter(v => q0 === 'free' ? v.gang < 0 : q0 === 'gang' || q0 === 'gangrival' ? v.gang >= 0 && S.gangs[v.gang] && S.gangs[v.gang].alive : q0 === 'rivalv' ? pool.length > 1 : q0 === 'wild' ? v.greed > 55 || v.loyal < 45 : q0 === 'comeback' ? v.fall && S.day - v.fall < 60 : q0 === 'rich' ? v.money >= 100000 : q0 === 'famous' ? v.fame >= 500 : true);
  const v = ndPick(S, ok); if (!v) return null; let g = v.gang >= 0 && S.gangs[v.gang] && S.gangs[v.gang].alive ? S.gangs[v.gang] : null;
  if (!g) { const al = alive(S).filter(o => gLvl(o) >= 2); g = al.sort((a, b) => (v.likes.includes(b.pkey || b.key) ? 30 : 0) + gLvl(b) * 5 - (v.likes.includes(a.pkey || a.key) ? 30 : 0) - gLvl(a) * 5)[ri(S, 0, Math.min(3, al.length - 1))]; } if (!g) return null;
  if (q0 === 'gang' || q0 === 'gangrival') { if (v.gang !== g.id) return null; }
  const r = /\{R\}/.test(JSON.stringify(D)) ? ndRival(S, g) : null; if (/\{R\}/.test(D.txt) && !r) return null;
  const v2 = /\{V\}/.test(JSON.stringify(D)) ? ndPick(S, pool.filter(o => o !== v)) : null; if (/\{V\}/.test(D.txt) && !v2) return null;
  const x = { vip: v.id, g: g.id, r: r ? r.id : null, v2: v2 ? v2.id : null, q: hqQ(S, g), pn: v.name };
  let best = -1, bi = 0; D.o.forEach((o, i) => { const sc = ndAiVip(S, v, o.ai || 'safe') + rr(S, -15, 15); if (sc > best) { best = sc; bi = i; } }); x.ai = bi; return x; }
function ndEff(S, x, e) { e = e || {}; const g = x.g != null && S.gangs[x.g] && S.gangs[x.g].alive ? S.gangs[x.g] : null, r = x.r != null && S.gangs[x.r] && S.gangs[x.r].alive ? S.gangs[x.r] : null; const c = x.cop != null ? copById(S, x.cop) : null, v = x.vip != null ? vipById(S, x.vip) : null;
  const gEff = (G, p) => { if (!G) return; if (e[p + 'h']) G.heat = clamp(G.heat + e[p + 'h'], 0, 100); if (e[p + 'r']) G.respect = clamp(G.respect + e[p + 'r'], 0, 100); if (e[p + 'm']) { const m = Math.max(-G.money * 0.5, e[p + 'm']); G.money += Math.round(m); led(S, G, m > 0 ? 'Einnahme (Entscheidung)' : 'Verlust (Entscheidung)', Math.round(m), true); }
    const kn = e[p + 'k']; if (kn) { const n = Math.min(kn, Math.max(0, G.members - G.lts.length - 2)); if (n > 0) { G.members -= n; G.pend.push({ n, f: 'knast', by: -1, how: c ? 'von ' + copName(c) + ' festgenommen' : 'festgenommen' }); if (c) c.arrests += n; } }
    const kl = e[p + 'kl']; if (kl) { const l0 = G.lts.find(l => S.ch[l.cid] && S.ch[l.cid].st === 'frei'); const lt = l0 ? S.ch[l0.cid] : null; if (lt) fate(S, lt.id, 'knast', { days: ri(S, 15, 40), how: c ? 'Zugriff von ' + copName(c) : 'Zugriff der Polizei' }); if (!lt || lt.st !== 'knast') { if (G.members > 1) { G.members -= 1; G.pend.push({ n: 1, f: 'knast', by: -1, how: 'U-Haft nach gezieltem Zugriff' }); } } if (c) c.arrests++; } };
  gEff(g, 'g'); gEff(r, 'r');
  if (g && e.gw) g.weapons = Math.max(0, g.weapons + e.gw);
  if (g && e.gmem && e.gmem < 0 && g.members > g.lts.length + 3) { g.members -= 1; g.pend.push({ n: 1, f: 'quit' }); }
  if (g && e.grec) g.members += e.grec;
  if (e.qm && x.q && S.mood) S.mood[x.q] = clamp(moodOf(S, x.q) + e.qm, 0, 100);
  if (e.ten && g && r) addTen(S, g.id, r.id, e.ten);
  if (c) { const l0 = copLvl(c);
    if (e.ci) c.integ = clamp(c.integ + e.ci, c.ab === 'eisern' ? 70 : 1, 99); if (e.cr) c.rep = clamp(c.rep + e.cr, 0, 1000); if (e.cm) cm(S, c, e.cm, 'Entscheidung'); if (e.cs) c.susp = Math.max(0, c.susp + e.cs);
    if (e.bribe && g) { const amt = Math.round(e.bribe * 1000 * (1 + copLvl(c) / 4)); if (g.money > amt) { g.money -= amt; led(S, g, 'Schmiergeld an Polizei', -amt, true); cm(S, c, amt, 'Bestechungsgeld: ' + g.name); c.bribes[g.id] = (c.bribes[g.id] || 0) + amt; c.bribeN++; g.copB = (g.copB || 0) + 1; } }
    if (e.move) { const qs = QUARTER_LIST.filter(q => q !== c.q); c.q = ndPick(S, qs); copLog(S, c, 'Versetzt ins Revier ' + c.q + '.'); }
    if (e.cst === 'suspendiert') { c.st = 'suspendiert'; S.stats.copSusp = (S.stats.copSusp || 0) + 1; } else if (e.cst === 'pension') c.st = 'pension'; else if (e.cst === 'verletzt') { c.st = 'verletzt'; c.until = S.day + ri(S, 8, 25); c.wounds++; } else if (e.cst === 'tot') { c.st = 'tot'; c.dd = S.day; c.kg = g ? g.id : null; }
    if (copLvl(c) > l0) copLog(S, c, 'Befördert: ' + copRank(c) + '.');
    if (e.kst && x.k != null) { const k = copById(S, x.k); if (k && k.st === 'dienst') { k.st = e.kst; copLog(S, k, 'Suspendiert – gemeldet von ' + copName(c) + '.'); } }
    if (e.ki && x.k != null) { const k = copById(S, x.k); if (k) k.integ = clamp(k.integ + e.ki, 1, 99); } }
  if (v) { if (e.vf) v.fame = clamp(v.fame + e.vf, 0, 999); if (e.vm) cm(S, v, Math.max(-v.money, e.vm), 'Entscheidung'); if (e.vl) v.loyal = clamp(v.loyal + e.vl, 0, 100); if (e.vg) v.greed = clamp(v.greed + e.vg, 0, 100);
    if (e.vjoin && g && v.gang !== g.id) vipSign(S, v, g, 'eigene Entscheidung');
    if (e.vswap && r) vipSign(S, v, r, 'Seitenwechsel');
    if (e.vleave && v.gang >= 0) { vipLog(S, v, 'Trennt sich von den ' + S.gangs[v.gang].name + '.'); v.gang = -1; }
    if (e.vreha) { vipAway(S, v, 'reha', e.vreha, 'Entzugsklinik'); }
    if (e.vpause) { v.st = 'pause'; v.until = S.day + e.vpause; v.fall = S.day + e.vpause; S.stats.vipFall = (S.stats.vipFall || 0) + 1; }
    if (e.vinf) { v.inf = S.day; }
    if ((e.v2f || e.vfeud) && x.v2 != null) { const v2 = vipById(S, x.v2); if (v2) { if (e.v2f) v2.fame = clamp(v2.fame + e.v2f, 0, 999); if (e.vfeud) { v.feud = v2.id; v2.feud = v.id; vipLog(S, v2, 'Fehde mit ' + v.name + '.'); } } } } }
/* ---------- v0.9 t55u: Promi-Zustände mit echter Wirkung + Gang↔Promi-Entscheidungen ---------- */
const VST_N = { aktiv: 'Aktiv', verletzt: 'Im Krankenhaus', reha: 'In der Reha / im Entzug', weg: 'Untergetaucht / im Ausland', pause: 'Karrierepause', knast: 'Im Knast', geisel: 'Entführt', tot: 'Verstorben' };
function vipFoe(S, v, gid, why) { if (gid == null || gid < 0 || !S.gangs[gid]) return false; v.foe = v.foe || []; const nw = !v.foe.includes(gid); if (nw) { v.foe.push(gid); if (v.foe.length > 3) v.foe.shift(); vipLog(S, v, 'Kann nicht mehr mit den ' + S.gangs[gid].name + (why ? ' – ' + why : '') + '.'); }
  if (v.gang === gid) { v.gang = -1; vipLog(S, v, 'Kündigt den Vertrag bei den ' + S.gangs[gid].name + '.'); } return nw; }
function vipFriend(S, v, gid) { if (v.foe) v.foe = v.foe.filter(x => x !== gid); v.loyal = clamp(v.loyal + 5, 0, 100); }
function vipHospL(S, g) { const H = S.cells.filter(c => c.poi && /klinik|kranken|hospital|notauf/i.test((c.poi.n || '') + ' ' + (c.poi.k || '') + ' ' + (c.type || '')) && !/schönheit|beauty|tier/i.test(c.poi.n || '')); const c = H.length ? pick(S, H) : null; return c ? { at: [c.x, c.y], l: poiName(c) + ' (' + c.q + ')' } : vipCtx(S, g); }
function vipHosp(S, v, days, by, why) { if (!v || v.st === 'tot') return null; const sev = days >= 22 ? 'kritisch' : days >= 13 ? 'schwer' : days >= 6 ? 'mittel' : 'leicht'; const L = vipHospL(S, by != null ? S.gangs[by] : null);
  v.st = 'verletzt'; v.until = S.day + days; v.wounds = (v.wounds || 0) + 1; v.hb = by != null ? by : null; v.hsev = sev; v.hl = L.l || '';
  recPush(v, 'w', { d: S.day, days, sev, by: by != null ? by : null, why, at: L.at, l: L.l }); vipLog(S, v, 'Krankenhaus (' + sev + ', ' + days + ' Tage): ' + why + '.'); S.stats.vipHosp = (S.stats.vipHosp || 0) + 1; return sev; }
function vipAway(S, v, st, days, why) { v.st = st; v.until = S.day + days; vipLog(S, v, VST_N[st] + ' (' + days + ' Tage): ' + why + '.'); S.stats['vip_' + st] = (S.stats['vip_' + st] || 0) + 1; }
function vipScandal(S, v, n, why) { const lost = Math.round(Math.min(v.fame, n)); v.fame -= lost; vipLog(S, v, 'Skandal: ' + why + ' (Ruhm −' + lost + ').'); S.stats.vipSkandal = (S.stats.vipSkandal || 0) + 1; return lost; }
function vipStateDaily(S) { (S.vips || []).forEach(v => { const g = v.gang >= 0 ? S.gangs[v.gang] : null;
  if (v.sg) { const G = S.gangs[v.sg.g]; if (!G || !G.alive || S.day > v.sg.until || v.st === 'tot') { vipLog(S, v, 'Zahlt kein Schutzgeld mehr.'); v.sg = null; } else if (S.day >= v.sg.next && v.st !== 'knast') { const a = Math.min(v.money, v.sg.amt); if (a > 0) { cm(S, v, -a, 'Schutzgeld an die ' + G.name); G.money += a; led(S, G, 'Schutzgeld von ' + v.name, a); } v.sg.next = S.day + 7; } }
  if ((v.st === 'reha' || v.st === 'weg') && S.day >= v.until) { const st = v.st; v.st = 'aktiv'; if (st === 'reha') { v.greed = clamp(v.greed - 8, 0, 100); v.fame = clamp(v.fame + 15, 0, 999); vipLog(S, v, 'Reha abgeschlossen – clean und zurück.'); } else vipLog(S, v, 'Zurück in der Stadt.');
    vipLogE(S, v, { text: vipTyp(v) + ' ' + v.name + (st === 'reha' ? ' ist nach der Reha zurück – „clean, klar, hungrig“.' : ' ist zurück in der Stadt – nach Wochen im Ausland.'), gangs: g ? [g.id] : [], prio: 1 }); }
  if (v.st === 'verletzt' && S.day >= v.until && v.hb !== undefined) { const by = v.hb; v.st = 'aktiv'; const sev = v.hsev; v.hb = undefined; v.hsev = null; vipLog(S, v, 'Aus dem Krankenhaus entlassen.');
    if (by != null && S.gangs[by]) { vipFoe(S, v, by, 'nach dem Angriff'); } if (sev === 'schwer' || sev === 'kritisch') v.cb = S.day + ri(S, 15, 45);
    vipLogE(S, v, { text: vipTyp(v) + ' ' + v.name + ' verlässt nach ' + (sev || '') + ' Verletzungen das Krankenhaus' + (by != null && S.gangs[by] ? ' – und will mit den ' + gname(by) + ' nie wieder etwas zu tun haben.' : '.'), gangs: [by, v.gang].filter(x => x != null && x >= 0), prio: 1 }); } }); }
const VGD = (root && root.NS_VGDEC) || (typeof require === 'function' ? (function () { try { return require('./vgdec.js'); } catch (e) { return null; } })() : null);
function vgFill(t, x, S) { const v = vipById(S, x.vip), g = S.gangs[x.g], r = x.r != null ? S.gangs[x.r] : null, b = g ? S.ch[g.leader.cid] : null;
  return String(t).replace(/\{V\}/g, v ? v.name : 'der Promi').replace(/\{N\}/g, v ? (v.nick || v.name) : '').replace(/\{T\}/g, v ? vipTyp(v) : 'Promi').replace(/\{G\}/g, g ? g.name : 'Gang').replace(/\{R\}/g, r ? r.name : 'Rivalen').replace(/\{B\}/g, b ? anf(b) + ' „' + b.nick + '“' : 'der Anführer').replace(/\{AT\}/g, x.at || 'in der Stadt'); }
function vgApply(S, x, e, D) { const v = vipById(S, x.vip), g = dG(S, x.g), r = x.r != null ? dG(S, x.r) : null; const F = []; if (!v) return F; const V = v.name;
  if (e.gm && g) { const m = Math.max(-g.money * 0.5, e.gm); g.money += Math.round(m); led(S, g, (m > 0 ? 'Einnahme: ' : 'Ausgabe: ') + D.t, Math.round(m), true); }
  if (e.rm && r) { r.money += e.rm; } if (e.gr && g) dR(g, e.gr); if (e.rr && r) dR(r, e.rr); if (e.gh && g) dH(g, e.gh); if (e.gruf && g) g.ruf = Math.max(0, (g.ruf || 0) + e.gruf * 4);
  if (e.ten && g && r) addTen(S, g.id, r.id, e.ten);
  if (e.vm) cm(S, v, Math.max(-v.money, e.vm), D.t); if (e.vl) v.loyal = clamp(v.loyal + e.vl, 0, 100); if (e.vg) v.greed = clamp(v.greed + e.vg, 0, 100);
  if (e.vf) { v.fame = clamp(v.fame + e.vf, 0, 999); if (Math.abs(e.vf) >= 20) F.push('Ruhm von ' + V + ' ' + (e.vf > 0 ? '+' : '−') + Math.abs(e.vf) + '.'); }
  if (e.skandal) F.push('Skandal: ' + V + ' verliert ' + vipScandal(S, v, e.skandal, D.t) + ' Ruhm.');
  if (e.sg && g) { v.sg = { g: g.id, amt: e.sg, next: S.day + 7, until: S.day + 56 }; vipLog(S, v, 'Zahlt Schutzgeld an die ' + g.name + ' (' + e.sg + ' $/Woche).'); F.push(V + ' zahlt 8 Wochen lang ' + e.sg.toLocaleString('de-DE') + ' $ pro Woche an die ' + g.name + '.'); }
  if (e.join && g && v.st === 'aktiv' && v.gang !== g.id) { if ((v.foe || []).includes(g.id)) v.foe = v.foe.filter(z => z !== g.id); vipSign(S, v, g, D.t); F.push(v.gang === g.id ? V + ' unterschreibt bei den ' + g.name + '.' : V + ' lehnt den Vertrag am Ende doch ab.'); }
  if (e.joinR && r && v.st === 'aktiv' && v.gang !== r.id) { vipSign(S, v, r, D.t); if (v.gang === r.id) F.push(V + ' wechselt zu den ' + r.name + '.'); }
  if (e.leave && v.gang >= 0) { F.push(V + ' trennt sich von den ' + S.gangs[v.gang].name + '.'); vipLog(S, v, 'Trennt sich von den ' + S.gangs[v.gang].name + ' (' + D.t + ').'); v.gang = -1; }
  if (e.friend && g) vipFriend(S, v, g.id);
  if (e.gk && g) { const n = Math.min(e.gk, Math.max(0, g.members - g.lts.length - 2)); if (n > 0) { g.members -= n; g.pend.push({ n, f: 'knast', by: -1, how: 'festgenommen (' + D.t + ')' }); F.push(n + ' Mitglieder der ' + g.name + ' werden festgenommen.'); } }
  if (e.kh && v.st !== 'tot') { const days = ri(S, e.kh[0], e.kh[1]); const by = g ? g.id : null; const sev = vipHosp(S, v, days, by, D.t);
    if (e.kill && (sev === 'schwer' || sev === 'kritisch') && rnd(S) < e.kill * (sev === 'kritisch' ? 2 : 1)) { vipKill(S, v, 'an den Folgen eines Angriffs gestorben (' + D.t + ')', by, { l: v.hl || '' }, 'gewalt'); F.push(V + ' stirbt im Krankenhaus an den Verletzungen.'); }
    else { F.push(V + ' liegt ' + days + ' Tage im Krankenhaus (' + sev + ')' + (v.hl ? ', ' + v.hl : '') + '.'); if (g) vipFoe(S, v, g.id, D.t); } }
  if (e.jail && v.st === 'aktiv') { let J = VJAIL.find(j => j.k === e.jail && j.t.includes(v.t)); if (!J) J = VJAIL.find(j => j.t.includes(v.t)) || VJAIL[0]; vipJail(S, v, J); F.push(V + ' wird verhaftet (' + J.n + ') und sitzt ' + (v.until - S.day) + ' Tage im Knast.'); }
  for (const st of ['reha', 'weg', 'pause']) if (e[st] && v.st === 'aktiv') { const days = ri(S, e[st][0], e[st][1]); vipAway(S, v, st, days, D.t); if (st === 'pause') v.fall = S.day + days; F.push(V + ' ist ' + days + ' Tage ' + ({ reha: 'in der Reha', weg: 'im Ausland untergetaucht', pause: 'in der Karrierepause' })[st] + '.'); }
  if (e.foe && g && v.st !== 'tot' && vipFoe(S, v, g.id, D.t)) F.push(V + ' kann nicht mehr mit den ' + g.name + '.');
  return F; }
if (VGD && VGD.VGDEC) { delete DEC.wandbild; VGD.VGDEC.forEach(D => { const key = 'vg_' + D.id;
  DEC[key] = { t: D.t, icon: D.icon, vg: 1, gen(S) { let vs = (S.vips || []).filter(v => v.st === 'aktiv' && D.typ.includes(v.t) && !v.sg);
      if (D.rel === 'own') vs = vs.filter(v => v.gang >= 0 && S.gangs[v.gang] && S.gangs[v.gang].alive); if (!vs.length) return null; const v = pick(S, vs);
      let g = null; if (D.rel === 'own') g = S.gangs[v.gang]; else { const al = alive(S).filter(o => o.id !== v.gang); if (!al.length) return null; g = pick(S, al); } if (!g || !lead(S, g)) return null;
      const r = D.rel === 'own' ? gdRival(S, g) : (v.gang >= 0 && S.gangs[v.gang] && S.gangs[v.gang].alive ? S.gangs[v.gang] : gdRival(S, g));
      const c = dPoi(S, z => z.owner === g.id); const x = { g: g.id, r: r ? r.id : null, vip: v.id, c: g.leader.cid, at: c ? poiAt(c) : 'im Revier der ' + g.name, ...(c ? dCell(c) : {}) }; x.txt = vgFill(D.txt, x, S);
      { const t = T(g); let best = -1e9; D.o.forEach((o, i) => { const e = o.e || {}; const sc = (e.kh || e.kill ? (t.grausam - 40) * 1.1 + 4 : 0) /* Update 3: grausame Gangs greifen gegen Promis spürbar öfter zur Gewalt */ + ((e.gm || 0) > 0 ? (t.gier - 40) * 0.5 : 0) - (e.gh || 0) * t.paranoia / 110 + (e.gr || 0) * t.ehrgeiz / 20 + (o.p != null ? -4 : 0) + (i === D.o.length - 1 ? 6 : 0) + rr(S, -18, 18); if (sc > best) { best = sc; x.ai = i; } }); } /* Gang-Charakter wählt, wenn der Spieler nicht eingreift */
      return x; },
    opts: D.o.map((o, i) => ({ l: o.l, d: o.d, def: i === D.o.length - 1 ? 1 : 0, fxE: o.e, fxF: o.f, fxP: o.p, fxK: 'vg', f(S, x) { const v = vipById(S, x.vip); if (!v || v.st !== 'aktiv') return (v ? v.name : 'Der Promi') + ' ist gerade nicht erreichbar' + (v ? ' (' + VST_N[v.st] + ')' : '') + '. Nichts passiert.';
        const fail = o.p != null && rnd(S) >= o.p; const F = vgApply(S, x, fail ? (o.f || {}) : (o.e || {}), D); vipLog(S, v, D.t + ': ' + vgFill(D.o[i].l, x, S) + (fail ? ' (ging schief)' : '') + '.');
        S.stats.vgDec = (S.stats.vgDec || 0) + 1; return (vgFill(fail ? (o.rn || 'Es geht schief.') : (o.r || ''), x, S) + ' ' + F.join(' ')).trim(); } })) };
  }); }
if (!U2.AUTO_RENNEN && DEC.vg_raserei) DEC.vg_raserei.gen = () => null; /* Update 2 (Punkt 12): kein illegales Straßenrennen mit Promi mehr (Eintrag bleibt für alte Spielstände) */
['cop', 'vip'].forEach(kind => (kind === 'cop' ? NDEC.COP : NDEC.VIP).forEach((D, i) => { const key = (kind === 'cop' ? 'pd_' : 'vd_') + i;
  DEC[key] = { t: D.t, icon: D.icon || (kind === 'cop' ? 'shield' : 'star'), npc: kind, gen(S) { const x = ndCtx(S, kind, D); if (!x) return null; x.txt = ndFill(D.txt, x, S); x.title = ndFill(D.t, x, S); /* Update 3: Platzhalter auch im Titel (z. B. „Exklusiv-Party der {R}“) */ const g = S.gangs[x.g]; if (g) { const hq = gdHq(S, g); if (hq && kind === 'vip') { x.x = hq.x; x.y = hq.y; } } return x; },
    opts: D.o.map(o => ({ l: o.l, d: o.d, def: 0, fxE: o.e, fxF: o.f, fxP: o.p, fxK: 'nd', f(S, x) { const c = x.cop != null ? copById(S, x.cop) : null, v = x.vip != null ? vipById(S, x.vip) : null;
        if (c && c.st !== 'dienst') return copName(c) + ' ist nicht mehr im Dienst.'; if (v && v.st !== 'aktiv') return v.name + ' ist gerade nicht erreichbar.';
        let p = o.p; if (p != null && c && o.ps && c.ab === o.ps) p = Math.min(0.95, p + 0.2); if (p != null && v) p = clamp(p + (v.fame - 400) / 2000, 0.1, 0.95);
        let fail = p != null && rnd(S) >= p; if (!fail && p != null && o.e && o.e.bribe && c) { const g0 = S.gangs[x.g]; if (!g0 || g0.money <= Math.round(o.e.bribe * 1000 * (1 + copLvl(c) / 4))) fail = true; } /* v2.3: Gang kann nicht zahlen → Fehlschlag, Text = echte Folge */ ndEff(S, x, fail ? (o.f || {}) : (o.e || {})); const msg = ndFill(fail ? (o.no || 'Es geht schief.') : o.ok, x, S);
        if (c) copLog(S, c, (x.title || D.t) + ': ' + o.l + (fail ? ' (gescheitert)' : '') + '.'); if (v) vipLog(S, v, (x.title || D.t) + ': ' + o.l + (fail ? ' (gescheitert)' : '') + '.');
        const K = S.stats.npcDec || (S.stats.npcDec = { cop: 0, vip: 0, copK: {}, vipK: {} }); K[kind]++; K[kind + 'K'][key] = (K[kind + 'K'][key] || 0) + 1; return msg; } })) }; }));
function npcDecDaily(S) { S.vips && S.vips.forEach(v => { if (v.st === 'pause' && S.day >= v.until) { v.st = 'aktiv'; vipLog(S, v, 'Zurück nach der Auszeit.'); } if (v.inf && v.gang >= 0 && S.gangs[v.gang] && rnd(S) < 0.05) S.gangs[v.gang].heat = clamp(S.gangs[v.gang].heat + 2, 0, 100); });
  S.decisions = S.decisions || []; if (S.decisions.some(d => !d.done && d.npc !== 'pate')) return false; /* v1.5: Paten-Entscheidungen (alle 3–4 Tage) blockieren Polizei/Promi nicht mehr */
  if (S.npcNext == null) S.npcNext = { cop: S.day + ri(S, 4, 8), vip: S.day + ri(S, 6, 10) };
  for (const kind of ['cop', 'vip']) { if (S.day < S.npcNext[kind]) continue; S.npcNext[kind] = S.day + (kind === 'cop' ? ri(S, 10, 15) : ri(S, 13, 19));
    const ks = shuffle(S, Object.keys(DEC).filter(k => DEC[k].npc === kind && memOk(S, 'dec' + k, 60)));
    for (const k of ks) if (pushDec(S, k, null)) return true; }
  return false; }
function decisionsDaily(S) {
  S.decisions = S.decisions || []; if (S.decNext == null) S.decNext = 2;
  S.decisions.forEach(d => { if (!d.done && d.until <= S.day) decide(S, d.id, d.def, true); });
  if (S.decisions.length > 30) S.decisions = S.decisions.filter(d => !d.done || S.day - d.done < 20).slice(-30);
  if (npcDecDaily(S)) return; /* v0.9 t43u */
  if (S.day < S.decNext || S.decisions.some(d => !d.done && d.npc !== 'pate')) return;
  S.decNext = S.day + (rnd(S) < 0.55 ? 1 : 2);
  let ks = shuffle(S, Object.keys(DEC).filter(k => !DEC[k].npc && memOk(S, 'dec' + k, 40) && !(DEC[k].chain && !(S.decChain || {})[k])));
  const ch = Object.keys(S.decChain || {}).filter(k => DEC[k] && S.decChain[k].day <= S.day); if (ch.length) ks = ch.concat(ks.filter(k => !ch.includes(k)));
  for (const k of ks) { const cd = S.decChain && S.decChain[k]; if (cd) delete S.decChain[k]; if (pushDec(S, k, cd)) break; }
}
function decErr(S, where, k, err) { const m = where + ' ' + k + ': ' + (err && err.message || err); S.stats.decErr = (S.stats.decErr || 0) + 1; (S.errLog || (S.errLog = [])).push({ d: S.day, m }); if (S.errLog.length > 20) S.errLog.shift(); if (typeof console !== 'undefined') console.error('[Entscheidung] ' + m, err && err.stack ? err.stack.split('\n')[1] : ''); } /* v2.3: Fehler nicht mehr verschlucken */
function pushDec(S, k, cd) { let ctx = null; try { ctx = DEC[k].gen(S, cd ? cd.data : null); } catch (err) { ctx = null; decErr(S, 'gen', k, err); } if (!ctx) return null; memSet(S, 'dec' + k); const DK = S.stats.decK || (S.stats.decK = {}); DK[k] = (DK[k] || 0) + 1;
    const D = DEC[k]; const opts = D.opts.map((o, i) => ({ l: o.l.replace('Gang A', ctx.a != null ? gname(ctx.a) : 'A').replace('Gang B', ctx.b != null ? gname(ctx.b) : 'B'), d: o.d.replace('Gang A', ctx.a != null ? gname(ctx.a) : 'A').replace('Gang B', ctx.b != null ? gname(ctx.b) : 'B'), i })); if (D.gk) opts.forEach(o => { o.l = gdFill(o.l, ctx, S); o.d = gdFill(o.d, ctx, S); }); if (D.vg) opts.forEach(o => { o.l = vgFill(o.l, ctx, S); o.d = vgFill(o.d, ctx, S); }); if (D.npc === 'cop' || D.npc === 'vip') opts.forEach(o => { o.l = ndFill(o.l, ctx, S); o.d = ndFill(o.d, ctx, S); }); /* v2.3: Platzhalter auch in Polizei-/Promi-Optionen füllen */ if (ctx.ol) { opts.length = Math.min(opts.length, ctx.ol.length); opts.forEach((o, i) => { o.l = ctx.ol[i][0]; o.d = ctx.ol[i][1]; }); } /* v1.5: Optionen aus dem Kontext (Dekrete, Tribunal) */
    const id = (S.decId = (S.decId || 0) + 1); const e = log(S, { text: (D.npc === 'cop' ? 'Polizei-Entscheidung: ' : D.npc === 'vip' ? 'Promi-Entscheidung: ' : D.npc === 'pate' ? 'Paten-Entscheidung: ' : 'Entscheidung: ') + ctx.txt, type: 'entscheidung', color: D.npc === 'cop' ? '#3b82f6' : D.npc === 'vip' ? '#ffc23d' : D.npc === 'pate' ? '#e9b44c' : '#ff3ea5', prio: 2, dec: id, gangs: [ctx.g, ctx.a, ctx.b].filter(x => x != null), cid: ctx.c, cop: ctx.cop, vip: ctx.vip });
    try { opts.forEach(o => { o.fx = decFx(S, D.opts[o.i], ctx, D, o); }); } catch (x) { decErr(S, 'fx', k, x); } /* Update 2 (Punkt 7) */
    S.decisions.push({ id, k, t: ctx.title || D.t, icon: D.icon, ctx, txt: ctx.txt, opts, who: decWho(S, ctx), def: ctx.ai != null ? ctx.ai : D.opts.findIndex(o => o.def), npc: D.npc || null, day: S.day, until: S.day + 2, ev: e.id, done: 0 });
    S.stats.decisions = (S.stats.decisions || 0) + 1; return S.decisions[S.decisions.length - 1]; }
function chainDec(S, k, days, data) { (S.decChain || (S.decChain = {}))[k] = { day: S.day + days, data: data || {} }; }
function decide(S, id, oi, auto) { const d0 = (S.decisions || []).find(x => x.id === id); if (PX && d0 && d0.k === 'pate_aud' && !d0.done) { if (auto) PX.audIgnored(S, d0); else PX.audAnswered(S, d0); } return trkRun(S, d0 && d0.k === 'pate_aud' ? 'Paten-Audienzen' : d0 && /^pate/.test(d0.k) ? 'Paten-Entscheidungen' : 'Entscheidungen & Verhandlungen', () => decide0(S, id, oi, auto)); }
function decide0(S, id, oi, auto) {
  const d = (S.decisions || []).find(x => x.id === id); if (!d || d.done) return null;
  /* Phase 2: Krisen-/Rats-Entscheidungen (kein DEC-Eintrag; Apply-Closure oder MX-Fallback nach JSON-Cache) */
  if (d._m2apply || d.k === 'pate_krise' || d.k === 'pate_rat') {
    let msg = ''; try {
      if (d.k === 'pate_krise' && MX) {
        if (auto) msg = (MX.kriseWahl(S, 'nichts') || {}).msg || '';
        else if (d._m2apply) msg = d._m2apply(S, oi) || '';
        else { const opts = ['zahlen', 'opfern', 'gefallen', 'untertauchen']; msg = (MX.kriseWahl(S, opts[oi] || 'untertauchen') || {}).msg || ''; }
      } else if (d.k === 'pate_rat' && MX) {
        /* Timeout / JSON ohne Closure: Sitzung auslassen – nicht Default-Antrag durchwinken */
        if (auto) msg = (MX.ratSkip(S) || {}).msg || '';
        else if (d._m2apply) msg = d._m2apply(S, oi) || '';
        else { const n = (d.opts || []).length; msg = ((oi >= n - 1 ? MX.ratSkip(S) : MX.ratWahl(S, oi)) || {}).msg || ''; }
      } else if (d._m2apply) msg = d._m2apply(S, oi) || '';
      else msg = 'Die Lage hat sich geändert.';
    } catch (err) { msg = 'Die Lage hat sich geändert.'; decErr(S, 'opt', d.k, err); }
    d.done = S.day; d.ch = oi; d.res = msg; d.auto = !!auto;
    const ol = (d.opts && d.opts[oi] && d.opts[oi].l) || '';
    log(S, { text: (auto ? 'Keine Antwort von dir – ' : 'Deine Entscheidung („' + ol + '“): ') + msg, type: 'entscheidung', color: auto ? '#8c88a6' : '#ff3ea5', prio: auto ? 1 : 2, gangs: [], decRes: id });
    if (!auto) { S.player.chaos += 3; if (PX && PX.achtTouch && d.k && String(d.k).indexOf('pate') === 0) PX.achtTouch(S, 8, 'hof'); } syncWorld(S); return msg;
  }
  const D = DEC[d.k]; if (!D) { d.done = S.day; d.res = 'Die Lage hat sich geändert.'; return d.res; }
  const o = D.opts[oi] || D.opts[d.def];
  if (auto && d.ctx) d.ctx._auto = 1; let msg = ''; const gk0 = grvKind(D.t + ' ' + o.l + ' ' + (o.d || '')) || 'intrige'; const gDead = d.ctx && d.ctx.g != null && S.gangs[d.ctx.g] && !S.gangs[d.ctx.g].alive; /* v2.3: aufgelöste Gang → nichts mehr ausführen */
  if (gDead) msg = 'Zu spät – die ' + gname(d.ctx.g) + ' gibt es nicht mehr.'; else try { msg = withG(S, gk0, gk0 === 'intrige' ? 'Intrige: ' + D.t : GRV[gk0] + ' (' + D.t + ')', () => o.f(S, d.ctx)) || ''; } catch (err) { msg = 'Die Lage hat sich geändert.'; decErr(S, 'opt', d.k, err); }
  d.done = S.day; d.ch = D.opts.indexOf(o); d.res = msg; d.auto = !!auto;
  log(S, { text: (auto ? (d.npc && d.ctx.pn ? 'Keine Antwort von dir – ' + d.ctx.pn + ' entscheidet selbst („' + d.opts[d.ch].l + '“): ' : 'Keine Antwort von dir – ') : 'Deine Entscheidung („' + d.opts[d.ch].l + '“): ') + msg, type: 'entscheidung', color: auto ? '#8c88a6' : '#ff3ea5', prio: auto ? 1 : 2, gangs: d.ctx.g != null ? [d.ctx.g] : [], decRes: id, cop: d.ctx.cop, vip: d.ctx.vip });
  if (!auto) { S.player.chaos += 3; if (d.ctx.g != null) S.player.touched[d.ctx.g] = S.day; if (PX && PX.achtTouch && (d.npc === 'pate' || (d.k && String(d.k).indexOf('pate') === 0))) PX.achtTouch(S, 8, 'hof'); }
  syncWorld(S); return msg;
}
/* ---------- Erzähler & Stadtereignisse (v0.4) ---------- */
const CITY_EV = [
  { k: 'streik', c: 18, f(S) { S.city.mods = (S.city.mods || []).concat({ t: 'hafen', m: 0.2, until: S.day + 3 }); return { text: 'Hafenstreik: Die Hafenarbeiter legen die Arbeit nieder. Drei Tage lang bewegt sich am Containerterminal nichts – auch kein Schmuggelgut.', head: 'Hafen steht still: Großstreik!' }; } },
  { k: 'messe', c: 10, f(S) { S.city.mods = (S.city.mods || []).concat({ q: 'Finanzviertel', m: 1.5, until: S.day + 3 }); return { text: 'Finanzmesse im Bankenviertel: Anzugträger aus aller Welt, Hotels ausgebucht, Champagner in Strömen. Wer dort Blocks hat, verdient mit.', head: 'Finanzmesse: Das große Geld kommt in die Stadt' }; } },
  { k: 'konzert', c: 10, f(S) { const c = S.cells.find(x => x.type === 'stadion'); const g = c && c.owner >= 0 ? S.gangs[c.owner] : null; if (g && g.alive) { g.members += 3; g.money += 15000; } QUARTER_LIST.forEach(q => S.mood[q] = clamp(moodOf(S, q) + 3, 0, 100)); return { text: pick(S, CELEBS) + ' gibt ein Konzert im Stadion. 60.000 Leute, Feuerwerk, gute Laune.' + (g ? ' Die ' + gname(g.id) + ' verdienen am Getränkeverkauf.' : ''), gangs: g ? [g.id] : [], head: 'Stadion bebt: Mega-Konzert' }; } },
  { k: 'flut', c: 35, f(S) { S.city.mods = (S.city.mods || []).concat({ t: 'strand', m: 0, until: S.day + 3 }, { t: 'hafen', m: 0.5, until: S.day + 3 }); return { text: 'Sturmflut! Wasser steht auf der Strandpromenade und im Hafen. Clubs und Lager sind drei Tage lang dicht.', head: 'Sturmflut überschwemmt Strand und Hafen' }; } },
  { k: 'polizeichefin', c: 32, f(S) { S.city.budget = 1.45; S.city.budgetUntil = S.day + 15; const o = offBy(S, 'polizeipraesident'); const og = o && o.owner >= 0 ? S.gangs[o.owner] : null; const old = replaceOfficial(S, o, 'abgesetzt'); o.integ = Math.max(o.integ, 80); return { text: 'Polizeipräsident ' + old + ' wird abgesetzt. Nachfolge: ' + o.name + ' – „Null Toleranz“. 15 Tage lang mehr Streifen, mehr Ermittler.' + (og ? ' Die ' + gname(og.id) + ' verlieren ihren Mann.' : ''), gangs: og ? [og.id] : [], head: 'Neuer Polizeichef räumt auf' }; } },
  { k: 'drogenwelle', c: 22, f(S) { const cs = shuffle(S, S.cells.filter(x => x.owner >= 0 && capturable(x))).slice(0, 4); cs.forEach(c => c.drug = S.day + 5); return { text: 'Eine neue Droge namens „' + pick(S, ['Blaulicht', 'Zucker', 'Nebel', 'Neon', 'Glas']) + '“ überschwemmt die Stadt. In ' + cs.length + ' Blocks verdient man gerade dreifach.', head: 'Neue Droge: Notaufnahmen überfüllt' }; } },
  { k: 'transport', c: 28, f(S) { const c = shuffle(S, chars(S).filter(x => x.st === 'knast' && x.until - S.day > 5 && notableC(x)))[0]; if (!c) return null; c.until = S.day; c.wanted = 5; c.escaped = 1; c._esc = S.day; S.stats.escapes = (S.stats.escapes || 0) + 1; return { text: 'Gefangenentransport überfallen! Maskierte stoppen den Bus auf der Ausfallstraße. „' + c.nick + '“' + (c.gang != null && c.gang >= 0 ? ' (' + gname(c.gang) + ')' : '') + ' ist frei.' /* v2.3: Gangloser Häftling ohne „({g-1})“ */, gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, title: 'Ausbruch!', who: fullName(c) }; } },
  { k: 'doku', c: 14, f(S) { const g = pick(S, alive(S)); g.heat = clamp(g.heat + 15, 0, 100); g.respect = clamp(g.respect + 6, 0, 100); return { text: 'Ein Streamingdienst zeigt eine Doku über die ' + gname(g.id) + '. Die Jugend ist begeistert, die Polizei weniger.', gangs: [g.id], head: 'Streaming-Doku macht Gang zu Stars' }; } },
  { k: 'waffenfund', c: 20, f(S) { const g = alive(S).slice().sort((a, b) => b.weapons - a.weapons)[0]; if (!g) return null; const n = Math.round(g.weapons * 0.3); armSeize(g, n); return { text: 'Waffenfund: Die Polizei hebt ein Depot der ' + gname(g.id) + ' aus – ' + n + ' Waffen beschlagnahmt.', gangs: [g.id], head: 'Riesiges Waffenlager ausgehoben' }; } },
  { k: 'karneval', c: 8, f(S) { S.city.festival = S.day + 2; return { text: 'Karneval der Kulturen: Umzüge in allen Vierteln. Zwei Tage lang halten selbst die Gangs still.', head: 'Bunte Stadt: Karneval der Kulturen' }; } },
  { k: 'brand', c: 24, f(S) { const g = pick(S, alive(S)); const cs = owned(S, g.id); if (!cs.length) return null; const c = pick(S, cs); g.money -= 12000; (g.biz || []).forEach(b => { if (b.x === c.x && b.y === c.y) b.dead = 1; }); g.biz = (g.biz || []).filter(b => !b.dead); fx(S, 'boom', c.x, c.y, '#ff7a1a'); return { text: 'Großbrand ' + poiAt(c) + ' (' + c.q + '). Die ' + gname(g.id) + ' verlieren Ware im Wert von 12.000 $. Brandstiftung?', gangs: [g.id], cell: [c.x, c.y], head: 'Flammeninferno ' + inQ(c.q) }; } },
  { k: 'investor', c: 15, f(S) { const q = pick(S, ['Altstadt', 'Nordblock', 'Bahnhofsviertel', 'Chinatown']); S.city.mods = (S.city.mods || []).concat({ q, m: 1.15, until: S.day + 10 }); S.mood[q] = clamp(moodOf(S, q) - 8, 0, 100); return { text: 'Ein Immobilieninvestor kauft halbe Straßenzüge ' + inQ(q) + '. Die Mieten steigen, die Anwohner protestieren – und die Gangs kassieren mit.', head: 'Ausverkauf ' + inQ(q) }; } },
  { k: 'pokal', c: 12, f(S) { const riot = rnd(S) < 0.4; if (riot) QUARTER_LIST.forEach(q => S.mood[q] = clamp(moodOf(S, q) - 2, 0, 100)); return { text: 'Pokalfinale im Stadion. ' + (riot ? 'Nach dem Abpfiff brennen Mülltonnen, Hooligans liefern sich Schlachten mit der Polizei.' : 'Die Stadt feiert friedlich bis zum Morgen.'), head: riot ? 'Krawalle nach dem Pokalfinale' : 'Pokalnacht: Die Stadt feiert' }; } },
  { k: 'skandal', c: 30, f(S) { const o = pick(S, S.officials.filter(x => x.owner >= 0)); if (!o) return null; const og = S.gangs[o.owner]; const role = o.role; const old = replaceOfficial(S, o, 'Rücktritt'); o.sc++; og.heat = clamp(og.heat + 20, 0, 100); S.stats.offScandal = (S.stats.offScandal || 0) + 1; return { text: 'Abhörprotokolle geleakt: ' + role + ' ' + old + ' war gekauft – von den ' + gname(og.id) + '. Rücktritt noch am selben Abend.', gangs: [og.id], head: 'Abhör-Skandal erschüttert das Rathaus' }; } },
  { k: 'hitze', c: 15, f(S) { S.city.heatwave = S.day + 4; return { text: 'Hitzewelle: 38 Grad im Schatten. Die Nerven liegen blank, Streit eskaliert schneller.', head: 'Hitzewelle: Die Stadt kocht' }; } },
];
function tellerDaily(S) {
  const T0 = S.teller || (S.teller = { k: 'kassandra', pts: 0 }); const D = TXT.TELLERS[T0.k] || { base: 1, grow: 1 };
  T0.pts += (D.rand ? rr(S, 0, 2.6) : rr(S, 0.6, 1.4)) * D.base * (1 + D.grow * S.day / 150) * 2.2;
  S.city.mods = (S.city.mods || []).filter(m => m.until > S.day);
  const gap = T0.k === 'phoebe' ? 7 : T0.k === 'randy' ? 1 : 4; if (T0.last && S.day - T0.last < gap) return;
  const ok = CITY_EV.filter(e => e.c <= T0.pts && memOk(S, 'ce' + e.k, 18)); if (!ok.length) return;
  if (!D.rand && rnd(S) < 0.4) return;
  const e = D.rand ? pick(S, ok) : ok.sort((a, b) => b.c - a.c)[ri(S, 0, Math.min(2, ok.length - 1))];
  const r = e.f(S); if (!r) { memSet(S, 'ce' + e.k); return; }
  T0.pts -= e.c; T0.last = S.day; memSet(S, 'ce' + e.k); S.city.evLog = (S.city.evLog || []).concat({ d: S.day, k: e.k }).slice(-20); /* Update 2: für die Börse */ S.stats.cityEv = (S.stats.cityEv || 0) + 1;
  log(S, Object.assign({ type: 'stadt', color: '#facc15', prio: 2, big: e.c >= 32, hd: e.c >= 32, title: r.title || 'Stadtereignis', story: e.c >= 20 ? 'Die Stadt hält den Atem an. Für die Gangs ist jede Krise auch eine Chance.' : undefined }, r));
}
function cityMod(S, c) { let m = 1; (S.city.mods || []).forEach(x => { if (x.until > S.day && ((x.q && x.q === c.q) || (x.t && x.t === c.type))) m *= x.m; }); return m; }
/* ---------- Diplomatie (v0.4): Bündnisstufen, Hochzeiten, Geiseln, Vasallen, Handel, Gesandte, Fusion ---------- */
// v0.9: 5 Diplomatie-Stufen. Beistandspflicht, gemeinsame Putsche und Fusionen NUR auf Stufe 5.
const AL_N = ['', 'Nichtangriffspakt', 'Handelsabkommen', 'Informationspakt', 'Partnerschaft', 'Bündnis mit Beistandspflicht'];
const AL_D = ['', 'Keine Angriffe, keine Provokationen. Wer bricht, verliert Ehre.', 'Lieferwege & Hehler teilen: Einnahmen kaum höher, Waffen-/Warendeals.', 'Geheimdienst teilen: Stärke-Lagebilder, Warnung vor Angriffen (Abwehr leicht höher).', 'Enge Partner: Einnahmen kaum höher extra, Finanzhilfe in Notlagen – aber keine Beistandspflicht.', 'Beistand im Krieg ist Pflicht – wer nicht hilft, verliert Ehre & Respekt. Nur hier: gemeinsame Putsche & Fusionen.'];
const AL_MAX = 5;
function alOf(S, a, b) { const R = S.rel[a] && S.rel[a][b]; return R && R.pact !== 'none' ? Math.max(1, R.al || 1) : 0; }
function setAl(S, a, b, lvl) { [[a, b], [b, a]].forEach(([i, j]) => { S.rel[i][j].al = lvl; S.rel[i][j].alDay = S.day; }); }
function ehre(g, v) { g.ehre = clamp((g.ehre == null ? 50 : g.ehre) + v, 0, 100); }
function marriagePair(S, a, b) {
  const pa = freeOf(S, a.id, c => !c.spouse && c.rep >= 60 && ageOf(S, c) >= 19), pb = freeOf(S, b.id, c => !c.spouse && c.rep >= 60 && ageOf(S, c) >= 19);
  for (const x of pa) { const y = pb.find(y => y.sex !== x.sex); if (y) return [x, y]; } return null;
}
function marry(S, a, b, c1, c2) {
  const ga = S.gangs[a], gb = S.gangs[b]; if (!ga || !gb || !ga.alive || !gb.alive || !c1 || !c2 || c1.st !== 'frei' || c2.st !== 'frei' || c1.spouse || c2.spouse || warBetween(S, a, b)) return false;
  c1.spouse = c2.id; c2.spouse = c1.id; bio(S, c1, 'Heiratet „' + c2.nick + '“ (' + gname(b) + ').'); bio(S, c2, 'Heiratet „' + c1.nick + '“ (' + gname(a) + ').'); repAdd(S, c1, 15, 'Hochzeit'); repAdd(S, c2, 15, 'Hochzeit');
  [[a, b], [b, a]].forEach(([i, j]) => { S.rel[i][j].op = clamp(S.rel[i][j].op + 25, -100, 100); S.rel[i][j].trust = clamp(S.rel[i][j].trust + 15, 0, 100); });
  S.ten[tk(a, b)] = Math.max(0, tenOf(S, a, b) - 25);
  if (S.rel[a][b].pact === 'none') makePact(S, a, b, 'open', []); else if (alOf(S, a, b) < AL_MAX) setAl(S, a, b, alOf(S, a, b) + 1);
  S.marriages = S.marriages || []; S.marriages.push({ a, b, c1: c1.id, c2: c2.id, day: S.day }); if (S.marriages.length > 40) S.marriages.shift(); S.stats.marriages = (S.stats.marriages || 0) + 1;
  const pl = placeIn(S, pick(S, [hqQ(S, ga), 'Villenhügel', 'Altstadt']), a);
  log(S, { text: vary(S, 'hz', ['Hochzeit ' + pl + ': „' + c1.nick + '“ (' + gname(a) + ') und „' + c2.nick + '“ (' + gname(b) + ') geben sich das Jawort. Die Familien sind jetzt verbunden.', 'Zwei Familien, ein Fest: „' + c1.nick + '“ (' + gname(a) + ') heiratet „' + c2.nick + '“ (' + gname(b) + ') ' + pl + '. Unter den Gästen: bewaffnete Trauzeugen.', 'Blumen statt Blei: Die ' + gname(a) + ' und die ' + gname(b) + ' feiern ' + pl + ' die Hochzeit von „' + c1.nick + '“ und „' + c2.nick + '“.']),
    story: 'Drei Tage Fest, eine Torte in Gangfarben, zwei Anführer, die sich zum ersten Mal die Hand geben. Wer jetzt eine der beiden Familien angreift, greift beide an.', type: 'diplo', color: '#f9a8d4', gangs: [a, b], big: true, title: 'Hochzeit', cid: c1.id, prio: 2 });
  return true;
}
function endHostage(S, h, how) {
  if (h.done) return ''; h.done = S.day; h.how = how; const c = S.ch[h.cid]; const gf = S.gangs[h.from], gb = S.gangs[h.by];
  if (!c || c.st === 'tot') return 'Die Geisel lebt nicht mehr.';
  const back = () => { c.st = 'frei'; if (gf && gf.alive) { c.gang = gf.id; gf.members++; } else c.gang = -1; };
  let t;
  if (how === 'geld') { const m = Math.min(h.ransom, Math.max(0, gf ? gf.money : 0)); if (gf) gf.money -= m; if (gb) gb.money += m; back(); t = 'Lösegeld bezahlt: Die ' + gname(h.from) + ' bekommen „' + c.nick + '“ für ' + m.toLocaleString('de-DE') + ' $ von den ' + gname(h.by) + ' zurück.'; bio(S, c, 'Nach Lösegeldzahlung freigelassen.'); }
  else if (how === 'rettung') { back(); if (gb && gb.alive) { const n = Math.min(ri(S, 1, 3), Math.max(0, gb.members - 1)); gb.members -= n; gb.pend.push({ n, f: 'kampf', by: h.from, how: 'bei der Geiselbefreiung erschossen', kp: 0.5 }); } addTen(S, h.from, h.by, 10); const r = gf && gf.alive ? pickActor(S, gf.id, 'loyal') : null; if (r) { repAdd(S, r, 25, 'Befreiung'); bio(S, r, 'Befreit „' + c.nick + '“ aus der Gewalt der ' + gname(h.by) + '.'); } t = 'Befreiung! ' + (r ? '„' + r.nick + '“ stürmt' : 'Ein Trupp der ' + gname(h.from) + ' stürmt') + ' das Versteck der ' + gname(h.by) + ' und holt „' + c.nick + '“ lebend heraus.'; bio(S, c, 'Wird aus der Geiselhaft befreit.'); }
  else if (how === 'tot') { c.st = 'frei'; const k = gb && gb.alive ? pickActor(S, gb.id) : null; killChar(S, c, k, 'als Geisel der ' + gname(h.by) + ' getötet'); addTen(S, h.from, h.by, 35); if (gf) S.rel[gf.id][h.by].op = clamp(S.rel[gf.id][h.by].op - 40, -100, 100); t = 'Die Geiselnahme endet tödlich: „' + c.nick + '“ (' + gname(h.from) + ') wird tot ' + placeIn(S, gb ? hqQ(S, gb) : 'Hafenviertel') + ' gefunden.'; }
  else { back(); addTen(S, h.from, h.by, -5); t = 'Geste des guten Willens: Die ' + gname(h.by) + ' lassen „' + c.nick + '“ unversehrt frei.'; bio(S, c, 'Wird von den Entführern freigelassen.'); }
  log(S, { text: t, type: 'diplo', color: how === 'tot' ? '#ff2e55' : '#7fe3ff', gangs: [h.from, h.by], cid: c.id, prio: 2, big: how === 'tot' && notableC(c), title: how === 'tot' ? 'Entführung' : undefined, who: fullName(c) });
  S.stats.hostEnd = S.stats.hostEnd || {}; S.stats.hostEnd[how] = (S.stats.hostEnd[how] || 0) + 1; syncWorld(S);
  return t;
}
function kidnap(S, a, b, w) {
  const ga = S.gangs[a], gb = S.gangs[b]; const v = shuffle(S, freeOf(S, b, c => c.role !== 'boss' && c.rep >= 50))[0]; const k = pickActor(S, a); if (!v || !k) return;
  const g = gb; if (v.role === 'kader') { const i = g.lts.findIndex(l => l.cid === v.id); if (i >= 0) g.lts.splice(i, 1); v.role = 'mitglied'; }
  g.members = Math.max(1, g.members - 1); v.st = 'geisel'; v.until = S.day + 99; bio(S, v, 'Wird von den ' + gname(a) + ' entführt.');
  const h = { id: S.hostId = (S.hostId || 0) + 1, cid: v.id, by: a, from: b, day: S.day, ransom: ri(S, 2, 8) * 10000, due: S.day + ri(S, 5, 10), war: w ? w.id : null };
  S.hostages = (S.hostages || []).concat(h).slice(-30); S.stats.kidnaps = (S.stats.kidnaps || 0) + 1; ga.hostN = (ga.hostN || 0) + 1;
  if (!w && !talkOf(S, a, b) && gb.alive && rnd(S) < 0.45) { try { startTalk(S, b, a, null); S.stats.hostTalk = (S.stats.hostTalk || 0) + 1; } catch (e) { const E = S.stats.errs || (S.stats.errs = {}); E.hostTalk = (E.hostTalk || 0) + 1; } } /* Update 3: Entführung außerhalb von Kriegen → Verhandlung um die Geisel */
  log(S, { text: vary(S, 'kid', ['Entführung: „' + k.nick + '“ (' + gname(a) + ') verschleppt „' + v.nick + '“ (' + gname(b) + ') ' + placeIn(S, hqQ(S, gb), b) + '. Lösegeldforderung: ' + h.ransom.toLocaleString('de-DE') + ' $.', '„' + v.nick + '“ (' + gname(b) + ') ist verschwunden. Am Abend kommt ein Video: Die ' + gname(a) + ' wollen ' + h.ransom.toLocaleString('de-DE') + ' $.', 'Ein Lieferwagen, eine Kapuze, quietschende Reifen: Die ' + gname(a) + ' entführen „' + v.nick + '“ von den ' + gname(b) + '.']),
    story: 'Die Frist läuft. Zahlen die ' + gb.name + ', zeigen sie Schwäche. Zahlen sie nicht, riskieren sie ein Leben.', type: 'diplo', color: '#ff7a1a', gangs: [a, b], cid: v.id, big: notableC(v), title: 'Entführung', who: fullName(v), prio: 2, war: w ? w.id : undefined });
}
function hostagesDaily(S) {
  (S.hostages || []).forEach(h => { if (h.done) return; const gf = S.gangs[h.from], gb = S.gangs[h.by]; const c = S.ch[h.cid];
    if (!c || c.st !== 'geisel') { h.done = S.day; return; }
    if (!gb || !gb.alive) { endHostage(S, h, 'frei'); return; }
    if (!gf || !gf.alive) { endHostage(S, h, 'frei'); return; }
    if (gf.money > h.ransom * 1.3 && rnd(S) < 0.12) { endHostage(S, h, 'geld'); return; }
    if (S.day >= h.due) { const r = rnd(S); endHostage(S, h, r < 0.3 + T(gb).grausam / 400 ? 'tot' : r < 0.7 ? 'rettung' : 'frei'); } });
}
function vassalize(S, w, lg, wg) { lg.vassal = { to: wg.id, since: S.day, until: S.day + 50 }; S.stats.vassals = (S.stats.vassals || 0) + 1;
  if (S.rel[lg.id][wg.id].pact === 'none') makePact(S, lg.id, wg.id, 'open', []);
  log(S, { text: 'Die ' + gname(lg.id) + ' werden Vasallen der ' + gname(wg.id) + ': Tribut, Gefolgschaft im Krieg – 50 Tage lang.', story: 'Der Anführer der Verlierer musste vor versammelter Mannschaft den Ring küssen. Wer ihn kennt, weiß: Er wird es nicht vergessen.', type: 'diplo', color: wg.color, gangs: [wg.id, lg.id], big: true, title: 'Vasall', prio: 2, war: w ? w.id : undefined, cid: wg.leader.cid }); }
function allyDuty(S, w) {
  [['A', w.a, w.b], ['B', w.b, w.a]].forEach(([side, me, en]) => {
    alive(S).forEach(x => { if (x.id === me || x.id === en || warSide(w, x.id)) return;
      const vas = x.vassal && x.vassal.to === me && x.vassal.until > S.day; const mil = alOf(S, me, x.id) >= 5 && S.rel[en][x.id].pact === 'none';
      if (!vas && !mil) return;
      const p = (vas ? 0.75 : 0.5) + T(x).loyal / 300 + ((x.ehre == null ? 50 : x.ehre) - 50) / 200 - (warsOf(S, x.id).length ? 0.35 : 0) - (strength(S.gangs[en]) > strength(x) * 1.5 ? 0.15 : 0);
      if (rnd(S) < p) { (side === 'A' ? w.A : w.B).push(x.id); wL(w, x.id); w.weary[x.id] = 0; addTen(S, x.id, en, 30); ehre(x, 6); S.stats.dutyOk = (S.stats.dutyOk || 0) + 1;
        w.hist.push({ d: S.day, lvl: w.lvl, t: x.name + ' erfüllen ihre Beistandspflicht' });
        log(S, { text: vary(S, 'bei', ['Beistandspflicht: ' + gname(x.id) + ' treten sofort an der Seite der ' + gname(me) + ' in den ' + w.name + ' ein.', (vas ? 'Der Vasall gehorcht: ' : 'Das Bündnis hält: ') + gname(x.id) + ' ziehen für die ' + gname(me) + ' in den ' + w.name + '.', gname(x.id) + ' stehen zu ihrem Wort und kämpfen im ' + w.name + ' mit den ' + gname(me) + '.']), type: 'krieg', color: x.color, gangs: [x.id, me, en], war: w.id, prio: 2 }); }
      else { S.stats.dutyBreak = (S.stats.dutyBreak || 0) + 1; ehre(x, -18); x.respect = clamp(x.respect - 8, 0, 100); x.ruf = Math.max(0, (x.ruf || 0) - 25); if (vas) { x.vassal = null; startWar(S, me, x.id, 'Ungehorsamer Vasall', 1, []); return; }
        breakPact(S, x.id, me, 'misstrauen'); setRel2(S, x.id, me, Math.min(S.rel[me][x.id].op, -30));
        log(S, { text: 'Bündnisbruch: ' + gname(x.id) + ' lassen die ' + gname(me) + ' im ' + w.name + ' allein. Das Bündnis ist Geschichte – und mit ihm ihre Ehre.', story: 'Auf dem Papier war es ein Bündnis fürs Leben. In der ersten Kriegsnacht ging bei den ' + x.name + ' niemand ans Telefon.', type: 'diplo', color: '#ff2e55', gangs: [x.id, me], big: true, title: 'Bündnisbruch', prio: 2, war: w.id, cid: x.leader.cid }); } });
  });
}
function fuse(S, big, small) {
  const n0 = small.members; owned(S, small.id).forEach(c => c.owner = big.id); big.members += n0; big.money += Math.max(0, small.money); armSync(big); armSync(small); ARM_ALL.forEach(k => { big.arm[k] += small.arm[k]; }); big.weapons += small.weapons; if (MKF() && small.armM) { MKF().sync(S, big); for (const k in small.armM) big.armM[k] = (big.armM[k] || 0) + small.armM[k]; small.armM = {}; big.armMv = (big.armMv || 0) + 1; } /* v1.4: Modelle wandern mit */
  (small.biz || []).forEach(b => { big.biz = big.biz || []; const d = BIZ[b.k]; if (!d) return; /* v2.0: fremde Exklusiv-Einrichtungen werden bei der Fusion umgewandelt (oder fallen weg) */ if ((d.gk && d.gk !== (big.pkey || big.key)) || big.biz.filter(x => x.k === b.k).length >= d.max) { if (!bizConvert(S, big, b) || big.biz.some(x => x.k === b.k)) return; } big.biz.push(b); }); small.biz = [];
  const sb = S.ch[small.leader.cid];
  chars(S).forEach(c => { if (c.gang === small.id && c.st !== 'tot') { c.gang = big.id; if (!c.hist.includes(big.id)) c.hist.push(big.id); c.inGang = S.day; } });
  small.lts.forEach(l => { if (big.lts.length < 4 && S.ch[l.cid]) big.lts.push(l); else if (S.ch[l.cid]) S.ch[l.cid].role = 'mitglied'; });
  if (sb) { sb.role = 'kader'; big.lts.push({ name: sb.nick, loyal: sb.tr.loyal, ehrgeiz: sb.tr.ehrgeiz, cid: sb.id }); bio(S, sb, 'Führt die ' + gname(small.id) + ' in die Fusion mit den ' + gname(big.id) + ' und wird ' + roleTitle(S, sb) + ' (Bezirkschef' + (sb.sex === 'w' ? 'in' : '') + ').'); }
  small.lts = []; small.alive = false; small.members = 0; small.fused = big.id; small.leader.cid = null; small.endD = S.day; small.endHow = small.endHow || 'fusioniert'; big.fusedD = 1;
  S.spies = S.spies.filter(sp => sp.host !== small.id && sp.owner !== small.id); S.meetings = S.meetings.filter(m => m.a !== small.id && m.b !== small.id);
  S.gangs.forEach(o => { if (o.id !== small.id) { S.rel[o.id][small.id].pact = 'none'; S.rel[small.id][o.id].pact = 'none'; } });
  S.stats.fusions = (S.stats.fusions || 0) + 1;
  log(S, { text: 'Fusion: Die ' + gname(small.id) + ' gehen in den ' + gname(big.id) + ' auf. ' + n0 + ' Leute, alle Blocks und die Kasse wechseln die Farben.', story: 'Aus zwei Bündnispartnern wird eine Familie. ' + (sb ? fullName(sb) + ' gibt die Krone ab und wird Bezirkschef' + (sb.sex === 'w' ? 'in' : '') + ' – freiwillig, sagt man.' : ''), type: 'diplo', color: big.color, gangs: [big.id, small.id], big: true, title: 'Fusion', prio: 2, cid: big.leader.cid });
  syncWorld(S);
}
function diploDaily(S) {
  const al = alive(S);
  for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) {
    const a = al[i], b = al[j]; const R1 = S.rel[a.id][b.id], R2 = S.rel[b.id][a.id];
    if (R1.pact === 'none') { R1.al = R2.al = 0; continue; }
    const lvl = alOf(S, a.id, b.id); if (!R1.alDay) { R1.alDay = R2.alDay = R1.since || S.day; R1.al = R2.al = lvl; }
    const tr = (R1.trust + R2.trust) / 2, op = (R1.op + R2.op) / 2, eh = ((a.ehre == null ? 50 : a.ehre) + (b.ehre == null ? 50 : b.ehre)) / 100;
    if (lvl < AL_MAX && (R1.pact === 'open' || lvl < 3) && S.day - R1.alDay > 8 + lvl * 3 && tr > 40 + lvl * 4 && op > 18 + lvl * 5 && rnd(S) < 0.08 * eh * (1 + (rbo(a, 'unterhaendler') + rbo(b, 'unterhaendler')) * 5) * (1 + pB(S, a, 'al') + pB(S, b, 'al'))) { setAl(S, a.id, b.id, lvl + 1); [a, b].forEach(g => { const u = chars(S).find(x => x.gang === g.id && x.rl === 'unterhaendler' && x.st === 'frei'); if (u) rpAdd(u, 3); }); S.stats.alUp = (S.stats.alUp || 0) + 1; S.stats['al' + (lvl + 1)] = (S.stats['al' + (lvl + 1)] || 0) + 1;
      const A = gname(a.id), B = gname(b.id);
      log(S, { text: vary(S, 'alu' + lvl, [
        ['Aus dem Nichtangriffspakt wird mehr: ' + A + ' und ' + B + ' schließen ein Handelsabkommen.', A + ' und ' + B + ' teilen ab sofort Lieferwege und Hehler – Handelsabkommen besiegelt.'],
        ['Informationspakt: ' + A + ' und ' + B + ' teilen ab sofort, was ihre Spitzel hören.', 'Ein Ordner wechselt den Besitzer: ' + A + ' und ' + B + ' tauschen Akten über die anderen Gangs – Informationspakt.'],
        ['Partnerschaft: ' + A + ' und ' + B + ' machen gemeinsame Kasse bei großen Deals.', A + ' und ' + B + ' werden Partner – gemeinsame Geschäfte, gemeinsame Feinde, aber noch keine Beistandspflicht.'],
        ['Bündnis mit Beistandspflicht! ' + A + ' und ' + B + ' schwören sich Beistand im Krieg.', 'Blut ist dicker als Wasser: ' + A + ' und ' + B + ' werden Waffenbrüder – wer eine Gang angreift, greift beide an.']][lvl - 1]), type: 'diplo', color: ['', '#3cff8f', '#22d3ee', '#a855f7', '#ffc23d'][lvl], gangs: [a.id, b.id], prio: lvl >= 4 ? 2 : 1, big: lvl === 4 && memOk(S, 'albig', 20), title: lvl === 4 ? 'Bündnis' : undefined }); if (lvl === 4) memSet(S, 'albig'); }
    if (lvl >= 3 && S.day % 5 === (a.id + b.id) % 5) { [[a, b], [b, a]].forEach(([x, y]) => { x.beliefs.str.forEach((v, k) => { if (k !== x.id && y.beliefs.str[k] != null && S.gangs[k] && S.gangs[k].alive) x.beliefs.str[k] = (v + y.beliefs.str[k]) / 2; }); }); }
    if (lvl >= 4) { R1.op = clamp(R1.op + 0.15, -100, 100); R2.op = clamp(R2.op + 0.15, -100, 100);
      if (rnd(S) < 0.02) { const [rich, poor] = a.money > b.money ? [a, b] : [b, a]; if (poor.money < 8000 && rich.money > 60000) { const m = ri(S, 8, 20) * 1000; rich.money -= m; poor.money += m; led(S, rich, 'Partnerhilfe an die ' + poor.name, -m); led(S, poor, 'Partnerhilfe von den ' + rich.name, m);
        log(S, { text: 'Partnerhilfe: Die ' + gname(rich.id) + ' stecken den klammen ' + gname(poor.id) + ' ' + m.toLocaleString('de-DE') + ' $ zu.', type: 'diplo', color: '#a855f7', gangs: [rich.id, poor.id] }); } } }
    if (lvl >= 2 && rnd(S) < 0.025) { const kind = pick(S, ['waffen', 'drogen', 'info']); const seller = rnd(S) < 0.5 ? a : b, buyer = seller === a ? b : a; const sum = ri(S, 4, 14) * 1000;
      if (buyer.money > sum * 2) { buyer.money -= sum; seller.money += sum; if (kind === 'waffen') buyer.weapons += ri(S, 4, 10); else if (kind === 'drogen') { const cs = owned(S, buyer.id); if (cs.length) pick(S, cs).drug = S.day + 3; } else { buyer.beliefs.str.forEach((v, k) => { if (S.gangs[k] && S.gangs[k].alive) buyer.beliefs.str[k] = strength(S.gangs[k]); }); }
        S.stats.trades = (S.stats.trades || 0) + 1; R1.trust = clamp(R1.trust + 2, 0, 100); R2.trust = clamp(R2.trust + 2, 0, 100);
        log(S, { text: vary(S, 'trd' + kind, { waffen: ['Waffendeal unter Partnern: Die ' + gname(seller.id) + ' liefern den ' + gname(buyer.id) + ' eine Kiste Sturmgewehre für ' + sum.toLocaleString('de-DE') + ' $.', 'Im Kofferraum eines Leichenwagens: Waffen der ' + gname(seller.id) + ' für die ' + gname(buyer.id) + '.'], drogen: ['Handelsabkommen in Aktion: Die ' + gname(seller.id) + ' liefern den ' + gname(buyer.id) + ' Ware für ' + sum.toLocaleString('de-DE') + ' $.', 'Ein Kühllaster voller „Ware“ wechselt von den ' + gname(seller.id) + ' zu den ' + gname(buyer.id) + '.'], info: ['Die ' + gname(seller.id) + ' verkaufen ihren Partnern ' + gname(buyer.id) + ' frische Infos über die Konkurrenz.', 'Ein USB-Stick, ein Umschlag mit ' + sum.toLocaleString('de-DE') + ' $: Die ' + gname(buyer.id) + ' kaufen Wissen von den ' + gname(seller.id) + '.'] }[kind]), type: 'diplo', color: '#7fe3ff', gangs: [seller.id, buyer.id], prio: 1 }); } }
    if (lvl === 5 && S.day - R1.alDay > 25 && al.length > 6 && op > 45 && !warsOf(S, a.id).length && !warsOf(S, b.id).length && rnd(S) < 0.02) { const [bg, sm] = strength(a) >= strength(b) ? [a, b] : [b, a]; if (strength(sm) < strength(bg) * 0.6) { fuse(S, bg, sm); return; } }
    if (R1.pact !== 'none') { const bs = R1.since || 0; if (S.day - bs > 40 && S.day % 20 === 0) { ehre(a, 1); ehre(b, 1); } }
  }
  // Hochzeiten
  if (rnd(S) < 0.03) { const pairs = []; al.forEach(a => al.forEach(b => { if (a.id < b.id && !warBetween(S, a.id, b.id) && (S.rel[a.id][b.id].op + S.rel[b.id][a.id].op) / 2 > 15 && !(S.marriages || []).some(m => tk(m.a, m.b) === tk(a.id, b.id) && S.day - m.day < 60)) pairs.push([a, b]); }));
    if (pairs.length) { const [a, b] = pick(S, pairs); const p = marriagePair(S, a, b); if (p) marry(S, a.id, b.id, p[0], p[1]); } }
  // Ehen in Kriegszeiten
  (S.marriages || []).forEach(m => { const c1 = S.ch[m.c1], c2 = S.ch[m.c2]; if (!c1 || !c2 || c1.st === 'tot' || c2.st === 'tot' || m.torn) return; if (warBetween(S, c1.gang, c2.gang) && rnd(S) < 0.08) { m.torn = S.day; const lo = c1.tr.loyal < c2.tr.loyal ? c1 : c2, hi = lo === c1 ? c2 : c1; const hg = S.gangs[hi.gang];
    if (rnd(S) < 0.5 && lo.role === 'mitglied' && hg && hg.alive) { const og = S.gangs[lo.gang]; if (og) og.members = Math.max(1, og.members - 1); joinGang(S, lo, hg, 'aus Liebe'); log(S, { text: 'Zerrissene Ehe: „' + lo.nick + '“ verlässt im Krieg die eigene Gang und folgt „' + hi.nick + '“ zu den ' + gname(hg.id) + '.', type: 'diplo', color: '#f9a8d4', gangs: [hg.id], cid: lo.id, prio: 2 }); }
    else log(S, { text: 'Zerrissene Ehe: „' + c1.nick + '“ und „' + c2.nick + '“ stehen im Krieg auf verschiedenen Seiten. Sie reden nicht mehr miteinander – offiziell.', type: 'diplo', color: '#f9a8d4', gangs: [c1.gang, c2.gang], cid: c1.id, prio: 1 }); } });
  // Entführungen
  activeWars(S).forEach(w => { if (w.lvl >= 2 && rnd(S) < 0.035) { const s = rnd(S) < 0.5; kidnap(S, s ? w.a : w.b, s ? w.b : w.a, w); } });
  if (rnd(S) < 0.01) { const pr = []; al.forEach(a => al.forEach(b => { if (a.id !== b.id && tenOf(S, a.id, b.id) > 55 && !warBetween(S, a.id, b.id)) pr.push([a.id, b.id]); })); if (pr.length) { const [x, y] = pick(S, pr); kidnap(S, x, y, null); } }
  hostagesDaily(S);
  // Vasallen
  al.forEach(g => { const v = g.vassal; if (!v) return; const ov = S.gangs[v.to];
    if (!ov || !ov.alive || v.until <= S.day) { if (ov && ov.alive) log(S, { text: 'Die Vasallenzeit der ' + gname(g.id) + ' unter den ' + gname(ov.id) + ' ist vorbei. Sie sind wieder frei.', type: 'diplo', color: g.color, gangs: [g.id, ov.id], prio: 1 }); g.vassal = null; return; }
    if (S.day % 5 === 0) { const t = Math.round(Math.max(0, g.income || 0) * 0.12); g.money -= t; ov.money += t; }
    if (strength(g) > strength(ov) * 0.95 && T(g).ehrgeiz > 55 && rnd(S) < 0.03) { g.vassal = null; S.stats.revolts = (S.stats.revolts || 0) + 1; ehre(g, -5);
      log(S, { text: 'Aufstand! Die ' + gname(g.id) + ' zerreißen den Vasallenvertrag und erklären den ' + gname(ov.id) + ' den Krieg.', type: 'diplo', color: '#ff2e55', gangs: [g.id, ov.id], big: true, title: 'Aufstand', prio: 2, cid: g.leader.cid });
      breakPact(S, g.id, ov.id, 'misstrauen'); startWar(S, g.id, ov.id, 'Aufstand der Vasallen', 2, []); } });
  // Gesandte
  if (rnd(S) < 0.07 && al.length > 2) { const a = pick(S, al); const cands = al.filter(b => b.id !== a.id && !warBetween(S, a.id, b.id) && S.rel[a.id][b.id].op > -40 && S.rel[a.id][b.id].op < 45); if (cands.length) { const b = pick(S, cands); const env = pickActor(S, a.id, 'charisma'); if (env) {
    const R = S.rel[b.id][a.id]; const kill = T(b).grausam > 72 && R.op < -15 && rnd(S) < 0.3;
    if (kill) { a.members = Math.max(1, a.members - 1); killChar(S, env, lead(S, b), 'als Gesandter der ' + gname(a.id) + ' getötet'); addTen(S, a.id, b.id, 25); S.rel[a.id][b.id].op = clamp(S.rel[a.id][b.id].op - 35, -100, 100); ehre(b, -12);
      log(S, { text: 'Ungeheuerlich: Die ' + gname(b.id) + ' schicken den Gesandten der ' + gname(a.id) + ', „' + env.nick + '“, in einem Teppich zurück.', type: 'diplo', color: '#ff2e55', gangs: [a.id, b.id], cid: env.id, prio: 2, big: true, title: 'Gesandter ermordet' }); }
    else { const gift = ri(S, 2, 8) * 1000; a.money -= gift; b.money += gift; [[a, b], [b, a]].forEach(([x, y]) => { S.rel[x.id][y.id].op = clamp(S.rel[x.id][y.id].op + 9, -100, 100); S.rel[x.id][y.id].trust = clamp(S.rel[x.id][y.id].trust + 6, 0, 100); }); S.stats.envoys = (S.stats.envoys || 0) + 1;
      log(S, { text: vary(S, 'env', ['Gesandter: „' + env.nick + '“ (' + gname(a.id) + ') überbringt den ' + gname(b.id) + ' ' + pick(S, ['eine Kiste Zigarren', 'einen Koffer mit ' + gift.toLocaleString('de-DE') + ' $', 'eine Flasche 30 Jahre alten Rum', 'ein goldenes Feuerzeug']) + ' – und eine Botschaft.', 'Treffen ' + placeIn(S, hqQ(S, b), b) + ': „' + env.nick + '“ verhandelt im Auftrag der ' + gname(a.id) + ' mit den ' + gname(b.id) + '. Die Stimmung: vorsichtig freundlich.', 'Die ' + gname(a.id) + ' schicken „' + env.nick + '“ als Unterhändler zu den ' + gname(b.id) + '. Ergebnis: ein Händedruck, ein Foto, kein Vertrag – noch nicht.']), type: 'diplo', color: '#7fe3ff', gangs: [a.id, b.id], cid: env.id, prio: 1 }); } } } }
  // gemeinsamer Putsch
  if (rnd(S) < 0.008) { for (const a of al) { const allies = al.filter(b => b.id !== a.id && alOf(S, a.id, b.id) >= 5); if (!allies.length) continue; const b = allies[0];
    const tg = al.find(c => c.id !== a.id && c.id !== b.id && S.rel[a.id][c.id].op < -25 && S.rel[b.id][c.id].op < -25 && c.lts.some(l => (l.pressure || 0) > 15)); if (!tg) continue; const lt = tg.lts.slice().sort((x, y) => (y.pressure || 0) - (x.pressure || 0))[0];
    log(S, { text: 'Gemeinsame Sache: Die ' + gname(a.id) + ' und die ' + gname(b.id) + ' finanzieren heimlich einen Putsch bei den ' + gname(tg.id) + '.', type: 'intrige', color: '#ff3ea5', gangs: [a.id, b.id, tg.id], prio: 2 }); S.stats.jointCoups = (S.stats.jointCoups || 0) + 1;
    const lc = lt.cid; coup(S, tg, lt, 0.2); if (tg.alive && tg.leader.cid === lc) { [a, b].forEach(x => { if (S.rel[tg.id][x.id].pact === 'none') makePact(S, tg.id, x.id, 'open', []); }); } break; } }
}
/* ---------- Intrigen (wie Crusader Kings): Pläne mit Fortschritt und Entdeckungsrisiko ---------- */
const SCHEME_N = { mord: 'Mordkomplott', putsch: 'Putschplan', abwerben: 'Abwerbung', sabotage: 'Sabotage' };
function schemesDaily(S) {
  S.schemes = S.schemes || []; const al = alive(S);
  if (rnd(S) < 0.09 && S.schemes.filter(x => x.st === 'aktiv').length < 6) {
    /* v1.6: Wer intrigiert und wie, hängt an der Persönlichkeit: ehrgeizige/grausame Bosse planen öfter, Grausamkeit → Mord, Charisma → Abwerben, Gier → Sabotage */
    const wsel = (L, w) => { const W = L.map(w); let r = rnd(S) * W.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { r -= W[i]; if (r <= 0) return L[i]; } return L[L.length - 1]; };
    const g = wsel(al, o => 0.4 + (T(o).ehrgeiz + T(o).grausam) / 200); const b = lead(S, g); const tg0 = T(g); const kind = wsel(['mord', 'putsch', 'abwerben', 'sabotage'], k => k === 'mord' ? 0.6 + tg0.grausam / 100 : k === 'putsch' ? 0.8 : k === 'abwerben' ? 0.4 + tg0.charisma / 100 : 0.4 + tg0.gier / 100); S.stats.schK = S.stats.schK || {}; S.stats.schK[kind] = (S.stats.schK[kind] || 0) + 1;
    let sc = null;
    if (kind === 'mord') { const h = al.filter(o => o.id !== g.id && S.rel[g.id][o.id].op < -45).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0]; if (h && lead(S, h) && b) sc = { k: 'mord', by: b.id, g: g.id, tg: h.id, tc: h.leader.cid, rate: 4 + T(g).grausam / 22 + (S.spies.some(sp => sp.owner === g.id && sp.host === h.id) ? 3 : 0), disc: 0.018 + T(h).paranoia / 2200 }; }
    if (kind === 'putsch') { const l = g.lts.slice().sort((x, y) => (y.pressure || 0) - (x.pressure || 0))[0]; if (l && (l.pressure || 0) > 10 && S.ch[l.cid]) sc = { k: 'putsch', by: l.cid, g: g.id, tg: g.id, tc: g.leader.cid, rate: 3 + l.ehrgeiz / 25, disc: 0.025 + T(g).paranoia / 1600 }; }
    if (kind === 'abwerben') { const h = pick(S, al.filter(o => o.id !== g.id)); const l = h ? h.lts.map(x => S.ch[x.cid]).filter(c => c && c.tr.loyal < 55)[0] : null; if (l && b) sc = { k: 'abwerben', by: b.id, g: g.id, tg: h.id, tc: l.id, rate: 4 + T(g).charisma / 20, disc: 0.02 + T(h).paranoia / 2500 }; }
    if (kind === 'sabotage') { const h = al.filter(o => o.id !== g.id && (o.biz || []).length && S.rel[g.id][o.id].op < -20)[0]; if (h && b) sc = { k: 'sabotage', by: b.id, g: g.id, tg: h.id, tc: null, rate: 6 + T(g).gier / 25, disc: 0.03 }; }
    if (sc && !S.schemes.some(x => x.st === 'aktiv' && x.k === sc.k && x.g === sc.g && x.tg === sc.tg)) { sc.id = S.schemeId = (S.schemeId || 0) + 1; sc.prog = 0; sc.st = 'aktiv'; sc.start = S.day; S.schemes.push(sc); S.stats.schemes = (S.stats.schemes || 0) + 1;
      const by = S.ch[sc.by]; log(S, { text: '„' + (by ? by.nick : '?') + '“ (' + gname(g.id) + ') schmiedet ' + (sc.k === 'mord' ? 'ein Mordkomplott gegen den Anführer der ' + gname(sc.tg) : sc.k === 'putsch' ? 'einen Putschplan gegen den eigenen Anführer' : sc.k === 'abwerben' ? 'Pläne, eine Führungskraft der ' + gname(sc.tg) + ' abzuwerben' : 'einen Sabotageplan gegen die Geschäfte der ' + gname(sc.tg)) + '.', type: 'intrige', color: '#ff3ea5', gangs: [g.id, sc.tg], secret: true, cid: sc.by, scheme: sc.id }); learnMaybe(S, g.id, 'scheme:' + sc.id); }
  }
  S.schemes.forEach(sc => { if (sc.st !== 'aktiv') return; const g = S.gangs[sc.g], h = S.gangs[sc.tg]; const by = S.ch[sc.by], tc = sc.tc != null ? S.ch[sc.tc] : null;
    if (!g || !g.alive || !h || !h.alive || !by || by.st === 'tot' || by.gang !== sc.g || (tc && (tc.st === 'tot' || (sc.k !== 'abwerben' && h.leader.cid !== tc.id)))) { sc.st = 'abgebrochen'; sc.end = S.day; return; }
    if (by.st !== 'frei') return;
    sc.prog = Math.min(100, sc.prog + sc.rate * rr(S, 0.6, 1.4));
    if (rnd(S) < sc.disc * (1 + sc.prog / 100)) { sc.st = 'aufgeflogen'; sc.end = S.day; S.stats.schemeDisc = (S.stats.schemeDisc || 0) + 1;
      if (sc.k === 'putsch') { const i = g.lts.findIndex(l => l.cid === by.id); if (i >= 0) g.lts.splice(i, 1); g.members = Math.max(1, g.members - 1); by.role = 'mitglied'; killChar(S, by, lead(S, g), 'nach aufgeflogenem Putschplan hingerichtet'); log(S, { text: 'Intrige aufgeflogen: Der Anführer der ' + gname(g.id) + ' entdeckt den Putschplan von „' + by.nick + '“. Es gibt keine zweite Chance.', type: 'intrige', color: '#ff2e55', gangs: [g.id], cid: by.id, prio: 2, big: tierOf(by.rep) >= 2, title: 'Intrige' }); return; }
      addTen(S, g.id, h.id, sc.k === 'mord' ? 30 : 12); if (PAT) PAT.kompAdd(S, h, g.id, 'aufgeflogene Intrige'); S.rel[h.id][g.id].op = clamp(S.rel[h.id][g.id].op - (sc.k === 'mord' ? 40 : 18), -100, 100); if (S.rel[h.id][g.id].pact !== 'none') breakPact(S, h.id, g.id, 'misstrauen');
      log(S, { text: 'Intrige aufgeflogen: Die ' + gname(h.id) + ' entdecken ' + (sc.k === 'mord' ? 'ein Mordkomplott' : sc.k === 'abwerben' ? 'einen Abwerbeversuch' : 'einen Sabotageplan') + ' der ' + gname(g.id) + ' (Fortschritt ' + Math.round(sc.prog) + ' von 100).', type: 'intrige', color: '#ff2e55', gangs: [h.id, g.id], cid: sc.by, prio: 2, big: sc.k === 'mord', title: 'Intrige' }); return; }
    if (sc.prog < 100) return;
    sc.st = 'erfolg'; sc.end = S.day; S.stats.schemeOk = (S.stats.schemeOk || 0) + 1;
    if (sc.k === 'mord') { const ag = pickActor(S, g.id, 'grausam') || by; if (rnd(S) < 0.6 && !bodyguard(S, h, ag)) { fate(S, tc.id, 'tot', { killer: ag.id, how: 'Opfer eines Mordkomplotts der ' + gname(g.id) }); leaderDies(S, h, 'wird Opfer eines monatelang geplanten Mordkomplotts der ' + gname(g.id), []); addTen(S, g.id, h.id, 25); }
      else { injure(S, tc, ri(S, 5, 12), 'Im Duell verwundet'); addTen(S, g.id, h.id, 35); log(S, { text: 'Mordanschlag auf „' + tc.nick + '“ (' + gname(h.id) + ') – schwer verletzt, aber am Leben. Die Spur führt zu den ' + gname(g.id) + '.', type: 'intrige', color: '#ff2e55', gangs: [h.id, g.id], cid: tc.id, prio: 2, big: true, title: 'Intrige' }); } }
    if (sc.k === 'putsch') { const lt = g.lts.find(l => l.cid === by.id); if (lt) coup(S, g, lt, 0.2); }
    if (sc.k === 'abwerben') { if (tc.st === 'frei' && tc.gang === h.id && tc.role === 'kader' && h.leader.cid !== tc.id) { promoteTo(S, tc, g); log(S, { text: 'Abgeworben: ' + roleTitle(S, tc) + ' „' + tc.nick + '“ wechselt von den ' + gname(h.id) + ' zu den ' + gname(g.id) + '. Wochenlange Gespräche haben sich gelohnt.', type: 'intrige', color: g.color, gangs: [g.id, h.id], cid: tc.id, prio: 2 }); } }
    if (sc.k === 'sabotage') { const bz = (h.biz || [])[0]; if (bz) { h.biz.splice(0, 1); fx(S, 'boom', bz.x, bz.y, '#ff7a1a'); log(S, { text: 'Sabotage: ' + BIZ[bz.k].name + ' der ' + gname(h.id) + ' brennt nieder. Es war kein Unfall.', type: 'intrige', color: '#ff7a1a', gangs: [h.id, g.id], cell: [bz.x, bz.y], prio: 2 }); } }
  });
  if (S.schemes.length > 40) S.schemes = S.schemes.filter(x => x.st === 'aktiv' || S.day - x.end < 30).slice(-40);
}
/* ---------- Erzfeinde (wie das Nemesis-System): Überlebende kommen mit Narbe zurück ---------- */
const SCARS = ['über dem linken Auge', 'quer über der Wange', 'am Hals', 'auf der Stirn', 'an der Schläfe', 'über der Lippe'];
function makeNemesis(S, v, k) { if (!v || !k || (v.nem && !v.nem.end) || v.gang === k.gang || rnd(S) > 0.3) return; if (PX && PX.nemRoom && !PX.nemRoom(S, v)) return; v.scar = v.scar || pick(S, SCARS); v.nem = PX ? PX.nemNew(S, v, k) : k.id; /* Mega 2.6: Fehde als Objekt */ v.scar = v.scar || pick(S, SCARS); bio(S, v, 'Überlebt einen Angriff von „' + k.nick + '“ und trägt seitdem eine Narbe ' + v.scar + '. Erzfeind.'); if (!k.nem) k.nem = v.id; S.stats.nemesis = (S.stats.nemesis || 0) + 1;
  if (tierOf(v.rep) >= 1 || tierOf(k.rep) >= 2) log(S, { text: '„' + v.nick + '“ (' + gname(v.gang) + ') überlebt den Angriff von „' + k.nick + '“ (' + gname(k.gang) + ') – mit einer Narbe ' + v.scar + '. Das wird persönlich.', type: 'rache', color: '#f97316', gangs: [v.gang, k.gang], cid: v.id, prio: 1 }); }
function nemesisDaily(S) {
  chars(S).forEach(a => { if (!a.nem || a.nem.end || a.st !== 'frei' || a.gang < 0) return; const b = S.ch[nemId(a)]; if (!b || b.st === 'tot') { if (typeof a.nem !== 'object') a.nem = null; return; } if (b.st !== 'frei' || b.gang < 0 || b.gang === a.gang || a.id > b.id && nemId(b) === a.id && !(b.nem && b.nem.end)) return;
    const war = warBetween(S, a.gang, b.gang); if (rnd(S) > (war ? 0.03 : 0.008) * (a.nem.hunt ? 2 : 1)) return; if (PX) PX.nemMeet(S, a, b, war ? 'Begegnung im Krieg' : 'Begegnung auf der Straße');
    const sa = a.rep / 10 + a.tr.grausam / 3 + rnd(S) * 60 + (a.scar ? 6 : 0), sb = b.rep / 10 + b.tr.grausam / 3 + rnd(S) * 60;
    const [w, l] = sa >= sb ? [a, b] : [b, a]; const pl = placeIn(S, hqQ(S, S.gangs[l.gang]), l.gang); S.stats.duels = (S.stats.duels || 0) + 1;
    addTen(S, a.gang, b.gang, 8); const lg = S.gangs[l.gang];
    if (rnd(S) < 0.45 && l.role !== 'boss') { if (l.role === 'kader') { const i = lg.lts.findIndex(x => x.cid === l.id); if (i >= 0) lg.lts.splice(i, 1); l.role = 'mitglied'; } lg.members = Math.max(1, lg.members - 1); killChar(S, l, w, 'im Duell mit dem Erzfeind „' + w.nick + '“ ' + pl + ' getötet'); if (w.nem && typeof w.nem === 'object') w._nemWin = l.id; else w.nem = null; repAdd(S, w, 30, 'Erzfeind besiegt');
      log(S, { text: vary(S, 'duelk', ['Das letzte Duell: „' + w.nick + '“ (' + gname(w.gang) + ') tötet den Erzfeind „' + l.nick + '“ (' + gname(l.gang) + ') ' + pl + '.', pl.charAt(0).toUpperCase() + pl.slice(1) + ' endet eine lange Feindschaft: „' + l.nick + '“ stirbt durch „' + w.nick + '“.']), type: 'rache', color: '#ff2e55', gangs: [w.gang, l.gang], cid: w.id, prio: 2, big: tierOf(w.rep) >= 2 || tierOf(l.rep) >= 2, title: 'Rivalen', who: fullName(w) }); }
    else { if (l.role === 'mitglied') { injure(S, l, ri(S, 4, 10), 'Bei einem Putschversuch verletzt'); lg.members = Math.max(1, lg.members - 1); } else { l.wounds++; wrec(S, l, 3, 'Im Duell verwundet'); } repAdd(S, l, 12, 'Überlebt'); repAdd(S, w, 14, 'Duell'); l.tr.grausam = clamp(l.tr.grausam + 4, 5, 99);
      log(S, { text: vary(S, 'duelv', ['Wiedersehen der Erzfeinde ' + pl + ': „' + w.nick + '“ (' + gname(w.gang) + ') verwundet „' + l.nick + '“ (' + gname(l.gang) + ') – wieder kein Ende.', '„' + l.nick + '“ (' + gname(l.gang) + ') entkommt dem Erzfeind „' + w.nick + '“ nur knapp. Die nächste Runde kommt bestimmt.', 'Schüsse ' + pl + ': „' + w.nick + '“ und „' + l.nick + '“ treffen sich erneut. Beide leben. Noch.']), type: 'rache', color: '#f97316', gangs: [w.gang, l.gang], cid: l.id, prio: 1 }); }
  });
}
/* ---------- Ruhmeshalle: die 10 größten verstorbenen Legenden ---------- */
function hofScore(S, c) { return Math.round((c.maxRep || c.rep) + Math.min(400, wealthOf(c) / 8000) + c.kills * 10 + (c.wars || []).length * 25 + c.ach.length * 18 + (c.bossDays || 0) * 1.2 + (c.mowN || 0) * 60); }
function isLegend(c) { if (c.st !== 'tot') return stufeOf(c.rep) >= 9 && (!LEGSET || LEGSET.has(c.id)); /* Mega 2.6: Lebende sind Legende nur, solange der Ruf hält */ return stufeOf(Math.max(c.maxRep || 0, c.rep)) >= 9 || c.ach.some(a => a.k === 'legende'); }
function hofCheck(S, c) {
  if (!c || c.st !== 'tot' || c.gone || c.hofDone || !isLegend(c)) return; c.hofDone = 1;
  S.hof = S.hof || []; const score = hofScore(S, c);
  if (S.hof.length >= 10 && score <= S.hof[S.hof.length - 1].score) return;
  const e = { cid: c.id, name: fullName(c), first: c.first, nick: c.nick, fam: c.fam, sex: c.sex, look: c.look, pg: c.pg, pn: c.pn, born: c.born, died: S.day, age: ageOf(S, c), gangs: c.hist.map(i => S.gangs[i] ? S.gangs[i].name : '?'), col: S.gangs[c.hist[0]] ? S.gangs[c.hist[0]].color : '#fff', gcol: (S.gangs[c.gang] || S.gangs[c.hist[c.hist.length - 1]] || {}).color || '#fff',
    kills: c.kills, wealth: wealthOf(c), rep: Math.round(c.maxRep || c.rep), wars: (c.wars || []).slice(), ach: c.ach.map(a => a.k), how: c.how, killer: c.killer != null && S.ch[c.killer] ? '„' + S.ch[c.killer].nick + '“ (' + plainG(S, gname(S.ch[c.killer].gang)) + ')' : null, score, gen: c.gen, story: lifeStory(S, c), day: S.day };
  S.hof.push(e); S.hof.sort((a, b) => b.score - a.score); S.hof = S.hof.slice(0, 10); const rank = S.hof.indexOf(e) + 1; if (!rank) return;
  S.stats.hof = (S.stats.hof || 0) + 1;
  log(S, { text: fullName(c) + ' wird in die Ruhmeshalle der Unterwelt aufgenommen – Platz ' + rank + ' von 10.', story: e.story[0] + ' ' + (e.story[e.story.length - 1] || ''), type: 'ruhm', color: '#ffd166', gangs: c.gang >= 0 ? [c.gang] : c.hist.slice(-1), cid: c.id, big: true, title: 'Ruhmeshalle', who: fullName(c), hof: c.id, prio: 2 });
}
function lifeStory(S, c) {
  const w = c.sex === 'w'; const Er = w ? 'Sie' : 'Er', er = w ? 'sie' : 'er', sein = w ? 'ihr' : 'sein', seine = w ? 'ihre' : 'seine', ihn = w ? 'sie' : 'ihn';
  const G = (i) => S.gangs[i] ? plainG(S, gname(i)) : '?'; const has = (k) => c.ach.find(a => a.k === k);
  const age0 = c.age; const q0 = S.gangs[c.hist[0]] ? hqQ(S, S.gangs[c.hist[0]]) : 'Altstadt';
  const kin = c.kin != null && S.ch[c.kin] ? S.ch[c.kin] : null;
  const P = []; const job = c.job + (w ? 'in' : '');
  P.push(pick(S, [c.first + ' ' + c.fam + ' war ' + age0 + ' Jahre alt, als ' + er + ' ' + inQ(q0) + ' bei den ' + G(c.hist[0]) + ' anfing – als ' + job + ', ganz unten.',
    'Die Geschichte von „' + c.nick + '“ beginnt ' + inQ(q0) + ': ' + (w ? 'eine ' + age0 + '-jährige Frau' : 'ein ' + age0 + '-jähriger Mann') + ' mit leeren Taschen, ' + (w ? 'die' : 'der') + ' bei den ' + G(c.hist[0]) + ' als ' + job + ' anheuert.',
    'Niemand hätte gedacht, dass aus ' + (w ? 'der ' : 'dem ') + job + ' ' + c.first + ' ' + c.fam + ' einmal eine Legende wird. Mit ' + age0 + ' kam ' + er + ' zu den ' + G(c.hist[0]) + '.'])
    + (kin ? ' ' + Er + ' trug von Anfang an eine offene Rechnung mit sich: Der Tod von „' + kin.nick + '“, ' + (c.gen > 1 ? 'Blutfehde in ' + c.gen + '. Generation.' : 'einem Verwandten.') : '')
    + (c.hist.length > 1 ? ' Im Lauf der Jahre trug ' + er + ' die Farben von ' + c.hist.length + ' Gangs: ' + c.hist.map(G).join(', ') + '.' : ' ' + Er + ' blieb ' + seinen(c) + ' Gang ein Leben lang treu.'));
  const rise = []; const lt = has('aufsteiger'), boss = has('boss'), th = has('thron'), ch = has('champion'), mil = has('million'), mow = has('mow'), kn = has('knast'), rv = has('raecher'), km = has('koenigsmoerder');
  const bo0 = boss || th; if (bo0 && bo0.d <= 2) P[0] = P[0].replace(/^[^.]*?(Jahre alt, als|beginnt|Niemand hätte)[^.]*\./, c.first + ' ' + c.fam + ' war ' + age0 + ' Jahre alt, als ' + er + ' ' + inQ(q0) + ' die ' + G(c.hist[0]) + ' anführte – von Anfang an ganz oben.');
  const early = bo0 && lt && bo0.d < lt.d; const dated = [];
  if (lt) dated.push([lt.d, early ? 'an Tag ' + lt.d + ' fing ' + er + ' nach dem Sturz in der Führungsriege neu an' : 'an Tag ' + lt.d + ' stieg ' + er + ' in die Führungsriege auf']);
  if (ch) dated.push([ch.d, 'an Tag ' + ch.d + ' wurde ' + er + ' ' + (w ? 'Championesse' : 'Champion') + ' der Straße']);
  dated.sort((a, b) => a[0] - b[0]).forEach(x => rise.push(x[1]));
  if (rv) rise.push(er + ' nahm Rache, wie es die Straße verlangt');
  if (km) rise.push(er + ' tötete einen Anführer – den Ritterschlag der Unterwelt');
  if (kn) rise.push('selbst der Knast konnte ' + ihn + ' nicht brechen');
  P.push((rise.length ? rise.join(', ').replace(/^./, x => x.toUpperCase()) + '. ' : '') + (c.kills ? Er + ' hatte am Ende ' + (c.kills === 1 ? 'einen Gegner' : c.kills + ' Gegner') + ' auf dem Gewissen' + (c.wounds ? ' und überlebte ' + (c.wounds === 1 ? 'eine schwere Verletzung' : c.wounds + ' schwere Verletzungen') : '') + '. ' : '') + (c.nem && S.ch[c.nem] ? Er + ' hatte einen Erzfeind: „' + S.ch[c.nem].nick + '“. ' : c.scar ? 'Die Narbe ' + c.scar + ' erinnerte ' + ihn + ' jeden Tag an alte Feindschaften. ' : '') + (c.spouse && S.ch[c.spouse] ? 'Verheiratet war ' + er + ' mit „' + S.ch[c.spouse].nick + '“ – eine Ehe, die zwei Gangs verband. ' : ''));
  const peak = [];
  if (boss || th) peak.push((th ? 'Mit einem Putsch an Tag ' + th.d : 'An Tag ' + boss.d) + ' wurde ' + er + ' ' + anf(c) + (c.bossOf && c.bossOf.length ? ' der ' + c.bossOf.join(' und der ') : '') + (c.bossDays ? ' und führte ' + (c.bossOf && c.bossOf.length > 1 ? 'sie' : 'die Gang') + ' ' + c.bossDays + ' Tage lang' : '') + '.');
  if ((c.wars || []).length) peak.push(Er + ' kämpfte im ' + c.wars.slice(0, 4).join(', im ') + '.' + (mow ? ' ' + (c.mowW ? 'Im ' + c.mowW : 'Einmal') + ' wurde ' + er + ' „Man of the War“.' : ''));
  if (mil) peak.push('An Tag ' + mil.d + ' war ' + er + ' Millionär' + (w ? 'in' : '') + '.');
  if (c.lost && c.lost.length) peak.push('Zu ' + (c.sex === 'w' ? 'ihrem' : 'seinem') + ' Besitz gehörten: ' + c.lost.map(k => CATALOG[k] ? CATALOG[k].name : k).slice(0, 3).join(', ') + '.');
  const leg = has('legende'); peak.push(leg ? 'Ab Tag ' + leg.d + ' sprach man von ' + ihm(c) + ' nur noch als Legende.' : 'Auf der Straße wurde ' + sein + ' Name zur Legende.');
  if (early) { const r = P.pop(); P.push(peak.join(' ')); P.push(r.replace(/^An Tag/, 'Später, an Tag')); } else P.push(peak.join(' '));
  const kl = c.killer != null && S.ch[c.killer] ? S.ch[c.killer] : null;
  P.push('An Tag ' + c.died + ' starb ' + fullName(c) + ' mit ' + ageOf(S, c) + ' Jahren: ' + c.how + (kl ? ' – durch „' + kl.nick + '“ (' + G(kl.gang) + ')' : '') + '. '
    + pick(S, ['Zur Beerdigung kamen Freunde und Feinde – und ein paar Zivilpolizisten mit Kamera.', 'An der Ecke, an der alles anfing, brennen bis heute Kerzen.', 'Die Gangs der Stadt hielten für einen Tag die Waffen still.', 'Auf einer Hauswand ' + inQ(q0) + ' prangt jetzt ' + seine + ' Porträt, drei Stockwerke hoch.', 'Die Kinder auf den Höfen spielen jetzt „' + c.nick + '“ statt Räuber und Gendarm.'])
    + (S.blood[c.fam] && S.blood[c.fam].victim === c.id ? ' Die Familie ' + c.fam + ' hat Rache geschworen.' : ''));
  return P;
}
function seinen(c) { return c.sex === 'w' ? 'ihrer' : 'seiner'; }
function ihm(c) { return c.sex === 'w' ? 'ihr' : 'ihm'; }
/* tägliche Pflege: Legendenwerte, Alter, Jahre an der Spitze */
/* Mega 2.6: Legenden-Deckel (max. LEG_CAP lebende Legenden), Ruf über 700 bröckelt langsam, Gang-Ruf (Stufe) und Respekt können fallen */
const LEG_CAP = 8; let LEGSET = null;
function legendCap(S) { const L = chars(S).filter(c => c.st !== 'tot' && c.rep > 700); L.forEach(c => { c.rep = Math.max(700, c.rep - (c.rep - 700) * 0.0015); });
  const leg = L.filter(c => c.rep >= 900).sort((a, b) => b.rep - a.rep); LEGSET = new Set(leg.slice(0, LEG_CAP).map(c => c.id)); leg.slice(LEG_CAP).forEach(c => { c.rep = Math.min(c.rep, 895); /* harter Deckel: nur die LEG_CAP Besten sind lebende Legenden */ if (c.rep < 900 && memOk(S, 'legfall' + c.id, 60)) { memSet(S, 'legfall' + c.id); bio(S, c, 'Der Ruf als Legende verblasst – andere Namen sind jetzt in aller Munde.'); } });
  if (S.day % 5 === 0) alive(S).forEach(g => { const n = owned(S, g.id).length; const h = g.ownH || (g.ownH = []); h.push(n); if (h.length > 3) h.shift();
    if (h.length === 3 && n < h[0]) g.ruf = Math.max(0, (g.ruf || 0) - Math.max(1, (g.ruf || 0) * 0.02 * (h[0] - n))); /* Gebietsverlust kostet Ruf → Stufe kann fallen */
    if (g.respect > 85) g.respect = clamp(g.respect - 0.3, 0, 100); }); }
function legendDaily(S) { legendCap(S);
  alive(S).forEach(g => { const b = S.ch[g.leader.cid]; if (b) { b.bossDays = (b.bossDays || 0) + 1; b.bossOf = b.bossOf || []; if (!b.bossOf.includes(g.name)) b.bossOf.push(g.name); repAdd(S, b, 0.5 + owned(S, g.id).length / 90, ''); } g.lts.forEach(l => { const c = S.ch[l.cid]; if (c) c.rep += 0.3; }); });
  chars(S).forEach(c => { if (c.st === 'tot') return; if (c.rep > (c.maxRep || 0)) c.maxRep = c.rep;
    const age = ageOf(S, c); if (age >= 58 && c.st !== 'geisel' && rnd(S) < (age - 56) * 0.0007) { const g = S.gangs[c.gang];
      if (g && g.alive && g.leader.cid === c.id) { fate(S, c.id, 'tot', { how: 'stirbt mit ' + age + ' Jahren friedlich im Schlaf' }); leaderDies(S, g, 'stirbt mit ' + age + ' Jahren friedlich im Schlaf', []); }
      else { if (g && g.alive && c.st === 'frei') { if (c.role === 'kader') { const i = g.lts.findIndex(l => l.cid === c.id); if (i >= 0) g.lts.splice(i, 1); c.role = 'mitglied'; } g.members = Math.max(1, g.members - 1); } killChar(S, c, null, 'stirbt mit ' + age + ' Jahren ' + pick(S, ['an einem Herzinfarkt', 'friedlich im Schlaf', 'nach langer Krankheit'])); if (tierOf(c.rep) >= 2) log(S, { text: '„' + c.nick + '“ (' + (c.gang >= 0 ? gname(c.gang) : 'ohne Gang') + ') ' + c.how + '.', type: 'tod', color: '#94a3b8', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: 1 }); } } });
}

/* ---------- Spieler-Werkzeuge ---------- */
const TOOLS = [
  { id: 'treue', cat: 'Beobachten', name: 'Treueprobe erzwingen', icon: 'user-check', cost: 55, cd: 7, risk: 0, lvl: 1, fields: ['gang'], desc: 'Zwingt den Boss einer Gang, seine Führungsriege auf Treue zu prüfen. Wer wackelt, fliegt raus – die übrigen schwören neu. Senkt den Putschdruck, kostet aber Leute und macht den Boss misstrauischer.' },
  { id: 'netz', cat: 'Beobachten', name: 'Beziehungsnetz', icon: 'network', cost: 0, cd: 0, risk: 0, lvl: 1, hide: 1, fields: [], desc: 'Alle bekannten Beziehungen, Pakte und Spitzel als Netz.' },
  { id: 'spitzel', cat: 'Beobachten', name: 'Spitzel einschleusen', icon: 'ear', cost: 60, cd: 5, risk: 2, lvl: 1, fields: ['gang'], desc: 'Dein Maulwurf deckt jede Nacht Geheimnisse der Gang auf.' },
  { id: 'geruecht', cat: 'Intrige', name: 'Gerücht streuen', icon: 'megaphone', cost: 35, cd: 1, risk: 1, lvl: 1, fields: ['hearer', 'claim', 'subj', 'other'], desc: 'Wahr oder erfunden – verbreitet sich über Kontakte. Gangs handeln nach dem, was sie glauben.' },
  { id: 'leak', cat: 'Intrige', name: 'Info leaken', icon: 'file-warning', cost: 40, cd: 3, risk: 1, lvl: 1, fields: ['gang'], desc: 'Macht echte Geheimnisse der Gang öffentlich: Geheimpakte, Verratspläne, Spitzel.' },
  { id: 'vermitteln', cat: 'Frieden', name: 'Vermitteln', icon: 'scale', cost: 40, cd: 4, risk: 1, lvl: 1, fields: ['gang', 'gang2'], desc: 'Du bringst zwei Gangs an den Tisch: laufender Krieg → Friedenschance stark erhöht; sonst Verhandlung mit dir als Vermittler.' },
  { id: 'oel', cat: 'Intrige', name: 'Öl ins Feuer', icon: 'bomb', cost: 45, cd: 4, risk: 1, lvl: 1, fields: ['gang', 'gang2'], desc: 'Spannung zwischen zwei Gangs +35. Läuft schon ein Krieg, eskaliert er wahrscheinlich.' },
  { id: 'skandal', cat: 'Polizei', name: 'Skandal enthüllen', icon: 'tv', cost: 50, cd: 7, risk: 1, lvl: 2, fields: ['official'], desc: 'Lässt einen gekauften Beamten auffliegen: Rücktritt, Hitze +25 und Razzia für die zahlende Gang.' },
  { id: 'flagge', cat: 'Intrige', name: 'Falsche Flagge', icon: 'swords', cost: 80, cd: 9, risk: 3, lvl: 2, fields: ['victim', 'framed'], desc: 'Inszeniert einen Überfall auf eine Gang im Namen einer anderen.' },
  { id: 'treffen', cat: 'Intrige', name: 'Treffen arrangieren', icon: 'handshake', cost: 45, cd: 3, risk: 1, lvl: 1, fields: ['gang', 'gang2'], desc: 'Zwingt zwei Anführer morgen an einen Tisch – oder in eine Falle.' },
  { id: 'geld', cat: 'Geld', name: 'Geld zustecken', icon: 'banknote', cost: 25, cd: 0, risk: 1, lvl: 1, fields: ['gang'], desc: '10.000 $ für die Gang. Ehrgeiz des Anführers +6, Angriffslust steigt.' },
  { id: 'bestechen', cat: 'Geld', name: 'Anführer bestechen', icon: 'coins', cost: 70, cd: 6, risk: 2, lvl: 1, fields: ['gang', 'mode', 'gang2'], desc: 'Erzwingt 3 Tage Frieden mit – oder Angriff auf – eine Ziel-Gang.' },
  { id: 'waffen', cat: 'Geld', name: 'Waffenlieferung', icon: 'package-open', cost: 50, cd: 2, risk: 1, lvl: 1, fields: ['gang', 'wtyp'], desc: 'Eine Lieferung nach Wahl: viele billige oder wenige seltene Waffen. Seltene Ware bringt mehr Hitze.' },
  { id: 'tipp', cat: 'Polizei', name: 'Anonymer Tipp', icon: 'message-circle-warning', cost: 30, cd: 2, risk: 1, lvl: 1, fields: ['gang'], desc: 'Hinweis an die Polizei über das auffälligste Mitglied der Gang: Ermittlung mit vielen Beweisen, Hitze +15.' },
  { id: 'cops', cat: 'Polizei', name: 'Cops hetzen', icon: 'siren', cost: 60, cd: 3, risk: 0, lvl: 1, fields: ['district'], desc: 'Streifen im ganzen Viertel: Hitze aller Gangs dort +25, Ermittlungen gegen bis zu zwei Gesuchte.' },
  { id: 'ausschalten', cat: 'Gewalt', name: 'Anführer ausschalten', icon: 'crosshair', cost: 120, cd: 14, risk: 3, lvl: 3, fields: ['gang'], desc: 'Der Anführer stirbt. Machtvakuum, Nachfolgekampf, evtl. Abspaltung.' },
  { id: 'razzia', cat: 'Polizei', name: 'Großrazzia', icon: 'shield', cost: 100, cd: 10, risk: 0, lvl: 2, fields: [], desc: 'Alle Gangs mit Hitze über 45 werden durchsucht – mindestens aber die zwei heißesten.' },
  { id: 'stadtfest', cat: 'Events', name: 'Stadtfest', icon: 'party-popper', cost: 50, cd: 7, risk: 0, lvl: 1, fields: [], desc: '2 Tage Waffenruhe, Bündnisse werden wahrscheinlicher.' },
  { id: 'funke', cat: 'Gewalt', name: 'Der Funke', icon: 'flame', cost: 90, cd: 10, risk: 2, lvl: 2, fields: ['gang'], desc: 'Ein Bezirkschef der Gang stirbt durch Unbekannte. Sie verdächtigen ihren ärgsten Feind.' },
  { id: 'hitzewelle', cat: 'Events', name: 'Hitzewelle', icon: 'sun', cost: 40, cd: 6, risk: 0, lvl: 1, fields: [], desc: '4 Tage: Aggression steigt, Polizei-Hitze sinkt langsamer.' },
  { id: 'droge', cat: 'Events', name: 'Neue Droge', icon: 'pill', cost: 80, cd: 9, risk: 0, lvl: 2, fields: ['district'], desc: 'Ein Block bringt 8 Tage dreifaches Einkommen – alle wollen ihn.' },
  { id: 'kopfgeld', cat: 'Gewalt', name: 'Kopfgeld aussetzen', icon: 'target', cost: 55, cd: 6, risk: 1, lvl: 2, fields: ['gang'], desc: 'Kopfgeld auf den berühmtesten Kopf der Gang (oder auf einen Charakter aus der Rangliste). Rivalen machen Jagd auf ihn.' },
  { id: 'abfackeln', cat: 'Gewalt', name: 'Geschäft abfackeln', icon: 'flame', cost: 65, cd: 6, risk: 2, lvl: 2, fields: ['gang'], desc: 'Das wertvollste Geschäft der Gang brennt nieder. Sie verdächtigen ihren ärgsten Feind.' },
  { id: 'kronzeuge', cat: 'Polizei', name: 'Kronzeuge', icon: 'gavel', cost: 60, cd: 7, risk: 1, lvl: 2, fields: ['gang'], desc: 'Ein inhaftiertes Mitglied packt gegen den eigenen Anführer aus: Ermittlung gegen den Anführer mit vielen Beweisen. Braucht jemanden im Knast.' },
  { id: 'steuer', cat: 'Geld', name: 'Steuerfahndung', icon: 'badge-dollar-sign', cost: 50, cd: 6, risk: 0, lvl: 1, fields: ['gang'], desc: 'Fahnder frieren fast ein Drittel der Gangkasse ein und pfänden Luxus des Anführers.' },
  { id: 'wahl', cat: 'Events', name: 'Bürgermeisterwahl', icon: 'landmark', cost: 60, cd: 14, risk: 0, lvl: 1, fields: ['mode2'], desc: 'Law-and-Order oder Laissez-faire: Polizeibudget für 10 Tage.' },
  { id: 'raubgeruecht', cat: 'Intrige', name: 'Raub-Gerücht streuen', icon: 'venetian-mask', cost: 45, cd: 4, risk: 1, lvl: 1, fields: ['victim', 'framed'], desc: 'Die Opfer-Gang erfährt „aus sicherer Quelle“, wer sie ausgeraubt hat. Groll wegen Raub, Spannung +14 – ein möglicher Kriegsgrund.' },
  { id: 'auktion', cat: 'Geld', name: 'Nachtauktion ansetzen', icon: 'hammer', cost: 60, cd: 10, risk: 0, lvl: 1, fields: [], desc: 'Das Pfandhaus versteigert heute Nacht ein einmaliges Stück. Die reichsten Gangs bieten – wer knapp verliert, trägt Groll.' },
  { id: 'hehler', cat: 'Geld', name: 'Hehlerring auffliegen lassen', icon: 'package', cost: 60, cd: 6, risk: 1, lvl: 2, fields: ['gang'], desc: 'Die Beute der Gang wird beschlagnahmt und an die Bestohlenen zurückgegeben. Hitze +15, die Opfer wissen jetzt, wer es war.' },
  { id: 'schatzraub', cat: 'Gewalt', name: 'Schatz-Coup anstiften', icon: 'gem', cost: 110, cd: 12, risk: 2, lvl: 2, fields: ['gang', 'gang2'], desc: 'Du steckst einer Crew den Grundriss eines fremden HQ zu. Gelingt der Coup, wechselt ein Gang-Schatz den Besitzer – Krieg nicht ausgeschlossen.' },
  { id: 'ausbruch', cat: 'Polizei', name: 'Knast-Ausbruch', icon: 'lock-open', cost: 90, cd: 10, risk: 2, lvl: 2, fields: ['gang'], desc: 'Ein bestochener Wärter öffnet die Zellen: Bis zu drei Inhaftierte der Gang kommen frei. Hitze +20, die Polizei fahndet.' },
  { id: 'polizeichef', cat: 'Polizei', name: 'Polizeipräsident austauschen', icon: 'shield-alert', cost: 120, cd: 15, risk: 1, lvl: 3, fields: ['mode2'], desc: 'Der Präsident muss gehen – samt seinen Verbindungen zu den Gangs. Du bestimmst, ob ein harter oder ein bequemer Nachfolger kommt.' },
  { id: 'rennen', cat: 'Events', name: 'Pink-Slip-Rennen ansetzen', icon: 'car', cost: 50, cd: 6, risk: 0, lvl: 1, fields: ['gang', 'gang2'], desc: 'Zwei Fahrer, zwei Autos, ein Sieger. Wer verliert, gibt seinen Wagen ab. Hat eine Gang kein schnelles Auto, stellst du einen Leihwagen – dann setzt sie Bargeld ein.' },
  { id: 'gala', cat: 'Events', name: 'Gala der Unterwelt ausrufen', icon: 'crown', cost: 80, cd: 12, risk: 0, lvl: 2, fields: [], desc: 'Heute Abend zeigt die Unterwelt, was sie hat. Der größte Luxus bringt Respekt, die ärmste Gang wird ausgelacht.' },
  { id: 'wanze', cat: 'Beobachten', name: 'Wanze im Hauptquartier', icon: 'radio', cost: 60, cd: 5, risk: 1, lvl: 2, fields: ['gang'], desc: 'Eine Wanze im HQ: Du erfährst alle Verratspläne, Geheimpakte und Spitzel der Gang – und hörst einen Tag lang ihre Gedanken.' },
  { id: 'pater', cat: 'Frieden', name: 'Pater Benedikt schicken', icon: 'church', cost: 40, cd: 6, risk: 0, lvl: 1, fields: ['gang', 'gang2'], desc: 'Der alte Gefängnispfarrer redet beiden Anführern ins Gewissen: Spannung −30, Meinung +12, alter Groll verblasst.' },
  { id: 'feind', cat: 'Frieden', name: 'Gemeinsamer Feind', icon: 'shield-half', cost: 55, cd: 8, risk: 1, lvl: 1, fields: ['gang', 'gang2'], desc: 'Du lenkst die Polizei auf beide Gangs (Hitze +12). Unter Druck rücken sie zusammen: Meinung +20, Spannung −25.' },
  { id: 'schulden', cat: 'Frieden', name: 'Schulden erlassen', icon: 'hand-coins', cost: 50, cd: 7, risk: 0, lvl: 1, fields: ['gang'], desc: 'Ein anonymer Gönner begleicht alle offenen Schulden und Tributzahlungen der Gang. Der Groll der Gläubiger verschwindet.' },
  { id: 'geiseln', cat: 'Frieden', name: 'Geiselaustausch', icon: 'heart-handshake', cost: 60, cd: 9, risk: 1, lvl: 2, fields: ['gang', 'gang2'], desc: 'Beide Gangs geben ein Familienmitglied als Pfand: 12 Tage Abkommen, kein Krieg. Im Krieg wächst die Kriegsmüdigkeit stark.' },
  { id: 'waffenstillstand', cat: 'Frieden', name: 'Waffenstillstand erzwingen', icon: 'flag', cost: 100, cd: 12, risk: 1, lvl: 2, fields: ['gang', 'gang2'], desc: 'Du drohst beiden Seiten mit allem, was du über sie weißt. Der Krieg zwischen ihnen endet sofort mit einem Waffenstillstand.' },
  { id: 'hochzeit', cat: 'Frieden', name: 'Hochzeit stiften', icon: 'heart', cost: 90, cd: 18, risk: 1, lvl: 2, fields: ['gang', 'gang2'], desc: 'Zwei Familien, ein Fest: 60 Tage Familienbande (Spannung wächst nur halb so schnell), Meinung +25. Selten wird daraus eine rote Hochzeit …' },
  { id: 'gipfel', cat: 'Frieden', name: 'Friedensgipfel einberufen', icon: 'landmark', cost: 120, cd: 16, risk: 0, lvl: 3, fields: [], desc: 'Alle Anführer an einem Tisch: 1 Tag Waffenruhe, jeder Krieg wird deutlich müder, alle Spannungen −12.' },
  /* v1.0.1 (t80u): neue Gott-Werkzeuge – je Kategorie genau 10 */
  { id: 'maulwurfjagd', cat: 'Beobachten', name: 'Maulwürfe enttarnen', icon: 'scan-eye', cost: 50, cd: 6, risk: 1, lvl: 1, fields: ['gang'], desc: 'Du steckst der Gang, wer bei ihr spitzelt: Alle fremden Spitzel fliegen auf, die Auftraggeber verlieren Ansehen und ernten Groll.' },
  { id: 'beschatten', cat: 'Beobachten', name: 'Figur beschatten', icon: 'footprints', cost: 40, cd: 4, risk: 1, lvl: 1, fields: ['gang', 'char'], desc: 'Ein Privatdetektiv folgt einer Figur eine Woche lang. Die Fotos landen bei der Polizei: Ermittlung mit vielen Beweisen.' },
  { id: 'schwarzbuch', cat: 'Beobachten', name: 'Schwarzbuch kopieren', icon: 'book-lock', cost: 70, cd: 9, risk: 2, lvl: 2, fields: ['gang'], desc: 'Die Schmiergeldliste der Gang wird öffentlich: Alle gekauften Beamten lassen sie fallen, Hitze +12.' },
  { id: 'hack', cat: 'Beobachten', name: 'Handynetz hacken', icon: 'smartphone', cost: 80, cd: 10, risk: 1, lvl: 2, fields: [], desc: 'Zwei Tage lang hörst du ALLE Anführer ab: geheime Meldungen, Verratspläne, Pakte und laufende Intrigen werden sichtbar.' },
  { id: 'paparazzi', cat: 'Beobachten', name: 'Paparazzi-Fotos', icon: 'camera', cost: 45, cd: 5, risk: 0, lvl: 1, fields: ['gang'], desc: 'Peinliche Fotos des Anführers gehen durch die Stadt: Ansehen −12, Ehre −10 – und der ehrgeizigste Bezirkschef wittert seine Chance.' },
  { id: 'vorwarnung', cat: 'Beobachten', name: 'Vorwarnung stecken', icon: 'bell-ring', cost: 35, cd: 4, risk: 0, lvl: 1, fields: ['gang'], desc: 'Du warnst die Gang vor geplantem Verrat und vor ihrem ärgsten Feind: Verräter werden entlarvt, die Gang ist 5 Tage in Alarmbereitschaft.' },
  { id: 'putsch', cat: 'Intrige', name: 'Putsch anstiften', icon: 'crown', cost: 95, cd: 14, risk: 2, lvl: 2, fields: ['gang'], desc: 'Du flüsterst dem ehrgeizigsten Bezirkschef ein, dass seine Zeit gekommen ist. Er greift sofort nach der Macht – mit offenem Ausgang.' },
  { id: 'grenzvertrag', cat: 'Frieden', name: 'Grenzvertrag aushandeln', icon: 'map', cost: 60, cd: 9, risk: 0, lvl: 1, fields: ['gang', 'gang2'], desc: 'Klare Reviergrenzen: 10 Tage greifen sich beide Gangs nicht an, Spannung −20, Meinung +10.' },
  { id: 'blutgeld', cat: 'Frieden', name: 'Blutgeld zahlen', icon: 'droplets', cost: 70, cd: 10, risk: 0, lvl: 2, fields: ['gang', 'gang2'], desc: 'Du entschädigst die Familien der Toten: Mord- und Anschlags-Groll zwischen beiden Gangs verschwindet, Meinung +15, im Krieg wächst die Kriegsmüdigkeit.' },
  { id: 'boerse', cat: 'Geld', name: 'Börsen-Tipp', icon: 'trending-up', cost: 40, cd: 5, risk: 0, lvl: 1, fields: ['gang'], desc: 'Ein Insider-Tipp für die Gangkasse: meist ein ordentliches Plus (mindestens 8.000 $) – in einem von vier Fällen platzt die Blase und kostet Geld.' },
  { id: 'falschgeld', cat: 'Geld', name: 'Falschgeld unterjubeln', icon: 'receipt', cost: 55, cd: 7, risk: 1, lvl: 2, fields: ['gang'], desc: 'Ein Fünftel der Gangkasse entpuppt sich als Blüten: Geld spürbar niedriger, Hitze +15, die Polizei ermittelt gegen den Kassenwart.' },
  { id: 'kredithai', cat: 'Geld', name: 'Kredithai schicken', icon: 'fish', cost: 45, cd: 8, risk: 0, lvl: 1, fields: ['gang'], desc: 'Sofort 30.000 $ für die Gang – in 10 Tagen will der Hai 42.000 $ zurück. Kann sie nicht zahlen, kommt das Inkasso.' },
  { id: 'geldwaesche', cat: 'Geld', name: 'Geldwäsche-Ring', icon: 'washing-machine', cost: 50, cd: 6, risk: 1, lvl: 1, fields: ['gang'], desc: 'Ein Waschsalon-Netz wäscht schmutzige Beute sofort sauber und verwischt Spuren: Hitze −15.' },
  { id: 'angriff', cat: 'Gewalt', name: 'Gang A greift Gang B an', icon: 'swords', cost: 80, cd: 6, risk: 2, lvl: 1, fields: ['gang', 'gang2'], desc: 'Du hetzt Gang A auf ein Grenz-Revier von Gang B: echter Kampf mit Toten und Verletzten, Groll und Spannung – womöglich Krieg.' },
  { id: 'driveby', cat: 'Gewalt', name: 'Drive-by', icon: 'car-front', cost: 60, cd: 5, risk: 2, lvl: 1, fields: ['district'], desc: 'Ein Wagen, offene Fenster, Kugelhagel vor einem Block: Die Gang dort hat Tote und Verletzte und verdächtigt ihren ärgsten Feind.' },
  { id: 'attentat', cat: 'Gewalt', name: 'Anschlag auf eine Figur', icon: 'skull', cost: 90, cd: 8, risk: 2, lvl: 2, fields: ['gang', 'char'], desc: 'Ein Auftragskiller nimmt eine Figur ins Visier: meist tot, sonst schwer verletzt. Die Gang schwört Rache am Verdächtigen.' },
  { id: 'bandenkrieg', cat: 'Gewalt', name: 'Alle gegen einen', icon: 'users-round', cost: 130, cd: 16, risk: 2, lvl: 3, fields: ['gang'], desc: 'Du bringst die ganze Unterwelt gegen eine Gang auf: Meinung −25, Spannung +20 bei allen – und die zwei stärksten Nachbarn greifen sofort an.' },
  { id: 'bombe', cat: 'Gewalt', name: 'Bombe im Hauptquartier', icon: 'bomb', cost: 110, cd: 12, risk: 3, lvl: 2, fields: ['gang'], desc: 'Eine Bombe im HQ-Club: Tote und Verletzte, ein Drittel der Waffen zerstört, Ansehen −10, Hitze +20. Verdacht fällt auf den ärgsten Feind.' },
  { id: 'filmdreh', cat: 'Events', name: 'Filmdreh im Revier', icon: 'clapperboard', cost: 50, cd: 8, risk: 0, lvl: 1, fields: ['district'], desc: 'Ein Hollywood-Team dreht in einem Block: Die Gang dort kassiert 6.000 $ Drehgebühr, Ansehen +3 – und die Polizei ist mit Absperrungen beschäftigt (Hitze der Gang −12).' },
  { id: 'boxkampf', cat: 'Events', name: 'Boxkampf des Jahres', icon: 'trophy', cost: 50, cd: 7, risk: 0, lvl: 1, fields: ['gang', 'gang2'], desc: 'Die Champions zweier Gangs steigen in den Ring. Der Sieger kassiert Respekt und die Wetteinsätze (ein Zwanzigstel der Verlierer-Kasse), der Verlierer trägt Groll.' },
  { id: 'sturm', cat: 'Events', name: 'Jahrhundertsturm', icon: 'cloud-lightning', cost: 45, cd: 8, risk: 0, lvl: 1, fields: [], desc: '3 Tage Gewitter über der Stadt; ein Blitz trifft das Waffenlager der größten Gang (Waffen spürbar niedriger).' },
  { id: 'konzert', cat: 'Events', name: 'Open-Air-Konzert', icon: 'music', cost: 55, cd: 8, risk: 0, lvl: 1, fields: ['district'], desc: 'Ein Superstar spielt in einem Block: Die Gang dort verdient 8.000 $ an Tickets und Getränken, Ansehen +6 – die Nachbarn werden neidisch.' },
];
const TOOLS_GONE = ['untertauchen']; /* v1.0.1: entfernt (zu schwach) */
function level(S) { const p = S.player; return 1 + ((S.day >= 8 || p.chaos >= 60) ? 1 : 0) + ((S.day >= 20 || p.chaos >= 180) ? 1 : 0); }
function toolCost(S, id, a) { if (PX) { const t = TOOLS.find(x => x.id === (id && id.id ? id.id : id)); return t ? PX.toolPrice(S, t, a) : 0; } return 0; }
function toolCd(S, t) { if (t.id === 'netz' || S.player.sandbox) return 0; return Math.round(Math.max(t.cd, Math.round(t.cost / 20)) * (1 + 0.25 * S.player.exposure)); }
function toolState(S, id, a) { if (PX) return PX.toolState(S, id, a);
  const t = TOOLS.find(x => x.id === id); const p = S.player; if (!t) return { tool: null, cost: 0, cd: 0, cdLeft: 0, reason: 'Dieses Werkzeug gibt es nicht mehr.' };
  const cdLeft = Math.max(0, (p.cd[id] || 0) - S.day);
  const cost = 0; const cd = toolCd(S, t);
  let reason = null;
  if (level(S) < t.lvl) reason = 'Ab Einfluss-Stufe ' + t.lvl;
  else if (cdLeft > 0) reason = 'Abklingzeit: noch ' + cdLeft + (cdLeft === 1 ? ' Tag' : ' Tage');
  return { tool: t, cost, cd, cdLeft, reason };
}
function loanDue(S, g) { const L = g.loan; g.loan = null;
  if (g.money >= L.amt) { g.money -= L.amt; led(S, g, 'Kredithai zurückgezahlt', -L.amt); log(S, { text: 'Die ' + gname(g.id) + ' zahlen dem Paten ' + money$(L.amt) + ' Kredit zurück.', type: 'geld', color: g.color, gangs: [g.id] }); return; }
  const pay = Math.max(0, Math.round(g.money)); g.money -= pay; led(S, g, 'Kredithai (Teilzahlung)', -pay); g.respect = clamp(g.respect - 15, 0, 100);
  const v = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.id !== g.leader.cid).sort((x, y) => y.rep - x.rep)[0]; if (v) injure(S, v, ri(S, 8, 16), 'Inkasso des Paten');
  if (PX) PX.loyAdd(S, g, -6); log(S, { text: 'Inkasso des Paten: Die ' + gname(g.id) + ' können nur ' + money$(pay) + ' von ' + money$(L.amt) + ' zahlen.' + (v ? ' „' + v.nick + '“ landet mit gebrochenen Knochen im Krankenhaus.' : ''), type: 'geld', color: '#ff2e55', gangs: [g.id], cid: v ? v.id : undefined }); }
function useTool(S, id, a) { return trkRun(S, 'Deine Eingriffe (Werkzeuge)', () => useTool0(S, id, a)); }
function useTool0(S, id, a) { if (PX) return PX.useTool(S, id, a); return useToolOld(S, id, a, true); }
/* Mega 2.6: die bewährten Einzel-Umsetzungen; die 30 Paten-Werkzeuge (pate.js) rufen sie über ihre Optionen auf (Preis, Abklingzeit und Entdeckung regelt pate.js) */
function useToolOld(S, id, a, legacy) {
  a = a || {};
  if (legacy) { const st = toolState(S, id); if (st.reason) return { ok: false, msg: st.reason }; }
  const t = TOOLS_OLD.find(x => x.id === id); if (!t) return { ok: false, msg: 'Unbekanntes Werkzeug.' }; const p = S.player; const G = (i) => S.gangs[i];
  const valid = (i) => i != null && G(i) && G(i).alive;
  const res = { ok: true, msg: '' };
  const pe = (text, gangs, extra) => log(S, Object.assign({ text, type: 'spieler', color: '#ff3ea5', gangs: gangs || [] }, extra || {}));
  switch (id) {
    case 'treue': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); /* v1.6: ersetzt „Gedanken lesen“ */
      const L = g.lts.map(l => ({ l, c: S.ch[l.cid] })).filter(x => x.c && x.c.st !== 'tot' && x.c.role !== 'boss'); if (!L.length) return { ok: false, msg: 'Die ' + g.name + ' haben keine Führungsriege, die man prüfen könnte.' };
      const sc = x => x.l.loyal - (x.l.pressure || 0) * 0.6 - (x.c.tr ? x.c.tr.ehrgeiz : 50) * 0.2; L.sort((x, y) => sc(x) - sc(y)); const w = L[0]; const out = [];
      if (w.l.loyal < 40 || (w.l.pressure || 0) > 35) { const i = g.lts.indexOf(w.l); if (i >= 0) g.lts.splice(i, 1); const c = w.c; c.post = null; c.bz = null; c.role = 'mitglied'; c.gang = -1; if (c.st === 'frei') g.members = Math.max(1, g.members - 1); bio(S, c, 'Fällt bei der Treueprobe der ' + g.name + ' durch und wird verstoßen.'); out.push(c); }
      g.lts.forEach(l => { l.sworn = S.day + 20; l.pressure = Math.round((l.pressure || 0) * (out.length ? 0.4 : 0.55)); l.loyal = clamp(l.loyal + (out.length ? 8 : 5), 0, 100); const c = S.ch[l.cid]; if (c && c.tr) c.tr.loyal = clamp(c.tr.loyal + 4, 0, 99); });
      const weak = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role === 'mitglied' && c.tr && c.tr.loyal < 22).sort((x, y) => x.tr.loyal - y.tr.loyal).slice(0, 2);
      weak.forEach(c => { c.gang = -1; c.post = null; c.bz = null; g.members = Math.max(1, g.members - 1); bio(S, c, 'Verweigert bei der Treueprobe der ' + g.name + ' den Schwur und geht.'); });
      T(g).paranoia = clamp(T(g).paranoia + 6, 0, 99); if (g.coh != null) g.coh = clamp(g.coh + (out.length ? 6 : 3), 0, 100); if (g.mor != null) g.mor = clamp(g.mor - (out.length + weak.length) * 2, 0, 100);
      pe('Treueprobe bei den ' + gname(g.id) + ': ' + (out.length ? '„' + out[0].nick + '“ fällt durch und wird verstoßen' : 'die ganze Führungsriege schwört neu') + (weak.length ? ', ' + weak.length + (weak.length === 1 ? ' Mitglied verweigert' : ' Mitglieder verweigern') + ' den Schwur' : '') + '. Der Putschdruck sinkt.', [g.id]);
      res.msg = out.length ? '„' + out[0].nick + '“ fliegt raus, die anderen schwören neu.' : 'Alle schwören neu – der Putschdruck sinkt.'; S.stats.treue = (S.stats.treue || 0) + 1; break; }
    case 'netz': break;
    case 'spitzel': if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; if (S.spies.some(s => s.owner === 'P' && s.host === a.gang)) return { ok: false, msg: 'Dort sitzt schon dein Spitzel.' };
      S.spies.push({ id: S.evId, owner: 'P', host: a.gang, name: newName(S), loyal: 90, uses: 0, since: S.day }); p.spyCount++; pe('Du schleust einen Spitzel bei den ' + gname(a.gang) + ' ein.', [a.gang]); res.msg = 'Spitzel platziert. Er meldet sich jede Nacht.'; break;
    case 'geruecht': {
      if (!valid(a.hearer) || !valid(a.subj) || !CLAIMS[a.claim]) return { ok: false, msg: 'Wähle Hörer, Botschaft und betroffene Gang.' };
      if (CLAIMS[a.claim].needOther && (!valid(a.other) || a.other === a.subj)) return { ok: false, msg: 'Wähle eine zweite, andere Gang.' };
      const e = pe('Du streust bei den ' + gname(a.hearer) + ': „' + CLAIMS[a.claim].label.replace('{s}', gname(a.subj)).replace('{o}', a.other != null ? gname(a.other) : '').replace('euch', 'sie') + '“', [a.hearer, a.subj]);
      const r = spreadRumor(S, a.claim, a.subj, CLAIMS[a.claim].needOther ? a.other : null, a.hearer, -1, [e.id]);
      const cred = r.heard[a.hearer]; res.msg = cred > 0.5 ? 'Sie glauben es (' + chW(cred) + ').' : 'Sie sind skeptisch (' + chW(cred) + ') – vielleicht glauben es andere.';
      fx(S, 'geruecht', G(a.hearer).hq[0], G(a.hearer).hq[1], '#a855f7');
      if (rnd(S) < 0.08) { expose(S); res.msg += ' Jemand fragt nach, woher das Gerücht stammt …'; }
      break; }
    case 'leak': {
      if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const found = [];
      alive(S).forEach(o => { if (o.id === g.id) return; const R = S.rel[g.id][o.id];
        if (R.intent === 'betray') { S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 45, -100, 100); S.rel[o.id][g.id].trust = 0; o.alert = { from: g.id, until: S.day + 4 }; learn(S, 'intent:' + g.id + '-' + o.id); breakPact(S, g.id, o.id, 'misstrauen'); found.push('Verratspläne gegen die ' + gname(o.id)); }
        else if (R.pact === 'secret') { leakPact(S, g.id, o.id); found.push('Geheimpakt mit den ' + gname(o.id)); }
      });
      S.spies.filter(s => s.owner === g.id).forEach(s => { S.rel[s.host][g.id].op = clamp(S.rel[s.host][g.id].op - 30, -100, 100); removeSpy(S, s); found.push('Spitzel bei den ' + gname(s.host)); });
      if (!found.length) { p.cd[id] = S.day + 1; return { ok: true, msg: 'Die ' + g.name + ' haben gerade keine Geheimnisse. Kurze Abklingzeit.' }; }
      const e = pe('Du leakst Geheimnisse der ' + gname(g.id) + ': ' + found.join(', ') + '.', [g.id], { chaos: 5 });
      if (found.some(f => f.startsWith('Verrat'))) log(S, { text: 'Die Pläne der ' + gname(g.id) + ' sind aufgeflogen. Wer ihnen jetzt noch vertraut, ist selbst schuld.', story: 'Ein anonymer Umschlag, eine Kopie für jede Gang. Plötzlich weiß die ganze Stadt, was ' + g.leader.name + ' vorhatte.', type: 'intrige', color: '#ff3ea5', gangs: [g.id], big: true, title: 'Enthüllt!', causes: [e.id], cid: g.leader.cid });
      res.msg = found.length + ' Geheimnis(se) enthüllt.'; break; }
    case 'flagge': {
      if (!valid(a.victim) || !valid(a.framed) || a.victim === a.framed) return { ok: false, msg: 'Wähle Opfer und Sündenbock.' };
      const e0 = pe('Du inszenierst einen Überfall auf die ' + gname(a.victim) + ' – im Namen der ' + gname(a.framed) + '.', [a.victim, a.framed]);
      falseFlag(S, -1, a.victim, a.framed, [e0.id], true); res.msg = 'Die falsche Flagge weht.'; break; }
    case 'treffen': {
      if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' };
      const e = pe('Du arrangierst ein Treffen zwischen den ' + gname(a.gang) + ' und den ' + gname(a.gang2) + ' – morgen Nacht.', [a.gang, a.gang2]);
      S.meetings.push({ a: a.gang, b: a.gang2, day: S.day + 1, reason: 'spieler', causes: [e.id] }); res.msg = 'Das Treffen findet morgen statt.'; break; }
    case 'vermitteln': {
      if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' };
      const w = warBetween(S, a.gang, a.gang2);
      if (w) { w.med = S.day + 4; w.pmed = 1; [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 15); w.hist.push({ d: S.day, lvl: w.lvl, t: 'Ein unbekannter Vermittler bringt beide Seiten ins Gespräch' });
        pe('Du vermittelst im ' + w.name + ' zwischen den ' + gname(w.a) + ' und den ' + gname(w.b) + '.', [w.a, w.b], { war: w.id }); res.msg = 'Die Friedenschance im ' + w.name + ' steigt deutlich (4 Tage).'; break; }
      if (talkOf(S, a.gang, a.gang2)) { const t = talkOf(S, a.gang, a.gang2); t.med = { k: 'P', n: 'Der Pate' }; pe('Du schaltest dich als Vermittler in die Verhandlung ' + t.place + ' ein.', [a.gang, a.gang2]); res.msg = 'Du vermittelst jetzt in der laufenden Verhandlung.'; break; }
      if (tenOf(S, a.gang, a.gang2) < 15 && S.rel[a.gang][a.gang2].op > -15) return { ok: false, msg: 'Zwischen den beiden gibt es nichts zu verhandeln.' };
      addTen(S, a.gang, a.gang2, -10); const t = startTalk(S, a.gang, a.gang2, { k: 'P', n: 'Der Pate' }); t.due = S.day + 1; pe('Du bringst die ' + gname(a.gang) + ' und die ' + gname(a.gang2) + ' an einen Tisch – ' + t.place + '.', [a.gang, a.gang2]); res.msg = 'Verhandlung morgen ' + t.place + '.'; break; }
    case 'oel': {
      if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' };
      addTen(S, a.gang, a.gang2, 35); [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([x, y]) => S.rel[x][y].op = clamp(S.rel[x][y].op - 10, -100, 100));
      const w = warBetween(S, a.gang, a.gang2); let extra = '';
      if (w && w.lvl < 4 && rnd(S) < 0.55) { escalate(S, w, w.lvl + 1, 'Jemand gießt Öl ins Feuer'); extra = ' Der ' + w.name + ' eskaliert.'; }
      pe('Du gießt Öl ins Feuer zwischen den ' + gname(a.gang) + ' und den ' + gname(a.gang2) + '.' + extra, [a.gang, a.gang2], { chaos: 3 }); res.msg = 'Spannung jetzt ' + Math.round(tenOf(S, a.gang, a.gang2)) + ' von 100.' + extra; break; }
    case 'skandal': {
      const o = (S.officials || []).find(x => x.k === a.official); if (!o) return { ok: false, msg: 'Wähle einen Beamten.' };
      if (o.owner < 0 || !S.gangs[o.owner] || !S.gangs[o.owner].alive) return { ok: false, msg: o.role + ' ' + o.name + ' ist (noch) sauber.' };
      const og = S.gangs[o.owner]; const old = o.name;
      const e = pe('Du spielst der Presse Beweise zu: ' + o.role + ' ' + old + ' steht auf der Gehaltsliste der ' + gname(og.id) + '.', [og.id], { chaos: 5 });
      offScandal(S, o, og, 'Ein anonymer USB-Stick landet in der Redaktion.', [e.id]); raid(S, og, 'Skandal-Razzia', [e.id]); res.msg = old + ' ist erledigt.'; break; }
    case 'tipp': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); g.heat = clamp(g.heat + 15, 0, 100);
      const v = a.cid != null && S.ch[a.cid] && S.ch[a.cid].gang === g.id && S.ch[a.cid].st === 'frei' ? S.ch[a.cid] : chars(S).filter(c => c.gang === g.id && c.st === 'frei').sort((x, y) => (y.wanted || 0) * 60 + y.rep - (x.wanted || 0) * 60 - x.rep)[0];
      if (!v) return { ok: false, msg: 'Niemand aus der Gang ist gerade greifbar.' };
      const k0 = (S.cases || []).find(k => k.cid === v.id && k.st === 'ermittlung'); if (k0) { k0.ev += 30; caseLog(S, k0, 'Anonymer Hinweis.'); } else openCase(S, v, crimeFor(S, v), null, { ev: 42, why: 'Anonymer Hinweis' });
      pe('Anonymer Tipp an die Polizei: „' + v.nick + '“ (' + gname(g.id) + ').', [g.id], { cid: v.id }); res.msg = 'Die Polizei ermittelt jetzt gegen „' + v.nick + '“.'; break; }
    case 'geld': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); g.money += 10000; led(S, g, 'Zuschuss des Paten', 10000); T(g).ehrgeiz = clamp(T(g).ehrgeiz + 6, 0, 99); g.bribe = Math.min(30, g.bribe + 8);
      pe('Der Pate steckt ' + g.leader.name + ' (' + gname(g.id) + ') Geld zu. Ehrgeiz +6.', [g.id]); break; }
    case 'bestechen': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle bestochene Gang und Ziel.' };
      const g = G(a.gang); g.forced = { mode: a.mode === 'angriff' ? 'angriff' : 'frieden', target: a.gang2, until: S.day + 3 };
      if (g.forced.mode === 'angriff') { g.bribe = Math.min(40, g.bribe + 20); if (!warBetween(S, a.gang, a.gang2)) addTen(S, a.gang, a.gang2, 30); }
      pe('Du bestichst ' + g.leader.name + ': ' + (g.forced.mode === 'angriff' ? 'Angriff auf die ' : '3 Tage Frieden mit den ') + gname(a.gang2) + '.', [a.gang, a.gang2]); break; }
    case 'waffen': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const k = ARM[a.wtyp] ? a.wtyp : 'pistole'; const n = ARM_GIFT[k]; armAdd(g, k, n); g.heat = clamp(g.heat + 8 + ARM[k].r * 4, 0, 100); (g.armLog = g.armLog || []).push({ d: S.day, t: 'Anonyme Lieferung: ' + n + ' ' + ARM[k].s }); if (g.armLog.length > 12) g.armLog.shift();
      pe('Eine anonyme Lieferung landet bei den ' + gname(g.id) + ': ' + n + ' ' + (n === 1 ? armSing(k) : ARM[k].s) + '.', [g.id]); res.msg = n + ' ' + ARM[k].s + ' geliefert · Hitze +' + (8 + ARM[k].r * 4) + '.'; break; }
    case 'cops': { const c = a.district && cell(S, a.district[0], a.district[1]); if (!c) return { ok: false, msg: 'Tippe auf einen Block.' };
      const q = quarterOf(c.x, c.y); const inQ = new Set(); S.cells.forEach(x => { if (quarterOf(x.x, x.y) === q && x.owner >= 0) inQ.add(x.owner); });
      const gs = [...inQ].map(G).filter(g => g.alive); gs.forEach(g => g.heat = clamp(g.heat + 25, 0, 100));
      const e = pe('Du hetzt die Cops ins Viertel ' + q + '.', gs.map(g => g.id));
      let nCase = 0; shuffle(S, chars(S).filter(x => x.st === 'frei' && gs.some(g => g.id === x.gang))).sort((x, y) => (y.wanted || 0) - (x.wanted || 0)).slice(0, 2).forEach(x => { if (openCase(S, x, crimeFor(S, x), null, { ev: 35, why: 'Polizeistreifen im Viertel ' + q })) nCase++; }); void e; res.ncase = nCase;
      S.cells.forEach(x => { if (quarterOf(x.x, x.y) === q && rnd(S) < 0.25) fx(S, 'polizei', x.x, x.y, '#3b82f6'); });
      res.msg = 'Streifenwagen rollen durchs Viertel ' + q + '. ' + nCase + ' neue Ermittlung(en).'; break; }
    case 'ausschalten': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang);
      const e = pe('Du lässt ' + g.leader.name + ' ausschalten.', [g.id]);
      const suspect = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0];
      leaderDies(S, g, 'wird vor dem eigenen Club erschossen', [e.id]);
      if (suspect && g.alive) { S.rel[g.id][suspect.id].op = clamp(S.rel[g.id][suspect.id].op - 40, -100, 100); g.alert = { from: suspect.id, until: S.day + 5 }; }
      if (rnd(S) < 0.3) { expose(S); pe('Ein Zeuge hat den Schützen gesehen. Die Gangs ahnen, dass jemand im Schatten zieht.'); }
      break; }
    case 'razzia': { const e = pe('Großrazzia: Die Polizei durchkämmt die ganze Stadt.'); let hit = alive(S).filter(g => g.heat > 45); if (hit.length < 2) hit = alive(S).slice().sort((x, y) => y.heat - x.heat).slice(0, 2); /* v1.0.1: nie mehr wirkungslos – mindestens die zwei heißesten Gangs */ hit.forEach(g => raid(S, g, 'Großrazzia', [e.id])); res.msg = hit.length + ' Gang(s) getroffen: ' + hit.map(g => g.name).join(', ') + '.'; break; }
    case 'schwarzauktion': { const r = MK ? MK.manip(S, a.gang) : { ok: false, msg: 'Unbekanntes Werkzeug.' }; if (!r.ok) return r; res.msg = r.msg; break; }
    case 'clubhaus': case 'kompromat': case 'projsab': case 'aera': { const pr = PAT ? PAT.useTool(S, id, a, pe, valid) : null; if (!pr) return { ok: false, msg: 'Unbekanntes Werkzeug.' }; if (!pr.ok) return pr; res.msg = pr.msg; break; }
    case 'stadtfest': if ((S.city.festival || 0) > S.day) { S.city.festival += 2; pe('Das Stadtfest wird um zwei Tage verlängert – Waffenruhe bis Tag ' + S.city.festival + '.'); break; } S.city.festival = S.day + 2; pe('Stadtfest! Zwei Tage Waffenruhe – und Gelegenheit zum Reden.'); break;
    case 'funke': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); if (!g.lts.length) return { ok: false, msg: 'Die Gang hat keine Bezirkschefs mehr.' };
      const lt = g.lts.splice(ri(S, 0, g.lts.length - 1), 1)[0]; g.members = Math.max(1, g.members - 1); fate(S, lt.cid, 'tot', { how: 'von Unbekannten erschossen' });
      const suspect = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0];
      const e = pe(ltT(S, lt) + ' „' + lt.name + '“ der ' + gname(g.id) + ' wird von Unbekannten erschossen.', [g.id], { chaos: 5 });
      if (suspect) { S.rel[g.id][suspect.id].op = clamp(S.rel[g.id][suspect.id].op - 45, -100, 100); S.rel[g.id][suspect.id].trust = 0; S.rel[g.id][suspect.id].lastAtk = S.day; g.alert = { from: suspect.id, until: S.day + 5 };
        if (S.rel[g.id][suspect.id].pact !== 'none') breakPact(S, g.id, suspect.id, 'misstrauen', e.id);
        log(S, { text: 'Die ' + gname(g.id) + ' schwören Rache – sie verdächtigen die ' + gname(suspect.id) + '.', type: 'intrige', color: g.color, gangs: [g.id, suspect.id], causes: [e.id] }); }
      break; }
    case 'kopfgeld': { let tgt = a.cid != null ? S.ch[a.cid] : null; if (!tgt && valid(a.gang)) tgt = chars(S).filter(c => c.gang === a.gang && c.st !== 'tot').sort((x, y) => y.rep - x.rep)[0];
      if (!tgt || tgt.st === 'tot' || tgt.gang < 0) return { ok: false, msg: 'Kein gültiges Ziel.' };
      const hunters = chars(S).filter(c => c.st === 'frei' && c.gang >= 0 && c.gang !== tgt.gang && !c.rev && S.gangs[c.gang].alive && c.tr.gier > 40).sort((x, y) => y.tr.gier + y.tr.grausam - x.tr.gier - x.tr.grausam).slice(0, 3);
      if (!hunters.length) return { ok: false, msg: 'Niemand will den Auftrag.' };
      hunters.forEach(h => { h.rev = { t: tgt.id, why: null, since: S.day, bounty: 1 }; bio(S, h, 'Nimmt ein anonymes Kopfgeld auf „' + tgt.nick + '“ an.'); }); bio(S, tgt, 'Auf den Kopf ist ein Preis ausgesetzt.');
      pe('Du setzt ein Kopfgeld auf ' + fullName(tgt) + ' (' + gname(tgt.gang) + ') aus. ' + hunters.length + ' Jäger nehmen an.', [tgt.gang], { cid: tgt.id }); res.msg = hunters.length + ' Jäger sind auf „' + tgt.nick + '“ angesetzt.'; res.tgt = tgt.id; break; }
    case 'abfackeln': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); if (!(g.biz || []).length) return { ok: false, msg: 'Die Gang besitzt keine Geschäfte.' };
      const b = g.biz.reduce((x, y) => BIZ[y.k].price > BIZ[x.k].price ? y : x); g.biz.splice(g.biz.indexOf(b), 1); fx(S, 'kampf', b.x, b.y, '#ff8a3d');
      const suspect = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0];
      const e = pe(BIZ[b.k].name + ' der ' + gname(g.id) + ' in ' + cellName(cell(S, b.x, b.y)) + ' geht in Flammen auf.', [g.id], { cell: [b.x, b.y], chaos: 6 });
      if (suspect) { S.rel[g.id][suspect.id].op = clamp(S.rel[g.id][suspect.id].op - 30, -100, 100); g.alert = { from: suspect.id, until: S.day + 4 }; log(S, { text: 'Die ' + gname(g.id) + ' glauben, die ' + gname(suspect.id) + ' hätten Feuer gelegt.', type: 'intrige', color: g.color, gangs: [g.id, suspect.id], causes: [e.id] }); } break; }
    case 'kronzeuge': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const w = chars(S).filter(c => c.gang === g.id && c.st === 'knast').sort((x, y) => y.rep - x.rep)[0];
      if (!w) return { ok: false, msg: 'Niemand aus dieser Gang sitzt gerade.' };
      w.gang = -1; w.until = S.day + 2; bio(S, w, 'Wird Kronzeuge gegen die ' + gname(g.id) + ' – und bekommt eine neue Identität.'); w.rep = Math.max(0, w.rep - 60); S.stats.crown = (S.stats.crown || 0) + 1;
      const bs = CH(S, g.leader.cid); pe('„' + w.nick + '“ packt als Kronzeuge gegen die ' + gname(g.id) + ' aus.', [g.id], { chaos: 5, cid: w.id }); if (bs) { const nk = openCase(S, bs, 'steuer', null, { ev: 52, why: 'Kronzeuge „' + w.nick + '“' }); if (nk) nk.crown = 1; } g.heat = clamp(g.heat + 20, 0, 100);
      T(g).paranoia = clamp(T(g).paranoia + 10, 0, 99); g.beliefs.mole = Math.min(1, g.beliefs.mole + 0.4); break; }
    case 'steuer': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const m = Math.max(0, Math.round(g.money * 0.3)); g.money -= m;
      const boss = CH(S, g.leader.cid); let lost = ''; if (boss && boss.items.length) { const k = boss.items.reduce((x, y) => CATALOG[y].price > CATALOG[x].price ? y : x); boss.items.splice(boss.items.indexOf(k), 1); lost = ' Gepfändet: ' + CATALOG[k].name + ' von „' + boss.nick + '“.'; bio(S, boss, 'Steuerfahndung pfändet: ' + CATALOG[k].name + '.'); }
      pe('Steuerfahndung bei den ' + gname(g.id) + ': ' + m.toLocaleString('de-DE') + ' $ eingefroren.' + lost, [g.id]); break; }
    case 'hitzewelle': S.city.heatwave = S.day + 4; pe('Hitzewelle: 38 Grad im Schatten. Die Nerven liegen blank.'); break;
    case 'droge': { const c = a.district && cell(S, a.district[0], a.district[1]); if (!c || !capturable(c)) return { ok: false, msg: 'Tippe auf einen gültigen Block.' }; c.drug = S.day + 8;
      pe('Eine neue Droge taucht in ' + cellName(c) + ' (' + quarterOf(c.x, c.y) + ') auf – dreifaches Einkommen.', c.owner >= 0 ? [c.owner] : []); fx(S, 'geruecht', c.x, c.y, '#ffc23d'); break; }
    case 'wahl': S.city.budget = a.mode2 === 'lax' ? 0.4 : 1.8; S.city.budgetUntil = S.day + 10;
      pe(a.mode2 === 'lax' ? 'Die Wahl gewinnt eine Kandidatin, der die Gangs egal sind. Polizeibudget gekürzt.' : 'Ein Law-and-Order-Kandidat gewinnt die Wahl. Die Polizei rüstet auf.'); break;
    case 'raubgeruecht': { if (!valid(a.victim) || !valid(a.framed) || a.victim === a.framed) return { ok: false, msg: 'Wähle Opfer und Sündenbock (zwei verschiedene Gangs).' };
      const v = G(a.victim), f = G(a.framed); const it = pick(S, Object.keys(CATALOG).filter(k => CATALOG[k].cat !== 'haus' && CATALOG[k].price >= 15000)); const vic = pickActor(S, v.id, 'gier') || lead(S, v);
      grv(S, v.id, f.id, 'raub', 'Gerücht: Raub an „' + (vic ? vic.nick : '?') + '“ (' + CATALOG[it].name + ')', 20); addTen(S, v.id, f.id, 14); S.rel[v.id][f.id].op = clamp(S.rel[v.id][f.id].op - 15, -100, 100);
      pe('Du flüsterst den ' + gname(v.id) + ', die ' + gname(f.id) + ' hätten „' + (vic ? vic.nick : 'einen der ihren') + '“ ausgeraubt – ' + CATALOG[it].name + ' inklusive.', [v.id, f.id], { chaos: 4 }); res.msg = 'Die ' + gname(v.id) + ' glauben, die ' + gname(f.id) + ' hätten sie ausgeraubt.'; break; }
    case 'auktion': { const ef = evForce(S, 'auktion'); if (!ef.ok) return ef; const r = auctionRun(S, 1); res.msg = r || 'Die Nachtauktion ist gelaufen.'; break; }
    case 'hehler': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); let n = 0; const vic = {};
      chars(S).forEach(c => { if (c.gang !== g.id || !c.hot || !c.hot.length) return; c.hot.forEach(h => { const ow = S.ch[h.from]; if (ow && ow.st !== 'tot') { ow.items.push(h.k); iget(S, ow, h.k, 'Von der Polizei zurückgegeben'); bio(S, ow, 'Bekommt von der Polizei zurück: ' + CATALOG[h.k].name + '.'); } if (S.gangs[h.fg]) vic[h.fg] = 1; n++; }); bio(S, c, 'Die Beute wird beschlagnahmt.'); c.hot = []; });
      if (!n) return { ok: false, msg: 'Die ' + gname(g.id) + ' horten gerade keine Beute.' };
      g.heat = clamp(g.heat + 15, 0, 100); Object.keys(vic).forEach(o => { o = +o; if (o === g.id) return; grv(S, o, g.id, 'raub', 'Beute im Hehlerlager der ' + gname(g.id), 10); addTen(S, o, g.id, 8); });
      pe('Hehlerring aufgeflogen: Im Lager der ' + gname(g.id) + ' findet die Polizei ' + n + ' gestohlene Luxusgüter. Die Bestohlenen bekommen sie zurück – und wissen jetzt, wer es war.', [g.id].concat(Object.keys(vic).map(Number)), { chaos: 4, big: true, title: 'Hehlerring', head: 'Hehlerlager der ' + gname(g.id) + ' ausgehoben' }); res.msg = n + ' Beutestück(e) zurückgegeben.'; break; }
    case 'schatzraub': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle Täter- und Opfer-Gang.' }; const ks = tresOf(S, a.gang2); if (!ks.length) return { ok: false, msg: 'Die ' + gname(a.gang2) + ' besitzen keinen Schatz.' };
      const k = ks.find(x => S.tres[x].o === a.gang) || pick(S, ks.filter(x => !S.tres[x].pa)) || pick(S, ks); if (!k) return { ok: false, msg: 'Kein raubbarer Schatz.' }; const back = S.tres[k].o === a.gang ? 1 : 0; const before = S.tres[k].h; 
      withG(S, 'schatz', 'Geraubter Gang-Schatz: ' + TREAS[k].name, () => tresCoup(S, G(a.gang), G(a.gang2), k, back));
      res.msg = S.tres[k].h !== before ? TREAS[k].name + ' wechselt den Besitzer.' : 'Der Coup ist gescheitert.'; break; }
    case 'ausbruch': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const inm = chars(S).filter(c => (c.gang === g.id || c.exBoss === g.id) && c.st === 'knast').sort((x, y) => (y.rep + (y.hs ? 5000 : 0)) - (x.rep + (x.hs ? 5000 : 0))).slice(0, 3); /* v1.0: Coup-Crew zuerst */
      if (!inm.length) return { ok: false, msg: 'Niemand aus dieser Gang sitzt gerade.' };
      inm.forEach(c => { c.until = S.day; c.wanted = (c.wanted || 0) + 2; c.esc = (c.esc || 0) + 1; repAdd(S, c, 20, 'Ausbruch'); bio(S, c, 'Bricht aus dem Knast aus.'); jclose(S, c, 'Ausgebrochen'); }); g.heat = clamp(g.heat + 20, 0, 100); S.stats.escapes = (S.stats.escapes || 0) + inm.length;
      pe('Ausbruch aus der JVA: ' + inm.map(c => '„' + c.nick + '“').join(', ') + ' (' + gname(g.id) + ') sind frei. Ein Wärter ist seit heute Nacht sehr reich.', [g.id], { chaos: 6, big: true, title: 'Ausbruch', head: 'Massenausbruch: ' + inm.length + ' Häftling' + (inm.length > 1 ? 'e' : '') + ' der ' + gname(g.id) + ' auf der Flucht', cid: inm[0].id }); res.msg = inm.length + ' Häftling(e) kommen morgen früh frei.'; break; }
    case 'polizeichef': { const o = offBy(S, 'polizeipraesident'); if (!o) return { ok: false, msg: 'Es gibt keinen Polizeipräsidenten.' }; const d = OFFICIAL_DEFS.find(x => x.k === o.k); const old = o.name, og = o.owner;
      const n = newOfficial(S, d, old); n.integ = a.mode2 === 'lax' ? ri(S, 12, 30) : ri(S, 82, 97); n.hist = (o.hist || []).slice(-4); Object.assign(o, n);
      S.city.budget = a.mode2 === 'lax' ? 0.6 : 1.5; S.city.budgetUntil = S.day + 8;
      pe('Polizeipräsident ' + old + ' tritt „aus persönlichen Gründen“ zurück. Neu im Amt: ' + o.name + (a.mode2 === 'lax' ? ' – ein Mann, der gern wegsieht.' : ' – unbestechlich, heißt es.') + (og >= 0 && S.gangs[og] ? ' Die ' + gname(og) + ' verlieren ihren Mann an der Spitze.' : ''), og >= 0 ? [og] : [], { big: true, title: 'Neuer Polizeipräsident', head: 'Wechsel im Präsidium: ' + o.name + ' übernimmt', chaos: 4 }); res.msg = o.name + ' ist neuer Polizeipräsident.'; break; }
    case 'rennen': { if (S.evs && S.evs.td === S.day) return { ok: false, msg: 'Heute läuft bereits ein Event: ' + evName(S.evs.lastK) + '. Rennen erst ab morgen.' }; if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const A = pinkPick(S, a.gang, a.drvA), B = pinkPick(S, a.gang2, a.drvB);
      if (!A || !B) return { ok: false, msg: 'Eine der Gangs hat gerade niemanden, der fahren kann.' }; const r = pinkRace(S, A, B, 1); res.msg = '„' + r.win.nick + '“ gewinnt das Rennen' + (A.loan || B.loan ? ' (mit Leihwagen im Feld).' : ' und fährt im ' + CATALOG[r.los === A.c ? A.k : B.k].name + ' davon.'); res.race = { win: r.win.id, los: r.los.id, k: r.los === A.c ? A.k : B.k, loan: r.los === A.c ? A.loan : B.loan }; break; }
    case 'gala': { const ef = evForce(S, 'gala'); if (!ef.ok) return ef; const r = galaRun(S, 1); if (!r) return { ok: false, msg: 'Zu wenige Gangs für eine Gala.' }; res.msg = 'Die ' + gname(r.w.id) + ' glänzen, die ' + gname(r.l.id) + ' blamieren sich.'; break; }
    case 'wanze': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); let n = 0;
      alive(S).forEach(o => { if (o.id === g.id) return; const R = S.rel[g.id][o.id]; if (R.intent === 'betray' && learn(S, 'intent:' + g.id + '-' + o.id)) n++; if (R.pact === 'secret' && learn(S, 'pact:' + Math.min(g.id, o.id) + '-' + Math.max(g.id, o.id))) n++; });
      S.spies.forEach(s2 => { if ((s2.host === g.id || s2.owner === g.id) && s2.owner !== 'P' && learn(S, 'spy:' + s2.id)) n++; }); p.thoughts[g.id] = Math.max(p.thoughts[g.id] || 0, S.day + 1);
      pe('Deine Wanze im Hauptquartier der ' + gname(g.id) + ' läuft.', [g.id]); res.msg = n ? n + ' Geheimnis(se) mitgehört – siehe Beziehungsnetz.' : 'Nur Geschwätz. Aber du hörst einen Tag lang ihre Gedanken.'; break; }
    /* ===== v1.0.1 (t80u): neue Gott-Werkzeuge ===== */
    case 'maulwurfjagd': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const L = S.spies.filter(s => s.host === g.id && s.owner !== 'P' && S.gangs[s.owner]);
      if (!L.length) return { ok: false, msg: 'Bei den ' + g.name + ' sitzt gerade kein fremder Spitzel.' };
      S.spies = S.spies.filter(s => !L.includes(s)); const own = [...new Set(L.map(s => s.owner))];
      own.forEach(o => { S.rel[g.id][o].op = clamp(S.rel[g.id][o].op - 25, -100, 100); S.rel[g.id][o].trust = 0; grv(S, g.id, o, 'spitzel', 'Spitzel enttarnt', 14); addTen(S, g.id, o, 15); });
      pe('Du steckst den ' + gname(g.id) + ', wer bei ihnen spitzelt: ' + L.length + (L.length === 1 ? ' Maulwurf fliegt' : ' Maulwürfe fliegen') + ' auf – geschickt von den ' + own.map(gname).join(' und den ') + '.', [g.id].concat(own));
      res.msg = L.length + ' Spitzel enttarnt.'; break; }
    case 'beschatten': { const c = a.cid != null ? S.ch[a.cid] : null; if (!c || c.st === 'tot' || c.gang < 0) return { ok: false, msg: 'Wähle eine Figur.' };
      const k = openCase(S, c, crimeFor(S, c), null, { ev: 45, why: 'Fotos eines Privatdetektivs' }); if (!k) return { ok: false, msg: 'Gegen „' + c.nick + '“ wird schon ermittelt.' };
      c.wanted = clamp((c.wanted || 0) + 0.5, 0, 5); bio(S, c, 'Wird eine Woche lang beschattet – die Fotos landen bei der Polizei.');
      pe('Ein Privatdetektiv beschattet ' + fullName(c) + ' (' + gname(c.gang) + '). Die Fotos landen auf dem Tisch der Kripo.', [c.gang], { cid: c.id }); res.msg = 'Ermittlung gegen „' + c.nick + '“ eröffnet.'; break; }
    case 'schwarzbuch': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const L = (S.officials || []).filter(o => o.owner === g.id);
      if (!L.length) return { ok: false, msg: 'Die ' + g.name + ' haben gerade keine Beamten gekauft.' };
      L.forEach(o => { o.owner = -1; o.since = S.day; }); g.heat = clamp(g.heat + 12, 0, 100);
      pe('Das Schwarzbuch der ' + gname(g.id) + ' liegt der Presse vor: ' + L.map(o => o.role + ' ' + o.name).join(', ') + ' ' + (L.length === 1 ? 'lässt' : 'lassen') + ' die Gang fallen.', [g.id]); res.msg = L.length + ' gekaufte Beamte verloren.'; break; }
    case 'hack': { alive(S).forEach(g => { p.thoughts[g.id] = Math.max(p.thoughts[g.id] || 0, S.day + 2); }); pe('Du hackst das Handynetz der Stadt – zwei Tage lang hörst du jeden Anführer mit.'); res.msg = 'Alle ' + alive(S).length + ' Anführer 2 Tage lang abgehört.'; break; }
    case 'paparazzi': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); g.respect = clamp(g.respect - 12, 0, 100); ehre(g, -10);
      const lt = g.lts.slice().sort((x, y) => y.ehrgeiz - x.ehrgeiz)[0]; if (lt) { lt.ehrgeiz = Math.min(99, lt.ehrgeiz + 15); lt.loyal = Math.max(0, (lt.loyal || 50) - 10); }
      pe('Peinliche Fotos von ' + g.leader.name + ' (' + gname(g.id) + ') machen die Runde. Die halbe Stadt lacht.' + (lt ? ' „' + lt.name + '“ lacht nicht – er rechnet.' : ''), [g.id]); res.msg = 'Ansehen −12' + (lt ? ', „' + lt.name + '“ wird ehrgeiziger.' : '.'); break; }
    case 'vorwarnung': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const tr = alive(S).filter(o => o.id !== g.id && S.rel[o.id][g.id] && S.rel[o.id][g.id].intent === 'betray');
      tr.forEach(o => { S.rel[g.id][o.id].op = clamp(S.rel[g.id][o.id].op - 30, -100, 100); S.rel[g.id][o.id].trust = 0; S.rel[o.id][g.id].intent = 'honest'; grv(S, g.id, o.id, 'verrat', 'Geplanter Verrat', 12); });
      const foe = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0]; if (foe) g.alert = { from: foe.id, until: S.day + 5 };
      pe('Du warnst die ' + gname(g.id) + (tr.length ? ': Die ' + tr.map(o => gname(o.id)).join(' und die ') + ' planen Verrat.' : ' vor den ' + (foe ? gname(foe.id) : 'Rivalen') + '.') + ' Die Gang ist in Alarmbereitschaft.', [g.id].concat(tr.map(o => o.id)));
      res.msg = (tr.length ? tr.length + ' Verräter entlarvt, ' : '') + '5 Tage Alarmbereitschaft.'; break; }
    case 'putsch': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); if (!g.lts.length) return { ok: false, msg: 'Die Gang hat keine Bezirkschefs.' };
      const lt = g.lts.slice().sort((x, y) => y.ehrgeiz - x.ehrgeiz)[0]; const old = g.leader.name; pe('Du flüsterst „' + lt.name + '“ (' + gname(g.id) + ') ein, dass seine Zeit gekommen ist.', [g.id]);
      coup(S, g, lt, 0.15); res.msg = g.leader.name !== old ? 'Putsch gelungen: ' + g.leader.name + ' führt jetzt die ' + g.name + '.' : 'Der Putsch ist gescheitert.'; break; }
    case 'grenzvertrag': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; if (warBetween(S, a.gang, a.gang2)) return { ok: false, msg: 'Die beiden führen Krieg – dafür gibt es den Waffenstillstand.' };
      [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { G(i).forced = { mode: 'frieden', target: j, until: S.day + 10 }; S.rel[i][j].op = clamp(S.rel[i][j].op + 10, -100, 100); }); S.ten[tk(a.gang, a.gang2)] = Math.max(0, tenOf(S, a.gang, a.gang2) - 20);
      pe('Grenzvertrag: Die ' + gname(a.gang) + ' und die ' + gname(a.gang2) + ' ziehen eine klare Linie durch die Stadt – 10 Tage Ruhe.', [a.gang, a.gang2], { calm: 1 }); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; break; }
    case 'blutgeld': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const key = tk(a.gang, a.gang2); const L0 = (S.grv || {})[key] || []; const n0 = L0.filter(x => x.k === 'mord' || x.k === 'anschlag').length;
      if (S.grv && S.grv[key]) S.grv[key] = L0.filter(x => x.k !== 'mord' && x.k !== 'anschlag'); [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { S.rel[i][j].op = clamp(S.rel[i][j].op + 15, -100, 100); });
      const w = warBetween(S, a.gang, a.gang2); if (w) [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 15);
      pe('Du zahlst Blutgeld an die Familien der Toten zwischen den ' + gname(a.gang) + ' und den ' + gname(a.gang2) + '.' + (n0 ? ' ' + n0 + ' alte Rechnungen sind beglichen.' : ''), [a.gang, a.gang2], { calm: 1 }); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = n0 + ' Mord-/Anschlags-Groll gelöscht, Meinung +15.'; break; }
    case 'boerse': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const up = rnd(S) >= 0.25; const d = up ? Math.max(8000, Math.round(g.money * 0.12)) : -Math.round(Math.max(0, g.money) * 0.1);
      g.money += d; led(S, g, 'Börsen-Tipp', d); pe(up ? 'Der Börsen-Tipp zahlt sich aus: Die ' + gname(g.id) + ' verdienen ' + money$(d) + '.' : 'Die Blase platzt: Die ' + gname(g.id) + ' verlieren mit dem Börsen-Tipp ' + money$(-d) + '.', [g.id]); res.msg = (d >= 0 ? '+' : '') + money$(d); break; }
    case 'falschgeld': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); if (g.money < 2000) return { ok: false, msg: 'In der Kasse ist kaum Geld.' }; const d = Math.round(g.money * 0.2); g.money -= d; led(S, g, 'Falschgeld', -d); g.heat = clamp(g.heat + 15, 0, 100);
      const kw = pickActor(S, g.id, 'gier') || lead(S, g); const k = kw ? openCase(S, kw, crimeFor(S, kw), null, { ev: 30, why: 'Falschgeld in der Gangkasse' }) : null;
      pe('Blüten in der Kasse der ' + gname(g.id) + ': ' + money$(d) + ' sind wertlos.' + (k ? ' Die Polizei ermittelt gegen „' + kw.nick + '“.' : ''), [g.id]); res.msg = '−' + money$(d) + ', Hitze +15.'; break; }
    case 'kredithai': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); if (g.loan) return { ok: false, msg: 'Die Gang hat schon einen Kredit beim Hai.' }; g.money += 30000; led(S, g, 'Kredit vom Paten', 30000); g.loan = { amt: 42000, due: S.day + 10 };
      pe('Der Pate leiht den ' + gname(g.id) + ' 30.000 $. Am Tag ' + (S.day + 10) + ' will er 42.000 $ zurück.', [g.id]); res.msg = '+30.000 $ – fällig: 42.000 $ an Tag ' + (S.day + 10) + '.'; break; }
    case 'geldwaesche': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const dirty = Math.round(g.dirty || 0); a._dirty = dirty; const h0 = g.heat; g.heat = clamp(g.heat - 15, 0, 100);
      if (dirty > 0) { g.dirty = 0; g.money += Math.round(dirty * 0.9); led(S, g, 'Geldwäsche', Math.round(dirty * 0.9)); }
      pe('Ein Ring aus Waschsalons arbeitet für die ' + gname(g.id) + (dirty > 0 ? ': ' + money$(dirty) + ' Beute sind jetzt sauber.' : ' und verwischt ihre Geldspuren.'), [g.id]); res.msg = 'Hitze ' + Math.round(h0) + ' → ' + Math.round(g.heat) + (dirty > 0 ? ', ' + money$(Math.round(dirty * 0.9)) + ' gewaschen.' : '.'); break; }
    case 'angriff': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle Angreifer und Ziel (zwei verschiedene Gangs).' }; const A = G(a.gang), B = G(a.gang2);
      const cs = owned(S, B.id).filter(c => capturable(c)); if (!cs.length) return { ok: false, msg: 'Die ' + B.name + ' haben kein angreifbares Revier.' };
      const mine = owned(S, A.id); const dist = c => mine.length ? Math.min(...mine.map(m => Math.abs(m.x - c.x) + Math.abs(m.y - c.y))) : Math.abs(A.hq[0] - c.x) + Math.abs(A.hq[1] - c.y);
      const nonHq = cs.filter(c => !(c.x === B.hq[0] && c.y === B.hq[1])); const c = (nonHq.length ? nonHq : cs).sort((x, y) => dist(x) - dist(y))[0];
      const e0 = pe('Du hetzt die ' + gname(A.id) + ' auf die ' + gname(B.id) + ' – Ziel: ' + poiName(c) + '.', [A.id, B.id], { cell: [c.x, c.y] }); const own0 = c.owner;
      const e = battle(S, A.id, B, c, null, [e0.id]); if (!e) return { ok: false, msg: 'Der Angriff kam nicht zustande.' };
      grv(S, B.id, A.id, 'revier', 'Angriff auf ' + poiName(c), 14); addTen(S, A.id, B.id, 25); let war = null;
      if (!warBetween(S, A.id, B.id) && S.rel[B.id][A.id].op <= -60) war = grollWar(S, B.id, A.id, S.rel[B.id][A.id].op);
      res.msg = (c.owner !== own0 ? poiName(c) + ' erobert.' : 'Angriff abgewehrt.') + (war ? ' Die ' + B.name + ' erklären den Krieg!' : ''); break; }
    case 'driveby': { const c = a.district && cell(S, a.district[0], a.district[1]); if (!c || c.owner < 0 || !valid(c.owner)) return { ok: false, msg: 'Tippe auf einen Block, der einer Gang gehört.' }; const g = G(c.owner);
      const n = Math.min(Math.max(1, g.members - 1), ri(S, 2, 4)); g.members = Math.max(1, g.members - n); const sus = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0];
      g.pend.push({ n, f: 'kampf', by: sus ? sus.id : -1, kp: 0.4, how: 'bei einem Drive-by ' + poiAt(c) + ' erschossen' }); c.heat = clamp(c.heat + 25, 0, 100); c.hot = S.day; g.heat = clamp(g.heat + 8, 0, 100); fx(S, 'kampf', c.x, c.y, '#ff2e55');
      const e = pe('Drive-by ' + poiAt(c) + ': Ein dunkler Wagen feuert auf die ' + gname(g.id) + ' – ' + n + ' Getroffene.', [g.id], { cell: [c.x, c.y], chaos: 4 });
      if (sus) { S.rel[g.id][sus.id].op = clamp(S.rel[g.id][sus.id].op - 25, -100, 100); S.rel[g.id][sus.id].lastAtk = S.day; g.alert = { from: sus.id, until: S.day + 4 }; grv(S, g.id, sus.id, 'anschlag', 'Drive-by ' + poiAt(c), 14); addTen(S, g.id, sus.id, 18);
        log(S, { text: 'Die ' + gname(g.id) + ' sind sicher: Hinter dem Drive-by stecken die ' + gname(sus.id) + '.', type: 'intrige', color: g.color, gangs: [g.id, sus.id], causes: [e.id] }); }
      res.msg = n + ' Getroffene bei den ' + g.name + '.'; break; }
    case 'attentat': { const c = a.cid != null ? S.ch[a.cid] : null; if (!c || c.st === 'tot' || c.gang < 0 || !valid(c.gang)) return { ok: false, msg: 'Wähle eine Figur.' }; const g = G(c.gang);
      if (g.leader.cid === c.id) return { ok: false, msg: 'Für den Anführer gibt es „Anführer ausschalten“.' };
      const sus = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0]; const dead = rnd(S) < 0.65;
      if (dead) { const li = g.lts.findIndex(l => l.cid === c.id); if (li >= 0) g.lts.splice(li, 1); else if (c.role === 'mitglied' && c.st === 'frei') g.members = Math.max(1, g.members - 1); killChar(S, c, null, 'bei einem Anschlag getötet'); }
      else injure(S, c, ri(S, 14, 28), 'Anschlag');
      const e = pe('Anschlag auf ' + fullName(c) + ' (' + gname(g.id) + '): ' + (dead ? 'Er überlebt es nicht.' : 'schwer verletzt, aber am Leben.'), [g.id], { cid: c.id, chaos: 5 }); g.heat = clamp(g.heat + 6, 0, 100);
      if (sus) { S.rel[g.id][sus.id].op = clamp(S.rel[g.id][sus.id].op - 30, -100, 100); g.alert = { from: sus.id, until: S.day + 5 }; grv(S, g.id, sus.id, 'anschlag', 'Anschlag auf „' + c.nick + '“', dead ? 22 : 12); addTen(S, g.id, sus.id, 20);
        log(S, { text: 'Die ' + gname(g.id) + ' schwören Rache für „' + c.nick + '“ – sie verdächtigen die ' + gname(sus.id) + '.', type: 'intrige', color: g.color, gangs: [g.id, sus.id], causes: [e.id] }); }
      res.msg = dead ? '„' + c.nick + '“ ist tot.' : '„' + c.nick + '“ überlebt schwer verletzt.'; break; }
    case 'bandenkrieg': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const O = alive(S).filter(o => o.id !== g.id);
      O.forEach(o => { S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - 25, -100, 100); addTen(S, o.id, g.id, 20); grv(S, o.id, g.id, 'intrige', 'Alle gegen die ' + g.name, 8); });
      const e0 = pe('Du bringst die ganze Unterwelt gegen die ' + gname(g.id) + ' auf.', [g.id], { chaos: 8 }); let n = 0;
      const nb = O.filter(o => owned(S, g.id).some(c => neigh(S, c).some(x => x.owner === o.id))).sort((x, y) => y.members - x.members).slice(0, 2);
      nb.forEach(o => { const tg = owned(S, g.id).filter(c => capturable(c) && !(c.x === g.hq[0] && c.y === g.hq[1]) && neigh(S, c).some(x => x.owner === o.id))[0]; if (tg && g.alive && battle(S, o.id, g, tg, null, [e0.id])) n++; });
      res.msg = 'Alle gegen die ' + g.name + ' – ' + n + ' Angriffe sofort.'; break; }
    case 'bombe': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); const n = Math.min(Math.max(1, g.members - 1), ri(S, 2, 5)); g.members = Math.max(1, g.members - n);
      const sus = alive(S).filter(o => o.id !== g.id).sort((x, y) => S.rel[g.id][x.id].op - S.rel[g.id][y.id].op)[0]; g.pend.push({ n, f: 'kampf', by: sus ? sus.id : -1, kp: 0.5, how: 'bei der Explosion im Hauptquartier getötet' });
      const w0 = g.weapons; g.weapons = Math.round(g.weapons * 0.67); g.respect = clamp(g.respect - 10, 0, 100); g.heat = clamp(g.heat + 20, 0, 100); const hc = cell(S, g.hq[0], g.hq[1]); if (hc) { hc.heat = clamp(hc.heat + 30, 0, 100); hc.hot = S.day; } fx(S, 'kampf', g.hq[0], g.hq[1], '#ff8a3d');
      const e = pe('Explosion im Hauptquartier der ' + gname(g.id) + '! ' + n + ' Opfer, ' + (w0 - g.weapons) + ' Waffen zerstört.', [g.id], { cell: g.hq.slice(), chaos: 9, big: true, title: 'Bombe!' });
      if (sus) { S.rel[g.id][sus.id].op = clamp(S.rel[g.id][sus.id].op - 35, -100, 100); g.alert = { from: sus.id, until: S.day + 6 }; grv(S, g.id, sus.id, 'anschlag', 'Bombe im Hauptquartier', 25); addTen(S, g.id, sus.id, 25);
        log(S, { text: 'Die ' + gname(g.id) + ' wollen Blut: Die Bombe trägt für sie die Handschrift der ' + gname(sus.id) + '.', type: 'intrige', color: g.color, gangs: [g.id, sus.id], causes: [e.id] }); }
      res.msg = n + ' Opfer, Waffen ' + w0 + ' → ' + g.weapons + '.'; break; }
    case 'filmdreh': { const c = a.district && cell(S, a.district[0], a.district[1]); if (!c || c.owner < 0 || !valid(c.owner)) return { ok: false, msg: 'Tippe auf einen Block, der einer Gang gehört.' }; const g = G(c.owner);
      g.money += 6000; led(S, g, 'Drehgebühr Filmdreh', 6000); g.respect = clamp(g.respect + 3, 0, 100); const h0 = g.heat; g.heat = clamp(g.heat - 12, 0, 100); fx(S, 'geruecht', c.x, c.y, '#22d3ee');
      pe('Filmdreh ' + poiAt(c) + ': Kameras, Scheinwerfer, Absperrband – ein Hollywood-Team dreht im Revier der ' + gname(g.id) + '. 6.000 $ Drehgebühr, und die Polizei regelt nur noch den Verkehr.', [g.id], { cell: [c.x, c.y] }); res.msg = '+6.000 $, Ansehen +3, Hitze ' + Math.round(h0) + ' → ' + Math.round(g.heat) + '.'; break; }
    case 'boxkampf': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const A = G(a.gang), B = G(a.gang2);
      const champ = g => chars(S).filter(c => c.gang === g.id && c.st === 'frei').sort((x, y) => (y.tr.grausam + y.rep / 10) - (x.tr.grausam + x.rep / 10))[0]; const ca = champ(A), cb = champ(B);
      const pa = (ca ? ca.tr.grausam + ca.rep / 10 : 40) * rr(S, 0.6, 1.4), pb = (cb ? cb.tr.grausam + cb.rep / 10 : 40) * rr(S, 0.6, 1.4); const W = pa >= pb ? A : B, L = W === A ? B : A, cw = W === A ? ca : cb, cl = W === A ? cb : ca;
      const pot = Math.max(0, Math.round(L.money * 0.05)); L.money -= pot; W.money += pot; led(S, L, 'Wetteinsatz Boxkampf', -pot); led(S, W, 'Wetteinsatz Boxkampf', pot); W.respect = clamp(W.respect + 8, 0, 100); L.respect = clamp(L.respect - 5, 0, 100);
      if (cw) repAdd(S, cw, 10, 'Boxkampf'); if (cl) injure(S, cl, ri(S, 3, 7), 'Boxkampf'); grv(S, L.id, W.id, 'beleid', 'Niederlage im Ring', 8);
      pe('Boxkampf des Jahres: ' + (cw ? '„' + cw.nick + '“' : 'Der Champion der ' + W.name) + ' (' + gname(W.id) + ') schlägt ' + (cl ? '„' + cl.nick + '“' : 'den Gegner') + ' (' + gname(L.id) + ') k. o. – ' + money$(pot) + ' Wetteinsätze wechseln den Besitzer.', [W.id, L.id]); res.msg = W.name + ' gewinnen.'; break; }
    case 'sturm': { S.city.wx = { k: 'gewitter', until: S.day + 3 }; const g = alive(S).slice().sort((x, y) => y.members - x.members)[0]; const w0 = g ? g.weapons : 0; if (g) g.weapons = Math.round(g.weapons * 0.8);
      pe('Jahrhundertsturm über der Stadt.' + (g ? ' Ein Blitz schlägt ins Waffenlager der ' + gname(g.id) + ' ein: ' + (w0 - g.weapons) + ' Waffen verloren.' : ''), g ? [g.id] : []); res.msg = '3 Tage Gewitter.'; break; }
    case 'konzert': { const c = a.district && cell(S, a.district[0], a.district[1]); if (!c || c.owner < 0 || !valid(c.owner)) return { ok: false, msg: 'Tippe auf einen Block, der einer Gang gehört.' }; const g = G(c.owner);
      g.money += 8000; led(S, g, 'Open-Air-Konzert', 8000); g.respect = clamp(g.respect + 6, 0, 100); const nb = [...new Set(neigh(S, c).map(n => n.owner).filter(o => o >= 0 && o !== g.id && valid(o)))]; nb.forEach(o => addTen(S, o, g.id, 8)); fx(S, 'geruecht', c.x, c.y, '#ffc23d');
      pe('Open-Air-Konzert ' + poiAt(c) + ': Tausende feiern im Revier der ' + gname(g.id) + ' – 8.000 $ für die Gang.' + (nb.length ? ' Die ' + nb.map(gname).join(' und die ') + ' schauen neidisch zu.' : ''), [g.id].concat(nb), { cell: [c.x, c.y] }); res.msg = '+8.000 $, Respekt +6.'; break; }
    case 'pater': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const ten0 = tenOf(S, a.gang, a.gang2); S.ten[tk(a.gang, a.gang2)] = Math.max(0, ten0 - 30);
      [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { S.rel[i][j].op = clamp(S.rel[i][j].op + 12, -100, 100); }); ((S.grv || {})[tk(a.gang, a.gang2)] || []).forEach(x => x.w = Math.round(x.w * 0.5)); const w = warBetween(S, a.gang, a.gang2); if (w) [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 10);
      pe('Pater Benedikt besucht die Anführer der ' + gname(a.gang) + ' und der ' + gname(a.gang2) + '. Er redet lange. Am Ende zünden beide eine Kerze an.', [a.gang, a.gang2], { calm: 1 }); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = 'Spannung ' + Math.round(ten0) + ' → ' + Math.round(tenOf(S, a.gang, a.gang2)) + '.'; break; }
    case 'feind': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; [a.gang, a.gang2].forEach(i => G(i).heat = clamp(G(i).heat + 12, 0, 100));
      [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { S.rel[i][j].op = clamp(S.rel[i][j].op + 20, -100, 100); S.rel[i][j].trust = clamp(S.rel[i][j].trust + 10, 0, 100); }); S.ten[tk(a.gang, a.gang2)] = Math.max(0, tenOf(S, a.gang, a.gang2) - 25);
      const w = warBetween(S, a.gang, a.gang2); if (w) [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 15);
      pe('Eine Sonderkommission jagt die ' + gname(a.gang) + ' und die ' + gname(a.gang2) + ' gleichzeitig. Plötzlich haben beide einen gemeinsamen Feind.', [a.gang, a.gang2]); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = 'Beide rücken zusammen (Hitze +12).'; break; }
    case 'schulden': { if (!valid(a.gang)) return { ok: false, msg: 'Wähle eine Gang.' }; const g = G(a.gang); let sum = 0; const cred = {};
      alive(S).forEach(o => { if (!o.debts) return; o.debts = o.debts.filter(d => { if (d.by !== g.id) return true; sum += d.amt; o.money += d.amt; cred[o.id] = 1; return false; }); });
      if (g.tribute) { cred[g.tribute.to] = 1; sum += g.tribute.amount * Math.max(0, g.tribute.until - S.day); if (S.gangs[g.tribute.to]) S.gangs[g.tribute.to].money += g.tribute.amount * Math.max(0, g.tribute.until - S.day); g.tribute = null; }
      if (!sum) return { ok: false, msg: 'Die ' + gname(g.id) + ' haben keine offenen Schulden.' };
      Object.keys(cred).forEach(o => { o = +o; const L = (S.grv || {})[tk(o, g.id)]; if (L) S.grv[tk(o, g.id)] = L.filter(x => x.k !== 'schuld'); S.ten[tk(o, g.id)] = Math.max(0, tenOf(S, o, g.id) - 15); S.rel[o][g.id].op = clamp(S.rel[o][g.id].op + 10, -100, 100); });
      pe('Ein anonymer Gönner begleicht ' + sum.toLocaleString('de-DE') + ' $ Schulden der ' + gname(g.id) + '. Die Gläubiger zählen nach – und schweigen.', [g.id].concat(Object.keys(cred).map(Number))); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = sum.toLocaleString('de-DE') + ' $ beglichen.'; break; }
    case 'geiseln': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const w = warBetween(S, a.gang, a.gang2);
      if (!w && tenOf(S, a.gang, a.gang2) < 25) return { ok: false, msg: 'Zwischen den beiden ist es ruhig – niemand gibt Geiseln.' };
      if (w) { [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 30); w.hist.push({ d: S.day, lvl: w.lvl, t: 'Geiselaustausch auf der Brücke' }); }
      else S.treaties.push({ id: S.evId, a: a.gang, b: a.gang2, kind: 'abkommen', since: S.day, until: S.day + 12, broken: 0, hostage: 1 });
      S.ten[tk(a.gang, a.gang2)] = Math.max(0, tenOf(S, a.gang, a.gang2) - 20); [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { S.rel[i][j].trust = clamp(S.rel[i][j].trust + 15, 0, 100); });
      const ca = pickActor(S, a.gang, 'loyal'), cb = pickActor(S, a.gang2, 'loyal');
      pe('Geiselaustausch auf der Brücke: ' + (ca ? '„' + ca.nick + '“' : 'ein Neffe') + ' (' + gname(a.gang) + ') und ' + (cb ? '„' + cb.nick + '“' : 'eine Cousine') + ' (' + gname(a.gang2) + ') wechseln die Seiten – als Pfand für den Frieden.', [a.gang, a.gang2]); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = w ? 'Die Kriegsmüdigkeit steigt stark.' : '12 Tage Abkommen.'; break; }
    case 'waffenstillstand': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; const w = warBetween(S, a.gang, a.gang2); if (!w) return { ok: false, msg: 'Zwischen den beiden herrscht kein Krieg.' };
      pe('Du erzwingst einen Waffenstillstand im ' + w.name + ': Beide Anführer bekommen denselben Umschlag – mit Fotos, die niemand sehen soll.', [w.a, w.b], { war: w.id }); endWar(S, w, 'Waffenstillstand', null, null); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = 'Der ' + w.name + ' ist vorbei.'; break; }
    case 'hochzeit': { if (!valid(a.gang) || !valid(a.gang2) || a.gang === a.gang2) return { ok: false, msg: 'Wähle zwei verschiedene Gangs.' }; if (warBetween(S, a.gang, a.gang2)) return { ok: false, msg: 'Mitten im Krieg heiratet niemand. Erst Waffenstillstand!' };
      const pr = marriagePair(S, G(a.gang), G(a.gang2)); if (!pr) return { ok: false, msg: 'Kein passendes Brautpaar (ledig, Respekt 60+) in beiden Gangs.' };
      const vs = pr.filter(c => c.role !== 'boss'); if (vs.length && rnd(S) < 0.1) { const v = pick(S, vs); const other = v === pr[0] ? a.gang2 : a.gang; const vg = S.gangs[v.gang]; if (v.role === 'kader') { const i = vg.lts.findIndex(l => l.cid === v.id); if (i >= 0) vg.lts.splice(i, 1); } vg.members = Math.max(1, vg.members - 1); killChar(S, v, null, 'auf der eigenen Hochzeit erschossen'); grv(S, v.gang, other, 'familie', 'Rote Hochzeit („' + v.nick + '“)', 35); addTen(S, v.gang, other, 40); [[a.gang, a.gang2], [a.gang2, a.gang]].forEach(([i, j]) => { S.rel[i][j].op = clamp(S.rel[i][j].op - 30, -100, 100); });
        pe('Rote Hochzeit! Mitten im Fest fällt ein Schuss – „' + v.nick + '“ stirbt vor dem Altar. Die ' + gname(a.gang) + ' und die ' + gname(a.gang2) + ' beschuldigen sich gegenseitig.', [a.gang, a.gang2], { big: true, title: 'Rote Hochzeit', head: 'Rote Hochzeit: Schüsse beim Fest der ' + gname(a.gang) + ' und ' + gname(a.gang2), chaos: 10, cid: v.id }); S.stats.redWed = (S.stats.redWed || 0) + 1; res.msg = 'Die Hochzeit endet in Blut.'; break; }
      marry(S, a.gang, a.gang2, pr[0], pr[1]); S.kin = (S.kin || []).filter(x => x.until > S.day); S.kin.push({ a: a.gang, b: a.gang2, since: S.day, until: S.day + 60, c1: pr[0].id, c2: pr[1].id }); const L = (S.grv || {})[tk(a.gang, a.gang2)]; if (L) L.forEach(x => x.w = Math.round(x.w * 0.3));
      S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = 'Familienbande für 60 Tage.'; break; }
    case 'gipfel': { const ws = activeWars(S); ws.forEach(w => { [w.a, w.b].forEach(x => w.weary[x] = (w.weary[x] || 0) + 20); w.med = S.day + 3; w.hist.push({ d: S.day, lvl: w.lvl, t: 'Friedensgipfel im Grand Hotel' }); }); Object.keys(S.ten).forEach(k => S.ten[k] = Math.max(0, S.ten[k] - 12)); S.city.festival = Math.max(S.city.festival || 0, S.day + 1);
      pe('Friedensgipfel im Grand Hotel „Aurora“: Alle Anführer sitzen an einem Tisch, die Waffen bleiben an der Garderobe.', alive(S).map(g => g.id), { big: true, title: 'Friedensgipfel', head: 'Friedensgipfel: Alle Anführer an einem Tisch', story: 'Ein runder Tisch, ein Stuhl für jeden Anführer, kein Messer. Ob es hält, weiß niemand – aber für einen Tag schweigen die Waffen.' }); S.stats.peaceTools = (S.stats.peaceTools || 0) + 1; res.msg = (ws.length ? ws.length + (ws.length === 1 ? ' Krieg wird' : ' Kriege werden') + ' deutlich müder' : 'Gerade tobt kein Krieg') + ' – alle Spannungen −12.'; break; }
    default: if (OPS && OPS.tools[id]) { const r = OPS.tools[id](S, a, pe); if (!r.ok) return r; res.msg = r.msg; if (a.heist != null && OPS.hsById(S, a.heist)) p.touched = Object.assign(p.touched || {}, { [OPS.hsById(S, a.heist).g]: S.day }); if (a.convoy != null && OPS.cvById(S, a.convoy)) p.touched = Object.assign(p.touched || {}, { [OPS.cvById(S, a.convoy).g]: S.day }); break; } return { ok: false, msg: 'Unbekanntes Werkzeug.' };
  }
  if (id !== 'netz') { if (legacy) { const cd = toolCd(S, t); if (cd) p.cd[id] = S.day + cd; if (t.risk >= 2 && rnd(S) < 0.04 * t.risk) { expose(S); res.msg = (res.msg ? res.msg + ' ' : '') + 'Jemand hat dich gesehen – das Misstrauen der Gangs wächst (längere Abklingzeiten).'; } }
    p.used = p.used || {}; p.touched = p.touched || {}; p.used[id] = (p.used[id] || 0) + 1;
    ['gang', 'gang2', 'victim', 'framed', 'hearer', 'subj'].forEach(f => { if (a[f] != null) p.touched[a[f]] = S.day; });
    if (id === 'vermitteln') { S.player.medWars = S.player.medWars || []; const w = warBetween(S, a.gang, a.gang2); if (w) S.player.medWars.push(w.id); }
    if (a.cid != null && S.ch[a.cid]) p.touched[S.ch[a.cid].gang] = S.day;
    achP(S, 'p_first'); if (p.used.geruecht >= 10) achP(S, 'p_rumor'); if (Object.keys(p.used).length >= 15) achP(S, 'p_all');
    syncWorld(S); }
  return res;
}
function prognosis(S, a) {
  const G = (i) => S.gangs[i]; const ok = (i) => i != null && G(i) && G(i).alive;
  if (!ok(a.hearer) || !ok(a.subj) || !CLAIMS[a.claim]) return null;
  if (CLAIMS[a.claim].needOther && !ok(a.other)) return null;
  const r = { claim: a.claim, subj: a.subj, other: a.other };
  const cred = a.hearer === a.subj && a.claim !== 'maulwurf' ? 0 : credibility(S, r, a.hearer, -1);
  const truth = claimTruth(S, r, a.hearer);
  let known = true;
  if (a.claim === 'pakt') known = a.other != null && (knows(S, 'pact:' + Math.min(a.subj, a.other) + '-' + Math.max(a.subj, a.other)) || S.rel[a.subj][a.other].pact === 'open');
  if (a.claim === 'verrat') known = knows(S, 'intent:' + a.subj + '-' + a.hearer) || !!S.player.thoughts[a.subj];
  if (a.claim === 'maulwurf') known = S.spies.some(s => s.owner === 'P' && s.host === a.subj) || S.spies.some(s => s.host === a.subj && knows(S, 'spy:' + s.id));
  if (a.claim === 'cops') known = false;
  const reach = clamp(0.3 + T(G(a.hearer)).charisma / 250, 0, 0.95);
  return { cred, truth: known ? (truth ? 'wahr' : 'erfunden') : 'unbekannt', truthVal: known ? truth : 0.5, reach, trace: 0.08 };
}

/* ---------- v0.7: Luxus, Gang-Schätze, Raub & Beute, Groll & Kriegsgründe, Tribut-Frieden, Überraschungen ---------- */
// v0.9: Story-Kontext für Käufe – Geburtstag, Ehrung, Jubiläum, Sieg, HQ; mit Wiederholungssperre
function buyCtx(S, c, g, it, gift) {
  const C = []; const age = ageOf(S, c); const sinceB = ((S.day - c.born - bdOff(c)) % 120 + 120) % 120;
  if (S.day > c.born + 5 && sinceB <= 2) C.push(['bday', gift ? ' zum ' + age + '. Geburtstag' : ' – Geburtstagsgeschenk an sich selbst, ' + age + ' Jahre', 'Geburtstag']);
  if (c.lastAch && S.day - c.lastAch.d <= 6 && ACH[c.lastAch.k]) C.push(['ehre', gift ? ' als Ehrung für „' + ACH[c.lastAch.k].n + '“' : ' – zur Feier von „' + ACH[c.lastAch.k].n + '“', 'Ehrung']);
  const yrs = Math.floor((S.day - (c.joinD != null ? c.joinD : c.born)) / 100); if (yrs >= 1 && (S.day - (c.joinD != null ? c.joinD : c.born)) % 100 <= 3) C.push(['jub', gift ? ' zum Jubiläum: ' + yrs * 100 + ' Tage bei den ' + g.name : ' – ' + yrs * 100 + ' Tage bei den ' + g.name + ' wollen gefeiert werden', 'Jubiläum']);
  if (g.lastWin && S.day - g.lastWin.d <= 8) C.push(['sieg', gift ? ' als Belohnung für den Sieg im ' + g.lastWin.w : ' – Siegesbeute aus dem ' + g.lastWin.w, 'Sieg']);
  if (g.hqUp && S.day - g.hqUp <= 8 && (it.cat === 'haus' || it.cat === 'kunst' || it.cat === 'kristall')) C.push(['hq', ' – passend zum frisch ausgebauten Hauptquartier', 'HQ']);
  if (c.role === 'boss' && gLvl(g) >= 6 && !C.length && rnd(S) < 0.25) C.push(['macht', ' – auf Stufe „' + GSTUFEN[gLvl(g)][0] + '“ braucht man Symbole', 'Macht']);
  const ok = C.filter(x => memOk(S, 'bc' + x[0] + c.id, 30)); if (!ok.length) return null; const x = ok[0]; memSet(S, 'bc' + x[0] + c.id); S.stats.buyCtx = (S.stats.buyCtx || 0) + 1; return { k: x[0], t: x[1], n: x[2] };
}
function catWord(it, nw) { const c = it.cat; if (c === 'auto') return it.cls === 'Motorrad' ? 'ein Motorrad: ' : it.cls === 'Roller' ? 'einen Roller: ' : 'ein Auto: '; return c === 'haus' ? (nw ? 'ein neues Zuhause: ' : 'ein Zuhause: ') : c === 'boot' ? 'ein Boot: ' : c === 'uhr' ? 'eine Uhr: ' : c === 'tech' ? 'ein Handy: ' : c === 'kristall' ? 'einen Kristall: ' : c === 'flug' ? (it.jet ? 'einen Jet: ' : 'einen Hubschrauber: ') : ''; }
function ultraLog(S, c, g, it, gift) { achC(S, c, 'ultra'); g.respect = clamp(g.respect + 3, 0, 100); g.heat = clamp(g.heat + 8, 0, 100); g.prestige = (g.prestige || 0) + 40;
  log(S, { text: (gift ? 'Die ' + gname(g.id) + ' schenken „' + c.nick + '“ ' : '„' + c.nick + '“ (' + gname(g.id) + ') kauft ') + it.name + ' – für ' + it.price.toLocaleString('de-DE') + ' $. Die ganze Stadt redet darüber.', type: 'luxus', color: it.col, gangs: [g.id], cid: c.id, big: memOk(S, 'ultra', 25), title: 'Ultra-Luxus', head: '„' + c.nick + '“ gönnt sich ' + it.name, story: 'Über eine Million für ein einziges Statussymbol. Wer so viel Geld zeigt, sagt damit vor allem eins: Ich habe keine Angst – weder vor den anderen Gangs noch vor der Steuerfahndung.' }); memSet(S, 'ultra'); }
const LUX_TICK = 50000; /* t61u/t62u: nur Käufe ab 50.000 $ (Luxus) erscheinen im Ticker */
function luxTier(it) { return !it ? '' : it.cheap || it.price < 5000 ? 'Billig' : it.price < LUX_TICK ? 'Mittel' : 'Luxus'; }
/* v2.0/v2.1: 100 + 111 neue Autos – Autos werden beim Kauf so gewichtet, dass ihr Anteil an allen Käufen gleich bleibt */
let AUTO_W = null; function luxPickW(S, ks, c) { if (c) { const f = favOf(S, c); const fo = ks.filter(k => CATALOG[k].cat === 'auto' && carTags(k).includes(f)); if (fo.length && rnd(S) < FAV_P * 0.6) return pick(S, fo); /* Polizei: schwächere Neigung */
    if (!fo.length && rnd(S) < FAV_SAVE) { const na = ks.filter(k => CATALOG[k].cat !== 'auto'); if (na.length && na.length < ks.length) ks = na; } /* kein Lieblingsauto drin → lieber etwas anderes */ } if (AUTO_W == null) { const A = Object.keys(CATALOG).filter(k => CATALOG[k].cat === 'auto'); AUTO_W = A.filter(k => !CATALOG[k].v20 && !CATALOG[k].v21).length / Math.max(1, A.length); }
  let tot = 0; const w = ks.map(k => { const x = CATALOG[k].cat === 'auto' ? AUTO_W : 1; tot += x; return x; }); let r = rnd(S) * tot; for (let i = 0; i < ks.length; i++) { r -= w[i]; if (r <= 0) return ks[i]; } return ks[ks.length - 1]; }
let LSK = null; function luxStarter(S, c, n) { const ks = LSK || (LSK = Object.keys(CATALOG).filter(k => CATALOG[k].cheap && (CATALOG[k].cat === 'auto' ? CATALOG[k].price <= 2200 : CATALOG[k].price <= 700))); /* Mega 2.6: breiterer Billig-Pool (Fahrräder, Kleinstroller, Kleinstwagen) */ for (let i = 0; i < n; i++) { const k = pick(S, ks); if (c.items.some(x => CATALOG[x] && CATALOG[x].cat === CATALOG[k].cat)) continue; c.items.push(k); iget(S, c, k, 'Mitgebracht beim Eintritt'); } }
/* v2.1: Fahrzeug-Vorlieben – jede Figur hat eine Lieblingsklasse (Gang-Stil + Rolle/Alter/Geld) und greift beim Autokauf zu ~60–70 % danach */
const FAV_N = { flug: 'Flugwagen', sport: 'Sportwagen', luxus: 'Luxusklasse', mafia: 'Mafia-Limousine', gelaende: 'Geländewagen', holz: 'Truck & Pickup', wueste: 'Wüstenfahrzeug', lowrider: 'Lowrider', tuner: 'Tuner', oldtimer: 'Oldtimer', muscle: 'Muscle-Car', moto: 'Motorrad', mittel: 'Mittelklasse', schrott: 'Schrottkarre' };
const FAV_CLS = { Flugwagen: 'flug', Fahrrad: 'schrott', Schrottkarre: 'schrott', Roller: 'schrott', Alltag: 'mittel', Tuner: 'tuner', Motorrad: 'moto', Muscle: 'muscle', SUV: 'gelaende', Pickup: 'holz', Truck: 'holz', Sport: 'sport', Supersport: 'sport', Oldtimer: 'oldtimer', Luxus: 'luxus', Panzer: 'mafia', 'Wüste': 'wueste' };
const FAV_TY = { buggy: 'wueste', wueste: 'wueste', chopper: 'moto', flugwagen: 'flug' };
const FAV_GANG = { 'Holzfäller': { holz: 4, gelaende: 3, muscle: 1 }, Kojoten: { wueste: 5, holz: 1, gelaende: 1, muscle: 1 }, Cuervos: { lowrider: 5, muscle: 2 }, Zaren: { mafia: 3, luxus: 2, gelaende: 2 }, Oni: { tuner: 3, sport: 2, moto: 2 },
  'Capital Crime': { luxus: 3, sport: 3 }, 'VIP Syndicate': { luxus: 4, sport: 2 }, Drachen: { tuner: 4, sport: 2 }, Docker: { holz: 3, mittel: 2, gelaende: 1 }, Kings: { luxus: 3, sport: 2, gelaende: 1 }, Saints: { lowrider: 3, sport: 2, muscle: 2 },
  'Gleiswölfe': { schrott: 3, tuner: 2, moto: 2 }, 'Bluthände': { muscle: 3, moto: 3 }, 'Block 404': { tuner: 3, mittel: 2, moto: 2 }, 'Schatten Bande': { mafia: 3, oldtimer: 3 } };
Object.assign(FAV_GANG['VIP Syndicate'], { flug: 2 }); Object.assign(FAV_GANG['Capital Crime'], { flug: 2 }); Object.assign(FAV_GANG['Schatten Bande'], { flug: 1 }); Object.assign(FAV_GANG.Kings, { flug: 1 }); /* Mega 2.6 */
const FAV_P = 0.9, FAV_SAVE = 0.8; /* Neigung: Anteil der Autokäufe, bei denen gezielt die Lieblingsklasse gesucht wird */
const CTAG = {}; function carTags(k) { if (CTAG[k]) return CTAG[k]; const it = CATALOG[k]; const t = []; if (!it || it.cat !== 'auto') return (CTAG[k] = t);
  const a = FAV_CLS[it.cls]; if (a) t.push(a); if (it.ty) { const b = FAV_TY[it.ty] || it.ty; if (FAV_N[b] && !t.includes(b)) t.push(b); }
  if (/lowrider/i.test(it.name) && !t.includes('lowrider')) t.push('lowrider'); if (/buggy|düne|wüste|rallye|dakar/i.test(it.name) && !t.includes('wueste')) t.push('wueste');
  return (CTAG[k] = t); }
let TAG_MIN = null; function tagMin(t) { if (!TAG_MIN) { TAG_MIN = {}; for (const k in CATALOG) if (CATALOG[k].cat === 'auto') for (const x of carTags(k)) TAG_MIN[x] = Math.min(TAG_MIN[x] || 1e12, CATALOG[k].price); } return TAG_MIN[t] || 0; }
const FAV_T = [10000, 60000], FAV_REACH = [6000, 40000, 1e12];
function favBand(c) { const w = Math.max(0, c.money) + itemValue(c) * 0.3; /* zählt v. a. flüssiges Geld */ let b = c.favB != null ? c.favB : (w < FAV_T[0] ? 0 : w < FAV_T[1] ? 1 : 2); /* Hysterese: Band wechselt erst deutlich über/unter der Schwelle */ while (b < 2 && w > FAV_T[b] * 1.25) b++; while (b > 0 && w < FAV_T[b - 1] * 0.75) b--; return b; }
function favOf(S, c) { if (!c) return null; const band = favBand(c); const rk = c.role + band + '|' + c.gang; /* Gangwechsel → neuer Stil */ /* neu gewürfelt nur bei Rollenwechsel oder deutlichem Wohlstandssprung */ if (c.fav && c.favR === rk) return c.fav; c.favB = band; const g = c.gang != null ? S.gangs.find(x => x.id === c.gang) : null;
  const w = { mittel: 1, sport: 1 }; const gw = g ? FAV_GANG[g.key] || FAV_GANG[g.name] || {} : {}; Object.keys(gw).forEach(k => { w[k] = (w[k] || 0) + gw[k] * 2; }); /* Gang-Stil zählt doppelt */ const add = (k, v) => { w[k] = (w[k] || 0) + v; };
  const age = c.age != null ? ageOf(S, c) : 30; if (c.role === 'boss') { add('luxus', 7); /* Update 2: größerer Fuhrpark – Bosse bleiben bei Luxus; Update 3: häufigere Führungswechsel (Phase 2/3) → Gewicht 5→7 */ if (w.mafia) add('mafia', 2); } else if (c.role === 'kader') { add('luxus', 1); add('sport', 1); }
  if (age < 26) { add('sport', 2); add('moto', 2); add('tuner', 1); } else if (age > 55) { add('oldtimer', 2); add('luxus', 1); }
  if (c.role !== 'boss' && band === 0) { add('schrott', 2); add('mittel', 2); }
  if (!(band === 2 && (c.role === 'boss' || c.role === 'kader'))) delete w.flug; else if (w.flug && Math.max(0, c.money) < 1500000) w.flug *= 0.2; /* Mega 2.6: Flugwagen nur für reiche Bosse/Kader */
  /* unerreichbare Klassen (z. B. Lowrider für 3.000 $) treten bei armen Mitgliedern zurück */ Object.keys(w).forEach(k => { if (tagMin(k) > FAV_REACH[band]) w[k] *= 0.3; }); const ks = Object.keys(w); let tot = 0; ks.forEach(k => tot += w[k]); let r = rnd(S) * tot, f = ks[0]; for (const k of ks) { r -= w[k]; if (r <= 0) { f = k; break; } }
  if (c.fav && c.fav !== f && c.favR && c.favR.split('|')[1] === String(c.gang) && (c.favR.match(/^[a-z]+/) || [''])[0] === c.role && rnd(S) < 0.5) f = c.fav; /* Vorlieben ändern sich nur zögerlich – Update 3: außer beim Aufstieg (neuer Boss/Kader wählt neu, Bosse bleiben bei Luxus) */ c.fav = f; c.favR = rk; return f; }
function favHit(S, c, k) { const f = c && c.fav; return !!f && carTags(k).includes(f); }
function favStat(S, c, k, how) { if (!c || !CATALOG[k] || CATALOG[k].cat !== 'auto' || !c.fav) return; if (!how || !/^(Gekauft|Gebraucht gekauft|Geschenk der |Auf Raten gekauft beim)/.test(how)) return; /* gezählt werden nur echte Käufe (kein Startgerümpel, Erbe, Diebstahl, Rennen) */ const st = S.stats || (S.stats = {}); const F = st.fav || (st.fav = {}); const g = c.gang != null ? S.gangs.find(x => x.id === c.gang) : null; const key = g ? g.key || g.name : 'Zivil';
  const e = F[key] || (F[key] = [0, 0, {}]); e[0]++; if (favHit(S, c, k)) e[1]++; e[2][c.fav] = (e[2][c.fav] || 0) + 1; }
let LUXK = null, LUXN = -1; /* v1.0 P0.5: Katalog nach Preis sortiert zwischenspeichern */
let LUXC = 0; function luxKeys() { /* v2.1 Perf: Katalog (267 Autos) nur alle 512 Aufrufe auf Änderungen prüfen statt bei jedem Aufruf Object.keys */ if (LUXK && (++LUXC & 511)) return LUXK; const ks = Object.keys(CATALOG); if (!LUXK || ks.length !== LUXN) { LUXN = ks.length; LUXK = ks.sort((a, b) => CATALOG[a].price - CATALOG[b].price); } return LUXK; }
function luxPick(S, c, budget, minP, ratio) {
  const K = luxKeys(); let lo = 0, hi = K.length; while (lo < hi) { const m = (lo + hi) >> 1; if (CATALOG[K[m]].price < minP) lo = m + 1; else hi = m; }
  const cand = []; for (let i = lo; i < K.length && CATALOG[K[i]].price <= budget; i++) cand.push(K[i]);
  /* v2.0 Perf: aktuelles Stück je Kategorie einmal nachschlagen (156 Fahrzeuge → viele Kandidaten) */ const curP = {}; for (const x of c.items) { const d = CATALOG[x]; if (d && !(d.cat in curP)) curP[d.cat] = d.price; }
  const opts = cand.filter(k => { const it = CATALOG[k]; const cp = curP[it.cat]; return cp === undefined || cp * ratio <= it.price; });
  if (!opts.length) return null;
  const cats = opts.map(k => CATALOG[k].cat).filter((v, i, a) => a.indexOf(v) === i); const cat = pick(S, cats);
  if (cat === 'auto' && c) { const f = favOf(S, c); let fo = opts.filter(k => CATALOG[k].cat === 'auto' && carTags(k).includes(f) && carOk(c, k)).sort((a, b) => CATALOG[b].price - CATALOG[a].price); if (fo.length) { const top = CATALOG[fo[0]].price; fo = fo.filter(k => CATALOG[k].price >= top * 0.55).slice(0, 6); } if (fo.length) { if (rnd(S) < FAV_P) return carVar(S, c, fo); } else if (rnd(S) < FAV_SAVE) return null; /* kein Lieblingsauto in Reichweite → lieber weiter sparen */ }
  let o2 = opts.filter(k => CATALOG[k].cat === cat && (cat !== 'auto' || carOk(c, k))).sort((a, b) => CATALOG[b].price - CATALOG[a].price); if (!o2.length) return null; const top2 = CATALOG[o2[0]].price; o2 = o2.filter(k => CATALOG[k].price >= top2 * 0.6).slice(0, cat === 'auto' ? 6 : 3);
  return cat === 'auto' && c ? carVar(S, c, o2) : pick(S, o2);
}
/* Mega 2.6: Kauf-Vielfalt – Flugwagen nur Boss/Kader, Stil-Autos der eigenen Gang bevorzugt, ≥3 baugleiche Billigautos in der Gang → −70 % */
function carOk(c, k) { const it = CATALOG[k]; return !(it && it.flug) || c.role === 'boss' || c.role === 'kader'; }
let GCC = { d: -1, S: null, m: {} }; function gangCarCnt(S, gid) { if (GCC.d !== S.day || GCC.S !== S) GCC = { d: S.day, S, m: {} }; if (GCC.m[gid]) return GCC.m[gid]; const o = {}; chars(S).forEach(x => { if (x.gang === gid && x.st !== 'tot') x.items.forEach(k => { if (CATALOG[k] && CATALOG[k].cat === 'auto') o[k] = (o[k] || 0) + 1; }); }); return (GCC.m[gid] = o); }
function carVar(S, c, L) { if (!L.length) return null; const g = c.gang >= 0 ? S.gangs[c.gang] : null; const gk = g ? g.key || g.name : null;
  const st = gk ? L.filter(k => (CATALOG[k].gang || []).includes(gk)) : []; if (st.length && rnd(S) < 0.5) return pick(S, st);
  const cnt = c.gang >= 0 ? gangCarCnt(S, c.gang) : {}; const L2 = L.filter(k => !(CATALOG[k].price < 20000 && (cnt[k] || 0) >= 3) || rnd(S) < 0.3); const k = pick(S, L2.length ? L2 : L); if (c.gang >= 0) cnt[k] = (cnt[k] || 0) + 1; return k; }
function prestigeOf(S, g) { let p = 0; (BGC ? BGC[g.id] || [] : chars(S)).forEach(c => { if (c.gang === g.id && c.st !== 'tot') p += c.items.reduce((s, k) => s + (CATALOG[k] ? CATALOG[k].rep : 0), 0); }); return p; }
// --- Groll: echte Anlässe aus der Simulation, aus denen Kriegsgründe werden ---
const GRV = { serie: 'Neid auf den Seriensieger', promi: 'Mord an einem Promi', raub: 'Raubüberfall', lux: 'Gestohlenes Luxusgut', schatz: 'Geraubter Gang-Schatz', revier: 'Revierverletzung', beleid: 'Beleidigung', verrat: 'Verrat', mord: 'Mord an einem Mitglied', anschlag: 'Mordanschlag', schuld: 'Offene Schulden', familie: 'Familie & Frauen', deal: 'Geplatzter Deal', spitzel: 'Spitzelverdacht', hinterhalt: 'Hinterhalt', verhandlung: 'Gescheiterte Verhandlung', rennen: 'Betrug beim Rennen', auktion: 'Streit um eine Auktion', gala: 'Blamage auf der Gala', intrige: 'Intrige' };
const GRV_RX = [[/hinterhalt|falle/i, 'hinterhalt'], [/schatz|fabergé|katana|jadedrache|krone von/i, 'schatz'], [/raub|überfall|ausgeraubt|beute/i, 'raub'], [/stiehlt|gestohlen|klau|dieb|geklaut/i, 'lux'], [/mord|getötet|erschossen|leiche|tote[rn]? /i, 'mord'], [/anschlag|bombe|mine|attentat/i, 'anschlag'],
  [/spitzel|spion|maulwurf|wanze|verdeckt/i, 'spitzel'], [/verrat|verräter|bruch|überläufer|seitenwechsel/i, 'verrat'], [/schuld|kredit|zins|wucher|pfand/i, 'schuld'], [/frau|tochter|schwester|braut|hochzeit|affäre|liebe|eifersucht|familie|witwe|ehe|mutter/i, 'familie'],
  [/deal|lieferung|ladung|ware|geschäft|container|wette|wettbüro|einsatz/i, 'deal'], [/rennen|drift|wagen|auto/i, 'rennen'], [/auktion/i, 'auktion'], [/revier|grenze|block|ecke|gebiet|territor|graffiti|plaza|promenade|lautsprecher/i, 'revier'], [/beleidig|lacht|spott|demütig|ehre|respektlos|video|skandal|gerücht|schlürfen|regeln|provok/i, 'beleid']];
function grvKind(t) { t = String(t || ''); for (const [rx, k] of GRV_RX) if (rx.test(t)) return k; return null; }
function grv(S, a, b, k, l, w) { l = String(l == null ? '' : l).replace(/\{R\d?\}/g, 'Rivalen').replace(/\{G\}/g, 'Gang').replace(/\{[A-Z]+\d?\}/g, '').replace(/\s{2,}/g, ' '); if (!l.trim() || /^\s*\(/.test(l)) l = (typeof GRV[k] === 'string' ? GRV[k] : 'Alter Streit') + (l.trim() ? ' ' + l.trim() : ''); /* Update 3: nie leerer Kriegsgrund, keine offenen Platzhalter */ if (a == null || b == null || a === b || a < 0 || b < 0 || !S.gangs[a] || !S.gangs[b] || !GRV[k]) return; S.grv = S.grv || {}; const key = tk(a, b); const L = S.grv[key] || (S.grv[key] = []);
  const last = L[L.length - 1]; if (last && last.k === k && last.d === S.day) { last.w += w || 6; return; } L.push({ k, l: l || GRV[k], d: S.day, w: w || 6, v: a }); if (L.length > 10) L.shift(); }
/* v2.0: Groll nach Schwere – Tote, verlorene Führungsleute, Boss; schwere Fälle werden zum Kriegsgrund */
function grollHit(S, v, a, k, l, dead, lts, o) { o = o || {}; if (v == null || a == null || v === a || !S.gangs[v] || !S.gangs[a] || !S.rel[v] || !S.rel[v][a]) return 0;
  const sev = (dead || 0) + 12 * (lts || 0) + (o.boss ? 30 : 0) + (o.base || 0); const R = S.rel[v][a];
  grv(S, v, a, k, l, Math.min(90, Math.round(12 + sev * 1.6))); R.op = clamp(R.op - (8 + sev * 1.2), -100, 100); R.lastAtk = S.day; addTen(S, v, a, Math.round(Math.min(60, 8 + sev * 1.5) * (o.tenF || 1)));
  S.stats.grollHit = (S.stats.grollHit || 0) + 1; S.stats.grollSev = Math.max(S.stats.grollSev || 0, sev);
  if (o.war !== false && sev >= 20 && !warBetween(S, v, a)) { const p = Math.min(0.9, 0.3 + (sev - 20) / 40); if (rnd(S) < p && grollWar(S, v, a, R.op)) S.stats.grollHitWar = (S.stats.grollHitWar || 0) + 1; }
  return sev; }
function grvList(S, a, b, days) { return ((S.grv || {})[tk(a, b)] || []).filter(x => x.d >= S.day - (days || 60)); }
const GRV_KW = { serie: 1.6, promi: 0.7, spitzel: 0.4, mord: 0.5, raub: 0.8, verrat: 0.8, beleid: 0.8, revier: 0.9, familie: 1.4, schuld: 1.4, deal: 1.4, lux: 1.3, schatz: 1.3, rennen: 1.2, auktion: 1.3, gala: 1.2, anschlag: 1.1 };
function grvPick(S, a, b) { const L = grvList(S, a, b, 60); if (!L.length) return null; const K = {}; L.forEach(x => { const v = Math.max(0.1, x.w) * (1 - (S.day - x.d) / 90); const e = K[x.k] || (K[x.k] = { v: 0, best: x, bv: 0 }); e.v += v; if (v >= e.bv) { e.bv = v; e.best = x; } });
  const ks = Object.keys(K); let tot = 0; const ws = ks.map(k => { const v = clamp(K[k].v / 10, 0.35, 1) * (GRV_KW[k] || 1); tot += v; return v; }); let r = rnd(S) * tot; for (let i = 0; i < ks.length; i++) { r -= ws[i]; if (r <= 0) return K[ks[i]].best; } return K[ks[ks.length - 1]].best; }
function withG(S, k, l, fn) { const o = S.gctx; S.gctx = k ? { k, l } : null; try { return fn(); } finally { S.gctx = o; } }
function warWhy(S, a, b, reason) {
  const gen = /^(Verhandlung gescheitert|Entscheidung im Hinterzimmer)/.test(reason);
  if (gen) { const g = grvPick(S, a, b); if (g) return { r: g.l, k: g.k, orig: reason }; return { r: reason, k: 'verhandlung' }; }
  if (/^Bruch des/.test(reason)) return { r: reason, k: 'verrat' };
  if (/^Verrat beim Treffen|^Blutbad/.test(reason)) return { r: reason, k: /^Blutbad/.test(reason) ? 'hinterhalt' : 'verrat' };
  return { r: reason, k: grvKind(reason) || 'intrige' };
}
// --- Gang-Schätze ---
function tresOf(S, gid) { return Object.keys(S.tres || {}).filter(k => S.tres[k].h === gid); }
function tresInit(S) { S.tres = S.tres || {}; S.gangs.forEach(g => { const gk = g.pkey || g.key; const ks = Object.keys(TREAS).filter(k => TREAS[k].gk === gk); if (ks.length && !Object.keys(S.tres).some(k => S.tres[k].o === g.id)) S.tres[ks[0]] = { o: g.id, h: g.id, d: S.day, by: null }; }); }
function tresBonus(S, g, f) { return tresOf(S, g.id).reduce((s, k) => s + (TREAS[k][f] || 0) * (S.tres[k].o === g.id ? 1 : 0.5), 0); }
function tresName(k) { return TREAS[k] ? TREAS[k].name : k; }
function tresMove(S, k, to, by, why) { const t = S.tres[k]; if (!t) return; const from = t.h; t.h = to; t.d = S.day; t.by = by != null ? by : null; if (to === t.o) t.by = null; return from; }
function tresDaily(S) {
  if (!S.tres) tresInit(S);
  const al = alive(S);
  // Verwaiste Schätze: Gang ausgelöscht → zurück zum Besitzer oder auf den Schwarzmarkt
  Object.keys(S.tres).forEach(k => { const t = S.tres[k]; const h = S.gangs[t.h]; if (h && h.alive) return; const o = S.gangs[t.o]; if (o && o.alive && t.h !== t.o) { tresMove(S, k, t.o); log(S, { text: TREAS[k].name + ' kehrt nach dem Untergang der ' + gname(t.h) + ' zu den ' + gname(t.o) + ' zurück.', type: 'besitz', color: TREAS[k].col, gangs: [t.o] }); } else delete S.tres[k]; });
  // Wirkung: Respekt, Loyalität (wöchentlich), Ehrverlust bei geraubten Schätzen
  if (S.day % 7 === 0) al.forEach(g => { const r = tresBonus(S, g, 'r'), loy = tresBonus(S, g, 'loy'); if (r) g.respect = clamp(g.respect + r * 0.35, 0, 100); { const pr = pB(S, g, 'resp'), pl = pB(S, g, 'loy'), pa = pB(S, g, 'all'); if (pr) g.respect = clamp(g.respect + pr * 0.05, 0, 100); if (pl) chars(S).forEach(c => { if (c.gang === g.id && c.st !== 'tot' && c.role !== 'boss') c.tr.loyal = clamp(c.tr.loyal + pl * 2.5, 5, 97); }); if (pa) al.forEach(o => { if (o.id !== g.id) S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op + 0.3, -100, 100); }); }
    if (loy) chars(S).forEach(c => { if (c.gang === g.id && c.st !== 'tot' && c.role !== 'boss') c.tr.loyal = clamp(c.tr.loyal + loy * 0.25, 5, 97); });
    const lost = Object.keys(S.tres).filter(k => S.tres[k].o === g.id && S.tres[k].h !== g.id); if (lost.length) { g.respect = clamp(g.respect - 1.2 * lost.length, 0, 100); chars(S).forEach(c => { if (c.gang === g.id && c.st !== 'tot') c.tr.loyal = clamp(c.tr.loyal - 0.4 * lost.length, 5, 99); }); } });
  // Kauf weiterer Schätze der eigenen Kultur
  al.forEach(g => { if (rnd(S) > 0.006) return; const gk = g.pkey || g.key; const ks = Object.keys(TREAS).filter(k => TREAS[k].gk === gk && !S.tres[k] && TREAS[k].price * 2.2 <= g.money); if (!ks.length) return; const k = pick(S, ks), it = TREAS[k];
    g.money -= it.price; led(S, g, 'Gang-Schatz gekauft', -it.price); S.tres[k] = { o: g.id, h: g.id, d: S.day, by: null }; g.respect = clamp(g.respect + 3, 0, 100);
    log(S, { text: 'Die ' + gname(g.id) + ' erwerben einen neuen Gang-Schatz: ' + it.name + ' für ' + it.price.toLocaleString('de-DE') + ' $. ' + it.d, type: 'luxus', color: it.col, gangs: [g.id], cid: g.leader.cid, prio: 1 }); });
  // Raub eines Schatzes (Coup aufs HQ) – Prestige-Schätze (pa) bleiben beim Eigentümer (Stufe/pstA), nur normale Schätze sind Beute
  al.forEach(g => al.forEach(o => { if (o.id === g.id) return; const ks = tresOf(S, o.id).filter(k => !S.tres[k].pa); if (!ks.length) return; const op = S.rel[g.id][o.id].op; const war = warBetween(S, g.id, o.id);
    const p = (op < -35 ? 0.0011 : 0) + (war ? 0.004 : 0); if (!p || rnd(S) > p * (0.6 + T(g).gier / 100)) return; tresCoup(S, g, o, pick(S, ks)); }));
  // Rückholaktionen (Prestige schneller zurück)
  Object.keys(S.tres).forEach(k => { const t = S.tres[k]; if (t.h === t.o) return; const o = S.gangs[t.o], h = S.gangs[t.h]; if (!o || !o.alive || !h || !h.alive) return; if (rnd(S) > 0.012 + (warBetween(S, o.id, h.id) ? 0.01 : 0) + (t.pa ? 0.1 : 0)) return; tresCoup(S, o, h, k, 1); });
}
function tresCoup(S, g, o, k, back) {
  const it = TREAS[k]; const c = pickActor(S, g.id, 'ehrgeiz'); if (!c) return; const hq = (S.hqb || []).find(h => h.orig === o.id && !h.lost); const df = hq ? hqDef(S, hq, o.id) : 1.2;
  const p = clamp(0.42 + (strength(g) / Math.max(1, strength(o)) - 1) * 0.12 - (df - 1.3) * 0.35 + c.rep / 1200 + (back ? 0.1 : 0), 0.12, 0.8);
  if (rnd(S) < p) {
    tresMove(S, k, g.id, back ? null : c.id); repAdd(S, c, back ? 40 : 55, back ? 'Schatz zurückgeholt' : 'Schatzraub'); g.respect = clamp(g.respect + (back ? 6 : 8), 0, 100); o.respect = clamp(o.respect - 6, 0, 100);
    bio(S, c, (back ? 'Holt den Gang-Schatz zurück: ' : 'Raubt den Gang-Schatz der ' + gname(o.id) + ': ') + it.name + '.');
    S.rel[o.id][g.id].op = clamp(S.rel[o.id][g.id].op - (back ? 15 : 35), -100, 100);
    if (!back) { grv(S, o.id, g.id, 'schatz', 'Geraubter Gang-Schatz: ' + it.name, 40); addTen(S, o.id, g.id, 28); }
    else { grv(S, o.id, g.id, 'schatz', 'Rückholung: ' + it.name, 12); addTen(S, o.id, g.id, 8); }
    log(S, { text: back ? 'Zurückgeholt: „' + c.nick + '“ (' + gname(g.id) + ') holt ' + it.name + ' aus dem Versteck der ' + gname(o.id) + ' zurück. Die ganze Crew feiert.' : 'Schatzraub! „' + c.nick + '“ (' + gname(g.id) + ') stiehlt ' + it.name + ' aus dem Versteck der ' + gname(o.id) + '. ' + it.d,
      story: back ? undefined : 'Für die ' + gname(o.id) + ' ist das schlimmer als ein verlorener Block: Ihr Heiligtum steht jetzt als Trophäe bei den ' + gname(g.id) + '. Auf der Straße fragen alle nur noch eines: Wann holen sie es sich zurück?',
      type: 'besitz', color: it.col, gangs: [g.id, o.id], cid: c.id, big: !back, title: back ? undefined : 'Schatzraub', head: back ? undefined : 'Schatz-Coup gegen die ' + gname(o.id) + ': ' + it.name + ' gestohlen', chaos: back ? 3 : 8, prio: 2 });
    S.stats.tresRob = (S.stats.tresRob || 0) + (back ? 0 : 1); S.stats.tresBack = (S.stats.tresBack || 0) + (back ? 1 : 0);
  } else {
    const r = rnd(S); if (r < 0.35) jail(S, c, ri(S, 20, 60), 'Einbruch'); else if (r < 0.75) injure(S, c, ri(S, 4, 12), 'Beim Einbruch verletzt'); bio(S, c, 'Scheitert beim Versuch, ' + it.name + ' zu ' + (back ? 'retten' : 'stehlen') + '.');
    grv(S, o.id, g.id, back ? 'schatz' : 'lux', 'Einbruch ins Hauptquartier der ' + gname(o.id), 14); addTen(S, o.id, g.id, 10);
    log(S, { text: 'Gescheiterter Coup: „' + c.nick + '“ (' + gname(g.id) + ') wird beim Versuch erwischt, ' + it.name + (back ? ' zurückzuholen' : ' der ' + gname(o.id) + ' zu stehlen') + '.', type: 'besitz', color: '#ff8a3d', gangs: [g.id, o.id], cid: c.id, prio: 1 });
  }
}
// --- Beute: geraubte Luxusgüter bleiben sichtbar beim Dieb und können zurückgeholt werden ---
function lootDaily(S) {
  chars(S).forEach(t => { if (!t.hot || !t.hot.length || t.st === 'tot') { if (t.hot && t.st === 'tot') t.hot = []; return; }
    t.hot = t.hot.filter(h => S.day - h.d < 160);
    t.hot.slice().forEach(h => { const fg = S.gangs[h.fg]; if (!fg || !fg.alive || fg.id === t.gang || t.gang == null || t.gang < 0 /* v2.3: kein „({g-1})“ bei Ganglosen */ || t.st !== 'frei' || rnd(S) > 0.01 + (S.rel[h.fg][t.gang] && S.rel[h.fg][t.gang].op < -40 ? 0.008 : 0)) return;
      const ow = S.ch[h.from]; const c = ow && ow.st === 'frei' && ow.gang === h.fg ? ow : pickActor(S, h.fg); if (!c) return; const it = CATALOG[h.k];
      if (rnd(S) < 0.5 + (c.rep - t.rep) / 700) { t.hot.splice(t.hot.indexOf(h), 1); const back = ow && ow.st !== 'tot' && ow.gang === h.fg ? ow : c;
        const cur = back.items.findIndex(x => CATALOG[x].cat === it.cat); if (cur < 0 || CATALOG[back.items[cur]].price < it.price) { if (cur >= 0) back.items.splice(cur, 1); back.items.push(h.k); iget(S, back, h.k, 'Zurückerobert'); } else cm(S, back, Math.round(it.price * 0.5), 'Hehlerei: ' + it.name);
        repAdd(S, c, 12, 'Beute zurückgeholt'); bio(S, c, 'Holt sich ' + it.name + ' von „' + t.nick + '“ zurück.'); bio(S, t, 'Verliert die Beute: ' + it.name + '.'); if (rnd(S) < 0.4) injure(S, t, ri(S, 2, 6), 'Beim Kampf um die Beute verletzt');
        log(S, { text: '„' + c.nick + '“ (' + gname(c.gang) + ') holt sich ' + it.name + ' von „' + t.nick + '“ (' + gname(t.gang) + ') zurück' + (back !== c ? ' – für „' + back.nick + '“' : '') + '.', type: 'besitz', color: it.col, gangs: [c.gang, t.gang], cid: c.id, prio: 1 });
        grv(S, t.gang, c.gang, 'raub', 'Abrechnung um ' + it.name, 6); addTen(S, t.gang, c.gang, 3);
      } else { injure(S, c, ri(S, 3, 8), 'Beim Racheversuch um die Beute verletzt'); bio(S, c, 'Scheitert beim Versuch, ' + it.name + ' zurückzuholen.'); grv(S, h.fg, t.gang, 'raub', 'Raub an „' + (ow ? ow.nick : '?') + '“ (' + it.name + ')', 8); addTen(S, h.fg, t.gang, 4); } }); });
}
// --- Tribut: Frieden kann vom Verlierer gekauft werden (Geld, Luxusgut, Schatz oder Gebiet) ---
function tribute(S, w, winner, loser) {
  const wg = S.gangs[winner], lg = S.gangs[loser]; if (!wg || !lg) return '';
  // geraubte Schätze und Beute des Siegers gehen immer zurück
  const parts = [];
  Object.keys(S.tres || {}).forEach(k => { const t = S.tres[k]; if (t.h === loser && t.o === winner) { tresMove(S, k, winner); parts.push(TREAS[k].name + ' zurück an die ' + gname(winner)); } });
  chars(S).forEach(c => { if (c.gang !== loser || !c.hot) return; c.hot = c.hot.filter(h => { if (h.fg !== winner) return true; const ow = S.ch[h.from]; if (ow && ow.st !== 'tot') { ow.items.push(h.k); iget(S, ow, h.k, 'Nach Kriegsende zurückgegeben'); } parts.push(CATALOG[h.k].name + ' zurückgegeben'); return false; }); });
  const opts = [];
  if (lg.money > 15000) opts.push('geld'); const lead0 = lead(S, lg); if (lead0 && lead0.items.some(k => CATALOG[k].cat !== 'haus' && CATALOG[k].price >= 20000)) opts.push('lux');
  if (tresOf(S, loser).some(k => S.tres[k].o === loser && !S.tres[k].pa)) opts.push('schatz'); if (owned(S, loser).some(c => neigh(S, c).some(n => n.owner === winner) && !(c.x === lg.hq[0] && c.y === lg.hq[1]))) opts.push('block', 'block');
  const kind = opts.length ? pick(S, opts) : null; let t = '';
  if (kind === 'geld') { const m = Math.round(Math.min(lg.money * 0.35, 250000) / 1000) * 1000; lg.money -= m; wg.money += m; t = m.toLocaleString('de-DE') + ' $ in bar'; }
  else if (kind === 'lux') { const k = lead0.items.filter(x => CATALOG[x].cat !== 'haus').reduce((a, b) => CATALOG[b].price > CATALOG[a].price ? b : a); lead0.items.splice(lead0.items.indexOf(k), 1); const wl = lead(S, wg); if (wl) { const cur = wl.items.findIndex(x => CATALOG[x].cat === CATALOG[k].cat); if (cur >= 0 && CATALOG[wl.items[cur]].price < CATALOG[k].price) wl.items.splice(cur, 1); if (cur < 0 || !wl.items.some(x => CATALOG[x].cat === CATALOG[k].cat)) { wl.items.push(k); iget(S, wl, k, 'Als Kriegstribut erhalten'); } bio(S, wl, 'Erhält als Tribut: ' + CATALOG[k].name + '.'); } bio(S, lead0, 'Muss als Tribut abgeben: ' + CATALOG[k].name + '.'); t = CATALOG[k].name + ' ' + (lead0.sex === 'w' ? 'der Anführerin' : 'des Anführers'); }
  else if (kind === 'schatz') { const k = pick(S, tresOf(S, loser).filter(x => S.tres[x].o === loser && !S.tres[x].pa)); if (!k) { t = ''; } else { tresMove(S, k, winner); t = 'der Gang-Schatz ' + TREAS[k].name; grv(S, loser, winner, 'schatz', 'Erpresster Gang-Schatz: ' + TREAS[k].name, 25); } }
  else if (kind === 'block') { const cs = owned(S, loser).filter(c => neigh(S, c).some(n => n.owner === winner) && !(c.x === lg.hq[0] && c.y === lg.hq[1])).slice(0, ri(S, 1, 2)); cs.forEach(c => { c.owner = winner; if (w) { wL(w, loser).blocks++; wL(w, winner).gain++; } }); t = cs.map(c => cellName(c)).join(' und '); }
  if (t) parts.unshift(t); S.stats.trib = S.stats.trib || {}; if (kind) S.stats.trib[kind] = (S.stats.trib[kind] || 0) + 1;
  if (w) w.trib = parts.join(', ');
  return parts.join(', ');
}
function buyPeace(S, w) {
  const sA = sideScore(S, w, 'A'), sB = sideScore(S, w, 'B'); if (Math.abs(sA - sB) < 4) return false; const winner = sA > sB ? w.a : w.b, loser = winner === w.a ? w.b : w.a;
  if ((w.weary[loser] || 0) < 45 || rnd(S) > 0.05) return false; const wg = S.gangs[winner]; if (rnd(S) > 0.35 + T(wg).gier / 200 - T(wg).grausam / 400) return false;
  const tr = tribute(S, w, winner, loser); S.stats.peaceBought = (S.stats.peaceBought || 0) + 1;
  log(S, { text: 'Frieden gekauft: Die ' + gname(loser) + ' bieten den ' + gname(winner) + ' Tribut an – ' + (tr || 'eine Geste der Unterwerfung') + '. Das Angebot wird angenommen.', type: 'verhandlung', color: '#ffc23d', gangs: [winner, loser], war: w.id, prio: 2, cid: (bossOf(S, loser) || {}).id });
  endWar(S, w, 'Frieden', winner, loser, { tribDone: tr || 'Unterwerfung' }); return true;
}
// --- Überraschung 1: Die Nachtauktion im Pfandhaus ---
const AUCTION = [
  { k: 'a_herz', name: 'Diamant „Herz von Neon City“', price: 180000, rep: 14, d: 'Achtzig Karat, angeblich aus einem Juweliercoup von 1987.' },
  { k: 'a_revolver', name: 'Revolver des legendären „Onkel Paul“', price: 90000, rep: 10, d: 'Mit sechs Kerben im Griff. Jede hat einen Namen.' },
  { k: 'a_lambo', name: 'Prototyp-Sportwagen „Nachtfalke“', price: 260000, rep: 18, d: 'Einziges Exemplar. Der Hersteller bestreitet, dass es ihn gibt.' },
  { k: 'a_buch', name: 'Das rote Buch des Polizeipräsidenten', price: 120000, rep: 9, d: 'Wer bekam wann wie viel? Alles steht drin.' },
  { k: 'a_ei', name: 'Goldenes Schachspiel der Zarenfamilie', price: 210000, rep: 15, d: 'Zweiunddreißig Figuren aus Gold, die Dame aus Rubin.' },
  { k: 'a_gitarre', name: 'Gitarre eines toten Rockstars', price: 70000, rep: 8, d: 'Mit einem Einschussloch im Korpus. Echt.' },
  { k: 'a_pferd', name: 'Champion-Rennpferd „Schwarzer Prinz“', price: 160000, rep: 12, d: 'Gewann dreimal das Derby, zweimal davon ehrlich.' },
  { k: 'a_uhr', name: 'Taschenuhr des Gründers der Stadt', price: 60000, rep: 7, d: 'Sie steht still auf 23:59 – seit hundert Jahren.' }];
function auctionDaily(S) { /* v0.9 t45u: Pfandhaus-Los läuft mit der Nachtauktion über den Event-Kalender */ }
function auctionRun(S, forced) { S.auc = S.auc || { next: 18 + ri(S, 0, 8), hist: [] }; if (forced) S.auc.next = Math.max(S.auc.next, S.day + 14);
  const left = AUCTION.filter(a => !S.auc.hist.some(h => h.k === a.k)); const lot = left.length ? pick(S, left) : null; if (!lot) return 'Das Pfandhaus hat nichts mehr anzubieten.';
  const bids = alive(S).map(g => { const top = lead(S, g); if (!top || top.st !== 'frei') return null; const cap = Math.min(g.money * 0.45, lot.price * (0.7 + T(g).gier / 120 + T(g).ehrgeiz / 200)); return cap >= lot.price * 0.55 ? { g, v: Math.round(cap * rr(S, 0.75, 1) / 1000) * 1000 } : null; }).filter(Boolean).sort((a, b) => b.v - a.v);
  const pl = placeIn(S, 'Bahnhofsviertel');
  if (bids.length < 2) { S.auc.hist.push({ k: lot.k, d: S.day, w: null, p: 0 }); log(S, { text: 'Nachtauktion ' + pl + ': ' + lot.name + ' findet keinen Käufer. Der Auktionator lächelt nur.', type: 'luxus', color: '#ffc23d', prio: 1 }); return 'Niemand hatte genug Geld – ' + lot.name + ' bleibt im Pfandhaus.'; }
  const w = bids[0], s = bids[1]; const price = Math.max(Math.round(lot.price * 0.55 / 1000) * 1000, s.v + 1000); w.g.money -= price; led(S, w.g, 'Auktion · Zuschlag', -price); const L = lead(S, w.g);
  L.auc = (L.auc || []).concat([lot.k]); repAdd(S, L, lot.rep * 2, 'Auktion'); w.g.respect = clamp(w.g.respect + lot.rep * 0.4, 0, 100); bio(S, L, 'Ersteigert auf der Nachtauktion: ' + lot.name + ' (' + price.toLocaleString('de-DE') + ' $).');
  S.auc.hist.push({ k: lot.k, d: S.day, w: w.g.id, p: price, cid: L.id }); if (S.auc.hist.length > 20) S.auc.hist.shift(); S.stats.auctions = (S.stats.auctions || 0) + 1;
  const close = s.v >= price * 0.9; if (close) { grv(S, s.g.id, w.g.id, 'auktion', 'Streit um die Auktion (' + lot.name + ')', 14); addTen(S, s.g.id, w.g.id, 10); S.rel[s.g.id][w.g.id].op = clamp(S.rel[s.g.id][w.g.id].op - 12, -100, 100); }
  log(S, { text: 'Nachtauktion ' + pl + ': ' + (L.sex === 'w' ? 'Die Anführerin' : 'Der Anführer') + ' der ' + gname(w.g.id) + ' ersteigert ' + lot.name + ' für ' + price.toLocaleString('de-DE') + ' $' + (close ? ' – die ' + gname(s.g.id) + ' unterliegen knapp und verlassen wütend den Saal' : '') + '. ' + lot.d, type: 'luxus', color: '#ffc23d', gangs: [w.g.id, s.g.id], cid: L.id, prio: 2 });
  return lot.name + ' geht für ' + price.toLocaleString('de-DE') + ' $ an die ' + gname(w.g.id) + '.';
}
// --- Überraschung 2: Pink-Slip-Rennen – der Verlierer gibt sein Auto ab ---
function pinkDaily(S) { if (!U2.AUTO_RENNEN) return; /* Update 2 (Punkt 12): Pink-Slip-Duelle nur noch als Paten-Veranstaltung */
  if (S.day % 9 !== 4 || rnd(S) > 0.7) return; if (S.evs && S.evs.td === S.day) return; /* v0.9: kein Duell am Event-Tag */
  /* Bugfix 1: Ein heute erst erworbener Wagen (gekauft, getauscht, geschenkt, geklaut) steht nicht im selben Tick als Pink-Slip-Einsatz bereit */
  const fresh = (c, k) => { const io = c.rec && c.rec.io && c.rec.io[k]; return !!(io && io.d === S.day); };
  const pinkCar = c => c.items.filter(k => CATALOG[k] && CATALOG[k].cat === 'auto' && !fresh(c, k)).sort((x, y) => CATALOG[y].spd - CATALOG[x].spd)[0] || null;
  const drivers = chars(S).filter(c => c.gang >= 0 && c.st === 'frei' && c.items.some(k => CATALOG[k] && CATALOG[k].cat === 'auto' && CATALOG[k].spd >= 50 && !fresh(c, k)) && S.gangs[c.gang] && S.gangs[c.gang].alive); if (drivers.length < 2) return;
  const a = pick(S, drivers); const rivals = drivers.filter(x => x.gang !== a.gang); if (!rivals.length) return; const b = pick(S, rivals);
  pinkRace(S, { c: a, k: pinkCar(a) }, { c: b, k: pinkCar(b) });
}
const LOANER = 'leihwagen';
function bestCar(c) { return c.items.filter(k => CATALOG[k] && CATALOG[k].cat === 'auto').sort((x, y) => CATALOG[y].spd - CATALOG[x].spd)[0] || null; }
let LOANK = null; function loanerKey() { if (CATALOG[LOANER]) return LOANER; if (LOANK && CATALOG[LOANK]) return LOANK; /* v2.1 Perf: einmal suchen */ return (LOANK = loanerKey0()); }
function loanerKey0() { const cs = Object.keys(CATALOG).filter(k => CATALOG[k].cat === 'auto' && CATALOG[k].spd >= 60 && CATALOG[k].spd <= 82).sort((x, y) => CATALOG[x].price - CATALOG[y].price); return cs[0] || Object.keys(CATALOG).find(k => CATALOG[k].cat === 'auto'); }
// Wer fährt für die Gang? Bevorzugt das schnellste Auto, sonst ein Fahrer mit Leihwagen
// v0.9: Fahrer-Auswahl – Liste aller möglichen Fahrer einer Gang (Auto, Tempo); pinkPick nimmt den gewählten oder den besten
function drvB(c) { return c && c.rl === 'fahrer' ? 10 + 5 * (c.rr || 0) : 0; }
function pinkSp(x) { return (x.loan ? CATALOG[x.k].spd : carSpdK(x.c, x.k)) + x.c.tr.ehrgeiz / 4 + drvB(x.c); }
function pinkList(S, gid) {
  const cs = chars(S).filter(c => c.gang === gid && c.st === 'frei' && c.role !== 'boss');
  const L = cs.map(c => { const k = bestCar(c); return k && CATALOG[k].spd >= 50 ? { c, k, loan: 0 } : { c, k: loanerKey(), loan: 1 }; });
  L.forEach(x => x.sp = Math.round(pinkSp(x))); return L.sort((x, y) => (x.loan - y.loan) || (y.sp - x.sp)).slice(0, 8);
}
function pinkPick(S, gid, cid) {
  if (cid != null) { const c = S.ch[cid]; if (c && c.gang === gid && c.st === 'frei' && c.role !== 'boss') { const k = bestCar(c); return k && CATALOG[k].spd >= 50 ? { c, k, loan: 0 } : { c, k: loanerKey(), loan: 1 }; } }
  const L = pinkList(S, gid); return L.length ? { c: L[0].c, k: L[0].k, loan: L[0].loan } : null;
}
function pinkPreview(S, ga, gb, ca, cb) { if (ga == null || gb == null || ga === gb) return null; const A = pinkPick(S, ga, ca), B = pinkPick(S, gb, cb); if (!A || !B) return { A, B };
  const va = pinkSp(A), vb = pinkSp(B); return { A, B, pa: clamp(0.5 + (va - vb) / 90, 0.05, 0.95) }; }
function pinkChance(a, b) { return clamp(0.5 + (pinkSp(a) - pinkSp(b)) / 90, 0.05, 0.95); }
function pinkRace(S, A, B, forced) {
  const a = A.c, b = B.c; const ca = A.k, cb = B.k; const CA = CATALOG[ca], CB = CATALOG[cb];
  const q = pick(S, ['Neon-Meile', 'Hafenviertel', 'Industriegürtel', 'Finanzviertel', 'Strandpromenade']); const pl = placeIn(S, q);
  const va = (A.loan ? CA.spd : carSpdK(a, ca)) + a.tr.ehrgeiz / 4 + drvB(a) + rnd(S) * 45, vb = (B.loan ? CB.spd : carSpdK(b, cb)) + b.tr.ehrgeiz / 4 + drvB(b) + rnd(S) * 45;
  const aw = va >= vb; const win = aw ? a : b, los = aw ? b : a; win.pinkW = (win.pinkW || 0) + (win.rl === 'fahrer' ? 0 : 1); rpAdd(win, win.rl === 'fahrer' ? 3 : 1); const W = aw ? A : B, L = aw ? B : A; const wk = W.k, lk = L.k;
  const cheat = rnd(S) < 0.18 + win.tr.gier / 600; let stake = '';
  if (L.loan) { // Leihwagen geht zurück, die Gang des Verlierers zahlt bar
    const lg = S.gangs[los.gang]; const m = Math.min(Math.round(CATALOG[wk].price * 0.5 / 1000) * 1000, Math.max(0, Math.round(lg.money * 0.5))); lg.money -= m; S.gangs[win.gang].money += m; stake = ' Der Leihwagen geht zurück, die ' + gname(los.gang) + ' zahlen ' + m.toLocaleString('de-DE') + ' $ Wetteinsatz.';
  } else {
    // v0.9: Der gewonnene Wagen wechselt IMMER den Besitzer – beim Verlierer weg, beim Gewinner in der Garage
    const li = los.items.indexOf(lk); if (li >= 0) los.items.splice(li, 1); win.items.push(lk); carMove(S, los, win, lk, 1); iget(S, win, lk, 'Gewonnen im Pink-Slip-Rennen gegen „' + los.nick + '“'); (win.won = win.won || []).push({ k: lk, from: los.id, d: S.day }); (los.lostCar = los.lostCar || []).push({ k: lk, to: win.id, d: S.day });
    if (win.items.length > 9) { const cheap = win.items.filter(x => x !== lk && CATALOG[x].cat === 'auto').sort((x, y) => CATALOG[x].price - CATALOG[y].price)[0]; if (cheap) { win.items.splice(win.items.indexOf(cheap), 1); win.money += Math.round(CATALOG[cheap].price * 0.4); } }
    stake = W.loan ? ' Den Leihwagen gibt „' + win.nick + '“ zurück – und fährt im ' + CATALOG[lk].name + ' nach Hause.' : '';
  }
  repAdd(S, win, forced ? 18 : 14, 'Pink-Slip-Rennen'); los.rep = Math.max(0, los.rep - 6); bio(S, win, 'Gewinnt ein Pink-Slip-Rennen ' + pl + (L.loan ? '.' : ' und kassiert ' + CATALOG[lk].name + ' von „' + los.nick + '“.')); bio(S, los, 'Verliert beim Pink-Slip-Rennen ' + pl + (L.loan ? ' – im Leihwagen.' : ' das eigene Auto: ' + CATALOG[lk].name + '.'));
  S.stats.pink = (S.stats.pink || 0) + 1;
  if (cheat) { grv(S, los.gang, win.gang, 'rennen', 'Betrug beim Pink-Slip-Rennen ' + pl, 16); addTen(S, los.gang, win.gang, 12); S.rel[los.gang][win.gang].op = clamp(S.rel[los.gang][win.gang].op - 10, -100, 100); }
  const nm = (x, X) => '„' + x.nick + '“ (' + gname(x.gang) + ', ' + (X.loan ? 'Leihwagen ' : '') + CATALOG[X.k].name + ')';
  log(S, { text: (forced ? 'Angesetztes ' : '') + 'Pink-Slip-Rennen ' + pl + ': ' + nm(win, W) + ' schlägt ' + nm(los, L) + (L.loan || W.loan ? '.' : ' – und fährt mit beiden Autos nach Hause.') + stake + (cheat ? ' Die ' + gname(los.gang) + ' schwören, die Ampel war manipuliert.' : ''), type: 'luxus', color: CATALOG[lk].col, gangs: [win.gang, los.gang], cid: win.id, prio: forced ? 2 : 1, big: !!forced, title: forced ? 'Pink-Slip-Rennen' : undefined, head: forced ? '„' + win.nick + '“ gewinnt das Pink-Slip-Rennen ' + pl : undefined, story: forced ? 'Eine gesperrte Straße, zwei Motoren, die ganze Unterwelt am Rand. Wer verliert, geht zu Fuß nach Hause.' : undefined });
  return { win, los, cheat };
}
// --- Überraschung 3: Die Gala der Unterwelt – wer zeigt den größten Luxus? ---
function galaDaily(S) { /* v0.9 t45u: Gala läuft über den Event-Kalender (REVT gala) */ }
function galaRun(S, forced) { S.gala = S.gala || { next: 40 + ri(S, 0, 10), hist: [] }; if (forced) S.gala.next = Math.max(S.gala.next, S.day + 25);
  const sc = alive(S).map(g => ({ g, v: prestigeOf(S, g) + tresOf(S, g.id).length * 18 + g.respect / 4 + rnd(S) * 20 })).sort((a, b) => b.v - a.v); if (sc.length < 3) return null;
  const W0 = sc[0].g, L0 = sc[sc.length - 1].g, S2 = sc[1].g; const pl = pick(S, ['im Grand Hotel „Aurora“', 'auf der Yacht „Dolce Notte“', 'in der Oper am Fluss', 'im Ballsaal des Casinos „Goldene 7“']);
  W0.respect = clamp(W0.respect + 8, 0, 100); L0.respect = clamp(L0.respect - 4, 0, 100); const wl = lead(S, W0); if (wl) { repAdd(S, wl, 25, 'Gala'); bio(S, wl, 'Glänzt auf der Gala der Unterwelt ' + pl + '.'); }
  const spott = rnd(S) < 0.6; if (spott) { grv(S, L0.id, W0.id, 'gala', 'Blamage auf der Gala der Unterwelt', 12); addTen(S, L0.id, W0.id, 9); }
  grv(S, S2.id, W0.id, 'beleid', 'Spott auf der Gala der Unterwelt', 6); addTen(S, S2.id, W0.id, 4);
  S.gala.hist.push({ d: S.day, w: W0.id, l: L0.id }); if (S.gala.hist.length > 10) S.gala.hist.shift(); S.stats.galas = (S.stats.galas || 0) + 1;
  log(S, { text: 'Gala der Unterwelt ' + pl + ': Die ' + gname(W0.id) + ' stellen alle in den Schatten – Schmuck, Wagen, Schätze. Die ' + gname(L0.id) + ' kommen im Taxi' + (spott ? ' und werden ausgelacht' : '') + '.', story: 'Einmal im Jahr zeigt die Unterwelt, was sie hat. Wer hier glänzt, bekommt Respekt; wer sich blamiert, vergisst es nie.', type: 'luxus', color: '#ffc23d', gangs: [W0.id, L0.id], cid: wl ? wl.id : null, big: true, title: 'Gala der Unterwelt', prio: 2 });
  return { w: W0, l: L0 };
}
// --- Zwischenfälle zwischen verfeindeten Gangs: Schulden, Frauen & Familie, geplatzte Deals, Revier, Ehre ---
const INCID = {
  schuld: [X => '„' + X.a.nick + '“ (' + X.A + ') schuldet den ' + X.B + ' ' + X.n + '.000 $ aus einem Pokerabend – und lässt die Frist verstreichen.', X => 'Ein Kredit der ' + X.B + ' an „' + X.a.nick + '“ (' + X.A + ') ist seit Wochen fällig. Die Zinsen steigen, die Geduld sinkt.', X => 'Die ' + X.A + ' zahlen eine vereinbarte Ablöse an die ' + X.B + ' nicht. „Später“, heißt es.'],
  familie: [X => '„' + X.a.nick + '“ (' + X.A + ') wird mit der Schwester von „' + X.b.nick + '“ (' + X.B + ') gesehen. Deren Familie tobt.', X => 'Die Verlobung zwischen „' + X.a.nick + '“ (' + X.A + ') und der Cousine von „' + X.b.nick + '“ (' + X.B + ') platzt – vor der ganzen Hochzeitsgesellschaft.', X => '„' + X.a.nick + '“ (' + X.A + ') beleidigt auf einer Taufe die Mutter von „' + X.b.nick + '“ (' + X.B + ').', X => 'Eine Affäre fliegt auf: Die Frau von „' + X.b.nick + '“ (' + X.B + ') und „' + X.a.nick + '“ (' + X.A + ').'],
  deal: [X => 'Ein Deal zwischen ' + X.A + ' und ' + X.B + ' platzt: In den Kisten ist Mehl statt Ware. „' + X.a.nick + '“ schwört, er wusste nichts.', X => 'Die ' + X.A + ' lassen eine Lieferung für die ' + X.B + ' am Hafen stehen. Der Zoll freut sich.', X => 'Geplatzter Waffendeal: Die ' + X.A + ' zahlen nur die Hälfte. „Mängel“, sagen sie.'],
  revier: [X => 'Revierverletzung: „' + X.a.nick + '“ (' + X.A + ') kassiert Schutzgeld in einer Straße der ' + X.B + '.', X => 'Die ' + X.A + ' eröffnen einen Spielautomaten-Laden mitten im Revier der ' + X.B + '.', X => 'Leute der ' + X.A + ' übermalen nachts alle Tags der ' + X.B + ' in einem ganzen Block.'],
  beleid: [X => '„' + X.a.nick + '“ (' + X.A + ') nennt den Anführer der ' + X.B + ' in einem Rap-Video „Teppichhändler“. Die Klicks explodieren.', X => 'Die ' + X.A + ' schicken den ' + X.B + ' einen Kranz mit der Schleife „Bald“.', X => '„' + X.a.nick + '“ (' + X.A + ') spuckt vor einem Treffpunkt der ' + X.B + ' auf den Boden. Alle haben es gesehen.'] };
const INC_L = { schuld: 'Offene Schulden', familie: 'Familienehre', deal: 'Geplatzter Deal', revier: 'Revierverletzung', beleid: 'Beleidigung' };
function incidentsDaily(S) { const al = alive(S);
  for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) { if (i === j) continue; const g = al[i], o = al[j]; const op = S.rel[g.id][o.id].op; if (op > -15 || warBetween(S, g.id, o.id) || rnd(S) > 0.0065) continue;
    const a = pickActor(S, g.id, 'gier'), b = pickActor(S, o.id); if (!a || !b) continue; const k = pick(S, Object.keys(INCID)); const n = ri(S, 5, 60);
    const X = { a, b, A: gname(g.id), B: gname(o.id), n }; const txt = pick(S, INCID[k])(X);
    grv(S, o.id, g.id, k, INC_L[k] + ' (' + (k === 'familie' ? '„' + b.nick + '“' : k === 'schuld' ? n + '.000 $' : '„' + a.nick + '“') + ')', 18); addTen(S, o.id, g.id, ri(S, 4, 8)); S.rel[o.id][g.id].op = clamp(op - 6, -100, 100);
    if (k === 'schuld') { o.debts = o.debts || []; o.debts.push({ by: g.id, amt: n * 1000, d: S.day }); }
    bio(S, a, txt.replace(/^„[^“]+“ \([^)]+\) /, '')); log(S, { text: txt, type: 'spannung', color: '#ff8a3d', gangs: [g.id, o.id], cid: a.id, prio: 1 }); S.stats.incid = (S.stats.incid || 0) + 1; } }
// --- Gelegenheiten: Vorschläge für Gott-Werkzeuge aus der aktuellen Lage ---
function toolHints(S) { const H = []; const al = alive(S); const N = g => gname(g.id); const add = (id, args, t, pr) => { if (PX) { if (id === 'untertauchen' || id === 'rennen') return; const m = PX.mapHint(S, { id, args, t, pr }); if (m) H.push(m); return; } const st = toolState(S, id); if (st.reason) return; H.push({ id, cat: st.tool.cat, args, t, pr }); };
  activeWars(S).filter(w => S.gangs[w.a].alive && S.gangs[w.b].alive).sort((x, y) => x.start - y.start).slice(0, 1).forEach(w => { const d = S.day - w.start; if (d >= 8) add('waffenstillstand', { gang: w.a, gang2: w.b }, w.name + ' tobt seit ' + d + ' Tagen – Waffenstillstand erzwingen?', 3); });
  let best = null; al.forEach(g => al.forEach(o => { if (g.id >= o.id || warBetween(S, g.id, o.id)) return; const t = tenOf(S, g.id, o.id); if (t >= 55 && (!best || t > best.t)) best = { g, o, t }; }));
  if (best) { add('pater', { gang: best.g.id, gang2: best.o.id }, 'Spannung ' + N(best.g) + ' – ' + N(best.o) + ' bei ' + Math.round(best.t) + ': Pater Benedikt schicken?', 2); add('oel', { gang: best.g.id, gang2: best.o.id }, N(best.g) + ' und ' + N(best.o) + ' stehen kurz vor dem Krieg (' + Math.round(best.t) + '). Ein Funke genügt …', 1); }
  const inm = {}; chars(S).forEach(c => { if (c.st === 'knast' && c.gang >= 0 && S.gangs[c.gang] && S.gangs[c.gang].alive) inm[c.gang] = (inm[c.gang] || 0) + 1; }); const ig = Object.keys(inm).sort((x, y) => inm[y] - inm[x])[0]; if (ig != null && inm[ig] >= 2) add('ausbruch', { gang: +ig }, inm[ig] + ' Mitglieder der ' + N(S.gangs[ig]) + ' sitzen ein – Ausbruch organisieren?', 1);
  const hot = {}; chars(S).forEach(c => { if (c.hot && c.hot.length && c.gang >= 0) hot[c.gang] = (hot[c.gang] || 0) + c.hot.length; }); const hg = Object.keys(hot).sort((x, y) => hot[y] - hot[x])[0]; if (hg != null && hot[hg] >= 2 && S.gangs[hg].alive) add('hehler', { gang: +hg }, 'Die ' + N(S.gangs[hg]) + ' horten ' + hot[hg] + ' Beutestücke – Hehlerring auffliegen lassen?', 1);
  Object.keys(S.tres || {}).some(k => { const t = S.tres[k]; if (t.h === t.o || !S.gangs[t.o] || !S.gangs[t.o].alive || !S.gangs[t.h] || !S.gangs[t.h].alive) return false; add('schatzraub', { gang: t.o, gang2: t.h }, 'Die ' + N(S.gangs[t.h]) + ' haben ' + TREAS[k].name + ' der ' + N(S.gangs[t.o]) + ' – Rückholung anstiften?', 2); return true; });
  al.some(g => { const debt = al.some(o => (o.debts || []).some(d => d.by === g.id)); if (debt || g.tribute) { add('schulden', { gang: g.id }, 'Die ' + N(g) + ' stehen in der Kreide – Schulden erlassen?', 1); return true; } return false; });
  const fast = al.map(g => ({ g, p: pinkPick(S, g.id) })).filter(x => x.p && !x.p.loan).sort((x, y) => CATALOG[y.p.k].spd - CATALOG[x.p.k].spd); if (fast.length >= 2) add('rennen', { gang: fast[0].g.id, gang2: fast[1].g.id }, '„' + fast[0].p.c.nick + '“ (' + CATALOG[fast[0].p.k].name + ') gegen „' + fast[1].p.c.nick + '“ (' + CATALOG[fast[1].p.k].name + ') – Rennen ansetzen?', 1);
  return H.sort((x, y) => y.pr - x.pr);
}
/* ===== v2.1: Autowelt – Tuning, Zustand & Oldtimer-Wertsteigerung, Autohändler/Schrottplatz, Nachtrennen, Autodiebstahl, Beschlagnahmung, Erbe =====
   Alle Boni bewusst moderat. Ticker/Log nur für auffällige Ereignisse, sonst nur Lebenslauf-Einträge. */
const TOP_GARAGE = false; /* v2.3: aus. TEST-Rekord „Teuerste Garage“ in der Ehrenhalle – auf false setzen, um ihn komplett zu entfernen (siehe PLAN.md / README) */
const TUNE_N = { m: 'Motor', f: 'Fahrwerk', o: 'Optik' }, TUNE_MAX = 3;
const CAR_USED_MAX = 10;
function isAuto(k) { return !!(CATALOG[k] && CATALOG[k].cat === 'auto'); }
function autosOf(c) { return (c.items || []).filter(isAuto); }
function isOldie(it) { return !!it && (it.cls === 'Oldtimer' || (it.bj && it.bj <= 1975 && it.cls !== 'Schrottkarre')); }
function cxGet(c, k) { return c && c.cx ? c.cx[k] || null : null; }
function cxOf(S, c, k) { const X = c.cx || (c.cx = {}); return X[k] || (X[k] = { d: S.day, z: 1, m: 0, f: 0, o: 0 }); }
function tuneSum(x) { return x ? (x.m || 0) + (x.f || 0) + (x.o || 0) : 0; }
/* Wert: Neupreis × Zustand × Tuning-Aufschlag × Oldtimer-Faktor (av, wird alle 5 Tage fortgeschrieben) */
function carValK(c, k) { const it = CATALOG[k]; if (!it) return 0; const x = cxGet(c, k); if (!x) return it.price; return Math.round(it.price * (x.z != null ? x.z : 1) * (1 + 0.08 * (x.m || 0) + 0.05 * (x.f || 0) + 0.05 * (x.o || 0)) * (x.av || 1)); }
function carSpdK(c, k) { const it = CATALOG[k]; if (!it) return 0; const x = cxGet(c, k); return Math.min(99, it.spd + (x ? 3 * (x.m || 0) + 2 * (x.f || 0) : 0)); }
function garVal(c) { return autosOf(c).reduce((s, k) => s + carValK(c, k), 0); }
function carMove(S, from, to, k, keep) { const x = from && from.cx ? from.cx[k] : null; if (from && from.cx) delete from.cx[k]; const X = to.cx || (to.cx = {}); X[k] = x && keep ? Object.assign({}, x) : { d: S.day, z: x ? x.z : 1, m: x ? x.m : 0, f: x ? x.f : 0, o: x ? x.o : 0, av: x && keep ? x.av : 1 }; if (!keep) X[k].d = S.day; return X[k]; }
/* Verkauf beim Autohändler (35 % vom Zeitwert) oder Schrottplatz (Zustand < 35 %: 5 % vom Neupreis) – gute Wagen landen auf dem Gebrauchtmarkt */
function carSell(S, c, k, why) { const it = CATALOG[k]; const x = cxGet(c, k); const z = x && x.z != null ? x.z : 1; let amt, scrap = z < 0.35 || it.price < 600;
  if (scrap) { amt = Math.round(it.price * 0.05); S.stats.scrap = (S.stats.scrap || 0) + 1; }
  else { amt = Math.round(carValK(c, k) * 0.35); usedAdd(S, k, x, c.id); S.stats.sold = (S.stats.sold || 0) + 1; }
  cm(S, c, amt, (scrap ? 'Schrottplatz: ' : 'Autohändler: ') + it.name); if (c.cx) delete c.cx[k]; return { amt, scrap }; }
function usedAdd(S, k, x, from) { const it = CATALOG[k]; if (!it || it.cheap) return; const U = S.used || (S.used = []); const z = Math.max(0.35, Math.min(0.95, (x && x.z != null ? x.z : 1) - 0.05));
  const t = x ? { m: x.m || 0, f: x.f || 0, o: x.o || 0 } : { m: 0, f: 0, o: 0 }; const p = Math.round(it.price * z * 0.6 * (1 + 0.06 * (t.m + t.f + t.o)) / 50) * 50;
  U.push(Object.assign({ k, z, p, d: S.day, from: from != null ? from : -1 }, t)); U.sort((a, b) => b.d - a.d); if (U.length > CAR_USED_MAX) U.length = CAR_USED_MAX; }
function usedStock(S) { if (rnd(S) > 0.12) return; const ks = luxKeys().filter(k => isAuto(k) && !CATALOG[k].cheap && CATALOG[k].price >= 2500 && CATALOG[k].price <= 60000); if (!ks.length) return; const k = pick(S, ks); usedAdd(S, k, { z: rr(S, 0.45, 0.85), m: rnd(S) < 0.25 ? 1 : 0, f: 0, o: 0 }, -1); }
/* Kauf vom Gebrauchtmarkt: eher etwas für Mitglieder mit wenig Geld */
function usedBuy(S, c, g) { const U = S.used; if (!U || !U.length || rateLock(S, c)) return false; const band = favBand(c); if (band > 1 || rnd(S) > (band === 0 ? 0.45 : 0.15)) return false;
  const cur = autosOf(c).reduce((m, k) => Math.max(m, carValK(c, k)), 0); const f = favOf(S, c); const budget = c.money * 0.85;
  const ok = U.filter(u => u.p <= budget && CATALOG[u.k].price * u.z > cur * 1.6 && u.from !== c.id); if (!ok.length) return false;
  const fav = ok.filter(u => carTags(u.k).includes(f)); if (!fav.length && rnd(S) < FAV_SAVE) return false; /* lieber auf das Lieblingsauto warten */ const u = (fav.length && rnd(S) < FAV_P ? fav : ok).sort((a, b) => b.p - a.p)[0]; U.splice(U.indexOf(u), 1); const it = CATALOG[u.k];
  autosOf(c).forEach(k => carSell(S, c, k)); c.items = c.items.filter(k => !isAuto(k)); cm(S, c, -u.p, 'Gebrauchtwagen: ' + it.name); c.items.push(u.k); iget(S, c, u.k, 'Gebraucht gekauft beim Autohändler'); const x = cxOf(S, c, u.k); x.d = S.day; x.z = u.z; x.m = u.m; x.f = u.f; x.o = u.o; x.used = 1;
  repAdd(S, c, Math.round(it.rep * 0.6), 'Statussymbol'); bio(S, c, 'Kauft beim Autohändler einen gebrauchten ' + it.name + ' (' + (u.z >= 0.85 ? 'fast wie neu' : u.z >= 0.65 ? 'gut erhalten' : u.z >= 0.45 ? 'gebraucht' : 'ziemlich abgerockt') + ') für ' + u.p.toLocaleString('de-DE') + ' $.'); S.stats.used = (S.stats.used || 0) + 1; return true; }
/* Nachtrennen: selten, mehrere Gangs, Preisgeld + Wetten; Ticker nur bei hohen Summen oder Überraschungssieg */
function nightRace(S, forced) { const al = alive(S); if (al.length < 3) return null;
  const field = []; shuffleS(S, al.slice()).forEach(g => { if (field.length >= 6) return; let best = null, bs = -1; chars(S).forEach(c => { if (c.gang !== g.id || c.st !== 'frei' || c.role === 'boss') return; autosOf(c).forEach(k => { const sp = carSpdK(c, k); if (sp < 55) return; const v = sp + drvB(c); if (v > bs) { bs = v; best = { c, k, sp }; } }); }); if (best) field.push(best); });
  if (field.length < 3) return null; const q = pick(S, ['Neon-Meile', 'Hafenviertel', 'Industriegürtel', 'Finanzviertel', 'Strandpromenade', 'Glutwüste']); const pl = placeIn(S, q);
  field.forEach(x => { x.sc = x.sp + drvB(x.c) + x.c.tr.ehrgeiz / 5 + rnd(S) * 30; }); field.sort((a, b) => b.sc - a.sc); const W = field[0]; const slow = field.every(x => x.sp >= W.sp);
  const entry = 2000; let pot = 4000 * field.length; field.forEach(x => { const pay = Math.min(entry, Math.max(0, x.c.money)); cm(S, x.c, -pay, 'Startgeld Nachtrennen'); pot += pay; });
  let bets = 0; const wg = S.gangs[W.c.gang]; field.forEach(x => { const g = S.gangs[x.c.gang]; const b = Math.max(0, Math.min(15000, Math.round(g.money * 0.02 / 100) * 100)); if (!b) return; g.money -= b; led(S, g, 'Wetteinsatz Nachtrennen', -b); bets += b; });
  cm(S, W.c, pot, 'Preisgeld Nachtrennen'); if (bets) { wg.money += bets; led(S, wg, 'Wettgewinn Nachtrennen', bets); } repAdd(S, W.c, 6, 'Nachtrennen'); rpAdd(W.c, W.c.rl === 'fahrer' ? 2 : 0.5); wg.respect = clamp(wg.respect + 1, 0, 100); W.c.nrW = (W.c.nrW || 0) + 1;
  let crash = null; if (rnd(S) < 0.1) { crash = field[1 + Math.floor(rnd(S) * (field.length - 1))]; const x = cxOf(S, crash.c, crash.k); x.z = Math.max(0.2, (x.z != null ? x.z : 1) - 0.25); bio(S, crash.c, 'Setzt beim Nachtrennen ' + pl + ' den ' + CATALOG[crash.k].name + ' in die Leitplanke.'); }
  field.forEach((x, i) => { if (x !== W && x !== crash) bio(S, x.c, 'Wird beim Nachtrennen ' + pl + ' ' + (i + 1) + '. im ' + CATALOG[x.k].name + '.'); });
  bio(S, W.c, 'Gewinnt das Nachtrennen ' + pl + ' im ' + CATALOG[W.k].name + ' – ' + pot.toLocaleString('de-DE') + ' $ Preisgeld.');
  const R = { d: S.day, pl, pot, bets, win: W.c.id, f: field.map(x => ({ c: x.c.id, g: x.c.gang, k: x.k, sp: x.sp })), crash: crash ? crash.c.id : null, up: slow && field.length >= 4 ? 1 : 0 };
  const NR = S.nraces || (S.nraces = []); NR.push(R); if (NR.length > 12) NR.shift(); S.stats.nrace = (S.stats.nrace || 0) + 1;
  const notable = forced || pot + bets >= 45000 || R.up || CATALOG[W.k].price >= 250000; R.big = notable ? 1 : 0;
  if (notable) log(S, { text: 'Nachtrennen ' + pl + ': „' + W.c.nick + '“ (' + gname(W.c.gang) + ') gewinnt im ' + CATALOG[W.k].name + ' gegen ' + (field.length - 1) + ' Gegner' + (R.up ? ' – mit dem langsamsten Wagen im Feld' : '') + '. Preisgeld ' + pot.toLocaleString('de-DE') + ' $' + (bets ? ', die ' + gname(W.c.gang) + ' kassieren ' + bets.toLocaleString('de-DE') + ' $ an Wetten' : '') + '.', type: 'luxus', color: CATALOG[W.k].col, gangs: field.map(x => x.c.gang), cid: W.c.id, title: 'Nachtrennen' });
  return R; }
function shuffleS(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* Autodiebstahl: selten; Groll zwischen den Gangs, auch wenn es schiefgeht */
function carTheft(S) { const th = chars(S).filter(c => c.gang >= 0 && c.st === 'frei' && c.role === 'mitglied' && c.tr.gier >= 55 && S.gangs[c.gang] && S.gangs[c.gang].alive); if (!th.length) return null; const t = pick(S, th);
  const vs = chars(S).filter(c => c.gang >= 0 && c.gang !== t.gang && c.st === 'frei' && S.gangs[c.gang] && S.gangs[c.gang].alive && autosOf(c).some(k => carValK(c, k) >= 15000)); if (!vs.length) return null; const v = pick(S, vs);
  const k = autosOf(v).sort((a, b) => carValK(v, b) - carValK(v, a))[0]; const it = CATALOG[k]; const val = carValK(v, k); const ok = rnd(S) < 0.42 + (t.rl === 'fahrer' ? 0.15 : 0); S.stats.theft = (S.stats.theft || 0) + 1;
  if (ok) { v.items.splice(v.items.indexOf(k), 1); const mine = autosOf(t); const best = mine.reduce((m, x) => Math.max(m, carValK(t, x)), 0);
    if (val > best * 1.2 && !rateLock(S, t)) { mine.forEach(x => carSell(S, t, x)); t.items = t.items.filter(x => !isAuto(x)); t.items.push(k); iget(S, t, k, 'Geklaut von „' + v.nick + '“ (' + gname(v.gang) + ')'); const x = carMove(S, v, t, k, 1); x.stolen = v.gang; x.d = S.day; bio(S, t, 'Klaut „' + v.nick + '“ (' + gname(v.gang) + ') den ' + it.name + ' und behält ihn.'); }
    else { if (v.cx) delete v.cx[k]; const h = Math.round(val * 0.2); cm(S, t, h, 'Hehler: ' + it.name); bio(S, t, 'Klaut „' + v.nick + '“ (' + gname(v.gang) + ') den ' + it.name + ' und verkauft ihn für ' + h.toLocaleString('de-DE') + ' $ an einen Hehler.'); }
    bio(S, v, 'Der ' + it.name + ' ist weg – geklaut, alle Spuren führen zu den ' + gname(t.gang) + '.'); S.stats.theftOk = (S.stats.theftOk || 0) + 1;
    grv(S, v.gang, t.gang, 'lux', 'Autodiebstahl: „' + v.nick + '“ verliert ' + it.name, val >= 80000 ? 14 : 8);
    if (val >= 60000) log(S, { text: 'Autodiebstahl: „' + t.nick + '“ (' + gname(t.gang) + ') klaut „' + v.nick + '“ (' + gname(v.gang) + ') den ' + it.name + ' – Wert ' + val.toLocaleString('de-DE') + ' $. Die ' + gname(v.gang) + ' sinnen auf Rache.', type: 'luxus', color: it.col, gangs: [t.gang, v.gang], cid: t.id, title: 'Autodiebstahl' });
  } else { bio(S, t, 'Wird beim Versuch erwischt, „' + v.nick + '“ (' + gname(v.gang) + ') den ' + it.name + ' zu klauen.'); bio(S, v, 'Erwischt jemanden von den ' + gname(t.gang) + ' an ' + (v.sex === 'w' ? 'ihrem' : 'seinem') + ' ' + it.name + '.'); grv(S, v.gang, t.gang, 'lux', 'Versuchter Autodiebstahl an „' + v.nick + '“', 5); if (rnd(S) < 0.3) jail(S, t, ri(S, 8, 20), 'Autodiebstahl'); }
  return { t, v, k, ok }; }
/* Polizei beschlagnahmt: bevorzugt gestohlene oder sehr teure Wagen heißer Gangs */
function carSeize(S) { const L = []; chars(S).forEach(c => { if (c.gang < 0 || c.st !== 'frei') return; const g = S.gangs[c.gang]; if (!g || !g.alive || g.heat < 45) return; autosOf(c).forEach(k => { const x = cxGet(c, k); const st = x && x.stolen != null; if (!st && x && x.d != null && S.day - x.d > 365) return; /* Update 3: seit über einem Jahr sauber im Besitz → kein Geldwäsche-Verdacht mehr */ if (st || CATALOG[k].price >= 60000) L.push({ c, k, w: st ? 3 : 1 }); }); }); if (!L.length) return null;
  let tot = 0; L.forEach(x => tot += x.w); let r = rnd(S) * tot, s = L[0]; for (const x of L) { r -= x.w; if (r <= 0) { s = x; break; } } const { c, k } = s; const it = CATALOG[k]; const x = cxGet(c, k); const stolen = x && x.stolen != null; const val = carValK(c, k);
  c.items.splice(c.items.indexOf(k), 1); if (c.cx) delete c.cx[k]; const g = S.gangs[c.gang]; g.heat = clamp(g.heat - 2, 0, 100); S.stats.seize = (S.stats.seize || 0) + 1;
  bio(S, c, 'Die Polizei beschlagnahmt ' + (c.sex === 'w' ? 'ihren' : 'seinen') + ' ' + it.name + (stolen ? ' – der Wagen war als gestohlen gemeldet.' : ' – Herkunft des Geldes ungeklärt.'));
  if (stolen && S.gangs[x.stolen] && S.gangs[x.stolen].alive) { const og = S.gangs[x.stolen]; const o = chars(S).filter(z => z.gang === og.id && z.st === 'frei'); if (o.length) bio(S, pick(S, o), 'Erfährt, dass die Polizei den gestohlenen ' + it.name + ' bei den ' + gname(c.gang) + ' sichergestellt hat.'); }
  if (val >= 80000 || stolen) log(S, { text: 'Beschlagnahmung: Die Polizei stellt den ' + it.name + ' von „' + c.nick + '“ (' + gname(c.gang) + ') sicher' + (stolen ? ' – ein gestohlener Wagen der ' + gname(x.stolen) + '.' : ' – Wert ' + val.toLocaleString('de-DE') + ' $.'), type: 'polizei', color: '#3b82f6', gangs: [c.gang], cid: c.id, title: 'Beschlagnahmung' });
  return { c, k, stolen }; }
/* Erbe: Beim Tod erbt ein Gangmitglied (Familie zuerst) den wertvollsten Wagen */
function carInherit(S, d) { const g = S.gangs[d.gang]; d.inh = { d: S.day }; if (!g || !g.alive) return null; const ks = (d.lost || []).filter(isAuto); if (!ks.length) return null; const k = ks.sort((a, b) => carValK(d, b) - carValK(d, a))[0]; const it = CATALOG[k];
  const cs = chars(S).filter(c => c.gang === d.gang && c.st === 'frei' && c.id !== d.id); if (!cs.length) return null; const kin = cs.filter(c => kinOf(S, c.id, d.id)); const h = kin.length ? kin[0] : cs.sort((a, b) => garVal(a) - garVal(b) || b.rep - a.rep)[0];
  autosOf(h).forEach(x => { if (carValK(h, x) < carValK(d, k) && !rateLock(S, h, x)) { carSell(S, h, x); h.items.splice(h.items.indexOf(x), 1); } }); h.items.push(k); iget(S, h, k, 'Geerbt von „' + d.nick + '“'); carMove(S, d, h, k, 1); d.inh = { d: S.day, k, to: h.id };
  bio(S, h, 'Erbt den ' + it.name + ' von „' + d.nick + '“' + (kin.length ? ' – Familie geht vor.' : '.')); S.stats.inherit = (S.stats.inherit || 0) + 1; const v = carValK(h, k);
  if ((isOldie(it) && v >= 50000) || v >= 150000) log(S, { text: 'Nachlass: „' + h.nick + '“ (' + gname(h.gang) + ') erbt den ' + it.name + ' von „' + d.nick + '“ – Wert ' + v.toLocaleString('de-DE') + ' $.', type: 'luxus', color: it.col, gangs: [h.gang], cid: h.id, title: 'Nachlass' });
  return { h, k }; }
function carDaily(S) { S.stats = S.stats || {}; const five = S.day % 5 === 0; const all = chars(S);
  if (five) { const fl = {}; all.forEach(c => { if (c.st === 'tot') { if (!c.inh && c.died != null && S.day - c.died <= 6 && (c.lost || []).some(isAuto)) carInherit(S, c); return; } const A = autosOf(c); if (!A.length) { if (c.cx) c.cx = {}; return; }
      if (c.cx) for (const k in c.cx) if (!c.items.includes(k)) delete c.cx[k];
      A.forEach(k => { const it = CATALOG[k]; const x = cxOf(S, c, k); if (isOldie(it)) x.av = Math.min(1.8, 1 + (S.day - x.d) / 120 * 0.08); else x.z = Math.max(0.2, (x.z != null ? x.z : 1) - 0.003 * durK(it)); }); /* Mega 2.6: Haltbarkeit */
      const g = c.gang >= 0 ? S.gangs[c.gang] : null; if (!g || !g.alive || c.st !== 'frei') return; const k = A.sort((a, b) => carValK(c, b) - carValK(c, a))[0]; const it = CATALOG[k]; const x = cxOf(S, c, k);
      const e = fl[g.id] || (fl[g.id] = { n: 0, v: 0, t: 0 }); e.n += A.length; e.v += A.reduce((s, y) => s + carValK(c, y), 0); A.forEach(y => { e.t += tuneSum(cxGet(c, y)); });
      /* Tuning */ if (rnd(S) < 0.03 * (c.fav === 'tuner' ? 2 : 1) * (0.6 + c.tr.gier / 125)) { const fr = ['m', 'f', 'o'].filter(s => (x[s] || 0) < TUNE_MAX); if (fr.length) { const s = pick(S, fr); const cost = Math.max(600, Math.round(it.price * 0.06 * ((x[s] || 0) + 1) / 50) * 50); if (c.money >= cost * 1.5) { cm(S, c, -cost, 'Tuning: ' + it.name); x[s] = (x[s] || 0) + 1; repAdd(S, c, s === 'o' ? 1 : 0.5, 'Tuning'); bio(S, c, 'Lässt am ' + it.name + ' ' + TUNE_N[s] + ' auf Stufe ' + x[s] + ' tunen (' + cost.toLocaleString('de-DE') + ' $).'); S.stats.tune = (S.stats.tune || 0) + 1; } } }
      /* v2.2: Gang-Lackierung entfernt */
      /* Schrottplatz: Pleite → Wagen zu Geld machen */ if (c.money < 300 && carValK(c, k) >= 2500 && rnd(S) < 0.03 && !rateLock(S, c, k)) { const r = carSell(S, c, k); c.items.splice(c.items.indexOf(k), 1); bio(S, c, (r.scrap ? 'Bringt den ' + it.name + ' zum Schrottplatz' : 'Verkauft den ' + it.name + ' beim Autohändler') + ' – ' + r.amt.toLocaleString('de-DE') + ' $, um über die Runden zu kommen.'); }
    });
    S.gangs.forEach(g => { if (!g.alive) return; g.fleet = fl[g.id] || { n: 0, v: 0, t: 0 }; }); /* v2.2: kein Lackierungs-Bonus mehr */
    if (S.used) S.used = S.used.filter(u => S.day - u.d <= 45);
  }
  usedStock(S);
  if (U2.AUTO_RENNEN && S.day > 10 && S.day % 3 === 1 && rnd(S) < 0.22 && memOk(S, 'nrace', 6)) { /* Update 2 (Punkt 12): keine automatischen Nachtrennen mehr */ if (nightRace(S)) memSet(S, 'nrace'); }
  if (S.day > 15 && rnd(S) < 0.05 && memOk(S, 'cdieb', 3)) { if (carTheft(S)) memSet(S, 'cdieb'); }
  if (S.day > 20 && rnd(S) < 0.03 && memOk(S, 'cbesch', 5)) { if (carSeize(S)) memSet(S, 'cbesch'); }
}
/* Fluchtwagen: Das Auto des Fahrers beeinflusst die Fluchtphase eines Coups leicht (±) */
function fluchtFx(S, c) { if (!c) return 0; const A = autosOf(c); if (!A.length) return -0.02; const sp = A.reduce((m, k) => Math.max(m, carSpdK(c, k)), 0); return clamp((sp - 60) / 40, -0.5, 1) * 0.06; }
function fluchtCar(c) { const A = c ? autosOf(c) : []; return A.length ? A.sort((a, b) => carSpdK(c, b) - carSpdK(c, a))[0] : null; }
function v07Daily(S) { carDaily(S); nickDaily(S); incidentsDaily(S); tresDaily(S); lootDaily(S); auctionDaily(S); pinkDaily(S); galaDaily(S); activeWars(S).forEach(w => { if (!w.result && S.day - w.start > 6) buyPeace(S, w); }); }
const OPS_M = (root && root.NS_OPS) || (typeof require === 'function' ? (function () { try { return require('./ops.js'); } catch (e) { return null; } })() : null);
ACH.coup = { n: 'Großer Coup', d: 'Bei einem großen Coup voll abgeräumt.', i: 'vault', who: 'c' };
function pstSync(S, g) { const L = gLvl(g); g.lvlD = g.lvlD || {}; for (let l = 0; l <= L; l++) { if (g.lvlD[l] == null) g.lvlD[l] = S.day; if (!(g.pstA || []).includes(l)) pstAward(S, g, l); } } /* v1.0: Ruf-Sprung durch Coup → Prestige-Schatz sofort */
const OPS = OPS_M ? OPS_M.install({ stW, chW, mkF: () => MKF(), pstSync, rnd, ri, rr, pick, clamp, log, led, gname, cell, alive, chars, quarterOf, poiName, warBetween, alOf, addTen, grv, grollWar, grollHit, killChar, injure, jail, jclose, bio, rCar, repAdd, rpAdd, achC, copsIn, copName, copLog, cm, memOk, memSet, hm, gLvl, strength, rFit, BIZ, rbo, TREAS, TOOLS, raid, openCase, T, fx, money$, W, H, armLoot, armCoup, armCoupUse, armRaid, armVest, fluchtFx, fluchtCar, CAT: CATALOG, patF: () => PAT }) : null;
const PAT_M = (root && root.NS_PATEN) || (typeof require === 'function' ? (function () { try { return require('./paten.js'); } catch (e) { return null; } })() : null);
const PAT = PAT_M && !(typeof process !== 'undefined' && process.env && process.env.NS_NOPAT) ? PAT_M.install({ stW, chW, rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, cell, owned, quarterOf, poiName, warBetween, addTen, strength, fullName, mkChar, killChar, fate, splinter, endWar, chrRuf: (S, g, n) => chrRuf(S, g, n), repAdd, memOk, memSet, tk, bio, rCar, money$, neigh, activeWars, wL, gLvl, pushDec, injure, chrInit: S => chrInit(S), recTop: (...a) => recTop(...a), chrRecSet: (...a) => chrRecSet(...a), promoteTo, incomeOf, armAdd, mkF: () => MKF(), gchF: () => GCH, jail, raid, leaderDies, copName, makePact, vipSign }) : null; /* v1.3: Paten-Update, v1.5: Ären, v1.6: Paten-Audienzen */
/* v1.5: Gang-Chronik & interne Gang-Events (web/gchron.js) */
const GCH_M = (root && root.NS_GCHRON) || (typeof require === 'function' ? (function () { try { return require('./gchron.js'); } catch (e) { return null; } })() : null);
const GCH = GCH_M ? GCH_M.install({ rnd, ri, pick, clamp, log, led, gname, alive, chars, repAdd, rpAdd, bio, memOk, memSet, injure, medal, money$, fullName, roleTitle: (S, c) => roleTitle(S, c), wL, gLvl, GSTUFEN, armLegOf: (S, g) => armLegOf(S, g), evName, owned, autosOf, cxOf, CAT: CATALOG, TUNE_MAX }) : null; /* Update 2: Auto-Zugriff fürs Schrauber-Treffen */
if (PAT) { Object.assign(DEC, PAT.DEC); PAT.TOOLS_OUT.forEach(id => { const i = TOOLS.findIndex(t => t.id === id); if (i >= 0) TOOLS.splice(i, 1, PAT.TOOLS.find(t => t.cat === TOOLS[i].cat && !TOOLS.some(x => x.id === t.id))); TOOLS_GONE.push(id); }); }
evxReg();
/* ---------- Mega 2.6: Paten-System (web/pate.js) – ersetzt die Werkzeugliste durch 30 Paten-Werkzeuge ---------- */
const TOOLS_OLD = TOOLS.slice();
let _MX_REF = null; /* Phase 2: späte Bindung für pate.js */
const PATE_M = (root && root.NS_PATE) || (typeof require === 'function' ? (function () { try { return require('./pate.js'); } catch (e) { return null; } })() : null);
const PX = PATE_M && !(typeof process !== 'undefined' && process.env && process.env.NS_NOPATE) ? PATE_M.install({ stW, chW, rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, activeWars, warBetween, addTen, tk, bio, repAdd, injure, killChar, officialOf, CATALOG, get ARM() { return ARM; }, gchF: () => GCH, loanerKey: () => loanerKey(), expose, level, cell, neigh, quarterOf, poiName, fullName, endWar, startWar, raid, arrest, jail, wL, gLvl, cellName, incomeOf, armAdd, TYPES, BRIDGES, riverY, capturable, patF: () => PAT, mkF: () => MKF(), oldTool: (S, id, a) => useToolOld(S, id, a, false), carSpdK: (c, k) => carSpdK(c, k), autosOf: c => autosOf(c), cxGet: (c, k) => cxGet(c, k), pushDec, placeIn: (S, q, g) => placeIn(S, q, g), hqQ: (S, g) => hqQ(S, g), weatherK: S => (S.city && S.city.wx ? S.city.wx.k : 'klar'), GSTUFEN, stufeOf, ageOf, mxF: () => _MX_REF }) : null;
if (PX) { const NTL = PX.buildTools(TOOLS_OLD); TOOLS.length = 0; NTL.forEach(t => TOOLS.push(t)); if (PX.DEC) Object.assign(DEC, PX.DEC); }
/* Update 3 Phase 2: Spieltiefe (macht.js) */
const MACHT_M = (root && root.NS_MACHT) || (typeof require === 'function' ? (function () { try { return require('./macht.js'); } catch (e) { return null; } })() : null);
const MX = MACHT_M && !(typeof process !== 'undefined' && process.env && process.env.NS_NOPATE) ? MACHT_M.install({ stW, chW, rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, activeWars, warBetween, addTen, tk, bio, repAdd, injure, killChar, endWar, startWar, fullName, quarterOf, cell, neigh, capturable, DEC, pxF: () => PX, patF: () => PAT, oldTool: (S, id, a) => useToolOld(S, id, a, false), armAdd: (g, k, n) => armAdd(g, k, n), splinterX: (S, g, lt, text) => splinterX(S, g, lt, text), spawnGang: S => spawnGang(S), pushDecRaw: (S, spec, apply) => {
  const id = (S.decId = (S.decId || 0) + 1);
  const opts = (spec.opts || []).map((o, i) => ({ l: o.l, d: o.d, i: o.i != null ? o.i : i, fx: o.fx || null }));
  const e = log(S, { text: 'Paten-Entscheidung: ' + (spec.txt || spec.t), type: 'entscheidung', color: '#e9b44c', prio: 2, dec: id });
  const d = { id, k: spec.k, t: spec.t, icon: spec.icon || 'crown', ctx: spec.ctx || {}, txt: spec.txt, opts, who: { n: 'Der Pate', role: 'pate' }, def: spec.def != null ? spec.def : 0, npc: 'pate', day: S.day, until: spec.until != null ? spec.until : S.day + 3, ev: e.id, done: 0, _m2apply: apply };
  S.decisions = S.decisions || []; S.decisions.push(d); S.stats.decisions = (S.stats.decisions || 0) + 1; return d;
} }) : null;
if (MX) { _MX_REF = MX; /* Entscheidungen pate_krise / pate_rat über decide0-Hook */ }

/* Mega 2.6 Phase 4: neue Kriegsziele (als Unterarten der paten.js-Ziele block/kopf/tribut, damit goalDaily sie versteht) */
const GOAL_SUB = { bruecke: G => 'Brücke ' + (G.nm || '') + ' erobern', geschaeft: G => 'Geschäft ' + (G.nm || '') + ' übernehmen', kasse: () => 'Kriegskasse plündern (Gebiet abnehmen oder klar überlegen sein)', demuet: () => 'Demütigen (klar überlegen sein)', nemesis: G => 'Rache an „' + (G.nick || '?') + '“',
  hq: G => 'Bis vor das Hauptquartier: ' + (G.nm || 'Block') + ' erobern', hafen: G => 'Hafen ' + (G.nm || '') + ' erobern', route: () => 'Konvoi-Routen kappen (Gebiet abnehmen oder klar überlegen sein)', waffen: () => 'Waffenlager ausräumen (Gebiet abnehmen oder klar überlegen sein)',
  promi: G => 'Promi ' + (G.nm || '') + ' abwerben (Gebiet abnehmen oder klar überlegen sein)', beamter: G => 'Gekauften Beamten (' + (G.nm || '') + ') umdrehen', rache: G => 'Rache für „' + (G.vnick || '?') + '“: „' + (G.nick || '?') + '“ ausschalten', geisel: G => 'Geisel „' + (G.nm || '?') + '“ befreien',
  viertel: G => 'Vorherrschaft in ' + (G.nm || 'einem Viertel') + ' (Gebiet abnehmen)', vasall: () => 'Zum Vasallen machen (klar überlegen sein)', ausloeschen: () => 'Auslöschen – keine Gnade (klar überlegen sein)' };
const GOAL_LOHN = { bruecke: 'Brücke + Ansehen +2', geschaeft: 'Geschäft samt Einnahmen', kasse: 'Ein Teil der gegnerischen Kasse', demuet: 'Gegner Ansehen −6, eigenes +3', nemesis: 'Fehde beendet',
  hq: 'Block vor dem HQ + Ansehen +4', hafen: 'Hafen + Waffen-Nachschub', route: '30 Tage keine Überfälle der Gegner + ein Teil ihrer Kasse', waffen: 'Ein Fünftel ihrer Waffen erbeutet', promi: 'Promi wechselt die Seite', beamter: 'Beamter arbeitet für uns', rache: 'Rache vollzogen, Ansehen +3', geisel: 'Geisel frei',
  viertel: 'bis zu 2 weitere Blocks im Viertel', vasall: '40 Tage Tribut, Gegner Ansehen −4', ausloeschen: 'Gegner verliert ein Viertel der Leute', block: 'Block + 35 Tage Frieden', kopf: 'Reparationen aus ihrer Kasse', tribut: '25 Tage Tribut' };
if (PAT && PAT.onWar && PAT.goalTxt) { const onW0 = PAT.onWar, txt0 = PAT.goalTxt;
  PAT.onWar = (S, w) => { onW0(S, w); try { warGoalX(S, w); } catch (e) { } };
  PAT.goalTxt = (S, w) => { const G = w.goal; return G && G.sub && GOAL_SUB[G.sub] ? GOAL_SUB[G.sub](G) : txt0(S, w); }; }
function warGoalX(S, w) { const G = w.goal; if (!G) return; const a = S.gangs[G.by], b = S.gangs[G.vs]; if (!a || !b) return; const r = rnd(S);
  if (r < 0.5 && warGoalU2(S, G, a, b)) return;
  const brs = S.cells.filter(c => c.type === 'bruecke' && (c.owner === b.id || c.owner < 0) && neigh(S, c).some(n => n.owner === a.id)); /* Phase 2: gegnerische oder herrenlose Brücken am Angreifer */
  if (brs.length && r < 0.72) { const c = brs[0]; Object.assign(G, { k: 'block', sub: 'bruecke', x: c.x, y: c.y, nm: c.bridge ? c.bridge.name : (c.poi && c.poi.n) || 'am Fluss' }); delete G.cid; return; }
  const nm = (() => { for (const c of chars(S)) { const nid = nemId(c); if (c.gang === a.id && c.st !== 'tot' && nid != null) { const t = S.ch[nid]; if (t && t.gang === b.id && t.st === 'frei' && t.role !== 'boss') return t; } } return null; })();
  if (nm && r < 0.78) { Object.assign(G, { k: 'kopf', sub: 'nemesis', cid: nm.id, nick: nm.nick }); return; }
  if (G.k === 'block' && r < 0.75) { const c = cell(S, G.x, G.y); if (c && c.biz) G.sub = 'geschaeft'; return; }
  if (G.k === 'tribut') G.sub = r < 0.85 ? 'kasse' : 'demuet'; }
/* Update 2 (Punkt 18): weitere Kriegsziele nach Lage (k bleibt block/kopf/tribut für paten.js goalDaily) */
function warGoalU2(S, G, a, b) { const C = []; const add = (w, o) => C.push([w, o]); const adjA = c => neigh(S, c).some(n => n.owner === a.id);
  const hqc = b.hq ? cell(S, b.hq[0], b.hq[1]) : null; if (hqc) { const c = neigh(S, hqc).find(n => n.owner === b.id && adjA(n) && n.hqi == null); if (c && strength(a) >= strength(b) * 1.15) add(2.0, { k: 'block', sub: 'hq', x: c.x, y: c.y, nm: cellName(c) }); } /* Phase 2: HQ häufiger */
  const brs2 = S.cells.filter(c => c.type === 'bruecke' && (c.owner === b.id || c.owner < 0) && adjA(c)); if (brs2.length) { const c = brs2[0]; add(2.4, { k: 'block', sub: 'bruecke', x: c.x, y: c.y, nm: c.bridge ? c.bridge.name : (c.poi && c.poi.n) || 'am Fluss' }); } /* Phase 2: Brücken inkl. herrenlos */
  const hf = S.cells.find(c => c.type === 'hafen' && c.owner === b.id && adjA(c)); if (hf) add(1.2, { k: 'block', sub: 'hafen', x: hf.x, y: hf.y, nm: cellName(hf) });
  const raids = ((S.cv && S.cv.hist) || []).filter(h => h.g === a.id && h.by === b.id && h.res === 'raid' && S.day - h.d <= 30).length; if (raids) add(1 + raids * 0.5, { k: 'tribut', sub: 'route' });
  if ((b.weapons || 0) > (a.weapons || 0) * 0.8 && b.weapons > 20) add(0.9, { k: 'tribut', sub: 'waffen' });
  const vs = vipsOf(S, b.id); if (vs.length) add(0.8, { k: 'tribut', sub: 'promi', vip: vs[0].id, nm: vs[0].name });
  const of = (S.officials || []).find(o => o.owner === b.id); if (of) add(0.8, { k: 'tribut', sub: 'beamter', of: of.k, nm: of.title || of.name || of.k });
  const dead = chars(S).filter(c => c.st === 'tot' && c.died != null && S.day - c.died <= 20 && (c.hist || []).slice(-1)[0] === a.id && c.killer != null && S.ch[c.killer] && S.ch[c.killer].gang === b.id && S.ch[c.killer].st === 'frei' && S.ch[c.killer].role !== 'boss');
  if (dead.length) { const v = dead[dead.length - 1], k = S.ch[v.killer]; add(2, { k: 'kopf', sub: 'rache', cid: k.id, nick: k.nick, vnick: v.nick }); }
  const hs = (S.hostages || []).find(h => !h.done && h.by === b.id && h.from === a.id && S.ch[h.cid]); if (hs) add(2.5, { k: 'tribut', sub: 'geisel', h: hs.id, nm: S.ch[hs.cid].nick });
  const qs = {}; owned(S, b.id).forEach(c => { if (adjA(c)) { const q = quarterOf(c.x, c.y); if (q != null) qs[q] = (qs[q] || 0) + 1; } }); const qb = Object.keys(qs).sort((x, y) => qs[y] - qs[x])[0]; if (qb != null && qs[qb] >= 2) add(1, { k: 'tribut', sub: 'viertel', q: qb, nm: qb });
  const ra = strength(a) / Math.max(1, strength(b)); if (ra > 1.5) add(1.1, { k: 'tribut', sub: 'vasall' }); if (ra > 2.6) add(0.6, { k: 'tribut', sub: 'ausloeschen' });
  const bossB = b.leader && S.ch[b.leader.cid]; if (bossB && bossB.st === 'frei') add(1.4, { k: 'kopf', sub: 'rache', cid: bossB.id, nick: bossB.nick, vnick: 'Boss' }); /* Phase 2: Kopf-Ziele wieder */
  if (!C.length) return false; let r = rnd(S) * C.reduce((x, c) => x + c[0], 0); let o = C[C.length - 1][1]; for (const c of C) { r -= c[0]; if (r <= 0) { o = c[1]; break; } }
  if (o.k !== 'kopf') delete G.cid; Object.assign(G, o); G.lohn = GOAL_LOHN[o.sub]; S.stats.goalSub = S.stats.goalSub || {}; S.stats.goalSub[o.sub] = (S.stats.goalSub[o.sub] || 0) + 1; return true; }
function goalSubU2(S, G, a, b) {
  if (G.sub === 'hq') a.respect = clamp(a.respect + 4, 0, 100);
  if (G.sub === 'hafen') armAdd(a, 'pistole', 4);
  if (G.sub === 'route') { a.wegerecht = { by: b.id, until: S.day + 30 }; const v = Math.round(Math.max(0, b.money) * 0.1); b.money -= v; a.money += v; led(S, b, 'Kriegsziel: Routen gekappt', -v, true); led(S, a, 'Kriegsziel: Routen gekappt', v, true); }
  if (G.sub === 'waffen') { const got = armSeize(b, Math.round((b.weapons || 0) * 0.2)); Object.keys(got || {}).forEach(k => armAdd(a, k, got[k])); }
  if (G.sub === 'promi') { const v = vipById(S, G.vip); if (v && v.gang === b.id) { v.gang = a.id; vipLog(S, v, 'Wechselt nach dem Krieg zu den ' + a.name + '.'); } }
  if (G.sub === 'beamter') { const o = (S.officials || []).find(x => x.k === G.of && x.owner === b.id); if (o) o.owner = a.id; }
  if (G.sub === 'rache') a.respect = clamp(a.respect + 3, 0, 100);
  if (G.sub === 'geisel') { const h = (S.hostages || []).find(z => z.id === G.h && !z.done); const c = h && S.ch[h.cid]; if (c && c.st !== 'tot') { h.done = S.day; h.how = 'krieg'; c.st = 'frei'; c.gang = a.id; a.members++; bio(S, c, 'Im Krieg befreit.'); } }
  if (G.sub === 'viertel') { let n = 0; owned(S, b.id).forEach(c => { if (n < 2 && quarterOf(c.x, c.y) === G.q && !(c.x === b.hq[0] && c.y === b.hq[1]) && c.hqi == null && neigh(S, c).some(x => x.owner === a.id)) { c.owner = a.id; n++; } }); G.got = n; }
  if (G.sub === 'vasall') { if (b.tribute && b.tribute.to === a.id) b.tribute.until = Math.max(b.tribute.until, S.day + 40); b.respect = clamp(b.respect - 4, 0, 100); b.vasall = { to: a.id, until: S.day + 40 }; }
  if (G.sub === 'ausloeschen') { const n = Math.round(b.members * 0.25); b.members = Math.max(1, b.members - n); G.got = n; } }
function goalInfo(S, w) { const G = w && w.goal; if (!G) return null; const a = S.gangs[G.by], b = S.gangs[G.vs]; let fort = 0;
  if (G.done) fort = 100; else if (G.k === 'block') { const c = cell(S, G.x, G.y); fort = !c ? 0 : c.owner === G.by ? 100 : neigh(S, c).some(n => n.owner === G.by) ? 35 : 10; }
  else if (G.k === 'kopf') { const c = S.ch[G.cid]; fort = !c ? 0 : c.st === 'tot' ? 100 : c.st === 'verletzt' ? 55 : c.st === 'knast' ? 30 : 10; }
  else if (a && b) { const lb = wL(w, b.id), la = wL(w, a.id); fort = Math.round(clamp(Math.max(lb.blocks / 2, lb.tot / Math.max(3, la.tot * 1.15 + 1)) * 100, 0, 99)); }
  fort = Math.round(fort) / 100; G.fort = fort; const txt = PAT && PAT.goalTxt ? PAT.goalTxt(S, w) : ''; /* fort 0–1 für den Balken */
  return { k: G.k, sub: G.sub || G.k, txt, fort, lohn: G.lohn || GOAL_LOHN[G.sub || G.k] || '', done: !!G.done, ab: !!G.ab, by: G.by, vs: G.vs, cid: G.cid, cell: G.k === 'block' ? [G.x, G.y] : null }; }
/* Zusatzfolgen erreichter Unterziele (einmalig, nach goalDaily) */
function goalSubDaily(S) { (S.wars || []).forEach(w => { const G = w.goal; if (!G || !G.sub || !G.done || G.subDone) return; G.subDone = S.day; const a = S.gangs[G.by], b = S.gangs[G.vs]; if (!a || !b) return;
  if (G.sub === 'kasse' && b.alive) { const v = Math.round(Math.max(0, b.money) * 0.15); b.money -= v; a.money += v; led(S, b, 'Kriegskasse geplündert', -v, true); led(S, a, 'Beute aus der Kriegskasse', v, true); }
  if (G.sub === 'demuet') { b.respect = clamp(b.respect - 6, 0, 100); a.respect = clamp(a.respect + 3, 0, 100); }
  if (G.sub === 'bruecke') a.respect = clamp(a.respect + 2, 0, 100);
  if (G.sub === 'nemesis' && PX && PX.nemSettle) PX.nemSettle(S, G.cid, 'Kriegsziel');
  try { goalSubU2(S, G, a, b); } catch (e) { const E = S.stats.errs || (S.stats.errs = {}); E.goalSub = (E.goalSub || 0) + 1; E.goalSubMsg = String(e && e.message || e).slice(0, 120); if (typeof process !== 'undefined' && process.env && process.env.SIM_DEBUG) console.error('goalSubU2', e); } }); } /* Update 3: Fehler nicht mehr still schlucken (S.stats.errs) */
function nemId(c) { const n = c && c.nem; return n == null ? null : typeof n === 'object' ? n.id : n; }
/* Brücken (FELDER §11): c.bridge aus tmp/verbessern/mega/bruecken.json bzw. root.NS_BRUECKEN; fehlt beides → keine Brückenlogik */
let BRDATA = null; function bridgeData() { if (BRDATA) return BRDATA; let L = root && root.NS_BRUECKEN; if (!L && typeof require === 'function') { try { L = require('../tmp/verbessern/mega/bruecken.json'); } catch (e) { L = null; } } BRDATA = Array.isArray(L) ? L : []; return BRDATA; }
function bridgeInit(S) { bridgeData().forEach(b => { const c = cell(S, b.x, b.y); if (c && c.type === 'bruecke' && !c.bridge) c.bridge = { id: b.id, name: b.name || b.id, qA: b.qA, qB: b.qB, side: b.side, uferN: b.uferN || [b.x, b.y - 1], uferS: b.uferS || [b.x, b.y + 1] }; }); }
function bridgeDaily(S) { if (!bridgeData().length) return; if (!S._brI) { bridgeInit(S); S._brI = 1; } const full = {};
  S.cells.forEach(c => { if (!c.bridge || c.owner == null || c.owner < 0) return; const g = S.gangs[c.owner]; if (!g || !g.alive) return; const n = cell(S, c.bridge.uferN[0], c.bridge.uferN[1]), s2 = cell(S, c.bridge.uferS[0], c.bridge.uferS[1]);
    if (n && s2 && n.owner === g.id && s2.owner === g.id) { full[g.id] = (full[g.id] || 0) + 1; const v = 250 + Math.round((g.income || 0) * 0.004); g.money += v; led(S, g, 'Brückenzoll', v, true);
      if (c.bridge.hold !== g.id) { c.bridge.hold = g.id; c.bridge.since = S.day; if (memOk(S, 'brfull' + c.bridge.id, 20)) { memSet(S, 'brfull' + c.bridge.id); log(S, { text: 'Die ' + gname(g.id) + ' halten die ' + c.bridge.name + ' und beide Ufer – ab jetzt kassieren sie Brückenzoll von jedem Konvoi.', type: 'revier', color: g.color, gangs: [g.id], cell: [c.x, c.y], prio: 1 }); } } }
    else if (c.bridge.hold != null) c.bridge.hold = null; });
  alive(S).forEach(g => { g.brFull = full[g.id] || 0; }); }
/* ---------- v1.0.1 (t83u): Stadtchronik-Mechaniken – Gang des Monats, Stadt-Rekorde, Ehrentafel, Wettbüro, Fehden-Rangliste ---------- */
const CHR_REC = {
  revier: { n: 'Größtes Revier', u: 'Blocks', ic: 'map', g: 1 }, kasse: { n: 'Prallste Kasse', u: '$', ic: 'banknote', g: 1 }, armee: { n: 'Größte Armee', u: 'Mitglieder', ic: 'users', g: 1 },
  coup: { n: 'Fetteste Coup-Beute', u: '$', ic: 'gem', g: 1 }, konvoi: { n: 'Dickster Konvoi-Raub', u: '$', ic: 'truck', g: 1 }, krieg: { n: 'Längster Krieg', u: 'Tage', ic: 'swords', g: 1, w: 1 },
  killer: { n: 'Gefährlichster Killer', u: 'Opfer', ic: 'skull', c: 1 }, boss: { n: 'Ewiger Boss', u: 'Tage an der Spitze', ic: 'crown', c: 1 },
  /* v1.2: neue Rekorde */
  blut: { n: 'Blutigster Krieg', u: 'Tote', ic: 'droplet', g: 1, w: 1 }, siege: { n: 'Meiste Kriegssiege', u: 'Siege', ic: 'medal', g: 1 }, aufstieg: { n: 'Blitzaufstieg', u: 'Blocks in 30 Tagen', ic: 'zap', g: 1 },
  tag: { n: 'Reichster Tag', u: '$', ic: 'trending-up', g: 1 }, geiseln: { n: 'Meiste Geiselnahmen', u: 'Geiseln', ic: 'lock', g: 1 }, verrat: { n: 'Meiste Verratsfälle', u: 'Verrat', ic: 'user-x', g: 1 },
  zaeh: { n: 'Zäheste Gang', u: 'Eingriffe überlebt', ic: 'shield-check', g: 1 }, spende: { n: 'Höchste Wahlspende', u: '$', ic: 'landmark', g: 1 }, aeren: { n: 'Meiste geprägte Ären', u: 'Ären', ic: 'hourglass', g: 1 }
};
if (TOP_GARAGE) CHR_REC.garage = { n: 'Teuerste Garage', u: '$', ic: 'car', c: 1 }; /* v2.1 TEST – abschaltbar über TOP_GARAGE */
function chrRuf(S, g, n) { g.ruf = Math.min(1000, (g.ruf || 0) + n); pstSync(S, g); }
function chrInit(S) { const C = S.chr || (S.chr = {}); C.v = 1; C.m = C.m || []; C.rec = C.rec || {}; C.rh = C.rh || []; C.bets = C.bets || []; C.mem = C.mem || []; C.feud = C.feud || { d: 0, top: [], h: [] }; C.hsN = C.hsN || 0; C.cvN = C.cvN || 0; if (!C.snap) C.snap = chrSnap(S); if (C.rec.arsenal) { delete C.rec.arsenal; C.rh = C.rh.filter(x => x.k !== 'arsenal'); } /* v1.2: Arsenal-Rekord entfernt */ return C; }
function chrSnap(S) { const cnt = {}; S.cells.forEach(c => { if (c.owner >= 0) cnt[c.owner] = (cnt[c.owner] || 0) + 1; }); const o = { d: S.day, g: {}, st: { wars: S.stats.wars || 0, battles: S.stats.battles || 0, coups: S.stats.coups || 0, dead: chars(S).filter(c => c.st === 'tot').length } };
  S.gangs.forEach(g => { if (g.alive) o.g[g.id] = { cells: cnt[g.id] || 0, money: g.money, mem: g.members, ruf: g.ruf || 0, kills: g.kills || 0 }; }); return o; }
function chrStrength(S, ids) { return ids.reduce((s, id) => { const g = S.gangs[id]; return s + (g && g.alive ? g.members + g.weapons * 0.5 + Math.max(0, g.money) / 5000 : 0); }, 0); }
function chrRecSet(S, C, k, v, g, cid, txt) { const R = C.rec[k]; if (!(v > 0)) return; if (R && v <= R.v) return; const D = CHR_REC[k];
  const same = R && (D.c ? R.c === cid : R.g === g); const prev = R ? { v: R.v, g: R.g, c: R.c } : null; C.rec[k] = { v, g, c: cid, d: S.day, txt: txt || '', since: same ? R.since : S.day, prev: same ? R.prev : prev };
  if (same || !R || S.day < 15 || v < R.v * 1.03) return; const gg = S.gangs[g]; if (!gg || !gg.alive) return;
  C.rh.push({ k, d: S.day, v, g, c: cid, pv: R.v, pg: R.g }); if (C.rh.length > 80) C.rh.shift();
  if (!memOk(S, 'chrrec' + k, 6)) return; memSet(S, 'chrrec' + k);
  chrRuf(S, gg, 3); gg.respect = clamp(gg.respect + 1, 0, 100); S.stats.chrRec = (S.stats.chrRec || 0) + 1;
  const ch = cid != null ? S.ch[cid] : null; const fv = D.u === '$' ? money$(v) : Math.round(v) + ' ' + D.u;
  log(S, { type: 'ruhm', color: '#ffc23d', gangs: [g].concat(R.g != null && R.g !== g ? [R.g] : []), cid: ch ? ch.id : undefined, prio: 1, chrRec: k,
    text: 'Stadt-Rekord „' + D.n + '“: ' + (ch ? '„' + ch.nick + '“ (' + gname(g) + ')' : 'Die ' + gname(g)) + ' – ' + fv + (R.g != null ? ' (alter Rekord: ' + (D.u === '$' ? money$(R.v) : Math.round(R.v)) + (R.g !== g && S.gangs[R.g] ? ', ' + gname(R.g) : '') + ')' : '') + '. Der Ruf steigt.' }); }
function chrRecords(S, C) { const cnt = {}; S.cells.forEach(c => { if (c.owner >= 0) cnt[c.owner] = (cnt[c.owner] || 0) + 1; });
  let b; const best = (k, list) => { b = null; list.forEach(x => { if (!b || x.v > b.v) b = x; }); if (b) chrRecSet(S, C, k, b.v, b.g, b.c, b.t); };
  const al = alive(S); best('revier', al.map(g => ({ v: cnt[g.id] || 0, g: g.id }))); best('kasse', al.map(g => ({ v: Math.round(g.money), g: g.id }))); best('armee', al.map(g => ({ v: g.members, g: g.id })));
  if (S.hs && S.hs.arch) S.hs.arch.forEach(h => { if (h.id <= C.hsN) return; C.hsN = Math.max(C.hsN, h.id); if (h.loot > 0) { recTop(S, C, 'coup', Math.round(h.loot), h.g, null, h.tn || ''); chrRecSet(S, C, 'coup', Math.round(h.loot), h.g, null, h.tn || ''); } });
  if (S.cv && S.cv.hist) S.cv.hist.forEach(h => { if (h.id <= C.cvN) return; C.cvN = Math.max(C.cvN, h.id); if (h.res === 'raid' && h.by != null && h.V > 0) { recTop(S, C, 'konvoi', Math.round(h.V), h.by, null, h.goods + ' der ' + gname(h.g)); chrRecSet(S, C, 'konvoi', Math.round(h.V), h.by, null, h.goods + ' der ' + gname(h.g)); } });
  (S.wars || []).forEach(w => { const len = (w.result ? w.end : S.day) - w.start; if (len > 0) chrRecSet(S, C, 'krieg', len, w.a, null, w.name); });
  let kb = null, bb = null; chars(S).forEach(c => { if (c.gang < 0 || !S.gangs[c.gang]) return; if (c.kills > 0 && (!kb || c.kills > kb.kills)) kb = c; if (c.role === 'boss' && c.st !== 'tot' && (c.bossDays || 0) > 0 && (!bb || c.bossDays > bb.bossDays)) bb = c; });
  if (kb) chrRecSet(S, C, 'killer', kb.kills, kb.gang, kb.id); if (bb) chrRecSet(S, C, 'boss', bb.bossDays, bb.gang, bb.id); }
/* Ehrentafel: gefallene Größen – Gedenken stärkt Moral (Respekt/Ehre) der Gang */
function chrMemorial(S, C) { const seen = new Set(C.mem.slice(-30).map(m => m.cid)); chars(S).forEach(c => { if (c.st !== 'tot' || c.died == null || c.died < S.day - 1 || seen.has(c.id)) return; const big = (c.bossDays || 0) > 0 || isLegend(c) || stufeOf(c.maxRep || c.rep || 0) >= 3 || c.kills >= 5; if (!big) return; /* v1.1: strenger – vorher fast täglich */
  const g = S.gangs[c.gang]; C.mem.push({ cid: c.id, d: c.died, g: c.gang, how: c.how || 'getötet', boss: (c.bossDays || 0) > 0 ? 1 : 0, st: stufeOf(c.maxRep || c.rep || 0), kills: c.kills || 0, leg: isLegend(c) ? 1 : 0, k: c.killer != null ? c.killer : null }); if (C.mem.length > 120) C.mem.shift();
  if (g && g.alive) { 
    if (memOk(S, 'chrmem' + g.id, 8)) { memSet(S, 'chrmem' + g.id); g.respect = clamp(g.respect + 2, 0, 100); ehre(g, 2); g.gedenk = S.day; S.stats.chrMem = (S.stats.chrMem || 0) + 1; log(S, { type: 'story', color: '#e5e7eb', gangs: [g.id], cid: c.id, prio: 1, chrMem: 1, text: 'Gedenken: Die ' + gname(g.id) + ' tragen „' + c.nick + '“ zu Grabe. Die Ehrentafel der Stadt bekommt einen neuen Namen – und die Gang rückt enger zusammen (Moral +).' }); } } }); }
/* Wettbüro der Unterwelt: Quoten zu jedem Krieg; Außenseiter-Sieg = Wettsensation (Ruf +, Favorit verliert Respekt) */
function chrBets(S, C) { (S.wars || []).forEach(w => { let b = C.bets.find(x => x.war === w.id);
    if (!b && !w.result && S.day - w.start <= 1) { const sa = chrStrength(S, w.A), sb = chrStrength(S, w.B); const tot = Math.max(1, sa + sb); const pa = clamp(sa / tot, 0.1, 0.9);
      b = { war: w.id, d: S.day, qa: Math.round((1 / pa) * 0.9 * 10) / 10, qb: Math.round((1 / (1 - pa)) * 0.9 * 10) / 10, fav: pa >= 0.5 ? 'A' : 'B', pa: Math.round(pa * 100), res: null }; C.bets.push(b); if (C.bets.length > 80) C.bets.shift(); }
    if (b && !b.res && w.result) { if (w.winner == null) { b.res = 'remis'; return; } const side = w.A.includes(w.winner) ? 'A' : w.B.includes(w.winner) ? 'B' : null; if (!side) { b.res = 'remis'; return; }
      b.res = side === b.fav ? 'fav' : 'sens'; b.win = w.winner; b.endD = S.day;
      if (b.res === 'sens' && Math.max(b.qa, b.qb) >= 1.6) { const g = S.gangs[w.winner]; const loseIds = side === 'A' ? w.B : w.A; S.stats.chrSens = (S.stats.chrSens || 0) + 1;
        if (g && g.alive) { chrRuf(S, g, 6); g.respect = clamp(g.respect + 2, 0, 100); } loseIds.forEach(id => { const l = S.gangs[id]; if (l && l.alive) l.respect = clamp(l.respect - 1, 0, 100); });
        log(S, { type: 'ruhm', color: '#3cff8f', gangs: [w.winner].concat(loseIds.slice(0, 1)), prio: 1, war: w.id, chrBet: 1, text: 'Wettsensation im ' + w.name + ': Außenseiter ' + gname(w.winner) + ' gewinnen (Quote ' + String(side === 'A' ? b.qa : b.qb).replace('.', ',') + '). Die Buchmacher bluten, die Straße feiert die Sieger.' }); } } }); }
/* Fehden-Rangliste (wöchentlich): Die Erzfeinde Nr. 1 stehen im Rampenlicht – Vermittler und Polizei gehen dazwischen (Groll leicht niedriger, Hitze +) */
function chrFeuds(S, C) { const L = []; Object.keys(S.grv || {}).forEach(k => { const [a, b] = k.split('-').map(Number); const ga = S.gangs[a], gb = S.gangs[b]; if (!ga || !gb || !ga.alive || !gb.alive) return;
    const v = grvList(S, a, b, 60).reduce((s, x) => s + Math.max(0.1, x.w) * (1 - (S.day - x.d) / 90), 0); if (v > 0) L.push({ a, b, v: Math.round(v), k: (grvPick(S, a, b) || {}).k || '' }); });
  L.sort((x, y) => y.v - x.v); const prev = C.feud.top || []; C.feud.top = L.slice(0, 8).map((x, i) => { const p = prev.findIndex(y => tk(y.a, y.b) === tk(x.a, x.b)); return Object.assign(x, { was: p >= 0 ? p + 1 : 0 }); }); C.feud.d = S.day;
  const t = C.feud.top[0]; if (!t) return; C.feud.h.push({ d: S.day, a: t.a, b: t.b, v: t.v }); if (C.feud.h.length > 60) C.feud.h.shift();
  if (warBetween(S, t.a, t.b)) return; (S.grv[tk(t.a, t.b)] || []).forEach(x => { x.w *= 0.9; }); [t.a, t.b].forEach(id => { const g = S.gangs[id]; g.heat = clamp(g.heat + 2, 0, 100); }); S.stats.chrFeud = (S.stats.chrFeud || 0) + 1; }
/* Monatsrückblick (alle 30 Tage): Gang des Monats bekommt Ruf +5 / Respekt +2 und die Titelseite */
function chrMonth(S, C) { const s0 = C.snap; const cnt = {}; S.cells.forEach(c => { if (c.owner >= 0) cnt[c.owner] = (cnt[c.owner] || 0) + 1; });
  const sc = alive(S).map(g => { const o = s0.g[g.id] || { cells: 0, money: g.money, mem: g.members, ruf: g.ruf || 0, kills: g.kills || 0 }; const p = { rev: (cnt[g.id] || 0) - o.cells, geld: Math.round(g.money - o.money), mit: g.members - o.mem, ruf: Math.round((g.ruf || 0) - o.ruf), kills: (g.kills || 0) - o.kills };
    return { g: g.id, p, s: Math.round(p.rev * 3 + p.geld / 4000 + p.mit + p.ruf / 5 + p.kills * 0.5) }; }).sort((a, b) => b.s - a.s);
  const n = C.m.length + 1; const dead = chars(S).filter(c => c.st === 'tot').length; const st = { wars: (S.stats.wars || 0) - s0.st.wars, battles: (S.stats.battles || 0) - s0.st.battles, coups: (S.stats.coups || 0) - s0.st.coups, dead: chars(S).filter(c => c.st === 'tot' && c.died != null && S.day - c.died < 30).length /* v2.3: alte Tote werden aufgeräumt → Differenz wurde negativ („-1 Tote“) */,
    hs: (S.hs && S.hs.arch || []).filter(h => (h.endD || h.day || 0) > s0.d).length, cvr: (S.cv && S.cv.hist || []).filter(h => h.d > s0.d && h.res === 'raid').length, recs: C.rh.filter(r => r.d > s0.d).length };
  const M = { n, d0: s0.d + 1, d1: S.day, top: sc.slice(0, 3), flop: sc.length > 3 ? sc[sc.length - 1] : null, st, gotm: sc[0] ? sc[0].g : null }; C.m.push(M); if (C.m.length > 24) C.m.shift(); C.snap = chrSnap(S);
  const g = sc[0] && S.gangs[sc[0].g]; if (!g || sc[0].s <= 0) return; chrRuf(S, g, 5); g.respect = clamp(g.respect + 2, 0, 100); g.gotm = (g.gotm || 0) + 1; S.stats.gotm = (S.stats.gotm || 0) + 1;
  const pp = sc[0].p; const why = [pp.rev > 0 ? '+' + pp.rev + ' Blocks' : '', pp.geld > 0 ? '+' + money$(pp.geld) : '', pp.mit > 0 ? '+' + pp.mit + ' Mitglieder' : '', pp.kills > 0 ? pp.kills + ' Gegner erledigt' : ''].filter(Boolean).join(', ');
  log(S, { type: 'ruhm', color: '#ffc23d', gangs: [g.id].concat(M.flop ? [M.flop.g] : []), prio: 2, big: true, title: 'Gang des Monats', chrMonth: n,
    text: 'Monatsrückblick ' + n + ' (Tag ' + M.d0 + '–' + M.d1 + '): Gang des Monats sind die ' + gname(g.id) + (why ? ' (' + why + ')' : '') + '. ' + (M.flop ? 'Absteiger: ' + gname(M.flop.g) + '. ' : '') + (st.wars === 1 ? '1 neuer Krieg, ' : st.wars + ' neue Kriege, ') + toteN(st.dead) + ', ' + (st.recs === 1 ? '1 Stadt-Rekord.' : st.recs + ' Stadt-Rekorde.'),
    story: 'Die Redaktion hat nachgezählt: Revier, Kasse, Mitglieder und Respekt. Die Sieger dürfen sich einen Monat lang feiern lassen – Gang-Respekt +5.' }); }
function chrDaily(S) { const C = chrInit(S); chrRecords(S, C); chrMemorial(S, C); chrBets(S, C); if (S.day % 7 === 0) chrFeuds(S, C); if (S.day - C.snap.d >= 30) chrMonth(S, C); }

/* ---------- v1.1: Spielspaß – Auftakt, Presse-Image, Wahlkampf, Aufstieg & Fall, Eingriffs-Bilanz ---------- */
// Presse-Image je Gang (−60…+60): Titelseiten färben das Bild der Gang in der Öffentlichkeit.
const PRESS_NEG = { 'Blutbad': 8, 'Blutbad!': 8, 'Polizistenmord': 10, 'Bombe!': 9, 'Promi-Mord': 9, 'Promi angeschossen': 7, 'Mord im Amt': 7, 'Skandal!': 6, 'Korruptionsskandal': 6, 'Zivile Opfer': 9, 'Rote Hochzeit': 6, 'Hauptquartier gefallen!': 3, 'Kriegsbeginn': 1, 'Konvoi überfallen': 1, 'Schatzraub': 1, 'Putsch!': 1, 'Abgehoben': 3, 'Legendäre Waffe': 2, 'Ausgelöscht': 4 };
const PRESS_POS = { 'Gala der Unterwelt': 5, 'Hit gelandet': 6, 'Ruhmeshalle': 5, 'Gang des Monats': 4, 'Friedensgipfel': 6, 'Bündnis': 3, 'Hochzeit': 4, 'Stadtereignis': 2, 'Dynastie': 3, 'Großer Coup': 3, 'Untergrund-Boxturnier': 3, 'Pokernacht der Anführer': 3, 'Tresor-Knack-Wettbewerb': 3, 'Hafen-Schmuggelwette': 2, 'Ultra-Luxus': 2, 'Trophäe Gold': 4 };
function pressOf(g) { return g && g.press != null ? g.press : 0; }
function pressLbl(v) { return v >= 30 ? 'Liebling der Presse' : v >= 12 ? 'gute Presse' : v <= -30 ? 'Staatsfeind Nr. 1' : v <= -12 ? 'schlechte Presse' : 'neutral'; }
function pressNews(S, e) { if (!e || !(e.big || e.wasBig) || !e.gangs || !e.gangs.length) return; const t = e.title; const n = PRESS_NEG[t], p = PRESS_POS[t]; if (!n && !p) return;
  const g = S.gangs[e.gangs[0]]; if (!g || !g.alive) return; const d = (p ? p : -n) * 1.5; g.press = clamp(pressOf(g) + d, -60, 60); (g.pressH = g.pressH || []).push({ d: S.day, v: d, t }); if (g.pressH.length > 12) g.pressH.shift(); }
function pressDaily(S) { alive(S).forEach(g => { const v = pressOf(g); if (!v) return; g.press = Math.abs(v) < 0.3 ? 0 : v * 0.985; /* langsames Vergessen */
    if (v <= -12) g.heat = clamp(g.heat + 0.35, 0, 100); else if (v >= 12) g.heat = clamp(g.heat - 0.35, 0, 100); /* die Polizei liest Zeitung */
    const lv = v >= 12 ? 1 : v <= -12 ? -1 : 0; if (lv !== (g.pressLv || 0)) { const was = g.pressLv || 0; g.pressLv = lv; if (lv && memOk(S, 'press' + g.id, 20)) { memSet(S, 'press' + g.id);
      log(S, { text: lv > 0 ? 'Presse-Barometer: Die Stadt liebt die ' + gname(g.id) + ' – nach ' + (g.pressH || []).filter(x => x.v > 0).length + ' guten Schlagzeilen gelten sie als „Robin Hoods der Straße“. Neue Leute stehen Schlange, die Polizei hält sich zurück.' : 'Presse-Barometer: Die Zeitungen zerreißen die ' + gname(g.id) + ' – ' + (g.pressH || []).filter(x => x.v < 0).length + ' Skandal-Schlagzeilen. Kaum jemand will sich ihnen anschließen, die Polizei steht unter Druck.', type: 'stadt', color: lv > 0 ? '#3cff8f' : '#ff6b86', gangs: [g.id], prio: 2, press: lv }); } else if (!lv && was) g.pressLv = 0; } }); }

// Auftakt: Die Stadt startet nicht bei null – eine alte Rechnung zwischen zwei Nachbarn
function v11Prolog(S) { if (S.v11pro) return; S.v11pro = 1; const al = alive(S); const cand = [];
  /* v1.2: kein Fixpaar mehr – gewichtete Zufallswahl aus Nachbarn (Grenze, Meinung, Ehrgeiz/Grausamkeit der Anführer), Stärke nur schwach */
  for (const a of al) for (const b of al) { if (a.id >= b.id) continue; let border = 0; owned(S, a.id).forEach(c => { neigh(S, c).forEach(n => { if (n.owner === b.id) border++; }); }); const dist = Math.abs(a.hq[0] - b.hq[0]) + Math.abs(a.hq[1] - b.hq[1]); if (dist > 16) continue; if ((S.rel[a.id][b.id].pact || 'none') !== 'none') continue;
    const ta = a.leader.traits || {}, tb = b.leader.traits || {}; const op = (S.rel[a.id][b.id].op + S.rel[b.id][a.id].op) / 2;
    const w = (1 + Math.min(border, 6) / 6 + Math.max(0, 16 - dist) / 16) * (1 + Math.max(0, -op) / 60) * (0.6 + ((ta.ehrgeiz || 50) + (tb.ehrgeiz || 50) + (ta.grausam || 50) + (tb.grausam || 50)) / 400);
    cand.push({ a, b, w, border, op }); }
  let best = null; const tot = cand.reduce((x, c) => x + c.w, 0); let r = rnd(S) * tot; for (const c of cand) { r -= c.w; if (r <= 0) { best = [c.a, c.b]; break; } } if (!best && cand.length) best = [cand[cand.length - 1].a, cand[cand.length - 1].b];
  if (!best) return; const [a, b] = best; const k = pick(S, ['schuld', 'familie', 'deal', 'revier']); const why = { schuld: 'offene Spielschulden aus dem Winter', familie: 'eine geplatzte Verlobung zwischen den Familien', deal: 'ein geplatzter Waffendeal am Hafen', revier: 'ein umstrittener Block an der Grenze' }[k];
  grv(S, a.id, b.id, k, why[0].toUpperCase() + why.slice(1), 14); grv(S, b.id, a.id, k, why[0].toUpperCase() + why.slice(1), 10); addTen(S, a.id, b.id, 38); setRel2(S, a.id, b.id, Math.min(S.rel[a.id][b.id].op, -45));
  S.v11pro = { a: a.id, b: b.id, k, d: S.day };
  log(S, { text: 'Alte Rechnung: Zwischen den ' + gname(a.id) + ' und den ' + gname(b.id) + ' steht ' + why + '. Die Spannung zwischen den Nachbarn ist greifbar – die ganze Stadt wartet auf den ersten Schuss.', type: 'spannung', color: '#ff8a3d', gangs: [a.id, b.id], big: true, title: 'Alte Rechnung', hd: 1, prio: 2 }); }

// Wahlkampf: Bürgermeisterwahl alle 60 Tage – Gangs spenden für Kandidatinnen, das Ergebnis hat Folgen
function v11Elec(S) { const o = offBy(S, 'buergermeisterin'); if (!o) return; const d = S.day % 60; const E = S.elec;
  if (d === 48 && S.day > 40 && (!E || E.done)) { const D = offDef('buergermeisterin'); const strict = o.integ < 60; const nm = D.names.filter(n => n !== o.name); const c2 = { name: pick(S, nm), integ: strict ? ri(S, 78, 94) : ri(S, 18, 34) };
    const inc = { name: o.name, integ: o.integ, inc: 1 }; S.elec = { start: S.day, day: S.day + 12, c: [inc, c2].map(c => Object.assign(c, { law: c.integ >= 60, don: {}, sum: 0 })) };
    const L = S.elec.c.find(c => c.law), H = S.elec.c.find(c => !c.law);
    log(S, { text: 'Wahlkampf! Am Tag ' + S.elec.day + ' wählt die Stadt: ' + (L ? L.name + ' („Aufräumen mit den Gangs“)' : '') + (L && H ? ' gegen ' : '') + (H ? H.name + ' („Weniger Polizei, mehr Freiheit“)' : '') + '. In den Hinterzimmern zählen die Gangs schon ihr Geld.', type: 'stadt', color: '#ffc23d', gangs: [], prio: 2, elec: 1 }); return; }
  if (!E || E.done) return;
  if (S.day === E.start + 4) { /* Spenden: wer Hitze hat oder die Amtsinhaberin gekauft hat, unterstützt die weiche Kandidatin – wer eine starke Konkurrenz fürchtet, die harte */
    const H = E.c.find(c => !c.law), L = E.c.find(c => c.law); const top = alive(S).slice().sort((a, b) => strength(b) - strength(a))[0];
    alive(S).forEach(g => { if (g.money < 50000) return; let c = null; if (H && (g.heat > 45 || o.owner === g.id || T(g).gier > 65)) c = H; else if (L && top && top.id !== g.id && strength(top) > strength(g) * 1.6 && rnd(S) < 0.35) c = L; if (!c || rnd(S) < 0.4) return;
      const amt = Math.round(Math.min(60000, g.money * rr(S, 0.05, 0.1)) / 500) * 500; if (amt < 3000) return; g.money -= amt; led(S, g, 'Wahlkampfspende', -amt); c.don[g.id] = (c.don[g.id] || 0) + amt; c.sum += amt; v12Don(S, g, c.don[g.id]); });
    E.c.forEach(c => { const ds = Object.keys(c.don).map(Number).sort((a, b) => c.don[b] - c.don[a]); if (!ds.length) return;
      log(S, { text: 'Wahlkampfkasse von ' + c.name + ': ' + money$(c.sum) + ' aus dunklen Quellen – ' + ds.slice(0, 3).map(i => 'die ' + gname(i) + ' (' + money$(c.don[i]) + ')').join(', ') + '. Offiziell weiß niemand etwas.', type: 'korruption', color: '#ffc23d', gangs: ds.slice(0, 3), prio: 1, secret: rnd(S) < 0.5, elec: 1 }); });
    return; }
  if (S.day < E.day) return;
  // Wahltag: Stimmung (Gewalt der letzten 60 Tage → Law & Order), Geld, Presse-Image der Spender, Zufall
  const kills = (S.events || []).filter(e => e.day > S.day - 60 && (e.type === 'kampf' || e.type === 'rache' || e.title === 'Blutbad' || e.title === 'Polizistenmord')).length;
  const sc = E.c.map(c => { let s = 50 + (c.inc ? 4 : 0) + rr(S, -14, 14) + c.sum / 9000; Object.keys(c.don).forEach(i => { s += pressOf(S.gangs[i]) / 10; }); if (c.law) s += Math.min(9, kills / 18); return s; });
  const wi = sc[0] >= sc[1] ? 0 : 1; const W = E.c[wi], Lz = E.c[1 - wi]; const pct = Math.round(50 + Math.min(24, Math.abs(sc[0] - sc[1]) * 0.8)); E.done = 1; E.win = W.name; E.law = W.law; E.pct = pct;
  if (!W.inc) { const old = o.name; const og = o.owner >= 0 ? S.gangs[o.owner] : null; replaceOfficial(S, o, 'Wahl verloren'); o.name = W.name; o.integ = W.integ; offHist(S, o, 'Gewählt ' + (pct >= 60 ? 'deutlich' : pct >= 53 ? 'klar' : 'knapp') + ' gegen ' + old + '.'); if (og && og.alive) og.respect = clamp(og.respect - 3, 0, 100); }
  else { o.integ = W.integ; offHist(S, o, 'Wiedergewählt (' + (pct >= 60 ? 'deutlich' : pct >= 53 ? 'klar' : 'knapp') + ').'); }
  let txt = 'Wahlnacht: ' + W.name + ' gewinnt ' + (pct >= 60 ? 'deutlich' : pct >= 53 ? 'klar' : 'knapp') + ' gegen ' + Lz.name + '. ';
  if (W.law) { S.elecPol = { m: 1.15, until: S.day + 60 }; txt += 'Die neue Linie heißt „Null Toleranz“: 60 Tage lang mehr Polizei auf den Straßen.'; Object.keys(Lz.don).forEach(i => { const g = S.gangs[i]; if (g && g.alive) g.heat = clamp(g.heat + 8, 0, 100); }); if (Object.keys(Lz.don).length) txt += ' Wer auf die Gegenseite gesetzt hat, steht jetzt unter Beobachtung (' + Object.keys(Lz.don).map(i => gname(+i)).join(', ') + ').'; }
  else { S.elecPol = { m: 0.9, until: S.day + 60 }; txt += 'Das Polizeibudget wird gekürzt – 60 Tage lang weniger Razzien.'; const ds = Object.keys(W.don).map(Number).sort((a, b) => W.don[b] - W.don[a]); const tg = ds.length ? S.gangs[ds[0]] : null;
    if (tg && tg.alive && W.don[tg.id] >= 8000) { o.owner = tg.id; o.bought = S.day; offHist(S, o, 'Steht nach der Wahl auf der Gehaltsliste der ' + tg.name + '.'); txt += ' Die größte Spende kam von den ' + gname(tg.id) + ' – die neue Bürgermeisterin weiß, wem sie ihr Amt verdankt.'; } }
  (S.elecHist = S.elecHist || []).push({ d: S.day, win: W.name, lose: Lz.name, law: W.law, pct, don: W.don, donL: Lz.don }); if (S.elecHist.length > 12) S.elecHist.shift();
  log(S, { text: txt, type: 'stadt', color: W.law ? '#7fb0ff' : '#ffc23d', gangs: Object.keys(W.don).map(Number).slice(0, 3), big: true, title: 'Wahlnacht', hd: 1, prio: 2, elec: 1 }); }
function elecPolDaily(S) { const P = S.elecPol; if (!P) return; if (P.until <= S.day) { S.elecPol = null; return; } if (!S.city.budgetUntil || S.city.budgetUntil <= S.day) { S.city.budget = P.m; S.city.budgetUntil = S.day + 1; } }

// Aufstieg & Fall: überdehnte Imperien zerbrechen, ausgeblutete Gangs werden geschluckt, in Lücken wächst Neues
function v11Fall(S) { if (S.day < 90 || S.day % 5) return; const al = alive(S); const tot = S.cells.filter(c => c.owner >= 0).length || 1; const avg = tot / Math.max(1, al.length);
  // 1) Imperiums-Krise: großes Revier, zu wenig Leute pro Block, Kriege oder leere Kasse → ein Bezirkschef sagt sich los
  al.forEach(g => { if (!g.alive || (g.crisisCd || 0) > S.day) return; const bl = owned(S, g.id).length; if (bl < Math.max(22, avg * 1.7)) return;
    const stretch = bl / Math.max(1, g.members); const wars = activeWars(S).filter(w => w.A.includes(g.id) || w.B.includes(g.id)).length; const boss = S.ch[g.leader.cid];
    const risk = 0.025 + Math.max(0, stretch - 0.45) * 0.14 + wars * 0.03 + (g.money < 10000 ? 0.06 : 0) + (boss && boss.st === 'knast' ? 0.05 : 0) + Math.max(0, bl / tot - 0.12) * 0.7; /* Phase 2 */
    if (rnd(S) > risk) return; const cand = g.lts.filter(l => S.ch[l.cid] && S.ch[l.cid].st === 'frei' && S.ch[l.cid].post !== 'rh' && !(g.vize && g.vize.cid === l.cid)).sort((a, b) => (S.ch[b.cid].tr.ehrgeiz || 0) - (S.ch[a.cid].tr.ehrgeiz || 0))[0]; if (!cand) return;
    if (alive(S).length >= 18) return; g.crisisCd = S.day + 70; /* Phase 2: Cap 18 */
    const ng = splinterX(S, g, cand, 'Imperium in der Krise: Die ' + gname(g.id) + ' sind zu groß geworden – ' + bl + ' Blocks, zu wenig Leute, zu viele Fronten. Bezirkschef „' + cand.name + '“ sagt sich mit seinem Bezirk los.');
    if (ng) { S.stats.v11 = S.stats.v11 || {}; S.stats.v11.krise = (S.stats.v11.krise || 0) + 1; g.respect = clamp(g.respect - 6, 0, 100); } });
  // 2) Übernahme: ausgeblutete Gang (≤ 3 Blocks oder ≤ 10 Leute) wird von einem starken Nachbarn geschluckt
  alive(S).forEach(g => { if (!g.alive || S.day - (g.born || 0) < 40) return; const bl = owned(S, g.id).length; if (bl > 3 && g.members > 10) return; if (rnd(S) > 0.32) return; /* Phase 2: etwas häufiger schlucken → Ø lebend ~14–15 */
    const nb = new Set(); owned(S, g.id).forEach(c => neigh(S, c).forEach(n => { if (n.owner >= 0 && n.owner !== g.id) nb.add(n.owner); })); const big = [...nb].map(i => S.gangs[i]).filter(o => o && o.alive && strength(o) > strength(g) * 2).sort((a, b) => strength(b) - strength(a))[0]; if (!big) return;
    const lname = g.leader.name; g.endHow = 'geschluckt'; fuse(S, big, g); S.stats.v11 = S.stats.v11 || {}; S.stats.v11.schluck = (S.stats.v11.schluck || 0) + 1;
    log(S, { text: 'Geschluckt: Ausgeblutet und pleite geben die ' + gname(g.id) + ' auf. ' + (/„/.test(lname) ? lname : '„' + lname + '“') + ' übergibt die letzten ' + bl + ' Blocks an die ' + gname(big.id) + ' – wer bleibt, trägt ab heute deren Farben.', type: 'ende', color: big.color, gangs: [big.id, g.id], big: true, title: 'Geschluckt!', hd: 1, prio: 2 }); });
  // 3) Neue Gang: wenn Platz ist und es freie Blocks gibt
  if (alive(S).length < 13 && rnd(S) < 0.28) { const ng = spawnGang(S); /* Phase 2: Bremse – Ø ~14–15, Cap 18 */ if (ng) { ng.born = S.day; S.stats.v11 = S.stats.v11 || {}; S.stats.v11.neu = (S.stats.v11.neu || 0) + 1; } } }
function splinterX(S, g, lt, text) { /* wie splinter(), nimmt aber den Bezirk mit (bis zu 6 Blocks) und erlaubt bis zu 14 Gangs */
  const cs = owned(S, g.id).filter(c => !(c.x === g.hq[0] && c.y === g.hq[1])); if (cs.length < 8 || g.members < 14) return null;
  const ng = splinter(S, g, lt, text, [], 18); if (!ng) return null; /* Phase 2 */ g.lts = g.lts.filter(l => l.cid !== lt.cid); /* Bezirkschef verlässt den Kader */
  const seedQ = quarterOf(ng.hq[0], ng.hq[1]); const more = owned(S, g.id).filter(c => quarterOf(c.x, c.y) === seedQ && !(c.x === g.hq[0] && c.y === g.hq[1])).sort((a, b) => (Math.abs(a.x - ng.hq[0]) + Math.abs(a.y - ng.hq[1])) - (Math.abs(b.x - ng.hq[0]) + Math.abs(b.y - ng.hq[1]))).slice(0, 3);
  more.forEach(c => c.owner = ng.id); ng.born = S.day; return ng; }

// Eingriffs-Bilanz: drei Tage nach einem God-Werkzeug zeigt der Ticker, was daraus wurde (nur echte Folgen)
const TRACE_KEYS = ['gang', 'gang2', 'hearer', 'subj', 'other', 'target', 'a', 'b'];
function traceAdd(S, id, a, ev0) { const t = (TOOLS.find(x => x.id === id) || {}).name || id; if (id === 'netz') return; const gs = []; TRACE_KEYS.forEach(k => { const v = a && a[k]; if (typeof v === 'number' && S.gangs[v] && !gs.includes(v)) gs.push(v); });
  if (a && Array.isArray(a.district)) { const cc = cell(S, a.district[0], a.district[1]); if (cc && cc.owner >= 0 && !gs.includes(cc.owner)) gs.push(cc.owner); }
  gs.forEach(i => { const g = S.gangs[i]; if (g && g.alive) g.godN = (g.godN || 0) + 1; }); /* v1.2 Rekord „Zäheste Gang“ */
  const ids = []; for (let i = ev0; i < S.evId; i++) ids.push(i); if (!ids.length) { const e = log(S, { text: 'Du setzt „' + t + '“ ein.', type: 'spieler', color: '#ff3ea5', gangs: gs.slice(0, 2) }); ids.push(e.id); }
  const P = S.player; P.trace = (P.trace || []).filter(x => !x.done).slice(-8); P.trace.push({ t, id, d: S.day, ids, gs: gs.slice(0, 3), snap: gs.slice(0, 3).map(i => { const g = S.gangs[i]; return { i, m: g.members, b: owned(S, i).length, $: Math.round(g.money), h: Math.round(g.heat), w: activeWars(S).filter(w => w.A.includes(i) || w.B.includes(i)).map(w => w.id), t: alive(S).filter(o => o.id !== i).map(o => [o.id, Math.round((S.ten || {})[tk(i, o.id)] || 0)]) }; }) }); }
function traceDaily(S) { const P = S.player; if (!P || !P.trace) return; P.trace.forEach(x => { if (x.done || S.day - x.d < 3) return; x.done = 1;
  const set = new Set(x.ids); let n = 0; const kinds = {}; (S.events || []).forEach(e => { if (e.id <= x.ids[0] || set.has(e.id)) return; if ((e.causes || []).some(c => set.has(c))) { set.add(e.id); n++; kinds[e.type] = (kinds[e.type] || 0) + 1; } });
  const parts = []; x.snap.forEach(s => { const g = S.gangs[s.i]; if (!g) return; if (!g.alive) { parts.push(gname(s.i) + ': nicht mehr da'); return; } const dm = g.members - s.m, db = owned(S, s.i).length - s.b, dh = Math.round(g.heat) - s.h; const nw = activeWars(S).filter(w => (w.A.includes(s.i) || w.B.includes(s.i)) && !s.w.includes(w.id));
    const L = []; if (dm) L.push((dm > 0 ? '+' : '−') + Math.abs(dm) + ' Mitglieder'); if (db) L.push((db > 0 ? '+' : '−') + Math.abs(db) + ' Blocks'); if (Math.abs(dh) >= 4) L.push('Hitze ' + (dh > 0 ? '+' : '−') + Math.abs(dh)); nw.forEach(w => L.push('neuer Krieg: ' + w.name)); const tb = (s.t || []).map(([o, v]) => [o, Math.round((S.ten || {})[tk(s.i, o)] || 0) - v]).filter(x => S.gangs[x[0]] && S.gangs[x[0]].alive).sort((a, b) => b[1] - a[1])[0]; if (tb && tb[1] >= 8 && !nw.length) L.push('Spannung mit den ' + gname(tb[0]) + ' +' + tb[1]); if (L.length) parts.push(gname(s.i) + ' ' + L.join(', ')); });
  if (!n && !parts.length) return; S.stats.trace = (S.stats.trace || 0) + 1;
  log(S, { text: 'Bilanz deines Eingriffs „' + x.t + '“ (Tag ' + x.d + '): ' + (n ? n + ' Folgeereignis' + (n === 1 ? '' : 'se') + ' gehen direkt darauf zurück' : 'keine direkten Folgeereignisse') + '.' + (parts.length ? ' Seitdem: ' + parts.join(' · ') + '.' : ''), type: 'spieler', color: '#ff3ea5', gangs: x.gs.filter(i => S.gangs[i] && S.gangs[i].alive).slice(0, 2), causes: x.ids.slice(0, 2), trace: 1, prio: 2 }); }); }

// Regisseur: nach langer Flaute kocht ein echter Konflikt hoch (nie, wenn schon Kriege laufen)
function warTopG(S, a, b) { const top = alive(S).slice().sort((x, y) => strength(y) - strength(x)).slice(0, 4).map(g => g.id); return top.includes(a) || top.includes(b); }
function v11Director(S) { if (S.news && S.news.length) { const ln = S.news[S.news.length - 1]; S.lastBig = ln.day; } const idle = S.day - (S.lastBig || 0);
  const P = S.v11pro; if (P && typeof P === 'object' && !P.war && S.day >= P.d + 6 && (S.day >= P.d + 12 || rnd(S) < 0.25)) { P.war = 1; const a = S.gangs[P.a], b = S.gangs[P.b]; if (a && b && a.alive && b.alive && !warBetween(S, a.id, b.id)) { log(S, { text: 'Die alte Rechnung wird beglichen: An der Grenze zwischen den ' + gname(a.id) + ' und den ' + gname(b.id) + ' fallen die ersten Schüsse.', type: 'kampf', color: '#ff2e55', gangs: [a.id, b.id], prio: 2 }); startWar(S, a.id, b.id, 'Alte Rechnung', 1, []); S.stats.v11 = S.stats.v11 || {}; S.stats.v11.prolog = (S.stats.v11.prolog || 0) + 1; return; } }
  if (idle < 10 || activeWars(S).length > 1 || (S.dirCd || 0) > S.day) return; S.dirCd = S.day + 12;
  let best = null, bv = 25; alive(S).forEach(a => alive(S).forEach(b => { if (a.id >= b.id || warBetween(S, a.id, b.id)) return; if ((S.rel[a.id][b.id].pact || 'none') !== 'none') return; const v = (S.ten || {})[tk(a.id, b.id)] || 0; if (v > bv) { bv = v; best = [a, b]; } }));
  if (!best) return; const [a, b] = best; S.stats.v11 = S.stats.v11 || {}; S.stats.v11.dir = (S.stats.v11.dir || 0) + 1;
  if (bv >= 40) { log(S, { text: 'Grenzzwischenfall: Nach Wochen voller Drohungen eskaliert der Streit zwischen den ' + gname(a.id) + ' und den ' + gname(b.id) + ' – ein Streit um einen Parkplatz endet mit Schüssen.', type: 'kampf', color: '#ff2e55', gangs: [a.id, b.id], prio: 2 }); startWar(S, a.id, b.id, 'Grenzzwischenfall', 1, []); }
  else { addTen(S, a.id, b.id, 18); grv(S, a.id, b.id, 'beleid', 'Provokation an der Grenze', 8); log(S, { text: 'Provokation: Leute der ' + gname(a.id) + ' sprühen ihr Zeichen auf die Wände der ' + gname(b.id) + '. Die Spannung zwischen beiden steigt spürbar.', type: 'spannung', color: '#ff8a3d', gangs: [a.id, b.id], prio: 2 }); } }
function v11Daily(S) { armDaily(S); if (S.day >= 2) v11Prolog(S); v11Director(S); pressDaily(S); v11Elec(S); elecPolDaily(S); v11Fall(S); traceDaily(S); v12Daily(S); }

function useToolT(S, id, a) { const ev0 = S.evId; const r = useTool(S, id, a); if (r && r.ok) traceAdd(S, id, a || {}, ev0); return r; } /* v1.1: Eingriffs-Bilanz */
/* ===================== v1.1 ARSENAL: Waffentypen, Seltenheit, Beschaffung ===================== */
const ARM = {
  klinge: { n: 'Klingen & Schlagstöcke', s: 'Klingen', r: 0, v: 0.6, h: 0, p: 120, i: 'sword', d: 'Billig und leise, kaum Hitze – aber schwach.' },
  pistole: { n: 'Pistolen', s: 'Pistolen', r: 0, v: 1, h: 0, p: 320, i: 'target', d: 'Der Standard auf der Straße.' },
  schrot: { n: 'Schrotflinten', s: 'Schrotflinten', r: 1, v: 1.1, h: 0.006, p: 700, i: 'shield-half', d: 'Bonus bei der Verteidigung des eigenen Reviers.' },
  mp: { n: 'Maschinenpistolen', s: 'MPs', r: 2, v: 1.25, h: 0.02, p: 1500, i: 'zap', d: 'Bonus bei Drive-bys und Hinterhalten.' },
  sturm: { n: 'Sturmgewehre', s: 'Sturmgewehre', r: 2, v: 1.45, h: 0.03, p: 2800, i: 'swords', d: 'Großer Bonus in Kriegen und bei Konvoi-Überfällen.' },
  sniper: { n: 'Scharfschützengewehre', s: 'Scharfschützengewehre', r: 3, v: 1.3, h: 0.06, p: 9500, i: 'crosshair', d: 'Attentate auf Anführer, Coup-Rolle „Schütze“.' },
  spreng: { n: 'Sprengstoff', s: 'Sprengstoff', r: 3, v: 0.8, h: 0.06, p: 6000, i: 'bomb', d: 'Tresor- und Geldtransporter-Coups, Anschläge auf Gebäude.' },
  weste: { n: 'Panzerwesten', s: 'Panzerwesten', r: 2, v: 0, h: 0, p: 900, i: 'shield', d: 'Weniger Tote und Verletzte im Kampf.', eq: 1 },
  /* v1.2: neue Waffen */
  revolver: { n: 'Revolver', s: 'Revolver', r: 1, v: 1.08, h: 0.002, p: 480, i: 'crosshair', d: 'Robust und präzise – etwas besser als die Pistole.' },
  mg: { n: 'Maschinengewehre', s: 'Maschinengewehre', r: 3, v: 1.6, h: 0.07, p: 12000, i: 'flame', d: 'Stellungswaffe: großer Bonus bei der Verteidigung im Krieg. Sehr laut.' },
  /* v1.2: Ausrüstung (zählt nicht als Waffe) */
  fahrzeug: { n: 'Fluchtwagen & Transporter', s: 'Fahrzeuge', r: 1, v: 0, h: 0, p: 3500, i: 'car', d: 'Coups gelingen leichter, Konvoi-Überfälle schneller. Ein Coup kann den Wagen kosten.', eq: 1 },
  funk: { n: 'Funk & Abhörtechnik', s: 'Funkgeräte', r: 2, v: 0, h: 0, p: 2200, i: 'radio', d: 'Spitzel werden schneller enttarnt, Konvois besser gewarnt.', eq: 1 },
  medkit: { n: 'Medkits & Sanitäter-Taschen', s: 'Medkits', r: 1, v: 0, h: 0, p: 400, i: 'bandage', d: 'Rettet Verwundete im Kampf. Wird verbraucht.', eq: 1 },
  tarnung: { n: 'Tarnung & falsche Papiere', s: 'Tarn-Sets', r: 2, v: 0, h: 0, p: 1800, i: 'eye-off', d: 'Weniger Hitze, Razzien finden weniger Waffen.', eq: 1 },
  /* v1.4: Störsender & Tech */
  tech: { n: 'Störsender & Tech', s: 'Tech-Geräte', r: 2, v: 0, h: 0, p: 2600, i: 'cpu', d: 'Störsender, Drohnen, Nachtsicht, Cyberdecks: Coups und Aufklärung (je nach Modell).', eq: 1 }
};
const ARM_EQ = ['weste', 'fahrzeug', 'funk', 'medkit', 'tarnung', 'tech'];
const ARM_RAR = [['gewöhnlich', '#9aa0ad'], ['normal', '#3cff8f'], ['selten', '#4da3ff'], ['sehr selten', '#b46bff'], ['legendär', '#ffc23d']];
const ARM_W = ['mg', 'spreng', 'sniper', 'sturm', 'mp', 'schrot', 'revolver', 'pistole', 'klinge']; const ARM_ALL = ARM_W.concat(ARM_EQ); // Wert absteigend (Beschlagnahme-Reihenfolge)
const ARM_BEST = ['mg', 'sturm', 'sniper', 'mp', 'schrot', 'revolver', 'pistole', 'spreng', 'klinge']; // Kampfwert absteigend
const ARM_GEN = ['pistole', 'klinge', 'pistole', 'schrot', 'pistole', 'klinge', 'revolver', 'pistole', 'klinge', 'schrot'];
const ARM_LOSS = ['pistole', 'klinge', 'pistole', 'klinge', 'schrot', 'pistole', 'klinge'];
const ARM_LEG = [
  ['leg_deagle', 'pistole', 'Vergoldete Großkaliber-Pistole des alten Paten', 'Mit ihr hat der alte Pate dreißig Jahre lang Verträge „unterschrieben“. Wer sie trägt, dem gehört die Straße.'],
  ['leg_witwe', 'sniper', 'Scharfschützengewehr „Witwenmacher“', 'Ein Ex-Elitesoldat hat damit elf Ziele auf über einen Kilometer getroffen. Elf Kerben im Schaft.'],
  ['leg_tommy', 'mp', 'Tommy Gun „Chicago 1929“', 'Original-Trommelmagazin, Walnussgriff. Ein Museumsstück – das immer noch schießt.'],
  ['leg_nelke', 'sturm', 'Kalaschnikow „Rote Nelke“', 'Perlmutt-Griff, eine rote Nelke ins Holz geschnitzt. Aus einem Bürgerkrieg in die Stadt geschmuggelt.'],
  ['leg_katana', 'klinge', 'Damaszener-Katana „Mondsichel“', 'Dreihundert Jahre alt, rasiermesserscharf. Wer damit droht, muss selten zuschlagen.'],
  ['leg_schwestern', 'schrot', 'Silberne Doppelflinte „Zwei Schwestern“', 'Zwei Läufe, graviert mit den Namen zweier Schwestern, die niemand mehr kennt.'],
  ['leg_oelung', 'pistole', 'Revolver „Letzte Ölung“ des Hafenkönigs', 'Sechs Kammern, ein Kreuz auf dem Griff. Der Hafenkönig hat nie nachladen müssen.'],
  ['leg_uzi', 'mp', 'Goldene Maschinenpistole „Neonkönigin“', 'Vergoldet, mit Strasssteinen besetzt – laut, protzig, legendär. Jede Gang will sie.'],
  /* v1.2: neue Unikate */
  ['leg_jungfrau', 'mg', 'Maschinengewehr „Eiserne Jungfrau“', 'Aus einem Kasernendepot verschwunden, nie wieder aufgetaucht – bis jetzt. Wer es auf dem Dach hat, muss nicht verhandeln.'],
  ['leg_prediger', 'revolver', 'Revolver „Sonntagsprediger“', 'Elfenbeingriff, eine Bibelstelle in den Lauf graviert. Der alte Besitzer hat nur sonntags geschossen.'],
  ['leg_sarg', 'fahrzeug', 'Gepanzerte Limousine „Der Sarg“', 'Schwarz, drei Tonnen, Panzerglas. Ein Ex-Präsident ist darin zweimal einem Anschlag entkommen.'],
  /* v1.4: Schwarzmarkt-Legenden (nie Startbesitz) */
  ['leg_panzer', 'fahrzeug', 'Gepanzerter Wagen „Bunker“', 'Ein Radpanzer aus Armeebeständen, umlackiert in Nachtschwarz. Kein Konvoi, keine Barrikade hält ihn auf.'],
  ['leg_exo', 'weste', 'Prototyp-Exoskelett „Titan“', 'Ein Kampfanzug aus einem geheimen Rüstungslabor. Wer ihn trägt, geht durch Kugelhagel spazieren.'],
  ['leg_chip', 'tech', 'Cyber-Chip „Ares-7“ für Kampf-Roboter', 'Der Steuer-Chip eines Militär-Kampfroboters. Eingebaut in einen Schrott-Roboter, macht er ihn zur wandelnden Festung.']
];
if (FZ && Array.isArray(FZ.LEG)) FZ.LEG.forEach(x => { if (x && !ARM_LEG.some(y => y[0] === x[0]) && ARM[x[1]]) ARM_LEG.push(x); }); /* Update 2 (Punkt 24): neue Unikate */
ARM_LEG.forEach(([k, wk, n, d]) => { TREAS[k] = { cat: 'schatz', legW: 1, wk, name: n, price: 120000, r: 1.4, loy: 0.6, inf: 0, def: 0, icon: ARM[wk].i, col: '#ffc23d', d }; });
const ARM_GIFT = { klinge: 16, pistole: 10, revolver: 8, schrot: 8, mp: 6, sturm: 4, mg: 1, sniper: 1, spreng: 2, weste: 10, fahrzeug: 2, funk: 4, medkit: 12, tarnung: 4, tech: 2 };
const ARM_DEALER = ['„Der Schweizer“', '„Onkel Boris“', '„Madame Kalibra“', '„Der Zahnarzt“', '„Kroatischer Hans“', '„Señor Plomo“'];
function armSync(g) { let A = g.arm; if (g.weapons < 0 || g.weapons !== g.weapons) g.weapons = 0; g.weapons = Math.round(g.weapons);
  if (!A) { const w = g.weapons; A = g.arm = { klinge: w - Math.round(w * 0.7), pistole: Math.round(w * 0.7) }; ARM_ALL.forEach(k => { if (A[k] == null) A[k] = 0; }); g.armI = 0; return A; }
  if (A.mg == null || A.tarnung == null || A.tech == null) ARM_ALL.forEach(k => { if (A[k] == null || A[k] !== A[k]) A[k] = 0; }); /* v1.2: neue Typen */
  let tot = 0; for (const k of ARM_W) tot += A[k]; let d = g.weapons - tot;
  if (d > 0) { let i = g.armI || 0; for (; d > 0; d--) { i = (i + 1) % ARM_GEN.length; A[ARM_GEN[i]]++; } g.armI = i; }
  else if (d < 0) { let n = -d, i = g.armI || 0; while (n > 0 && tot > 0) { if (A.pistole + A.klinge + A.schrot > 0) { i = (i + 1) % ARM_LOSS.length; const k = ARM_LOSS[i]; if (A[k] > 0) { A[k]--; n--; tot--; } } else { const k = ARM_BEST.slice().reverse().find(x => A[x] > 0); A[k]--; n--; tot--; } } g.armI = i; }
  return A; }
function armAdd(g, k, n) { const A = armSync(g); n = Math.max(0, Math.round(n)); A[k] += n; if (!ARM[k].eq) g.weapons += n; return n; }
function armTake(g, k, n) { const A = armSync(g); n = Math.min(A[k], Math.max(0, Math.round(n))); A[k] -= n; if (!ARM[k].eq) g.weapons -= n; return n; }
function armList(o) { return ARM_ALL.filter(k => o[k] > 0).map(k => o[k] + ' ' + (o[k] === 1 ? armSing(k) : ARM[k].s)).join(', '); }
function armSing(k) { return { klinge: 'Klinge', pistole: 'Pistole', revolver: 'Revolver', schrot: 'Schrotflinte', mp: 'MP', sturm: 'Sturmgewehr', mg: 'Maschinengewehr', sniper: 'Scharfschützengewehr', spreng: 'Sprengsatz', weste: 'Panzerweste', fahrzeug: 'Fahrzeug', funk: 'Funkgerät', medkit: 'Medkit', tarnung: 'Tarn-Set', tech: 'Tech-Gerät' }[k]; }
// Razzien & Zoll: zuerst die wertvollsten Stücke
function armSeize(g, n) { armSync(g); const got = {}; let left = Math.max(0, Math.round(n * (1 - 0.3 * armSh(g, 'tarnung')))); { const A = g.arm; ['funk', 'fahrzeug'].forEach(k => { const t = armTake(g, k, Math.min(A[k], Math.floor(n / 25))); if (t) got[k] = t; }); } for (const k of ARM_W) { if (left <= 0) break; const t = armTake(g, k, left); if (t) { got[k] = t; left -= t; } } return got; }
function armQ(g) { const A = armSync(g); const m = Math.max(1, g.members); let left = m, Q = 0; for (const k of ARM_BEST) { const t = Math.min(left, A[k]); if (t > 0) Q += t * ARM[k].v * (MKF() ? MKF().facT(g, k, t) : 1); left -= t; if (left <= 0) break; } return Math.min(1.25, Q / m); } /* v1.4: Seltenheit der Modelle (moderat, Kappe bleibt 1,25) */
function armSh(g, k) { if (!g) return 0; const A = armSync(g); const f = A[k] > 0 && MKF() ? MKF().eqFac(g, k) : 1; return Math.min(1, A[k] * f / (5 + Math.max(0, g.members) * 0.12)); }
function armVal(g) { const A = armSync(g); return ARM_ALL.reduce((s, k) => s + A[k] * ARM[k].p, 0); }
function armVest(S, g, n) { const MK = MKF(); const pm = g && g.arm && g.arm.medkit > 0 ? 0.2 * armSh(g, 'medkit') + (MK ? 0.08 * MK.perk(S, g, 'heal') : 0) : 0; const p = Math.min(0.6, 0.45 * armSh(g, 'weste') + pm + (MK ? 0.08 * MK.perk(S, g, 'schutz') : 0)); if (!p || n <= 0) return n; let k = 0; for (let i = 0; i < n; i++) if (rnd(S) >= p) k++; if (pm && k < n) { const used = Math.max(1, Math.round((n - k) * pm / p)); armTake(g, 'medkit', used); S.stats.arm = S.stats.arm || {}; S.stats.arm.med = (S.stats.arm.med || 0) + used; } return k; }
function armLegOf(S, gid) { return Object.keys(S.tres || {}).filter(k => TREAS[k] && TREAS[k].legW && S.tres[k].h === gid); }
function armLegFree(S) { return ARM_LEG.map(x => x[0]).filter(k => !(S.tres || {})[k]); }
function armLegGive(S, g, k, how, causes) { S.tres = S.tres || {}; if (S.tres[k] || !TREAS[k]) return null; S.tres[k] = { o: g.id, h: g.id, d: S.day, by: null }; g.respect = clamp(g.respect + 6, 0, 100); chrRuf(S, g, 15);
  S.stats.arm = S.stats.arm || {}; S.stats.arm.leg = (S.stats.arm.leg || 0) + 1; const it = TREAS[k]; if (MKF()) MKF().legKnow(S, k);
  return log(S, { text: (it.wk && ARM[it.wk].eq ? 'Legendäres Stück' : 'Legendäre Waffe') + ': Die ' + gname(g.id) + ' ' + how + ' – ' + it.name + '. ' + it.d, type: 'luxus', color: '#ffc23d', gangs: [g.id], cid: g.leader.cid, prio: 2, big: true, title: 'Legendäre Waffe', causes }); }
function armLoot(S, g, f, src) { const o = { sturm: Math.round(ri(S, 4, 8) * f), mp: Math.round(ri(S, 3, 6) * f), spreng: rnd(S) < 0.6 * f ? ri(S, 1, 2) : 0, sniper: rnd(S) < 0.3 * f ? 1 : 0, mg: rnd(S) < 0.25 * f ? 1 : 0, weste: Math.round(ri(S, 2, 5) * f), funk: rnd(S) < 0.5 * f ? ri(S, 1, 3) : 0, medkit: Math.round(ri(S, 3, 8) * f) };
  Object.keys(o).forEach(k => { if (o[k]) armAdd(g, k, o[k]); }); S.stats.arm = S.stats.arm || {}; S.stats.arm.kv = (S.stats.arm.kv || 0) + 1; (g.armLog = g.armLog || []).push({ d: S.day, t: src + ': ' + armList(o) }); if (g.armLog.length > 12) g.armLog.shift();
  let t = armList(o); if (f >= 1 && rnd(S) < 0.12) { const L = armLegFree(S); if (L.length) { const k = pick(S, L); armLegGive(S, g, k, 'finden in einer Kiste des Waffenkonvois'); t += ' – und eine legendäre Waffe'; } } return t; }
// Coup-Boni: Schütze mit Scharfschützengewehr, Sprengstoff für Tresore
const ARM_VAULT = { zentralbank: 1, privatbank: 1, casino: 1, tresorhq: 1, geldtransporter: 1, goldzug: 1 };
function armCoup(S, h, g) { if (!g) return 0; const A = armSync(g); let p = MKF() ? 0.03 * MKF().perk(S, g, 'coup') + 0.03 * MKF().perk(S, g, 'praez') * (h.crew.some(x => x.r === 'schuetze' && x.st === 'ok') ? 1 : 0) : 0; /* v1.4: Perks */ if (A.sniper > 0 && h.crew.some(x => x.r === 'schuetze' && x.st === 'ok')) p += 0.04; if (A.spreng > 0 && ARM_VAULT[h.k]) p += 0.05; if (A.fahrzeug > 0) p += 0.03 * Math.min(1, A.fahrzeug / 3); return p; }
function armCoupUse(S, h, g) { if (g && ARM_VAULT[h.k] && armSync(g).spreng > 0) { armTake(g, 'spreng', 1); h.spreng = 1; } if (g && armSync(g).fahrzeug > 0 && rnd(S) < 0.35) { armTake(g, 'fahrzeug', 1); h.car = 1; (g.armLog = g.armLog || []).push({ d: S.day, t: 'Fluchtwagen nach dem Coup abgefackelt: −1 Fahrzeug' }); if (g.armLog.length > 12) g.armLog.shift(); } }
function armRaid(F, g) { const MK = MKF(); return 0.1 * armSh(F, 'sturm') + 0.05 * armSh(F, 'mp') + 0.04 * armSh(F, 'fahrzeug') - 0.06 * armSh(g, 'sturm') - 0.05 * armSh(g, 'funk') + (MK ? 0.04 * MK.perk(null, F, 'raid') - 0.04 * MK.perk(null, g, 'spy') : 0); }
function armMain(S, c) { const g = S.gangs[c.gang]; if (!g || c.gang < 0) return null; const L = armLegOf(S, g.id).filter(k => !ARM[TREAS[k].wk].eq);
  if (L.length) { const own = L.find(k => S.tres[k].by === c.id); if (own) return { k: TREAS[own].wk, n: TREAS[own].name, r: 4 }; if (c.role === 'boss') return { k: TREAS[L[0]].wk, n: TREAS[L[0]].name, r: 4 }; }
  const A = armSync(g); const seq = ARM_BEST.filter(k => k !== 'spreng'); const tot = seq.reduce((s, k) => s + A[k], 0); if (!tot) return { k: null, n: 'unbewaffnet', r: 0 };
  let p = c.role === 'boss' ? 0 : c.role === 'kader' || c.post ? (c.id % 3) : ((c.id * 2654435761) >>> 0) % Math.max(1, g.members); if (p >= tot) return { k: null, n: 'unbewaffnet', r: 0 };
  for (const k of seq) { if (p < A[k]) return { k, n: armSing(k), r: ARM[k].r }; p -= A[k]; } return { k: 'pistole', n: 'Pistole', r: 0 }; }
function armHasDeal(S, g) { return (g.biz || []).some(b => ['schmuggel', 'hafenlager', 'dumschlag', 'reederei'].includes(b.k)) || owned(S, g.id).some(c => c.type === 'hafen'); }
function armDealer(S) { const al = alive(S); if (!al.length) return; const nm = pick(S, ARM_DEALER); const D = S.armD = { d: S.day, n: nm, off: [] };
  const med = al.map(g => owned(S, g.id).length).sort((a, b) => a - b)[Math.floor(al.length / 2)] || 0; const nOff = ri(S, 3, 5);
  for (let i = 0; i < nOff; i++) { const r = rnd(S); const k = r < 0.22 ? 'pistole' : r < 0.33 ? 'klinge' : r < 0.42 ? 'revolver' : r < 0.53 ? 'schrot' : r < 0.61 ? 'weste' : r < 0.66 ? 'medkit' : r < 0.7 ? 'fahrzeug' : r < 0.74 ? 'funk' : r < 0.78 ? 'tarnung' : r < 0.87 ? 'mp' : r < 0.94 ? 'sturm' : r < 0.965 ? 'spreng' : r < 0.985 ? 'sniper' : 'mg'; if (PAT && !PAT.armOk(S, k)) continue; /* v1.3: Ära */
    const R = ARM[k].r; const n = k === 'sniper' || k === 'mg' ? 1 : k === 'spreng' || k === 'fahrzeug' ? ri(S, 1, 3) : k === 'medkit' ? ri(S, 8, 16) : R >= 2 ? ri(S, 3, 7) : ri(S, 5, 12);
    const cand = al.filter(g => { const ok = R < 2 || (g.respect >= 35 || (g.ruf || 0) >= 150 || armHasDeal(S, g)); const ok3 = R < 3 || (g.ruf || 0) >= 250 || g.respect >= 55; return ok && ok3; });
    const w = g => { const small = owned(S, g.id).length <= med; const war = activeWars(S).some(x => x.A.includes(g.id) || x.B.includes(g.id)); const need = g.weapons < g.members * 1.2 ? 1.4 : 0.6; return (R < 2 && small ? 1.8 : 1) * (1 + g.respect / 100 + (R >= 2 ? (g.ruf || 0) / 500 : 0)) * (war ? 1.5 : 1) * need; };
    let price = Math.round(ARM[k].p * n * rr(S, 0.9, 1.2) / 100) * 100; const cs = cand.filter(g => g.money >= price * 1.4); if (!cs.length) { D.off.push({ k, n, p: price, b: -1 }); continue; }
    const tw = cs.reduce((s, g) => s + w(g), 0); let x = rnd(S) * tw, b = cs[0]; for (const g of cs) { x -= w(g); if (x <= 0) { b = g; break; } }
    if (R < 2 && owned(S, b.id).length <= med) price = Math.round(price * 0.8 / 100) * 100; // Kleine Gangs bekommen Rabatt
    b.money -= price; led(S, b, 'Waffenhändler ' + nm + ': ' + n + ' ' + ARM[k].s, -price); armAdd(b, k, n); b.heat = clamp(b.heat + (ARM[k].eq ? 0 : R >= 2 ? 2 + R : 0.5), 0, 100); D.off.push({ k, n, p: price, b: b.id });
    (b.armLog = b.armLog || []).push({ d: S.day, t: 'Händler ' + nm + ': ' + n + ' ' + ARM[k].s + ' (' + money$(price) + ')' }); if (b.armLog.length > 12) b.armLog.shift();
    S.stats.arm = S.stats.arm || {}; S.stats.arm.deal = (S.stats.arm.deal || 0) + 1; if (owned(S, b.id).length <= med) S.stats.arm.small = (S.stats.arm.small || 0) + 1;
    if (R >= 2) log(S, { text: 'Waffenhändler ' + nm + ' ist in der Stadt: Die ' + gname(b.id) + ' kaufen ' + n + ' ' + (n === 1 ? armSing(k) : ARM[k].s) + ' für ' + money$(price) + '.', type: 'besitz', color: ARM_RAR[R][1], gangs: [b.id], prio: 1 }); }
  // Legendäres Stück unter der Hand
  const L = armLegFree(S); if (L.length && rnd(S) < 0.16) { const k = pick(S, L); const price = Math.round(rr(S, 80, 140)) * 1000; const cs = al.filter(g => g.money >= price * 1.3 && armLegOf(S, g.id).length < 2);
    if (cs.length) { const tw = cs.reduce((s2, g) => s2 + 1 + (g.ruf || 0) / 200 + g.respect / 50, 0); let x = rnd(S) * tw, b = cs[0]; for (const g of cs) { x -= 1 + (g.ruf || 0) / 200 + g.respect / 50; if (x <= 0) { b = g; break; } } b.money -= price; led(S, b, 'Legendäre Waffe: ' + TREAS[k].name, -price); D.off.push({ k: 'leg', leg: k, n: 1, p: price, b: b.id }); armLegGive(S, b, k, 'kaufen für ' + money$(price) + ' beim Waffenhändler ' + nm); } } }
function armHeat(g) { const A = armSync(g); let h = 0; for (const k of ARM_W) h += A[k] * ARM[k].h; const MK = MKF(); if (MK) h *= 1 - 0.35 * MK.perk(null, g, 'leise'); return Math.min(1.5, h); }
function armDaily(S) {
  const al = alive(S); al.forEach(g => armSync(g)); S.stats.arm = S.stats.arm || {};
  /* v1.4: keine legendären Stücke mehr zum Spielstart (Legenden nur per Geheimangebot, Auktion oder Coup) */
  // Hitze durch schwere Waffen
  al.forEach(g => { const pz = MKF() ? MKF().perk(S, g, 'protz') : 0; /* Update 2: Protz-Waffen – Ansehen +0,05/Tag, Hitze +0,04/Tag (bei vollem Anteil) */ if (pz > 0) g.respect = clamp(g.respect + 0.05 * pz, 0, 100);
    const h = armHeat(g) - 0.35 * armSh(g, 'tarnung') - (MKF() ? 0.15 * MKF().perk(S, g, 'tarn') : 0) + 0.04 * pz; if (Math.abs(h) > 0.02) g.heat = clamp(g.heat + h, 0, 100); });
  if (MKF()) MKF().daily(S); /* v1.4: Händler-Netzwerk ersetzt den Wochenhändler */
  // Beziehungen: Zollchef & Hafen bringen Gewehre
  if (S.day % 6 === 0) { const zc = offBy(S, 'zollchef'); if (zc && zc.owner >= 0 && S.gangs[zc.owner] && S.gangs[zc.owner].alive) { const g = S.gangs[zc.owner]; const k = rnd(S) < 0.5 ? 'sturm' : 'mp'; armAdd(g, k, 1); (g.armLog = g.armLog || []).push({ d: S.day, t: 'Zollchef lässt eine Kiste durch: 1 ' + armSing(k) }); if (g.armLog.length > 12) g.armLog.shift(); } }
  if (S.day % 7 === 1) al.forEach(g => { if (armHasDeal(S, g) && rnd(S) < 0.3) { const k = rnd(S) < 0.45 ? 'mp' : rnd(S) < 0.65 ? 'sturm' : rnd(S) < 0.5 ? 'weste' : rnd(S) < 0.5 ? 'funk' : 'tarnung'; const nn = k === 'weste' || k === 'funk' || k === 'tarnung' ? 2 : 1; armAdd(g, k, nn); (g.armLog = g.armLog || []).push({ d: S.day, t: 'Hafen-Kontakte: ' + nn + ' ' + (nn === 1 ? armSing(k) : ARM[k].s) }); if (g.armLog.length > 12) g.armLog.shift(); } });
  // Gerücht: Waffenkonvoi (seltenes Coup-Ziel; Gangs, die gerade einen Coup planen, nehmen ihn bevorzugt ins Visier)
  if (S.armKv && S.armKv === S.day) { const took = ((S.hs || {}).list || []).concat((S.hs || {}).arch || []).some(h => h.k === 'waffenkonvoi' && h.d0 >= S.day - 26); S.armKv = 0; if (!took) log(S, { text: 'Der Waffenkonvoi hat die Stadt unbehelligt verlassen – keine Gang hat sich an die Kriegswaffen getraut.', type: 'coup', color: '#b46bff', gangs: [], prio: 1 }); }
  if (S.day > 30 && !S.armKv && (S.armKvL || 0) < S.day - 50 && rnd(S) < 0.02) { S.armKv = S.day + 25; S.armKvL = S.day; S.stats.arm.kvAnn = (S.stats.arm.kvAnn || 0) + 1; log(S, { text: 'Gerücht im Hafen: In den nächsten Wochen soll ein Waffenkonvoi mit Kriegswaffen durch die Stadt rollen. Die Gangs spitzen die Ohren.', type: 'coup', color: '#b46bff', gangs: [], prio: 1 });
    if (OPS && OPS.startHeist && S.hs && (S.hs.next || 0) - S.day < 3650 && S.hs.list.filter(h => h.ph < 5).length < 2 && rnd(S) < 0.4) { /* Update 3: Waffenkonvoi-Coup hält Coup-Deckel (2 laufend) und Coup-Sperre ein */ const busy = new Set(((S.hs || {}).list || []).map(h => h.g)); const cs = al.filter(g => !busy.has(g.id) && g.members >= 25 && gLvl(g) >= 2).sort((a, b) => strength(b) * (1 + T(b).grausam / 100) - strength(a) * (1 + T(a).grausam / 100)); const g = cs.length ? cs[Math.floor(rnd(S) * Math.min(4, cs.length))] : null; if (g) OPS.startHeist(S, g, 'waffenkonvoi'); } }
  // Diebstahl aus vollen Waffenlagern
  al.forEach(g => { const A = g.arm; const rare = A.sturm + A.mp + A.sniper + A.spreng + A.mg; if (rare < 6 || g.weapons < g.members * 1.1) return; const p = Math.min(0.01, 0.002 + rare * 0.00025); if (rnd(S) > p) return;
    const th = al.filter(o => o.id !== g.id && S.rel[o.id][g.id].op < -25).sort((a, b) => S.rel[a.id][g.id].op - S.rel[b.id][g.id].op)[0]; const got = {};
    ['mg', 'sniper', 'spreng', 'sturm', 'mp', 'fahrzeug', 'funk'].forEach(k => { const n = Math.min(A[k], k === 'sturm' || k === 'mp' ? ri(S, 1, 4) : rnd(S) < 0.5 ? 1 : 0); if (n) { armTake(g, k, n); got[k] = n; if (th) armAdd(th, k, n); } }); const t = armList(got); if (!t) return;
    S.stats.arm.dieb = (S.stats.arm.dieb || 0) + 1; if (th) { grv(S, g.id, th.id, 'raub', 'Waffenlager ausgeräumt', 18); addTen(S, g.id, th.id, 12); S.rel[g.id][th.id].op = clamp(S.rel[g.id][th.id].op - 15, -100, 100); }
    log(S, { text: 'Einbruch ins Waffenlager der ' + gname(g.id) + ': ' + (th ? 'Leute der ' + gname(th.id) + ' erbeuten ' : 'Unbekannte erbeuten ') + t + '.' + (th ? ' Die ' + gname(g.id) + ' schwören Rache.' : ' Die Ware taucht auf dem Schwarzmarkt auf.'), type: 'raub', color: '#b46bff', gangs: th ? [g.id, th.id] : [g.id], prio: 2 }); });
  // Waffenhandel unter Verbündeten
  if (S.day % 7 === 5) al.forEach(s => { const A = s.arm; if (A.sturm + A.mp < 8) return; const b = al.find(o => o.id !== s.id && alOf(S, s.id, o.id) >= 2 && activeWars(S).some(w => w.A.includes(o.id) || w.B.includes(o.id)) && o.money > 15000); if (!b || rnd(S) > 0.5) return;
    const k = A.sturm >= 4 ? 'sturm' : 'mp'; const n = Math.min(A[k] - 2, ri(S, 2, 4)); if (n <= 0) return; const price = Math.round(ARM[k].p * n * 1.1 / 100) * 100; if (b.money < price) return;
    armTake(s, k, n); armAdd(b, k, n); b.money -= price; s.money += price; led(S, b, 'Waffenkauf bei den ' + gname(s.id), -price); led(S, s, 'Waffenverkauf an die ' + gname(b.id), price); S.stats.arm.trade = (S.stats.arm.trade || 0) + 1;
    log(S, { text: 'Waffenhandel: Die ' + gname(s.id) + ' verkaufen ' + n + ' ' + ARM[k].s + ' an ihre Verbündeten, die ' + gname(b.id) + ' – für ' + money$(price) + '. Der Krieg bekommt Nachschub.', type: 'besitz', color: ARM_RAR[2][1], gangs: [s.id, b.id], prio: 1 }); });
}

/* ===================== v1.2: Rangliste (Macht, Machtwechsel, Aufsteiger/Absteiger), Kriegsarchiv (Bilanz, Schlachtfelder, Revanche), Rekorde mit Verfolgern ===================== */
function v12Items(S) { const m = {}; chars(S).forEach(c => { if (c.gang >= 0 && c.st !== 'tot' && c.items && c.items.length) m[c.gang] = (m[c.gang] || 0) + itemValue(c); }); return m; }
function v12Cnt(S) { const cnt = {}; S.cells.forEach(c => { if (c.owner >= 0) cnt[c.owner] = (cnt[c.owner] || 0) + 1; }); return cnt; }
/* Macht = Kasse + Geschäfte + Besitz der Mitglieder + 20.000 $ je Block (gleiche Formel wie die Rangliste) */
/* v1.6: Macht = Gang-Respekt (0–1000) statt Geld; Gleichstand: mehr Blocks, dann mehr Mitglieder (nur als Nachkommastelle) */
function gangPower(S, g, cnt) { const bl = cnt ? cnt[g.id] || 0 : owned(S, g.id).length; return Math.round(g.ruf || 0) + Math.min(0.99, bl / 1000 + (g.members || 0) / 100000); }
/* Prognose „Kampf um die Spitze“: Gang-Respekt läuft täglich auf sein Ziel zu (+5 %/−3 % der Differenz) – wann überholt b die a? */
function rufProj(S, g, days) { let v = g.ruf || 0; const tg = rufTarget(S, g); for (let i = 0; i < days; i++) v = v + (tg - v) * (tg > v ? 0.05 : 0.03); return v; }
function topDuel(S, a, b) { const ta = rufTarget(S, a), tb = rufTarget(S, b); let va = a.ruf || 0, vb = b.ruf || 0; for (let d = 1; d <= 60; d++) { va += (ta - va) * (ta > va ? 0.05 : 0.03); vb += (tb - vb) * (tb > vb ? 0.05 : 0.03); if (vb > va) return { d, ta, tb }; } return { d: null, ta, tb }; }
function rankAt(S, back) { const H = S.rkH || []; if (!H.length) return null; const d = S.day - back; let best = null; H.forEach(h => { if (h.d <= d && (!best || h.d > best.d)) best = h; }); return best; }
function v12Rank(S, cnt) { const al = alive(S); const sc = {}; al.forEach(g => sc[g.id] = gangPower(S, g, cnt)); const ord = al.slice().sort((a, b) => sc[b.id] - sc[a.id]); const r = {}; ord.forEach((g, i) => r[g.id] = i + 1);
  S.rkH = S.rkH || []; const L = S.rkH[S.rkH.length - 1]; if (L && L.d === S.day) { L.r = r; L.s = sc; } else { S.rkH.push({ d: S.day, r, s: sc }); if (S.rkH.length > 31) S.rkH.shift(); } return { r, sc, ord }; }
/* Machtwechsel: neue Nr. 1 (muss 2 Tage in Folge vorne liegen) */
function v12Top(S, R) { if (!R.ord.length) return; const T = S.top1 || (S.top1 = { g: null, d: 0, cand: null, cd: 0, h: [] }); const g = R.ord[0];
  if (T.g == null) { T.g = g.id; T.d = S.day; T.h.push({ d: S.day, g: g.id, from: null, s: R.sc[g.id] }); return; }
  if (g.id === T.g) { T.cand = null; return; } const cur = S.gangs[T.g]; if (cur && cur.alive && T.cand !== g.id) { T.cand = g.id; T.cd = S.day; return; } if (cur && cur.alive && S.day - T.cd < 1) return;
  const from = T.g; const held = S.day - T.d; T.g = g.id; T.d = S.day; T.cand = null; T.h.push({ d: S.day, g: g.id, from, s: R.sc[g.id], held }); if (T.h.length > 40) T.h.shift(); S.stats.v12 = S.stats.v12 || {}; S.stats.v12.wechsel = (S.stats.v12.wechsel || 0) + 1;
  chrRuf(S, g, 5); g.respect = clamp(g.respect + 2, 0, 100);
  const big = S.day >= 20 && memOk(S, 'v12top', 25); if (big) memSet(S, 'v12top');
  log(S, { text: 'Machtwechsel an der Spitze: Die ' + gname(g.id) + ' sind jetzt die mächtigste Gang der Stadt' + (S.gangs[from] && S.gangs[from].alive ? ' und lösen die ' + gname(from) + ' nach ' + held + ' Tagen ab' : '') + '. Gang-Respekt +5, Ansehen +2.', type: 'ruhm', color: '#ffc23d', gangs: [g.id].concat(S.gangs[from] && S.gangs[from].alive ? [from] : []), prio: 2, big, title: big ? 'Machtwechsel' : undefined, hd: big ? 1 : undefined, v12top: 1 }); }
/* Aufsteiger & Absteiger der Woche (sonntags): kleiner Bonus bzw. Malus */
function v12Movers(S) { if (S.day < 14 || S.day % 7) return; const now = rankAt(S, 0), old = rankAt(S, 7); if (!now || !old || now.d === old.d) return; let up = null, dn = null;
  Object.keys(now.r).forEach(k => { const id = +k; const g = S.gangs[id]; if (!g || !g.alive || old.r[id] == null) return; const dlt = old.r[id] - now.r[id]; if (dlt >= 1 && (!up || dlt > up.dl)) up = { g, dl: dlt }; if (dlt <= -1 && (!dn || dlt < dn.dl)) dn = { g, dl: dlt }; /* v1.6: Gang-Respekt bewegt sich ruhiger als Geld – schon 1 Platz zählt */ });
  const W = S.week || (S.week = { h: [] }); const e = { d: S.day, up: up ? [up.g.id, up.dl, now.r[up.g.id]] : null, dn: dn ? [dn.g.id, dn.dl, now.r[dn.g.id]] : null }; W.h.push(e); if (W.h.length > 30) W.h.shift(); S.stats.v12 = S.stats.v12 || {};
  if (up) { chrRuf(S, up.g, 4); up.g.respect = clamp(up.g.respect + 2, 0, 100); up.g.recruitB = S.day + 7; S.stats.v12.up = (S.stats.v12.up || 0) + 1; }
  if (dn) { dn.g.respect = clamp(dn.g.respect - 2, 0, 100); S.stats.v12.dn = (S.stats.v12.dn || 0) + 1; }
  if (up || dn) log(S, { text: 'Rangliste der Woche: ' + (up ? 'Aufsteiger sind die ' + gname(up.g.id) + ' (+' + up.dl + (up.dl === 1 ? ' Platz' : ' Plätze') + ', jetzt Platz ' + now.r[up.g.id] + ' – Gang-Respekt +4, Ansehen +2, eine Woche lang mehr Zulauf)' : '') + (up && dn ? '. ' : '') + (dn ? 'Absteiger sind die ' + gname(dn.g.id) + ' (' + dn.dl + (dn.dl === -1 ? ' Platz' : ' Plätze') + ', jetzt Platz ' + now.r[dn.g.id] + ' – Ansehen −2)' : '') + '.', type: 'ruhm', color: '#22d3ee', gangs: [up ? up.g.id : null, dn ? dn.g.id : null].filter(x => x != null), prio: 1, v12week: 1 }); }
/* Prognose: Wer kippt als Nächstes? (nur sichtbare Faktoren) */
function v12Prog(S) { const al = alive(S); const cnt = v12Cnt(S); const tot = Object.values(cnt).reduce((a, b) => a + b, 0) || 1; const avg = tot / Math.max(1, al.length); const now = rankAt(S, 0), old = rankAt(S, 7);
  return al.map(g => { const bl = cnt[g.id] || 0; const wars = activeWars(S).filter(w => w.A.includes(g.id) || w.B.includes(g.id)); const boss = S.ch[g.leader.cid]; const why = []; let r = 0;
    if (bl >= Math.max(22, avg * 1.7)) { const st = bl / Math.max(1, g.members); if (st > 0.45) { r += Math.min(30, (st - 0.45) * 60 + 10); why.push('überdehnt (' + bl + ' Blocks, ' + g.members + ' Leute)'); } }
    if (bl <= 4 || g.members <= 12) { r += 28; why.push('ausgeblutet (' + bl + ' Blocks, ' + g.members + ' Leute)'); }
    if (wars.length) { const wy = Math.max(...wars.map(w => w.weary[g.id] || 0)); r += wars.length * 8 + Math.min(20, wy / 4); why.push(wars.length + (wars.length > 1 ? ' Kriege' : ' Krieg') + (wy >= 40 ? ', kriegsmüde' : '')); }
    if (g.money < 10000) { r += 14; why.push('Kasse fast leer'); } if (boss && boss.st === 'knast') { r += 10; why.push('Boss im Knast'); }
    if (now && old && old.r[g.id] != null && now.r[g.id] - old.r[g.id] >= 2) { r += 8; why.push((now.r[g.id] - old.r[g.id]) + ' Plätze verloren in 7 Tagen'); }
    const ht = g.heat || 0; if (ht >= 70) { r += 8; why.push('Polizei im Nacken'); }
    return { g: g.id, risk: Math.min(99, Math.round(r)), why }; }).filter(x => x.risk > 0).sort((a, b) => b.risk - a.risk); }
/* Kriegsbilanz je Gang, Schlachtfelder, Revanche */
function v12WarEnd(S, w) { const all = w.A.concat(w.B); const wS = w.winner != null ? (w.A.includes(w.winner) ? w.A : w.B) : null;
  all.forEach(id => { const g = S.gangs[id]; if (!g) return; g.wN = (g.wN || 0) + 1; const r = wS ? (wS.includes(id) ? 'S' : 'N') : 'U'; if (r === 'S') g.wW = (g.wW || 0) + 1; else if (r === 'N') g.wL = (g.wL || 0) + 1; else g.wD = (g.wD || 0) + 1; g.wres = (g.wres || []).concat(r).slice(-5); });
  if (w.winner != null && w.loser != null) { const L = (w.loss[w.loser] || {}).blocks || 0, T = Object.values(w.loss).reduce((s, x) => s + (x.tot || 0), 0); if (L >= 2 || T >= 6) { S.rev = (S.rev || []).filter(x => !(x.a === w.loser && x.b === w.winner)); S.rev.push({ a: w.loser, b: w.winner, w: w.name, d: S.day, due: S.day + ri(S, 35, 70), bl: L }); if (S.rev.length > 20) S.rev.shift(); } } }
function v12BF(S, w, e) { if (!e.cell || !Array.isArray(e.cell)) return; const k = e.cell[0] + ',' + e.cell[1]; const B = S.bf || (S.bf = {}); const b = B[k] || (B[k] = { n: 0, w: {}, d: 0 }); b.n++; b.d = S.day; b.w[w.id] = w.name; const ks = Object.keys(b.w); if (ks.length > 4) delete b.w[ks[0]];
  const keys = Object.keys(B); if (keys.length > 160) { keys.sort((x, y) => B[x].n - B[y].n).slice(0, 20).forEach(x => delete B[x]); } }
function v12Revanche(S) { if (!S.rev || !S.rev.length) return; S.rev = S.rev.filter(x => S.day - x.d < 150 && S.gangs[x.a] && S.gangs[x.a].alive && S.gangs[x.b] && S.gangs[x.b].alive);
  for (const x of S.rev) { if (x.done || x.due > S.day || warBetween(S, x.a, x.b)) continue; const a = S.gangs[x.a], b = S.gangs[x.b]; if (strength(a) < strength(b) * 0.75) continue; if (activeWars(S).length >= 3 || rnd(S) > 0.03) continue;
    x.done = S.day; S.stats.v12 = S.stats.v12 || {}; S.stats.v12.rev = (S.stats.v12.rev || 0) + 1; addTen(S, a.id, b.id, 15);
    const w = startWar(S, a.id, b.id, 'Revanche (' + x.w + ')', 1, []); if (w) w.revOf = x.w; break; } }
/* Rekorde: jede Wertung führt eine Bestenliste (beste Leistung je Halter), Platz 2–3 sind die Verfolger */
function recTop(S, C, k, v, g, c, t, hk) { if (!(v > 0) || !CHR_REC[k]) return; const T = C.top || (C.top = {}); const L = T[k] || (T[k] = []); const h = hk != null ? hk : (CHR_REC[k].c ? 'c' + c : 'g' + g);
  const i = L.findIndex(x => x.h === h); if (i >= 0) { if (L[i].v >= v) { if (L[i].v === v) return; return; } L.splice(i, 1); } L.push({ h, v, g, c: c != null ? c : null, d: S.day, t: t || '' }); L.sort((a, b) => b.v - a.v); if (L.length > 6) L.length = 6; }
function v12Rec(S, C, cnt) { const al = alive(S);
  al.forEach(g => { recTop(S, C, 'revier', cnt[g.id] || 0, g.id); recTop(S, C, 'kasse', Math.round(g.money), g.id); recTop(S, C, 'armee', g.members, g.id);
    recTop(S, C, 'siege', g.wW || 0, g.id); recTop(S, C, 'geiseln', g.hostN || 0, g.id); recTop(S, C, 'verrat', g.betrN || 0, g.id); recTop(S, C, 'zaeh', g.godN || 0, g.id);
    const m0 = g.m0 != null ? g.m0 : g.money; const dm = Math.round(g.money - m0); if (g.m0d === S.day - 1 && dm > 0 && !g.fusedD) recTop(S, C, 'tag', dm, g.id, null, 'Tag ' + S.day); g.m0 = g.money; g.m0d = S.day; g.fusedD = 0;
    const H = S.hist || []; let p = null; for (let i = H.length - 1; i >= 0; i--) { if (H[i].d <= S.day - 30) { p = H[i]; break; } } if (p) { const r = p.g.find(x => x[0] === g.id); if (r) { const gain = (cnt[g.id] || 0) - r[1]; if (gain > 0) recTop(S, C, 'aufstieg', gain, g.id, null, 'Tag ' + p.d + '–' + S.day); } } });
  (S.wars || []).forEach(w => { const len = (w.result ? w.end : S.day) - w.start; if (len > 0) recTop(S, C, 'krieg', len, w.a, null, w.name, 'w' + w.id); const tot = w.A.concat(w.B).reduce((s, id) => s + ((w.loss[id] || {}).tot || 0), 0); if (tot > 0) { recTop(S, C, 'blut', tot, w.a, null, w.name, 'w' + w.id); chrRecSet(S, C, 'blut', tot, w.a, null, w.name); } });
  if (!TOP_GARAGE && C.rec.garage) { delete C.rec.garage; C.rh = C.rh.filter(x => x.k !== 'garage'); if (C.top) delete C.top.garage; }
  chars(S).forEach(c => { if (c.gang < 0 || !S.gangs[c.gang]) return; if (TOP_GARAGE && c.st !== 'tot') { const gv = garVal(c); if (gv >= 20000) recTop(S, C, 'garage', gv, c.gang, c.id, autosOf(c).map(k => CATALOG[k].name).slice(0, 2).join(', ')); } if (c.kills > 0) recTop(S, C, 'killer', c.kills, c.gang, c.id); if ((c.bossDays || 0) > 0) recTop(S, C, 'boss', c.bossDays, c.gang, c.id); });
  ['siege', 'geiseln', 'verrat', 'zaeh', 'tag', 'aufstieg'].concat(TOP_GARAGE ? ['garage'] : []).forEach(k => { const L = (C.top || {})[k]; if (L && L[0]) chrRecSet(S, C, k, L[0].v, L[0].g, L[0].c, L[0].t); }); }
function v12Don(S, g, amt) { const C = chrInit(S); recTop(S, C, 'spende', amt, g.id, null, 'Wahl Tag ' + (S.elec && S.elec.day || S.day)); chrRecSet(S, C, 'spende', amt, g.id, null, 'Wahlkampf'); }
/* Wer ist knapp dran? Liefert Verfolger mit Abstand in % und den aktuellen Kandidaten für offene Rekorde */
function recChase(S, k) { const C = chrInit(S); const R = C.rec[k]; const L = ((C.top || {})[k] || []).slice(); const D = CHR_REC[k]; if (!D) return null; const hk = R ? (k === 'krieg' || k === 'blut' ? null : D.c ? 'c' + R.c : 'g' + R.g) : null;
  let run = L.filter(x => (hk ? x.h !== hk : true) && !(R && x.v === R.v && x.g === R.g && x.c === R.c && x.t === R.txt)); if (k === 'krieg' || k === 'blut') { const wk = L.find(x => R && x.v === R.v && x.t === R.txt); run = L.filter(x => x !== wk); }
  run = run.slice(0, 2).map(x => ({ v: x.v, g: x.g, c: x.c, t: x.t, gap: R && R.v > 0 ? Math.max(0, Math.round((1 - x.v / R.v) * 100)) : null }));
  const live = x => { if (D.c) { const c = S.ch[x.c]; if (!c || c.st === 'tot') return null; return k === 'killer' ? c.kills : k === 'boss' ? (c.role === 'boss' ? c.bossDays || 0 : null) : null; } const g = S.gangs[x.g]; if (!g || !g.alive) return null;
    return { revier: owned(S, g.id).length, kasse: g.money, armee: g.members, siege: g.wW || 0, geiseln: g.hostN || 0, verrat: g.betrN || 0, zaeh: g.godN || 0 }[k]; };
  run.forEach(x => { const lv = live(x); x.now = lv != null ? Math.round(lv) : null; x.near = R && R.v > 0 && (lv != null ? lv >= R.v * 0.9 && lv < R.v * 1.0001 + 1e9 : x.gap != null && x.gap <= 5) ? true : false; if (lv != null && R && lv < R.v * 0.9) x.near = false; });
  return { rec: R || null, run, near: run.some(x => x.near), cand: !R && L[0] ? { v: L[0].v, g: L[0].g, c: L[0].c, t: L[0].t } : null }; }
function v12Daily(S) { const cnt = v12Cnt(S); const R = v12Rank(S, cnt); v12Top(S, R); v12Movers(S); v12Revanche(S); const C = chrInit(S); v12Rec(S, C, cnt); if (PAT) PAT.daily(S); if (GCH) GCH.daily(S); }
/* v1.4: Schwarzmarkt-Netzwerk (web/arms.js) */
const MK_M = (root && root.NS_ARMS) || (typeof require === 'function' ? (function () { try { return require('./arms.js'); } catch (e) { return null; } })() : null);
const MK = MK_M && !(typeof process !== 'undefined' && process.env && process.env.NS_NOMK) ? MK_M.install({ rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, gLvl, activeWars, addTen, injure, jail, ARM, ARM_ALL, ARM_W, armAdd, armSync, TREAS, armLegOf, armLegGive, T, armHasDeal, chrRuf: (S, g, n) => chrRuf(S, g, n), patF: () => PAT, mxF: () => _MX_REF }) : null;
function MKF() { return MK; }
/* Mega 2.6: neue Waffen-Modelle (fahrzeuge.js) in den Schwarzmarkt; Luxus-Waffen nicht im Händler-Sortiment, sondern als Prestige-Kauf reicher Bosse */
if (FZ && MK && MK.MD && MK.MT) FZ.ARMS.forEach(a => { if (MK.MD[a.id] || !ARM[a.k]) return; const m = { id: a.id, k: a.k, n: a.n, r: a.r, pm: a.pm, perk: a.perk, d: a.d, vars: a.vars || ['std'], lux: a.lux || 0, slot: a.slot || null, deck: a.deck || 0, drone: a.drone || 0, img: a.img || a.id };
  MK.MD[a.id] = m; if (MK.MODELS) MK.MODELS.push(a.id); if (!a.lux && MK.MT[a.k]) { MK.MT[a.k].push(m); MK.MT[a.k].sort((x, y) => x.r - y.r || x.pm - y.pm); } });
const ARM_LUX = FZ ? FZ.ARMS.filter(a => a.lux).map(a => a.id) : [];
function fzWeekly(S) { if (S.day % 7 || !MK || !MK.item) return; alive(S).forEach(g => { const o = g.armM || {}; let n = 0; ARM_LUX.forEach(id => { n += o[id] || 0; }); if (n) { g.respect = clamp(g.respect + Math.min(0.3, 0.1 * n), 0, 100); g.heat = clamp((g.heat || 0) + 0.3 * n, 0, 100); }
  if (ARM_LUX.length && g.money > 600000 && rnd(S) < 0.06) { const id = pick(S, ARM_LUX); const it = MK.item(id); if (it && g.money > it.price * 3.5 && !(o[id] > 0)) { MK.addM(S, g, id, 1); g.money -= it.price; led(S, g, 'Luxus-Waffe: ' + it.n, -it.price, true); g.respect = clamp(g.respect + 2, 0, 100);
    if (memOk(S, 'luxarm', 20)) { memSet(S, 'luxarm'); log(S, { text: 'Protz im Hauptquartier: Die ' + gname(g.id) + ' leisten sich „' + it.n + '“ für ' + money$(it.price) + '.', type: 'ruhm', color: '#e9b44c', gangs: [g.id], prio: 0 }); } } } });  luxTopWeekly(S); }
/* Balance-Runde 1: Prestige-Käufe der Top-Gangs aus der Gangkasse – die 3 stärksten Gangs (Kasse + Ansehen) leisten sich gelegentlich eine Luxus-Waffe
   oder für Boss bzw. Legende einen Flugwagen auf Raten (Preise unverändert in Millionenhöhe; 20 % an aus Gangkasse + eigener Tasche, Rest in 60 Tagesraten über g.rate wie beim Ultra-Kauf; 6 offene Raten → Pfändung). Selten, teuer, empfindlich. */
let FLUG_K = null;
/* Balance-Runde 2: Top-5-Gangs, Flugwagen ab Gang-Stufe 2, 17 %/Woche, 12 % an, 120 Tagesraten (Rate ≤ 0,8 × Netto), Käufer zahlt bis 60 % der Anzahlung, Gangkasse bleibt danach ≥ 60.000 $; Luxus-Waffen 14 %/Woche ab 120.000 $ Kasse */
/* Update 3: Reiche Gangs (Top 3 nach Kasse) lösen laufende Raten vorzeitig ab, damit der nächste Flug-/Ultra-Wagen möglich wird, und kaufen öfter (flugP ×2, Ultra-Chance ×2,5). Preise bleiben. */
const LUXRICH = { n: 3, flugP: 0.34, ultraK: 2.5, payK: 1.3, reserve: 80000 };
function richTop(S) { return alive(S).filter(g => !g.vassal).sort((a, b) => b.money - a.money).slice(0, LUXRICH.n).map(g => g.id); }
function luxRichWeekly(S) { const st = S.stats || (S.stats = {}); richTop(S).forEach(id => { const g = S.gangs[id]; const r = g.rate; if (!r || !r.per || !r.left) return; const rest = r.per * r.left; if (g.money < rest * LUXRICH.payK + LUXRICH.reserve) return;
    const c = S.ch[r.cid], it = CATALOG[r.k]; g.money -= rest; led(S, g, 'Ablöse: ' + (it ? it.name : 'Ratenvertrag'), -rest, true); g.rate = null; st.rateAbl = (st.rateAbl || 0) + 1; if (c && it) bio(S, c, 'Die Gang löst die Raten für ' + it.name + ' auf einen Schlag ab.'); }); }
const LUXTOP = { n: 5, armMin: 120000, armP: 0.14, armShare: 0.6, flugDay: 90, flugLvl: 2, flugP: 0.17, dp: 0.12, raten: 120, netK: 0.8, reserve: 60000, ownK: 0.6 };
function luxTopWeekly(S) { if (!FLUG_K) FLUG_K = Object.keys(CATALOG).filter(k => CATALOG[k].cat === 'auto' && CATALOG[k].flug).sort((a, b) => CATALOG[a].price - CATALOG[b].price); luxRichWeekly(S);
  const top = alive(S).filter(g => !g.vassal).sort((a, b) => (b.money + b.respect * 3000) - (a.money + a.respect * 3000)).slice(0, LUXTOP.n); const st = S.stats || (S.stats = {});
  const RT = richTop(S); top.forEach(g => { const o = g.armM || {}; const net = Math.max(1, (g.income || 0) - (g.upkeep || 0));
    if (ARM_LUX.length && S.day >= 40 && g.money > LUXTOP.armMin && rnd(S) < LUXTOP.armP) { const L = ARM_LUX.filter(id => !(o[id] > 0)).filter(id => { const it = MK.item(id); return it && it.price <= g.money * LUXTOP.armShare; });
      if (L.length) { const id = pick(S, L), it = MK.item(id); MK.addM(S, g, id, 1); g.money -= it.price; led(S, g, 'Luxus-Waffe: ' + it.n, -it.price, true); g.respect = clamp(g.respect + 2, 0, 100); st.luxArmBuy = (st.luxArmBuy || 0) + 1;
        if (memOk(S, 'luxarm', 10)) { memSet(S, 'luxarm'); log(S, { text: 'Protz im Hauptquartier: Die ' + gname(g.id) + ' leisten sich „' + it.n + '“ für ' + money$(it.price) + ' aus der Gangkasse.', type: 'ruhm', color: '#e9b44c', gangs: [g.id], prio: 0 }); } return; } }
    if (!FLUG_K.length || S.day < LUXTOP.flugDay || g.rate || gLvl(g) < LUXTOP.flugLvl || rnd(S) > (RT.includes(g.id) ? LUXRICH.flugP : LUXTOP.flugP)) return;
    const mem = chars(S).filter(c => c.gang === g.id && c.st === 'frei' && !c.kr && !autosOf(c).some(k => CATALOG[k].flug)); const leg = mem.filter(c => isLegend(c)); const boss = mem.find(c => c.role === 'boss');
    const c = leg.length && (!boss || rnd(S) < 0.5) ? pick(S, leg) : boss; if (!c) return;
    const own = dp0 => Math.min(Math.round(dp0 * LUXTOP.ownK), Math.max(0, Math.round(c.money * 0.7))); /* Käufer zahlt bis zu 60 % der Anzahlung selbst, die Gangkasse den Rest */
    const opts = FLUG_K.filter(k => { const pr = CATALOG[k].price, dp0 = Math.round(pr * LUXTOP.dp); return g.money - (dp0 - own(dp0)) >= LUXTOP.reserve && pr * (1 - LUXTOP.dp) / LUXTOP.raten <= net * LUXTOP.netK; }); if (!opts.length) return;
    const k = rnd(S) < 0.7 ? opts[0] : pick(S, opts), it = CATALOG[k]; const dp = Math.round(it.price * LUXTOP.dp); const fromC = own(dp);
    if (fromC > 0) cm(S, c, -fromC, 'Anzahlung: ' + it.name); g.money -= dp - fromC; led(S, g, 'Anzahlung Flugwagen: ' + it.name, -(dp - fromC), true);
    const cur = c.items.findIndex(x => CATALOG[x] && CATALOG[x].cat === 'auto' && !rateLock(S, c, x)); if (cur >= 0 && autosOf(c).length >= 2) { carSell(S, c, c.items[cur]); c.items.splice(cur, 1); }
    c.items.push(k); iget(S, c, k, 'Gekauft von der Gangkasse der ' + g.name + ' (Anzahlung, Raten)'); repAdd(S, c, it.rep, 'Statussymbol');
    g.rate = { k, cid: c.id, per: Math.round(it.price * (1 - LUXTOP.dp) / LUXTOP.raten), left: LUXTOP.raten, miss: 0, top: 1 }; st.flugBuy = (st.flugBuy || 0) + 1; if (!st.flugFirst) st.flugFirst = S.day;
    bio(S, c, 'Die Gang schenkt ' + (c.sex === 'w' ? 'ihr' : 'ihm') + ' einen Flugwagen: ' + it.name + ' (' + it.price.toLocaleString('de-DE') + ' $) – ' + Math.round(LUXTOP.dp * 100) + ' % an, der Rest in ' + LUXTOP.raten + ' Raten.'); ultraLog(S, c, g, it, 0);
  }); }

/* Update 3 Phase 2: schlankes Speichern – Statisten kürzen, Tote zu Grabsteinen, Standardwerte weglassen. Ändert S nicht. */
function saveSlim(S) {
  const rnd2 = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v;
  const base = JSON.parse(JSON.stringify(Object.assign({}, S, { fx: [], plans: [], _pl: null }), rnd2));
  const DEF = { wounds: 0, kills: 0, arrests: 0, money: 0, until: 0, died: 0, how: '', killer: null, kin: null, gen: 1, rev: null, wanted: 0, post: null, bz: null, scar: null, chrom: 0 };
  Object.keys(base.ch || {}).forEach(id => {
    const c = base.ch[id]; if (!c) return;
    const stat = c.role === 'mitglied' && (c.maxRep || 0) < 50 && !(c.kills > 0) && !c.post && c.st !== 'boss';
    if (c.bio && c.bio.length > (c.st === 'tot' ? 1 : stat ? 4 : 8)) c.bio = c.bio.slice(-(c.st === 'tot' ? 1 : stat ? 4 : 8));
    if (c.car && c.car.length > (c.st === 'tot' ? 1 : 6)) c.car = c.car.slice(-(c.st === 'tot' ? 1 : 6));
    if (c.rec) {
      if (c.rec.m && c.rec.m.length > 3) c.rec.m = c.rec.m.slice(-3);
      delete c.rec.ms; delete c.rec.io; delete c.rec.old;
      if (c.rec.k) { c.rec.k = c.rec.k.slice(-(c.st === 'tot' ? 2 : 4)).map(e => ({ d: e.d, n: e.n, g: e.g, why: e.why })); }
      if (c.rec.w) c.rec.w = c.rec.w.slice(-3).map(e => ({ d: e.d, days: e.days, sev: e.sev, why: e.why }));
      if (c.rec.j) c.rec.j = c.rec.j.slice(-2).map(e => ({ d: e.d, why: e.why, days: e.days, out: e.out }));
      if (c.rec.a && c.rec.a.length > 2) c.rec.a = c.rec.a.slice(-2);
    }
    if (c.st === 'tot') {
      const keep = { id:1, first:1, nick:1, fam:1, sex:1, gang:1, role:1, st:1, died:1, how:1, killer:1, kills:1, arrests:1, look:1, pg:1, hist:1, maxRep:1, rep:1, born:1, age:1, gen:1, kin:1, tr:1, bio:1, car:1, rec:1, sx:1 };
      Object.keys(c).forEach(k => { if (!keep[k]) delete c[k]; });
      c.sx = 1; c.ach = undefined; c.friends = undefined; c.items = undefined;
      if (c.rec) c.rec = { k: (c.rec.k || []).slice(-3) };
    } else if (stat) {
      c.sx = 1;
      if (c.friends && c.friends.length > 3) c.friends = c.friends.slice(-3);
      if (c.ach && c.ach.length > 2) c.ach = c.ach.slice(-2);
      if (c.med && c.med.length > 2) c.med = c.med.slice(-2);
    }
    Object.keys(DEF).forEach(k => { if (c[k] === DEF[k] || c[k] === '' || c[k] === null) delete c[k]; });
    if (c.ach && !c.ach.length) delete c.ach;
    if (c.friends && !c.friends.length) delete c.friends;
    if (c.items && !c.items.length) delete c.items;
    if (c.lost && !c.lost.length) delete c.lost;
  });
  (base.gangs || []).forEach(g => {
    if (g.ledH && g.ledH.length > 40) g.ledH = g.ledH.slice(-40);
    if (g.fallen && g.fallen.length > 30) g.fallen = g.fallen.slice(-30);
    if (g.rlog && g.rlog.length > 20) g.rlog = g.rlog.slice(-20);
    if (g.trkH && g.trkH.length > 15) g.trkH = g.trkH.slice(-15);
  });
  (base.wars || []).forEach(w => {
    if (w.ev && w.ev.length > 40) {
      const keep = w.ev.filter((e, i) => i < 5 || i >= w.ev.length - 20 || e.ty === 'cas');
      w.ev = keep.slice(-40);
    }
  });
  /* Phase 3: Markt-Historie auf 60 Tage, Plan-/Krisen-Closures sind schon weg (JSON) */
  if (base.macht && base.macht.markt && base.macht.markt.hist) {
    Object.keys(base.macht.markt.hist).forEach(k => {
      const H = base.macht.markt.hist[k]; if (Array.isArray(H) && H.length > 60) base.macht.markt.hist[k] = H.slice(-60);
    });
  }
  if (base.macht && base.macht.plaene && Array.isArray(base.macht.plaene.L) && base.macht.plaene.L.length > 12) {
    base.macht.plaene.L = base.macht.plaene.L.filter(x => x.st === 'laeuft').concat(base.macht.plaene.L.filter(x => x.st !== 'laeuft').slice(-6));
  }
  return base;
}

const API = { unslim, stW, chW, v23Daily, ctlOf, ctlMap, V23, ESTATES, estPrice, SAVE_V, hydrate, natMigrate, NATQ, layoutMigrate, rimKind, tgIn, gsIn, isWald, grollHit, uniqNick, nickMigrate, nickTaken, MERKMALE, merkmale, mkMigrate, MK, PAT, GCH, leaderDies, jail, HEAD_OK, startWar, endWar, armRaid, armCoup, v12Top, v12BF,
  LUXTOP, luxTopWeekly, declareWar: (S, a, b, reason) => startWar(S, a, b, reason || 'Befehl', 1), /* Bugfix 1: öffentlicher Kriegs-Starter für Tests und Werkzeuge */ FAV_N, FAV_GANG, FAV_P, carTags, favOf, favHit, luxPick, favBand, TOP_GARAGE, TUNE_N, TUNE_MAX, carValK, carSpdK, garVal, cxGet, autosOf, isOldie, nightRace, carTheft, carSeize, carInherit, carDaily, usedBuy, carSell, NICKG, NICK_OWN, NICK_GEN, nickOwner, nickBase, gangNicks, gangNickKey, nickMigrate22, nickFit, v22Migrate, dealerRate, rateLock, RATE_MIN, RATE_N, RATE_DP, krBuy, krPay, krDaily, krOf, KR_MIN, KR_MAX, KR_N, KR_DP, KR_EVERY, KR_GANG, ultraDaily, fluchtFx, fluchtCar,
  battle, raidG: raid, warViolence, armHeat, ARM, ARM_RAR, ARM_W, ARM_EQ, ARM_ALL, ARM_LEG, ARM_GIFT, armSync, armQ, armSh, armMain, armLegOf, armLegFree, armVal, armSeize, armAdd, armTake, armList, armSing, armDealer, armDaily, armVest, v11Daily, pressOf, pressLbl, PRESS_NEG, PRESS_POS, traceAdd, traceDaily, v11Elec, v11Fall, v11Prolog, splinterX, CHR_REC, chrInit, TOOLS_GONE, gangPower, rankAt, v12Rank, v12Prog, v12Daily, v12Movers, v12Revanche, v12WarEnd, recTop, recChase, v12Prolog: v11Prolog, OPS, migrate10, arrest, injure, TR_TIER, trTier, trophCnt, trophMerge, evMot, evDynasty, VIPX, VJAIL, VDEATH_N, vipFate, vipKill, vipJail, vipMigrate47, vipFree, EVX, EV_TKEY, evPlan, evPick, evForce, evRun, evName, ievDaily, medal, NDEC, npcDecDaily, ndCtx, copById, vipById, wevMigrate, wEvOf, pB, PST, PST_V, pstKey, pstAward, pstInit, REVT, evView, evInit, evDaily, trophy, galaScore, jailBoss, bodyguard, roleInfo, roleTitle, roleGen, roleKey, ROLES, RTITLE, RT_GEN, RJOBS, RANK_RP, RANK_REP, rtOf, kaderCap, rolesMigrate, rolesDaily, femT, recOf, cm, mDaily, REC_LIM, killChar, grollWar, revWarDaily, VIP_T, VIP_ST, vipLvl, vipStufe, vipTyp, vipsOf, AL_D, AL_MAX, bonOf, pinkList, pinkChance, ledger, led, COP_RANK, COP_ABIL, copLvl, copRank, copName, copSal, copWealth, copAb, copKnown, knowCop, playerSeesGang, money$, logText: (S, text, o) => log(S, Object.assign({ text, type: 'gewalt', color: '#ff2e55' }, o || {})), migrate9, luxTier, LUX_TICK, luxMigrate, stufenMigrate, STUFEN_OLD, VST_N, bizFit, bizChoice, bizMigrate, bizDesc, bizIncOf, bfx, BIZX, BFX_N, vipHosp, vipAway, vipScandal, vipFoe, vipSign, STUFEN, stufeOf, GSTUFEN, GCAP, gLvl, gCap, rufHit, RUFX /* v2.3 */, rufParts, rufTarget, toolHints, pinkPreview, pinkPick, kinOf, auctionRun, galaRun, pushDec, TREAS, GRV, AUCTION, tresOf, tresBonus, prestigeOf, grvList, grvKind, warWhy, BLK_IDX, migrateBlocks: S => { const used = {}; S.cells.forEach(c => { if (c.poi && c.poi.n) used[poiName(c)] = 1; }); assignBlocks(S, used); S.v = 7; return S; }, hqPerk, hqDef, hqName, fullName, cvTick: e => !e.cvK && (e.type === 'route' || (e.cv != null && e.hs == null)), /* v1.6: Live-Ticker – nur Konvoi-Schießereien (cvK schuss) und Beschlagnahmungen (cvK beschlag) bleiben */ rufProj, topDuel, trkSum, trkRun, strength, infOf, bizFits, BIZ_FIT, BLK, hqOf: (S, c) => (c && c.hqi != null && S.hqb ? S.hqb[c.hqi] : null), riverF, seaF, NY, H0, NORD_Q, SUED_Q, offBy, OFF_STAGE, offCost, offDef, offHonest, TXT, POI_IDX, poiDef, poiName, poiAt, poiE, hm, minOf, decide, DEC, AL_N, alOf, CASE_ST, SCHEME_N, CITY_EV, lifeStory, hofScore, isLegend, toolCd, gangPoi, notableC, mkX, refOf, WAR_LVL, DEMANDS, TREATY_N, OFFICIAL_DEFS, QUARTER_LIST, BRIDGES, RAIL_Y, isSea, tenOf, warBetween, warsOf, activeWars, treatyOf, talkOf, moodOf, officialOf, borderMap, inQ, sideScore, wL, CATALOG, BIZ, ACH, TIERS, WEATHER, ITEM_CATS, tierOf, fullName, chars, wealthOf, itemValue, ageOf, infOf, syncWorld, newGame, tick, think, quote, TOOLS, CLAIMS, TYPES, PHASES, useTool: useToolT, toolState, toolCost, level, prognosis, strength, owned, alive, cell, quarterOf, cellName, incomeOf, betrayalCalc, riverY, knows, capturable, W, H };
/* ---------- Update 2 (Punkt 6): Ort-Infos für jedes Feld ---------- */
const nf = (v, d) => (Math.round(v * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString('de-DE');
function effChipsX(e) { const L = []; if (!e) return L; const C = (k, t, good, i) => L.push({ k, t, col: good == null ? FXC.grau : good ? FXC.gruen : FXC.rot, i });
  if (e.inc && e.inc !== 1) C('inc', 'Einkommen ' + stP((e.inc - 1) * 100, e.inc < 1), e.inc > 1, 'coins');
  if (e.money) C('money', (e.money > 0 ? '+' : '−') + Math.abs(e.money) + ' $/Tag', e.money > 0, 'banknote');
  if (e.heat) C('heat', 'Hitze ' + (e.heat > 0 ? '+' : '−') + nf(Math.abs(e.heat) * 0.5, 2) + '/Tag', e.heat < 0, 'flame');
  if (e.weap) C('weap', 'Waffen +1 alle ' + Math.max(1, Math.round(1 / e.weap)) + ' Tage', true, 'crosshair');
  if (e.rec) C('rec', 'Zulauf ' + (e.rec > 0 ? '+' : '−') + nf(Math.abs(e.rec), 2), e.rec > 0, 'users'); /* Update 3: Vorzeichen */
  if (e.def && e.def !== 1) C('def', 'Verteidigung ' + stP((e.def - 1) * 100, e.def < 1), e.def > 1, 'shield');
  if (e.heal) C('heal', 'Verletzte heilen schneller', true, 'heart-pulse');
  if (e.cop && e.cop !== 1) C('cop', 'Ermittlungen hier ' + stP((1 - e.cop) * 100, true), true, 'shield-check');
  if (e.rep) C('rep', 'Ansehen ' + (e.rep > 0 ? '+' : '−') + nf(Math.abs(e.rep), 2) + '/Tag', e.rep > 0, 'star');
  return L; }
function ortInfo(S, c) { if (c && c.x != null && !c.type) c = cell(S, c.x, c.y); if (!c) return null; const d = poiDef(c); let eff = null, hq = false;
  if (c.hqi != null && S.hqb && S.hqb[c.hqi]) { hq = true; const H = S.hqb[c.hqi]; const p = hqPerk(S, H, c.owner >= 0 ? c.owner : H.orig); eff = {}; if (p.money) eff.money = p.money; if (p.heat) eff.heat = p.heat; if (p.weap) eff.weap = p.weap; if (p.rec) eff.rec = p.rec; if (p.cop) eff.cop = p.cop; if (p.heal) eff.heal = 1; if (p.rep) eff.rep = p.rep; if (p.def) eff.def = 1 + p.def; }
  else eff = poiEff(c) ? Object.assign({}, poiEff(c)) : {};
  const chips = effChipsX(eff); let warum = null; const own = c.owner >= 0 && S.gangs[c.owner] && S.gangs[c.owner].alive ? c.owner : -1;
  if (!chips.length) warum = c.type === 'revier' ? 'Polizeiwache – nicht einnehmbar' : c.type === 'rathaus' ? 'Rathaus' : 'Keine Boni';
    else if (own < 0) warum = capturable(c) ? 'Frei. Einkommen und +$/Tag bekommt erst die Gang, die den Block nimmt – nicht der Pate.' : 'Nicht einnehmbar';
  else { const m = S.city && S.city.mods && S.city.mods.length ? cityMod(S, c) : 1; if (m < 1) warum = m === 0 ? 'Stadtereignis: geschlossen' : 'Stadtereignis: Einnahmen gedrosselt'; }
  const icon = d && d.icon ? d.icon : c.poi && c.poi.blk ? ({ wohn: 'building', markt: 'store', club: 'martini', industrie: 'factory', turm: 'building-2', villa: 'castle', park: 'trees', strand: 'umbrella', hafen: 'anchor' }[c.type] || 'map-pin') : 'map-pin';
  return { x: c.x, y: c.y, q: c.q, name: c.poi ? poiName(c) : TYPES[c.type].name, at: c.poi ? poiAt(c) : 'in ' + cellName(c), k: c.poi ? c.poi.k : c.type, icon, typ: c.poi && c.poi.typ ? c.poi.typ : d ? d.n : TYPES[c.type].name, eff, chips, aktiv: !!chips.length && own >= 0 && (!warum || !/geschlossen/.test(warum)), warum, besitzer: own, label: !!c.poi, hq, lm: !!(d && d.lm), blk: !!(c.poi && c.poi.blk) }; }
function ortListe(S) { return S.cells.filter(c => c.poi).map(c => ortInfo(S, c)); }
/* ---------- Update 2: öffentliche Zusatz-API (Punkte 3, 4, 12 …) ---------- */
function routenLage(S) { const C = S.cv || { act: [], plan: [], hist: [] }; const map = (cv, st) => ({ id: cv.id, g: cv.g, goods: cv.goods, hs: cv.hs || cv.hub, dn: cv.dn, risk: cv.risk || 0, tier: cv.tier != null ? cv.tier : 1, st });
  const aktiv = (C.act || []).filter(cv => cv.day === S.day && !cv.res).map(cv => map(cv, 'fahrt')).concat((C.plan || []).map(cv => map(cv, 'geplant')));
  const H = (C.hist || []).filter(h => S.day - h.d < 7); const woche = { n: H.length, ok: H.filter(h => h.res === 'ok').length, raid: H.filter(h => h.res === 'raid').length, seized: H.filter(h => h.res === 'seized').length, beute: H.filter(h => h.res === 'raid').reduce((a, h) => a + (h.V || 0), 0) };
  const T = {}; H.forEach(h => { const t = T[h.g] || (T[h.g] = { g: h.g, n: 0, ok: 0, raid: 0, erl: 0 }); t.n++; if (h.res === 'ok') { t.ok++; t.erl += h.V || 0; } if (h.res === 'raid') t.raid++; });
  return { heute: aktiv.filter(x => x.st === 'fahrt').length, aktiv, woche, top: Object.values(T).sort((a, b) => b.erl - a.erl).slice(0, 5) }; }
function musikLage(S) { if (!S) return 'ruhe'; const W = activeWars(S); const dl = (S.events || []).slice(-80).filter(e => e.day >= S.day - 1 && (e.type === 'kampf' || e.type === 'tod' || e.type === 'rache' || (e.war != null && /tot|erschossen|getötet|Schlacht/.test(e.text || '')))).length;
  if (W.some(w => (w.lvl || 1) >= 2) || dl >= 3) return 'krieg';
  const m = S.nowMin != null ? S.nowMin : null; const night = m != null && (m >= 22 * 60 || m < 5 * 60);
  const talks = (S.talks || []).filter(t => !t.res).length; const hiTen = W.length > 0 || talks >= 2 || (S.decisions || []).some(d => !d.done && d.npc === 'pate') || (S.hs && (S.hs.list || []).some(h => h.ph === 'lauf' || h.ph === 'live'));
  if (hiTen) return 'spannung'; if (night) return 'nacht'; return 'ruhe'; }
function autoStatus(S, cid, k) { const c = S.ch[cid]; if (!c || !c.items.includes(k)) return null; const E = S.pate && S.pate.ev && S.pate.ev.active; if (E && (E.anm || []).some(a => a.cid === cid && (!a.car || a.car === k))) return 'im Rennen'; const z = c.cx && c.cx[k] && c.cx[k].z; return z != null && z < 0.25 ? 'kaputt' : 'frei'; }
const U2X = { U2, talkInfo, goalInfo, GOAL_LOHN, ortInfo, ortListe, poiEff, effChipsX, routenLage, musikLage, autoStatus, newsPeople, cvTick: e => isRouteEv(e) && (U2.ROUTE_MELD === 'aus' || (U2.ROUTE_MELD !== 'alle' && !e.cvK)), routeMeld: v => { if (['aus', 'gewalt', 'alle'].includes(v)) U2.ROUTE_MELD = v; return U2.ROUTE_MELD; } };
Object.assign(API, U2X);
/* Mega 2.6: Paten-API durchreichen (SIM.tribSet, SIM.kontaktKauf, SIM.pateEvSet …) – siehe tmp/verbessern/mega/UMSETZUNG.md */
if (PX) { API.PX = PX; API.pateEnsure = PX.ensure; Object.keys(PX).forEach(k => { if (typeof PX[k] === 'function' && !(k in API) && !['daily', 'dailyTrib', 'ensure', 'ledHook', 'install'].includes(k)) API[k] = PX[k]; }); }
if (MX) { API.MX = MX; Object.keys(MX).forEach(k => { if (!(k in API) && !['daily', 'ensure', 'install', 'wrapUseTool'].includes(k)) API[k] = MX[k]; });
  API.isPlan = MX.isPlan; API.planAgents = MX.planAgents; API.planPreview = MX.planPreview; API.planList = MX.planList; API.planAbort = MX.planAbort;
  API.kriseInfo = MX.kriseInfo; API.kriseWahl = MX.kriseWahl; API.spurInfo = S => (MX.spurInfo ? MX.spurInfo(S) : (PX && PX.spurInfo ? PX.spurInfo(S) : null));
  API.ratInfo = MX.ratInfo; API.ratWahl = MX.ratWahl; API.ratSkip = MX.ratSkip; API.ratLobby = MX.ratLobby;
  API.kodexInfo = MX.kodexInfo; API.kodexSet = MX.kodexSet; API.KODEX = MX.KODEX;
  API.ringInfo = MX.ringInfo; API.RINGE = MX.RINGE; API.hookList = MX.hookList; API.aufInfo = MX.aufInfo; API.saveSlim = saveSlim;
  API.baumInfo = MX.baumInfo; API.baumStart = MX.baumStart; API.baumAbort = MX.baumAbort; API.baumBonus = MX.baumBonus; API.baumBotPick = MX.baumBotPick; API.BAUM = MX.BAUM;
  API.marktInfo = MX.marktInfo; API.marktPreis = MX.marktPreis; API.marktKauf = MX.marktKauf; API.marktVerkauf = MX.marktVerkauf; API.marktMul = MX.marktMul; }
if (MX && API.useTool) { const _use = API.useTool.bind(API); API.useTool = (S, id, a) => MX.wrapUseTool(S, id, a, _use); }

if (PX) ['PATE_LUX', 'PATE_GESCH', 'AKTIEN', 'RANG', 'BRENN', 'NUTZ'].forEach(k => { if (PX[k]) API[k] = PX[k]; }); /* Update 2: Daten für die Vermögens-Seite */
function clockPack(frac) { const f = Number(frac); if (!(f >= 0) || f >= 1) return 0; return Math.min(1439, Math.floor(f * 1440)); }
function clockUnpack(s) { if (!s || typeof s.clk !== 'number' || !(s.clk >= 0) || s.clk >= 1440) return { min: 0, stored: false }; return { min: Math.floor(s.clk), stored: true }; }
API.clockPack = clockPack; API.clockUnpack = clockUnpack;
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SIM = API;
})(typeof window !== 'undefined' ? window : globalThis);
