// Druga pot do istega (drugPot): network ↔ ip ospf na vmesniku, passive-interface default, BFD. Kar da isti rezultat, se prizna;
// kar naloga hoče drugače ali je narobe, pove zakaj – in nikoli pravega ukaza. Zagon: node test/drugpot.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,examModel,examInput,prostModel,prostVnos,mrAdr,mrScen,mrKd,ansOf,simNova,simVnos,simOceni,mrIzM,mrUkaz,ospfObm};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,examModel,examInput,prostModel,prostVnos,mrAdr,mrScen,mrKd,ansOf,simNova,simVnos,simOceni,mrIzM,mrUkaz,ospfObm}=ctx.API,fails=[];let checks=0;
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

// OSPF z MD5 (izbira uporabnika): overjanje na vmesniku ali za celo območje v procesu; sosedstvo pade, če se ključ ali način ne ujemata
{let nm=0,nob=0;for(const nac of ['md5','oba'])for(const id of ['ospf','ospfarea','redist'])for(let seed=1;seed<=6;seed++){const sc=W.SCENS.find(s=>s.id===id),g=k=>{const p=W.SCEN_P(seeded(seed),true);p.t27=seed%2===0;p.ospfkey=k;return W.SCEN_GEN(sc,p)},out=g(nac),J=o=>JSON.stringify(o.tasks),KD=mrKd(sc,out),kj=`${nac==='oba'?'oba načina':'MD5'} ${id}#${seed}`;
  // oba načina: vsak je vsaj na eni povezavi, ki jo nastaviš, in navodilo pove, na kateri; sicer keyM in opomba
  if(nac==='oba'){const dva=/message-digest-key/.test(J(out))&&/authentication key-chain/.test(J(out));ok(kj+': keyM',dva===!out.keyM);ok(kj+': navodilo '+out.hard,dva?/overi s key chain OSPF \([^)]*\) na povezav\S+ \S+–.* ter z MD5 \(ključ 1\) na povezav\S+ \S+–/.test(out.hard):/samo eno povezavo OSPF/.test(out.note||''));if(!dva)continue;nob++;
    out.tasks.filter(t=>/^Overjanje OSPF/.test(t.title)).forEach(t=>{const U=t.steps.map(ansOf),A=U.some(c=>/authentication key-chain/.test(c)),B=U.some(c=>/message-digest-key/.test(c));ok(`${kj} ${t.dev}: besedilo naloge`,/key chain/.test(t.req)===A&&/MD5/.test(t.req)===B&&U.includes('key chain OSPF')===A)})}
  else ok(kj+': key chain v nalogi MD5',!/key-chain|key chain/i.test(J(out)));ok(kj+': MD5 v nalogi key chain',!/message-digest/.test(J(g('kc')))&&/authentication key-chain OSPF/.test(J(g('kc'))));
  if(!/message-digest/.test(J(out)))continue;const polna=mrScen(out,x=>KD[x],x=>KD[x]);
  W.SCEN_HARD(sc,out,{osn:false}).devs.forEach(d=>{const M=examModel(d.steps);M.adr=mrAdr(d.dev,M,d.t!=='r',{mreza:()=>polna});const V=M.items.filter(it=>/^ip ospf authentication message-digest$/.test(ansOf(it.s)));if(!V.length)return;nm++;const kje=kj+' '+d.dev;
    ok(kje+': sosed '+mrUkaz(polna,d.dev,'show ip ospf neighbor',{}).t,/FULL|2WAY/.test(mrUkaz(polna,d.dev,'show ip ospf neighbor',{}).t||''));
    const L=mrIzM(M),ob=[...new Set(V.map(it=>JSON.stringify(ospfObm(M,it.ctx)[0]||0)))].map(x=>JSON.parse(x));ok(kje+': območje ni znano',ob.every(Boolean));if(!ob.every(Boolean))return;
    const brez=L.filter(e=>!/^ip ospf authentication message-digest$/.test(e.c)),z=ob.map(([p,o])=>({r:'area',c:`area ${o} authentication message-digest`,x:[p]})),st=X=>{const R=simOceni(M,X);return[V.every(it=>R.rows.find(q=>q.it===it).ok),R.extra.length]},pr=st(brez.concat(z));
    ok(`${kje}: za celo območje ${pr}`,pr[0]&&!pr[1]);ok(kje+': brez overjanja',!st(brez)[0]);ok(kje+': drugo območje',!st(brez.concat(z.map(e=>({...e,c:'area 77 authentication message-digest'}))))[0]);ok(kje+': samo geslo',!st(brez.concat(z.map(e=>({...e,c:e.c.replace(' message-digest','')}))))[0]);
    // simulator: isto kot ukaz na vmesniku, brez njega ali z drugim ključem sosedstva ni
    const N=X=>mrUkaz(mrScen(out,x=>x===d.dev?X.map(e=>({...e,x:e.x.map(y=>y.toLowerCase())})).concat(KD[x].filter(e=>!/authentication message-digest/.test(e.c)&&!/message-digest-key/.test(e.c))):KD[x],x=>KD[x]),d.dev,'show ip ospf neighbor',{}).t||'',st0=t=>(t.match(/FULL|2WAY/g)||[]).length,vsi=st0(mrUkaz(polna,d.dev,'show ip ospf neighbor',{}).t);
    ok(`${kje}: simulator, območje ${st0(N(brez.concat(z)))}/${vsi}`,st0(N(brez.concat(z)))===vsi);ok(kje+': simulator brez overjanja',st0(N(brez))<vsi);ok(kje+': simulator, drug ključ',st0(N(L.map(e=>/message-digest-key/.test(e.c)?{...e,c:e.c+'x'}:e)))<vsi);
    // Izpit in Vaja
    for(const[ime,Mo,vn]of[['Izpit',M,(m,q,x)=>examInput(m,q,x)],['Vaja',Object.assign(prostModel(d.steps),{adr:M.adr}),(m,q,x)=>prostVnos(m,q,x,it=>q.done.has(it))]]){const q=nov(),VV=Mo.items.filter(it=>/^ip ospf authentication message-digest$/.test(ansOf(it.s)));let k='';ob.forEach(([p,o])=>[p,`area ${o} auth mes`].forEach(t=>{const r=vn(Mo,q,t);k+=r.k+' ';if(r.k==='ok')(r.its||[r.it]).forEach(it=>q.done.add(it))}));ok(`${kje}: ${ime} ${k}`,VV.every(it=>q.done.has(it)));
      const r=vn(Mo,q,'area 77 authentication message-digest');ok(`${kje}: ${ime} drugo območje ${r.k} ${r.zakaj}`,r.k==='bad'&&/območju 77/.test(r.zakaj||''));
      // MD5 na povezavi, kjer mora biti key chain, ne šteje
      const KC=Mo.items.find(it=>/^ip ospf authentication key-chain/.test(ansOf(it.s)));if(KC){const z=nov();vn(Mo,z,KC.ctx);for(const c of ['ip ospf authentication message-digest','ip ospf message-digest-key 1 md5 Skills@2027']){const r=vn(Mo,z,c);ok(`${kje}: ${ime} MD5 na napačni povezavi ${r.k} ${r.zakaj}`,r.k==='bad'&&/hoče overjanje s key chain, ne z MD5/.test(r.zakaj||''))}
        const z2=nov();vn(Mo,z2,VV[0].ctx);const r2=vn(Mo,z2,'ip ospf authentication key-chain OSPF');ok(`${kje}: ${ime} key chain na napačni povezavi ${r2.k}`,r2.k==='bad'&&/z MD5, ne s key chain/.test(r2.zakaj||''))}}
    // cela rešitev: vse izpolnjeno, nič odveč; napačen način na eni povezavi podre sosedstvo
    {const R=simOceni(M,L);ok(kje+': rešitev',R.rows.every(x=>x.ok)&&!R.extra.length);if(nac==='oba'){const kc=L.filter(e=>/^ip ospf authentication key-chain/.test(e.c));if(kc.length){const x=kc[0],nv=['ip ospf authentication message-digest','ip ospf message-digest-key 1 md5 Skills@2027'].map(c=>({...x,r:'x',c})),Y=L.filter(e=>e!==x).concat(nv),sos=mrUkaz(mrScen(out,q=>q===d.dev?KD[q].filter(e=>!/^ip ospf authentication key-chain/.test(e.c)||e.x.join()!==x.x.join().toLowerCase()).concat(nv.map(e=>({...e,x:e.x.map(y=>y.toLowerCase())}))):KD[q],q=>KD[q]),d.dev,'show ip ospf neighbor',{}).t||'';ok(kje+': zamenjan način, sosedje',st0(sos)<vsi);ok(kje+': zamenjan način, ocena',simOceni(M,Y).rows.some(q=>!q.ok))}}}})}
 ok('MD5: premalo naprav '+nm,nm>20);ok('oba načina: premalo topologij '+nob,nob>=9)}

// 3) strogo (kartice, navodila 2027): druga oblika dela, a ne šteje
{const {M}=scen('ospf',1,false).find(x=>x.M.items.some(it=>/^network .* area /.test(ansOf(it.s)))),it=M.items.find(it=>/^network .* area /.test(ansOf(it.s))),x=ansOf(it.s).split(' '),a=M.adr().find(a=>a.ip&&vk(a.ip,x[1],x[2])),st=nov();M.strogo=true;st.done=new Set(M.items.filter(y=>/^ip address/.test(ansOf(y.s))));
  examInput(M,st,a.ctx);const r=examInput(M,st,`ip ospf ${it.ctx.split(' ')[2]} area ${x[4]}`);ok('strogo '+r.k,r.k==='neutral'&&!st.done.has(it)&&!!r.opomba)}
console.log(`Drugačen postopek: ${checks} preverjanj, ${n} naprav.`);
if(fails.length){fails.forEach(f=>console.log('✗ '+f));process.exit(1)}console.log('✓ V redu');
