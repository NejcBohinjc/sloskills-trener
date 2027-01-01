// Napačen ukaz, ki bi ga naprava sprejela, je treba odstraniti (odvNov, odvPo, odvBrisi v app.js). Zagon: node test/odvec.test.js [i/n]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\n'+read('ucinek.js')+'\nthis.API={odvNov,odvPo,odvBrisi,odvIt,examModel,ansOf,rHintOf,seeded,mrIzM,stanjeShow};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{odvNov,odvPo,odvBrisi,odvIt,examModel,ansOf,rHintOf,seeded,mrIzM,stanjeShow}=ctx.API,fails=[];let checks=0;
const ok=(n,a)=>{checks++;if(!a&&fails.length<60)fails.push(n)},[D,Nn]=(process.argv[2]||'0/1').split('/').map(Number);
const M=c=>examModel(c.map(([m,a])=>[`R1(${m})#`,'Opis '+a,a])),q=(m,raw,pot,done=[],baza=[])=>({raw,poziv:pot?m.child[pot]||'R1(config)#':'R1(config)#',hint:rHintOf(pot.split('>')[0]),pot,items:m.items,ima:it=>done.includes(ansOf(it.s)),baza});
{const m=M([['config','router ospf 1'],['config-router','network 10.0.1.0 0.0.0.3 area 0'],['config-router','router-id 1.1.1.1'],['config','ip route 0.0.0.0 0.0.0.0 203.0.113.1'],['config','interface GigabitEthernet0/0'],['config-if','ip address 10.0.1.1 255.255.255.252']]),o='router ospf 1',I=m.items.find(x=>/^interface/.test(ansOf(x.s))).path;
 const n=odvNov(q(m,'netw 10.0.1.0 0.0.0.3 ar 1',o));ok('network z napačnim območjem: '+JSON.stringify(n),n&&!n.t&&!n.z&&n.c==='network 10.0.1.0 0.0.0.3 area 1'&&n.x[0]===o);
 ok('pravi network ga ne prepiše',odvPo([n],{c:'network 10.0.1.0 0.0.0.3 area 0',x:[o]}).length===1);
 let b=odvBrisi([n],q(m,'no network 10.0.1.0 0.0.0.3 area 1',o));ok('no ga odstrani',b&&b.L&&!b.L.length);
 b=odvBrisi([n],q(m,'no network 10.0.1.0 0.0.0.3 area 1',''));ok('v napačnem načinu pove',b&&b.tuj===n);ok('drug no ne odstrani',odvBrisi([n],q(m,'no network 10.0.9.0 0.0.0.3 area 1',o))===null);
 b=odvBrisi([n],q(m,'no router ospf 1','',['router ospf 1','router-id 1.1.1.1']));ok('no router odstrani tudi pravilne: '+JSON.stringify(b),b&&b.L.length===2&&b.L.every(x=>x.nic&&x.z)&&!odvPo(odvPo(b.L,{c:'router ospf 1',x:[],o:1}),{c:'router-id 1.1.1.1',x:[o]}).length);
 const r=odvNov(q(m,'router-id 2.2.2.2',o));ok('router-id prepiše prava vrednost',r&&r.t&&!odvPo([r],{c:'router-id 1.1.1.1',x:[o]}).length);
 const z=odvNov(q(m,'router-id 2.2.2.2',o,['router-id 1.1.1.1']));ok('prepisana prava vrednost: '+JSON.stringify(z),z&&z.z==='Opis router-id 1.1.1.1'&&!z.t&&!odvPo([z],{c:'router-id 1.1.1.1',x:[o]}).length&&odvBrisi([z],q(m,'no router-id 2.2.2.2',o,['router-id 1.1.1.1'])).L.length===1);
 const p=odvNov(q(m,'router ospf 2',o));ok('drug proces',p&&p.o&&!p.x.length&&odvPo([p],{c:'router ospf 1',x:[],o:1}).length===1&&odvBrisi([p],q(m,'no router ospf 2',o)).L.length===0);
 ok('napačna statična pot',(x=>x&&!x.t&&!x.x.length)(odvNov(q(m,'ip route 0.0.0.0 0.0.0.0 203.0.113.5',I))));ok('naslov prepiše pravi',(odvNov(q(m,'ip address 10.0.1.2 255.255.255.252',I))||{}).t===1);
 ['interface g0/1','ip routing','no router-id','bogus x','exit','do show ip route','line vty 0 4','network 10.0.1.0','network 10.0.1.0 0.0.0.3 area 0'].forEach(t=>ok('se ne odstranjuje: '+t,!odvNov(q(m,t,o))));
 ok('že nastavljeno na napravi',!odvNov(q(m,'interface loopback5','',[],[{c:'interface loopback5',x:[]}])));
 const s=stanjeShow('show running-config','R1',m,()=>true,false,{dod:[{r:n.c,c:n.c,x:n.x}]});ok('show pokaže napačen ukaz',s.k==='out'&&s.t.includes('network 10.0.1.0 0.0.0.3 area 1'))}
// vsak napačen ukaz je mogoče odstraniti ali ga prepiše pravilen; pravilen ukaz nikoli ni za odstraniti
const S=[];W.CARDS.forEach(c=>S.push(['kartica '+c.id,c.gen({pick:a=>a[0]}).steps]));W.TRACKS.filter(t=>t.id==='t26').forEach(t=>t.labs.forEach(l=>S.push([l.id,l.steps])));
W.SCENS.forEach((sc,k)=>[1,2].forEach(sd=>{const p=W.SCEN_P(seeded(sd+k*3),true);p.t27=sd===2;W.SCEN_HARD(sc,W.SCEN_GEN(sc,p),{}).devs.forEach(d=>S.push([sc.id+' '+d.dev,d.steps]))}));
let nov=0,tih=0;const vid=new Set();S.forEach(([ime,SS],k)=>{if(k%Nn!==D)return;const m=examModel(SS);m.items.forEach(it=>{if(it.ctx==='#')return;const a=ansOf(it.s),kl=it.ctx.replace(/\d+/g,'0')+'|'+a;if(vid.has(kl))return;vid.add(kl);
  const Q=raw=>({raw,poziv:it.ctx?m.child[it.ctx]||it.s[0]:'R1(config)#',hint:rHintOf(it.ctx.split('>')[0]),pot:it.ctx,items:m.items,ima:()=>false,baza:[]});ok(`${ime}: pravilen »${a}«`,!odvNov(Q(a)));
  const T=a.split(' ');T.forEach((x,i)=>{const y=/^\d+$/.test(x)?String(+x+1):/^\d+\.\d+\.\d+\.\d+$/.test(x)?x.replace(/\d+$/,d=>+d>250?+d-4:+d+4):/^[A-Z]\S*$/.test(x)&&!/\d\/\d/.test(x)?x+'X':null;if(!y)return;const v=T.map((w,j)=>j===i?y:w).join(' '),n=odvNov(Q(v));if(!n)return;
    if(n.t){tih++;const L=m.items.filter(z=>z.ctx===it.ctx).reduce((L,z)=>odvPo(L,odvIt(z)),[n]);ok(`${ime}: »${v}« naj bi prepisal pravilen ukaz`,!L.length)}
    else{nov++;const b=odvBrisi([n],Q('no '+v));ok(`${ime}: »no ${v}« ne odstrani`,b&&b.L&&!b.L.length)}})})});
if(fails.length){console.log('✗ '+fails.length+' od '+checks+'\n'+fails.join('\n'));process.exit(1)}console.log(`✓ odstranjevanje: ${checks} preverb, za odstraniti ${nov}, prepisanih ${tih}`);
