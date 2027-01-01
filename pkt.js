/* Izvoz topologije v datoteko Packet Tracerja (.pkt): XML → zlib → prekrivanje → Twofish/EAX → prekrivanje.
   PKT.zapri(xml) → Promise<Uint8Array>, PKT.odpri(bajti) → Promise<xml> (za test), PKT.iz(topologija, ptModel, naslovi računalnikov) → Promise<bajti>. Brez knjižnic. */
(()=>{
/* ---------- Twofish (128-bitni ključ) ---------- */
const Q=[[[8,1,7,13,6,15,3,2,0,11,5,9,14,12,10,4],[14,12,11,8,1,2,3,5,15,4,10,6,7,0,9,13],[11,10,5,14,6,13,9,0,12,8,15,3,2,4,7,1],[13,7,15,4,1,2,6,14,9,11,3,0,8,5,12,10]],
 [[2,8,11,13,15,7,6,14,3,1,9,4,0,10,12,5],[1,14,2,11,4,12,3,7,6,13,10,5,15,9,0,8],[4,12,7,5,1,6,9,10,0,14,13,8,2,11,3,15],[11,9,5,1,12,3,13,14,6,4,7,15,2,0,8,10]]];
const q=Q.map(T=>Uint8Array.from({length:256},(_,x)=>{const r=(a,b)=>[a^b,(a^((b>>1)|(b&1)<<3)^(a<<3&15))&15];let[a,b]=r(x>>4,x&15);[a,b]=r(T[0][a],T[1][b]);return T[3][b]<<4|T[2][a]}));
const mul=(a,b,m)=>{let r=0;while(a){if(a&1)r^=b;b<<=1;if(b&256)b^=m;a>>=1}return r},rol=(x,n)=>(x<<n|x>>>32-n)>>>0,ror=(x,n)=>rol(x,32-n);
const MDS=[[1,0xEF,0x5B,0x5B],[0x5B,0xEF,0xEF,1],[0xEF,0x5B,1,0xEF],[0xEF,1,0xEF,0x5B]],RS=[[1,0xA4,0x55,0x87,0x5A,0x58,0xDB,0x9E],[0xA4,0x56,0x82,0xF3,0x1E,0xC6,0x68,0xE5],[2,0xA1,0xFC,0xC1,0x47,0xAE,0x3D,0x19],[0xA4,0x55,0x87,0x5A,0x58,0xDB,0x9E,3]];
const M=[0,1,2,3].map(c=>Uint32Array.from({length:256},(_,x)=>MDS.reduce((s,r,i)=>s|mul(r[c],x,0x169)<<8*i,0)>>>0));
function Twofish(key){
  const w=o=>key.slice(o,o+4),h=(x,A,B)=>M[0][q[1][q[0][q[0][x&255]^B[0]]^A[0]]]^M[1][q[0][q[0][q[1][x>>>8&255]^B[1]]^A[1]]]^M[2][q[1][q[1][q[0][x>>>16&255]^B[2]]^A[2]]]^M[3][q[0][q[1][q[1][x>>>24]^B[3]]^A[3]]];
  const S=[0,8].map(o=>RS.map(r=>r.reduce((s,c,i)=>s^mul(c,key[o+i],0x14D),0))),K=new Uint32Array(40);
  for(let i=0;i<20;i++){const a=h(Math.imul(2*i,0x01010101)>>>0,w(0),w(8))>>>0,b=rol(h(Math.imul(2*i+1,0x01010101)>>>0,w(4),w(12))>>>0,8);K[2*i]=a+b;K[2*i+1]=rol((a+2*b)>>>0,9)}
  const G=[0,1,2,3].map(j=>Uint32Array.from({length:256},(_,x)=>{const X=[0,0,0,0];X[j]=x;const z=[[1,0,0],[0,0,1],[1,1,0],[0,1,1]][j];return M[j][q[z[0]][q[z[1]][q[z[2]][x]^S[0][j]]^S[1][j]]]}));
  const g=x=>G[0][x&255]^G[1][x>>>8&255]^G[2][x>>>16&255]^G[3][x>>>24];
  return B=>{const d=new DataView(B.buffer,B.byteOffset,16);let[a,b,c,e]=[0,4,8,12].map((o,i)=>(d.getUint32(o,true)^K[i])>>>0);
    for(let r=0;r<16;r++){const t=g(a),u=g(rol(b,8));c=ror((c^(t+u+K[2*r+8]))>>>0,1);e=(rol(e,1)^(t+2*u+K[2*r+9]))>>>0;[a,b,c,e]=[c,e,a,b]}
    const O=new Uint8Array(16),v=new DataView(O.buffer);[c,e,a,b].forEach((x,i)=>v.setUint32(4*i,(x^K[i+4])>>>0,true));return O}}
/* ---------- EAX = CTR + OMAC ---------- */
function eax(data,sifriraj){
  const E=Twofish(new Uint8Array(16).fill(137)),N=new Uint8Array(16).fill(16),dbl=b=>{const o=new Uint8Array(16);for(let i=0;i<16;i++)o[i]=b[i]<<1|(b[i+1]||0)>>7;if(b[0]&128)o[15]^=0x87;return o},L=dbl(E(new Uint8Array(16))),P=dbl(L);
  const omac=(t,m)=>{const B=new Uint8Array(16+m.length);B[15]=t;B.set(m,16);const n=Math.ceil(B.length/16);let c=new Uint8Array(16);for(let i=0;i<n;i++){const x=new Uint8Array(16),k=B.subarray(16*i,16*i+16);x.set(k);if(i===n-1){if(k.length<16)x[k.length]=128;const z=k.length<16?P:L;for(let j=0;j<16;j++)x[j]^=z[j]}for(let j=0;j<16;j++)x[j]^=c[j];c=E(x)}return c};
  const n=omac(0,N),h=omac(1,new Uint8Array(0)),ctr=m=>{const o=new Uint8Array(m.length),c=n.slice();for(let i=0;i<m.length;i+=16){const k=E(c);for(let j=0;j<16&&i+j<m.length;j++)o[i+j]=m[i+j]^k[j];for(let j=15;j>=0&&++c[j]===256;j--);for(let j=15;j>=0;j--){if(c[j]!==0)break}}return o},tag=c=>{const t=omac(2,c);return t.map((x,i)=>x^n[i]^h[i])};
  if(sifriraj){const c=ctr(data),o=new Uint8Array(c.length+16);o.set(c);o.set(tag(c),c.length);return o}
  const c=data.subarray(0,data.length-16),t=tag(c);if(!t.every((x,i)=>x===data[c.length+i]))throw new Error('Datoteka .pkt ni veljavna (napačna oznaka).');return ctr(c)}
const tok=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
async function odpri(f){const l=f.length,a=Uint8Array.from({length:l},(_,i)=>f[l-1-i]^(l-Math.imul(i,l)&255)),b=eax(a,false),n=b.length,c=b.map((x,i)=>x^(n-i&255));return new TextDecoder().decode(await tok(c.subarray(4),new DecompressionStream('deflate')))}
async function zapri(xml){const x=new TextEncoder().encode(xml),z=await tok(x,new CompressionStream('deflate')),c=new Uint8Array(z.length+4);new DataView(c.buffer).setUint32(0,x.length);c.set(z,4);const n=c.length,a=eax(c.map((v,i)=>v^(n-i&255)),true),l=a.length,o=new Uint8Array(l);for(let i=0;i<l;i++)o[l-1-i]=a[i]^(l-Math.imul(i,l)&255);return o}
/* ---------- datoteka iz topologije ---------- */
// vrata, ki jih imajo modeli brez dodatnih modulov (vrstni red = prva prosta)
const vrsta=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+(a+i)),F='FastEthernet',G='GigabitEthernet';
const VRATA={'ISR4331':vrsta(G+'0/0/',0,2),'2911':vrsta(G+'0/',0,2),'2960-24TT':[...vrsta(F+'0/',1,24),...vrsta(G+'0/',1,2)],'3650-24PS':[...vrsta(G+'1/0/',1,24),...vrsta(G+'1/1/',1,4)],'PC-PT':[F+'0'],'Server-PT':[F+'0'],'Router-PT':Array.from({length:10},(_,i)=>G+i+'/0')};
// »G0/0/1 .21« → polno ime; »Fa0/2–4« → vsa vrata iz obsega; brez imena vmesnika → []
function polna(l){const m=/^(GigabitEthernet|Gi|G|FastEthernet|Fa|F)(\d[\d/]*)(?:[–-](\d+))?/.exec(String(l||'').trim());if(!m)return[];const z=/^(.*?)(\d+)$/.exec(m[2]),o=(m[1][0]==='G'?G:F)+z[1];return vrsta(o,+z[2],+(m[3]||z[2]))}
/* načrt: {nap:[{id,model,x,y}], kabli:[[a, vrataA, b, vrataB, križni]], pre:{naprava:{vrata s slike: vrata v PT}}}; model(tip, oznake vmesnikov) je ptModel iz app.js.
   Tuneli niso kabli. Kjer slika vrat ne pove (računalnik, ponudnik, prosta vrata stikala), dobi kabel prva prosta.
   sel = vrata, ki jih model v PT nima (npr. G0/1/0 na 4331), se preselijo na prosta; usmerjevalnik z več kot tremi kabli je Router-PT z desetimi vrati. */
function nacrt(T,model,sel){
  const L=T.links.filter(l=>!l.dash),M={},zas={},pre={};T.nodes.forEach(n=>{const O=L.flatMap(l=>[l.a===n.id?[l.la,l.n]:0,l.b===n.id?[l.lb,l.n]:0]).filter(Boolean),k=O.reduce((q,[o,m])=>q+Math.max(polna(o).length,m||1),0);
    M[n.id]=sel&&k>3&&/^(r|cloud|isp)$/.test(n.t)?'Router-PT':/^(\S+ )?(ISR4331|2911|2960-24TT|3650-24PS|PC-PT|Server-PT)/.exec(model(n.t,O.map(x=>x[0]).filter(Boolean).map(String)))[2];zas[n.id]=new Set();pre[n.id]={}});
  const E=L.map(l=>[[l.a,polna(l.la)],[l.b,polna(l.lb)]]),slab=[];E.flat().forEach(([d,v])=>v.forEach((x,i)=>{if(VRATA[M[d]].includes(x)&&!zas[d].has(x)){zas[d].add(x);return}if(!sel)throw new Error(`${d}: vrata ${x}`);slab.push([d,v,i,x])}));
  slab.forEach(([d,v,i,x])=>{const P=VRATA[M[d]].filter(q=>!zas[d].has(q)),z=/\d+$/.exec(x)[0],q=P.find(y=>y.endsWith('/'+z)&&!/^ISR|^29|^Router/.test(M[d]))||P[0];if(!q)throw new Error(d+': ni prostih vrat');zas[d].add(q);v[i]=q;pre[d][x]=q});
  const kabli=[];E.forEach(([a,b],i)=>{const n=Math.max(a[1].length,b[1].length,L[i].n||1);[a,b].forEach(([d,v])=>{while(v.length<n){const x=VRATA[M[d]].find(q=>!zas[d].has(q));if(!x)throw new Error(d+': ni prostih vrat');zas[d].add(x);v.push(x)}});
    for(let k=0;k<n;k++)kabli.push([a[0],a[1][k],b[0],b[1][k],/^(2960|3650)/.test(M[a[0]])===/^(2960|3650)/.test(M[b[0]])])});
  return{nap:T.nodes.map(n=>({id:n.id,model:M[n.id],x:n.x,y:n.y})),kabli,pre}}
let PRED=null;
async function predloge(){if(PRED)return PRED;if(!window.PKT_PRED)await new Promise((ok,ne)=>{const s=document.createElement('script');s.src='data-pkt.js'+(/\?v=\d+/.exec([...document.scripts].map(x=>x.src).find(x=>/\/pkt\.js/.test(x))||'')||[''])[0];s.onload=ok;s.onerror=()=>ne(new Error('Predlog naprav ni bilo mogoče naložiti.'));document.head.appendChild(s)});
  const b=Uint8Array.from(atob(window.PKT_PRED),c=>c.charCodeAt(0));return PRED=JSON.parse(new TextDecoder().decode(await tok(b,new DecompressionStream('deflate'))))}
const xe=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nak=n=>crypto.getRandomValues(new Uint8Array(n)),hex=(b)=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const uuid=()=>'{'+hex(nak(16)).replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/,'$1-$2-4$3-a$4-$5')+'}',stev=()=>BigInt('0x'+hex(nak(8))).toString();
// vsaka naprava dobi svoje naslove MAC, iz njih pa privzeti link-local (EUI-64)
function novMac(x,i){const os=(0x100+i).toString(16).padStart(4,'0').toUpperCase(),S={};let k=0;
  return x.replace(/<IPV6_DEFAULT_LINK_LOCAL>[^<]*/g,'<IPV6_DEFAULT_LINK_LOCAL>').replace(/\b[0-9A-F]{4}\.[0-9A-F]{4}\.[0-9A-F]{4}\b/g,m=>S[m]=S[m]||`0060.${os}.${(0x1000+ ++k).toString(16).toUpperCase()}`)
    .replace(/(<BIA>0060\.(..)(..)\.(....)<\/BIA>.*?<IPV6_DEFAULT_LINK_LOCAL>)/g,(m,a,b,c,d)=>`${a}FE80::260:${(b+'FF').replace(/^0+/,'')}:FE${c}:${d}`)}
/* ---------- nastavitve naprav iz simulatorja ---------- */
/* X = {N: {naprave:[{id,t,L:[{c: ukaz, x: [nadrejeni ukazi]}]}], konci, bgp} začetno stanje naloge (mrVodeno/mrScen v mreza.js), K: {naprava: zapisi celotne rešitve}, naslov, surovo: brez prilagajanja (za merjenje v PT)} */
const klj=t=>t.toLowerCase().replace(/\s+/g,' ').trim(),st32=a=>a.split('.').reduce((q,x)=>q*256+ +x,0),ip32=n=>[24,16,8,0].map(b=>Math.floor(n/2**b)%256).join('.'),maska=l=>ip32(2**32-2**(32-l)),isto=(a,b,m)=>{const z=2**32-st32(m);return Math.floor(st32(a)/z)===Math.floor(st32(b)/z)};
// »interface range G1/0/21 - 24, G1/0/5« → posamezni vmesniki
const obseg=c=>{const m=/^interface range (.+)$/i.exec(c);if(!m)return[c];return m[1].split(',').flatMap(z=>{const q=/^\s*([a-z-]+)\s*([\d/]*?)(\d+)(?:\s*[-–]\s*(?:[a-z]*[\d/]*\/)?(\d+))?\s*$/i.exec(z);if(!q)return[];const v=/^g/i.test(q[1])?G:/^f/i.test(q[1])?F:q[1];return Array.from({length:(q[4]||q[3])-q[3]+1},(_,i)=>`interface ${v}${q[2]}${+q[3]+i}`)})};
const drevo=L=>{const R={c:'',k:new Map()},daj=(n,c)=>{const z=klj(c);if(!n.k.has(z))n.k.set(z,{c,k:new Map()});return n.k.get(z)};L.forEach(e=>{const o=e.x&&e.x[0]?obseg(e.x[0]):[null],c=e.x&&e.x.length?[e.c]:obseg(e.c);o.forEach(p=>c.forEach(q=>daj((p?[p,...e.x.slice(1)]:[]).reduce(daj,R),q)))});return R};
const VR=/\b(gigabitethernet|gi|g|fastethernet|fa)\s?(\d+(?:\/\d+)+)(?![\d/])/gi,vrataPT=(c,pre)=>c.replace(VR,(m,v,s)=>{const x=(/^g/i.test(v)?G:F)+s;return pre[x]||x});
// naslov na koncu povezave: oznaka ».5« in omrežje »10.0.0.4/30« na sredini
const naslovL=(l,o)=>{const m=/(?:^| )\.(\d+)$/.exec(String(o||'').trim()),n=/^((?:\d+\.){3})\d+\/(\d+)/.exec(l.mid||'');return m&&n?[n[1]+m[1],maska(+n[2])]:null};
/* Izmerjeno v PT 9.0 (30. 12. 2026): celotne rešitve vseh scenarijev odprte v PT, shranjene in primerjane.
   PT_NE = česar PT nima: [vzorec poti »nadrejeni>ukaz«, ime za opombo ('' = tiho, ker je privzeto ali nepomembno), modeli (brez = vsi)]; PT_ZAM = ukazi, ki jih PT pozna v drugi obliki */
const PT_NE=[[/bfd/,'BFD'],[/^crypto (ikev2|ipsec profile)|>tunnel protection/,'IKEv2 in profili IPsec'],[/^crypto ipsec transform-set/,'IPsec na 2911 (brez licence)',/2911|Router-PT/],[/^router eigrp [^ >]*[a-z]/,'poimenovani EIGRP'],
 [/^spanning-tree (mode mst|mst)|^vtp \S+ \S+ mst|^vtp primary/,'MST in VTP 3'],[/loopguard/,'loopguard'],[/udld/,'UDLD'],[/^errdisable/,'errdisable recovery'],[/>vrrp|^fhrp/,'VRRP'],[/>standby \d+ (authentication|track)/,'overjanje in track pri HSRP'],
 [/^route-map|>ip policy|>neighbor \S+ route-map/,'route-map'],[/^ip prefix-list|>neighbor \S+ prefix-list/,'prefix-list'],[/^router bgp \d+>(bgp router-id|neighbor \S+ (description|password|ttl-security|update-source))/,'dodatki BGP (router-id, update-source, geslo, ttl-security, opis)'],
 [/^ip sla|^track /,'IP SLA in track'],[/^archive/,'archive'],[/^tftp-server/,'strežnik TFTP na napravi'],[/^ip tftp (source|block)/,'ip tftp source-interface in blocksize'],[/^ip ftp (source|passive)/,'ip ftp source-interface in passive'],[/^file prompt/,'file prompt'],[/^template|>source template/,'template'],[/private-vlan/,'private VLAN'],
 [/^aaa common-criteria|common-criteria-policy/,'politika gesel'],[/^time-range|time-range/,'time-range'],[/^radius server .*>address/,'radius server (uporabi radius-server host)'],[/^snmp-server (group|user|view)/,'SNMPv3'],[/verify unicast/,'uRPF'],[/>zone-member|>class class-default>drop/,'del ZBF'],
 [/>ip (mtu|tcp adjust-mss)/,'ip mtu in adjust-mss'],[/>service-policy|>police /,'service-policy na vmesniku'],[/raguard|>ipv6 nd ra suppress|>address prefix/,'RA guard in RA suppress'],[/^ip source binding/,'ip source binding'],[/>lacp rate|^lacp system|min-links/,'lacp rate fast in min-links'],
 [/^interface tunnel\S+>(ip (hello-interval|hold-time|summary-address)|bandwidth)/,'bandwidth, časi in povzetki EIGRP na tunelu'],[/^interface vlan\S+>ip access-group/,'ACL na vmesniku VLAN',/3650/],[/^interface tunnel\S+>description|^no ip route/,''],[/^router eigrp \d+>eigrp stub/,'eigrp stub'],[/^ntp peer/,'ntp peer'],[/switchport block/,'switchport block'],[/^interface vlan\S+>standby \d+ timers/,'časi HSRP na 3650',/3650/],[/^ip dhcp pool \S+>(lease|host|client-identifier)/,'lease in rezervacije DHCP'],[/^ip nat translation/,'ip nat translation'],[/max-metric/,'max-metric'],[/^ntp source/,'ntp source'],[/^logging (source-interface|trap|buffered)/,'dodatki syslog'],[/^clock summer|^no (ip domain|enable password|ip http)|>no ip redirects|>port-security violation shutdown|>switchport trunk encapsulation|>no auto-summary/,''],[/>default-metric/,'default-metric'],
 [/^service (timestamps|sequence|tcp-keep)|^no service pad|^no ip source-route/,''],
 // teme, ki jih na poli 2024 ni bilo (1. 1. 2027): iz dokumentacije PT, ne izmerjeno
 [/^ip multicast-routing|^ip pim|>ip (pim|igmp)/,'multicast (PIM, IGMP)'],[/^vrf definition|>vrf forwarding|^ip route vrf|^router ospf \d+ vrf|>address-family \S+ \S+ vrf| vrf \S+ overload/,'VRF'],[/>ip nhrp|>tunnel mode gre multipoint|>if-state nhrp/,'DMVPN (mGRE, NHRP)'],[/^event manager/,'EEM'],[/^control-plane/,'CoPP'],[/^(netconf-yang|restconf)/,'NETCONF in RESTCONF'],[/^monitor session \d+ type/,'ERSPAN'],
 [/>mab$|>authentication (event|host-mode|order|priority|violation|periodic|timer)|^aaa (server radius|group server)|^radius-server dead/,'MAB in dodatki 802.1X'],[/^object-group|object-group/,'skupine objektov v ACL'],[/^snmp-server (host|enable|trap-source)/,'SNMP traps'],[/^parameter-map/,'parameter-map'],[/>(timers throttle|ttl-security|log-adjacency-changes detail)/,'dodatki OSPF'],[/^ip ssh (dh|server|source)/,'izbira algoritmov SSH'],[/algorithm-type/,'gesla tipa 9']];
const PT_ZAM=[[/^ip domain name /,c=>c.replace(/domain name/i,'domain-name')],[/^logging host /,c=>c.replace(/ host/i,'')],[/>standby \d+ preempt delay/,c=>c.replace(/ delay.*/i,'')],[/^ip dhcp pool \S+>dns-server \S+ \S/,c=>c.split(' ').slice(0,2).join(' ')],[/^ip route .* track \d+$/,c=>c.replace(/ track \d+$/i,'')],[/^ntp server \S+ .*prefer/,c=>c.replace(/ prefer/i,'')],[/>default-information originate .*metric/,c=>c.replace(/ metric.*/i,'')],[/^class-map \S+ \S+>match dscp/,c=>c.replace(/match dscp/i,'match ip dscp')],[/^ip nat inside source static .* extendable$/,c=>c.replace(/ extendable$/i,'')],[/^monitor session .* both$/,c=>c.replace(/ both$/i,'')],[/>encapsulation dot1q/,c=>c.replace(/dot1q/i,'dot1Q')]];
// poimenovani EIGRP → router eigrp AS (samo na že nastavljenih napravah): omrežja, router-id, pasivni vmesniki, stub, povzetki in časi na vmesnikih
function eigrpAS(D){
  [...D.k.entries()].filter(([k])=>/^router eigrp \S*[a-z]/.test(k)).forEach(([k,n])=>n.k.forEach((af,a)=>{const as=(/^address-family ipv4(?: unicast)? autonomous-system (\d+)/.exec(a)||[])[1];if(!as)return;const R=[],vm=[];
    af.k.forEach((x,c)=>{const v=/^af-interface (\S+)/.exec(c);if(!v){if(/^(network|eigrp (router-id|stub))/.test(c))R.push(x.c);if(c==='topology base')x.k.forEach((y,o)=>{if(/^(redistribute|variance|default-metric)/.test(o))R.push(y.c)});return}x.k.forEach((_,o)=>{const m=/^(summary-address|hello-interval|hold-time) (.+)$/.exec(o);if(o==='passive-interface'&&v[1]==='default')R.push('passive-interface default');else if(/^(no )?passive-interface$/.test(o))R.push(o+' '+x.c.split(' ')[1]);else if(m)vm.push([x.c.split(' ')[1],m[1]==='summary-address'?`ip summary-address eigrp ${as} ${m[2]}`:`ip ${m[1]} eigrp ${as} ${m[2]}`])})});
    const nov=(R0,c)=>{const z=klj(c);if(!R0.k.has(z))R0.k.set(z,{c,k:new Map()});return R0.k.get(z)},r=nov(D,'router eigrp '+as);R.sort((p,q)=>/^passive-interface default/.test(q)-/^passive-interface default/.test(p)).forEach(c=>nov(r,c));vm.forEach(([v,c])=>nov(nov(D,'interface '+v),c))}))}
// PT ob odpiranju datoteke izgubi »no passive-interface TunnelN« pri EIGRP (sosedstva čez tunel ni), zato so pasivni vmesniki našteti; zaupanja na Port-channel ne pozna, zato je na članih
function prilagodi(D,izp){
  const vm=[...D.k.entries()].filter(([k])=>/^interface /.test(k)),nov=(n,c)=>{if(!n.k.has(klj(c)))n.k.set(klj(c),{c,k:new Map()})};
  D.k.forEach((n,k)=>{if(!/^router eigrp \d+$/.test(k)||!n.k.has('passive-interface default'))return;const da=new Set([...n.k.keys()].map(c=>(/^no passive-interface (\S+)/.exec(c)||[])[1]).filter(Boolean));if(![...da].some(v=>/^tunnel/.test(v)))return;izp.add('passive-interface default pri EIGRP čez tunel (našteti so posamezni vmesniki)');
    [...n.k.keys()].filter(c=>/passive-interface/.test(c)).forEach(c=>n.k.delete(c));vm.forEach(([v,x])=>{const z=v.slice(10);if(!da.has(z)&&[...x.k.keys()].some(c=>/^ip address \d/.test(c)))nov(n,'passive-interface '+x.c.split(' ')[1])})});
  vm.forEach(([v,n])=>{const po=(/^interface port-channel(\d+)$/.exec(v)||[])[1];if(po)[...n.k.values()].filter(y=>/^ip (dhcp snooping|arp inspection) trust$/i.test(y.c)).forEach(y=>{n.k.delete(klj(y.c));vm.forEach(([,x])=>{if([...x.k.keys()].some(c=>c.startsWith(`channel-group ${po} `)))nov(x,y.c)})})})}
function nastavi(id,model,D,pre,X,izp){
  const O=[],V=new Map(),vtp={},ne=pot=>X.surovo?null:X.brezHmac&&/>cryptographic-algorithm|>ip ospf authentication key-chain/.test(pot)?[0,'overjanje OSPF s key chain na 2911 in 3650']:PT_NE.find(([re,,mo])=>re.test(pot)&&(!mo||mo.test(model)));if(!X.surovo){eigrpAS(D);prilagodi(D,izp)}
  // na vmesniku najprej način vrat in naslov: brez njiju stikalo ukazov za usmerjanje ne sprejme
  const tez=k=>/^(no switchport|encapsulation|tunnel source)/.test(k)?0:/^(ip|ipv6) address/.test(k)?1:/^no shutdown/.test(k)?3:2;D.k.forEach((n,k)=>{if(/^interface /.test(k))n.k=new Map([...n.k.entries()].map((e,i)=>[e,i]).sort((a,b)=>tez(a[0][0])-tez(b[0][0])||a[1]-b[1]).map(x=>x[0]))});
  const pisi=(n,pot,zam)=>{let c=vrataPT(n.c,pre);if(!X.surovo){const z=ne(pot);if(z){if(z[1])izp.add(z[1]);return}const q=PT_ZAM.find(([re])=>re.test(pot));if(q){c=q[1](c,n,D);if(c===null)return}}
    O.push(' '.repeat(zam)+c);n.k.forEach((y,k)=>pisi(y,pot+'>'+k,zam+1));if(!zam)O.push('!')};
  // sezname, ključe in razrede PT zahteva pred vmesniki, ki se nanje sklicujejo
  const red=k=>/^(ip routing|ipv6 unicast|ip access-list|access-list|ipv6 access-list|key chain|class-map|policy-map|zone security|ip dhcp pool|ipv6 dhcp pool|crypto)/.test(k)?0:1;[...D.k.entries()].map((e,i)=>[e,i]).sort((a,b)=>red(a[0][0])-red(b[0][0])||a[1]-b[1]).forEach(([[k,n]])=>{let m;if(/^(write|copy|show|ping|do|end|exit|crypto key generate|configure)\b/.test(k)||/^hostname /.test(k))return;if(/^(enable secret|enable password|line con)/.test(k)&&!X.surovo)return; // konzola v datoteki je brez gesla
    if(m=/^vlan ([\d,-]+)$/.exec(k)){m[1].split(',').forEach(z=>{const[a,b]=z.split('-').map(Number);for(let i=a;i<=(b||a);i++)V.set(i,((/^name (.+)$/i.exec([...n.k.values()].map(y=>y.c).find(y=>/^name /i.test(y))||'')||[])[1]||V.get(i)||'VLAN'+String(i).padStart(4,'0')))});return}
    if(/^vtp version 3/.test(k)&&!X.surovo)izp.add('MST in VTP 3');if(m=/^vtp (domain|mode|password|version) (\S+)$/i.exec(n.c)){vtp[m[1].toLowerCase()]=m[2];return}
    pisi(n,k,0)});
  // vmesniki usmerjevalnika, ki jih nihče ni vklopil, so ugasnjeni kot na novi napravi
  if(!/^(2960|3650)/.test(model))VRATA[model].forEach(v=>{const n=[...D.k.values()].find(y=>klj(vrataPT(y.c,pre))==='interface '+klj(v));if(!n||!n.k.has('no shutdown')&&!n.k.has('shutdown')){const i=O.findIndex(y=>klj(y)==='interface '+klj(v));if(i<0)O.push('interface '+v,' no ip address',' shutdown','!');else O.splice(i+1,0,' shutdown')}});
  return{O:['!','hostname '+id,'!',...O,'end'],V,vtp}}
// ponudnik: naslovi iz oznak na sliki, BGP po podatkih simulatorja
function ponudnik(id,T,X,kab){
  const L=[],dod=(c,...x)=>L.push({c,x}),B=Object.entries((X.N&&X.N.bgp)||{}).filter(([,b])=>b.id===id);
  T.links.filter(l=>!l.dash&&(l.a===id||l.b===id)).forEach(l=>{const a=l.a===id,n=naslovL(l,a?l.la:l.lb),d=naslovL(l,a?l.lb:l.la),o=a?l.b:l.a,k=kab.find(q=>q[0]===l.a&&q[2]===l.b||q[0]===l.b&&q[2]===l.a);if(!n||!k)return;const v='interface '+(k[0]===id?k[1]:k[3]);dod(v);dod('description '+o,v);dod(`ip address ${n[0]} ${n[1]}`,v);dod('no shutdown',v);
    const b=(B.find(([ip])=>ip===n[0])||[])[1];if(b&&d){const r='router bgp '+b.as;dod(r);dod('bgp log-neighbor-changes',r);dod(`neighbor ${d[0]} remote-as ${b.moj[o]||Object.values(b.moj)[0]}`,r);(b.nets||[]).forEach(z=>{const[i,p]=z.split('/');if(!p)return;dod(`ip route ${i} ${maska(+p)} Null0`);dod(+p?`network ${i} mask ${maska(+p)}`:'network 0.0.0.0',r)})}});
  return L}
// stikalo, ki v nalogi ni nastavljivo: VLAN-i priključenih računalnikov, trunk proti napravam, ki pričakujejo oznake
function stikalo(id,T,X,kab){
  if(X.prazno)return[];const L=[],dod=(c,...x)=>L.push({c,x}),tip=Object.fromEntries(T.nodes.map(n=>[n.id,n])),V=new Set(),vl=n=>(/^VLAN (\d+)$/.exec((n.sub||[]).find(s=>/^VLAN \d+$/.test(s))||'')||[])[1];
  const M=kab.filter(q=>q[0]===id||q[2]===id).map(q=>q[0]===id?{v:q[1],o:q[2],w:q[3]}:{v:q[3],o:q[0],w:q[1]}),trunk=M.some(q=>{const K=((X.K||{})[q.o]||[]).map(e=>vrataPT(e.c,(X.pre||{})[q.o]||{}).toLowerCase());return K.some(c=>c.startsWith('interface '+q.w.toLowerCase()+'.'))||(T.links.find(l=>(l.a===id&&l.b===q.o)||(l.b===id&&l.a===q.o))||{}).mid==='trunk'});
  if(!trunk)return L;M.forEach(q=>{const v='interface '+q.v,z=/^(pc|srv)$/.test(tip[q.o].t)&&vl(tip[q.o]);dod(v);if(z){V.add(z);dod('switchport mode access',v);dod('switchport access vlan '+z,v)}else if(!/^(pc|srv)$/.test(tip[q.o].t))dod('switchport mode trunk',v)});V.forEach(z=>dod('vlan '+z));return L}
// računalniki: naslov s slike ali iz simulatorja, prehod = navidezni naslov ali naslov usmerjevalnika v istem omrežju
function gostje(T,X){
  const vsi=Object.entries((X&&X.K)||{}),sw=new Set(T.nodes.filter(n=>n.t==='sw').map(n=>n.id)),vip=[],nas=[];vsi.forEach(([d,L])=>L.forEach(e=>{let m;if(m=/^(?:standby(?: \d+)?|vrrp \d+) (?:ip|address) (\d+\.\d+\.\d+\.\d+)/i.exec(e.c))vip.push(m[1]);if((m=/^ip address (\d\S+) (255\S+)$/i.exec(e.c))&&!sw.has(d))nas.push([m[1],m[2]])}));
  return((X&&X.N&&X.N.konci)||[]).filter(k=>/^(pc|srv)$/.test(k.t)).map(k=>{const S=(T.nodes.find(n=>n.id===k.id)||{}).sub||[],a=(k.ip||[]).find(q=>q[1]);if(!a)return[k.id,'samodejno'+(S.includes('SLAAC')?' (SLAAC)':''),'',''];const M=maska(a[2]||24),g=vip.find(v=>isto(v,a[1],M))||(nas.find(([i,m])=>m===M&&isto(i,a[1],M))||[''])[0];return[k.id,a[1],M,g&&g!==a[1]?g:'']})}
const vrst=O=>O.map(l=>`<LINE>${xe(l)}</LINE>`).join('');
// začetna konfiguracija naprave v XML: running-config, enaka startup-config, VLAN-i in VTP (v PT niso v konfiguraciji)
function vstavi(x,k){const c=vrst(k.O);x=x.replace(/<SYS_NAME>[^<]*/,()=>'<SYS_NAME>'+xe(k.O[1].slice(9)));x=x.replace(/<RUNNINGCONFIG>[\s\S]*?<\/RUNNINGCONFIG>/,()=>`<RUNNINGCONFIG>${c}</RUNNINGCONFIG>`).replace(/<STARTUPCONFIG ?\/>|<STARTUPCONFIG>[\s\S]*?<\/STARTUPCONFIG>/,()=>`<STARTUPCONFIG>${c}</STARTUPCONFIG>`);
  if(k.V.size)x=x.replace(/(<VLANS>)([\s\S]*?)(<VLAN number="1002")/,(m,a,b,d)=>a+b+[...k.V].filter(([i])=>i>1&&i<1002).sort((p,q)=>p[0]-q[0]).map(([i,n])=>`<VLAN number="${i}" rspan="0" name="${xe(n)}" />`).join('')+d);
  const t=k.vtp;if(t.domain)x=x.replace('<VTP><DOMAIN_NAME />',()=>`<VTP><DOMAIN_NAME>${xe(t.domain)}</DOMAIN_NAME>`);if(/^(client|transparent)$/i.test(t.mode||''))x=x.replace(/(<VTP>[\s\S]*?<MODE>)0/,(m,a)=>a+(/^c/i.test(t.mode)?1:2));if(t.password)x=x.replace(/(<VTP>[\s\S]*?)<PASSWORD \/>/,(m,a)=>`${a}<PASSWORD>${xe(t.password)}</PASSWORD>`);return x}
const opomba=(x,y,t,i)=>`<NOTE uuid="${uuid()}"><X>${Math.round(x)}</X><Y>${Math.round(y)}</Y><Z>${40000+i}</Z><TEXT>${xe(t)}</TEXT><NOTECLUSTERID>1-1</NOTECLUSTERID><MEM_ADDR>${1939528880+i*4096}</MEM_ADDR></NOTE>`;
// T = topologija, model = ptModel, H = naslovi računalnikov [[ime, IP, maska, prehod]] ali [], X = nastavitve (glej zgoraj; brez X so naprave prazne)
async function xml(T,model,H,X){
  const P=await predloge(),N=nacrt(T,model,!!X),R={},mx=Math.min(...T.nodes.map(n=>n.x)),my=Math.min(...T.nodes.map(n=>n.y));let voz='';
  const KF={},izp=new Set(),NT=[];if(X){X.pre=N.pre;H=gostje(T,X);const mod=Object.fromEntries(N.nap.map(d=>[d.id,d.model])),vsi=Object.entries({...Object.fromEntries(((X.N||{}).naprave||[]).map(d=>[d.id,d.L])),...(X.K||{})});
    X.brezHmac=vsi.some(([d,L])=>mod[d]!=='ISR4331'&&L.some(e=>/^ip ospf authentication key-chain/i.test(e.c))); // pozna ga samo 4331; na obeh straneh povezave mora biti enako
    if(!X.surovo)vsi.forEach(([d,L])=>mod[d]&&nastavi(d,mod[d],drevo(L),{},X,izp)); // opomba našteje tudi, kar bi uporabnik šele nastavil
    const tip=Object.fromEntries(T.nodes.map(n=>[n.id,n.t]));N.nap.forEach(d=>{const z=((X.N||{}).naprave||[]).find(q=>q.id===d.id),t=tip[d.id];if(/^(pc|srv)$/.test(t))return;const isp=((X.N||{}).konci||[]).some(k=>k.id===d.id&&k.t==='isp')||t==='cloud';KF[d.id]=nastavi(d.id,d.model,drevo(z?z.L:isp?ponudnik(d.id,T,X,N.kabli):t==='sw'?stikalo(d.id,T,X,N.kabli):[]),z?N.pre[d.id]:{},X,izp)});
    const XX=x=>120+(x-mx)*1.3,YY=y=>120+(y-my)*1.5,poz=Object.fromEntries(T.nodes.map(n=>[n.id,n]));T.links.forEach(l=>{if(/\d\.\d+.*\/\d+|^trunk/.test(l.mid||'')){const a=poz[l.a],b=poz[l.b];NT.push([(XX(a.x)+XX(b.x))/2,(YY(a.y)+YY(b.y))/2+(l.dash?18:0),l.mid])}});
    const pv=Object.entries(N.pre).flatMap(([d,m])=>Object.entries(m).map(([a,b])=>`${d}: ${a.replace(/^(.)[a-zA-Z]+/,'$1')} je v Packet Tracerju ${b.replace(/^(.)[a-zA-Z]+/,'$1')}`));X.vrata=pv;X.izpusceno=[...izp];
    const gesla=[...new Set(((X.N||{}).naprave||[]).flatMap(d=>d.L).map(e=>/^username (\S+) .*secret (?:\d )?(\S+)$/i.exec(e.c)).filter(Boolean).map(m=>`Prijava: ${m[1]}, geslo ${m[2]}`))],op=[X.naslov,...gesla,...pv,...(X.dod||[]),izp.size?'Izpuščeno, ker Packet Tracer ne podpira: '+[...izp].join(', ')+'.':''].filter(Boolean);if(op.length)NT.push([60,YY(Math.max(...T.nodes.map(n=>n.y)))+110,op.join('\n')])}
  const nap=N.nap.map((d,i)=>{const u=uuid(),ref=R[d.id]={ref:'save-ref-id:'+stev(),dev:String(2e12+i*4096),mem:String(21e11+i*4096)},h=(H||[]).find(q=>q[0]===d.id),ip=h&&(/\d+\.\d+\.\d+\.\d+/.exec(h[1])||[''])[0]||'',dh=!!h&&/samodejno/.test(h[1]);
    const Z={IME:xe(d.id),REF:ref.ref,X:Math.round(120+(d.x-mx)*1.3),Y:Math.round(120+(d.y-my)*1.5),MEM:ref.mem,DEV:ref.dev,POT:P.miza+','+u,OCE:P.oce,IP:ip,MASK:ip?h[2]:'',GW:ip&&/^\d/.test(h[3])?h[3]:'',DHCP:dh,UUID:u,I:i*20},z=x=>x.replace(/@([A-Z]+)@/g,(m,k)=>k in Z?Z[k]:m);
    voz+=z(P.vozel);return z(X&&KF[d.id]?vstavi(novMac(P.nap[d.model],i),KF[d.id]):novMac(P.nap[d.model],i))}).join('');
  const kab=N.kabli.map(([a,va,b,vb,kr],i)=>`<LINK><TYPE>eCopper</TYPE><CABLE><LENGTH>1</LENGTH><FUNCTIONAL>true</FUNCTIONAL><FROM>${R[a].ref}</FROM><PORT>${va}</PORT><TO>${R[b].ref}</TO><PORT>${vb}</PORT><FROM_DEVICE_MEM_ADDR>${R[a].dev}</FROM_DEVICE_MEM_ADDR><TO_DEVICE_MEM_ADDR>${R[b].dev}</TO_DEVICE_MEM_ADDR><FROM_PORT_MEM_ADDR>${22e11+i*128}</FROM_PORT_MEM_ADDR><TO_PORT_MEM_ADDR>${22e11+i*128+64}</TO_PORT_MEM_ADDR><GEO_VIEW_COLOR>#6ba72e</GEO_VIEW_COLOR><IS_MANAGED_IN_RACK_VIEW>false</IS_MANAGED_IN_RACK_VIEW><TYPE>${kr?'eCrossOver':'eStraightThrough'}</TYPE></CABLE></LINK>`).join('');
  return P.okostje.replace('<NOTES></NOTES>',()=>'<NOTES>'+NT.map(([x,y,t],i)=>opomba(x,y,t,i)).join('')+'</NOTES>').replace('@NAPRAVE@',()=>nap).replace('@KABLI@',()=>kab).replace('@VOZ@',()=>voz)}
/* topologija iz animacije (data-anim.js): povezave [a, b, oznaka, vmesnik a, vmesnik b]. Nastavljeni so samo naslovi, VLAN-i in trunki, ki so na sliki; protokol nastavi uporabnik.
   Vrne {T, X} za iz(); povezava čez tunel je v datoteki navaden kabel z naslovoma tunela, ker vmesnih naprav na sliki ni */
function slika(A,model){
  const IP=/\d+\.\d+\.\d+\.\d+/,vsi=A.nodes.map(n=>({...n,sub:n.sub?[].concat(n.sub):[]})),tip=Object.fromEntries(vsi.map(n=>[n.id,n])),naprave=[],konci=[],tun=[];
  const links=A.links.map(([a,b,o,la,lb])=>{const net=/(?:\d+\.){3}\d+\/\d+/.exec(o||''),t=/^Tu/.test(la||'');if(t)tun.push(`${a} – ${b}: tunel je tu navaden kabel z naslovoma tunela`);const kr=v=>(v||'').replace(/^Gi(?=\d)/,'G');return{a,b,la:kr(la),lb:kr(lb),mid:net?net[0]:/^trunk/.test(o||'')?'trunk':'',vl:(/(?:access|VLAN) (\d+)/.exec(o||'')||[])[1],n:/^Po/.test(la||'')?2:1}});
  // računalnik ima ena vrata: če na sliki vodi do njega več povezav, je vmes stikalo
  vsi.filter(n=>/^(pc|srv)$/.test(n.t)&&links.filter(l=>l.a===n.id||l.b===n.id).length>1).forEach(n=>{const id='SW-'+n.id,M=links.filter(l=>l.a===n.id||l.b===n.id),o=tip[M[0].a===n.id?M[0].b:M[0].a];M.forEach(l=>{if(l.a===n.id){l.a=id;l.la=''}else{l.b=id;l.lb=''}});tip[id]={id,t:'sw',x:n.x,y:Math.round((n.y+o.y)/2),sub:[]};vsi.push(tip[id]);links.push({a:id,b:n.id,la:'',lb:'',mid:'',n:1})});
  const T={nodes:vsi.map(n=>({id:n.id,t:n.t,x:n.x,y:n.y,sub:n.sub})),links},kje=(d,v)=>{const k=T0.kabli.find(q=>q[0]===d&&q[2]===v||q[2]===d&&q[0]===v);return k[0]===d?k[1]:k[3]},T0=nacrt(T,model,true);
  const vlan=n=>(/^VLAN (\d+)/.exec(n.sub.find(s=>/^VLAN \d+/.test(s))||'')||[])[1],kon=n=>/^(pc|srv)$/.test(n.t);
  vsi.forEach(n=>{if(kon(n)){const s=n.sub.find(x=>IP.test(x)&&!/^prehod/.test(x)&&!/^0\.|→/.test(x)&&!/\/\d+$/.test(x));konci.push({id:n.id,t:n.t,ip:s?[['–',IP.exec(s)[0],24]]:[]});return}
    const L=[],d=(c,...x)=>L.push({c,x}),v6=n.sub.find(s=>/^2001:/.test(s)),sv=(v,ip,m)=>{const i='interface Vlan'+v;d('vlan '+v);d(i);if(ip){d(`ip address ${ip} ${m}`,i);d('no shutdown',i)}},l3=n.t==='l3';if(l3)d('ip routing');
    n.sub.forEach(s=>{let m;if(m=/^Lo(\d+) (\S+)$/.exec(s)){d('interface Loopback'+m[1]);d(`ip address ${m[2]} 255.255.255.255`,'interface Loopback'+m[1])}else if(m=/^Vlan(\d+) (\d\S+)$/.exec(s))sv(m[1],m[2],'255.255.255.0');else if(m=/^Gi([\d/]+)\.(\d+) (\d\S+)$/.exec(s)){const i=`interface ${G}${m[1]}.${m[2]}`;d(i);d('encapsulation dot1Q '+m[2],i);d(`ip address ${m[3]} 255.255.255.0`,i);const f=`interface ${G}${m[1]}`;d(f);d('no shutdown',f)}});
    links.filter(l=>l.a===n.id||l.b===n.id).forEach(l=>{const a=l.a===n.id,o=tip[a?l.b:l.a],oz=a?l.la:l.lb,v='interface '+kje(n.id,o.id),ip=naslovL(l,oz),m=/^Vlan(\d+) (\S+)$/.exec(oz),k=/\.(\d+)$/.exec(oz),h=o.sub.map(s=>IP.exec(s)).filter(Boolean)[0],V=m&&m[1]||kon(o)&&vlan(o)||kon(o)&&l.vl;
      if(m&&v6&&/^::/.test(m[2])){const i='interface Vlan'+m[1];d('ipv6 unicast-routing');sv(m[1]);d(`ipv6 address ${v6}/64`,i);d('no shutdown',i)}
      else if(m&&(ip||h&&k))sv(m[1],ip?ip[0]:h[0].replace(/\d+$/,k[1]),ip?ip[1]:'255.255.255.0');
      else if(!m&&n.t!=='sw'&&(ip||kon(o)&&h&&k)){d(v);if(l3)d('no switchport',v);d(ip?`ip address ${ip[0]} ${ip[1]}`:`ip address ${h[0].replace(/\d+$/,k[1])} 255.255.255.0`,v);d('no shutdown',v);return}
      if(!l3&&n.t!=='sw'){if(/^Gi?[\d/]+\.\d+/.test(oz)){d(v);d('no shutdown',v)}return}
      if(V){d('vlan '+V);d(v);d('switchport mode access',v);d('switchport access vlan '+V,v)}else if(/^(sw|l3)$/.test(o.t)||l.mid==='trunk'){d(v);d('switchport mode trunk',v)}});
    naprave.push({id:n.id,t:n.t,L})});
  return{T,X:{N:{naprave,konci,bgp:{}},K:Object.fromEntries(naprave.map(n=>[n.id,n.L])),dod:tun}}}
window.PKT={odpri,zapri,nacrt,xml,slika,iz:async(T,model,H,X)=>zapri(await xml(T,model,H,X)),_:{Twofish}};
})();
