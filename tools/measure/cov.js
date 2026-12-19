const dir=process.argv[2], days=+process.argv[3]||300, seeds=(process.argv[4]||'11,22,33').split(',').map(Number);
const S=require(require('path').resolve(dir,'sim.js'));
let out=[];for(const sd of seeds){const G=S.newGame(sd);for(let i=0;i<days;i++)S.tick(G);
const own=G.cells.filter(c=>c.owner>=0);const types={};G.cells.forEach(c=>{types[c.type]=types[c.type]||[0,0];types[c.type][0]++;if(c.owner>=0)types[c.type][1]++;});
const ok=G.cells.filter(c=>!['fluss','meer','wasser','wald','revier','rathaus'].includes(c.type));
const al=G.gangs.filter(g=>g.alive);const cnt=al.map(g=>own.filter(c=>c.owner===g.id).length).sort((a,b)=>b-a);
out.push({sd,cov:+(own.length/ok.length*100).toFixed(1),own:own.length,tot:ok.length,alive:al.length,top:cnt.slice(0,3),min:cnt[cnt.length-1],wars:G.stats.wars,types:Object.fromEntries(Object.entries(types).map(([k,v])=>[k,v[0]+'/'+v[1]]))});}
console.log(JSON.stringify(out));
