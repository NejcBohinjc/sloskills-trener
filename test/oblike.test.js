// Test raznolikosti: vsaka tema scenarija ima dovolj zares različnih oblik omrežja (vrsta in število naprav + povezave;
// imena, naslovi, vmesniki in zrcaljenje se ne štejejo). Zagon: node test/oblike.test.js; OBL=1 izpiše tabelo oblik in deležev.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-igra.js','data-t26.js','data-scen.js','data-mix.js','data-2027.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),i0=app.indexOf('function seeded(');vm.runInContext(app.slice(i0,app.indexOf('\n',i0))+'\nthis.seeded=seeded',ctx);
const W=ctx.window,seeded=ctx.seeded,izpis=(process.env||{}).OBL,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
// podpis oblike: barvanje vozlišč (vrsta naprave), ki se petkrat razširi na sosede; enak podpis = enako omrežje
const podpis=T=>{let B=Object.fromEntries(T.nodes.map(n=>[n.id,n.t]));const E=T.links.flatMap(l=>{const k=(l.dash?'tunel':l.w?'wan':'')+(l.n>1?'x'+l.n:'');return[[l.a,l.b,k],[l.b,l.a,k]]});
  for(let r=0;r<5;r++){const Z={};T.nodes.forEach(n=>{Z[n.id]=B[n.id]+'('+E.filter(e=>e[0]===n.id).map(e=>e[2]+B[e[1]]).sort().join()+')'});const S=[...new Set(Object.values(Z))].sort(),im=Object.fromEntries(S.map(s=>[s,s]));
    B=r<4?Object.fromEntries(Object.entries(Z).map(([k,v])=>[k,skr(im[v])])):Z}return Object.values(B).sort().join('|')};
const SK=new Map();function skr(s){if(!SK.has(s))SK.set(s,'#'+SK.size);return SK.get(s)}
const opis=T=>{const c={};T.nodes.forEach(n=>c[n.t]=(c[n.t]||0)+1);return Object.entries(c).map(([t,n])=>n+t).join(' ')+' /'+T.links.length};
const gen=(id,s,o)=>{const p=W.SCEN_P(seeded(s),true);Object.assign(p,o);return W.SCEN_GEN(W.SCEN_ID(id),p)};
function oblike(id,o,n=200){const M=new Map();for(let s=1;s<=n;s++){const T=gen(id,s,o).topo,k=podpis(T);if(!M.has(k))M.set(k,{n:0,o:opis(T),s});M.get(k).n++}return[...M.values()].sort((a,b)=>b.n-a.n)}
const vrsta=(ime,M,n)=>{if(izpis)console.log(`${ime.padEnd(26)} ${String(M.length).padStart(3)}  ${M.slice(0,9).map(x=>`${x.o} (${Math.round(100*x.n/n)}%, #${x.s})`).join('; ')}`)};
// najmanj oblik: pogoste teme routinga 5, ostale 4; izseki 2027 imajo samo naprave prave topologije
const VEC=['static','ospf','ospfarea','eigrp','bgp','gre','ipsec','redist'];
W.SCENS.forEach(({id})=>{const M=oblike(id,{}),P=oblike(id,{pt:true},120),Z=oblike(id,{t27:true});vrsta(id,M,200);vrsta(id+' (PT)',P,120);vrsta(id+' @2027',Z,200);
  const m=VEC.includes(id)?5:4;
  ok(`${id}: samo ${M.length} oblik (najmanj ${m})`,M.length>=m);ok(`${id}: ena oblika je v ${M[0].n/2} % topologij`,M[0].n<=110);
  ok(`${id} v Packet Tracerju: samo ${P.length} oblik`,P.length>=(m>4?4:3));ok(`${id}@2027: samo ${Z.length} oblik`,Z.length>=3)});
const PARI=['ospf+eigrp','ospf+bgp','bgp+gre','gre+ipsec','static+ospf','eigrp+gre','ospf+nat','nat+acl','dhcp+hsrp','vlan+stp','vlan+intervlan','etherchannel+stp','ospf+bgp+gre','eigrp+ipsec+nat'];
PARI.forEach(id=>{const M=oblike(id,{},100),Z=oblike(id,{t27:true},100);vrsta(id,M,100);vrsta(id+' @2027',Z,100);ok(`${id}: samo ${M.length} oblik (najmanj 3)`,M.length>=3)});
// izseki 2027: tunel ima na obeh koncih isto številko; tunel (in SVI pri HSRP) je naloga na napravah, kjer tema teče po njem
['eigrp','static','ipsec','gre','redist'].forEach(id=>{for(let k=1;k<=60;k++){const o=gen(id,k,{t27:true}),im=(L,d)=>(L||[]).some(t=>t.dev===d&&t.title==='Tunel na '+d);
  o.topo.links.filter(l=>l.dash).forEach(l=>{const[x,y]=[l.la,l.lb].map(q=>/Tu\d+/.exec(JSON.stringify(q))[0]);ok(`${id}@2027 #${k}: ${l.a} ${x}, ${l.b} ${y}`,x===y);
    [l.a,l.b].forEach(d=>{const n=id!=='redist'||/HQ/.test(d);ok(`${id}@2027 #${k}: tunel na ${d} ni ${n?'naloga':'že nastavljen'}`,im(n?o.tasks:o.pre,d))})})}});
for(let k=1;k<=30;k++){const o=gen('hsrp',k,{t27:true}),D=o.tasks.filter(t=>/^HSRP na/.test(t.title)).map(t=>t.dev);ok(`hsrp@2027 #${k}: SVI ni naloga`,D.length>0&&D.every(d=>o.tasks.some(t=>t.dev===d&&/^Usmerjanje med VLAN-i/.test(t.title))))}
console.log(`oblike: ${checks} preverjanj`);
if(fails.length){console.log(fails.map(f=>'  ✗ '+f).join('\n'));console.log(`✗ ${fails.length} napak`);process.exit(1)}console.log('✓ raznolikost v redu');
