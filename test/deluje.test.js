// Test pregleda »Ali bi omrežje delovalo« na koncu scenarijev (deluje.js): cela rešitev → vse dela; brez enega ukaza → prava tema ne dela in piše zakaj.
// Zagon: node test/deluje.test.js [del/delov]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
for(const m of read('index.html').matchAll(/<script[^>]*src="([^"?]+)/g))if(/^data-|vrstni-red/.test(m[1]))vm.runInContext(read(m[1]),ctx,{filename:m[1]});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+read('mreza.js')+'\n'+read('deluje.js')+'\nthis.API={seeded,examModel,mrScen,mrKd,mrIzM,mrDeluje,mrDelHtml,mrPolna,ansOf,simNova,simVnos,simPrej,tujIzpis};',ctx,{filename:'app+mreza+deluje'});
const A=ctx.API,W=ctx.window,[DEL,DELOV]=(process.argv[2]||'0/1').split('/').map(Number),fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)},esc=t=>String(t).replace(/</g,'&lt;');
const nal=(sc,sd,osn=true)=>{const p=W.SCEN_P(A.seeded(sd),true);p.t27=sd%2===0;const out=W.SCEN_GEN(sc,p),H=W.SCEN_HARD(sc,out,{osn}),K=A.mrKd(sc,out),B=A.mrScen(out,d=>K[d],d=>K[d]),D=H.devs.map(d=>({d,pre:d.pre?A.mrPolna(d.pre):[],M:A.examModel(d.steps)}));
  // brez(naprava, ukaz, način) = zahteve, ki niso vpisane
  return{H,D,R:(brez=()=>false,dod={})=>{const N=A.mrScen(out,x=>{const y=D.find(q=>q.d.dev===x);return y?y.pre.concat(A.mrIzM(y.M,it=>!brez(x,A.ansOf(it.s),it.ctx||'')),dod[x]||[]):K[x]},x=>K[x]);
    return A.mrDeluje(N,B,D.flatMap(y=>y.M.items.map(it=>({dev:y.d.dev,c:A.ansOf(it.s),x:it.ctx||'',ok:!brez(y.d.dev,A.ansOf(it.s),it.ctx||'')}))))}}};
const najdi=(R,p)=>R.find(r=>r.p===p),SC=id=>W.SCENS.find(s=>s.id===id)||W.SCEN_ID(id);

/* 1) vsaka tema: cela rešitev deluje, prazna naprava ne, razlogi so napisani */
const GL={ospf:'ospf',eigrp:'eigrp',bgp:'bgp',static:'static',etherchannel:'po',stp:'stp',hsrp:'hsrp',nat:'nat',dhcp:'dhcp',gre:'gre',ipsec:'ipsec',redist:'redist',ospfarea:'ospf',ospfstub:'ospf',ipv6:'ipv6',mgmt:'ntp',acl:'acl',tftp:'tftp',ftp:'tftp',vtpmst:'mst',l2sec:'rob',intervlan:'vlan',vlan:'vlan',vrf:'vrf',dmvpn:'dmvpn',qos:'qos',zbf:'zbf',sla:'sla',mcast:'mcast',utrd:'ssh',nadzor:'snmp',nac:'dot1x'};
W.SCENS.forEach((sc,i)=>{if(i%DELOV!==DEL)return;ok(`${sc.id}: tema nima vrstice v pregledu`,GL[sc.id]);let vid=0;
  for(let sd=1;sd<=6;sd++){const v=`${sc.id}#${sd}`,X=nal(sc,sd,sd%3>0),R=X.R(),h=A.mrDelHtml(R,esc);R.forEach(r=>ok(`${v}: pravilna rešitev, a ${r.ime} ne dela: ${r.t} ${r.L.join(' | ')}`,r.ok&&!r.L.length));if(najdi(R,GL[sc.id]))vid++;
    ok(v+' naslov cele rešitve',/Omrežje bi delovalo<\/h3>/.test(h)&&!/undefined|NaN|null/.test(h));
    const P=X.R(()=>true),q=A.mrDelHtml(P,esc);ok(v+' prazno: nobena tema ne sme delovati v celoti samo zato, ker nič ni vpisano',P.some(r=>!r.ok));P.filter(r=>!r.ok).forEach(r=>ok(`${v} prazno: ${r.ime} brez razloga`,r.L.length&&r.t));ok(v+' prazno: smeti v izpisu',!/undefined|NaN|null|\[object/.test(q)&&!/Omrežje bi delovalo<\/h3>/.test(q))}
  ok(`${sc.id}: »${GL[sc.id]}« v ${vid} od 6 topologij`,vid>=3)});

/* 2) brez enega ukaza: tema ne dela, razlog imenuje pravo stvar */
const brez=(id,p,re,raz,o={})=>{let n=0;for(let sd=1;sd<=8&&n<2;sd++){const X=nal(SC(id),sd),c=X.D.flatMap(y=>y.M.items.map(it=>[y.d.dev,A.ansOf(it.s),it.ctx||''])).find(x=>re.test(x[1])&&(!o.x||o.x.test(x[2])));if(!c||!najdi(X.R(),p))continue;const R=X.R((d,u,x)=>d===c[0]&&(u===c[1]&&x===c[2]||x.toLowerCase().includes(c[1].toLowerCase()))),r=najdi(R,p); // brez ukaza, ki odpre način, ni niti ukazov v njem
    if(o.redko&&r.ok)continue;n++;
  ok(`${id}#${sd} brez »${c[1]}« na ${c[0]}: ${r.ime} še vedno dela`,!r.ok);ok(`${id}#${sd} brez »${c[1]}«: razlog je »${r.L[0]}«`,r.L.some(l=>raz.test(l)));if(o.napr!==0)ok(`${id}#${sd}: razlog ne pove naprave: ${r.L[0]}`,r.L.some(l=>l.includes(c[0])))}
  ok(`${id}: »${re}« ni v nobeni topologiji`,n)};
const P2=[
 ()=>brez('ospf','ospf',/^ip ospf \d+ area|^network .* area 0$/,/OSPF ni vklopljen/,{redko:1}),
 ()=>brez('ospf','ospf',/^ip ospf authentication/,/ni overjanja OSPF/),
 ()=>brez('ospf','bfd',/^bfd interval/,/časovniki BFD niso nastavljeni/),
 ()=>brez('ospfstub','ospf',/^area \d+ (stub|nssa)/,/tip območja \d+ .*ne ujema/),
 ()=>brez('eigrp','eigrp',/^network /,/EIGRP ni vklopljen/,{redko:1}),
 ()=>brez('bgp','bgp',/^neighbor \S+ remote-as/,/soseda ni/),
 ()=>brez('bgp','bgp',/^network /,/ne oglašuje/),
 ()=>brez('gre','gre',/^tunnel source/,/manjka izvor tunela/),
 ()=>brez('gre','gre',/^tunnel destination/,/manjka cilj tunela/),
 ()=>brez('ipsec','ipsec',/^pre-shared-key/,/ni skupnega ključa/),
 ()=>brez('ipsec','ipsec',/^set transform-set/,/manjka transform-set/),
 ()=>brez('ipsec','ipsec',/^tunnel protection/,/manjka zaščita tunela/),
 ()=>brez('ipsec','ipsec',/^integrity /,/predlog IKEv2/,{redko:1}),
 ()=>brez('static','static',/^ip route (?!0\.0\.0\.0)/,/poti do .* ni/,{redko:1}),
 ()=>brez('hsrp','hsrp',/^(standby|vrrp) \d+ ip /,/ni nastavljena na/),
 ()=>brez('hsrp','hsrp',/^standby \d+ authentication/,/aktivna sta oba/,{redko:1}),
 ()=>brez('nat','nat',/^ip nat inside source (list|route)/,/ni pravila za prevajanje/,{redko:1}),
 ()=>brez('dhcp','dhcp',/^ip dhcp pool/,/ni bazena/,{redko:1}),
 ()=>brez('dhcp','dhcp',/^ip helper-address/,/zahteva ne pride/,{napr:0,redko:1}),
 ()=>brez('etherchannel','po',/^channel-group/,/v skupini \d od \d/),
 ()=>brez('vlan','vlan',/^switchport access vlan/,/vrata so v VLAN-u 1/,{redko:1}),
 ()=>brez('redist','redist',/^redistribute eigrp/,/ne uvaža v OSPF/,{redko:1}),
 ()=>brez('mgmt','ntp',/^ntp server/,/strežnik NTP/,{redko:1}),
 ()=>brez('static','ssh',/^crypto key generate/,/manjka »crypto key generate/),
 ()=>brez('acl','acl',/^ip access-group/,/manjka »ip access-group/),
 ()=>brez('vrf','vrf',/^vrf forwarding/,/ni v VRF/),
 ()=>brez('vrf','vrf',/^ip address/,/ni naslova IP/,{x:/loopback\s*[1-9]/i}),
 ()=>brez('vrf','vrf',/^tunnel destination/,/manjka cilj tunela/,{redko:1}),
 ()=>brez('dmvpn','dmvpn',/^ip nhrp nhs/,/ni naslova središča/),
 ()=>brez('dmvpn','dmvpn',/^tunnel key/,/ključ tunela .* ne ujema/,{napr:0,redko:1}),
 ()=>brez('dmvpn','dmvpn',/^ip nhrp authentication/,/geslo NHRP/,{redko:1}),
 ()=>brez('dmvpn','dmvpn',/^ip nhrp network-id/,/network-id/),
 ()=>brez('mcast','mcast',/^ip multicast-routing/,/manjka ip multicast-routing/),
 ()=>brez('mcast','mcast',/^ip pim sparse-mode/,/PIM ni vklopljen/),
 ()=>brez('mcast','mcast',/^ip pim (rp-address|rp-candidate)/,/RP/,{napr:0}),
 ()=>brez('sla','sla',/^ip sla schedule/,/manjka »ip sla schedule/),
 ()=>brez('utrd','copp',/^service-policy input COPP/,/manjka »service-policy input COPP/),
 ()=>brez('nadzor','snmp',/^snmp-server user/,/manjka »snmp-server user/),
 ()=>brez('nac','dot1x',/^mab$/,/manjka »mab«/),
 ()=>brez('zbf','zbf',/^zone-member security/,/manjka »zone-member/),
 ()=>brez('ospf','shr',/^write memory/,/ni shranjena/)];
// »shr« je v pregledu samo, kadar konfiguracija ni shranjena
P2.pop();P2.push(()=>{const X=nal(SC('ospf'),1),R=X.R((d,c)=>/^write memory/.test(c)),r=najdi(R,'shr');ok('neshranjeno: ni opozorila',r&&!r.ok);ok('neshranjeno: naslov',/do ponovnega zagona/.test(A.mrDelHtml(R,esc)))},
 // samo to, kar res vpliva na delovanje: brez opisa, hostname ali časovne oblike omrežje še vedno deluje
 ()=>{const X=nal(SC('ospf'),1),R=X.R((d,c)=>/^(description|service|banner|exec-timeout|logging sync|no ip domain|ip ssh version|transport input none)/.test(c));ok('nebistveni ukazi: '+R.filter(r=>!r.ok).map(r=>r.ime+' '+r.L[0]),R.every(r=>r.ok))},
 // tunel brez zaščite na obeh straneh dela, a ni šifriran
 ()=>{const X=nal(SC('ipsec'),1),R=X.R((d,c)=>/^tunnel protection/.test(c)),r=najdi(R,'ipsec');ok('nešifriran tunel: '+JSON.stringify(r),!r.ok&&r.L.some(l=>/ni šifriran/.test(l)))},
 // ugasnjen vmesnik je razlog za OSPF in za povezljivost
 ()=>{const X=nal(SC('ospf'),1),R=X.R((d,c)=>/^no shutdown/.test(c)),r=najdi(R,'ospf');ok('ugasnjen vmesnik: '+(r&&r.L[0]),!r.ok&&r.L.some(l=>/ugasnjen/.test(l)))},
 // neveljaven znak: odgovor naprave s strešico pod pravim znakom, veljaven ukaz brez
 ()=>{const t=A.tujIzpis('R1(config-if)#','no ždo wrt').split('\n');ok('strešica',t[0].indexOf('^')==='R1(config-if)# no '.length&&/^% Invalid input/.test(t[1]));ok('veljaven ukaz',A.tujIzpis('R1#','do write memory')===''&&A.tujIzpis('R1(config-if)#','description Povezava čez Žalec')==='');
  for(const u of['no ždo wrt','ždo wr','ip address 10.0.0.1 255.255.255.0ž','ž','no shutdown“','ip–address dhcp']){const s=A.simNova('r');['en','conf t','int g0/0'].forEach(x=>A.simVnos(s,x));const n=s.log.length;const r=A.simVnos(s,u);ok(`»${u}« je sprejet`,s.log.length===n&&/Invalid input/.test(r.t||''))}});
P2.forEach((f,i)=>{if(i%DELOV===DEL)f()});

console.log(`deluje: ${checks} preverjanj${DELOV>1?` (del ${DEL}/${DELOV})`:''}`);
if(fails.length){console.log(`✗ ${fails.length} napak:\n`+[...new Set(fails)].slice(0,40).join('\n'));process.exit(1)}
console.log('✓ pregled v redu');
