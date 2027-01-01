// Izbrano število naprav pri temi (data-napr.js): vsako ponujeno število je dosegljivo, naloge teme so samo na izbranih napravah,
// ostalo je že nastavljeno (nič se ne izgubi), navodila pa ne zahtevajo dela na drugih napravah.  node test/napr.test.js [i/n]
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','naslovi.js'])if(fs.existsSync(path.join(root,f)))vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),i0=app.indexOf('function seeded(');vm.runInContext(app.slice(i0,app.indexOf('\n',i0))+'\nthis.seeded=seeded;Math.random=seeded(11)',ctx);
const W=ctx.window,seeded=ctx.seeded,[I,N]=(process.argv[2]||'0/1').split('/').map(Number),fails=[];let checks=0,q=0;const moj=()=>q++%N===I,ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const u1=s=>[].concat(s[2])[0],nav=c=>/^(exit|end|configure terminal)/.test(c),prev=t=>/^Preveri/.test(t.title);
function preveri(id,nap,s,o27,dod){
  const sc=W.SCEN_ID(id),ids=id.split('+'),M=W.SCEN_NAPU(ids,nap),im=`${id} ${JSON.stringify(nap)} #${s}${o27?' samo 2027':''}`;let o,m=1,k=0;
  for(;k<150&&m;k++){const p=W.SCEN_P(seeded(s+k*31),k%2===0);p.t27=o27||(s+k)%2===0;Object.assign(p,dod);W.SCEN_NAPP(sc,p,nap,o27);o=W.SCEN_GEN(sc,p);m=W.SCEN_NAPM(o,ids,nap);if(o27)ok(im+': topologija ni 2027',!!o.t27)}
  ok(`${im}: število naprav je ${JSON.stringify(W.SCEN_NAPST(o,ids))}`,m===0);if(m)return;
  ok(im+': naprava brez nalog',o.tasks.some(t=>!prev(t)));
  Object.entries(o.nap||{}).forEach(([x,D])=>ok(`${im}: ${x} na ${D}`,D.length===M[x]));
  if(ids.length===1){const D=new Set(o.tasks.filter(t=>!prev(t)).map(t=>t.dev)),X=o.nap?o.nap[id]:[...D];if(o.pre&&o.nap&&o.pre.some(t=>t.title&&!X.includes(t.dev)))[...D].forEach(d=>ok(`${im}: naloga na ${d}, tema pa je na ${X}`,X.includes(d)||/^(redist|nat|tftp)$/.test(id)))}
  // navodila: »Na X …« samo za naprave z nalogami
  const D=o.tasks.map(t=>t.dev);W.NAVODILA(W.SCEN_HARD(sc,o,{osn:false})).forEach(r=>r.L.forEach(x=>{const z=[x.u,...x.z];const b=z.join(' ').match(/Nastavi samo na (.*?), drugod je že/);if(b)b[1].split(/, | in /).forEach(d=>ok(`${im}: navodilo pošilja na ${d}`,D.includes(d)));
    z.forEach(y=>ok(`${im}: prazno ali pokvarjeno navodilo »${y}«`,y.trim().length>8&&!/undefined|Na {2}|Na (in|,)/.test(y)))}));
  return o}
// 1) vsaka tema, vsako ponujeno število, na vseh topologijah in samo na 2027
W.SCENS.filter(x=>!W.NOVE[x.id]).forEach(({id})=>{ok(id+' nima NAP_MAX',!!W.NAP_MAX[id]);if(!moj())return;const[A,B]=W.NAP_MAX[id];for(let n=1;n<=A;n++)for(let s=1;s<=3;s++){preveri(id,{[id]:n},s,false,s===3?{dod:{vsi:true}}:{});if(n<=B)preveri(id,{[id]:n},s,true,{})}});
// 2) več tem hkrati
[['dhcp+gre+ospf',{dhcp:2,gre:1,ospf:3}],['ospf+eigrp',{ospf:2,eigrp:1}],['gre+ipsec',{gre:4,ipsec:2}],['vlan+stp',{vlan:1,stp:2}],['nat+acl',{nat:1}],['dhcp+hsrp',{dhcp:1,hsrp:2}],['eigrp+gre',{eigrp:2,gre:4}],['ospf+ospfarea',{ospf:3,ospfarea:2}],['static+ospf+eigrp+bgp',{static:1,ospf:2,eigrp:2,bgp:1}],['stp+l2sec',{stp:3,l2sec:1}]]
 .forEach(([id,nap])=>{if(moj())for(let s=1;s<=4;s++)preveri(W.SCEN_ID(id).id,nap,s,false,{})});
// velikost topologije (Preprosta, Zahtevna) upošteva izbrano število
if(moj())[['gre',4],['dhcp',2],['ospf',1],['stp',2],['bgp',3]].forEach(([id,n])=>['preprosta','zahtevna'].forEach(v=>{const sc=W.SCEN_ID(id),o=W.SCEN_VEL(sc,v,i=>{const p=W.SCEN_P(seeded(i*13+n),true);p.t27=i%2===0;p.dod={n:{}};return W.SCEN_NAPP(sc,p,{[id]:n},false)},2000);ok(`${id} na ${n}, ${v}: ${W.SCEN_NAPST(o,[id])[id]}`,W.SCEN_NAPM(o,[id],{[id]:n})===0)}));
// (vstop v način, npr. router ospf 1, se lahko ponovi, zato šteje vsak ukaz enkrat)
// 3) nič se ne izgubi: naloge + že nastavljeno = isti ukazi kot brez izbire (razen shranjevanja, ki ga že nastavljene naprave ne zahtevajo); brez izbire se scenarij ne spremeni
W.SCENS.filter(x=>!W.NOVE[x.id]).forEach(({id})=>{if(!moj())return;for(let s=1;s<=12;s++){const g=nap=>{const p=W.SCEN_P(seeded(s),true);p.t27=s%2===0;p.pravi=true;p.brez=true;if(nap)p.nap=nap;return W.SCEN_GEN(W.SCEN_ID(id),p)},uk=o=>[...o.tasks,...(o.pre||[])].filter(t=>!prev(t)).flatMap(t=>t.steps.map(x=>t.dev+' '+u1(x))).filter(x=>!nav(x.split(' ').slice(1).join(' '))&&!/ write memory$/.test(x)).filter((x,i,A)=>A.indexOf(x)===i).sort().join('\n'),a=g(),b=g({[id]:1});
  ok(`${id} #${s}: ukazi se razlikujejo`,uk(a)===uk(b));ok(`${id} #${s}: prazna izbira spremeni scenarij`,JSON.stringify(g({}))===JSON.stringify(a))}});
// 4) nove teme (data-nove.js) števila naprav nimajo: same in z izbranim številom pri drugi temi ne smejo ustaviti gumba »Nova topologija«, njihove naloge ostanejo
Object.keys(W.NOVE).forEach(x=>{if(!moj())return;for(let s=1;s<=6;s++)for(const [I,nap] of [[[x],null],[['ospf',x],null],[['ospf',x],{ospf:1}],[['gre',x],{gre:1}]]){const sc=W.SCEN_MIX(I),p=W.SCEN_P(seeded(s),true);p.t27=s%2===0;if(nap)p.nap=nap;let o,n=null;try{o=W.SCEN_GEN(sc,p);n=W.SCEN_NAPST(o,sc.id.split('+'));W.SCEN_NAPM(o,sc.id.split('+'),nap||{})}catch(e){ok(`${I.join('+')} #${s}: ${e.message}`,false);continue}
  ok(`${I.join('+')} #${s}: nova tema brez nalog`,!!n&&o.tasks.some(t=>t.dop&&(t.tem||[]).includes(x)))}});
console.log(`število naprav: ${checks} preverjanj`);if(fails.length){console.log([...new Set(fails)].slice(0,40).map(f=>'  ✗ '+f).join('\n'));console.log(`✗ ${fails.length} napak`);process.exit(1)}console.log('✓ število naprav v redu');
