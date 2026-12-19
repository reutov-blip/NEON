// Balance v2.0.2 vs v2.1: node tmp/v21/balcmp.js <web> days seeds
const path=require('path');const SIM=require(path.resolve(process.argv[2],'sim.js'));const days=+process.argv[3]||300;const seeds=(process.argv[4]||'11,22,33').split(',').map(Number);
const agg={alive:0,gini:0,topShare:0,money:0,mem:0,wars:0,coups:0,carShare:0,lux:0,ms:0};
for(const sd of seeds){const t0=Date.now();const S=SIM.newGame(sd);for(let i=0;i<days;i++)SIM.tick(S);agg.ms+=Date.now()-t0;const al=S.gangs.filter(g=>g.alive);agg.alive+=al.length;
const cnt=al.map(g=>S.cells.filter(c=>c.owner===g.id).length).sort((a,b)=>b-a);const tot=cnt.reduce((a,b)=>a+b,0);agg.topShare+=cnt[0]/Math.max(1,tot);
let g2=0;for(const a of cnt)for(const b of cnt)g2+=Math.abs(a-b);agg.gini+=g2/(2*cnt.length*cnt.length*(tot/cnt.length||1));
agg.money+=al.reduce((s,g)=>s+g.money,0)/al.length;agg.mem+=al.reduce((s,g)=>s+g.members,0)/al.length;agg.wars+=(S.stats.wars||0);agg.coups+=((S.stats.hs||{}).done||0);
const ch=SIM.chars(S).filter(c=>c.st!=='tot');let car=0,all=0;ch.forEach(c=>c.items.forEach(k=>{all++;if(SIM.CATALOG[k]&&SIM.CATALOG[k].cat==='auto')car++;}));agg.carShare+=car/Math.max(1,all);agg.lux+=SIM.chars(S).reduce((s,c)=>s+SIM.itemValue(c),0)/Math.max(1,ch.length);}
const n=seeds.length;console.log(process.argv[2],days+'d',Object.entries(agg).map(([k,v])=>k+'='+(v/n).toFixed(k==='gini'||k==='topShare'||k==='carShare'?3:0)).join(' '));
