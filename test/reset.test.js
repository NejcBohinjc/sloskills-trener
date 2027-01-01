// Test zavihka Ponastavi (data-reset.js, reset.js) in ukazov clear, reload, write erase … v simulatorju (mreza.js).
// Zagon: node test/reset.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js','data-reset.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+read('mreza.js')+'\n'+read('reset.js')+'\nthis.API={compile,evaluate,options,optTok,tokQ,aliasOf,ph,routerHint,explain,classify,cmdCat,cmdKey,tokIos,seeded,prostModel,prostVnos,prostPred,prostPot,examModel,simNova,simVnos,simOceni,simPoziv,mrVpr,mrUpr,mrBrezDo,mrIzvedi,mrUkaz,mrMut,mrBr,mr27,ponStanje,ponMreza,ponPo,ponOpts,ponPotek,ponUkaz};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,A=ctx.API,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)},eq=(n,a,b)=>ok(`${n}: dobil ${JSON.stringify(a)}, pričakoval ${JSON.stringify(b)}`,JSON.stringify(a)===JSON.stringify(b));
const T0=read('test/odgovori.test.js'),ci=T0.indexOf('function covers('),covers=new Function('aliasOf',T0.slice(ci,T0.indexOf('\nlet steps=0',ci))+';return covers')(A.aliasOf); // isto pravilo kot v odgovori.test.js
const odg=s=>[].concat(s[2]),a0=s=>odg(s)[0].trim(),{P,L}=W.PONASTAVI,LABS={};W.TRACKS.forEach(t=>t.labs.forEach(l=>{LABS[l.id]=l}));

/* 0) app.js je v bloku {…}: const od tam v mreza.js in reset.js v brskalniku ni viden (tu bi delal) */
{const K=new Set();app.split('\n').filter(l=>/^(const|let) /.test(l)).forEach(l=>{for(const m of l.matchAll(/(?:^(?:const|let) |,)([A-Za-z_$][\w$]*)=/g))K.add(m[1])});
 for(const f of ['mreza.js','reset.js']){const s=read(f).replace(/\/\/ .*$/gm,'').replace(/'(?:[^'\\\n]|\\.)*'/g,"''");[...K].filter(n=>!/^(\$|esc|store)$/.test(n)||f==='mreza.js').forEach(n=>ok(`${f}: ${n} je v app.js const, v brskalniku ni viden`,!new RegExp(`(?<![\\w$.])${n.replace(/\$/g,'\\$')}\\(`).test(s)||new RegExp(`(function|const|let|var|,)\\s*${n.replace(/\$/g,'\\$')}\\b`).test(s)))}}

/* 1) podatki in ukazi: vsak odgovor je sprejet, med tipkanjem ni rdeč, »?« ga ponudi, ima razlago, temo in mesto v zbirki ukazov */
ok('enolični id-ji',new Set(L.map(x=>x.id)).size===L.length);P.forEach(p=>ok('prazno področje '+p,L.some(x=>x.t===p)));
const kat=new Set(A.cmdCat().map(x=>x.key));
for(const x of L){const m=x.m||'ios';
  ok(x.id+': manjka besedilo',P.includes(x.t)&&['h','nal','kaj','pade','gled','zak'].every(k=>x[k]&&/[.)]$/.test(x[k].trim())));ok(x.id+': naprava',x.m?!!LABS[x.lab]:W.NALOGA.DEVS.includes(x.dev));
  ok(x.id+': na koncu ni preverjanja',x.m||/^show /.test(a0(x.kor[x.kor.length-1])));
  x.kor.forEach((s,i)=>{const kje=`${x.id} »${a0(s)}«`;ok(kje+': navodilo ni stavek',/^[A-ZČŠŽ].*\.$/.test(s[1]));ok(kje+': ni teme',m!=='ios'||/^(configure terminal|end)$/.test(a0(s))||A.classify(x.kor,i,m));ok(kje+': ni v zbirki',!A.classify(x.kor,i,m)||kat.has(A.cmdKey(x.kor,i,m)));
    const C=A.compile(s,m,s[0]);odg(s).forEach(c=>{ok(kje+` ni sprejet (${c})`,A.evaluate(c,C,true).state==='done');for(let n=1;n<c.length;n++)if(A.evaluate(c.slice(0,n),C,false).state==='bad'){ok(`${kje}: »${c.slice(0,n)}« je med tipkanjem rdeč`,false);break}
      ok(kje+` nima razlage (${c})`,A.explain(c,m));
      const T=m==='ios'?A.tokIos(c):A.tokQ(c,m==='ps'),S=A.optTok(c,m),h=m==='ios'?A.routerHint(x.kor,i):undefined;for(let k=0;k<=T.length;k++){const raw=k<T.length?c.slice(0,T[k].a):c+' ',o=A.options(raw,s[0],m,h),R=[...o.list,...(o.more||[])];
        if(k===T.length){ok(`${kje}: po »${c}« ni <cr>`,o.cr);break}if(!raw&&S[k].s==='u'||o.cr&&!R.length&&k)break;
        const y=S[k];if(m==='ios'){const da=!o.leaf&&(R.some(z=>covers(z.w,y.s,y.kw)||/^(WORD|LINE)$/.test(z.w))||y.kw&&R.filter(z=>z.w.startsWith(y.s)).length===1);ok(`${kje}: »?« pri »${raw}« ne ponudi ${y.s}: ${R.map(z=>z.w).slice(0,12).join(' ')}`,da);if(!da)break}
        else ok(`${kje}: »?« pri »${raw}« ne ponudi ${y.s}`,R.some(z=>z.w===(y.kw?y.s:A.ph(y.s))))}})});
  // mešana vaja kaže samo opis naloge: v njem morajo biti vse vrednosti
  const N=(x.h+' '+x.nal).toLowerCase().replace(/[–,:]/g,' '),maska={'255.255.255.0':'/24','0.0.0.255':'/24','0.0.0.3':'/30','255.255.255.248':'/29','255.255.255.252':'/30'};
  x.kor.forEach(s=>{if(/^(show|ping|configure terminal)/.test(a0(s)))return;a0(s).split(/\s+/).forEach(w=>{if(!/\d|[A-Z@]/.test(w)||m!=='ios'&&/^-|^[A-Z][a-z]+-[A-Z]|^ipconfig/.test(w)||/^(\*|any)$/.test(w))return;const v=w.toLowerCase().replace(/^@/,'');ok(`${x.id}: naloga ne pove »${w}« (${a0(s)})`,N.includes(v)||N.includes(maska[w]||'¤')||/^(rsa|ipv4|ipv6|ikev2)$/.test(v)||v.startsWith('gigabitethernet1/0/23')&&N.includes('gigabitethernet1/0/23')||N.includes(v.replace(/^(vlan|tunnel)/,'$1 '))||N.includes(v.replace(/^tunnel/,'tunel '))||N.includes(v.replace(/^flash:/,'')))})})}

/* 2) potek: po vrsti (tudi okrajšano) in v naključnem vrstnem redu; izpis se spremeni; show pred popravkom ne velja */
for(const x of L.filter(x=>!x.m)){
  const z=x.kor.length-1,prej=A.mrUkaz(A.ponMreza(x,A.ponStanje(x)),x.dev,A.ponUkaz(x,z),{}),{V,iz}=A.ponPotek(x);ok(x.id+': show prej ni izpis',prej&&prej.k!=='bad');ok(x.id+': show potem ni izpis',iz!==undefined&&!/^%/.test(iz));
  ok(`${x.id}: izpis se ${x.ist?'spremeni':'ne spremeni'}`,(prej.t===iz)===!!x.ist);V.filter(v=>v.c).forEach((v,i)=>ok(`${x.id}: poziv ${v.p} namesto ${x.kor[i][0]}`,v.p===x.kor[i][0]||x.id==='izbris'&&v.p==='Switch#'));V.forEach(v=>ok(`${x.id}: sporočilo ${v.t}`,!v.t||!/Invalid|already running|Unrecognized/.test(v.t)));
  for(let v=0;v<4;v++){const Q=A.prostModel(x.kor),n=Q.items.length,r=A.seeded(v*7+3),D=new Set(),ima=it=>D.has(it),N={lvl:Q.lvl,path:''};Q.red=true;let k=0;
    while(D.size<n&&k++<40){const X=Q.items.filter(it=>!D.has(it)&&!A.prostPred(Q,it,ima)&&(!it.ctx||it.ctx==='#'||it.ctx.split('>').every((_,j,S)=>{const o=Q.items.find(y=>y.path===S.slice(0,j+1).join('>'));return!o||D.has(o)})));if(!X.length)break;const it=v?X[Math.floor(r()*X.length)]:X[0];
      A.prostPot(Q,N,it).forEach(o=>A.prostVnos(Q,N,o.c,ima));const q=A.prostVnos(Q,N,a0(it.s),ima);if(q.k!=='ok'||q.it!==it){ok(`${x.id}: »${a0(it.s)}« ni sprejet (${v}): ${q.k}`,false);break}D.add(it)}
    ok(`${x.id}: naloga ni rešljiva (${v}): ${D.size}/${n}`,D.size===n)}
  const Q=A.prostModel(x.kor);Q.red=true;if(Q.items.some(it=>it.ctx!=='#'))eq(x.id+': show pred popravkom',A.prostVnos(Q,{lvl:Q.lvl,path:''},A.ponUkaz(x,z),()=>false).k,'red')}

/* 3) router ID pri OSPF: stari velja do clear, vprašanje, reload; ime naprave po brisanju */
{const x=L.find(y=>y.id==='ospf-rid'),i=x.kor.findIndex(s=>/^router-id/.test(a0(s))),c=x.kor.findIndex(s=>/^clear/.test(a0(s))),O=A.ponOpts(x),id=ima=>/with ID (\S+)/.exec(A.mrUkaz(O.mreza(ima),x.dev,'show ip ospf',{}).t)[1];
 eq('router ID pred popravkom',id(()=>false),'10.255.0.1');eq('router ID brez clear',id(j=>j<c),'10.255.0.1');eq('router ID po clear',id(()=>true),'10.255.0.11');
 ok('opozorilo ob router-id',/Reload or use "clear ip ospf process"/.test(O.odz(i,j=>j<=i)));ok('sosedstva ob clear',/FULL to DOWN[^]*LOADING to FULL/.test(O.odz(c,j=>j<=c)));
 const b=L.find(y=>y.id==='izbris'),B=A.ponOpts(b);eq('ime po brisanju',[B.ime(()=>false),B.ime(()=>true)],['ASW-03','Switch']);ok('Save? pri brisanju',B.neshr(j=>j<2)&&/no/.test(B.save()));
 const v=L.find(y=>y.id==='varovalka');ok('po write memory ni vprašanja Save?',!A.ponOpts(v).neshr(j=>j<1))}
{const V=(c,p='R1#',m)=>{const v=A.mrVpr(c,p,m);return v&&v.map(q=>q.t).join('')};
 eq('vprašanja',['clear ip ospf process','cle ip os pr','do clear ip ospf process','reload','rel','wr er','del flash:vlan.dat','copy start run','conf rep nvram:startup-config','clear logg','show ip ospf','clear arp-cache','crypto key zeroize rsa'].map(c=>V(c,/^crypto/.test(c)?'R1(config)#':/^do/.test(c)?'R1(config-router)#':'R1#',true)),['n','n','n','ync','ync','c','fc','f','n','c',null,null,'yn'])}

/* 4) ekstremni način: ukazi za vzdrževanje ocene ne poslabšajo, »no« ne ostane v konfiguraciji, clear v konfiguraciji brez do ne deluje */
const VZ=['clear ip ospf process','clear ip nat translation *','clear ip bgp *','clear ip eigrp neighbors','clear ip route *','clear arp-cache','clear counters','clear logging','undebug all','write memory','reload in 10','reload cancel','clear crypto session','clear ip dhcp binding *','copy startup-config running-config','reload'];
for(const sc of W.SCENS)for(const sd of [1,2]){const out=W.SCEN_GEN(sc,W.SCEN_P(A.seeded(sd),true)),H=W.SCEN_HARD(sc,out);
  for(const d of H.devs.slice(0,2)){const M=A.examModel(d.steps),s=A.simNova(d.t);A.simVnos(s,'conf t');
    d.steps.forEach((st,k)=>{const c=a0(st);if(/^(end$|show |ping )/.test(c))return;if(!/\(/.test(st[0])){A.simVnos(s,'end');A.simVnos(s,c);A.simVnos(s,'conf t');return}A.simVnos(s,c);if(k%9===4)A.simVnos(s,'do clear ip ospf process')});
    const r=A.simOceni(M,s.log);A.simVnos(s,'end');VZ.forEach(c=>A.simVnos(s,c));const q=A.simOceni(M,s.log);ok(`ekstrem ${sc.id}#${sd} ${d.dev}: prej ${r.ok}/${r.n} odveč ${r.extra.length}, po clear ${q.ok}/${q.n} odveč ${q.extra.length}`,r.ok===r.n&&!r.extra.length&&q.ok===q.n&&!q.extra.length)}}
{const vnesi=(dev,C)=>{const s=A.simNova('r');s.name=dev;s.log=A.mrMut(dev,[]);s.shr=s.log.slice();const mz=()=>{const N=A.mr27(dev,s.log);N.D[dev].br=A.mrBr(s);return N};return{s,R:C.map(c=>{const o=A.mrIzvedi(s,c,dev,mz);return o.r.k==='show'?(A.mrUkaz(mz(),dev,c,{})||{}).t:o.t}),sh:c=>(A.mrUkaz(mz(),dev,c,{})||{}).t}};
 let v=vnesi('RTR-HQ-01',['conf t','router ospf 1','router-id 10.255.0.99','do show ip ospf','clear ip ospf process','do clear ip ospf process','do show ip ospf']);
 ok('sim: opozorilo',/Reload or use/.test(v.R[2]));ok('sim: stari ID',/ID 10\.255\.0\.11\b/.test(v.R[3]));ok('sim: clear brez do',/Invalid input/.test(v.R[4]));ok('sim: novi ID',/ID 10\.255\.0\.99/.test(v.R[6]));
 v=vnesi('RTR-HQ-01',['conf t','ip route 10.9.0.0 255.255.0.0 10.0.1.2','no ip route 10.9.0.0 255.255.0.0 10.0.1.2','router bgp 65010','interface GigabitEthernet0/0/0','no ip redirects','end','clear ip nat translation *','show ip nat translations']);
 ok('sim: no ip route izgine iz running-config',!/10\.9\.0\.0/.test(v.sh('show running-config'))&&/no ip redirects/.test(v.sh('show running-config')));ok('sim: drugi AS',/BGP is already running; AS is 65001/.test(v.R[3]));ok('sim: prazni prevodi',/Total number of translations: 0/.test(v.R[8]));
 v=vnesi('RTR-BR-01',['conf t','interface GigabitEthernet0/1/0','shutdown','end','copy startup-config running-config']);ok('sim: copy startup running samo združi',/administratively down/.test(v.sh('show ip interface brief')));A.mrIzvedi(v.s,'configure replace nvram:startup-config','RTR-BR-01',()=>null);ok('sim: configure replace vrne staro',!/administratively down/.test(v.sh('show ip interface brief')));
 v=vnesi('RTR-BR-01',['write erase','configure replace nvram:startup-config']);ok('sim: configure replace brez startup-config',/%Error opening nvram:startup-config/.test(v.R[1])&&v.s.log.length>50)}

/* 5) v drugih vajah: ukazi za vzdrževanje so sprejeti kot nevtralni, noben obstoječ korak ni vzet za »ukaz brez do« */
{const vsi=[];W.TRACKS.forEach(t=>t.labs.forEach(l=>(l.mode||t.mode)==='ios'&&vsi.push(...l.steps)));W.CARDS.forEach(c=>{for(let i=1;i<=3;i++){const r=A.seeded(i);vsi.push(...c.gen({pick:a=>a[Math.floor(r()*a.length)]}).steps)}});
 vsi.filter(s=>(!s[4]||s[4]==='ios')&&/\(config/.test(s[0])).forEach(s=>odg(s).forEach(c=>ok(`»${c}« (${s[0]}) velja za ukaz brez do`,!A.mrBrezDo(c,s[0]))));
 const K=W.CARDS.find(c=>{const S=c.gen({pick:a=>a[0]}).steps;return S.some(s=>/^router ospf/.test(a0(s)))}),Q=A.prostModel(K.gen({pick:a=>a[0]}).steps);
 ['clear ip ospf process','clear counters','write memory','copy running-config startup-config','undebug all','reload'].forEach(c=>{const n=Q.items.some(it=>it.ctx==='#'&&a0(it.s)===c);ok(`kartica: »${c}« ni nevtralen`,n||/^(neutral|again)$/.test(A.prostVnos(Q,{lvl:'exec',path:''},c,()=>false).k))})}

console.log(`ponastavi: ${checks} preverjanj, ${L.length} primerov, ${L.reduce((n,x)=>n+x.kor.length,0)} ukazov`);
if(fails.length){console.error(`Neuspešnih: ${fails.length}\n - `+fails.slice(0,60).join('\n - '));process.exit(1)}
console.log('Vse v redu.');
