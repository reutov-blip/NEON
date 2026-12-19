// Analyse (kein Spielcode geändert): wer erwirbt welche Autos, wie, wann
const SIM=require(require('path').resolve(process.env.WEB||'/workspace/neon-syndikat/web','sim.js'));const C=SIM.CATALOG;const sd=+process.argv[2],DAYS=+process.argv[3]||600;
const A=Object.keys(C).filter(k=>C[k].cat==='auto').sort((a,b)=>C[b].price-C[a].price);const TOP=new Set(A.slice(0,12));
const cls=h=>/^Gekauft$/.test(h)?'haendler':/^Gebraucht/.test(h)?'gebraucht':/^Geschenk der|^Geburtstagsgeschenk/.test(h)?'gang_geschenk':/Raten/.test(h)?'raten':/^Geklaut/.test(h)?'diebstahl':/^Geerbt/.test(h)?'erbe':/Pink-Slip/.test(h)?'pinkslip':/Mitgebracht/.test(h)?'mitgebracht':/Tribut/.test(h)?'tribut':/Hinterzimmer/.test(h)?'entscheidung':/zurück|Zurück/.test(h)?'zurueck':'sonst:'+h.slice(0,20);
const S=SIM.newGame(sd);const seen=new Set();const ev=[];const allAcq={};const wealth=[];
const snap=()=>{const m={};SIM.chars(S).forEach(c=>m[c.id]=[c.money,c.items.slice()]);return m;};
// Startbestand markieren
SIM.chars(S).forEach(c=>c.items.forEach(k=>seen.add(c.id+'|'+k)));
for(let d=0;d<DAYS;d++){const pre=snap();const gpre=S.gangs.map(g=>g.money);SIM.tick(S);
 SIM.chars(S).forEach(c=>{c.items.forEach(k=>{if(!C[k]||C[k].cat!=='auto')return;const id=c.id+'|'+k;const had=pre[c.id]&&pre[c.id][1].includes(k);if(had){seen.add(id);return;}
  const io=(c.rec&&c.rec.io&&c.rec.io[k])||{};const how=cls(io.h||'?');allAcq[k]=allAcq[k]||{};allAcq[k][how]=(allAcq[k][how]||0)+1;
  if(TOP.has(k)){const g=S.gangs[c.gang];ev.push({k,day:S.day,how,role:c.role,post:c.post||'',gang:g?g.name:'-',cm:Math.round(pre[c.id]?pre[c.id][0]:0),gm:g?Math.round(gpre[c.gang]):0});}});});
 if((d+1)%100===0){const ch=SIM.chars(S).filter(c=>c.st!=='tot'&&c.gang>=0);const q=(arr,p)=>{arr=arr.slice().sort((a,b)=>a-b);return Math.round(arr[Math.floor(p*(arr.length-1))]);};
  const by=r=>ch.filter(c=>c.role===r).map(c=>c.money);const gm=SIM.alive(S).map(g=>g.money);
  wealth.push({day:d+1,mitglied:[q(by('mitglied'),.5),q(by('mitglied'),.9),q(by('mitglied'),1)],kader:[q(by('kader'),.5),q(by('kader'),1)],boss:[q(by('boss'),.5),q(by('boss'),1)],gang:[q(gm,.5),q(gm,1)]});}}
// Besitz am Ende
const own={};SIM.chars(S).filter(c=>c.st!=='tot').forEach(c=>c.items.forEach(k=>{if(TOP.has(k))own[k]=(own[k]||0)+1;}));
console.log(JSON.stringify({sd,DAYS,ev,allAcq,wealth,own,ultra:A.slice(0,12).filter(k=>C[k].ultra)}));
