// Fasst die Einzel-Messungen (je Seed) zusammen: node tools/measure/merge.js <outdir>
const fs = require('fs'), path = require('path'); const O = process.argv[2]; const SIM = require(path.resolve(process.env.WEB || path.join(__dirname, '../../web'), 'sim.js')); const C = SIM.CATALOG;
const A = Object.keys(C).filter(k => C[k].cat === 'auto').sort((a, b) => C[b].price - C[a].price);
const P = fs.readdirSync(O).filter(f => /^probe_\d+\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(path.join(O, f))));
const ev = P.flatMap(r => r.ev), acq = {}; P.forEach(r => Object.entries(r.allAcq).forEach(([k, o]) => { acq[k] = acq[k] || {}; Object.entries(o).forEach(([w, n]) => acq[k][w] = (acq[k][w] || 0) + n); }));
const bought = k => Object.entries(acq[k] || {}).filter(([w]) => w !== 'mitgebracht').reduce((s, [, n]) => s + n, 0); const band = (a, b) => A.filter(k => C[k].price >= a && C[k].price < b).reduce((s, k) => s + bought(k), 0);
const rb = (a, b) => A.filter(k => C[k].price >= a && C[k].price < b).reduce((s, k) => s + ((acq[k] || {}).raten || 0), 0);
const how = {}; ev.forEach(e => how[e.how] = (how[e.how] || 0) + 1);
const R = { seeds: P.map(r => r.sd), top12: ev.length, top12_T300: ev.filter(e => e.day <= 300).length, firstTop12: P.map(r => r.ev.length ? Math.min(...r.ev.map(e => e.day)) : null), wegeTop12: how,
  mid10_300k: band(1e4, 3e5), b10_30: band(1e4, 3e4), b30_50: band(3e4, 5e4), b50_150: band(5e4, 1.5e5), b150_300: band(1.5e5, 3e5), raten_30_150k: rb(3e4, 1.5e5), raten_150k_plus: rb(1.5e5, 1e12), nieGekauft: A.filter(k => !bought(k)).length,
  gangMedT300: P.map(r => r.wealth[2].gang[0]), gangMedT600: P.map(r => r.wealth[5].gang[0]), mitgliedMedT300: P.map(r => r.wealth[2].mitglied[0]) };
const cov = fs.readdirSync(O).filter(f => /^cov_\d+\.json$/.test(f)).sort().flatMap(f => JSON.parse(fs.readFileSync(path.join(O, f))));
R.coverage = cov.map(c => c.cov); R.alive = cov.map(c => c.alive); R.minFelder = cov.map(c => c.min);
const bal = fs.readdirSync(O).filter(f => /^bal_\d+\.txt$/.test(f)).sort().map(f => Object.fromEntries((fs.readFileSync(path.join(O, f), 'utf8').match(/(\w+)=([\d.]+)/g) || []).map(x => x.split('=')).map(([k, v]) => [k, +v])));
if (bal.length) { R.bal = {}; Object.keys(bal[0]).forEach(k => { R.bal[k] = +(bal.reduce((s, b) => s + b[k], 0) / bal.length).toFixed(3); }); }
console.log(JSON.stringify(R, null, 1));
