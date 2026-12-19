// v1.3: Kurzlauf von balance13 für runall (4 Spiele × 300 Tage). Volle Messung: node tools/balance13.js 8 400
process.argv[2] = process.argv[2] || '4'; process.argv[3] = process.argv[3] || '300'; require('./balance13.js');
