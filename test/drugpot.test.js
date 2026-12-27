// Druga pot do istega (drugPot): network ↔ ip ospf na vmesniku, passive-interface default, BFD. Kar da isti rezultat, se prizna;
// kar naloga hoče drugače ali je narobe, pove zakaj – in nikoli pravega ukaza. Zagon: node test/drugpot.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,examModel,examInput,prostModel,prostVnos,mrAdr,mrScen,mrKd,ansOf,simNova,simVnos,simOceni};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,examModel,examInput,prostModel,prostVnos,mrAdr,mrScen,mrKd,ansOf,simNova,simVnos,simOceni}=ctx.API,fails=[];let checks=0;
const ok=(n,a)=>{checks++;if(!a&&fails.length<60)fails.push(n)};
const scen=(id,seed,t27)=>{const sc=W.SCENS.find(s=>s.id===id),p=W.SCEN_P(seeded(seed),false);p.t27=t27;const out=W.SCEN_GEN(sc,p),KD=mrKd(sc,out);
  return W.SCEN_HARD(sc,out,{}).devs.map(d=>{const M=examModel(d.steps);M.adr=mrAdr(d.dev,M,d.t!=='r',{mreza:()=>mrScen(out,x=>KD[x],x=>KD[x])});return{d,M}})};
const nov=()=>({lvl:'config',path:'',done:new Set()}),izda=(M,t)=>M.items.some(it=>{const a=ansOf(it.s).toLowerCase();return a.split(' ').length>2&&t.toLowerCase().includes(a)});
const W32=2**32-1,nip=a=>a.split('.').reduce((s,x)=>s*256+ +x,0),vk=(ip,a,w)=>{const v=nip(w)+1;return Math.floor(nip(ip)/v)===Math.floor(nip(a)/v)};

// 1) topologija 2027: naloga hoče OSPF na vmesnikih (primer uporabnika)
{const {M}=scen('ospf',1,true).find(x=>x.d.dev==='RTR-HQ-01'),st=nov(),v=t=>examInput(M,st,t),V=M.items.find(it=>it.ctx==='interface gigabitethernet0/0/0'&&/^ip ospf 1 area/.test(ansOf(it.s))),ip=M.adr().find(a=>a.ctx===V.ctx).ip,a=ansOf(V.s).split(' ').pop();
  const net=ip.replace(/\d+$/,x=>x-x%4);v('router ospf 1');
  let r=v(`network ${net} 0.0.0.3 area ${+a+1}`);ok('napačno območje: '+JSON.stringify(r.zakaj),r.k==='bad'&&/Območje \d+ je napačno: G0\/0\/0/.test(r.zakaj)&&/vmesniku, ne z »network«/.test(r.zakaj)&&r.cilj===V&&!izda(M,r.zakaj));
  r=v(`netw ${net} 0.0.0.3 ar ${a}`);ok('pravo območje: '+JSON.stringify(r),r.k==='neutral'&&/hoče, da OSPF vklopiš na samem vmesniku/.test(r.opomba)&&r.cilj===V&&!st.done.has(V)&&!izda(M,r.opomba));
  r=v('network 192.168.77.0 0.0.0.255 area 0');ok('brez vmesnika',r.k==='bad'&&/Noben vmesnik/.test(r.zakaj));
  r=v('passive-interface g0/0/0');ok('pasiven proti sosedu',r.k==='bad'&&/mora biti sosed/.test(r.zakaj||''));
  r=v('passive-interface lo0');ok('posamezen pasiven',r.k==='neutral'&&/privzeto pasivni vsi/.test(r.opomba||''));
  ok('pravilni ukazi veljajo',v('passive-interface default').k==='ok'&&v('interface g0/0/0').k!=='bad'&&v(ansOf(V.s)).k==='ok'&&v('bogus').k==='bad')}

// 2) scenariji z network: isto na vmesnikih je enakovredno v Izpitu, Vaji in Ekstremnem
let n=0;for(const id of ['ospf','gre','redist','ospfarea'])for(const seed of [1,2,3,4])for(const {d,M} of scen(id,seed,false)){
  const N=M.items.filter(it=>/^network \S+ \S+ area /.test(ansOf(it.s))&&/^router ospf /.test(it.ctx));if(!N.length)continue;n++;const kje=`${id}#${seed} ${d.dev}`,A=M.adr().filter(a=>a.ip),L=[];
  N.forEach(it=>{const x=ansOf(it.s).split(' ');A.filter(a=>vk(a.ip,x[1],x[2])).forEach(a=>L.push([a.ctx,`ip ospf ${it.ctx.split(' ')[2]} area ${x[4]}`]))});
  const st=nov(),B=[];st.done=new Set(M.items.filter(it=>/^ip address/.test(ansOf(it.s))));L.forEach(([i,c])=>[i,c].forEach(t=>{const r=examInput(M,st,t);if(r.k==='bad')B.push(t+' → '+(r.zakaj||r.why||''))}));
  ok(`${kje}: na vmesnikih zavrnjeno ${B[0]}`,!B.length);ok(`${kje}: network ni izpolnjen`,N.every(it=>st.done.has(it)));
  const s=simNova(d.t);simVnos(s,'conf t');simVnos(s,N[0].ctx);L.forEach(([i,c])=>{simVnos(s,i);simVnos(s,c)});const R=simOceni(M,s.log);ok(`${kje}: Ekstremno`,N.every(it=>R.rows.find(x=>x.it===it).ok));
  const q=nov(),x=ansOf(N[0].s).split(' '),i=A.find(a=>vk(a.ip,x[1],x[2]));if(i){examInput(M,q,i.ctx);const r=examInput(M,q,`ip ospf ${N[0].ctx.split(' ')[2]} area 77`);ok(`${kje}: napačno območje na vmesniku ${JSON.stringify(r.zakaj)}`,r.k==='bad'&&/Območje 77 je napačno/.test(r.zakaj||'')&&!izda(M,r.zakaj))}
  // Vaja: samo koraki, ki nastavljajo OSPF
  const P=prostModel(d.steps),D=new Set(),nv={lvl:'config',path:''};P.adr=M.adr;L.forEach(([i,c])=>[i,c].forEach(t=>{const r=prostVnos(P,nv,t,it=>D.has(it));if(r.k==='ok')(r.its||[r.it]).forEach(it=>D.add(it))}));ok(`${kje}: Vaja`,P.items.filter(it=>/^network \S+ \S+ area /.test(ansOf(it.s))).every(it=>D.has(it)))}
ok('premalo naprav: '+n,n>20);

// 3) strogo (kartice, navodila 2027): druga oblika dela, a ne šteje
{const {M}=scen('ospf',1,false).find(x=>x.M.items.some(it=>/^network .* area /.test(ansOf(it.s)))),it=M.items.find(it=>/^network .* area /.test(ansOf(it.s))),x=ansOf(it.s).split(' '),a=M.adr().find(a=>a.ip&&vk(a.ip,x[1],x[2])),st=nov();M.strogo=true;st.done=new Set(M.items.filter(y=>/^ip address/.test(ansOf(y.s))));
  examInput(M,st,a.ctx);const r=examInput(M,st,`ip ospf ${it.ctx.split(' ')[2]} area ${x[4]}`);ok('strogo '+r.k,r.k==='neutral'&&!st.done.has(it)&&!!r.opomba)}
console.log(`Drugačen postopek: ${checks} preverjanj, ${n} naprav.`);
if(fails.length){fails.forEach(f=>console.log('✗ '+f));process.exit(1)}console.log('✓ V redu');
