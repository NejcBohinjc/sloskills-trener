// Testi izpisov show in ping (mreza.js): vsak ukaz show da izpis, rešitve dajo pričakovano stanje, izpisi ne izdajo rešitve.
// Zagon: node test/mreza.test.js [del/delov], npr. 0/3 – deli so neodvisni in lahko tečejo hkrati. Brez argumenta teče vse.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-ios.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+read('mreza.js')+'\nthis.API={seeded,stanjeModel,stanjeShow,examModel,mrScen,mrScenVaja,mr27,mrKd,mrIzM,mrKfg,mrMut,mrOsnova,mrRazsiri,mrUkaz,mrOdziv,mrOmrezje,simNova,simVnos};',ctx,{filename:'app.js + mreza.js'});
const W=ctx.window,{seeded,stanjeModel,stanjeShow,examModel,mrScen,mrScenVaja,mr27,mrKd,mrIzM,mrKfg,mrMut,mrOsnova,mrRazsiri,mrUkaz,mrOdziv,mrOmrezje,simNova,simVnos}=ctx.API;
const fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const [DEL,DELOV]=(process.argv[2]||'0/1').split('/').map(Number);let st=0;const moj=()=>st++%DELOV===DEL;
const SMETI=/undefined|NaN|\[object|\bnull\b(?!0)|Infinity/,lc=t=>t.toLowerCase(),a0=s=>[].concat(s[2])[0].trim();
const scen=(sc,sd)=>{const out=W.SCEN_GEN(sc,W.SCEN_P(seeded(sd),true)),H=W.SCEN_HARD(sc,out),K=mrKd(sc,out);return{out,H,K,N:mrScen(out,d=>K[d],d=>K[d])}};
const go=(N,d,c)=>{const r=mrUkaz(N,d,c,{});return r&&r.k==='out'?r.t:'!!'+(r&&r.t)};

// 1) vsaka pot show iz seznamov IOS da izpis na vsaki napravi
const T=W.IOSHELP.exec,poti=new Set();Object.keys(T).filter(k=>/^show/.test(k)).forEach(k=>T[k].forEach(([w])=>{if(w==='<cr>')poti.add(k);else if(w!=='|'&&!T[k+' '+w]&&!T['>'+k+' '+w]&&!W.IOSIF[w])poti.add(k+' '+w)}));
const vpisi=(p,i)=>p.replace(/<if>/g,i).replace(/<1-409[45]>/g,'10').replace(/<[\d-]+>/g,'1').replace(/A\.B\.C\.D/g,'10.0.0.0').replace(/\bWORD\b/g,'X');
const vsi=(ime,N,d)=>{const O={},i=([...N.D[d].ifs.values()][0]||{n:'Vlan1'}).n;poti.forEach(p=>{const c=vpisi(p,i);let r;try{r=mrUkaz(N,d,c,O)}catch(e){r={k:'napaka',t:e.message}}ok(`${ime} ${d}: ${c} → ${r?r.k+' '+String(r.t).slice(0,80):r}`,r&&r.k==='out'&&!SMETI.test(r.t))})};
if(moj()){const N=mr27('',[]);Object.keys(N.D).forEach(d=>vsi('2027',N,d))}
W.SCENS.forEach(sc=>{if(!moj())return;const{H,N}=scen(sc,1);H.devs.forEach(d=>vsi(sc.id,N,d.dev))});

// 2) v celoti nastavljena topologija 2027
if(moj()){const N=mr27('',[]),J=(d,c,re)=>ok(`2027 ${d}: ${c} nima ${re}`,re.test(go(N,d,c)));
 J('DSW-01','show ip ospf neighbor',/10\.255\.0\.11 [\s\S]*FULL[\s\S]*10\.255\.0\.12 [\s\S]*FULL/);J('DSW-01','show bfd neighbors',/10\.0\.1\.1 .*Up[\s\S]*10\.0\.1\.5 .*Up/);J('DSW-01','sh etherch summ',/Po10\(SU\).*Gi1\/0\/21\(P\)/);J('DSW-01','show standby brief',/Vl110 .*Active[\s\S]*Vl130 .*Standby/);
 J('RTR-HQ-01','show ip bgp summary',/203\.0\.113\.1 .*\d+$/m);J('RTR-HQ-01','show ip eigrp neighbors',/Tu1[\s\S]*Tu2/);J('RTR-HQ-01','show crypto ikev2 sa',/READY[\s\S]*READY/);J('RTR-HQ-01','do show ip route | include 10.10.100.0',/^D +10\.10\.100\.0\/24/);
 J('RTR-BR-01','show ip dhcp binding',/10\.10\.100\.1[1-9]/);J('RTR-BR-01','ping 10.1.10.1',/!!!!/);J('RTR-HQ-01','ping 8.8.8.8',/!!!!/);J('ASW-02','show port-security interface g1/0/10',/Secure-up/);J('ASW-02','show spanning-tree mst',/MST1/);J('ASW-02','show mac address-table vlan 110',/STATIC +Gi1\/0\/10/)}

// 3) rešitve scenarijev: sosedstva, tuneli, najemi … in dosegljivost računalnikov
// tretji člen: stanje se zahteva samo na napravah, ki imajo ta ukaz (npr. dostopno stikalo z navadnima trunkoma nima EtherChannela)
const SEMEN=+process.env.MR_SEMEN||8;
const STANJE={ospf:['show ip ospf neighbor',/FULL/],ospfarea:['show ip ospf neighbor',/FULL/],ospfstub:['show ip ospf neighbor',/FULL/],eigrp:['show ip eigrp neighbors',/\d+:\d+:\d+/],bgp:['show ip bgp summary',/\d+:\d+:\d+ +\d+$/m],gre:['show interfaces description',/Tu\d+ +up +up/,/^interface Tunnel/],ipsec:['show crypto ikev2 sa',/READY/,/^crypto ikev2/],etherchannel:['show etherchannel summary',/Po\d+\(SU\)/,/^channel-group/],stp:['show spanning-tree',/Root ID/],vlan:['show interfaces trunk',/trunking/],l2sec:['show ip dhcp snooping',/enabled/]},
 VSAJ={hsrp:['show standby brief',/Active +local/],nat:['show ip nat translations',/\d+\.\d+\.\d+\.\d+/],dhcp:['show ip dhcp binding',/Automatic/],redist:['show ip route',/O E2|D EX/],vtpmst:['show vtp status',/Primary Server/],mgmt:['show ntp status',/synchronized, stratum/],ipv6:['show ipv6 route',/^(O|S) /m],static:['show ip route static',/^S/m],acl:['show ip access-lists',/permit/],tftp:['show running-config | section archive',/path tftp:/]};
// stub območja: notranji usmerjevalnik dobi privzeto pot od ABR in nobene tuje zunanje poti (O E), pri no-summary tudi ne poti O IA; v NSSA je uvožena pot O N2, za ABR naprej O E2
const TIPI={};for(let sd=1;sd<=48;sd++){if(!moj())continue;const{out,H,N}=scen(W.SCENS.find(x=>x.id==='ospfstub'),sd),L=out.tasks.filter(t=>/^Tip območja/.test(t.title)).map(t=>[t.dev,[].concat(t.steps[1][2])[0],/je ABR/.test(t.req)]),pot=d=>go(N,d,'show ip route ospf').split('\n').filter(l=>/^O/.test(l)),J=out.tasks.find(t=>/^Zunanje poti/.test(t.title)).dev;
  L.filter(x=>!x[2]).forEach(([d,c])=>{const ar=c.split(' ')[1],abr=L.filter(x=>x[2]&&x[1].startsWith(`area ${ar} `)).map(x=>x[1]),tot=/no-summary/.test(abr[0]),nssa=/nssa/.test(c),R=pot(d),id=`stub#${sd} ${d} (${abr[0]})`;TIPI[(nssa?'nssa':'stub')+(tot?' tot':'')]=1;
    ok(id+': privzeta pot',R.filter(l=>(nssa&&!tot?/^O\*N2 +0\.0\.0\.0\/0/:/^O\*IA +0\.0\.0\.0\/0/).test(l)).length===1);ok(id+': tuje zunanje poti',!R.some(l=>/^O\*? ?E/.test(l)));ok(id+': poti O IA',R.some(l=>/^O IA/.test(l))===!tot)});
  if(out.tasks.some(t=>/^Pot do partnerja/.test(t.title))&&!L.some(x=>x[0]===J))ok(`stub#${sd} ${J}: pot partnerja kot O E2`,pot(J).some(l=>/^O E2/.test(l)));
  H.devs.forEach(d=>ok(`stub#${sd} ${d.dev}: sosed`,/FULL/.test(go(N,d.dev,'show ip ospf neighbor'))))}
W.SCENS.forEach(sc=>{for(let sd=1;sd<=SEMEN;sd++){if(!moj())continue;const{out,H,N}=scen(sc,sd),id=`scenarij ${sc.id}#${sd}`,X=STANJE[sc.id],Y=VSAJ[sc.id];ok(id+': ni pričakovanja v testu',X||Y||sc.id==='intervlan');
  if(X)H.devs.filter(d=>!X[2]||N.D[d.dev].L.some(e=>X[2].test(e.c))).forEach(d=>ok(`${id} ${d.dev}: ${X[0]} nima ${X[1]}`,X[1].test(go(N,d.dev,X[0]))));if(Y)ok(`${id}: ${Y[0]} nikjer nima ${Y[1]}`,H.devs.some(d=>Y[1].test(go(N,d.dev,Y[0]))));
  if(sc.id==='dhcp'){const L=Object.values(N.D).flatMap(d=>d.L).map(e=>e.c),n=a=>a.split('.').reduce((s,x)=>s*256+ +x,0),I=L.map(c=>/^ip dhcp excluded-address (\S+) (\S+)/.exec(c)).filter(Boolean).map(x=>[n(x[1]),n(x[2])]);
   // najem dobi vsak LAN, v katerem po izključitvi ostane prost naslov (pri /28 lahko izključitev zajame cel bazen)
   const P=L.map(c=>/^network (\S+) (255\S+)/.exec(c)).filter(Boolean).filter(x=>{const a=n(x[1]),k=2**32-n(x[2]);for(let i=a+1;i<a+k-1;i++)if(!I.some(([b,c])=>i>=b&&i<=c)&&!L.includes('default-router '+[24,16,8,0].map(q=>Math.floor(i/2**q)%256).join('.')))return true}).length;
   const A=H.devs.map(d=>(go(N,d.dev,'show ip dhcp binding').match(/Automatic/g)||[]).length).reduce((a,b)=>a+b,0);ok(`${id}: najemov ${A}, pričakovanih ${P}`,A===P)}
  if(sc.id==='etherchannel')H.devs.forEach(d=>{const g=new Set(N.D[d.dev].L.map(e=>(/^channel-group (\d+)/.exec(e.c)||[])[1]).filter(Boolean));ok(`${id} ${d.dev}: skupin ${g.size}`,(go(N,d.dev,'show etherchannel summary').match(/Po\d+\(SU\)/g)||[]).length===g.size)});
  if(/^(static|ospf|ospfarea|ospfstub|eigrp|redist|intervlan|hsrp|dhcp)$/.test(sc.id))Object.values(N.K).filter(k=>k.t==='pc'&&k.ip.length).forEach(k=>H.devs.filter(d=>d.t!=='sw').forEach(d=>ok(`${id}: ${d.dev} ne doseže ${k.id} ${k.ip[0][1]}`,/!!!!/.test(go(N,d.dev,'ping '+k.ip[0][1])))));
  // tuneli: iz vsakega LAN-a (izvor je LAN vmesnik) do računalnikov na vseh lokacijah
  if(/^(gre|ipsec)$/.test(sc.id)){const pc=Object.values(N.K).filter(k=>k.t==='pc'&&k.ip.length).map(k=>k.ip[0][1]),v32=x=>x.split('.').reduce((q,w)=>q*256+ +w,0);let n=0;
    H.devs.forEach(d=>N.D[d.dev].ifs.forEach(i=>{if(!i.ip||!/^Gig/.test(i.n))return;const vel=2**(32-i.l),isto=x=>Math.floor(v32(x)/vel)===Math.floor(v32(i.ip)/vel);if(!pc.some(isto))return;n+=pc.filter(isto).length;pc.filter(x=>!isto(x)).forEach(x=>ok(`${id}: ${d.dev} iz LAN ${i.ip} ne doseže ${x}`,/!!!!/.test(go(N,d.dev,`ping ${x} source ${i.n}`))))}));ok(`${id}: v LAN-ih ${n} od ${pc.length} računalnikov`,n===pc.length)}
  // vaja po korakih: show running-config pred nalogo ne vsebuje njenih ukazov, ostale naprave so nastavljene
  if(sd<3)out.tasks.forEach((t,j)=>{const L=out.tasks.map((x,i)=>({x,i})).filter(({x})=>x.dev===t.dev),M=examModel(L.flatMap(({x})=>x.steps)),gd=new Set();let o=0;L.forEach(({x,i})=>{if(i<j)x.steps.forEach((_,q)=>gd.add(o+q));o+=x.steps.length});
   const K=mrKd(sc,out),V=mrScenVaja(out,K,t.dev,M,it=>it.I.some(i=>gd.has(i))),E=new Set(V.D[t.dev].L.map(e=>lc(e.x.join('>')+'|'+e.c))),G=new Set(mrRazsiri(mrIzM(M,it=>it.I.some(i=>gd.has(i)))).map(e=>lc(e.x.join('>')+'|'+e.c))),z=mrRazsiri(mrIzM(M,it=>it.ctx!=='#'&&!it.path&&!it.I.some(i=>gd.has(i)))).map(e=>lc(e.x.join('>')+'|'+e.c)).filter(k=>E.has(k)&&!G.has(k)&&!/^\|interface (gig|fast|ten)[^.]*$/.test(k));ok(`${id} naloga ${j+1} (${t.dev}): show izda ${z.slice(0,2)}`,!z.length)})}});

// 4) kartice: naprava je že nastavljena, vendar brez tega, kar kartica zahteva; pri karticah »Napaka« se napaka vidi in po popravku izgine
W.CARDS.forEach(c=>{if(!moj())return;for(let s=0;s<6;s++){const r=seeded(s+1),d=c.gen({pick:a=>s?a[Math.floor(r()*a.length)]:a[0]}),M=stanjeModel(d.steps,d.dev,()=>'ios'),kljuc=e=>lc(e.x.join('>')+'|'+e.c);
  const B=new Set(mrKfg(mrOsnova(d.dev,M,d.pok)).map(kljuc)),z=mrKfg(mrRazsiri(mrIzM(M))).filter(e=>!e.p&&!e.o&&!/^(no |shutdown)/.test(e.c)).map(kljuc).filter(k=>B.has(k));ok(`kartica ${c.id}: show izda ${z.slice(0,2)}`,!z.length);if(s)continue;
  const kaz=(q,k)=>stanjeShow(q,d.dev,M,it=>it.K.some(i=>i<k),/SW-/.test(d.dev),{osnova:true,pok:d.pok});ok(`kartica ${c.id}: show run`,kaz('show run',99).k==='out'&&!SMETI.test(kaz('show run',99).t));
  // »Preveri«: vsaka kartica se konča s show, ki pokaže tisto, kar je bilo nastavljeno (izjeme: samo prikaz ali brez odprtega načina)
  {const z=d.steps.map(x=>[].concat(x[2])[0].replace(/^do /,'')).filter(x=>/^show /.test(x)).pop();ok(`kartica ${c.id}: manjka naloga Preveri (data-preveri.js)`,z);
   if(z){const P=kaz(z,99);ok(`kartica ${c.id}: ${z} nima izpisa`,P.k==='out');if(!/^(urgentuser|bfdshow|eigrppas|snoopshow|show)$/.test(c.id))ok(`kartica ${c.id}: ${z} ne pokaže spremembe`,kaz(z,0).t!==P.t)}}
  if(/^Napaka/.test(c.title)){const Q={napospf:'show ip ospf neighbor',napmtu:'show ip ospf neighbor',napbfd:'show bfd neighbors',napnat1:'show interfaces trunk',naptrunk:'show interfaces trunk',naperr:'show interfaces status',naphsrp:'show standby brief',napacl:'show ip access-lists',naptun:'show interfaces tunnel 1',napbgp:'show ip bgp summary',nappot:'show ip route static',nappat:'show ip nat translations',napeigrp:'show ip protocols',napssh:'show ip ssh'}[c.id];
   ok(`kartica ${c.id}: v testu manjka ukaz show`,Q);if(Q)ok(`kartica ${c.id}: ${Q} pred popravkom in po njem je enak`,kaz(Q,0).t!==kaz(Q,99).t)}}});

// 5) »Najdi napako«: tudi sestavljeni izpisi pokažejo napako (vsaj eden od pripravljenih ukazov se razlikuje od zdrave naprave)
W.SHOW.napake.forEach(x=>{if(!moj()||!x.mut.length||x.id==='dhcp-prehod')return;const A=mr27(x.dev,mrMut(x.dev,x.mut)),B=mr27(x.dev,mrMut(x.dev,[]));ok(`najdi napako ${x.id}: napake v izpisih ni`,Object.keys(x.o).some(q=>go(A,x.dev,q)!==go(B,x.dev,q)))});

// 6) napake pri vnosu, filtri in sporočila naprave
if(moj()){const N=mr27('',[]),r=(c)=>mrUkaz(N,'DSW-01',c,{});ok('neznan show',r('show blabla').k==='bad');ok('nedokončan show',r('show ip').k==='bad');ok('vmesnika ni',r('show interfaces g9/0/9').k==='bad');ok('| include',/^ *ip ospf 1 area 0/m.test(r('show run | include ospf').t));ok('| section',/^router ospf 1/.test(r('show run | section router ospf').t));
 ok('sporočilo RSA',/\[OK\]/.test(mrOdziv('crypto key gen rsa mod 2048','R1')));{const V=x=>{const q=simNova('r');['conf t',...x].forEach(y=>simVnos(q,y));return mrOmrezje({naprave:[{id:'R1',t:'r',L:mrKfg(q.log)}],povezave:[],konci:[]})},P=['crypto ikev2 proposal P','encryption aes-cbc-256','integrity sha256','group 14'],s=(x,c)=>mrUkaz(V(x),'R1',c,{}).t||'';
  ok('IKEv2 pove, kaj mora imeti politika',/IKEv2 policy MUST/.test(mrOdziv('crypto ikev2 policy POL','R1'))&&/IKEv2 proposal MUST/.test(mrOdziv('crypto ikev2 prop P','R1'))&&/IKEv2 profile MUST/.test(mrOdziv('crypto ikev2 profile F','R1')));
  ok('politika brez predloga je nepopolna',/POL +\(Incomplete\)/.test(s([...P,'crypto ikev2 policy POL'],'show crypto ikev2 policy')));ok('politika s predlogom je popolna',!/Incomplete/.test(s([...P,'crypto ikev2 policy POL','proposal P'],'show crypto ikev2 policy')));
  ok('predlog AES-GCM brez prf je nepopoln',/G +\(Incomplete\)/.test(s(['crypto ikev2 proposal G','encryption aes-gcm-256','group 21'],'show crypto ikev2 proposal')));ok('AES-GCM s prf je popoln',!/Incomplete/.test(s(['crypto ikev2 proposal G','encryption aes-gcm-256','prf sha512','group 21'],'show crypto ikev2 proposal')))}
 ok('sporočilo wr',/\[OK\]/.test(mrOdziv('wr','R1')));ok('brez sporočila',mrOdziv('hostname R1','R1')==='');
 // sosedstvo brez »router ospf«: IOS proces ustvari sam ob »ip ospf 10 area 0« na vmesniku
 {const d=(id,ip)=>{const s=simNova('r');['conf t','int g0/0','ip addr '+ip+' 255.255.255.252','no shut','ip ospf 10 area 0'].forEach(x=>simVnos(s,x));return s.log},P=['R1','R2'],X=mrOmrezje({naprave:P.map((id,i)=>({id,t:'r',L:mrKfg(d(id,'10.0.0.'+(i+1)))})),povezave:[['R1','GigabitEthernet0/0','R2','GigabitEthernet0/0']],konci:[],bgp:{}});ok('OSPF brez router ospf',/FULL/.test(go(X,'R1','show ip ospf neighbor')))}
 const s=simNova('r');['conf t','int g0/0','do ping 1.1.1.1'].forEach(x=>simVnos(s,x));ok('ping v simulatorju je izpis',s.log.length===1&&simVnos(s,'ping 1.1.1.1').k==='show')}

// 5) pasti: najem samo, kadar ima prehod posrednika in naslov, strežnik pa pot nazaj; usmerjan EtherChannel (RU) in ping; Loopback s celo masko; NAT na podvmesnikih
if(DEL===0){const vid={};for(let sd=1;sd<=60&&Object.keys(vid).length<5;sd++)for(const id of ['dhcp','nat','etherchannel','ospf']){const p=W.SCEN_P(seeded(sd),sd%2===0);p.t27=false;p.dod={samo:[id==='ospf'?'ospflo':'brez']};const out=W.SCEN_GEN(W.SCEN_MIX([id]),p),J=JSON.stringify(out),K=mrKd({id},out),vrsta=id==='dhcp'?/"t":"l3"/.test(J)?'svi':/podvmesnika\)/.test(J)?'sub':'':id==='nat'?/podvmesnika\)/.test(J)?'nat':'':id==='etherchannel'?/usmerjan"/.test(J)?'ec':'':/Loopback10/.test(J)?'lo':'';if(!vrsta||vid[vrsta])continue;vid[vrsta]=1;
  const N=f=>mrScen(out,d=>(K[d]||[]).filter(e=>!f||!f(e,d)),d=>K[d]),A=out.topo.nodes[0].id,naj=f=>(mrUkaz(N(f),A,'show ip dhcp binding',{}).t.match(/Automatic/g)||[]).length,ime=`past ${vrsta}#${sd}`;
  if(id==='dhcp'){ok(ime+': najema '+naj(),naj()===2);ok(ime+': brez posrednika',!naj(e=>/helper/.test(e.c)));ok(ime+': brez poti nazaj',!naj(e=>/^ip route/.test(e.c)));ok(ime+': brez naslova prehoda',naj((e,d)=>d!==A&&/^ip address/.test(e.c)&&/vlan|\.\d+$/i.test(e.x[0]||''))<2)}
  if(id==='nat')ok(ime,/8\.8\.8\.8/.test(mrUkaz(N(),out.tasks[0].dev,'show ip nat translations',{}).t)&&!/8\.8\.8\.8/.test(mrUkaz(N(e=>/^ip nat inside$/.test(e.c)),out.tasks[0].dev,'show ip nat translations',{}).t));
  if(id==='etherchannel'){const n=N(),B=out.topo.tab[1].rows[0][1].split('/')[0];ok(ime+': povzetek',/\(RU\)/.test(mrUkaz(n,A,'show etherchannel summary',{}).t));ok(ime+': ping',/!!!!/.test(mrUkaz(n,A,'ping '+B,{}).t))}
  if(id==='ospf'){const d=out.tasks.find(t=>/Loopback10/.test(t.title)).dev,o=out.topo.nodes.filter(n=>n.t==='r'&&n.id!==d)[0].id,lo=out.topo.tab.find(t=>t.dev===d).rows.find(r=>r[0]==='Lo10')[1].replace(/\d+\/24/,''),v=f=>mrUkaz(N(f),o,'show ip route ospf',{}).t.split('\n').filter(l=>l.includes(lo)).join();ok(ime+': '+v(),v().includes(lo+'0/24')&&v(e=>/point-to-point/.test(e.c)&&/loopback10/i.test(e.x[0]||'')).includes(lo+'1/32'))}}
 ok('vse pasti v scenarijih: '+Object.keys(vid),Object.keys(vid).length===5)}
console.log(`mreža ${DEL+1}/${DELOV}: ${checks} preverjanj`);
if(moj())W.TRACKS.filter(t=>t.mode==='ios').forEach(t=>t.labs.forEach(l=>ok(`vaja ${l.id}: brez naloge Preveri`,l.steps.some(x=>/^(do )?show /.test([].concat(x[2])[0]))&&l.steps.every(x=>x[1]))));
if(fails.length){console.log(fails.slice(0,60).join('\n'));console.log(`✗ ${fails.length} napak`);process.exit(1)}console.log('✓ izpisi show v redu');
