// Test, da scenariji ne izpuščajo ukazov: vsak ukaz iz kartic, vaj in Konfiguracije 2027 je v vsaj enem scenariju (data-dopol.js),
// vsak dodatek se res pojavi, izpisi v nalogah »Preveri« pa na dokončanem omrežju nekaj pokažejo.
// Zagon: node test/dopol.test.js [del/delov]. Izpis manjkajočih z viri: LUK=1 node test/dopol.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-vodeno.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,classify,mrScen,mrKd,mrUkaz};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,classify,mrScen,mrKd,mrUkaz}=ctx.API,[DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),fails=new Set();let checks=0;
const ok=(n,a)=>{checks++;if(!a)fails.add(n)},a0=s=>[].concat(s[2])[0].trim();
// vzorec ukaza: brez vrednosti in poljubnih imen
const vz=c=>c.toLowerCase().replace(/^do /,'').replace(/\b(gigabitethernet|tengigabitethernet|fastethernet|loopback|vlan|tunnel|port-channel) ?[\d\/.,-]+/g,'if#').replace(/^client-identifier \S+/,'client-identifier *').replace(/2001:[0-9a-f:\/]+|fe80::\S+|::\/0/g,'v6#').replace(/\d+\.\d+\.\d+\.\d+/g,'#').replace(/\b\d[\d,\/.:-]*\b/g,'#')
  .replace(/^(hostname|description|name|router eigrp|key chain|ip dhcp pool|ipv6 dhcp pool|ipv6 dhcp server|template|source template|crypto ikev2 (?:proposal|policy|keyring|profile)|crypto ipsec profile|crypto ipsec transform-set|set transform-set|set ikev2-profile|proposal|peer|keyring local|pre-shared-key|tunnel protection ipsec profile|vtp domain|vtp password|domain-name|key-string|ip access-list (?:standard|extended)|aaa common-criteria policy|snmp-server group|match dscp|time-range) \S+/,'$1 *')
  .replace(/^(standby # authentication md5 key-string|ip ospf authentication key-chain|ip access-group|neighbor # description|neighbor # password|ip nat inside source list|logging trap|ip nat pool|tftp-server) \S+/,'$1 *').replace(/ metric [# ]+/,' metric #').replace(/ pool \S+ overload/,' pool * overload').replace(/ time-range \S+/,' time-range *').replace(/^(set as-path prepend|lease|clock timezone \S+)( #)+/,'$1 #').replace(' host #',' any').replace('domain-lookup','domain lookup');
const ids=W.SCENS.map(s=>s.id),V=new Set(),VID=new Set(),gen=(L,sd,t27)=>{const p=W.SCEN_P(seeded(sd),true);p.t27=t27;p.dod={vsi:sd%2===0};return W.SCEN_GEN(W.SCEN_MIX(L),p)};
let stK=0;const L=[];ids.forEach(id=>{for(let s=1;s<=20;s++)for(const z of [false,true])L.push([[id],s,z])});const r=seeded(77);r();for(let k=1;k<=80;k++){const I=ids.filter(()=>r()<.2);if(I.length>1)L.push([I,k,k%4<2])}
L.forEach(([I,sd,z],n)=>{const o=gen(I,sd,z),id=`${I.join('+')}${z?'@2027':''}#${sd}`;(o.dop||[]).forEach(x=>VID.add(x));o.tasks.forEach(t=>t.steps.forEach(s=>[].concat(s[2]).forEach(c=>V.add(vz(c)))));
  if(n%DELOV!==DEL)return;
  const K=mrKd({id:I.join('+')},o),N=mrScen(o,d=>K[d],d=>K[d]);o.tasks.filter(t=>/^Preveri/.test(t.title)).forEach(t=>t.steps.map(a0).filter(c=>/^(show|ping)/.test(c)).forEach(c=>{const y=mrUkaz(N,t.dev,c,{});ok(`${id}: ${t.dev} ${c}: ${y&&y.t}`,y&&y.k==='out'&&y.t.trim()&&(!/^ping/.test(c)||/!!!!/.test(y.t)))}));
  // naloga ne zahteva istega ukaza dvakrat, navodilo ima vse podatke o izpisih
  o.tasks.filter(t=>t.dop).forEach(t=>ok(`${id}: »${t.title}« brez razlage`,t.vod&&t.vod.z&&t.vod.c&&t.vod.g))});
if(DEL===0){
  // izbira uporabnika: OSPF s ključem (šifriran) ali brez; brez ključa ga ni nikjer v nalogi, sosedstva pa vseeno so
  for(const I of [['ospf'],['ospfarea'],['ospfstub'],['redist'],['ospf','bgp'],['ospf','hsrp','dhcp']])for(let sd=1;sd<=12;sd++){const g=k=>{const p=W.SCEN_P(seeded(sd),true);p.t27=sd%2===0;p.ospfkey=k;return W.SCEN_GEN(W.SCEN_MIX(I),p)},o=g(false),z=g(true),re=/ip ospf (authentication|message-digest-key)|key chain OSPF|(Ključ|Overjanje) OSPF|Sosedstva OSPF .* overi/i,id=`OSPF brez ključa ${I.join('+')}#${sd}`;
    ok(id+': ključ je v nalogi',!re.test(JSON.stringify([o.tasks,o.pre,o.topo,o.hard,o.note])));if(re.test(JSON.stringify(z.tasks)))stK++;const K=mrKd({id:I.join('+')},o),N=mrScen(o,d=>K[d],d=>K[d]);N.net.naprave.filter(d=>(K[d.id]||[]).some(e=>/^router ospf/i.test(e.c))).forEach(d=>{const y=mrUkaz(N,d.id,'show ip ospf neighbor',{});ok(`${id}: ${d.id} brez soseda`,/FULL|2WAY/.test(y.t||''))})}
  ok('OSPF s ključem: overjanja skoraj nikoli ni',stK>60);
  // key chain in MD5 hkrati, tudi z izbranim številom naprav in v preprosti topologiji: sosedstva stojijo, načina se na nobeni povezavi ne mešata
  {let dva=0;for(const I of [['ospf'],['ospfarea'],['ospfstub'],['redist'],['ospf','gre']])for(let sd=1;sd<=6;sd++)for(const v of ['nap','brez']){const p=W.SCEN_P(seeded(sd),true);p.t27=sd%2===0;p.ospfkey='oba';if(v==='nap')p.nap={[I[0]]:1+sd%2};else p.brez=1;const o=W.SCEN_GEN(W.SCEN_MIX(I),p),id=`oba načina ${I.join('+')}#${sd} ${v}`,J=JSON.stringify(o.tasks),je=/message-digest-key/.test(J)&&/authentication key-chain/.test(J);ok(id+': keyM',je===!o.keyM);if(je)dva++;
    const K=mrKd({id:I.join('+')},o),N=mrScen(o,d=>K[d],d=>K[d]),q=(d,c)=>mrUkaz(N,d,c,{}).t||'',st=d=>(q(d,'show ip ospf neighbor').match(/FULL|2WAY/g)||[]).length;p.ospfkey=false;
    N.net.naprave.filter(d=>(K[d.id]||[]).some(e=>/^ip ospf (authentication|message)/i.test(e.c))).forEach(d=>{const V=new Set(K[d.id].filter(e=>/^ip ospf (authentication|message)/i.test(e.c)).map(e=>e.x.join()));ok(`${id}: ${d.id} sosedje ${st(d.id)}/${V.size}`,st(d.id)>=V.size);
      V.forEach(x=>{const C=K[d.id].filter(e=>e.x.join()===x).map(e=>e.c).join(' | ');ok(`${id}: ${d.id} ${x} meša načina`,/message-digest-key/.test(C)!==/authentication key-chain/.test(C))})})}
   ok('oba načina: premalo '+dva,dva>=20)}
  W.SCEN_DODATKI.forEach(x=>ok(`dodatek ${x.id} (${x.ime}) se nikoli ne pojavi`,VID.has(x.id)));
  // namenoma samo v karticah: VRF in DMVPN zahtevata svojo topologijo, iBGP ni v scenarijih (seja BGP samo proti ponudniku), popravljanje napak ima svoje kartice
  const IZJ=[/^ip dhcp excluded-address vrf /,/^(vrf |rd |address-family ipv4$|show running-config \| section vrf)/,/^(ip nhrp |tunnel mode gre multipoint)/,/^neighbor # next-hop-self/,/^no (ip route|#)/,/^# permit udp any eq bootpc/,/^undebug all/,/^permit udp any any eq #/,/^show running-config \| (section line con|include routing)/];
  const KN=new Map(),zapisi=(SS,src)=>SS.forEach((s,i)=>{if(!classify(SS,i,'ios'))return;const S=[].concat(s[2]).map(vz);if(!KN.has(S[0]))KN.set(S[0],{S:new Set(),src:new Set()});const x=KN.get(S[0]);S.forEach(y=>x.S.add(y));x.src.add(src)});
  ctx.window.CARDS.forEach(c=>[p=>p[0],p=>p[p.length-1]].forEach(pick=>zapisi(c.gen({pick}).steps,'kartica '+c.id)));
  W.TRACKS.forEach(t=>t.labs.forEach(l=>{if((l.mode||t.mode)==='ios')zapisi(l.steps,'vaja '+l.id)}));
  KN.forEach((x,k)=>{if(IZJ.some(re=>re.test(k)))return;ok(`ukaza ni v nobenem scenariju: ${k} [${[...x.src].slice(0,3).join(', ')}]`,[...x.S].some(y=>V.has(y)))})}
console.log(`dopolnitve ${DEL+1}/${DELOV}: ${checks} preverjanj, ${V.size} vzorcev ukazov`);
if(fails.size){console.log([...fails].slice(0,60).map(f=>'  ✗ '+f.slice(0,300)).join('\n'));console.log(`✗ ${fails.size} napak`);process.exit(1)}console.log('✓ dopolnitve v redu');
