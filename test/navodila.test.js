// Test navodil po točkah (Izpit, Ekstremno: NVD, NAVODILA, SCEN_HARD v data-scen.js) in namigov (Namigi v app.js).
// Zagon: node test/navodila.test.js [del/delov]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
for(const f of ['data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\nthis.API={seeded,compile,evaluate,Namigi,namigMesto,namigB,rHintOf,examModel,aliasOf};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,compile,evaluate,Namigi,namigMesto,rHintOf,examModel}=ctx.API,[DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),fails=new Set();let checks=0;
const ok=(n,a)=>{checks++;if(!a)fails.add(n)},a0=s=>[].concat(s[2])[0].trim(),ids=W.SCENS.map(s=>s.id);

/* 1) navodila: vsaka vrstica ima znan ključ, vsak del je cel stavek, vse naprave so omenjene */
const L=[];ids.forEach(id=>{for(let s=1;s<=12;s++)for(const z of [false,true])L.push([[id],s,z])});{const r=seeded(91);r();for(let k=1;k<=160;k++){const I=ids.filter(()=>r()<.22);if(I.length>1)L.push([I,k,k%2===0])}}
let tock=0;
L.forEach(([I,sd,z],n)=>{if(n%DELOV!==DEL)return;for(const addr of [true,false]){
  const p=W.SCEN_P(seeded(sd),addr);p.t27=z;p.dod={vsi:sd%3===0};const sc=W.SCEN_MIX(I),out=W.SCEN_GEN(sc,p),kje=`${I.join('+')}${z?'@27':''}#${sd}${addr?'':' brez naslovov'}`;
  const H=W.SCEN_HARD(sc,out),N=W.NAVODILA(H),V=N.flatMap(r=>r.L);tock+=V.length;
  String(H.goal).split('\n').forEach(v=>ok(`${kje}: vrstica brez ključa »${v}«`,/^[A-Z0-9]+\|/.test(v)));
  ok(`${kje}: razdelek Zahteve (star zapis)`,!N.some(r=>r.k[0]==='STARO'));
  ok(`${kje}: izgubljena vrstica (neznan ključ)`,V.reduce((q,t)=>q+t.z.length,0)>=String(H.goal).split('\n').reduce((q,v)=>q+v.split('|').length-(v.split('|')[1]==='+'?2:2),0));
  ok(`${kje}: »Dopolni nastavitve« brez glavne točke`,!V.some(t=>/^Dopolni nastavitve naprav/.test(t.u)));
  V.forEach(t=>{ok(`${kje}: točka »${t.u}«`,/^[A-ZČŠŽ]/.test(t.u)&&(t.z.length?/ po teh zahtevah:$/.test(t.u):/[.!]$/.test(t.u)));t.z.forEach(x=>ok(`${kje}: zahteva »${x}«`,/^(\*\*)?[A-ZČŠŽ]/.test(x)&&/[.!]$/.test(x)));
    [t.u,...t.z].forEach(x=>{ok(`${kje}: »${x}«`,!/undefined|NaN|null|\||\[object|  |,\s*[.,]| \.|\.\.$/.test(x)&&(x.match(/\*\*/g)||[]).length%2===0);const y=W.TAB_TXT(x);ok(`${kje}: »${y}« kaže na sliko`,!/naslov[^.;:]{0,60} s slike|omrežja s slike|router-id s slike/.test(y)||/območj/.test(y))})});
  // naslavljanje: točka a pod »Osnovna IP-povezljivost« samo, če je naslavljanje v nalogi
  const nas=out.tasks.filter(t=>t.title==='Naslovi vmesnikov').map(t=>t.dev);ok(`${kje}: točka o naslovih`,!!H.nasl===nas.length>0||!!H.nasl&&addr);if(!addr){ok(`${kje}: naslovi so izklopljeni, a so v nalogi`,!nas.length&&!H.nasl);ok(`${kje}: ni oznake nn`,out.nn===1);
    H.devs.forEach(d=>{let i='';d.steps.forEach(s=>{const c=a0(s),m=/^interface (\S+)/.exec(c);if(m)i=m[1];ok(`${kje}: ${d.dev} ${i} »${c}« pri izklopljenem naslavljanju`,!(/^ip address \d/.test(c)&&/^(Gig|Fast|Ten)[^.]*$|^Loopback0$/.test(i)))})})}
  nas.forEach(d=>ok(`${kje}: ${d} ni v točki o naslovih`,H.nasl.u.includes(d)));
  // brez osnovnih nastavitev: imena, SSH in gesel ni v korakih, so pa v pre
  const B=W.SCEN_HARD(sc,out,{osn:false}),st=d=>d.steps.map(a0);ok(`${kje}: osn`,!B.osn.length&&B.devs.length&&B.devs.every(d=>d.pre.length&&d.steps.length&&examModel(d.steps).items.length));
  if(!I.includes('mgmt'))B.devs.forEach(d=>ok(`${kje}: ${d.dev} osnovne nastavitve ostanejo`,!st(d).some(c=>/^(hostname|enable secret|crypto key generate|username netadmin)/.test(c))))}});

/* 1b) navodila ne vsebujejo namigov: ključnih besed ukazov v oklepaju, »z ukazom …« in filtrov izpisa */
const NAMIG=/\((section|include|access|preempt|inside|outside|overload|match-all|police|inspect|log|sticky|extendable|trap|master|login|routed|track|host|isolated|ip ospf|topology base|show [^)]*|line [a-z]+ \d[^)]*|ukaz [^)]*|root primary[^)]*|[^)]*(root|loop|source) guard)\)|ukazom? network|\bVklopi preempt|\bOb kršitvi (restrict|protect|shutdown)|topology base|access način|min_rx/i;
if(DEL===0){const cist=(n,t)=>ok(`${n}: namig v navodilu »${t}«`,!NAMIG.test(String(t||'')));
  ids.forEach(id=>{for(let s=1;s<=10;s++)for(const z of [false,true]){const p=W.SCEN_P(seeded(s),true);p.t27=z;p.dod={vsi:s%2===0};const sc=W.SCEN_ID(id),out=W.SCEN_GEN(sc,p);cist(id,W.SCEN_HARD(sc,out).goal);out.tasks.forEach(t=>{cist(id,t.req);t.steps.forEach(x=>cist(id,x[1]))})}});
  W.CARDS.forEach(c=>{for(let s=1;s<=3;s++){const g=c.gen(W.SCEN_P(seeded(s),true));cist(c.id,g.req);g.steps.forEach(x=>cist(c.id,x[1]))}})}

/* 2) namigi: po poljubno mnogo klikih ne izdajo vrednosti ali cele ključne besede, ki je uporabnik še ni vtipkal */
const PR={ios:'R1',ps:'PS C:\\>',sh:'root@x:~#'},vidno=(t,w)=>new RegExp(`(?<![\\w.:/-])${w.replace(/[.*+?^${}()|[\]\\/-]/g,'\\$&')}(?![\\w:/-]|\\.\\w)`,'i').test(t.replace(/»\?« opiše kot »[^«]*«/g,'')),U=new Map();
W.TRACKS.forEach(t=>t.labs.forEach(l=>l.steps.forEach((s,i)=>{const m=s[4]||l.mode||t.mode;if(U.has(m+a0(s)))return;U.set(m+a0(s),[s,m,l.steps,i])})));
ids.forEach(id=>{for(const sd of [3,4])for(const z of [false,true]){const p=W.SCEN_P(seeded(sd),true);p.t27=z;p.dod={vsi:true};W.SCEN_GEN(W.SCEN_ID(id),p).tasks.forEach(t=>t.steps.forEach((s,i)=>U.has('ios'+a0(s))||U.set('ios'+a0(s),[s,'ios',t.steps,i])))}});
[...U.values()].forEach(([s,m],q)=>{if(q%DELOV!==DEL)return;const c=compile(s,m,s[0]),W1=c.src[0].split(/\s+/).filter(Boolean),opis=s[1];
  for(let k=0;k<W1.length;k++){const raw=W1.slice(0,k).join(' '),nm=Namigi();let zad='';if(k&&!/^(ok|done)$/.test(evaluate(raw,c,false).state))continue;
    for(let n=0;n<7;n++){const t=nm(1,raw,c,s[0],null,opis);ok(`${m} »${a0(s)}« po »${raw}«: prazen namig`,!!t&&!/undefined|NaN|null\b(?!0)/.test(t));
      const brez=t.split(opis).join('').replace(raw?`»${raw}«`:'\u0000','');W1.slice(k).forEach(w=>{if(w.length<4||W1.slice(0,k).includes(w)||/^(ipv6|ključna|beseda|vmesnik|naslov|številka|vrednost|ime|parameter|enter)$/i.test(w))return;ok(`${m} »${a0(s)}« po »${raw}« (${n+1}. klik) izda »${w}«: ${brez}`,!vidno(brez,w))});zad=t}
    ok(`${m} »${a0(s)}« po »${raw}«: zadnji namig »${zad}«`,/Več pove samo Rešitev|pritisni Enter/.test(zad))}});
if(DEL===0){const c=compile(['RTR-HQ-01(config-router)#','','neighbor 203.0.113.1 update-source GigabitEthernet0/1/0'],'ios','RTR-HQ-01(config-router)#'),nm=Namigi(),o='Kot izvor seje nastavi G0/1/0.',go=r=>nm(1,r,c,'RTR-HQ-01(config-router)#','bgp',o);
  const eq=(n,a,b)=>ok(`${n}: dobil »${a}«, pričakoval »${b}«`,a===b);
  eq('1. klik',go('neighbor 203.0.113.1'),o+' Do sem je prav: »neighbor 203.0.113.1«. Zdaj manjka ključna beseda, ki jo »?« opiše kot »Source of routing updates«. Za njo še: vmesnik.');
  eq('2. klik',go('neighbor 203.0.113.1'),'Do sem je prav: »neighbor 203.0.113.1«. Zdaj manjka ključna beseda, ki jo »?« opiše kot »Source of routing updates«. Za njo še: vmesnik. Začne se z »up…«.');
  ok('3. klik',/Več pove samo Rešitev\.$/.test(go('neighbor 203.0.113.1')));
  ok('nova beseda',/^Kot izvor.*Zdaj manjka vmesnik\. Vrednost je v navodilu/.test(go('neighbor 203.0.113.1 update-source ')));
  ok('napačna beseda',/Do »neighbor 203\.0\.113\.1« je prav, »int« pa ni\./.test(go('neighbor 203.0.113.1 int')))}
console.log(`navodila ${DEL+1}/${DELOV}: ${checks} preverjanj, ${tock} točk`);
if(fails.size){console.log([...fails].slice(0,40).join('\n'));console.log(`\n✗ napak: ${fails.size}`);process.exit(1)}console.log('✓ navodila in namigi v redu');
