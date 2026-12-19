// v2.2.1 Test-Cache für Zwischenstände: at(SIM, seed, day) liefert den Spielstand „newGame(seed) + day × tick“.
// Gespeichert gzip-JSON unter /workspace/exp/simcache/<Hash aller web/*.js>/<seed>_<day>.json.gz – jede Code-Änderung ergibt automatisch einen neuen Cache.
// Fehlt der Tag, wird vom nächstkleineren gespeicherten Tag desselben Seeds weitergerechnet (nach OPS.restore, wie beim Laden eines Spielstands). Ein JSON-Stand rechnet bitgenau gleich weiter wie der Original-Stand (geprüft in v221test).
// Abschalten: SIMCACHE=0. Spielcode bleibt unverändert.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const WEB = path.join(__dirname, '../web'), ROOT = process.env.SIMCACHE_DIR || '/workspace/exp/simcache';
let H = null;
function hash() { if (H) return H; const h = crypto.createHash('sha1'); fs.readdirSync(WEB).filter(f => f.endsWith('.js')).sort().forEach(f => { h.update(f); h.update(fs.readFileSync(path.join(WEB, f))); }); return (H = h.digest('hex').slice(0, 12)); }
const dir = () => path.join(ROOT, hash());
let SIMR = null; /* geladene Stände wie beim Spielstand-Laden: modulweite Register (Coup-Beute → TREAS) wiederherstellen */
function load(f) { const S = JSON.parse(zlib.gunzipSync(fs.readFileSync(f))); if (SIMR && SIMR.OPS && SIMR.OPS.restore) SIMR.OPS.restore(S); return S; }
function save(f, S) { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = f + '.' + process.pid + '.tmp'; fs.writeFileSync(t, zlib.gzipSync(JSON.stringify(S), { level: 1 })); fs.renameSync(t, f); } catch (e) { /* Cache ist optional */ } }
const stats = { hit: 0, part: 0, miss: 0 };
/* step/tag: eigene Tagesfunktion (z. B. Tick + Paten-Entscheidung immer Option 0) unter eigenem Namen, tag = Kette */
const P0 = (SIM, S) => { SIM.tick(S); (S.decisions || []).filter(x => !x.done && x.npc === 'pate').forEach(x => SIM.decide(S, x.id, 0)); };
const STEPS = { pick0: P0 };
function at(SIM, seed, day, tag) { SIMR = SIM; const step = tag ? STEPS[tag] : (SIM2, S) => SIM2.tick(S);
  if (process.env.SIMCACHE === '0') { const S = SIM.newGame(seed); for (let i = 0; i < day; i++) step(SIM, S); return S; }
  const pre = (tag ? tag + '-' : '') + seed, D = dir(), f = path.join(D, pre + '_' + day + '.json.gz');
  try { if (fs.existsSync(f)) { stats.hit++; return load(f); } } catch (e) { }
  let S = null, from = 0;
  try { const best = fs.readdirSync(D).map(x => /^([a-z0-9-]+)_(\d+)\.json\.gz$/.exec(x)).filter(m => m && m[1] === pre && +m[2] < day).map(m => +m[2]).sort((a, b) => b - a)[0]; if (best) { S = load(path.join(D, pre + '_' + best + '.json.gz')); from = best; } } catch (e) { }
  if (S) stats.part++; else { stats.miss++; S = SIM.newGame(seed); }
  for (let i = from; i < day; i++) step(SIM, S);
  save(f, S); return JSON.parse(JSON.stringify(S)); /* immer JSON-Form, egal ob Treffer oder nicht – gleiche Objektstruktur in jedem Lauf */
}
// Vorwärmen: node tools/simcache.js warm 4242:60,120,300,420 pick0-4242:160,260 …  (aufsteigend je Seed, ein Prozess pro Seed)
if (require.main === module && process.argv[2] === 'warm') { const SIM = require('../web/sim.js'); process.argv.slice(3).forEach(a => { let [s, ds] = a.split(':'); let tag = null; if (s.includes('-')) [tag, s] = s.split('-'); ds.split(',').map(Number).sort((x, y) => x - y).forEach(d => at(SIM, +s, d, tag)); }); console.log('simcache', hash(), JSON.stringify(stats)); }
module.exports = { at, hash, dir, stats };
