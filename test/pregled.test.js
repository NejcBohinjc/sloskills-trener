// Testi topologije 2027 z naslovi (pregled.js): vsi naslovi so na sliki, oznake se ne prekrivajo, poti paketov in odpovedi so veljavne.
// Zagon: node test/pregled.test.js [del/delov]; brez argumenta teče vse.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-ios.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+cut('function icon(','function shuffle')+cut('function icon2(','// številka AS')+read('mreza.js')+'\n'+read('pregled.js'),ctx,{filename:'pregled.js'});
const W=ctx.window,P=W.PREGLED,PL=W.PLAN26,N=P.osnova(),fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const [DEL,DELOV]=(process.argv[2]||'0/1').split('/').map(Number);let st=0;const moj=()=>st++%DELOV===DEL;
const SMETI=/undefined|NaN|\[object|\bnull\b|Infinity/,S0={ip:true,ip6:false,tab:true,pl:[],odp:''},vsi=P.PLASTI.map(p=>p.id),stanje=o=>{const s={...S0,...o};s.tu=s.pl.some(p=>P.PLASTI.find(x=>x.id===p).tu);return s};
const napisi=svg=>[...svg.matchAll(/>([^<>]+)</g)].map(m=>m[1]).join('\n'),ima=(t,a)=>new RegExp('(^|[^\\d.])'+a.replace(/[.\/]/g,'\\$&')+'(?![\\d.])','m').test(t);

// 0) slika ob karticah igre: naprava kartice je rdeča, sosede so zraven, vse je znotraj izreza, vrednosti iz konfiguracije (odgovori) ni
ok('igra ne pokaže topologije ob kartici',/id="ktopo"/.test(app)&&/PREGLED\.kartSlika\(d\.dev/.test(app));
if(moj())W.CARDS.forEach(c=>{for(const z of [0,1]){const o=c.gen({pick:a=>a[z?a.length-1:0]}),U=o.steps.map(s=>[].concat(s[2])[0]);for(const cela of [false,true]){const t=P.kartSlika(o.dev,U,cela),n='kartica '+c.id+' '+o.dev+(cela?' (vse)':''),D=[...t.svg.matchAll(/data-d="([^"]+)"/g)].map(m=>m[1]);
  ok(n+': naprava ni označena',t.svg.includes(`class="pgd izb" data-d="${o.dev}"`));ok(n+': smeti na sliki',!SMETI.test(t.svg));
  ok(n+': manjkajo naprave',cela?D.length===P.topo().nodes.length:P.topo().links.every(l=>l.tu||(l.a!==o.dev&&l.b!==o.dev)||(D.includes(l.a)&&D.includes(l.b))));
  ok(n+': slika izda nastavitve',!/sosedov:|stratum|bandwidth|vrh \(|povzetek|helper/.test(napisi(t.svg)));
  const[x,y,w,h]=t.svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);ok(n+': napis zunaj izreza',[...t.svg.matchAll(/<(?:tspan|(?:rect|text) class="(?:pgkar|loc|asp|pgr|pgi|pgz)")[^>]* x="([-\d.]+)" y="([-\d.]+)"/g)].every(m=>+m[1]>=x&&+m[1]<=x+w&&+m[2]>=y&&+m[2]<=y+h))}}});

// 1) priklop in podatki
ok('index.html ne naloži pregled.js pred app.js',/pregled\.js[\s\S]*<script src="app\.js/.test(read('index.html')));
ok('app.js nima poti #t26-topologija',/t26-topologija[\s\S]{0,60}PREGLED\.view/.test(app));

// 2) vsi naslovi iz plana so na sliki
if(moj()){const t=napisi(P.risi(N,stanje({})).svg),u=napisi(P.risi(N,stanje({pl:['eigrp']})).svg),v6=napisi(P.risi(N,stanje({ip6:true})).svg);
 const na=(kaj,a,x)=>ok(`na sliki manjka ${kaj} ${a}`,ima(x||t,a));
 Object.entries(PL.LO).forEach(([d,a])=>{const l=N.D[d]&&N.D[d].ifs.get('loopback0');if(l&&l.ip)na('Loopback0 '+d,String(a).split(/[\/ ]/)[0])});
 PL.L3.forEach(([dsw,,hq,,net,a,b])=>{na(`${hq} proti ${dsw}`,a);na(`${dsw} proti ${hq}`,b);na('omrežje',String(net).split('/')[0]+'/30')});
 Object.entries(PL.ISP).forEach(([d,[a,b]])=>{for(const x of[t,u]){na('javni naslov '+d,a,x);na('naslov ponudnika proti '+d,b,x)}});
 PL.TU.forEach(([hq,,br,,net,a,b])=>{for(const x of[t,u]){na('tunel '+hq,a,x);na('tunel '+br,b,x)}na('omrežje tunela',String(net).split('/')[0]+'/30',u)});
 Object.keys(PL.VL).forEach(v=>{na('navidezni prehod VLAN '+v,`10.1.${v-100}.1`);na('ime VLAN',v+' '+PL.VL[v])});
 let n=0;Object.values(N.D).forEach(D=>[...D.ifs.values()].forEach(i=>{if(i.ip){n++;na(`${D.id} ${i.n}`,i.ip)}i.v6.forEach(([a])=>ok(`na sliki IPv6 manjka ${D.id} ${a}`,v6.includes(a.toLowerCase())))}));ok('premalo naslovov: '+n,n>=39);
 Object.values(N.K).filter(k=>k.t==='pc').forEach(k=>na('računalnik '+k.id,P.naslov(N,k.id)));
 ['AS 65001','AS 64496','198.51.100.0/29'].forEach(a=>na('',a));Object.keys(N.D).concat(Object.keys(N.K)).forEach(d=>ok('na sliki manjka '+d,t.split('\n').includes(d)))}

// 3) postavitev: oznake se ne prekrivajo, ne ležijo na povezavah in so znotraj slike – vsaka plast posebej, skupaj in v naključnih izborih
const seka=(p,q,b)=>{let s=0,e=1;const dx=q[0]-p[0],dy=q[1]-p[1];for(const[a,c]of[[-dx,p[0]-b.x],[dx,b.x+b.w-p[0]],[-dy,p[1]-b.y],[dy,b.y+b.h-p[1]]]){if(!a){if(c<0)return false}else if(a<0)s=Math.max(s,c/a);else e=Math.min(e,c/a);if(s>e)return false}return true};
const slika=(ime,s,M=N)=>{const R=P.razporedi(M,s),B=[];Object.entries(R.P).forEach(([d,p])=>{const o=p.t==='pc'?15:22;B.push({n:'ikona '+d,d,x:p.x-o,y:p.y-o,w:2*o,h:2*o},{n:'kartica '+d,d,k:1,...p.k})});R.O.forEach(o=>B.push({n:'oznaka '+o.L.join(' '),o:1,x:o.x,y:o.y,w:o.w,h:o.h}));if(R.tab)B.push({n:'tabela',k:1,...R.tab});
 B.forEach((a,i)=>{B.slice(i+1).forEach(b=>{if(!(a.d&&a.d===b.d))ok(`${ime}: ${a.n} prekriva ${b.n}`,!(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>2&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>2))});ok(`${ime}: ${a.n} je zunaj slike`,a.x>=0&&a.y>=0&&a.x+a.w<=1100&&a.y+a.h<=R.H);
  if(a.o||a.k)R.C.forEach(c=>{if(a.d&&(c.l.a===a.d||c.l.b===a.d))return;ok(`${ime}: ${a.n} je na povezavi ${c.l.a} – ${c.l.b}`,!c.p.slice(1).some((z,j)=>seka(c.p[j],z,{x:a.x+1,y:a.y+1,w:a.w-2,h:a.h-2})))})});
 const t=P.risi(M,s).svg;ok(ime+': v sliki so smeti',!SMETI.test(t))};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
[['brez plasti',{}],['IPv6',{ip6:true}],['brez naslovov',{ip:false}],['brez tabele',{tab:false}],...vsi.map(p=>[p,{pl:[p]}]),['vse',{pl:vsi}],['vse in IPv6',{pl:vsi,ip6:true}],...Array.from({length:12},(_,i)=>{const pl=vsi.filter(()=>rnd()<.3);return['izbor '+pl.join('+'),{pl,ip6:i%4===0,ip:i%5!==0}]})].forEach(([i,s])=>{if(moj())slika(i,stanje(s))});

// 4) razlage plasti: vsaka se nekje uporablja, besedilo je polno, na napravah ima podatek
if(moj())P.PLASTI.forEach(p=>{const X=P.obm().filter(o=>p.p.includes(o.p));ok(`plast ${p.id} ni nikjer na sliki`,X.some(o=>o.L.length+o.N.length));[p.kje(N),p.zakaj(N)].forEach(t=>ok(`plast ${p.id}: ${t}`,t.length>60&&!SMETI.test(t)));const v=Object.keys(N.D).flatMap(d=>p.vr(N,d));ok(`plast ${p.id} nima podatkov`,v.length&&!SMETI.test(v.join()))});

// 5) poti med vsemi pari
const T=P.topo(),sos=(a,b)=>T.links.some(l=>!l.tu&&((l.a===a&&l.b===b)||(l.a===b&&l.b===a))),V=P.VIR(),C=P.CILJ();
const pot=(M,v,c,odp)=>{const id=`${v} → ${c}${odp?' brez '+odp:''}`,r=P.sled(M,v,c),z=r.K[r.K.length-1];ok(id+': brez korakov',!!z);if(!z)return r;
 ok(id+': nepopolno besedilo',!SMETI.test(JSON.stringify(r.K))&&r.K.every(k=>k.t&&k.p));ok(id+': zadnji korak ne pove izida',r.ok?z.ok===1:z.x===1);ok(id+': predolga pot',r.K.length<16);
 let m=v.split('#')[0];r.K.forEach(k=>{if(k.od.length>1)ok(`${id}: pot se pri ${k.d} pretrga (${m}, ${k.od.join('>')})`,k.od[0]===m||k.od[0]===k.d);k.od.slice(1).forEach((d,i)=>ok(`${id}: ${k.od[i]} – ${d} nista povezana`,sos(k.od[i],d)));m=k.d;
  if(odp)k.od.slice(1).forEach((d,i)=>{const[a,b]=odp.split('|');ok(`${id}: pot gre čez okvaro`,b?!([a,b].includes(d)&&[a,b].includes(k.od[i])):d!==a&&k.od[i]!==a)})});return r};
if(moj()){V.forEach(v=>C.forEach(c=>{if(v.id===c.id)return;const r=pot(N,v.id,c.id),z=r.K[r.K.length-1],br=/^PC-PE|BR-02/.test(v.id)&&c.id==='8.8.8.8';ok(`${v.id} → ${c.id}: ${r.zakaj||'dela'}`,r.ok!==br);if(!br)ok(`${v.id} → ${c.id} se konča na ${z.d}`,z.d===c.d)}));
 const cez=(v,c,odp,L,ne)=>{const r=P.sled(P.mrezaBrez(odp),v,c),D=r.K.map(k=>k.d);ok(`${v} → ${c} brez ${odp||'odpovedi'}: ${D.join(' > ')}`,r.ok&&L.every(d=>D.includes(d))&&!D.includes(ne));return r};
 const g=cez('PC-110','PC-PE','',['ASW-02','DSW-01','RTR-ISP','RTR-BR-01','ASW-BR-01']);ok('tunel nima zunanje glave',JSON.stringify(g.K).includes('zunanja glava')&&/IPsec/.test(JSON.stringify(g.K)));
 cez('PC-110','PC-PE','RTR-HQ-01',['RTR-HQ-02','RTR-ISP'],'RTR-HQ-01');cez('PC-110','8.8.8.8','DSW-01',['ASW-03','DSW-02'],'DSW-01');cez('PC-110','PC-110B','DSW-01|DSW-02',['ASW-02','ASW-03'],'DSW-01');
 // zaprta vrata STP: vsaka instanca MST gre po svoji poti
 cez('PC-110','PC-110B','',['DSW-01','DSW-02']);cez('PC-MGMT','8.8.8.8','',['ASW-03','DSW-02'],'ASW-02');cez('PC-MGMT','8.8.8.8','ASW-01|ASW-03',['ASW-02','DSW-01','DSW-02'],'ASW-03');
 ok('NAT na poti v internet',/203\.0\.113\.[26]/.test(JSON.stringify(cez('PC-120','8.8.8.8','',[]).K)));cez('PC-PE','RTR-BR-02#Loopback1','',['RTR-HQ-01','RTR-BR-02'])}

// 6) odpovedi: vsaka povezava in naprava; pot je veljavna ali pove, zakaj ne gre; spremembe so opisane
const O=T.links.filter(l=>!l.tu).map(l=>l.a+'|'+l.b).concat(Object.keys(N.D),'RTR-ISP');
O.forEach(x=>{if(!moj())return;const M=P.mrezaBrez(x);[['PC-110','8.8.8.8'],['PC-110','PC-PE'],['PC-PE','PC-MGMT'],['PC-120','PC-110B'],['RTR-BR-02#Loopback1','PC-110'],['PC-PE2','RTR-BR-02#Loopback1'],['PC-MGMT','RTR-HQ-02#Loopback0']].forEach(([v,c])=>pot(M,v,c,x));
 const L=P.spremembe(x);ok('brez opisa: '+x,L.length&&!SMETI.test(L.join()))});
if(moj()){const s=x=>P.spremembe(x).join(' ');ok('DSW-01: HSRP',/HSRP.*110 in 120 prevzame DSW-02/.test(s('DSW-01')));ok('DSW-01: STP',/vrh instance 1 postane DSW-02/.test(s('DSW-01')));ok('HQ-01: rezervni tunel',/RTR-BR-01 pošilja promet čez RTR-HQ-02/.test(s('RTR-HQ-01')));ok('HQ-01: BGP',/BGP.*RTR-HQ-01/.test(s('RTR-HQ-01|RTR-ISP')));ok('PC',/Brez prehoda.*PC-110/.test(s('ASW-02|PC-110')))}

if(fails.length){console.log(`✗ ${fails.length} od ${checks} preverb:\n`+[...new Set(fails)].slice(0,40).join('\n'));process.exit(1)}
console.log(`✓ pregled: ${checks} preverb`);
