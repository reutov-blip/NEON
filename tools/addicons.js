// Fügt Lucide-Icons zu web/icons.js hinzu: node tools/addicons.js name1 name2 ...
const fs = require('fs'); const p = __dirname + '/../web/icons.js'; const src = fs.readFileSync(p, 'utf8');
const json = src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1); const I = JSON.parse(json);
const dir = process.env.LUCIDE || '/tmp/pt/node_modules/lucide-static/icons/';
process.argv.slice(2).forEach(n => { const s = fs.readFileSync(dir + n + '.svg', 'utf8'); I[n] = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim(); });
fs.writeFileSync(p, '/* Lucide Icons (ISC-Lizenz) */\nwindow.ICONS=' + JSON.stringify(I) + ';\n'); console.log(Object.keys(I).length, 'Icons');
