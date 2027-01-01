// Testi spletov tem (data-mix.js): več izbranih tem scenarija v eni topologiji.
// Vsi pari, naključne trojke in večji izbori, celotno področje routing / switching in vse teme hkrati.
// Zagon: node test/splet.test.js [del/delov], npr. 0/4 – deli so neodvisni in lahko tečejo hkrati. Brez argumenta teče vse.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,compile,evaluate,prostModel,prostVnos,prostPred,prostPot,explain,options,optTok,aliasOf,tokIos,routerHint,cmdCat,cmdKey,examModel,examInput,simNova,simVnos,simOceni,mrScen,mrScenVaja,mrKd,mrIzM,mrRazsiri,mrUkaz};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,compile,evaluate,prostModel,prostVnos,prostPred,prostPot,explain,options,optTok,aliasOf,tokIos,routerHint,cmdCat,cmdKey,examModel,examInput,simNova,simVnos,simOceni,mrScen,mrScenVaja,mrKd,mrIzM,mrRazsiri,mrUkaz}=ctx.API;
const [DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),fails=[];let checks=0;
const ok=(n,a)=>{checks++;if(!a&&fails.length<400)fails.push(n)},a0=s=>[].concat(s[2])[0].trim(),lc=t=>t.toLowerCase();
// ista preverjanja skupin in blokov kot pri posameznih scenarijih
const T0=read('test/odgovori.test.js'),gi=T0.indexOf('function groupCheck('),ci=T0.indexOf('function covers('),covers=new Function('aliasOf',T0.slice(ci,T0.indexOf('\nlet steps=0',ci))+';return covers')(aliasOf),groupCheck=new Function('prostModel','prostVnos','prostPred','prostPot','seeded','fails0','let checks0=0;'+T0.slice(gi,T0.indexOf('\n// 6) prosti',gi))+';return groupCheck')(prostModel,prostVnos,prostPred,prostPot,seeded,fails);

const S=W.SCENS.map(s=>s.id),L=[];S.forEach((a,i)=>S.slice(i+1).forEach(b=>L.push([a,b])));
const r=seeded(2027);r();for(let k=0;k<70;k++){const n=k<45?3:4+Math.floor(r()*9),I=S.slice();while(I.length>n)I.splice(Math.floor(r()*I.length),1);L.push(I)}
W.SCEN_PODR.forEach(p=>L.push(p[3]));L.push(S);
// isto na topologiji SloSkills 2027 (data-2027.js): vsaka tema z 12 semeni, vsi pari in izbori zgoraj
L.push(...L.map(I=>Object.assign(I.slice(),{t27:1})));S.forEach(a=>{for(let i=0;i<12;i++)L.push(Object.assign([a],{t27:1}))});

// izbor tem: ena tema ostane navaden scenarij, vrstni red izbire ne vpliva, neznan id ne obstaja
if(DEL===0){ok('ena tema ni navaden scenarij',W.SCEN_MIX(['gre'])===W.SCENS.find(s=>s.id==='gre'));ok('id spleta',W.SCEN_MIX(['gre','bgp']).id==='bgp+gre'&&W.SCEN_ID('gre+bgp').name==='BGP + GRE');ok('neznan id',!W.SCEN_ID('gre+xyz')&&!W.SCEN_ID(''));S.forEach(id=>ok('ime teme '+id,W.SCEN_IME[id]))}

// pričakovano stanje v rešitvi: [ukaz, izpis] na vsaj eni napravi
const Q={vrf:['show vrf',/^ +(GOSTI|KAMERE|PARTNER) /m],dmvpn:['show dmvpn',/^ +1 \S+ +\S+ +UP /m],qos:['show policy-map interface',/Service-policy/],zbf:['show zone security',/GigabitEthernet|Tunnel/],sla:['show track',/Reachability is Up/],mcast:['show ip pim neighbor',/v2/],utrd:['show ip ssh',/version 2/],nadzor:['show snmp user',/zabbix/],nac:['show authentication sessions',/ Auth /],ftp:['show running-config | include ip ftp',/ip ftp username kopije/],static:['show running-config | include ip route',/^ip route/m],ospf:['show ip ospf neighbor',/FULL/],ospfarea:['show ip ospf neighbor',/FULL/],ospfstub:['show ip ospf',/It is a stub area/],eigrp:['show ip eigrp neighbors',/\d+:\d+:\d+/],redist:['show ip route',/O E2|D EX/],bgp:['show ip bgp summary',/\d+:\d+:\d+ +\d+$/m],gre:['show interfaces description',/Tu\d+ +up +up/],ipsec:['show crypto ikev2 sa',/READY/],
  vlan:['show interfaces trunk',/trunking/],intervlan:['show ip route',/^C .*Vlan/m],etherchannel:['show etherchannel summary',/Po\d+\(SU\)/],stp:['show spanning-tree',/Root ID/],hsrp:['show standby brief',/Active +local/],nat:['show ip nat translations',/\d+\.\d+\.\d+\.\d+/],dhcp:['show ip dhcp binding',/Automatic/],mgmt:['show ntp status',/synchronized, stratum/],
  vtpmst:['show vtp status',/Primary Server/],l2sec:['show ip dhcp snooping',/enabled/],ipv6:['show ipv6 route',/^(O|S) /m],acl:['show ip access-lists',/deny tcp/],tftp:['show running-config | section archive',/path tftp:/]};
const CAT=new Set(cmdCat().map(x=>x.key)),C1=new Map(),comp=st=>{const k=JSON.stringify(st);if(!C1.has(k))C1.set(k,compile(st,'ios',st[0]));return C1.get(k)},vid=new Set();
// ukaz: sprejet, med tipkanjem ni rdeč, ima razlago, je v zbirki, »?« na vsaki besedi ponudi nadaljevanje
function ukaz(id,SS,i){const st=SS[i],h=routerHint(SS,i),k=cmdKey(SS,i,'ios'),kl=(h||'')+'|'+st[0].replace(/^[^(#]*/,'')+'|'+k+'|'+[].concat(st[2]).length;if(vid.has(kl))return;vid.add(kl);ok(`${id}: ni v zbirki ukazov: ${a0(st)}`,CAT.has(k));
  for(const a of [].concat(st[2])){const C=comp(st);ok(`${id}: ni sprejet »${a}«`,evaluate(a,C,true).state==='done');for(let n=1;n<=a.length;n++)if(evaluate(a.slice(0,n),C,false).state==='bad'){ok(`${id}: rdeče med tipkanjem »${a.slice(0,n)}«`,false);break}
    ok(`${id}: ni razlage: ${a}`,explain(a,'ios'));
    const T=tokIos(a),O=optTok(a,'ios');for(let q=0;q<=T.length;q++){const o=options(q<T.length?a.slice(0,T[q].a):a+' ',st[0],'ios',h);if(q===T.length){ok(`${id}: ? ne ponudi <cr> za »${a}«`,o.cr);break}const Z=[...o.list,...(o.more||[])];if(o.cr&&!Z.length&&q)break;ok(`${id}: ? pri »${a.slice(0,T[q].a)}« nima seznama`,!o.leaf&&Z.length);
      ok(`${id}: ? pri »${a.slice(0,T[q].a)}« ne ponudi »${O[q].s}«`,Z.some(y=>covers(y.w,O[q].s,O[q].kw)||/^(WORD|LINE|DAY|MONTH)$/.test(y.w)||O[q].kw&&y.w.startsWith(O[q].s)))}}}

// odpiralec načina, nato vsi ukazi v njem (naloge lahko isti način odprejo večkrat)
const drevo=L=>{const O=[],d=it=>{if(O.includes(it))return;O.push(it);if(it.path)L.filter(x=>x.ctx===it.path).forEach(d)};L.filter(x=>!L.some(y=>y!==x&&y.path&&y.path===x.ctx)).forEach(d);return O};
// naslov naprave ali omrežja s slike; skupine multicast (224–239) so parameter naloge
const NASLOV=/(?<![\d.])(?!2(2[4-9]|3\d)\.)\d+\.\d+\.\d+\.\d+/;
// BGP teče samo med robnim usmerjevalnikom in ponudnikom: sosed je naslov ponudnika, oglaša se samo javni blok
const zas=a=>/^(10|127)\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(a);
function bgpRob(id,out){const isp=new Set();W.TOPO_TAB(out.topo).tab.filter(d=>/^(RTR-)?ISP/.test(d.dev)).forEach(d=>d.rows.forEach(r=>isp.add(r[1].split('/')[0])));
  [...new Set(out.tasks.map(t=>t.dev))].map(dev=>({dev,steps:out.tasks.filter(t=>t.dev===dev).flatMap(t=>t.steps)})).forEach(t=>{const A=t.steps.map(a0);if(!A.some(c=>/^router bgp/.test(c)))return;const N=A.map(c=>/^neighbor (\S+) remote-as/.exec(c)).filter(Boolean),O=A.map(c=>/^network (\S+) mask/.exec(c)).filter(Boolean);
    ok(`${id}: ${t.dev} nima seje s ponudnikom`,N.length);N.forEach(m=>ok(`${id}: ${t.dev} ima sejo BGP z ${m[1]}, ki ni ponudnik`,isp.has(m[1])));ok(`${id}: ${t.dev} ne oglašuje bloka`,O.length);O.forEach(m=>ok(`${id}: ${t.dev} v BGP oglašuje zasebno omrežje ${m[1]}`,!zas(m[1])))})}
if(DEL===0)for(let sd=1;sd<=40;sd++){const sc=W.SCEN_ID('bgp');bgpRob('bgp#'+sd,W.SCEN_GEN(sc,W.SCEN_P(seeded(sd),true)))}

L.forEach((ids,k)=>{if(k%DELOV!==DEL)return;const sc=W.SCEN_MIX(ids),sd=k*7+3,id=`splet ${sc.id}${ids.t27?'@2027#'+sd:''}`,mk=addr=>{const p=W.SCEN_P(seeded(sd),addr);p.t27=ids.t27;return p};
  for(const addr of [true,false]){const o=W.SCEN_GEN(sc,mk(addr)),N=new Set(o.topo.nodes.map(n=>n.id));ok(id+': podvojeno ime naprave',N.size===o.topo.nodes.length);ok(id+': neznana naprava v povezavi',o.topo.links.every(l=>N.has(l.a)&&N.has(l.b)));ok(id+': undefined',!/undefined|NaN|null/.test(JSON.stringify(o)));
    const vm=o.topo.links.filter(l=>!/DMVPN/.test(l.mid||'')).flatMap(l=>[[l.a,l.la],[l.b,l.lb]]).filter(x=>x[1]&&!/^\./.test(x[1])).map(x=>x[0]+' '+x[1].replace(/ .*/,''));ok(`${id}: vmesnik dvakrat na sliki`,new Set(vm).size===vm.length);
    o.tasks.forEach(t=>{ok(`${id}: naloga ${t.title}`,N.has(t.dev)&&!/ISP$/.test(t.dev)&&t.req&&t.title&&t.steps.length);ok(`${id}: navodilo izda naslov: ${t.req}`,!NASLOV.test(t.req));ok(`${id}: navodilo »${t.req}«`,!/  |\.\.|,\.| ,/.test(t.req));
      t.steps.forEach((st,i)=>{ok(`${id}: poziv ${st[0]} ni od ${t.dev}`,st[0].startsWith(t.dev+'(')||st[0]===t.dev+'#');ukaz(id,t.steps,i)});groupCheck(`${id} »${t.title}«`,t.steps)})}
  const out=W.SCEN_GEN(sc,mk(true)),H=W.SCEN_HARD(sc,out),K=mrKd(sc,out),G=mrScen(out,d=>K[d],d=>K[d]),go=(d,c)=>{const y=mrUkaz(G,d,c,{});return y&&y.k==='out'?y.t:'!!'+(y&&y.t)};
  // ena sama tema v osnovi (npr. samo HSRP ali samo BGP) nima povezave med lokacijama ali interneta, prehodi so lahko v legendi VLAN-ov; pri njej se preverijo samo nove naloge (dop)
  const cela=!!ids.t27||out.baza.length>1;
  // tabela naslovov: na sliki ne ostane noben naslov, vsi naslovi iz rešitve so v tabeli
  const x=W.TOPO_TAB(out.topo),oz=[...x.topo.nodes.flatMap(n=>n.sub||[]),...x.topo.links.flatMap(l=>[l.la,l.lb,l.mid].filter(Boolean))].filter(t=>/\d+\.\d+\.\d+\.\d+|(^| )\.\d+$|::/.test(t));ok(`${id}: na sliki je ostalo ${oz}`,!oz.length);
  const R=x.tab.flatMap(d=>d.rows.map(y=>[d.dev,...y])),V=new Set(R.map(y=>y[0]+' '+y[2].split('/')[0]));R.forEach(y=>ok(`${id}: vrstica ${y.join(' | ')}`,/^((\d+\.){3}\d+(\/\d+)?|[0-9a-f:]+\/\d+)$/.test(y[2])));const dv=R.map(y=>y.slice(0,3).join(' '));ok(`${id}: vrstica tabele dvakrat: ${dv.find((y,i)=>dv.indexOf(y)!==i)}`,new Set(dv).size===dv.length);
  out.tasks.forEach(t=>t.steps.forEach(st=>{const m=/^ip(?:v6)? address (\S+)/.exec(a0(st));if(m&&(cela||t.dop)&&/\(config-(sub)?if\)/.test(st[0]))ok(`${id}: naslov ${t.dev} ${m[1]} ni v tabeli`,V.has(t.dev+' '+m[1].split('/')[0]))}));
  [H.goal,out.note,...out.tasks.map(t=>t.req)].forEach(t=>{const y=W.TAB_TXT(t);ok(`${id}: »${y}« kaže na sliko`,!/naslov[^.;:]{0,60} s slike|omrežja s slike|router-id s slike/.test(y)||/območj/.test(y.split('s slike')[0].slice(-30)))});ok(`${id}: cilj »${H.goal}«`,H.goal&&!/undefined|NaN/.test(H.goal)&&(!cela||!NASLOV.test(H.goal)));
  // izpit v dveh vrstnih redih blokov, ekstremno 100 % brez odvečnih
  for(const d of H.devs){const M=examModel(d.steps),B=[];d.steps.forEach((_,i)=>ukaz(id,d.steps,i));M.items.forEach(it=>{const top=it.ctx?it.ctx.split('>')[0]:it.path?it.path.split('>')[0]:null,b=top&&B.find(y=>y.top===top);if(b)b.L.push(it);else B.push({top,L:[it]})});
    for(const red of [B,[...B].reverse()]){const st={lvl:'exec',path:'',done:new Set()},v=t=>{const y=examInput(M,st,t);ok(`${id} izpit ${d.dev}: »${t}« zavrnjen (${st.path})`,y.k!=='bad')};v('configure terminal');for(const b of red)for(const it of drevo(b.L)){if(it.ctx==='#'){if(st.lvl==='config')v('end')}else if(st.lvl==='exec')v('configure terminal');v(a0(it.s))}ok(`${id} izpit ${d.dev}: ${st.done.size} / ${M.items.length}`,st.done.size===M.items.length)}
    const s=simNova(d.t);simVnos(s,'conf t');d.steps.forEach(st=>{const a=a0(st);if(/^(end$|show |ping )/.test(a))return;if(!/\(/.test(st[0])){simVnos(s,'end');simVnos(s,a);simVnos(s,'conf t')}else simVnos(s,a)});const y=simOceni(M,s.log);ok(`${id} ekstrem ${d.dev}: ${y.ok}/${y.n} ${y.rows.filter(z=>!z.ok).map(z=>a0(z.it.s)).slice(0,3)}`,y.ok===y.n);ok(`${id} ekstrem ${d.dev}: odveč ${y.extra.map(z=>z.e.c).slice(0,3)}`,!y.extra.length)}
  bgpRob(id,out);
  // omrežje deluje: stanje vseh izbranih tem, vsak računalnik ima naslov in je dosegljiv iz omrežij uporabnikov, rob doseže internet
  ids.concat(ids.includes('redist')?['ospf','eigrp']:[]).filter(t=>cela||W.NOVE[t]).forEach(t=>ok(`${id}: ${Q[t][0]} nikjer nima ${Q[t][1]}`,[...new Set([...H.devs.map(d=>d.dev),...(out.pre||[]).map(y=>y.dev)])].some(d=>Q[t][1].test(go(d,Q[t][0])))));
  const PC=Object.values(G.K).filter(y=>/pc|srv/.test(y.t)),l3=H.devs.filter(d=>d.t!=='sw'),izvor=d=>{const i=[...G.D[d].ifs.values()].find(i=>i.lin&&i.ip&&PC.some(y=>G.seg(d,i).some(z=>z.k===y)));return i?' source '+i.ip:''};
  if(cela&&l3.length&&x.tab.length)PC.forEach(y=>{const n=G.najem().find(z=>z.k.id===y.id),ip=y.ip.length?y.ip[0][1]:n&&n.ip;ok(`${id}: ${y.id} nima naslova`,ip);if(ip)l3.forEach(d=>ok(`${id}: ${d.dev} ne doseže ${y.id}`,/!!!!/.test(go(d.dev,'ping '+ip+izvor(d.dev)))))});
  if(cela)out.topo.links.filter(l=>/ISP$/.test(l.b)).forEach(l=>ok(`${id}: ${l.a} nima interneta`,/!!!!/.test(go(l.a,'ping 8.8.8.8'))));
  // vaja: show pred nalogo ne izda njenih ukazov
  const PR=new Set((out.pre||[]).flatMap(t=>mrRazsiri(mrIzM(examModel(t.steps))).map(e=>t.dev+lc(e.x.join('>')+'|'+e.c)))); // blok, ki ga je že nastavljen del omrežja odprl
  if(k%3===0)out.tasks.forEach((t,j)=>{const Z=out.tasks.map((y,i)=>({x:y,i})).filter(({x})=>x.dev===t.dev),M=examModel(Z.flatMap(({x})=>x.steps)),gd=new Set();let o=0;Z.forEach(({x,i})=>{if(i<j)x.steps.forEach((_,q)=>gd.add(o+q));o+=x.steps.length});const kl=e=>lc(e.x.join('>')+'|'+e.c),im=it=>it.I.some(i=>gd.has(i)),
    E=new Set(mrScenVaja(out,K,t.dev,M,im).D[t.dev].L.map(kl)),I=new Set(mrRazsiri(mrIzM(M,im)).map(kl)),z=mrRazsiri(mrIzM(M,it=>it.ctx!=='#'&&!it.path&&!im(it))).map(kl).filter(y=>E.has(y)&&!I.has(y)&&!PR.has(t.dev+y)&&!/^\|interface (gig|fast|ten)[^.]*$/.test(y));ok(`${id} naloga ${j+1} (${t.dev}): show izda ${z.slice(0,2)}`,!z.length)});
});
console.log(`spleti tem ${DEL+1}/${DELOV}: ${checks} preverjanj`);
if(fails.length){const G={};fails.forEach(f=>{const k=f.replace(/splet \S+/,'').replace(/[\d.]+/g,'#').slice(0,60);(G[k]=G[k]||[]).push(f)});console.log(Object.values(G).slice(0,25).map(g=>`${g.length}× ${g[0]}`).join('\n'));console.log(`✗ ${fails.length} napak`);process.exit(1)}console.log('✓ spleti tem v redu');
