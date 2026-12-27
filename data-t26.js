/* Konfiguracija 2027: celotna vzorčna rešitev za topologijo modula A (PDF 20. 11. 2026), naprava za napravo.
   Naslovi in imena so iz plana kartic (window.PLAN v data-igra.js), zahteve po vzoru naloge 2024.
   Vsaka vaja je ena naprava: koraki so ukazi, specifični za napravo; plonk listek (ref) je celotna konfiguracija z osnovami.
   Gradnik B(dev): k = začetek sekcije (vrstica napredka v trenerju), g = globalni ukaz, o = odpre način, s = ukaz v trenutnem načinu, x = izhod v način, e = privilegirani način. */
(function(){
const R=(d,m)=>d+(!m?'#':m[0]==='!'?'('+m.slice(1)+')#':'('+(m==='c'?'config':'config-'+m)+')#');
const{PW,KEY,LO,L3,ISP,TU}=window.PLAN26;
const VLANS=[[110,'Uporabniki'],[120,'Gosti'],[130,'MGMT'],[140,'Alarm']],ALLOW='110,120,130,140';
const SH=i=>i.replace('GigabitEthernet','Gi');
// globina načina za zamik v plonk listku
const D={c:0,if:1,'if-range':1,subif:1,vlan:1,router:1,line:1,mst:1,keychain:1,'std-nacl':1,'ikev2-proposal':1,'ikev2-policy':1,'ikev2-keyring':1,'ikev2-profile':1,
  '!cfg-crypto-trans':1,'!ipsec-profile':1,'!dhcp-config':1,'keychain-key':2,'router-af':2,'ikev2-keyring-peer':2,'router-af-interface':3,'router-af-topology':3,'':-9};
function B(dev){
  const E=[];let cur='c',sek='';
  const add=(t,a,h,ind,next)=>{E.push({p:R(dev,cur),t,a,h,ind,k:sek});cur=next};
  const b={E,
    k:n=>(sek=n,b),
    g:(t,a,h)=>(add(t,a,h,0,'c'),b),
    o:(m,t,a,h)=>(add(t,a,h,D[m]-1,m),b),
    s:(t,a,h)=>(add(t,a,h,D[cur],cur),b),
    x:(m,t,a,h)=>(add(t,a,h,/^exit-/.test(a)?D[m]:null,m),b),
    e:(t,a,h)=>(add(t,a,h,null,''),b)};
  return b;
}
const first=a=>[].concat(a)[0];
function refOf(E){let prev=0;const L=[];
  E.forEach(x=>{const a=first(x.a);
    // ukazi v privilegiranem načinu (npr. vtp primary) so v listku kot opomba na svojem mestu – brez njih VTPv3 strežnik ne sprejme VLAN-ov
    if(x.ind===null&&x.p.endsWith('#')&&!/\(/.test(x.p)&&!/^(end|exit|write|copy|configure)/.test(a)&&!/^(do )?show /.test(a)){L.push('! privilegirani način: '+a);prev=0;return}
    if(x.ind===null||x.ind<0||/^(do )?show /.test(first(x.a)))return;if(x.ind===0&&prev>0)L.push('!');L.push(' '.repeat(x.ind)+first(x.a));prev=x.ind});
  return L.join('\n');}
// lastnost k: ime sekcije; g: globalni ukaz (vtipkan morda iz podnačina) – za model naprave v navodilih (nalogaDev v app.js)
const stepsOf=E=>E.map(x=>{const s=x.h?[x.p,x.t,x.a,x.h]:[x.p,x.t,x.a];s.g=x.ind===0;s.k=x.k;return s});

/* ---------- gradniki ---------- */
function base(b){
  b.k('Gesla in uporabnik').g('Izklopi DNS iskanje ob napačno vtipkanih ukazih.',['no ip domain lookup','no ip domain-lookup'])
   .g(`Nastavi zgoščeno enable geslo ${PW}.`,`enable secret ${PW}`)
   .g('Šifriraj vsa gesla v konfiguraciji.','service password-encryption')
   .g(`Ustvari uporabnika netadmin s privilegijem 15 in zgoščenim geslom ${PW}.`,`username netadmin privilege 15 secret ${PW}`)
   .k('SSH').g('Nastavi domeno skills.local.',['ip domain name skills.local','ip domain-name skills.local'])
   .g('Ustvari RSA ključ dolžine 2048 bitov.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048'])
   .g('Dovoli samo SSH verzije 2.','ip ssh version 2')
   .k('Konzola in VTY').g('Nastavi sporočilo dneva »Samo za pooblascene« z ločilom #.',['banner motd #Samo za pooblascene#','banner motd # Samo za pooblascene #'])
   .o('line','Odpri konzolo.',['line console 0','line con 0']).s('Zahtevaj prijavo z lokalnim uporabnikom.','login local').s('Sporočila naj ne prekinjajo tipkanja.','logging synchronous')
   .o('line','Odpri VTY linije 0–4.','line vty 0 4').s('Zahtevaj prijavo z lokalnim uporabnikom.','login local').s('Dovoli samo SSH.','transport input ssh')
   .o('line','Odpri ostale VTY linije.',['line vty 5 15','line vty 5 14'],'Zadnja številka linije je na stikalu in usmerjevalniku lahko različna – preveri z ?.').s('Prepovej vse protokole.','transport input none')
   .k('Čas in dnevnik').g('Nastavi časovni pas CET (+1).',['clock timezone CET 1 0','clock timezone CET 1'])
   .g('Nastavi poletni čas CEST (zadnja nedelja marca 2:00 – zadnja nedelja oktobra 3:00).','clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00')
   .g('Dodaj lokalni čas na milisekundo s časovnim pasom in letom pred log zapise.','service timestamps log datetime msec localtime show-timezone year')
   .g('Enako za debug zapise.','service timestamps debug datetime msec localtime show-timezone year')
   .g('Povečaj dnevnik na 200000 vrstic.','logging buffered 200000');
  return b;
}
const hostname=(b,dev,sw)=>{b.k(null).g(`Poimenuj napravo ${dev}.`,`hostname ${dev}`);b.E[0].p=R(sw?'Switch':'Router','c');return b};
const save=b=>b.x('','Vrni se v privilegirani način.','end').e('Shrani konfiguracijo.',['write memory','copy running-config startup-config','write']);
const vtp=(b,mode)=>b.k('VTP').g('Nastavi VTP domeno skills.','vtp domain skills').g('Nastavi VTP verzijo 3.','vtp version 3').g('Nastavi VTP geslo skills@123.','vtp password skills@123')
  .g(`Nastavi VTP način ${mode} za VLAN-e.`,`vtp mode ${mode}`).g(`Nastavi VTP način ${mode} za MST.`,`vtp mode ${mode} mst`).g('Vklopi MST.','spanning-tree mode mst');
function trunk(b,i,to,extra){b.o('if',`Odpri ${SH(i)} (proti ${to}).`,`interface ${i}`).s(`Opiši vrata: ${to}.`,`description ${to}`)
  .s('Nastavi trunk način.','switchport mode trunk').s('Nastavi native VLAN 999.','switchport trunk native vlan 999').s(`Dovoli samo VLAN-e ${ALLOW}.`,`switchport trunk allowed vlan ${ALLOW}`);
  (extra||[]).forEach(([t,a])=>b.s(t,a));return b}
function users(b){
  b.k('Uporabniška vrata');VLANS.forEach(([v],k)=>b.o('if',`Odpri Gi1/0/${10+k}.`,`interface GigabitEthernet1/0/${10+k}`).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${v}.`,`switchport access vlan ${v}`));
  b.k('Zaščita vrat').o('if-range','Odpri vsa uporabniška vrata Gi1/0/10–13.','interface range GigabitEthernet1/0/10-13').s('Opiši vrata: UPORABNIK PC.','description UPORABNIK PC')
   .s('Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']).s('Vklopi BPDU Guard.','spanning-tree bpduguard enable')
   .s('Vklopi port security.','switchport port-security').s('Ob kršitvi ugasni vrata.','switchport port-security violation shutdown')
   .s('Omeji broadcast na 50 %.','storm-control broadcast level 50')
   .g('Samodejno prižgi vrata po kršitvi port security.','errdisable recovery cause psecure-violation').g('Samodejno prižgi vrata po BPDU Guard.','errdisable recovery cause bpduguard').g('Prižgi jih po 30 s.','errdisable recovery interval 30');
  return b}
function snoop(b,trust){b.k('DHCP snooping').g('Vklopi DHCP snooping.','ip dhcp snooping').g('Vklopi ga za VLAN 110 in 120.','ip dhcp snooping vlan 110,120')
  .g('Ne dodajaj opcije 82 (DHCP strežnik je za relayem).','no ip dhcp snooping information option');
  trust.forEach(i=>b.o('if',`Odpri ${SH(i)}.`,`interface ${i}`).s('Zaupaj DHCP odgovorom s tega vmesnika.','ip dhcp snooping trust'));return b}
const mgmt=(b,ip)=>b.k('MGMT').o('if','Odpri SVI za VLAN 130 (MGMT).','interface Vlan130').s(`Nastavi naslov ${ip}/24.`,`ip address ${ip} 255.255.255.0`).s('Prižgi.','no shutdown')
  .g('Nastavi privzeti prehod 10.1.30.1 (HSRP).','ip default-gateway 10.1.30.1');
const ntpCli=b=>b.k('NTP').g('Dodaj prednostni NTP strežnik RTR-HQ-01.','ntp server 10.255.0.11 prefer').g('Dodaj rezervni NTP strežnik RTR-HQ-02.','ntp server 10.255.0.12');
const keychain=b=>b.o('keychain','Ustvari key chain OSPF.','key chain OSPF').o('keychain-key','Ustvari ključ 1.','key 1').s(`Nastavi ključ ${KEY}.`,`key-string ${KEY}`).s('Nastavi algoritem hmac-sha-512.','cryptographic-algorithm hmac-sha-512');
const lo0=(b,d)=>b.k('Loopback').o('if','Ustvari Loopback0.','interface Loopback0').s(`Nastavi naslov ${LO[d]}/32.`,`ip address ${LO[d]} 255.255.255.255`);
function ospfLink(b,i,ip,to){return b.o('if',`Odpri ${SH(i)} (proti ${to}).`,`interface ${i}`).s(`Opiši vrata: ${to}.`,`description ${to}`)
  .s(`Nastavi naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`).s('Prižgi.','no shutdown')}
// OSPF po vrsti kot v Kako deluje: proces → vmesniki → privzeta pot → BFD → overjanje; dod = vmesniki brez sosedov (Loopback0, SVI)
function ospfProc(b,d,ifs,dod,extra){b.k('OSPF').o('router','Zaženi OSPF proces 1.','router ospf 1').s(`Nastavi router-id ${LO[d]}.`,`router-id ${LO[d]}`).s('Vse vmesnike nastavi kot privzeto pasivne.','passive-interface default');
  ifs.forEach(i=>b.s(`Dovoli sosedstvo na ${SH(i)}.`,`no passive-interface ${i}`));
  ifs.forEach(i=>b.o('if',`Odpri ${SH(i)}.`,`interface ${i}`).s('Vključi ga v OSPF 1, area 0.','ip ospf 1 area 0').s('Nastavi tip točka-točka.','ip ospf network point-to-point'));
  ['Loopback0',...(dod||[])].forEach(i=>b.o('if',`Odpri ${SH(i)}.`,`interface ${i}`).s('Vključi ga v OSPF 1, area 0.','ip ospf 1 area 0'));
  if(extra)b.o('router','Znova odpri OSPF proces 1.','router ospf 1');(extra||[]).forEach(([t,a])=>b.s(t,a));
  b.k('BFD');ifs.forEach(i=>b.o('if',`Odpri ${SH(i)}.`,`interface ${i}`).s('Nastavi BFD: pošiljanje in sprejem vsakih 300 ms, večkratnik 3.','bfd interval 300 min_rx 300 multiplier 3').s('Uporabi BFD za OSPF.','ip ospf bfd'));
  b.k('Overjanje OSPF');keychain(b);ifs.forEach(i=>b.o('if',`Odpri ${SH(i)}.`,`interface ${i}`).s('Zaščiti sosedstvo s key chain OSPF.','ip ospf authentication key-chain OSPF'));return b}
function ike(b){
  b.k('IPsec').o('ikev2-proposal','Ustvari IKEv2 proposal IKEv2_PROPOSAL.','crypto ikev2 proposal IKEv2_PROPOSAL').s('Šifriranje aes-cbc-256.','encryption aes-cbc-256').s('Integriteta sha256.','integrity sha256').s('DH skupina 14.','group 14')
   .o('ikev2-policy','Ustvari politiko IKEv2_POLICY.','crypto ikev2 policy IKEv2_POLICY').s('Uporabi proposal IKEv2_PROPOSAL.','proposal IKEv2_PROPOSAL')
   .o('ikev2-keyring','Ustvari keyring IKEv2_KEYRING.','crypto ikev2 keyring IKEv2_KEYRING').o('ikev2-keyring-peer','Dodaj peer ANY.','peer ANY').s('Velja za vse naslove.','address 0.0.0.0 0.0.0.0').s(`Skupni ključ ${KEY}.`,`pre-shared-key ${KEY}`)
   .o('ikev2-profile','Ustvari IKEv2 profil IKEv2_PROFILE_INET.','crypto ikev2 profile IKEv2_PROFILE_INET').s('Ujemaj katerikoli oddaljeni naslov.','match identity remote address 0.0.0.0')
   .s('Oddaljena stran se overi s PSK.','authentication remote pre-share').s('Lokalna stran se overi s PSK.','authentication local pre-share').s('Uporabi keyring IKEv2_KEYRING.','keyring local IKEv2_KEYRING')
   .o('!cfg-crypto-trans','Ustvari transform-set TRANSFORM_SET (AES 256, SHA-HMAC).','crypto ipsec transform-set TRANSFORM_SET esp-aes 256 esp-sha-hmac')
   .o('!ipsec-profile','Ustvari IPsec profil IPSEC_PROFILE_INET.','crypto ipsec profile IPSEC_PROFILE_INET').s('Uporabi transform-set.','set transform-set TRANSFORM_SET').s('Uporabi IKEv2 profil.','set ikev2-profile IKEv2_PROFILE_INET');
  return b}
function tunnel(b,tu,ip,dst,to){return b.o('if',`Ustvari ${tu} (proti ${to}).`,`interface ${tu}`).s(`Opiši: ${to}.`,`description ${to}`).s(`Nastavi naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`)
  .s('Izvor tunela je Gi0/1/0.','tunnel source GigabitEthernet0/1/0').s(`Cilj tunela ${dst}.`,`tunnel destination ${dst}`)}
const zasciti=(b,L)=>L.forEach(tu=>b.o('if',`Odpri ${tu}.`,`interface ${tu}`).s('Zaščiti tunel z IPsec profilom.','tunnel protection ipsec profile IPSEC_PROFILE_INET'));
function eigrp(b,nets,tus,hq,bw){
  b.k('EIGRP').o('router','Zaženi EIGRP z imenom WAN.','router eigrp WAN').o('router-af','Odpri address-family IPv4 z AS 100.','address-family ipv4 unicast autonomous-system 100');
  nets.forEach(([n,w])=>b.s(`Oglašuj ${n}.`,`network ${n} ${w}`));
  b.o('router-af-interface','Odpri privzete nastavitve vmesnikov.','af-interface default').s('Vsi vmesniki naj bodo pasivni.','passive-interface').x('router-af','Zapusti nastavitve vmesnika.','exit-af-interface');
  tus.forEach(t=>{b.o('router-af-interface',`Odpri ${t}.`,`af-interface ${t}`).s('Dovoli sosedstvo.','no passive-interface');
    if(hq)b.s('Oglašuj povzetek 10.1.0.0/18 (VLAN-i CL).','summary-address 10.1.0.0 255.255.192.0');b.x('router-af','Zapusti nastavitve vmesnika.','exit-af-interface')});
  b.x('router','Zapusti address-family.','exit-address-family');
  (bw||[]).forEach(([tu,k])=>b.o('if',`Odpri ${tu}.`,`interface ${tu}`).s(`Nastavi pasovno širino ${k} Kb (${k===1024?'primarni':'rezervni'} tunel).`,`bandwidth ${k}`));
  if(hq)b.k('Redistribucija').o('router','Odpri OSPF proces 1.','router ospf 1').s('Uvozi poti iz EIGRP 100 s podomrežji.','redistribute eigrp 100 subnets')
   .o('router','Odpri EIGRP z imenom WAN.','router eigrp WAN').o('router-af','Odpri address-family IPv4 z AS 100.','address-family ipv4 unicast autonomous-system 100')
   .o('router-af-topology','Odpri osnovno topologijo.','topology base').s('Uvozi OSPF 1 z metriko 100000 10 255 1 1500.','redistribute ospf 1 metric 100000 10 255 1 1500').x('router-af','Zapusti topology base.','exit-af-topology').x('router','Zapusti address-family.','exit-address-family');
  return b}
const tbl=rows=>[['Vmesnik','Naslov','Proti / namen'],...rows];

/* ---------- naprave ---------- */
const labs=[];
function dev(id,d,sw,title,theory,rows,build,verify){
  const b=hostname(B(d),d,sw);build(b);save(b);b.E[0].k=b.E[1].k;b.E=window.VRSTNI.uredi(b.E); // ime naprave spada v prvo sekcijo
  const bb=base(B(d));bb.E=window.VRSTNI.uredi(bb.E);
  labs.push({id,title,dev:[d],theory:['Najprej nastavi osnove (vaja »Osnove – vse naprave«); v plonk listku so na začetku.',...theory],tbl:tbl(rows),tblTitle:'Vmesniki in naslovi',
    ref:`hostname ${d}\n!\n`+refOf(bb.E)+'\n!\n'+refOf(b.E.slice(1)),verify,steps:stepsOf(b.E)});
}

// osnove (enako na vseh napravah)
{const b=B('ASW-01');base(b);save(b);b.E=window.VRSTNI.uredi(b.E); // vrstni red iz Kako deluje (vrstni-red.js)
 labs.push({id:'t26-osnove',title:'Osnove – vse naprave',dev:['vseh 10 naprav'],theory:['Te ukaze vtipkaš na vsaki napravi modula A (ASW-01/02/03, DSW-01/02, RTR-HQ-01/02, RTR-BR-01/02, ASW-BR-01) takoj za hostname. RTR-ISP je ponudnikov in ga ne nastavljaš.',
  'Vrstni red: ime → gesla → uporabnik → domena → RSA ključ (potrebuje ime in domeno) → SSH → linije VTY → konzola.','Geslo za vse: '+PW+'. Domena skills.local. Uporabnik netadmin (privilegij 15).'],
  ref:refOf(b.E),verify:['show running-config','show ip ssh','show clock detail','show users'],steps:stepsOf(b.E)})}


function routedLink(b,i,ip,to){return b.o('if',`Odpri ${SH(i)} (proti ${to}).`,`interface ${i}`).s(`Opiši vrata: ${to}.`,`description ${to}`).s('Spremeni v L3 vrata.','no switchport')
  .s(`Nastavi naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`).s('Prižgi.','no shutdown')}
function svis(b,d){const h=d==='DSW-01'?2:3,h6=d==='DSW-01'?1:2;
  VLANS.forEach(([v])=>{const n=(v-100),act=(v<=120)===(d==='DSW-01');
    b.o('if',`Odpri SVI za VLAN ${v}.`,`interface Vlan${v}`).s(`Nastavi naslov 10.1.${n}.${h}/24.`,`ip address 10.1.${n}.${h} 255.255.255.0`).s(`Nastavi IPv6 naslov 2001:db8:1:${v}::${h6}/64.`,`ipv6 address 2001:db8:1:${v}::${h6}/64`);
    if(d==='DSW-02')b.s('Prepreči pošiljanje RA (RA pošilja samo DSW-01).','ipv6 nd ra suppress all');
    b.s('Nastavi HSRP verzijo 2.','standby version 2').s(`Navidezni naslov 10.1.${n}.1 (skupina ${v}).`,`standby ${v} ip 10.1.${n}.1`).s(`Prioriteta ${act?110:100} (${act?'aktiven':'rezerva'}).`,`standby ${v} priority ${act?110:100}`).s('Po izpadu naj spet prevzame vlogo aktivnega.',`standby ${v} preempt`)
     .s(`Zaščiti HSRP z MD5 ključem ${KEY}.`,`standby ${v} authentication md5 key-string ${KEY}`);
    if(v<=120)b.s('Posreduj DHCP na 10.1.250.10.','ip helper-address 10.1.250.10').s('Posreduj DHCP na 10.1.250.20.','ip helper-address 10.1.250.20');
    b.s('Prižgi.','no shutdown')});return b}
function dsw(d){const one=d==='DSW-01',a=one?1:2,o=3-a,[l1,l2]=L3.filter(x=>x[0]===d);
  dev(one?'t26-dsw01':'t26-dsw02',d,true,one?'DSW-01 – distribucija (VTP primary)':'DSW-02 – distribucija',[
    one?'VTP primary za VLAN-e in MST: šele ko je primary, lahko ustvari VLAN-e in MST regijo – zato najprej vtp primary (v privilegiranem načinu), nato VLAN-i.':'VTP odjemalec: VLAN-e in MST regijo dobi z DSW-01, zato jih tu ne ustvarjaš.',
    `MST vrh za instanco ${a} (prioriteta 4096), rezerva za instanco ${o} (8192). HSRP aktiven za VLAN ${one?'110 in 120':'130 in 140'} (prioriteta 110).`,
    'Routed povezavi do RTR-HQ-01 in RTR-HQ-02 (/30) z OSPF točka-točka, key chain in BFD. SVI-ji in Loopback0 so v OSPF area 0, pasivni.',
    'DHCP za VLAN 110 in 120 posreduje na strežnika 10.1.250.10 in 10.1.250.20 (kot 2024).'],
   [[SH(l1[1]),l1[6]+'/30',l1[2]+' '+SH(l1[3])+' (routed)'],[SH(l2[1]),l2[6]+'/30',l2[2]+' '+SH(l2[3])+' (routed)'],['Gi1/0/3','trunk',(one?'ASW-02':'ASW-03')+' Gi1/0/1'],['Gi1/0/21–24','Po10 trunk',(one?'DSW-02':'DSW-01')+' (LACP)'],
    ['Vlan110–140',`10.1.x0.${one?2:3}/24`,`HSRP .1 · IPv6 2001:db8:1:<VLAN>::${one?1:2}/64`],['Loopback0',LO[d]+'/32','router-id, OSPF']],
   b=>{
    if(one){vtp(b,'server');b.x('','Vrni se v privilegirani način.','end').e('Postani VTP primary za VLAN-e (potrdi z y).',['vtp primary vlan','vtp primary'],'Ukaz je v privilegiranem načinu.').e('Postani VTP primary za MST.','vtp primary mst')
      .o('c','Vstopi v globalni nastavitveni način.','configure terminal');
     b.k('VLAN-i');VLANS.forEach(([v,n])=>b.o('vlan',`Ustvari VLAN ${v}.`,`vlan ${v}`).s(`Poimenuj ga ${n}.`,`name ${n}`));b.o('vlan','Ustvari native VLAN 999.','vlan 999').s('Poimenuj ga NATIVE.','name NATIVE');
     b.k('MST').o('mst','Vstopi v MST nastavitve.','spanning-tree mst configuration').s('Poimenuj regijo skills.','name skills').s('Nastavi revizijo 1.','revision 1').s('Instanca 1: VLAN 1, 110, 120.','instance 1 vlan 1,110,120').s('Instanca 2: VLAN 130, 140.','instance 2 vlan 130,140').x('c','Zapusti MST nastavitve (spremembe se uveljavijo).','exit')}
    else vtp(b,'client');
    b.k('MST').g(`Prioriteta 4096 za instanco ${a} (vrh).`,`spanning-tree mst ${a} priority 4096`).g(`Prioriteta 8192 za instanco ${o} (rezerva).`,`spanning-tree mst ${o} priority 8192`)
     .k('Usmerjanje').g('Vklopi IPv4 usmerjanje.','ip routing').g('Vklopi IPv6 usmerjanje.','ipv6 unicast-routing');
    b.k('EtherChannel').o('if-range',`Odpri Gi1/0/21–24 (proti ${one?'DSW-02':'DSW-01'}).`,'interface range GigabitEthernet1/0/21-24').s('Ugasni jih pred združevanjem.','shutdown').s('Dodaj jih v skupino 10, LACP aktivno.','channel-group 10 mode active').s('Pošiljaj LACP pakete vsako sekundo.','lacp rate fast','Kjer je podprto (3650 da, 2960 ne).').s('Prižgi jih.','no shutdown');
    trunk(b,'Port-channel10',one?'DSW-02':'DSW-01');b.k('Trunk');trunk(b,'GigabitEthernet1/0/3',one?'ASW-02':'ASW-03',[['Prepreči, da bi stikalo za temi vrati postalo vrh drevesa.','spanning-tree guard root']]);
    b.k('Povezave do HQ');routedLink(b,l1[1],l1[6],l1[2]);routedLink(b,l2[1],l2[6],l2[2]);
    lo0(b,d);b.k('SVI in HSRP');svis(b,d);
    ospfProc(b,d,[l1[1],l2[1]],VLANS.map(([v])=>'Vlan'+v));ntpCli(b)},
   ['show vtp status','show spanning-tree mst','show etherchannel summary','show standby brief','show ip ospf neighbor','show bfd neighbors','show ip route ospf']);
}
dsw('DSW-01');dsw('DSW-02');

function asw(d){const n=+d.slice(-1),mid=n>1;
  const up=n===1?[['GigabitEthernet1/0/1','ASW-02'],['GigabitEthernet1/0/2','ASW-03']]:[['GigabitEthernet1/0/1',n===2?'DSW-01':'DSW-02'],['GigabitEthernet1/0/2','ASW-01']];
  dev('t26-asw0'+n,d,true,`${d} – dostopno stikalo`,[
    'VTP odjemalec za VLAN-e in MST (VLAN-e dobi z DSW-01).',
    n===1?'ASW-01 nima neposredne povezave na distribucijo: gre prek ASW-02 ali ASW-03 – trikotnik, zato STP eno pot blokira.':`Uplink Gi1/0/1 na ${up[0][1]}, Po10 (Gi1/0/23–24, LACP) z ${n===2?'ASW-03':'ASW-02'}.`,
    'Uporabniška vrata Gi1/0/10–13: access v VLAN 110/120/130/140, PortFast, BPDU Guard, port security, storm control.',
    'DHCP snooping za VLAN 110 in 120; vse povezave med stikali so zaupanja vredne. Upravljanje prek VLAN 130 (MGMT).'],
   [...up.map(([i,t])=>[SH(i),'trunk',t]),...(mid?[['Gi1/0/23–24','Po10 trunk',n===2?'ASW-03':'ASW-02']]:[]),['Gi1/0/10–13','access 110/120/130/140','uporabniki'],['Vlan130',`10.1.30.1${n}/24`,'upravljanje, prehod 10.1.30.1']],
   b=>{vtp(b,'client');
    if(mid){b.k('EtherChannel').o('if-range',`Odpri Gi1/0/23–24 (proti ${n===2?'ASW-03':'ASW-02'}).`,'interface range GigabitEthernet1/0/23-24').s('Ugasni ju pred združevanjem.','shutdown').s('Dodaj ju v skupino 10, LACP aktivno.','channel-group 10 mode active').s('Prižgi ju.','no shutdown');
      trunk(b,'Port-channel10',n===2?'ASW-03':'ASW-02')}
    b.k('Trunk');up.forEach(([i,t])=>trunk(b,i,t));users(b);snoop(b,[...up.map(x=>x[0]),...(mid?['Port-channel10']:[])]);mgmt(b,`10.1.30.1${n}`);ntpCli(b)},
   ['show vtp status','show interfaces trunk','show etherchannel summary','show port-security','show ip dhcp snooping']);
}
asw('ASW-02');asw('ASW-03');asw('ASW-01');

function hq(d){const one=d==='RTR-HQ-01',links=L3.filter(x=>x[2]===d),[wan,isp]=ISP[d],tus=TU.filter(x=>x[0]===d),o=one?'RTR-HQ-02':'RTR-HQ-01';
  dev(one?'t26-hq01':'t26-hq02',d,false,`${d} – robni usmerjevalnik`,[
    'Proti DSW: OSPF 1 area 0 (točka-točka, key chain, BFD), privzeta pot proti ponudniku in default-information originate.',
    'Proti podružnicama: GRE tunela z IPsec (IKEv2, PSK), EIGRP WAN (AS 100) samo na tunelih, povzetek 10.1.0.0/18.',
    'Redistribucija v obe smeri: EIGRP → OSPF (subnets), OSPF → EIGRP (metrika 100000 10 255 1 1500).',
    'PAT za 10.0.0.0/8 na naslov Gi0/1/0. BGP AS 65001 proti ponudniku (AS 64496) oglašuje javni bazen 198.51.100.0/29 (pot na Null0, da je v tabeli).',
    `NTP: stratum 1 v paru z ${o}.`],
   [...links.map(l=>[SH(l[3]),l[5]+'/30',l[0]+' '+SH(l[1])]),['Gi0/1/0',wan+'/30',`RTR-ISP (${isp})`],...tus.map(t=>[t[1],t[5]+'/30',t[2]+' (GRE/IPsec)']),['Loopback0',LO[d]+'/32','router-id']],
   b=>{b.k('Povezave do DSW');links.forEach(l=>ospfLink(b,l[3],l[5],l[0]));
    b.k('Ponudnik').o('if','Odpri Gi0/1/0 (proti RTR-ISP).','interface GigabitEthernet0/1/0').s('Opiši vrata: RTR-ISP.','description RTR-ISP').s(`Nastavi naslov ${wan}/30.`,`ip address ${wan} 255.255.255.252`).s('Prižgi.','no shutdown')
     .g(`Privzeta pot proti ponudniku (${isp}).`,`ip route 0.0.0.0 0.0.0.0 ${isp}`);
    lo0(b,d);ospfProc(b,d,links.map(l=>l[3]),[],[['Razširi privzeto pot v OSPF.','default-information originate']]);
    b.k('NAT');links.forEach(l=>b.o('if',`Odpri ${SH(l[3])}.`,`interface ${l[3]}`).s('Označi ga kot notranjega za NAT.','ip nat inside'));b.o('if','Odpri Gi0/1/0.','interface GigabitEthernet0/1/0').s('Označi ga kot zunanjega za NAT.','ip nat outside');
    b.o('std-nacl','Ustvari standardni ACL NAT-LAN.','ip access-list standard NAT-LAN').s('Dovoli 10.0.0.0/8.','permit 10.0.0.0 0.255.255.255')
     .g('PAT na naslov Gi0/1/0.','ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload')
     .k('BGP').g('Pot za javni bazen na Null0 (da ga BGP lahko oglašuje).','ip route 198.51.100.0 255.255.255.248 Null0')
     .o('router','Zaženi BGP v AS 65001.','router bgp 65001').s(`Nastavi router-id ${LO[d]}.`,`bgp router-id ${LO[d]}`).s(`Dodaj soseda ${isp} v AS 64496.`,`neighbor ${isp} remote-as 64496`)
     .s('Seja gre s fizičnega vmesnika Gi0/1/0.',`neighbor ${isp} update-source GigabitEthernet0/1/0`).s('Oglašuj javni bazen 198.51.100.0/29.','network 198.51.100.0 mask 255.255.255.248');
    b.k('Tuneli');tus.forEach(t=>tunnel(b,t[1],t[5],ISP[t[2]][0],t[2]));ike(b);zasciti(b,tus.map(t=>t[1]));
    eigrp(b,tus.map(t=>[t[4],'0.0.0.3']),tus.map(t=>t[1]),true);
    b.k('NTP').g('NTP strežnik stratum 1.','ntp master 1').g('NTP pakete pošiljaj z Loopback0.','ntp source Loopback0').g(`${o} (${LO[o]}) je NTP par.`,`ntp peer ${LO[o]}`)},
   ['show ip ospf neighbor','show bfd neighbors','show ip eigrp neighbors','show ip bgp summary','show crypto ikev2 sa','show ip nat translations','show ip route']);
}
hq('RTR-HQ-01');hq('RTR-HQ-02');

function br(d){const one=d==='RTR-BR-01',[wan,isp]=ISP[d],tus=TU.filter(x=>x[2]===d);
  dev(one?'t26-br01':'t26-br02',d,false,one?'RTR-BR-01 – podružnica PE-01':'RTR-BR-02 – podružnica PE-02',[
    one?'LAN PE-01: router-on-a-stick na Gi0/0/1.100 (VLAN 100, 10.10.100.0/24) in DHCP bazen PE-100.':'PE-02 nima stikala: LAN 10.20.100.0/24 simuliraš z Loopback1.',
    'Tunel do RTR-HQ-01 je primaren (bandwidth 1024), do RTR-HQ-02 rezerven (512) – EIGRP izbere pot z večjo pasovno širino.',
    'IPsec (IKEv2, PSK) enako kot na HQ. EIGRP WAN AS 100: tuneli, LAN in Loopback0; sosedstvo samo na tunelih.'],
   [['Gi0/1/0',wan+'/30',`RTR-ISP (${isp})`],...(one?[['Gi0/0/1','—','ASW-BR-01 (trunk)'],['Gi0/0/1.100','10.10.100.1/24','VLAN 100 Zaposleni_PE']]:[['Loopback1','10.20.100.1/24','LAN PE-02']]),
    ...tus.map(t=>[t[3],t[6]+'/30',t[0]+' (GRE/IPsec)']),['Loopback0',LO[d]+'/32','router-id']],
   b=>{b.k('Ponudnik').o('if','Odpri Gi0/1/0 (proti RTR-ISP).','interface GigabitEthernet0/1/0').s('Opiši vrata: RTR-ISP.','description RTR-ISP').s(`Nastavi naslov ${wan}/30.`,`ip address ${wan} 255.255.255.252`).s('Prižgi.','no shutdown')
     .g(`Privzeta pot proti ponudniku (${isp}).`,`ip route 0.0.0.0 0.0.0.0 ${isp}`);
    b.k(one?'LAN in DHCP':'LAN');if(one){b.o('if','Odpri Gi0/0/1 (proti ASW-BR-01).','interface GigabitEthernet0/0/1').s('Prižgi fizični vmesnik.','no shutdown')
      .o('subif','Odpri podvmesnik .100.','interface GigabitEthernet0/0/1.100').s('Oznaka 802.1Q za VLAN 100.','encapsulation dot1Q 100').s('Nastavi naslov 10.10.100.1/24.','ip address 10.10.100.1 255.255.255.0')
      .g('Izključi 10.10.100.1 – 10.10.100.10 iz deljenja.','ip dhcp excluded-address 10.10.100.1 10.10.100.10')
      .o('!dhcp-config','Ustvari DHCP bazen PE-100.','ip dhcp pool PE-100').s('Omrežje 10.10.100.0/24.','network 10.10.100.0 255.255.255.0').s('Privzeti prehod 10.10.100.1.','default-router 10.10.100.1')}
    else b.o('if','Ustvari Loopback1 (LAN PE-02).','interface Loopback1').s('Nastavi naslov 10.20.100.1/24.','ip address 10.20.100.1 255.255.255.0');
    lo0(b,d);b.k('Tuneli');tus.forEach(t=>tunnel(b,t[3],t[6],ISP[t[0]][0],t[0]));ike(b);zasciti(b,tus.map(t=>t[3]));
    eigrp(b,[...tus.map(t=>[t[4],'0.0.0.3']),[one?'10.10.100.0':'10.20.100.0','0.0.0.255'],[LO[d],'0.0.0.0']],tus.map(t=>t[3]),false,tus.map(t=>[t[3],t[0]==='RTR-HQ-01'?1024:512]));
    ntpCli(b)},
   ['show ip eigrp neighbors','show ip route eigrp','show crypto ipsec sa','show interfaces tunnel 1'].concat(one?['show ip dhcp binding']:[]));
}
br('RTR-BR-01');

dev('t26-aswbr','ASW-BR-01',true,'ASW-BR-01 – stikalo PE-01',['Samostojno stikalo podružnice (brez VTP domene CL). VLAN 100 Zaposleni_PE, trunk do RTR-BR-01 (router-on-a-stick).'],
 [['Gi1/0/1','trunk (VLAN 100)','RTR-BR-01 Gi0/0/1'],['Gi1/0/10–13','access VLAN 100','zaposleni']],
 b=>{b.k('VLAN').o('vlan','Ustvari VLAN 100.','vlan 100').s('Poimenuj ga Zaposleni_PE.','name Zaposleni_PE')
  .k('Trunk').o('if','Odpri Gi1/0/1 (proti RTR-BR-01).','interface GigabitEthernet1/0/1').s('Opiši vrata: RTR-BR-01.','description RTR-BR-01').s('Nastavi trunk način.','switchport mode trunk').s('Dovoli samo VLAN 100.','switchport trunk allowed vlan 100')
  .k('Uporabniška vrata').o('if-range','Odpri Gi1/0/10–13.','interface range GigabitEthernet1/0/10-13').s('Opiši vrata: UPORABNIK PC.','description UPORABNIK PC').s('Nastavi vrata kot dostopna.','switchport mode access').s('Dodeli vrata VLAN-u 100.','switchport access vlan 100')
  .s('Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']).s('Vklopi BPDU Guard.','spanning-tree bpduguard enable');ntpCli(b)},
 ['show vlan brief','show interfaces trunk']);
br('RTR-BR-02');

window.TRACKS=window.TRACKS||[];
window.TRACKS.push({id:'t26',name:'Konfiguracija 2027',mode:'ios',labs});
})();
