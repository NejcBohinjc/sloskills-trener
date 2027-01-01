// Napredek po temah v scenarijih (odsNaprave za Izpit, odsNaloge za Vajo in Vodeno): vsak ukaz in vsaka naloga sta v natanko enem odseku s kratkim imenom.
// Zagon: node test/odseki.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,examModel,examInput,prostModel,prostVnos,mrAdr,mrScen,mrKd,ansOf,simNova,simVnos,simOceni,odsNaprave,odsNaloge};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,examModel,odsNaprave,odsNaloge}=ctx.API,fails=[],IM=new Set();let checks=0;const ok=(n,a)=>{checks++;if(!a&&fails.length<60)fails.push(n)};
const poskusi=(ids,sd,t27)=>{const sc=ids.length>1?W.SCEN_MIX(ids):W.SCENS.find(s=>s.id===ids[0]),p=W.SCEN_P(seeded(sd),true);p.t27=t27;const out=W.SCEN_GEN(sc,p),H=W.SCEN_HARD(sc,out,{osn:true}),kje=`${ids.join('+')}#${sd}${t27?' 2027':''}`,O=odsNaloge(out.tasks);
  ok(kje+': naloga brez odseka',O.length===out.tasks.length&&O.every(Boolean));out.tasks.forEach((t,i)=>ok(`${kje}: »${t.title}« → ${O[i]}`,/^Preveri/.test(t.title)===(O[i]==='Preveri')));O.forEach(k=>IM.add(k));const vse=new Set(O);
  H.devs.forEach(d=>{const M=examModel(d.steps),L=odsNaprave(M,d.steps,d.nal,d.dev),U=L.flatMap(o=>o.L);L.forEach(o=>{IM.add(o.k);vse.add(o.k)});
    ok(`${kje} ${d.dev}: vsak ukaz enkrat`,U.length===M.items.length&&new Set(U).size===U.length);ok(`${kje} ${d.dev}: Osnove prve`,L[0].k==='Osnove');const i=L.findIndex(o=>o.k==='Preveri');ok(`${kje} ${d.dev}: Preveri zadnji`,i<0||i===L.length-1)});return vse};
W.SCENS.forEach(s=>[1,2,3].forEach(sd=>[false,true].forEach(t=>poskusi([s.id],sd,t))));
// izbrane teme so vsaka v svojem odseku (primer uporabnika)
[[['ospf','gre','ipsec'],['OSPF','GRE','IPsec']],[['bgp','eigrp','nat'],['BGP','EIGRP','NAT']],[['vtpmst','hsrp','ospf'],['HSRP','OSPF']],[['etherchannel','stp','l2sec'],['EtherChannel','STP','Varnost L2']]].forEach(([ids,K])=>[1,2,3].forEach(sd=>[false,true].forEach(t=>{const V=poskusi(ids,sd,t);K.forEach(k=>ok(`${ids.join('+')}#${sd}: ni odseka ${k} (${[...V]})`,V.has(k)))})));
IM.forEach(k=>ok('predolgo ime odseka: '+k,k.length<=14));
console.log(`Odseki: ${checks} preverjanj, imena: ${[...IM].join(', ')}`);if(fails.length){fails.forEach(f=>console.log('✗ '+f));process.exit(1)}console.log('✓ V redu');
