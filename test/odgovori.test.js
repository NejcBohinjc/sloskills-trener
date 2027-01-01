// Testi brez knjižnic: node test/odgovori.test.js
// Za vsak korak vsake vaje preveri, da:
//  1) je vsak podan odgovor sprejet kot pravilen (state 'done' ob Enter),
//  2) noben začetek pravilnega odgovora med tipkanjem ni obarvan rdeče (state != 'bad').
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
// neobvezni del »i/n«: najdaljši zanki se razdelita med n neodvisnih delov, ostala preverjanja so v prvem (test/vse.js jih požene hkrati)
const [DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),PRVI=DEL===0;
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');

// podatki vaj (nastavijo window.TRACKS)
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-topo.js','data-razlage.js','data-prip.js','data-anim.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});

// iz app.js vzamemo samo logiko ujemanja (brez DOM-a) in vaje naslovov
const app=read('app.js');
new Function(app); // cel app.js se mora razčleniti (npr. podvojena deklaracija)
const cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
const logic=cut('/* ---------- normalizacija Cisco','/* ---------- trener');
const addr=cut('const ADDR=','\nfunction icon(');
const dev=cut('const DEV=','\nconst LINKS=');
vm.runInContext(logic+'\n'+addr+'\n'+dev+'\n'+read('mreza.js')+'\nthis.API={kanKey,tabZakaj,ciljUkaz,danPlus,danRaz,dnevDan,dnevMerge,dnevTema,dnevNiz,dnevVsota,dnevObseg,dnevKorak,casIme,simNova,simVnos,simOceni,simOstane,mrShr,simPoziv,simClani,mrScen,mr27,mrIzM,mrKd,mrMut,mrOsnova,mrScenVaja,mrUkaz,mrKfg,mrRazsiri,mrOdziv,mrVpisi,mrIzpis,stanjeModel,stanjeShow,moci,znanje,znOsnova,pozDnevi,PODR,markedSek,nalIme,nalUkazi,tockaNal,tockeOzn,sekcije,cmdKey,showRun,showPipe,showExec,namigMesto,nalogaDev,nalogaNeed,nalogaDevs,needSteps,routerHint,cmdCat,exWords,kratList,TOPICS,examModel,examInput,classify,mergeData,compile,evaluate,prostModel,prostVnos,prostPred,prostPot,explain,explainTyped,tabComplete,options,optTok,tokIos,tokQ,aliasOf,ph,seeded,SCEN_SEEDS,ADDR,DEV,ptHosts};',ctx,{filename:'app.js (izsek)'});
const {kanKey,tabZakaj,ciljUkaz,danPlus,danRaz,dnevDan,dnevMerge,dnevTema,dnevNiz,dnevVsota,dnevObseg,dnevKorak,casIme,simNova,simVnos,simOceni,simOstane,mrShr,simPoziv,simClani,mrScen,mr27,mrIzM,mrKd,mrMut,mrOsnova,mrScenVaja,mrUkaz,mrKfg,mrRazsiri,mrOdziv,mrVpisi,mrIzpis,stanjeModel,stanjeShow,moci,znanje,znOsnova,pozDnevi,PODR,markedSek,nalIme,nalUkazi,tockaNal,tockeOzn,sekcije,cmdKey,showRun,showPipe,showExec,namigMesto,nalogaDev,nalogaNeed,nalogaDevs,needSteps,routerHint,cmdCat,exWords,kratList,TOPICS,examModel,examInput,classify,mergeData,compile,evaluate,prostModel,prostVnos,prostPred,prostPot,explain,explainTyped,tabComplete,options,optTok,tokIos,tokQ,aliasOf,ph,seeded,SCEN_SEEDS,ADDR,DEV,ptHosts}=ctx.API;

const labs=[];
ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>labs.push({l,mode:l.mode||t.mode})));
labs.push({l:ADDR,mode:ADDR.mode});

// prosti način (kartice, naloge scenarijev): ukaze naloge mora biti mogoče vpisati v poljubnem vrstnem redu, vsakega v svojem načinu
const fails0=[];let checks0=0;
function groupCheck(name,steps){
  const P=prostModel(steps),n=P.items.length,A=it=>[].concat(it.s[2])[0].trim(),md=p=>{const m=p.match(/\(([^)]+)\)#\s*$/);return m?m[1]:'exec'},bad=t=>fails0.push(`${name}: ${t}`);
  // vsak ukaz je v načinu, v katerem je tudi v rešitvi (sicer model ne pozna ukaza, ki ta način odpre)
  P.items.forEach(it=>{if(it.ctx==='#')return;const m=md(it.s[0]),z=it.ctx?md(P.child[it.ctx]||''):P.baza?md(P.baza):'config';
    if(m!==z&&!it.path&&it.ctx)bad(`»${A(it)}« je v načinu ${m}, model ga ima pod »${it.ctx}«`);
    if(!it.ctx&&m!=='config'&&m!==z&&!/^(interface|router|vlan|line|ip|ipv6|crypto|class-map|policy-map|spanning-tree|aaa|username|route-map|ntp|logging|snmp-server|track|key chain|access-list|no ip|monitor|radius|template|control-plane|event manager|object-group|parser view|parameter-map|vrf definition|flow|zone|zone-pair|time-range|lldp|errdisable|service|banner|enable) ?/i.test(A(it)))bad(`»${A(it)}« (${m}) nima načina`)});
  // po vrsti, obratno in dvakrat naključno; zaprt način se odpre znova, kot na napravi
  for(let v=0;v<4;v++){const rnd=seeded(v*31+n),N={lvl:P.lvl,path:''},D=new Set(),ima=it=>D.has(it);let x=0;
    while(D.size<n&&x++<=n){const L=P.items.filter(it=>!D.has(it)&&!prostPred(P,it,ima)&&!(!P.red&&/^write( memory)?$/.test(A(it))&&P.items.some(y=>y.ctx!=='#'&&y.s.k===it.s.k&&!D.has(y)))&&(!it.ctx||it.ctx==='#'||it.ctx.split('>').every((_,k,S)=>{const o=P.items.find(y=>y.path===S.slice(0,k+1).join('>'));return!o||D.has(o)})));
      if(!L.length){bad('ni več ukaza, ki bi ga lahko vpisal');break}
      const it=v===0?L[0]:v===1?L[L.length-1]:L[Math.floor(rnd()*L.length)];
      for(const o of prostPot(P,N,it)){const q=prostVnos(P,N,o.c,ima);if(!/^(nav|again)$/.test(q.k)){bad(`»${o.c}« ne odpre načina (${q.k})`);break}}
      if(/^zone security /.test(A(it)))while(N.path)prostVnos(P,N,'exit',ima); // v načinu vmesnika bi IOS »zone« razumel kot zone-member
      const q=prostVnos(P,N,A(it),ima);checks0++;if(q.k!=='ok'||q.it!==it){bad(`»${A(it)}« ni sprejet v vrstnem redu ${v}: ${q.k}${q.it?' '+A(q.it):''}`);break}D.add(it)}}
}
// 6) prosti način: primer uporabnika (BGP pred potjo v Null0), zaprt način, vrstni red ACL, shutdown
{const t=(name,got,exp)=>{checks0++;if(JSON.stringify(got)!==JSON.stringify(exp))fails0.push(`${name}: dobil ${JSON.stringify(got)}, pričakoval ${JSON.stringify(exp)}`)};
 const igraj=(st,L)=>{const P=prostModel(st),N={lvl:P.lvl,path:''},D=new Set(),K=L.map(c=>{const q=prostVnos(P,N,c,it=>D.has(it));if(q.k==='ok')D.add(q.it);return q.k+(q.why?' '+q.why:'')});return[K,D.size,P.items.length]};
 const C='R1(config)#',B='R1(config-router)#',I='R1(config-if)#',bgp=[[C,'','ip route 198.51.100.0 255.255.255.248 Null0'],[C,'','router bgp 65001'],[B,'','bgp router-id 10.255.0.12'],[B,'','neighbor 203.0.113.5 remote-as 64496'],[B,'','network 198.51.100.0 mask 255.255.255.248'],[B,'','end'],['R1#','','show ip bgp summary']];
 t('BGP pred Null0',igraj(bgp,['router bgp 65001','network 198.51.100.0 mask 255.255.255.248','neighbor 203.0.113.5 remote-as 64496','ip route 198.51.100.0 255.255.255.248 Null0','bgp router-id 10.255.0.12','router bgp 65001','bgp router-id 10.255.0.12','do sh ip bgp summary']),[['ok','ok','ok','ok','bad ctx','again','ok','ok'],6,6]);
 t('exit, end in conf t',igraj(bgp,['router bgp 65001','exit','end','ip route 198.51.100.0 255.255.255.248 Null0','conf t','ip route 198.51.100.0 255.255.255.248 Null0']),[['ok','nav','nav','bad exec','nav','ok'],2,6]);
 t('dva vmesnika',igraj([[C,'','interface GigabitEthernet0/0'],[I,'','ip address 10.0.0.1 255.255.255.0'],[I,'','interface GigabitEthernet0/1'],[I,'','ip address 10.0.1.1 255.255.255.0']],['int g0/1','ip address 10.0.0.1 255.255.255.0','int g0/0','no shut','ip address 10.0.0.1 255.255.255.0','int g0/1','ip address 10.0.1.1 255.255.255.0']),[['ok','bad ctx','ok','neutral','ok','again','ok'],4,4]);
 const E='R1(config-ext-nacl)#';t('ACL po vrsti',igraj([[C,'','ip access-list extended A'],[E,'','deny ip any host 10.0.0.1'],[E,'','permit ip any any']],['ip access-list extended A','permit ip any any','deny ip any host 10.0.0.1','permit ip any any']),[['ok','red','ok','ok'],3,3]);
 t('no shutdown za shutdown',igraj([[C,'','interface GigabitEthernet0/0'],[I,'','shutdown'],[I,'','channel-group 1 mode active'],[I,'','no shutdown']],['int g0/0','no shutdown','channel-group 1 mode active','shutdown','no shutdown']),[['ok','red','ok','ok','ok'],4,4]);
}
// kartice igre: vsak generator poženemo z več semeni, da pokrijemo naključne različice
const rng=seeded;
for(const c of ctx.window.CARDS){
  const seen=new Map();
  for(let s=1;s<=60;s++){const r=rng(s);const out=c.gen({pick:a=>a[Math.floor(r()*a.length)]});
    if(!out.dev||!out.req||!out.steps.length)fails0.push(`kartica ${c.id}: manjka dev/req/steps`);
    if(!DEV[out.dev])fails0.push(`kartica ${c.id}: neznana naprava ${out.dev}`);
    out.steps.forEach(st=>seen.set(JSON.stringify(st),st))}
  labs.push({l:{id:'igra/'+c.id,steps:[...seen.values()]},mode:'ios'});
  for(let sd=1;sd<=20;sd++){const r=rng(sd);groupCheck('kartica '+c.id,c.gen({pick:a=>a[Math.floor(r()*a.length)]}).steps)}
}
// scenariji: ista semena kot »?« v app.js, z naslavljanjem in brez
for(const sc of ctx.window.SCENS){
  const seen=new Map();
  for(let s=1;s<=SCEN_SEEDS;s++)for(const addr of [true,false]){
    const out=ctx.window.SCEN_GEN(sc,ctx.window.SCEN_P(rng(s),addr)),ids=new Set(out.topo.nodes.map(n=>n.id)),nm=`scenarij ${sc.id} #${s}`;
    if(ids.size!==out.topo.nodes.length)fails0.push(`${nm}: podvojeno ime naprave`);
    out.topo.links.forEach(l=>{if(!ids.has(l.a)||!ids.has(l.b))fails0.push(`${nm}: povezava do neznane naprave ${l.a}–${l.b}`)});
    if(!out.tasks.length)fails0.push(`${nm}: brez nalog`);
    out.tasks.forEach(t=>{if(!ids.has(t.dev))fails0.push(`${nm}: naloga za neznano napravo ${t.dev}`);
      if(!t.req||!t.title||!t.steps.length)fails0.push(`${nm}: naloga brez req/title/steps`);
      t.steps.forEach(st=>{if(!st[0].startsWith(t.dev+'('))if(st[0]!==t.dev+'#')fails0.push(`${nm}: poziv ${st[0]} ni od ${t.dev}`);seen.set(JSON.stringify(st),st)});
      groupCheck(`${nm} »${t.title}«`,t.steps)});
  }
  labs.push({l:{id:'scen/'+sc.id,steps:[...seen.values()]},mode:'ios'});
}
// show ukazi in popravki kviza »Najdi napako« gredo skozi iste preveritve kot vaje (odgovor, razlaga, ?)
{const S=ctx.window.SHOW;Object.entries(S.izpisi).forEach(([d,L])=>labs.push({l:{id:'show/'+d,steps:L.map(x=>[d+'#',x.q,x.c])},mode:'ios'}));
 S.napake.forEach(x=>labs.push({l:{id:'napaka/'+x.id,steps:[...Object.keys(x.o).map(c=>[x.dev+'#','',c]),...x.fix]},mode:'ios'}))}
// priprava 2027: drili kažejo na obstoječe kartice, odgovori kvizov so veljavni, naprave obstajajo
for(const c of ctx.window.PRIP){const nm='priprava '+c.id;
  if(!c.title||!c.cilj||!c.deli||!c.deli.length)fails0.push(`${nm}: manjka title/cilj/deli`);
  (c.dril||[]).forEach(id=>{if(!ctx.window.CARDS.some(x=>x.id===id))fails0.push(`${nm}: dril ${id} ne obstaja`)});
  (c.hi||[]).forEach(d=>{if(!DEV[d])fails0.push(`${nm}: neznana naprava ${d}`)});
  (c.kviz||[]).forEach(([q,o,a,w],i)=>{checks0++;if(!(a>=0&&a<o.length)||!w)fails0.push(`${nm}: kviz #${i+1} napačen indeks ali brez razlage`)});
  (c.napake||[]).forEach(([q,out,o,a,w],i)=>{checks0++;if(!out||!(a>=0&&a<o.length)||!w)fails0.push(`${nm}: napaka #${i+1} brez izpisa ali napačen indeks`)})}
// lekcija in kviz topologije
for(const [i,q] of [...ctx.window.LESSON.map((x,i)=>['lekcija #'+(i+1),x.q]),...ctx.window.TOPO_QUIZ.map((x,i)=>['kviz #'+(i+1),x])]){
  if(q.k==='click'){if(!q.a.length||q.a.some(d=>!DEV[d]))fails0.push(`${i}: neznana naprava v odgovoru`)}
  else if(!(q.a>=0&&q.a<q.o.length))fails0.push(`${i}: napačen indeks odgovora`)}
for(const x of ctx.window.LESSON)(x.hi||[]).forEach(d=>{if(!DEV[d])fails0.push(`lekcija ${x.t}: neznana naprava ${d}`)});

// pomoč IOS (data-ios.js): beseda iz seznama »?« pokrije vtipkano vrednost (obseg, A.B.C.D, WORD …) ali ključno besedo
function covers(w,v,kw){const lw=w.toLowerCase(),lv=v.toLowerCase();if(lw===lv||(lw==='null'&&lv==='null0'))return true;if(kw)return false;
  const al=aliasOf(v);if(al)return lw===al;
  const m=w.match(/^<(-?[\d.]+) ?- ?(-?[\d.]+)>$/);if(m)return /^-?[\d.]+$/.test(v)&&+v>=+m[1]&&+v<=+m[2];
  if(/:$/.test(w))return lv.startsWith(lw);if(/^A\.B\.C\.D\/nn/.test(w))return /^\d+(\.\d+){3}\/\d+$/.test(v);
  if(/A\.B\.C\.D/.test(w))return /^\d+\.\d+\.\d+\.\d+$/.test(v)||/^Hostname/.test(w);
  if(/^X:X/.test(w))return v.includes(':');if(/^H\.H\.H/.test(w))return /^[\da-f]{4}(\.[\da-f]{4}){2}$/i.test(v);if(/^(ASN|aa):nn/.test(w))return /^\d+:\d+$/.test(v);if(w==='hh:mm')return /^\d+:\d+$/.test(v);if(/^\/nn/.test(w))return /^\/\d+$/.test(v);
  return /^(WORD|LINE)/.test(w)}
let steps=0,checks=checks0;const fails=fails0,noEx=[],vals=new Set(); // vals: vrednosti, ki jih pokrije WORD/LINE
for(const [li,{l,mode:labMode}] of labs.entries()){if(li%DELOV!==DEL)continue;
  l.steps.forEach((step,si)=>{
    steps++;
    const mode=step[4]||labMode;
    const answers=Array.isArray(step[2])?step[2]:[step[2]];
    const C=compile(step,mode,step[0]);
    const where=`${l.id} #${si+1} [${mode}]`;
    for(const ans of answers){
      checks++;
      if(l.id!=='naslovi'&&!explain(ans,mode))noEx.push(`${where}: ${ans}`);
      // 4) »?« na vsaki meji besed ponudi pravo nadaljevanje, na koncu <cr>
      if(mode==='ios'||mode==='ps'||mode==='sh'){
        const T=mode==='ios'?tokIos(ans):tokQ(ans,mode==='ps'),S=optTok(ans,mode);
        for(let k=0;k<=T.length;k++){checks++;
          const raw=k<T.length?ans.slice(0,T[k].a):ans+' ',o=options(raw,step[0],mode);
          if(k===T.length){if(!o.cr)fails.push(`${where} ? ne ponudi <cr> za: ${ans}`);break}
          const x=S[k],w=x.kw?x.s:(mode==='ios'&&aliasOf(x.s))||ph(x.s);
          if(mode==='ios'){ // samo pravi seznami (data-ios.js), brez slovenskih nadomestkov; globalni ukaz v podnačinu je v »more«
            const L=[...o.list,...(o.more||[])];
            if(o.cr&&!L.length&&k)break; // besedilo do konca vrstice (LINE)
            if(raw===''&&x.s==='u')break; // vgrajeni vzdevek u = undebug
            if(o.leaf||!L.length){fails.push(`${where} ? pri »${raw}« nima seznama (data-ios.js), naslednje: »${x.s}«`);break}
            L.forEach(y=>{if(/[^\x20-\x7e]|številka/.test(y.w))fails.push(`${where} ? pri »${raw}« izpiše »${y.w}«`)});
            if(!L.some(y=>covers(y.w,x.s,x.kw))&&!(x.kw&&L.filter(y=>y.w.startsWith(x.s)).length===1)){if(L.some(y=>/^(WORD|LINE|DAY|MONTH)$/.test(y.w)))vals.add(raw+'→ '+x.s);else{fails.push(`${where} ? pri »${raw}« ne ponudi »${w}«`);break}}}
          else if(!o.list.some(y=>y.w===w)){fails.push(`${where} ? pri »${raw}« ne ponudi »${w}«`);break}}
      }
      const r=evaluate(ans,C,true);
      if(r.state!=='done')fails.push(`${where} odgovor ni sprejet (${r.state}): ${ans}`);
      for(let n=1;n<=ans.length;n++){
        checks++;
        const pre=ans.slice(0,n),p=evaluate(pre,C,false);
        if(p.state==='bad'){fails.push(`${where} rdeče med tipkanjem pri »${pre}« (odgovor: ${ans})`);break}
      }
    }
  });
}

// 4b) enako z namigom protokola (router ospf/eigrp/bgp), kot ga pokliče trener
if(PRVI){const seen=new Set(),run=(id,SS,m)=>SS.forEach((st,i)=>{if((st[4]||m)!=='ios')return;const h=routerHint(SS,i);if(!h||!/\(config-router/.test(st[0]))return;
   for(const ans of [].concat(st[2])){const key=h+'|'+st[0].replace(/^[^(]*/,'')+'|'+ans;if(seen.has(key))continue;seen.add(key);const T=tokIos(ans),S=optTok(ans,'ios');
     for(let k=0;k<=T.length;k++){checks++;const raw=k<T.length?ans.slice(0,T[k].a):ans+' ',o=options(raw,st[0],'ios',h),L=[...o.list,...(o.more||[])];
       if(k===T.length){if(!o.cr)fails.push(`${id} [${h}] ? ne ponudi <cr> za: ${ans}`);break}
       if(L.some(y=>y.w==='LINE')&&!L.some(y=>y.w===S[k].s))break; // LINE: vse do konca vrstice je besedilo
       if(o.leaf||!L.some(y=>covers(y.w,S[k].s,S[k].kw)||/^(WORD|LINE)$/.test(y.w))){fails.push(`${id} [${h}] ? pri »${raw}« ne ponudi »${S[k].s}«`);break}}}});
 ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>run(l.id,l.steps,l.mode||t.mode)));
 for(const c of ctx.window.CARDS)for(let s=1;s<=60;s++){const r=rng(s);run('kartica '+c.id,c.gen({pick:a=>a[Math.floor(r()*a.length)]}).steps,'ios')}
 for(const sc of ctx.window.SCENS)for(let s=1;s<=SCEN_SEEDS;s++)ctx.window.SCEN_GEN(sc,ctx.window.SCEN_P(rng(s),true)).tasks.forEach(t=>run('scenarij '+sc.id,t.steps,'ios'))}
// 4c) izpis »?« kot na pravem usmerjevalniku (posnetek R-MPLS-CB-01, IOS-XE 17.12) in brez besed iz rešitev
{const q=(raw,exp,p='R1(config)#')=>{checks++;const o=options(raw,p,'ios'),got=[...o.list.map(x=>x.w),...(o.cr?['<cr>']:[])].join(' ');if(got!==exp)fails.push(`? pri »${raw}«: dobil »${got}«, pričakoval »${exp}«`)};
 q('service timestamps ','debug log <cr>');q('service timestamps log ','datetime uptime <cr>');q('service timestamps log datetime ','localtime msec show-timezone year <cr>');
 q('clock timezone ','WORD');q('clock timezone CET ','<-23 - 23>');q('clock timezone CET 1 ','<0-59> <cr>');
 q('clock summer-time ','WORD');q('clock summer-time CEST ','date recurring');q('clock summer-time CEST recurring ','<1-4> first last <cr>');q('clock summer-time CEST recurring last ','DAY');
 q('clock summer-time CEST recurring last Sun ','MONTH');q('clock summer-time CEST recurring last Sun Mar ','hh:mm');q('clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00 ','<1-1440> <cr>');
 q('interface vlan ','<1-4094>');q('username ','WORD');q('blabla ','')}

// 5) Tab dopolni kot IOS (enolična beseda med znanimi ukazi), razlaga razume okrajšave
const ansOf0=x=>[].concat(x[2])[0];const eq=(name,got,exp)=>{checks++;if(got!==exp)fails.push(`${name}: dobil »${got}«, pričakoval »${exp}«`)};
eq('Tab sw (if)',tabComplete('sw','ASW-02(config-if)#','ios'),'switchport ');
eq('Tab switchport mo',tabComplete('switchport mo','ASW-02(config-if)#','ios'),'switchport mode ');
eq('Tab skupni začetek',tabComplete('ip ospf authenticat','RTR-HQ-01(config-if)#','ios'),'ip ospf authentication');
eq('Tab drugič',tabComplete('ip ospf authentication','RTR-HQ-01(config-if)#','ios'),'ip ospf authentication ');
eq('Tab brez skupnega začetka',tabComplete('ip ospf d','RTR-HQ-01(config-if)#','ios'),null);
{const bw=(raw,a,m='ios',p='R1(config-if)#')=>{const x=namigMesto(raw,compile([p,'',a],m,p));return[x.prav,x.slaba,x.odvec,x.k]},isto=(n,a,b)=>eq(n,a.join(),b.join());
 isto('napačna beseda',bw('ip ospf autentication key-chain OSPF','ip ospf authentication key-chain OSPF'),['ip ospf','autentication',false,2]);
 isto('odvečna beseda',bw('no shutdown now','no shutdown'),['no shutdown','now',true,2]);
 isto('napačna beseda sh',bw('systemctl enable ssd','systemctl enable sshd','sh','root@x:~#').slice(0,2),['systemctl enable','ssd'])}
eq('Tab int (config)',tabComplete('int','DSW-01(config)#','ios'),'interface ');
eq('Tab s presledkom',tabComplete('interface ','DSW-01(config)#','ios'),null);
// za presledkom: edina možnost brez prve črke; pri več možnostih, vrednosti ali že popolnem ukazu nič
{const t=(c,m='config',h)=>tabComplete(c,`R1(${m})#`,'ios',h);
 eq('Tab edina možnost match identity',t('match identity ','config-ikev2-profile'),'match identity remote ');eq('Tab edina možnost 2',t('ip ospf message-digest-key 1 ','config-if'),'ip ospf message-digest-key 1 md5 ');
 eq('Tab več možnosti',t('spanning-tree mode '),null);eq('Tab vrednost',t('router ospf '),null);eq('Tab popoln ukaz (secondary)',t('ip address 1.1.1.1 255.255.255.0 ','config-if'),null);eq('Tab prazno',t(''),null);eq('Tab ps s presledkom',tabComplete('Get-NetAdapter ','PS C:\\>','ps'),null);
 for(const [c,m,re] of [['spanning-tree mode ','config',/več možnosti/],['router ospf ','config',/vrednost/],['ip address 1.1.1.1 255.255.255.0 ','config-if',/že končan/]])eq('Tab zakaj '+c,re.test(tabZakaj(c,`R1(${m})#`,'ios',null)),true)}
eq('Tab neznano',tabComplete('xyz','DSW-01(config)#','ios'),null);
// imenovani EIGRP: Tab dopolni vsako besedo ukaza address-family, sicer pove, zakaj ne
{const P='R1(config-router)#',tab=t=>tabComplete(t,P,'ios','eigrpn'),zak=t=>tabZakaj(t,P,'ios','eigrpn');
eq('Tab address-family',tab('addr'),'address-family ');eq('Tab ipv4',tab('address-family ipv4'),'address-family ipv4 ');eq('Tab unicast',tab('address-family ipv4 u'),'address-family ipv4 unicast ');
eq('Tab autonomous-system',tab('address-family ipv4 unicast au'),'address-family ipv4 unicast autonomous-system ');
eq('Tab brez vezaja',tab('address family'),null);eq('Tab razlog vezaj',zak('address family ipv4'),'Med »address« in »family« manjka vezaj.');eq('Tab razlog vezaj 2',/»autonomous« in »system« manjka vezaj/.test(zak('address-family ipv4 unicast autonomous system')),true);
eq('Tab razlog več možnosti',/več nadaljevanj/.test(zak('address-family ip')),true);eq('Tab razlog vrednost',/je vrednost/.test(zak('address-family ipv4 unicast autonomous-system 200')),true);eq('Tab brez razloga',zak('addr'),'')}
for(const [pr,c,L,N] of [['R1(config-ikev2-keyring-peer)#','address 203.0.113.10',['address 203.0.113.10 255.255.255.255'],['address 0.0.0.0 0.0.0.0','address 203.0.113.10 255.255.255.0','address 203.0.113.14']],['R1(config-ikev2-profile)#','match identity remote address 203.0.113.10 255.255.255.255',['match identity remote address 203.0.113.10'],['match identity remote address 0.0.0.0','match identity remote address 203.0.113.8 255.255.255.248']],['R1(config-ikev2-profile)#','match identity remote address 203.0.113.8 255.255.255.248',[],['match identity remote address 203.0.113.8']]]){const C=compile([pr,'',c],'ios',pr);[c,...L].forEach(v=>eq('peer '+v,evaluate(v,C,true).state,'done'));N.forEach(v=>eq('peer ne '+v,evaluate(v,C,true).state==='done',false));}
{const st=['R1(config)#','','ip route 203.0.113.40 255.255.255.248 Null0'],C=compile(st,'ios',st[0]);for(const v of ['Null0','null0','Null 0','nu0'])eq('zapis '+v,evaluate('ip route 203.0.113.40 255.255.255.248 '+v,C,true).state,'done')}
eq('Tab natančna beseda ip',tabComplete('ip','DSW-01(config)#','ios'),'ip ');
eq('Tab ne doda naslednje besede',tabComplete('router','DSW-01(config)#','ios'),'router ');
eq('Tab get-netad (ps)',tabComplete('Get-NetAd','[DC01] PS C:\\>','ps'),'get-netadapter ');
eq('Razlaga sw mo acc',(explainTyped('sw mo acc','ASW-02(config-if)#','ios')||{}).k,'switchport mode access');
eq('Razlaga int g1/0/1',(explainTyped('int g1/0/1','DSW-01(config)#','ios')||{}).k,'interface *');
eq('Razlaga vlan 110',(explainTyped('vlan 110','DSW-01(config)#','ios')||{}).k,'vlan *');
eq('Razlaga systemctl',(explainTyped('sudo systemctl enable --now chrony','admin@lin-db01:~$','sh')||{}).k,'systemctl enable');

// 7) združevanje napredka dveh naprav (Supabase): rezultati vzamejo boljšega, nič se ne izgubi
{const J=JSON.stringify,L={'ssk-igra-best':'7','ssk-prog':J({osnove:{best:10,n:16,at:16},ssh:{best:3,n:11,at:5}}),'ssk-razlaga':'true','ssk-lekcija':J({i:3}),'ssk-prip':J({ospf:{kviz:{ok:2,n:5}}})},
      R={'ssk-igra-best':'9','ssk-prog':J({osnove:{best:14,n:16,at:12},vlan:{best:14,n:14,at:14}}),'ssk-razlaga':'false','ssk-lekcija':J({i:9}),'ssk-prip':J({ospf:{kviz:{ok:5,n:5},dril:{ok:3,n:7}}}),'ssk-q':'"hsrp"'};
 const M=mergeData(L,R),P=k=>JSON.parse(M[k]);
 eq('merge igra-best',M['ssk-igra-best'],'9');eq('merge igra-best-n',mergeData({'ssk-igra-best-n':'{"5":4,"20":9}'},{'ssk-igra-best-n':'{"5":5,"30":2}'})['ssk-igra-best-n'],'{"5":5,"20":9,"30":2}');eq('merge nastavitev lokalna',M['ssk-razlaga'],'true');eq('merge samo na drugi',M['ssk-q'],'"hsrp"');
 eq('merge lekcija',P('ssk-lekcija').i,9);eq('merge prog best',P('ssk-prog').osnove.best,14);eq('merge prog at',P('ssk-prog').osnove.at,16);
 eq('merge prog samo lokalno',P('ssk-prog').ssh.best,3);eq('merge prog samo oddaljeno',P('ssk-prog').vlan.best,14);
 eq('merge prip kviz',P('ssk-prip').ospf.kviz.ok,5);eq('merge prip dril',P('ssk-prip').ospf.dril.ok,3);}

// 8) statistika: razvrščanje ukazov v teme glede na način
{const C='R1(config)#',I='R1(config-if)#',RT='R1(config-router)#',tt=(st,exp,name)=>{const got=st.map((_,i)=>(classify(st,i,'ios')||{}).t||null);eq('tema '+name,JSON.stringify(got),JSON.stringify(exp))};
 tt([[C,'','interface GigabitEthernet0/0'],[I,'','ip address 10.0.0.1 255.255.255.0'],[I,'','no shutdown'],[I,'','end']],['Naslovi vmesnikov','Naslovi vmesnikov','Naslovi vmesnikov',null],'naslovi');
 tt([[C,'','router ospf 1'],[RT,'','network 10.0.0.0 0.0.0.255 area 0'],[RT,'','passive-interface GigabitEthernet0/1']],['OSPF','OSPF','OSPF'],'ospf');
 tt([[C,'','interface Tunnel1'],[I,'','ip address 172.16.11.1 255.255.255.252'],[I,'','tunnel source GigabitEthernet0/1/0']],['GRE in IPsec','GRE in IPsec','GRE in IPsec'],'gre');
 tt([[C,'','interface range GigabitEthernet1/0/21-24'],[I,'','shutdown'],[I,'','channel-group 10 mode active'],[I,'','no shutdown']],['EtherChannel','EtherChannel','EtherChannel','EtherChannel'],'etherchannel');
 tt([[C,'','interface Vlan110'],[I,'','ip address 10.1.10.2 255.255.255.0'],[I,'','standby 110 ip 10.1.10.1']],['L3 stikalo in SVI','L3 stikalo in SVI','HSRP in VRRP'],'svi');
 tt([[C,'','router eigrp WAN'],[RT,'','address-family ipv4 unicast autonomous-system 100'],['R1(config-router-af)#','','network 172.16.11.0 0.0.0.3']],['EIGRP','EIGRP','EIGRP'],'eigrp');
 tt([[C,'','vlan 110'],['R1(config-vlan)#','','name Uporabniki'],[C,'','spanning-tree mst configuration'],['R1(config-mst)#','','name skills']],['VLAN, trunk in VTP','VLAN, trunk in VTP','STP in MST','STP in MST'],'vlan/mst');
 // vsak Cisco ukaz v vajah, karticah in scenarijih dobi temo (razen end/exit)
 const miss=new Set();for(const {l,mode} of labs){if(mode!=='ios'&&!l.steps.some(x=>x[4]==='ios'))continue;l.steps.forEach((x,i)=>{if((x[4]||mode)!=='ios')return;checks++;
   if(!classify(l.steps,i,'ios')&&!/^(end|exit|configure terminal|exit-address-family|exit-af-\S+)$/i.test(ansOf0(x)))miss.add(ansOf0(x))})}
 [...miss].forEach(m=>fails.push('brez teme: '+m));
 const J=JSON.stringify,a={t:{OSPF:{n:3,ok:1}},c:{}},b={t:{OSPF:{n:10,ok:8}},c:{}};eq('merge statistika',mergeData({'ssk-stat':J(a)},{'ssk-stat':J(b)})['ssk-stat'],J(b));}

// 9) animacije »Kako deluje«: naprave, poti paketov po povezavah, scene ukazov, poglavja, teme statistike
{const AN=ctx.window.ANIM,PI=new Set(ctx.window.PRIP.map(c=>c.id)),ids=new Set();
 const TA=vm.runInNewContext('('+app.match(/const TOPIC_ANIM=(\{[\s\S]*?\});/)[1]+')');
 Object.entries(TA).forEach(([t,id])=>{checks++;if(!AN.some(a=>a.id===id)&&!new RegExp(`^N\\('${id}',`,'m').test(read('data-potek.js')))fails.push(`TOPIC_ANIM ${t}: ne animacija ne postopek ${id} ne obstaja`)});
 for(const a of AN){const nm='animacija '+a.id,N=new Set(a.topo.nodes.map(n=>n.id)),L=new Set();checks++;
  if(ids.has(a.id))fails.push(nm+': podvojen id');ids.add(a.id);
  if(!a.title||!a.short||!a.intro||!a.scenes.length)fails.push(nm+': manjka title/short/intro/scenes');
  if(!PI.has(a.ch))fails.push(`${nm}: poglavje ${a.ch} ne obstaja`);
  a.topo.links.forEach(([x,y])=>{if(!N.has(x)||!N.has(y))fails.push(`${nm}: povezava ${x}-${y} z neznano napravo`);L.add(x+'|'+y);L.add(y+'|'+x)});
  // vmesniki in naslovi na sliki: vsak konec pri usmerjevalniku/stikalu, naslova v omrežju povezave, imena iz tabel in ukazov so na sliki
  const T=Object.fromEntries(a.topo.nodes.map(n=>[n.id,n])),IF=Object.fromEntries(a.topo.nodes.map(n=>[n.id,new Set([].concat(n.sub||[]).flatMap(t=>t.match(/Gi[\d\/.]+/g)||[]))]));
  a.topo.links.forEach(([x,y,m,lx,ly])=>{checks++;[[x,lx],[y,ly]].forEach(([d,l])=>{if(['r','sw','l3'].includes(T[d].t)&&d!=='ISP'&&m!=='Po10'&&!/^(Gi|Tu|Vlan|Lo)\d/.test(l||''))fails.push(`${nm}: povezava ${x}-${y} nima vmesnika pri ${d}`);
    const r=(l||'').match(/^(Gi[\d\/]*\/)(\d+)(?:–(\d+))?((?:\.\d+)?)/);if(r)for(let q=+r[2];q<=+(r[3]||r[2]);q++){if(d!=='ASW'||a.id!=='l2sec')if(IF[d].has(r[1]+q+r[4]))fails.push(`${nm}: ${d} ima dvakrat ${r[1]+q}`);IF[d].add(r[1]+q+r[4])}});
   const c=(m||'').match(/\.(\d+)\/(\d+)/),o=[lx,ly].map(l=>+((l||'').match(/(?:^| )\.(\d+)$/)||[])[1]).filter(z=>z);if(c){const z=+c[1],k=2**(32-c[2]);o.forEach(v=>{if(v<=z||v>=z+k-1)fails.push(`${nm}: .${v} ni v omrežju ${m}`)})}if(o.length===2&&o[0]===o[1])fails.push(`${nm}: podvojen naslov na ${x}-${y}`)});
  const vsi=new Set(Object.values(IF).flatMap(s=>[...s])),im=t=>(t.match(/Gi(?:gabitEthernet)?\d[\d\/]*\d(?:\.\d+)?/g)||[]).map(z=>z.replace('gabitEthernet',''));
  a.scenes.forEach((s,i)=>Object.entries(s.tb||{}).forEach(([d,V])=>V.flatMap(im).forEach(g=>{checks++;if(!IF[d].has(g))fails.push(`${nm} scena ${i+1}: ${d} ${g} ni na sliki`)})));
  a.cmds.flatMap(c=>im(c.c)).forEach(g=>{checks++;if(!vsi.has(g))fails.push(`${nm}: ukaz z ${g}, ki ga ni na sliki`)});
  a.scenes.forEach((s,i)=>{const sn=`${nm} scena ${i+1}`;checks++;if(!s.t||!s.p)fails.push(sn+': manjka t/p');
   [...(s.hi||[]),...Object.keys(s.tb||{})].forEach(d=>{if(!N.has(d))fails.push(`${sn}: neznana naprava ${d}`)});
   [...Object.keys(s.st||{}),...(s.down||[])].forEach(k=>{if(!L.has(k))fails.push(`${sn}: neznana povezava ${k}`)});
   (s.blk||[]).forEach(([d,n])=>{if(!L.has(d+'|'+n))fails.push(`${sn}: blokada ${d}-${n} ni povezava`)});
   (s.pk||[]).forEach(([path,lab,cls])=>{const h=path.split('>');if(h.length<2)fails.push(`${sn}: pot ${path} prekratka`);
    if(!['hello','upd','data','ctl','bad'].includes(cls))fails.push(`${sn}: neznan razred paketa ${cls}`);
    for(let j=1;j<h.length;j++)if(!L.has(h[j-1]+'|'+h[j]))fails.push(`${sn}: skok ${h[j-1]}>${h[j]} ni povezava`)})});
  a.cmds.forEach(c=>{checks++;if(!c.c||!c.e)fails.push(nm+': ukaz brez c/e');if(c.s!=null&&!(c.s>=0&&c.s<a.scenes.length))fails.push(`${nm}: ${c.c} kaže na neobstoječo sceno ${c.s}`)})}}

// 10) izpit (težki način): celotna konfiguracija vsake naprave v izvirnem in premešanem vrstnem redu blokov, brez napak
if(PRVI){const drevo=L=>{const O=[],d=it=>{if(O.includes(it))return;O.push(it);if(it.path)L.filter(x=>x.ctx===it.path).forEach(d)};L.filter(x=>!L.some(y=>y!==x&&y.path&&y.path===x.ctx)).forEach(d);return O};
for(const sc of ctx.window.SCENS)for(let sd=1;sd<=6;sd++){const out=ctx.window.SCEN_GEN(sc,ctx.window.SCEN_P(seeded(sd),true)),H=ctx.window.SCEN_HARD(sc,out);
  if(!H.goal||/undefined|NaN/.test(H.goal))fails.push(`izpit ${sc.id}#${sd}: cilj »${H.goal}«`);
  for(const d of H.devs){const M=examModel(d.steps);
    d.steps.forEach(st=>{if(!explain(ansOf0(st),'ios'))noEx.push(ansOf0(st))});
    // bloki: globalni ukaz ali odpiralec na vrhu + vsi ukazi z istim prvim delom konteksta
    const B=[];M.items.forEach(it=>{const top=it.ctx?it.ctx.split('>')[0]:it.path?it.path.split('>')[0]:null;const b=top&&B.find(x=>x.top===top);if(b)b.L.push(it);else B.push({top,L:[it]})});
    for(const order of [B,[...B].reverse()]){const st={lvl:'exec',path:'',done:new Set()};checks++;
      const run=t=>{const r=examInput(M,st,t);if(r.k==='bad')fails.push(`izpit ${sc.id}#${sd} ${d.dev}: »${t}« zavrnjen (pot ${st.path})`);return r};
      run('configure terminal');
      for(const b of order)for(const it of drevo(b.L)){if(it.ctx==='#'){if(st.lvl==='config')run('end')}else if(st.lvl==='exec')run('configure terminal');run(ansOf0(it.s))}
      if(st.done.size!==M.items.length)fails.push(`izpit ${sc.id}#${sd} ${d.dev}: opravljenih ${st.done.size} / ${M.items.length}`)}}}}

// 10d) VTY 5–15 (pola 2024): vsak Izpit in Ekstremno ju zahtevata; kjer ju naloga ne omenja, sta sprejeta (tudi okrajšano) in nista odvečna
if(PRVI){const W=ctx.window,T5=['lin vty 5 15','trans in none'],ok=(n,a)=>{checks++;if(!a)fails.push('vty 5 15: '+n)};
 for(const sc of W.SCENS){const out=W.SCEN_GEN(sc,W.SCEN_P(seeded(4),true));
  for(const osn of [true,false])for(const d of W.SCEN_HARD(sc,out,{osn}).devs){const M=examModel(d.steps),ima=M.items.some(it=>/^line vty 5 15$/.test(ansOf0(it.s))),n=`${sc.id} ${d.dev} osn=${osn}`;if(osn)ok(n+' ni zahtevan',ima&&M.items.some(it=>it.ctx==='line vty 5 15'&&ansOf0(it.s)==='transport input none'));
   const st={lvl:'config',path:'',done:new Set()},R=T5.map(t=>examInput(M,st,t).k);ok(n+' '+R,R.every(k=>k===(ima?'ok':'neutral')));ok(n+' poziv',/\(config-line\)#$/.test(M.child[st.path]||''));
   const s=simNova(d.t);['conf t',...T5].forEach(t=>simVnos(s,t));ok(n+' odvečen',!simOceni(M,s.log).extra.length)}}
 const P=prostModel([['R1(config)#','','line vty 0 4'],['R1(config-line)#','','transport input ssh']]),N={lvl:'config',path:''},v=t=>prostVnos(P,N,t,()=>false).k;
 ok('kartica',v('line vty 5 15')==='neutral'&&v('transport input none')==='neutral'&&v('line vty 0 4')==='ok'&&v('transport input none')==='bad'&&v('line vty 0 5')==='bad')}

// 10e) show med vajo: izpis iz že nastavljenega; na začetku nič ne izda, na koncu je vse tam, vsak izpis se sestavi po vsakem koraku
{const eq=(n,a)=>{checks++;if(!a)fails.push('show med vajo: '+n)};
 ctx.window.TRACKS.find(t=>t.id==='t26').labs.filter(l=>l.id!=='t26-osnove').filter((_,i)=>i%DELOV===DEL).forEach(l=>{const SS=l.steps,dev=l.dev[0],sw=/SW-/.test(dev),M=stanjeModel(SS,dev,i=>SS[i][4]||l.mode||'ios');
  const go=(c,k)=>stanjeShow(c,dev,M,it=>it.K.some(i=>i<k),sw),run0=go('do sh run',0),runN=go('sh run',SS.length);
  eq(dev+' začetek run',run0.k==='out'&&!/router |ip address|crypto|vlan \d/.test(run0.t));
  eq(dev+' konec run',runN.k==='out'&&runN.t.includes('hostname '+dev));
  for(let k=0;k<=SS.length;k+=7)['do sh ip int br','sh int desc','sh ip route','sh access-lists','sh run | inc ip'].concat(sw?['sh vlan br']:[]).forEach(c=>{const r=go(c,k);eq(`${dev} ${c} po ${k}: ${r.t}`,r.k==='out'&&!/undefined|NaN|null\b/.test(r.t))});
  M.items.forEach(it=>{const a=[].concat(it.s[2])[0],m=a.match(/^ip address (\d\S+) /);if(m)eq(`${dev} manjka ${m[1]} v sh ip int br`,go('sh ip int br',SS.length).t.includes(m[1]))});
  eq(dev+' neznan show',go('sh blabla',3).k!=='out')});
 eq('Tab',tabComplete('sh ip int','R1(config-if)#','ios')==='sh ip interface ')}

// 10d) mrežni graf: vsaka tema statistike spada v natanko eno področje, premalo podatkov ni 0 %, povezave vodijo na vaje
{const teme=new Set(TOPICS.map(x=>x[0]));ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>l.steps.forEach((s,i)=>{const c=classify(l.steps,i,s[4]||l.mode||t.mode,l);if(c)teme.add(c.t)})));
 teme.forEach(t=>{checks++;const n=PODR.filter(([,T])=>T.some(z=>typeof z==='string'?z===t:z.test(t))).length;if(n!==1)fails.push(`graf: tema »${t}« je v ${n} področjih`)});
 const L=new Set(ctx.window.TRACKS.flatMap(t=>[t.id,...t.labs.map(l=>l.id)]).concat('show'));PODR.forEach(p=>{checks++;if(!L.has(p[2].slice(1)))fails.push(`graf: povezava ${p[2]} ne obstaja`)});
 const M=moci({t:{OSPF:{n:30,ok:20,w:4,h:2,r:'11110111101111011110'},NAT:{n:3,ok:0,w:3,h:0,r:'000'},DHCP:{n:4,ok:4,w:0,h:0,r:'1111'},BGP:{n:2,ok:0,r:'00'}}}),v=i=>M.find(x=>x.ime===i).z;
 [['OSPF',80],['NAT in DHCP',57],['BGP in poti',null],['VPN in QoS',null]].forEach(([i,e])=>{checks++;if(v(i)!==e)fails.push(`graf: ${i} = ${v(i)}, pričakoval ${e}`)});
 // stroga ocena: v celoti šteje samo tisto, kar dvakrat zapored napišeš sam (brez navodila za vsak korak); vaje z navodili in stara statistika največ 30 %, Linux in Windows največ 60 %
 const B=znOsnova(),vse=(t,x)=>{const z={};B[t].K.forEach((a,k)=>{z[t+'|'+k]=x});return{t:{[t]:{n:20,ok:20,r:'1'.repeat(20)}},c:{},z}},oc=(ime,a,b)=>{checks++;if(a!==b)fails.push(`ocena ${ime}: ${a}, pričakoval ${b}`)};
 [['EIGRP','EIGRP'],['OSPF','OSPF']].forEach(([t,p])=>{const y=x=>moci(vse(t,x)).find(m=>m.ime===p).v;oc(t+' sam 2×',y({s:'011'}),100);oc(t+' sam 1×',y({s:'01'}),70);oc(t+' samo vodeno',y({g:'11111'}),30);oc(t+' sam narobe',y({s:'1110',g:'11111'}),10);
  const c={};B[t].K.forEach((a,k)=>{c[k]={n:9,ok:9,w:0,h:0,t}});oc(t+' stara statistika',moci({t:{[t]:{n:20,ok:20,r:'1'.repeat(20)}},c}).find(m=>m.ime===p).v,30)});
 // pozabljanje: 3 dni nič, nato 3 % na dan do 40 % ocene; vsak ukaz po svojem dnevu, stari zapisi po S.zp ali dnevniku
 {const P=(d,N)=>pozDnevi(N||{d:{}},d),S=vse('OSPF',{s:'11',d:'2026-12-01'}),v=(d,s,N)=>moci(s||S,P(d,N)).find(m=>m.ime==='OSPF').v,N={d:{'2026-12-01':{a:{t:{OSPF:[5,5]},a:{}}},'2026-12-10':{a:{t:{NAT:[5,5]},a:{}}}}},st=vse('OSPF',{s:'11'});
  [['2026-12-01',100],['2026-12-04',100],['2026-12-05',97],['2026-12-14',70],['2027-03-01',40],['2026-11-20',100]].forEach(([d,e])=>oc('pozabljanje '+d,v(d),e));
  oc('pozabljanje po dnevniku',v('2026-12-14',st,N),70);oc('pozabljanje po posnetku',v('2026-12-14',{...st,zp:{OSPF:'2026-12-14'}},N),100);oc('brez datuma ne pada',v('2026-12-14',st),100);
  const m=moci(S,P('2026-12-14',N)).find(m=>m.ime==='OSPF');oc('pozabljanje v0',m.v0+' '+m.zr+' '+m.z+' '+(m.stari.length===m.kn),'100 100 70 true');
  const k=B.OSPF.K.keys().next().value,S2={...S,z:{...S.z,['OSPF|'+k]:{s:'11',d:'2026-12-14'}}};oc('osveži samo vajeni ukaz',znanje(S2,'OSPF',P('2026-12-14')).stari.length,B.OSPF.K.size-1)}
 const lin=Object.keys(B).find(t=>/^Linux: /.test(t));oc('Linux',znanje(vse(lin,{g:'11111'}),lin).v,60);
 oc('vsa področja imajo osnovo',PODR.filter(([ime])=>!moci(vse('OSPF',{})).find(m=>m.ime===ime).kn).map(p=>p[0]).join(),'');
 // oznaka 2024: kartice in teme obstajajo, dodatne teme je nimajo; stub na poli 2024 ni bil
 const N=ctx.window.NA24,ID=new Set(ctx.window.CARDS.map(c=>c.id)),DO=new Set([].concat(...Object.values(ctx.window.DODATNO.kart||{}))),SI=new Set(ctx.window.SCENS.map(x=>x.id));
 oc('NA24 kartice',N.kart.filter(i=>!ID.has(i)||DO.has(i)).join(),'');oc('NA24 scenariji',N.scen.filter(i=>!SI.has(i)).join(),'');{const Q=ctx.window.NA22;oc('NA22 kartice',Q.kart.filter((i,n)=>!ID.has(i)||Q.kart.indexOf(i)!==n).join(),'');oc('NA22 scenariji',Q.scen.filter(i=>!SI.has(i)).join(),'')}oc('stub 2024',N.kart.includes('ospfstub')||N.scen.includes('ospfstub'),false)}
// 10a) konfiguracija 2027: vsak korak ima sekcijo za vrstico napredka, sekcije se ne ponovijo
ctx.window.TRACKS.find(t=>t.id==='t26').labs.forEach(l=>{checks++;const L=l.steps.map(s=>s.k).filter((k,i,a)=>k!==a[i-1]);if(L.some(k=>!k)||new Set(L).size!==L.length||L.length<2)fails.push(`${l.id}: sekcije napredka: ${L.join(', ')}`);if(process.env.NAL)console.log(l.id+': '+L.map(k=>k+' '+l.steps.filter(s=>s.k===k).length).join(' | '))})
// ponudnika (RTR-ISP) ne nastavljamo: nobena vaja, točka, izpis ali scenarij modula A nima korakov na njem
{checks++;const x=[...ctx.window.TRACKS.flatMap(t=>t.labs.filter(l=>l.steps.some(s=>/^RTR-ISP/.test(s[0]))).map(l=>l.id)),...ctx.window.NALOGA.DEVS.filter(d=>/ISP/.test(d)),...Object.keys(ctx.window.SHOW.izpisi).filter(d=>/ISP/.test(d))];for(const sc of ctx.window.SCENS)for(let sd=1;sd<=6;sd++)if(ctx.window.SCEN_GEN(sc,ctx.window.SCEN_P(seeded(sd),true)).tasks.some(t=>t.dev==='ISP'))x.push('scenarij '+sc.id);
 if(x.length)fails.push('RTR-ISP se nastavlja v: '+x.join(', '))}
// delitev scenarijev na routing in switching: vsaka tema v natanko eni skupini, v »switching« ni nalog na usmerjevalnikih in obratno
{const W=ctx.window;W.SCENS.forEach(sc=>{checks++;const P=W.SCEN_PODR.filter(p=>p[3].includes(sc.id));if(P.length!==1)return fails.push(`scenarij ${sc.id} je v ${P.length} področjih`);
  for(let sd=1;sd<=6;sd++){const out=W.SCEN_GEN(sc,W.SCEN_P(seeded(sd),true)),t=new Set(out.tasks.map(x=>out.topo.nodes.find(n=>n.id===x.dev).t));if(P[0][0]==='routing'&&(t.has('sw')||t.has('l3'))||P[0][0]==='switching'&&t.has('r')){fails.push(`scenarij ${sc.id} ima naloge zunaj področja ${P[0][1]}`);break}}});
 W.SCEN_PODR.forEach(p=>p[3].forEach(id=>{checks++;if(!W.SCENS.some(s=>s.id===id))fails.push('področje scenarijev: '+id+' ne obstaja')}))}
// »Dodatno« (ni bilo na poli 2024): vsi id-ji obstajajo
{const W=ctx.window,D=W.DODATNO,has=(n,A,B)=>A.forEach(x=>{checks++;if(!B.has(x))fails.push(`dodatno ${n}: ${x} ne obstaja`)}),l=W.TRACKS.flatMap(t=>t.labs);
 has('kartice',D.kart,new Set(W.CARDS.map(c=>c.id)));has('scenariji',D.scen,new Set(W.SCENS.map(s=>s.id)));has('vaje',D.vaje,new Set(l.map(x=>x.id)));has('sekcije',D.sek,new Set(l.flatMap(x=>x.steps.map(s=>s.k))));
 W.CARDS.forEach(c=>{checks++;if(D.teme.some(t=>t[0]===c.tema)!==D.kart.includes(c.id)||!W.TEME.some(t=>t[0]===c.tema))fails.push('dodatno: kartica '+c.id+' ima napačno temo '+c.tema)})}
// okrajšave kot na napravi: ena enolična črka velja, dvoumna ne; gesla ločijo velike in male črke
{const je=(raw,a,p)=>evaluate(raw,compile([p,'',a],'ios',p),true).state==='done',V='RTR-HQ-01',c=V+'(config)#',i=V+'(config-if)#',l=V+'(config-line)#';
 [['sh ip int b','show ip interface brief',V+'#'],['router b 65001','router bgp 65001',c],['switchport m access','switchport mode access',i],['ipv6 unicast-r','ipv6 unicast-routing',c]].forEach(([r,a,p])=>eq('okrajšava '+r,je(r,a,p),true));
 [['s ip int b','show ip interface brief',V+'#'],['i ospf 1 area 0','ip ospf 1 area 0',i],['router e WAN','router ospf WAN',c]].forEach(([r,a,p])=>eq('dvoumno '+r,je(r,a,p),false));
 eq('geslo prav',je('enable secret Skills@2027','enable secret Skills@2027',c),true);eq('geslo z malimi',je('enable secret supergeslo@2027','enable secret Skills@2027',c),false);
 eq('ukaz z velikimi',je('ENABLE SECRET Skills@2027','enable secret Skills@2027',c),true)}
// tehnologije s pole 2024 niso med dodatnimi: OSPF, EIGRP, BGP, HSRP, DHCP, NTP …; vsaka kartica iz TEME24 obstaja in je v svoji temi
{const W=ctx.window,D=W.DODATNO,cs=id=>W.CARDS.find(c=>c.id===id);
 W.TEME24.forEach(([id,,k])=>k.split(' ').forEach(x=>{checks++;if(!cs(x)||cs(x).tema!==id||D.kart.includes(x))fails.push(`pola 2024: kartica ${x} ni v temi ${id}`)}));
 ['usm','d-ospf','d-eb','d-dhcp','bfd','wan','l3'].forEach(t=>{checks++;if(D.teme.some(x=>x[0]===t)||!W.TEME.some(x=>x[0]===t))fails.push('pola 2024: tema '+t+' je med dodatnimi')});
 checks++;if(new Set(W.TEME.map(t=>t[0])).size!==W.TEME.length)fails.push('igra: tema se ponovi')}
// naslovi v tabeli namesto na sliki: slika nima nobenega naslova IP, vsak naslov vmesnika iz rešitve je v tabeli naslovov ali v tabeli scenarija
{const W=ctx.window;for(const sc of W.SCENS)for(let sd=1;sd<=20;sd++){checks++;const o=W.SCEN_GEN(sc,W.SCEN_P(seeded(sd),true)),x=W.TOPO_TAB(o.topo),id=`tabela ${sc.id}#${sd}`;
  const oz=[...x.topo.nodes.flatMap(n=>n.sub||[]),...x.topo.links.flatMap(l=>[l.la,l.lb,l.mid].filter(Boolean))].filter(t=>/\d+\.\d+\.\d+\.\d+|(^| )\.\d+$|::/.test(t));if(oz.length)fails.push(`${id}: na sliki je ostalo »${oz.join('«, »')}«`);
  const R=x.tab.flatMap(d=>d.rows.map(r=>[d.dev,...r]));R.forEach(r=>{if(!/^((\d+\.){3}\d+(\/\d+)?|[0-9a-f:]+\/\d+)$/.test(r[2])||(r[2][0]!=='.'&&/undefined|null/.test(r.join())))fails.push(`${id}: vrstica ${r.join(' | ')}`)});
  const vse=R.map(r=>r[0]+' '+r[2].split('/')[0]),leg=JSON.stringify(o.topo.legend||[]);
  o.tasks.forEach(t=>t.steps.forEach(st=>{const m=/^ip(?:v6)? address (\S+)/.exec(ansOf0(st));if(!m||/mon-erspan/.test(st[0]))return;/* cilj seje ERSPAN ni naslov vmesnika */const ip=m[1].split('/')[0];if(!vse.includes(t.dev+' '+ip)&&!leg.includes(ip)&&!(leg.includes(ip.replace(/\d+$/,''))&&leg.includes('"'+ip.match(/\.\d+$/)[0]+'"')))fails.push(`${id}: naslov ${t.dev} ${ip} ni v tabeli`)}));
  const H=W.SCEN_HARD(sc,o);[H.goal,...o.tasks.map(t=>t.req),o.note].forEach(t=>{const y=W.TAB_TXT(t);if(/naslov[^.;:]{0,60} s slike|omrežja s slike|router-id s slike/.test(y)&&!/območj/.test(y.split('s slike')[0].slice(-30)))fails.push(`${id}: »${y.slice(0,140)}« kaže na sliko`)})}}
// prenos napredka po vrinjenih ukazih BFD: opravljeni koraki ostanejo isti ukazi, manjkajo samo novi
{const i=app.indexOf('const BFD_NOVI='),j=app.indexOf('function vajeSeli(',i),seli=new Function('ansOf',app.slice(i,j)+';return{vajaSeli,BFD_VAJE,BFD_NOVI}')(ansOf0),L=ctx.window.TRACKS.flatMap(t=>t.labs);
 for(const id of seli.BFD_VAJE){checks++;const S=L.find(l=>l.id===id).steps,A=S.map(ansOf0),stari=A.filter(a=>!seli.BFD_NOVI.test(a)),k=stari.length;if(k===A.length){fails.push(`${id}: ni korakov BFD`);continue}
  const o=seli.vajaSeli({best:0,n:k,at:9,cur:{done:[0,k-1],res:[1],bad:[k-1]}},S);
  if(o.n!==A.length||A[o.cur.done[1]]!==stari[k-1]||o.cur.res[0]!==1||o.cur.bad[0]!==o.cur.done[1])fails.push(`${id}: prenos napol rešene vaje`);
  const c=seli.vajaSeli({best:k,n:k,at:k},S);if(c.cur.done.length!==k||A.some((a,i)=>seli.BFD_NOVI.test(a)===c.cur.done.includes(i)))fails.push(`${id}: prenos rešene vaje`);
  if(seli.vajaSeli(o,S)!==o)fails.push(`${id}: prenos ni enkraten`)}}
// namig in rešitev: kateri ukaz je uporabnik poskušal vpisati
{const it=(a,ctx)=>({a,ctx,c:compile(['R1(config)#','',a],'ios','R1(config)#')}),g='interface gigabitethernet0/0',L=[it('hostname R1',''),it('ip domain name skills.local',''),it('interface GigabitEthernet0/1',''),it('ip address 10.0.0.1 255.255.255.252',g),it('no shutdown',g),it('ip ospf cost 200',g),it('ip address 10.0.0.5 255.255.255.252','interface gigabitethernet0/1'),
  it('network 10.0.0.0 0.0.0.3 area 0','router ospf 1'),it('network 172.16.5.0 0.0.0.255 area 1','router ospf 1'),it('passive-interface GigabitEthernet0/2','router ospf 1')],q=(raw,pot,exp)=>{const r=ciljUkaz(raw,L,pot);eq('cilj »'+raw+'«',r&&r.a+'@'+r.ctx,exp)};
 q('ip addr',g,'ip address 10.0.0.1 255.255.255.252@'+g);q('ip addr 10.0.0.9 255.255.255.0',g,'ip address 10.0.0.1 255.255.255.252@'+g);q('ip addr 10.0.0.5 255.255.0.0','interface gigabitethernet0/1','ip address 10.0.0.5 255.255.255.252@interface gigabitethernet0/1');
 q('network 172.16.5.0 0.0.0.3 area 0','router ospf 1','network 172.16.5.0 0.0.0.255 area 1@router ospf 1');q('netwrok 10.0.0.0 0.0.0.3 area 0','router ospf 1','network 10.0.0.0 0.0.0.3 area 0@router ospf 1');q('ip domain skils.local','','ip domain name skills.local@');q('int gi0/7',g,'interface GigabitEthernet0/1@');q('blabla',g,null)}
// ekstremni način: vtipkana celotna rešitev da 100 % brez odvečnih ukazov, poziv je enak kot v koraku; prazen vnos 0
if(PRVI){const W=ctx.window,vnesi=(L,t='r')=>{const s=simNova(t);L.forEach(x=>simVnos(s,x));return s};
 for(const sc of W.SCENS)for(let sd=1;sd<=6;sd++){const out=W.SCEN_GEN(sc,W.SCEN_P(seeded(sd),true)),H=W.SCEN_HARD(sc,out),S={};
  for(const d of H.devs){const M=examModel(d.steps),id=`ekstrem ${sc.id}#${sd} ${d.dev}`,s=simNova(d.t);checks++;simVnos(s,'conf t');
   d.steps.forEach(st=>{const a=ansOf0(st),ex=!/\(/.test(st[0]);if(/^(end$|show |ping )/.test(a))return;if(ex){simVnos(s,'end');simVnos(s,a);simVnos(s,'conf t');return}simVnos(s,a)});
   const r=simOceni(M,s.log);if(r.ok!==r.n)fails.push(`${id}: ${r.ok}/${r.n}: ${r.rows.filter(x=>!x.ok).map(x=>ansOf0(x.it.s)+(x.zakaj?` (${x.zakaj})`:'')).slice(0,4).join(' | ')}`);
   if(r.extra.length)fails.push(`${id}: odveč ${r.extra.map(x=>x.e.x.join('>')+' » '+x.e.c).slice(0,4).join(' | ')}`);
   if(simOceni(M,[]).ok!==0)fails.push(id+': prazen vnos ni 0');
   S[d.dev]=s.log}
  const N=mrScen(out,d=>S[d],d=>S[d]);H.devs.forEach(d=>{const r=mrUkaz(N,d.dev,'show run',{});if(r.k!=='out'||!r.t.includes('hostname '+d.dev))fails.push(`ekstrem ${sc.id}#${sd} ${d.dev}: show run brez imena`)})}
 // shranjevanje konfiguracije je pogoj na vsaki napravi in velja samo, če je shranjeno vse
 {const ZS=/^(write memory|copy running-config startup-config|write)$/;
  for(const sc of W.SCENS)for(const t27 of [false,true]){const p=W.SCEN_P(seeded(5),true);p.t27=t27;const o=W.SCEN_GEN(sc,p),H=W.SCEN_HARD(sc,o),Z={};checks++;o.tasks.forEach(t=>t.steps.forEach(x=>{if(ZS.test(ansOf0(x)))Z[t.dev]=(Z[t.dev]||0)+1}));
   const K=[...new Set(o.tasks.filter(t=>t.steps.some(x=>/\(config/.test(x[0]))).map(t=>t.dev))];if(K.some(d=>Z[d]!==1)||Object.keys(Z).length!==K.length)fails.push(`shranjevanje ${sc.id}${t27?'@27':''}: ${JSON.stringify(Z)}`);
   H.devs.forEach(d=>{const n=d.steps.filter(x=>ZS.test(ansOf0(x))).length;if(n!==1||!ZS.test(ansOf0(d.steps[d.steps.length-1]))||d.nal.length!==d.steps.length)fails.push(`shranjevanje ${sc.id} ${d.dev}: ${n}`)});
   if(!W.NAVODILA(H).some(r=>r.L.some(x=>x.k==='SHR')))fails.push('shranjevanje '+sc.id+': ni v navodilih')}
  const d='R1',M=examModel([[d+'(config)#','','hostname R1'],[d+'(config)#','','ip routing'],[d+'#','',['write memory','copy running-config startup-config','write']]]),oc=L=>{const s=simNova('r');L.forEach(x=>simVnos(s,x));const a=simOceni(M,s.log),b=simOceni(M,s.log,mrShr(s));if(a.ok!==b.ok)fails.push('shranjevanje: dnevnik '+a.ok+', naprava '+b.ok+' '+L);return b.ok+(b.extra.length?' odveč':'')+(b.rows.some(x=>x.zakaj)?' zakaj':'')},je=(L,e)=>{checks++;const r=oc(L);if(r!==e)fails.push(`shranjevanje ${L.join(', ')}: ${r} (pričakoval ${e})`)};
  je(['conf t','hostname R1','ip routing','end','wr'],'3');je(['conf t','hostname R1','ip routing','do wr'],'3');je(['conf t','hostname R1','ip routing','do copy run start'],'3');je(['conf t','hostname R1','ip routing'],'2');je(['conf t','hostname R1','do wr','ip routing'],'2 zakaj');je(['conf t','hostname R1','do wr','ip routing','do wr'],'3');je(['wr'],'0');
  const X=(L,e)=>{checks++;const st={lvl:'exec',path:'',done:new Set()},r=L.map(x=>examInput(M,st,x).k).join();if(r!==e)fails.push(`shranjevanje izpit ${L}: ${r}`)};X(['wr'],'ok');X(['conf t','do wr','do wr','do sh run'],'nav,ok,again,neutral')}
 for(const sc of W.SCENS){const H=W.SCEN_HARD(sc,W.SCEN_GEN(sc,W.SCEN_P(seeded(3),true)));for(const d of H.devs){const s=simNova(d.t);simVnos(s,'conf t');d.steps.forEach((st,i)=>{const a=ansOf0(st),nx=d.steps[i+1];if(/^(end$|show |ping |write( |$))/.test(a)||!/\(/.test(st[0]))return;simVnos(s,a);checks++;
   if(nx&&/\((config-|dhcp|cfg|ipsec)/.test(nx[0])&&!/^(interface|router|line|vlan|ip |key chain|crypto|spanning-tree|ipv6|vtp|ntp|username|service|enable|access-list|aaa|logging|errdisable|monitor|banner|snmp|control-plane$)/.test(ansOf0(nx))){const m=t=>(t.match(/\(([^)]+)\)/)||[])[1];if(m(simPoziv(s))!==m(nx[0]))fails.push(`ekstrem poziv ${sc.id}: po »${a}« ${simPoziv(s)}, korak ima ${nx[0]}`)}})}}
 // enakovredne rešitve, napake, okrajšave in »no«
 const K=[['R1(config)#','','interface GigabitEthernet0/0'],['R1(config-if)#','','ip address 10.0.0.1 255.255.255.252'],['R1(config-if)#','','no shutdown'],['R1(config-if)#','','interface GigabitEthernet0/1'],['R1(config-if)#','','ip address 192.168.5.1 255.255.255.0'],['R1(config-if)#','','no shutdown'],
  ['R1(config)#','','router ospf 1'],['R1(config-router)#','',['network 10.0.0.0 0.0.0.3 area 0','network 10.0.0.1 0.0.0.0 area 0']],['R1(config-router)#','',['network 192.168.5.0 0.0.0.255 area 0','network 192.168.5.1 0.0.0.0 area 0']],['R1(config-router)#','','passive-interface GigabitEthernet0/1'],['R1(config)#','','interface GigabitEthernet0/0'],['R1(config-if)#','','ip ospf bfd']],M=examModel(K);
 const oc=(n,L,ok,ex)=>{checks++;const r=simOceni(M,vnesi(['conf t',...L]).log);if(r.ok!==ok||r.extra.length!==ex)fails.push(`ekstrem ${n}: ${r.ok}/${r.n}, odveč ${r.extra.length} (pričakoval ${ok}, ${ex}): ${r.rows.filter(x=>!x.ok).map(x=>ansOf0(x.it.s)).join(' | ')} // ${r.extra.map(x=>x.e.c).join(' | ')}`);return r};
 const nas=['int g0/0','ip add 10.0.0.1 255.255.255.252','no sh','int gi 0/1','ip addr 192.168.5.1 255.255.255.0','no shut'];
 oc('okrajšave',[...nas,'router ospf 1','net 10.0.0.0 0.0.0.3 area 0','network 192.168.5.1 0.0.0.0 area 0','passive g0/1','int g0/0','ip ospf bfd'],8,0);
 oc('ospf na vmesniku',[...nas,'ip ospf 1 area 0','int g0/0','ip ospf 1 area 0','router ospf 1','passive-interface default','no passive-interface g0/0','bfd all-interfaces'],8,0);
 oc('širši network',[...nas,'router ospf 1','network 0.0.0.0 255.255.255.255 area 0','passive-interface g0/1','bfd all-int'],8,0);
 oc('obseg in no',['int range g0/0-1','no shutdown','int g0/0','ip address 10.0.0.9 255.255.255.0','ip address 10.0.0.1 255.255.255.252','int g0/1','ip address 1.1.1.1 255.0.0.0','no ip address','ip address 192.168.5.1 255.255.255.0'],4,0);
 {const r=oc('napačna vrednost',[...nas,'router ospf 1','network 10.0.0.0 0.0.0.255 area 1'],4,1);if(!r.rows.some(x=>x.e&&/area 1$/.test(x.e.c)))fails.push('ekstrem: napačen network ni pripisan')}
 oc('napačen način',['ip address 10.0.0.1 255.255.255.252'],0,0);
 checks++;if(simClani('interface range g1/0/1 - 2, g1/0/5').join()!=='interface gigabitethernet1/0/1,interface gigabitethernet1/0/2,interface gigabitethernet1/0/5')fails.push('ekstrem obseg: '+simClani('interface range g1/0/1 - 2, g1/0/5').join())}
// dnevnik: roki ponovitve, niz dni, združevanje naprav (iste številke se ne podvojijo), koledar čez mesec in uro
{const u=(t,n,ok)=>({t:{[t]:[n,ok]},a:{}}),N={d:{'2026-12-20':{a:u('OSPF',10,9)},'2026-12-22':{a:u('OSPF',10,10),b:{t:{BGP:[4,1]},a:{'Izpit: OSPF':1}}},'2026-12-23':{a:u('NAT',6,2)}}},dn='2026-12-24',t=(x,S)=>dnevTema(N,S||{},x,dn);
 eq('dan',JSON.stringify([danPlus('2026-12-31',1),danPlus('2027-03-01',-1),danPlus('2026-03-28',2),danRaz('2026-10-24','2026-10-27')]),JSON.stringify(['2027-01-01','2027-02-28','2026-03-30',3]));
 eq('ospf sveze',t('OSPF').s+t('OSPF').cez,'sveze5');eq('bgp zamuja',t('BGP').s+t('BGP').cez,'zdaj-1');eq('nat danes',t('NAT').s+t('NAT').cez,'zdaj0');eq('nic',t('ACL').s,'nic');
 eq('statistika odloča',dnevTema(N,{t:{OSPF:{n:20,ok:4,r:'00000000010001000100'}}},'OSPF',dn).s,'zdaj');eq('pred dnevnikom',dnevTema(N,{t:{ACL:{n:9,ok:9,r:'111111111'}}},'ACL',dn).s,'zdaj');
 eq('vodeno ne šteje kot znanje',dnevTema(N,{t:{OSPF:{n:20,ok:20,r:'1'.repeat(20)}}},'OSPF',dn).r,.84);eq('sam odloča',dnevTema(N,{t:{OSPF:{n:20,ok:20,r:'1'.repeat(20),s:'100'}}},'OSPF',dn).s,'zdaj');
 eq('niz',dnevNiz(N,dn),2);eq('niz prekinjen',dnevNiz(N,'2026-12-26'),0);
 const A={d:{x:{a:u('OSPF',5,3)}}},B={d:{x:{a:u('OSPF',9,6),b:u('OSPF',2,2)},y:{b:u('NAT',1,1)}}},M=dnevMerge(A,B);eq('merge dnevnik',JSON.stringify([dnevDan(M,'x').t.OSPF,dnevDan(dnevMerge(M,M),'x').t.OSPF,Object.keys(M.d).length]),JSON.stringify([[11,8],[11,8],2]));
 eq('mergeData dnevnik',JSON.stringify(dnevDan(JSON.parse(mergeData({'ssk-dnevnik':JSON.stringify(A)},{'ssk-dnevnik':JSON.stringify(B)})['ssk-dnevnik']),'x').t.OSPF),'[11,8]');
 // količina: vodeni ukazi in čas se prištejejo, združevanje jih ne podvoji, obdobja pokrijejo vse dni brez prekrivanja, premor nad 2 min ne šteje
 const O={d:{'2026-12-21':{a:{...u('OSPF',10,9),v:5,s:600}},'2026-12-24':{a:{...u('NAT',4,4),s:60},b:{t:{},a:{},v:3,s:30}},'2026-11-30':{a:u('BGP',7,7)}}},J=JSON.stringify;
 eq('dan vol',J([dnevDan(O,dn).vol,dnevDan(O,dn).s,dnevDan(O,dn).n]),'[7,90,4]');eq('teden vol',J(dnevVsota(O,'2026-12-21',dn)),J({vol:22,s:690,dni:2}));
 eq('merge količina',J(['v','s'].map(i=>dnevDan(dnevMerge(O,JSON.parse(J(O))),'2026-12-21')[i])),'[5,600]');
 for(const e of['d','t','m']){const L=dnevObseg(O,dn,e);eq('obseg '+e,J([L.length,L.reduce((a,x)=>a+x.vol,0),L.every((x,i)=>!i||x.od===danPlus(L[i-1].dk,1))]),J([e==='d'?30:12,29,true]))}
 eq('teden od ponedeljka',J(dnevObseg(O,'2027-01-03','t').slice(-1).map(x=>[x.od,x.dk])[0]),'["2026-12-28","2027-01-03"]');eq('mesec čez leto',dnevObseg(O,'2027-01-31','m')[0].od,'2026-02-01');
 const C={zad:0,ms:0};[1e6,1030000,1100000,1300000,1310000].forEach(z=>dnevKorak(C,z));eq('čas dela',C.ms,110000);eq('ime časa',J([0,20,300,3600,5000].map(casIme)),J(['0 min','< 1 min','5 min','1 h','1 h 23 min']))}
// Packet Tracer: shranjena naloga (JSON) da iste zahteve in rešitev, ista številka isto nalogo; združevanje naprav: velja novejša sprememba, izbrisana se ne vrne
{const W=ctx.window,J=JSON.stringify,PTS=W.SCENS.filter(s=>!W.NOVE[s.id]),/* novih tem PT ne podpira, zato jih ne ponudi */g=(sc,sd)=>{const p=W.SCEN_P(seeded(sd),true);p.pt=true;return W.SCEN_GEN(sc,p)};
 for(const sc of PTS)for(let sd=1;sd<=20;sd++){checks++;const o=g(sc,sd),j=J(o);if(J(g(sc,sd))!==j||J(W.SCEN_HARD(sc,JSON.parse(j)))!==J(W.SCEN_HARD(sc,o)))fails.push(`pt ${sc.id}#${sd}: shranjena naloga ni enaka`)}
 const x=mergeData({'ssk-pt':J({a:{m:5,done:5},b:{m:9,x:1},c:{m:1}})},{'ssk-pt':J({a:{m:3,done:0},b:{m:2},d:{m:1}}),'ssk-ptn-b':'[]','ssk-ptn-d':'[1]'}),p=JSON.parse(x['ssk-pt']);checks++;
 if(!p.a.done||!p.b.x||!p.c||!p.d||'ssk-ptn-b' in x||x['ssk-ptn-d']!=='[1]')fails.push('pt merge: '+J(x))}
// Packet Tracer: namigi (besedilo vsakega koraka) in naslovi računalnikov (maska, prehod v istem omrežju, prehod ni naslov računalnika)
{const W=ctx.window,q=s=>s.split('.').reduce((a,b)=>a*256+ +b,0);
 for(const sc of W.SCENS.filter(s=>!W.NOVE[s.id]))for(let sd=1;sd<=60;sd++){const p=W.SCEN_P(seeded(sd),true);p.pt=true;const o=W.SCEN_GEN(sc,p),nm=`pt ${sc.id}#${sd}`,H=ptHosts(o),ips=H.map(h=>h[1].replace('npr. ','')).filter(x=>/^\d/.test(x));checks++;
  if(o.tasks.some(t=>t.steps.some(s=>!s[1])))fails.push(nm+': korak brez besedila');if(new Set(ips).size!==ips.length)fails.push(nm+': podvojen naslov '+ips);
  o.topo.nodes.filter(d=>/pc|srv/.test(d.t)&&d.sub).forEach(d=>{if(!H.some(h=>h[0]===d.id))fails.push(nm+': ni naslova za '+d.id)});
  H.forEach(([d,i,m,g])=>{if(/^samodejno|^ni /.test(g))return;const a=i.replace('npr. ',''),z=2**32-q(m);if(!/^255/.test(m)||Math.floor(q(a)/z)!==Math.floor(q(g)/z)||a===g||q(a)%z===0||q(a)%z===z-1)fails.push(`${nm}: ${d} ${i} ${m} prehod ${g}`)})}}
// 10b) naloga 2027 (po navodilih): vsak ukaz spada k eni točki, vsaka točka je rešljiva na vsaki napravi, vrednosti so v navodilih ali tabelah
{const NA=ctx.window.NALOGA,IDS=new Set(NA.tocke.map(t=>t.id)),free=new Set();
 for(const d of NA.DEVS){const {M,steps}=nalogaDev(d),K=new Set(M.items.map(it=>ansOf0(it.s)));
  steps.forEach(s=>{checks++;const a=ansOf0(s);if(!K.has(a)&&!/^(end|exit|exit-\S+|configure terminal|(do )?show .*|write memory)$/.test(a))fails.push(`naloga ${d}: ukaz »${a}« ni v modelu`)});
  M.items.forEach(it=>{checks++;if(it.pid===null||it.pid&&!IDS.has(it.pid))fails.push(`naloga ${d}: ukaz »${ansOf0(it.s)}« (${it.ctx}) nima točke`);if(!explain(ansOf0(it.s),'ios'))noEx.push(ansOf0(it.s))})}
 for(const t of NA.tocke){const L=nalogaDevs(t.id);if(!L.length)fails.push(`naloga ${t.id}: brez naprav`);(t.tab||[]).forEach(k=>{if(!NA.TAB[k])fails.push(`naloga ${t.id}: ni tabele ${k}`)});
  if(t.enako){const S=new Set(L.map(d=>[...nalogaNeed(d,t.id)].map(it=>ansOf0(it.s)).join('|')));if(S.size!==1||(t.s.n===1&&L.length!==NA.DEVS.length))fails.push(`naloga ${t.id}: ni enaka na vseh napravah`)}
  const TXT=(t.p+' '+(t.z||[]).join(' ')+' '+(t.tab||[]).map(k=>NA.TAB[k][1].flat().join(' ')).join(' ')).toLowerCase();
  for(const d of L){const {M}=nalogaDev(d),need=nalogaNeed(d,t.id),all=needSteps(M,need),its=M.items.filter(it=>all.includes(it.s));checks++;
   for(const order of [its,[...its].sort((a,b)=>(b.ctx||b.path||'').split('>')[0].localeCompare((a.ctx||a.path||'').split('>')[0]))]){
    const st={lvl:'exec',path:'',done:new Set(),need};let bad=null;
    for(const it of order){if(it.ctx==='#'){st.lvl='exec';st.path=''}else if(st.lvl==='exec')examInput(M,st,'configure terminal');
     if(it.ctx&&it.ctx!=='#'&&st.path!==it.ctx){st.path='';let p='';for(const g of it.ctx.split('>')){p=p?p+'>'+g:g;const o=M.items.find(x=>x.path===p);examInput(M,st,ansOf0(o.s))}}
     const r=examInput(M,st,ansOf0(it.s));if(r.k==='bad')bad=ansOf0(it.s)}
    if(bad||[...need].some(it=>!st.done.has(it)))fails.push(`naloga ${t.id} ${d}: ni rešljiva (${bad||'manjkajo ukazi'})`)}
   // vrednosti, ki jih besedilo ali tabele točke ne povedo (naslovi, imena, številke)
   [...need].forEach(it=>ansOf0(it.s).split(' ').forEach(w=>{if(/[\d_@!]|^[A-Z]{2}/.test(w)&&!TXT.includes(w.toLowerCase().replace(/^gigabitethernet/,'gi')))free.add(`${t.id}: ${w}  (${ansOf0(it.s)})`)}))}}
 if(process.env.NAL)console.log([...free].join('\n'));
 console.log(`naloga 2027: ${NA.tocke.length} točk`)}

// 10c) show: izpisi, kviz in simulacija running-config
{const S=ctx.window.SHOW,ids=new Set();
 for(const [d,L] of Object.entries(S.izpisi)){const outs=Object.fromEntries(L.flatMap(x=>x.c.map(c=>[c,x.o])));L.forEach(x=>{checks++;if(!x.q||!x.w||!x.o||!x.t)fails.push(`show ${d} ${x.c[0]}: manjka q/w/o/t`);x.c.forEach(c=>{const r=showExec(c,outs,'');if(r.k!=='out'||!x.c.includes(r.key))fails.push(`show ${d}: »${c}« ne vrne svojega izpisa`)});
   if(x.o.split('\n').some(l=>l.length>112))fails.push(`show ${d} ${x.c[0]}: predolga vrstica`)})}
 for(const x of S.napake){const nm='napaka '+x.id;checks++;if(ids.has(x.id))fails.push(nm+': podvojen id');ids.add(x.id);
  if(new Set(x.v).size!==4||!x.why||!x.fix.length||!Object.keys(x.o).length)fails.push(nm+': manjkajo možnosti, razlaga, popravek ali izpis');
  if(!nalogaDevs(x.pid).includes(x.dev))fails.push(`${nm}: točka ${x.pid} ne velja za ${x.dev}`);
  let a,b;try{a=showRun(x.dev);b=showRun(x.dev,x.mut)}catch(e){fails.push(nm+': '+e.message);continue}
  if(x.mut.length?a===b:a!==b)fails.push(nm+': sprememba se v running-config ne vidi');
  Object.keys(x.o).forEach(c=>{if(showExec(c,x.o,b).k!=='out')fails.push(`${nm}: »${c}« ne vrne izpisa`)});
  if(process.env.SHOW)console.log('\n== '+x.id+' '+x.dev+'\n'+b.split('\n').filter(l=>!a.split('\n').includes(l)).join('\n'))}
 const run=showRun('RTR-HQ-01'),q=(c,re)=>{checks++;const r=showExec(c,{},run);if(!re.test(r.t))fails.push(`show »${c}«: ${r.k} ${r.t.slice(0,200)}`)};
 q('sh run | s router ospf',/^router ospf 1\n router-id 10\.255\.0\.11\n/);q('show running-config interface gi0/1/0',/interface GigabitEthernet0\/1\/0\n description RTR-ISP\n ip address 203\.0\.113\.2 255\.255\.255\.252/);
 q('sh run | i ^ntp',/^ntp master 1\nntp source Loopback0\nntp peer 10\.255\.0\.12$/);q('sh run | count ^interface',/= 6$/);q('conf t',/samo gledaš/);q('sh blabla',/Invalid/);q('show ip ospf',/pripravljen|Incomplete/);
 if(/SuperGeslo|undefined/.test(run))fails.push('show running-config izpiše nešifrirano geslo ali undefined');
 if(process.env.SHOW)console.log(run)}
// 11) zbirka ukazov: vsak ukaz je sprejet, med tipkanjem ni rdeč, naloga pove vrednosti; vse vrstice plonk listkov so v zbirki
// Ukazi na pamet gredo po istem vrstnem redu kot Kako deluje (zahteva uporabnika)
if(PRVI){const C=cmdCat().filter(x=>x.g==='Cisco'),TM=[...new Set(C.map(x=>x.t))],PT=ctx.window.POTEK,POT=vm.runInContext('CAT_POT',ctx),ok=(n,a)=>{checks++;if(!a)fails.push('zbirka: '+n)};
  ok('teme niso skupaj',TM.length===C.filter((x,i)=>!i||C[i-1].t!==x.t).length);ok('teme brez postopka: '+TM.filter(t=>!POT.some(p=>p[0]===t)),TM.every(t=>POT.some(p=>p[0]===t)));
  ok('neznan postopek',POT.every(p=>p[1].every(q=>PT[q])));const vP=new Set(POT.flatMap(p=>p[1]));ok('postopki brez teme: '+Object.keys(PT).filter(q=>!vP.has(q)),Object.keys(PT).every(q=>vP.has(q)));
  const PARI={'OSPF':[/^router ospf/,/^router-id/,/^passive-interface default/,/^no passive-interface/,/^ip ospf \d+ area/,/^ip ospf network/,/^default-information originate$/,/^bfd interval/,/^ip ospf bfd/,/^key chain/,/^key 1/,/^key-string/,/^ip ospf authentication key-chain/],
    'GRE in IPsec':[/^interface Tunnel/i,/^tunnel source/,/^tunnel destination/,/^crypto ikev2 proposal/,/^encryption/,/^crypto ikev2 policy/,/^crypto ikev2 keyring/,/^peer/,/^pre-shared-key/,/^crypto ikev2 profile/,/^crypto ipsec transform/,/^crypto ipsec profile/,/^tunnel protection/,/^ip nhrp network-id/],
    'EIGRP':[/^router eigrp WAN/,/^address-family/,/^eigrp router-id/,/^network /,/^af-interface default/,/^no passive-interface$/,/^summary-address/,/^topology base/,/^no summary-address/],'BGP':[/^router bgp/,/^bgp router-id/,/remote-as/,/^network .* mask/],
    'EtherChannel':[/^shutdown$/,/^channel-group/,/^interface port-channel/i,/^no shutdown$/,/^no channel-group/],'VLAN, trunk in VTP':[/^vlan \d/,/^name /,/^interface Gig/,/^switchport mode access/,/^switchport mode trunk/,/^vtp domain/,/^vtp version/,/^vtp password/,/^vtp mode/,/^vtp primary/],
    'HSRP in VRRP':[/^standby version/,/^standby \d+ ip /,/^standby \d+ priority/,/^standby \d+ preempt/,/^standby \d+ authentication/,/^vrrp/],'NAT':[/^ip nat inside$/,/^ip nat outside$/,/^ip nat inside source list/],'Router-on-a-stick':[/^interface/,/^encapsulation/],
    'Osnove in dostop':[/^configure/,/^hostname/,/^enable secret/,/^username netadmin/,/^ip domain name/,/^crypto key/,/^ip ssh version/,/^line vty 0 4/,/^line console/,/^banner/,/^aaa new-model/],'Statično usmerjanje':[/^ip route 0\.0\.0\.0/,/^ip sla 1/,/^icmp-echo/,/^frequency/,/^ip sla schedule/,/^no ip route/]};
  for(const t in PARI){const A=C.filter(x=>x.t===t).map(x=>x.a);let z=-1;PARI[t].forEach(r=>{const i=A.findIndex(a=>r.test(a));ok(`${t}: ${r} ni za ${A[z]}`,i>z);z=i})}
  const hw=[...read('app.js').match(/const HOWS=(\[\[.*?\]\]\]);/)[1].matchAll(/'([a-z0-9]+)'/g)].map(m=>m[1]),an=eval('({'+/const TOPIC_ANIM=\{([\s\S]*?)\};/.exec(read('app.js'))[1]+'})');
  const ur=['ssh','ip','vlan','stp','etherchannel','static','ospf','eigrp','bgp','hsrp','dhcp','nat','qos','acl','zbf','gre'],mt=ur.map(q=>POT.findIndex(p=>an[p[0]]===q));ok('vrstni red tem ni kot v Kako deluje',mt.every((x,i)=>x>=0&&(!i||x>mt[i-1]))&&ur.every((q,i)=>!i||hw.indexOf(q)>hw.indexOf(ur[i-1])))}
if(PRVI){const CAT=cmdCat(),keys=new Set(),nd=w=>w.replace(/^do /,''),W=new Set(CAT.map(x=>x.m+'|'+nd(exWords(x.a,x.m).flat().join(' ')))),KC=CAT.map(x=>compile(x.s,x.m,x.s[0])),KK=new Set(CAT.map(x=>x.key));
 // v isti temi ni dveh enakih zahtev in ne istega ukaza v dveh zapisih (zahteva uporabnika)
 {const Z=new Set();CAT.forEach(x=>{const z=[x.g,x.t,x.s[0].replace(/^[^(#>]+/,''),x.s[1]].join('|');if(Z.has(z))fails.push('ukazi: dvakrat ista zahteva »'+x.s[1]+'« ('+x.a+')');Z.add(z);if(x.m==='ios'&&kanKey(x.key)!==x.key)fails.push('kanKey ni stabilen: '+x.key)})}

 CAT.forEach((x,i)=>{const nm='ukazi/'+x.t+': '+x.a;checks++;
  if(keys.has(x.key))fails.push(nm+': podvojen ključ');keys.add(x.key);
  if(!x.t||!x.s[1])fails.push(nm+': manjka tema ali naloga');
  if(evaluate(x.a,KC[i],true).state!=='done')fails.push(nm+': odgovor ni sprejet');
  for(let n=1;n<=x.a.length;n++)if(evaluate(x.a.slice(0,n),KC[i],false).state==='bad'){fails.push(nm+': začetek »'+x.a.slice(0,n)+'« je rdeč');break}});
 // sestavni deli datotek (oklepaji, večvrstični docker) in vrstice, ki niso ukazi
 const SKIP=/^([{}();\]]+|\[.*\]|options \{|server \{|location \/ \{|(lin-proxy01|lin-zbx01|lab-client) +IN A .*|-[ep] .*|docker run .*\\|pvs; vgs; lvs|(DSW|ASW|RTR)\S* +(Gi|\().*|ipconfig \/renew .*|mariadb -h .*)$/;
 // vrstica je v zbirki, če je zbirka ima (vzorec ali ukaz) ali če je korak iste vaje (isti vzorec z drugimi vrednostmi je v zbirki samo enkrat)
 const chk=(src,txt,mode,lab)=>{const LK=lab?lab.steps.map(x=>compile(x,x[4]||mode,x[0])):[];txt.split(/\r?\n/).map(r=>r.trim()).filter(r=>r&&!/^[!#]/.test(r)).forEach(r=>{const c=r.replace(/\s+[!#] .*$/,'');checks++;
  if(SKIP.test(c)||W.has(mode+'|'+nd(exWords(c,mode).flat().join(' ')))||mode==='ios'&&KK.has(kanKey('ios||'+nd(exWords(c,mode).flat().join(' '))))||LK.some(k=>evaluate(c,k,true).state==='done'))return;
  if(!CAT.some((x,i)=>(x.m===mode||mode==='sh'&&x.g==='Linux')&&evaluate(c,KC[i],true).state==='done'))fails.push('v zbirki ukazov (data-ukazi.js) manjka: '+c+' ('+src+')')});}
 ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>{const m=l.mode||t.mode;chk(l.id,l.ref,m,l);chk(l.id,l.verify.join('\n'),m,l)}));
 ctx.window.PRIP.forEach(p=>p.deli.forEach(d=>d.koda&&chk('prip/'+p.id,d.koda,'ios')));
 ctx.window.ANIM.forEach(a=>a.cmds.forEach(c=>chk('anim/'+a.id,c.c,'ios')));
 // rdeča pika: vsak ukaz, ki ga lahko označiš v terminalu, je v zbirki (sicer ga seznam označenih ne bi pokazal)
 {const no=new Map(),chk2=(SS,m,id)=>SS.forEach((s,i)=>{checks++;const k=cmdKey(SS,i,s[4]||m);if(!keys.has(k))no.set(k,id);const c=[].concat(s[2])[0],x=(s[4]||m)==='ios'&&/^(do )?show /.test(c)&&explain(c,'ios');if(x!==false&&(!x||/^(do )?show$/.test(x.k)))fails.push(`»${c}« nima svoje razlage (${id})`)});
  // Packet Tracer: pika ob koraku namiga
  for(const sc of ctx.window.SCENS.filter(s=>!ctx.window.NOVE[s.id]))for(let sd=1;sd<=60;sd++){const p=ctx.window.SCEN_P(seeded(sd),true);p.pt=true;const o=ctx.window.SCEN_GEN(sc,p);o.tasks.forEach(t=>chk2(t.steps,'ios','pt '+sc.id));chk2(ctx.window.SCEN_HARD(sc,o).devs[0].steps,'ios','pt '+sc.id)}
  ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>chk2(l.steps,l.mode||t.mode,l.id)));NAd();
  for(const c of ctx.window.CARDS)for(let s=1;s<=30;s++){const r=rng(s);chk2(c.gen({pick:a=>a[Math.floor(r()*a.length)]}).steps,'ios',c.id)}
  for(const sc of ctx.window.SCENS)for(let s=1;s<=SCEN_SEEDS;s++){const o=ctx.window.SCEN_GEN(sc,ctx.window.SCEN_P(rng(s),true));o.tasks.forEach(t=>chk2(t.steps,'ios',sc.id))}
  function NAd(){ctx.window.NALOGA.DEVS.forEach(d=>{const X=nalogaDev(d);X.M.items.forEach(it=>{checks++;const k=cmdKey(X.steps,it.i,'ios');if(!keys.has(k))no.set(k,'naloga '+d)})})}
  // cele sekcije in točke navodil: označena sekcija da vse svoje ukaze za vajo
  {const N={};ctx.window.TRACKS.find(t=>t.id==='t26').labs.forEach(l=>sekcije(l.steps).forEach(s=>N[`sek:${l.id}|${s.k}`]=1));ctx.window.NALOGA.tocke.forEach(t=>N['nal:'+t.id]=1);
   const Z=markedSek(N,{});if(Z.length!==Object.keys(N).length)fails.push(`označene sekcije: ${Z.length} / ${Object.keys(N).length}`);Z.forEach(z=>{checks++;if(!z.ukazi.length||z.ukazi.some(k=>!keys.has(k)))fails.push(`označena sekcija ${z.key}: brez ukazov ali ukaz ni v zbirki`)})}
  // pika ob nalogi scenarija in ob točki navodil Izpita: ime brez naprave, ukazi za vajo obstajajo
  {const W=ctx.window,I=W.SCENS.map(x=>x.id),ids=[...I,...I.map((x,i)=>x+'+'+I[(i*7+3)%I.length]).filter(x=>x.split('+')[0]!==x.split('+')[1]),'ospf+bgp+nat','gre+ipsec','vlan+stp+vtpmst'],V=new Set();
   for(const id of ids)for(let s=1;s<=10;s++){const sc=W.SCEN_ID(id),p=W.SCEN_P(seeded(s),true);p.t27=s%2===0;p.dod={n:{},vsi:s%5===0};const o=W.SCEN_GEN(sc,p),H=W.SCEN_HARD(sc,o,{osn:true}),vk=(ime,U,kje)=>{checks++;if(!ime||o.tasks.some(t=>ime.includes(t.dev)))fails.push(`pika naloge: ime »${ime}« (${kje})`);if(!U.length)V.add(`pika naloge »${ime}« nima ukazov (${kje})`);U.forEach(k=>{if(!keys.has(k))no.set(k,kje)})};
     o.tasks.forEach(t=>vk(nalIme(t,sc.name),nalUkazi([t]),id));W.NAVODILA(H).forEach(r=>r.L.forEach(x=>{const t=tockaNal(H,o,x);t?vk(t[0],t[1],`Izpit ${id}/${s}: ${x.r}`):V.add(`točka brez pike: ${id} ${x.r}`)}));
     // vsako točko in vsako zahtevo pod njo je mogoče označiti posebej: svoje ime v isti nalogi, ukazi so del ukazov točke
     {const oz=tockeOzn(H,o),I=new Set();W.NAVODILA(H).forEach(r=>r.L.forEach(x=>[-1,...x.z.keys()].forEach(i=>{const t=oz(x,i),kje=`Izpit ${id}/${s}: ${i<0?x.u:x.z[i]}`;if(!t)return V.add('zahteva brez oznake: '+kje);if(I.has(t[0]))V.add(`oznaka »${t[0]}« ni enolična (${kje})`);I.add(t[0]);vk(t[0],t[1],kje);if(i>=0&&t[1].some(k=>!oz(x)[1].includes(k)))V.add('ukaz ni del točke: '+kje)})))}}
   fails.push(...V);
   const q=markedSek({'nlg:QoS':5,'nlg:NAT':-5},{'nlg:QoS':['a']});checks++;if(q.length!==1||q[0].ime!=='QoS'||q[0].ukazi[0]!=='a')fails.push('označena naloga scenarija ni na seznamu')}
  [...no].forEach(([k,id])=>fails.push(`rdeča pika: ukaza »${k}« (${id}) ni v zbirki`))}
 console.log(`zbirka: ${CAT.length} ukazov`)}

// 12) kratice: velike črke v naslovih in nalogah so v data-kratice.js, prepoznajo se tudi v ukazih
{const K=new Set(ctx.window.KRATICE.flatMap(([,o])=>Object.keys(o))),eq=(n,a,b)=>{checks++;if(JSON.stringify(a)!==JSON.stringify(b))fails.push(`kratice ${n}: dobil ${JSON.stringify(a)}`)};
 eq('besedilo',kratList('Vklopi BFD za OSPF na RTR-ISP, VTPv3.'),['BFD','OSPF','VTP']);eq('ukaz',kratList('','ip ospf bfd'),['OSPF','BFD']);eq('brez',kratList('constructor toString','constructor'),[]);
 ctx.window.KRATICE.forEach(([t,o])=>Object.entries(o).forEach(([k,x])=>{checks++;if(!x[0]||!x[1])fails.push('kratice: '+k+' brez imena ali pomena')}));
 const OKW=new Set('NATIVE URGENT EXEC VLANS ADMINS GOSTI SKILLS PRIV ANY WILD ROOT POST ALL UPORABNIK CB'.split(' '));
 const T=[...TOPICS.map(x=>x[0]),...ctx.window.ANIM.flatMap(a=>[a.short,a.title]),...ctx.window.CARDS.map(c=>c.title),...ctx.window.SCENS.map(x=>x.name)];
 T.forEach(x=>(x.match(/(?<![\p{L}\d_.@-])[A-Z][A-Za-z]?[A-Z]+(?![\p{L}])/gu)||[]).forEach(w=>{checks++;if(!K.has(w)&&!K.has(w+5)&&!OKW.has(w))fails.push(`kratica ${w} (»${x}«) manjka v data-kratice.js`)}))}

// 3) vsak ukaz ima razlago (gumb »Razlaga«)
noEx.forEach(x=>fails.push('ni razlage: '+x));
console.log(`${DELOV>1?`del ${DEL+1}/${DELOV}: `:''}${labs.length} vaj, ${steps} korakov, ${checks} preverjanj`);
if(fails.length){console.log(`\n${fails.length} napak:`);fails.forEach(f=>console.log('  ✗ '+f));process.exit(1)}
console.log('✓ vsi testi uspešni');
