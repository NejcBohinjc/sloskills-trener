// Test besedil »Na poli« (data-pola.js): vsak ukaz iz zbirke, scenarijev, kartic, postopkov in ponastavitev ima besedilo,
// besedilo ne izda ukaza in nima praznih vrednosti. Zagon: node test/pola.test.js [del/delov]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console,setInterval(){},store:{get:(k,d)=>d}};vm.createContext(ctx);
for(const m of read('index.html').matchAll(/<script[^>]*src="([^"?]+)/g))if(/^(data-|vrstni-red)/.test(m[1]))vm.runInContext(read(m[1]),ctx,{filename:m[1]});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\nthis.API={cmdCat,poliUkaz,poliNal,ansOf,seeded};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{cmdCat,poliUkaz,poliNal,ansOf,seeded}=ctx.API,[DEL,DELOV]=(process.argv[2]||'0/1').split('/').map(Number),fails=new Set();let n=0;
const ok=(t,a)=>{n++;if(!a)fails.add(t)};
const korak=(SS,i,m,src)=>{const p=poliUkaz(SS,i,m),a=ansOf(SS[i]);ok(`${src}: ni besedila za »${a}«`,p&&p.t);if(!p||!p.t)return;
  ok(`${src}: prazna vrednost v »${p.t}« (${a})`,!/\$\d|undefined|\s{2}|\s[.,]/.test(p.t));
  if(!p.k&&a.split(/\s+/).length>2)ok(`${src}: besedilo izda ukaz »${a}«`,!p.t.toLowerCase().includes(a.toLowerCase()))};
if(DEL===0){cmdCat().forEach(x=>korak(x.SS,x.i,x.m,'zbirka'));
  for(const id in W.POTEK)W.POTEK[id].koraki.forEach(k=>{const S=k.c.map(x=>['X'+x.m,'',x.c]);S.forEach((_,i)=>korak(S,i,'ios','postopek '+id));ok(`postopek ${id}: korak »${k.h}« brez besedila`,poliNal(S).length)});
  W.PONASTAVI.L.forEach(x=>x.kor.forEach((_,i)=>korak(x.kor,i,x.m||'ios','ponastavi '+(x.id||x.ime||''))));
  W.CARDS.forEach(c=>{for(let s=1;s<=8;s++){const r=seeded(s),S=c.gen({pick:a=>a[Math.floor(r()*a.length)]}).steps;S.forEach((_,i)=>korak(S,i,'ios','kartica '+c.id));ok('kartica '+c.id+' brez besedila',poliNal(S).length)}})}
W.SCENS.forEach((sc,q)=>{if(q%DELOV!==DEL)return;for(let s=1;s<=8;s++){const p=W.SCEN_P(seeded(s),true);p.t27=s%2===0;p.dod={vsi:s%4<2,n:{}};const o=W.SCEN_GEN(sc,p);o.tasks.forEach(t=>{t.steps.forEach((_,i)=>korak(t.steps,i,'ios','scenarij '+sc.id));ok(`scenarij ${sc.id}: »${t.title}« brez besedila`,poliNal(t.steps).length)})}
  // velikost topologije (SCEN_VEL): preprosta ostane majhna, zahtevna ni manjša od nje
  const st=o=>W.SCEN_HARD(sc,o,{osn:false}).devs.map(d=>d.steps.filter(x=>!/^(do )?(show|ping|traceroute|end|exit|conf)\b/.test(ansOf(x))).length),vel=v=>{let k=0;return st(W.SCEN_VEL(sc,v,()=>{k++;const p=W.SCEN_P(seeded(k),false);p.t27=k%4===0;p.dod={n:{}};return p},1e4))},a=vel('preprosta'),b=vel('zahtevna'),V=L=>L.reduce((x,y)=>x+y,0);
  ok(`scenarij ${sc.id}: preprosta ima ${a.length} naprav (${a})`,a.length>=1&&a.length<=4);ok(`scenarij ${sc.id}: preprosta ima preveč ukazov (${a})`,V(a)/a.length<=(sc.id==='ipsec'?28:/^(qos|sla|nac|dmvpn|zbf)$/.test(sc.id)?21:/^(vtpmst|l2sec|ospfstub|vlan|intervlan)$/.test(sc.id)?26:15));ok(`scenarij ${sc.id}: zahtevna (${b}) ni večja od preproste (${a})`,V(b)>V(a))});
console.log(`na poli ${DEL+1}/${DELOV}: ${n} preverjanj`);
if(fails.size){console.log([...fails].slice(0,50).map(f=>'  ✗ '+f.slice(0,260)).join('\n'));console.log(`✗ ${fails.size} napak`);process.exit(1)}console.log('✓ besedila na poli v redu');
