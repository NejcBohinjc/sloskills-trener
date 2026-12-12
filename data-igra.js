/* Igra s karticami – modul A (topologija 2027, zahteve v slogu naloge 2024).
   Kartica: {id, tema, title, gen(p)} -> {dev, req, steps}; p.pick(seznam) izbere naključno vrednost.
   Korak: [poziv, naloga, odgovor ali [odgovori], namig]. Kartice so urejene po vrstnem redu gradnje omrežja. */
(function(){
const R=(d,m)=>d+(!m?'#':m[0]==='!'?'('+m.slice(1)+')#':'('+(m==='c'?'config':'config-'+m)+')#');
const PW='SuperGeslo@2027',KEY='Skills@2027';
const LO={'DSW-01':'10.255.0.1','DSW-02':'10.255.0.2','RTR-HQ-01':'10.255.0.11','RTR-HQ-02':'10.255.0.12','RTR-BR-01':'10.255.0.21','RTR-BR-02':'10.255.0.22','ASW-01':'10.255.0.31','ASW-02':'10.255.0.32','ASW-03':'10.255.0.33'};
const VL={110:'Uporabniki',120:'Gosti',130:'MGMT',140:'Alarm'};
const SW=['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02'],ASW=['ASW-01','ASW-02','ASW-03'],DSW=['DSW-01','DSW-02'],HQ=['RTR-HQ-01','RTR-HQ-02'],BR=['RTR-BR-01','RTR-BR-02'];
const ALL=[...SW,...HQ,...BR,'ASW-BR-01'];
// povezave DSW – RTR-HQ (/30): [dsw, vmesnik dsw, hq, vmesnik hq, omrežje, ip hq, ip dsw]
const L3=[['DSW-01','GigabitEthernet1/0/1','RTR-HQ-01','GigabitEthernet0/0/0','10.0.1.0','10.0.1.1','10.0.1.2'],
          ['DSW-01','GigabitEthernet1/0/2','RTR-HQ-02','GigabitEthernet0/0/0','10.0.1.4','10.0.1.5','10.0.1.6'],
          ['DSW-02','GigabitEthernet1/0/1','RTR-HQ-01','GigabitEthernet0/0/1','10.0.1.8','10.0.1.9','10.0.1.10'],
          ['DSW-02','GigabitEthernet1/0/2','RTR-HQ-02','GigabitEthernet0/0/1','10.0.1.12','10.0.1.13','10.0.1.14']];
const ISP={'RTR-HQ-01':['203.0.113.2','203.0.113.1'],'RTR-HQ-02':['203.0.113.6','203.0.113.5'],'RTR-BR-01':['203.0.113.10','203.0.113.9'],'RTR-BR-02':['203.0.113.14','203.0.113.13']};
// tuneli: [hq, tunel na hq, br, tunel na br, omrežje, ip hq, ip br]
const TU=[['RTR-HQ-01','Tunnel1','RTR-BR-01','Tunnel1','172.16.11.0','172.16.11.1','172.16.11.2'],
          ['RTR-HQ-01','Tunnel2','RTR-BR-02','Tunnel1','172.16.12.0','172.16.12.1','172.16.12.2'],
          ['RTR-HQ-02','Tunnel1','RTR-BR-01','Tunnel2','172.16.21.0','172.16.21.1','172.16.21.2'],
          ['RTR-HQ-02','Tunnel2','RTR-BR-02','Tunnel2','172.16.22.0','172.16.22.1','172.16.22.2']];
const short=i=>i.replace('GigabitEthernet','Gi');
const act=v=>v<=120?'DSW-01':'DSW-02'; // aktivni HSRP / MST root

window.PLAN=[
['VLAN','110 Uporabniki 10.1.10.0/24 · 120 Gosti 10.1.20.0/24 · 130 MGMT 10.1.30.0/24 · 140 Alarm 10.1.40.0/24 · 999 native'],
['Prehodi CL','HSRP .1 · DSW-01 .2 · DSW-02 .3 · IPv6 2001:db8:1:<VLAN>::/64 (DSW-01 ::1, DSW-02 ::2)'],
['Aktivni DSW','DSW-01 za VLAN 110, 120 (MST inst. 1) · DSW-02 za VLAN 130, 140 (MST inst. 2)'],
['Loopback0','DSW-01 .1 · DSW-02 .2 · RTR-HQ-01 .11 · RTR-HQ-02 .12 · RTR-BR-01 .21 · RTR-BR-02 .22 · ASW .31–.33 (10.255.0.x/32)'],
['DSW ↔ RTR-HQ','DSW-01 Gi1/0/1–HQ-01 10.0.1.0/30 · DSW-01 Gi1/0/2–HQ-02 10.0.1.4/30 · DSW-02 Gi1/0/1–HQ-01 10.0.1.8/30 · DSW-02 Gi1/0/2–HQ-02 10.0.1.12/30 (HQ ima nižji naslov)'],
['Vmesniki','DSW Gi1/0/3 → ASW · DSW Gi1/0/21–24 = Po10 · ASW-02/03 Gi1/0/1 → DSW, Gi1/0/23–24 = Po1 · uporabniki Gi1/0/10–13 · RTR-HQ Gi0/0/0 → DSW-01, Gi0/0/1 → DSW-02, Gi0/1/0 → ISP · RTR-BR-01 Gi0/0/1 → ASW-BR-01'],
['Ponudnik','HQ-01 203.0.113.2/30 · HQ-02 .6 · BR-01 .10 · BR-02 .14 (ISP ima en naslov nižje) · javni bazen CL 198.51.100.0/29'],
['Tuneli','HQ-01↔BR-01 172.16.11.0/30 · HQ-01↔BR-02 172.16.12.0/30 · HQ-02↔BR-01 172.16.21.0/30 · HQ-02↔BR-02 172.16.22.0/30 (HQ .1)'],
['PE','PE-01 VLAN 100 10.10.100.0/24 (RTR-BR-01 .1) · PE-02 Loopback1 10.20.100.1/24'],
['Ostalo','AS CL 65001, ISP 64496 · OSPF 1 area 0 · EIGRP WAN AS 100 · domena skills.local · netadmin / '+PW+' · VTP skills / skills@123 · ključi '+KEY]
];

window.TEME=[['osnove','Osnove'],['l2','Stikala L2'],['l3','L3 in HSRP'],['usm','Usmerjanje'],['wan','WAN in VPN'],['varn','Varnost']];

window.CARDS=[
/* ---------- osnove ---------- */
{id:'ime',tema:'osnove',title:'Ime in geslo',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:`Napravi nastavi ime ${d}, enable geslo ${PW} (zgoščeno) in šifriraj vsa gesla.`,
 steps:[[R(d.startsWith('RTR')?'Router':'Switch','c'),`Ime naprave ${d}.`,`hostname ${d}`],
  [R(d,'c'),`Enable geslo ${PW} – zgoščeno, ne v čistem besedilu.`,`enable secret ${PW}`],
  [R(d,'c'),'Šifriraj vsa gesla v konfiguraciji.','service password-encryption']]}}},

{id:'user',tema:'osnove',title:'Lokalni uporabnik in SSH ključ',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:`Uporabnik netadmin s polnimi pravicami, domena skills.local in RSA ključ 2048 bitov.`,
 steps:[[R(d,'c'),`Uporabnik netadmin, privilege 15, geslo ${PW}.`,`username netadmin privilege 15 secret ${PW}`],
  [R(d,'c'),'Domena skills.local.',['ip domain-name skills.local','ip domain name skills.local']],
  [R(d,'c'),'RSA ključ dolžine 2048.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048']]]}}},

{id:'vty',tema:'osnove',title:'Samo SSHv2 na prvih 5 linijah',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:'Oddaljen dostop samo s SSHv2 in lokalnim uporabnikom na prvih pet navideznih terminalov.',
 steps:[[R(d,'c'),'Samo SSH verzija 2.','ip ssh version 2'],
  [R(d,'c'),'Odpri prvih pet VTY linij.','line vty 0 4'],
  [R(d,'line'),'Prijava z lokalnim uporabnikom.','login local'],
  [R(d,'line'),'Dovoli samo SSH.','transport input ssh']]}}},

{id:'cas',tema:'osnove',title:'Čas in dnevniki',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:'Časovni pas CET/CEST (Ljubljana) in točni časovni žigi v dnevniku.',
 steps:[[R(d,'c'),'Časovni pas CET, +1.','clock timezone CET 1 0'],
  [R(d,'c'),'Poletni čas CEST: zadnja nedelja marca 2:00 – zadnja nedelja oktobra 3:00.','clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00'],
  [R(d,'c'),'Log zapisi: datum, milisekunde, lokalni čas, časovni pas, leto.','service timestamps log datetime msec localtime show-timezone year']]}}},

{id:'motd',tema:'osnove',title:'Sporočilo dneva in dnevnik',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:'Sporočilo dneva in dnevnik velikosti 200 000.',
 steps:[[R(d,'c'),'Sporočilo dneva »Samo za pooblascene« z ločilom #.','banner motd #Samo za pooblascene#'],
  [R(d,'c'),'Povečaj dnevnik na 200000.','logging buffered 200000'],
  [R(d,'c'),'Izklopi DNS iskanje ob tipkarskih napakah.',['no ip domain-lookup','no ip domain lookup']]]}}},

{id:'lo0',tema:'osnove',title:'Loopback0',gen:p=>{const d=p.pick(Object.keys(LO));return{dev:d,
 req:`Na ${d} nastavi Loopback0 z naslovom ${LO[d]}/32.`,
 steps:[[R(d,'c'),'Ustvari Loopback0.','interface Loopback0'],
  [R(d,'if'),`Naslov ${LO[d]}/32.`,`ip address ${LO[d]} 255.255.255.255`]]}}},

{id:'urgent',tema:'osnove',title:'Politika gesel CB-URGENT',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:'Politika gesel CB-URGENT: vsaj 10 znakov, en poseben, en velik in en mali znak.',
 steps:[[R(d,'c'),'Ustvari politiko CB-URGENT.','aaa common-criteria policy CB-URGENT'],
  [R(d,'cc-policy'),'Najmanj 10 znakov.','min-length 10'],
  [R(d,'cc-policy'),'Vsaj 1 poseben znak.','special-case 1'],
  [R(d,'cc-policy'),'Vsaj 1 velika črka.','upper-case 1'],
  [R(d,'cc-policy'),'Vsaj 1 mala črka.','lower-case 1']]}}},

/* ---------- stikala L2 ---------- */
{id:'vtp',tema:'l2',title:'VTP verzija 3',gen:p=>{const d=p.pick(SW);return{dev:d,
 req:'VTP v3, domena skills, geslo skills@123.',
 steps:[[R(d,'c'),'Domena skills.','vtp domain skills'],
  [R(d,'c'),'Verzija 3.','vtp version 3'],
  [R(d,'c'),'Geslo skills@123.','vtp password skills@123']]}}},

{id:'vtpprim',tema:'l2',title:'VTP primary strežnik',gen:()=>({dev:'DSW-01',
 req:'DSW-01 je primarni strežnik za VLAN-e in MST, ostala stikala so odjemalci.',
 steps:[[R('DSW-01','c'),'Način server.','vtp mode server'],
  [R('DSW-01','c'),'Server tudi za MST.','vtp mode server mst'],
  [R('DSW-01','c'),'Nazaj v privilegirani način.','end'],
  [R('DSW-01'),'Postani primary za VLAN-e.',['vtp primary vlan','vtp primary'],'Ukaz je v privilegiranem načinu, ne v config.']]})},

{id:'vtpcli',tema:'l2',title:'VTP odjemalec',gen:p=>{const d=p.pick(['ASW-01','ASW-02','ASW-03','DSW-02']);return{dev:d,
 req:`${d} naj bo odjemalec za VLAN-e in MST.`,
 steps:[[R(d,'c'),'Odjemalec za VLAN-e.','vtp mode client'],
  [R(d,'c'),'Odjemalec za MST.','vtp mode client mst']]}}},

{id:'vlan',tema:'l2',title:'Ustvari VLAN-a',gen:p=>{const a=p.pick([110,130]),b=a+10;return{dev:'DSW-01',
 req:`Na VTP strežniku ustvari VLAN ${a} (${VL[a]}) in ${b} (${VL[b]}).`,
 steps:[[R('DSW-01','c'),`Ustvari VLAN ${a}.`,`vlan ${a}`],
  [R('DSW-01','vlan'),`Ime ${VL[a]}.`,`name ${VL[a]}`],
  [R('DSW-01','vlan'),`Ustvari VLAN ${b}.`,`vlan ${b}`],
  [R('DSW-01','vlan'),`Ime ${VL[b]}.`,`name ${VL[b]}`]]}}},

{id:'access',tema:'l2',title:'Uporabniška vrata',gen:p=>{const d=p.pick(ASW),i=p.pick([10,11,12,13]),v=110+(i-10)*10;return{dev:d,
 req:`GigabitEthernet1/0/${i} na ${d} pripada VLAN-u ${v}.`,
 steps:[[R(d,'c'),`Odpri Gi1/0/${i}.`,`interface GigabitEthernet1/0/${i}`],
  [R(d,'if'),'Access način.','switchport mode access'],
  [R(d,'if'),`VLAN ${v}.`,`switchport access vlan ${v}`]]}}},

{id:'trunk',tema:'l2',title:'Trunk do distribucije',gen:p=>{const d=p.pick(['ASW-02','ASW-03']),u=d==='ASW-02'?'DSW-01':'DSW-02';return{dev:d,
 req:`Uplink ${d} → ${u} (Gi1/0/1): trunk, native VLAN 999, samo VLAN-i 110–140.`,
 steps:[[R(d,'c'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1'],
  [R(d,'if'),'Trunk način.','switchport mode trunk'],
  [R(d,'if'),'Native VLAN 999.','switchport trunk native vlan 999'],
  [R(d,'if'),'Dovoli samo 110, 120, 130, 140.','switchport trunk allowed vlan 110,120,130,140']]}}},

{id:'po10',tema:'l2',title:'EtherChannel DSW-01 ↔ DSW-02',gen:p=>{const d=p.pick(DSW);return{dev:d,
 req:'Štiri povezave Gi1/0/21–24 združi z nelastniškim protokolom v skupino 10, kontrolni paketi vsako sekundo.',
 steps:[[R(d,'c'),'Odpri Gi1/0/21 do 24.','interface range GigabitEthernet1/0/21-24'],
  [R(d,'if-range'),'Skupina 10, LACP aktivno.','channel-group 10 mode active'],
  [R(d,'if-range'),'LACP paketi vsako sekundo.','lacp rate fast'],
  [R(d,'if-range'),'Odpri nastali logični vmesnik.','interface Port-channel10'],
  [R(d,'if'),'Naj bo trunk.','switchport mode trunk']]}}},

{id:'po1',tema:'l2',title:'EtherChannel ASW-02 ↔ ASW-03',gen:p=>{const d=p.pick(['ASW-02','ASW-03']);return{dev:d,
 req:'Povezavi Gi1/0/23–24 med ASW-02 in ASW-03 združi z LACP v skupino 1.',
 steps:[[R(d,'c'),'Odpri Gi1/0/23 do 24.','interface range GigabitEthernet1/0/23-24'],
  [R(d,'if-range'),'Skupina 1, LACP aktivno.','channel-group 1 mode active'],
  [R(d,'if-range'),'Preveri skupino.','do show etherchannel summary']]}}},

{id:'mst',tema:'l2',title:'MST regija',gen:p=>{const d=p.pick(SW);return{dev:d,
 req:'MST, regija skills, revizija 1: instanca 1 = VLAN 1, 110, 120; instanca 2 = VLAN 130, 140.',
 steps:[[R(d,'c'),'Vklopi MST.','spanning-tree mode mst'],
  [R(d,'c'),'Vstopi v MST nastavitve.','spanning-tree mst configuration'],
  [R(d,'mst'),'Ime skills.','name skills'],
  [R(d,'mst'),'Instanca 1: VLAN 1, 110, 120.','instance 1 vlan 1,110,120'],
  [R(d,'mst'),'Instanca 2: VLAN 130, 140.','instance 2 vlan 130,140']]}}},

{id:'root',tema:'l2',title:'MST root',gen:p=>{const d=p.pick(DSW),a=d==='DSW-01'?1:2,b=3-a;return{dev:d,
 req:`${d} je vedno vrh drevesa za instanco ${a} in rezerva za instanco ${b} (bridge priority).`,
 steps:[[R(d,'c'),`Instanca ${a}: priority 4096.`,`spanning-tree mst ${a} priority 4096`],
  [R(d,'c'),`Instanca ${b}: priority 8192.`,`spanning-tree mst ${b} priority 8192`],
  [R(d,'c'),`Preveri instanco ${a}.`,`do show spanning-tree mst ${a}`]]}}},

/* ---------- L3 in HSRP ---------- */
{id:'iprouting',tema:'l3',title:'Usmerjanje na DSW',gen:p=>{const d=p.pick(DSW);return{dev:d,
 req:`${d} naj usmerja IPv4 in IPv6.`,
 steps:[[R(d,'c'),'Vklopi IPv4 usmerjanje.','ip routing'],
  [R(d,'c'),'Vklopi IPv6 usmerjanje.','ipv6 unicast-routing']]}}},

{id:'svi',tema:'l3',title:'SVI za VLAN',gen:p=>{const d=p.pick(DSW),v=p.pick([110,120,130,140]),h=d==='DSW-01'?2:3,n=(v-100)/10*10;return{dev:d,
 req:`Na ${d} vmesnik VLAN ${v} z naslovom 10.1.${n}.${h}/24.`,
 steps:[[R(d,'c'),`Odpri SVI za VLAN ${v}.`,`interface Vlan${v}`],
  [R(d,'if'),`Naslov 10.1.${n}.${h}/24.`,`ip address 10.1.${n}.${h} 255.255.255.0`],
  [R(d,'if'),'Prižgi vmesnik.','no shutdown']]}}},

{id:'svi6',tema:'l3',title:'IPv6 na SVI',gen:p=>{const d=p.pick(DSW),v=p.pick([110,120,130,140]),h=d==='DSW-01'?1:2;return{dev:d,
 req:`VLAN ${v}: prvi prosti IPv6 naslov za DSW-01, drugi za DSW-02 (2001:db8:1:${v}::/64).`,
 steps:[[R(d,'c'),`Odpri SVI za VLAN ${v}.`,`interface Vlan${v}`],
  [R(d,'if'),`IPv6 2001:db8:1:${v}::${h}/64.`,`ipv6 address 2001:db8:1:${v}::${h}/64`]]}}},

{id:'hsrp',tema:'l3',title:'HSRP aktivni prehod',gen:p=>{const v=p.pick([110,120,130,140]),d=act(v),n=(v-100)/10*10;return{dev:d,
 req:`${d} je deterministično aktiven prehod za VLAN ${v}. Skupina = VLAN ID, MAC iz 0000.0c9f.fxxx, vrnitev po izpadu.`,
 steps:[[R(d,'if'),'HSRP verzija 2 (MAC 0000.0c9f.fxxx).','standby version 2'],
  [R(d,'if'),`Navidezni naslov 10.1.${n}.1.`,`standby ${v} ip 10.1.${n}.1`],
  [R(d,'if'),'Prioriteta 110.',`standby ${v} priority 110`],
  [R(d,'if'),'Vrnitev v aktivno vlogo.',`standby ${v} preempt`]]}}},

{id:'hsrpmd5',tema:'l3',title:'HSRP z MD5',gen:p=>{const v=p.pick([110,120,130,140]),d=p.pick(DSW);return{dev:d,
 req:`HSRP skupina ${v} na ${d}: šifrirana komunikacija z MD5, ključ ${KEY}.`,
 steps:[[R(d,'c'),`Odpri SVI za VLAN ${v}.`,`interface Vlan${v}`],
  [R(d,'if'),`MD5 ključ ${KEY}.`,`standby ${v} authentication md5 key-string ${KEY}`],
  [R(d,'if'),'Preveri HSRP (iz if načina).','do show standby brief']]}}},

{id:'routed',tema:'l3',title:'L3 povezava DSW → RTR-HQ',gen:p=>{const[d,i,h,,,,ip]=p.pick(L3);return{dev:d,
 req:`${short(i)} na ${d} (proti ${h}) je L3 vmesnik z naslovom ${ip}/30.`,
 steps:[[R(d,'c'),`Odpri ${short(i)}.`,`interface ${i}`],
  [R(d,'if'),'Naredi L3 (routed) vrata.','no switchport'],
  [R(d,'if'),`Naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`],
  [R(d,'if'),'Prižgi.','no shutdown']]}}},

{id:'hqlink',tema:'l3',title:'RTR-HQ proti DSW',gen:p=>{const[d,,h,hi,,ip]=p.pick(L3);return{dev:h,
 req:`${short(hi)} na ${h} (proti ${d}) ima naslov ${ip}/30.`,
 steps:[[R(h,'c'),`Odpri ${short(hi)}.`,`interface ${hi}`],
  [R(h,'if'),`Naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`],
  [R(h,'if'),'Prižgi.','no shutdown']]}}},

{id:'wanip',tema:'l3',title:'Povezava do ponudnika',gen:p=>{const d=p.pick([...HQ,...BR]),[ip]=ISP[d];return{dev:d,
 req:`${d}: prvi prosti naslov proti RTR-ISP (${ip}/30) na Gi0/1/0.`,
 steps:[[R(d,'c'),'Odpri Gi0/1/0.','interface GigabitEthernet0/1/0'],
  [R(d,'if'),`Naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`],
  [R(d,'if'),'Prižgi.','no shutdown']]}}},

/* ---------- usmerjanje ---------- */
{id:'ospfif',tema:'usm',title:'OSPF na vmesniku',gen:p=>{const[d,i]=p.pick(L3);return{dev:d,
 req:`OSPF proces 1, area 0, nastavljen na vmesniku ${short(i)}; povezava je točka-točka.`,
 steps:[[R(d,'c'),`Odpri ${short(i)}.`,`interface ${i}`],
  [R(d,'if'),'Proces 1, area 0.','ip ospf 1 area 0'],
  [R(d,'if'),'Tip točka-točka.','ip ospf network point-to-point']]}}},

{id:'ospfproc',tema:'usm',title:'OSPF brez nenamernih sosedov',gen:p=>{const[d,i]=p.pick(L3);return{dev:d,
 req:`OSPF 1 na ${d}: router-id = Loopback0, sosedstva samo na L3 povezavah (npr. ${short(i)}).`,
 steps:[[R(d,'c'),'Proces OSPF 1.','router ospf 1'],
  [R(d,'router'),`Router-id ${LO[d]}.`,`router-id ${LO[d]}`],
  [R(d,'router'),'Privzeto pasivni vsi vmesniki.','passive-interface default'],
  [R(d,'router'),`Izjema: ${short(i)}.`,`no passive-interface ${i}`]]}}},

{id:'ospflo',tema:'usm',title:'Loopback in SVI v OSPF',gen:p=>{const d=p.pick(DSW),v=p.pick([110,120,130,140]);return{dev:d,
 req:`Oglašuj Loopback0 in omrežje VLAN ${v} v OSPF 1, area 0.`,
 steps:[[R(d,'c'),'Odpri Loopback0.','interface Loopback0'],
  [R(d,'if'),'OSPF 1, area 0.','ip ospf 1 area 0'],
  [R(d,'if'),`Odpri SVI ${v}.`,`interface Vlan${v}`],
  [R(d,'if'),'OSPF 1, area 0.','ip ospf 1 area 0']]}}},

{id:'ospfkey',tema:'usm',title:'OSPF avtentikacija',gen:p=>{const[d]=p.pick(L3);return{dev:d,
 req:`Key chain OSPF, ključ 1, vrednost ${KEY}, algoritem hmac-sha-512.`,
 steps:[[R(d,'c'),'Ustvari key chain OSPF.','key chain OSPF'],
  [R(d,'keychain'),'Ključ številka 1.','key 1'],
  [R(d,'keychain-key'),`Vrednost ${KEY}.`,`key-string ${KEY}`],
  [R(d,'keychain-key'),'Algoritem hmac-sha-512.','cryptographic-algorithm hmac-sha-512']]}}},

{id:'ospfauth',tema:'usm',title:'Key chain na vmesniku in BFD',gen:p=>{const[d,i]=p.pick(L3);return{dev:d,
 req:`Na ${short(i)} uporabi key chain OSPF in vklopi BFD (300 ms, ×3).`,
 steps:[[R(d,'c'),`Odpri ${short(i)}.`,`interface ${i}`],
  [R(d,'if'),'Avtentikacija s key chain OSPF.','ip ospf authentication key-chain OSPF'],
  [R(d,'if'),'BFD 300/300, večkratnik 3.','bfd interval 300 min_rx 300 multiplier 3'],
  [R(d,'if'),'Nazaj v globalni način.','exit']]}}},

{id:'default',tema:'usm',title:'Privzeta pot',gen:p=>{const d=p.pick(HQ),[,isp]=ISP[d];return{dev:d,
 req:`Privzeta pot na ${d} kaže na ponudnika (${isp}) in se oglaša v OSPF.`,
 steps:[[R(d,'c'),`Privzeta pot na ${isp}.`,`ip route 0.0.0.0 0.0.0.0 ${isp}`],
  [R(d,'c'),'Odpri OSPF 1.','router ospf 1'],
  [R(d,'router'),'Oglašuj privzeto pot.','default-information originate']]}}},

{id:'bgp',tema:'usm',title:'BGP proti ponudniku',gen:p=>{const d=p.pick(HQ),[,isp]=ISP[d];return{dev:d,
 req:`eBGP: ${d} v AS 65001, ponudnik ${isp} v AS 64496, router-id = Loopback0.`,
 steps:[[R(d,'c'),'BGP AS 65001.','router bgp 65001'],
  [R(d,'router'),`Router-id ${LO[d]}.`,`bgp router-id ${LO[d]}`],
  [R(d,'router'),`Sosed ${isp}, AS 64496.`,`neighbor ${isp} remote-as 64496`],
  [R(d,'router'),'Oglašuj javni bazen 198.51.100.0/29.','network 198.51.100.0 mask 255.255.255.248']]}}},

{id:'eigrp',tema:'usm',title:'EIGRP WAN',gen:p=>{const t=p.pick(TU),side=p.pick([0,1]),d=side?t[2]:t[0],net=t[4];return{dev:d,
 req:`EIGRP z imenom WAN (AS 100) na ${d}; oglašuj tunel ${net}/30 z nadomestno masko.`,
 steps:[[R(d,'c'),'Proces z imenom WAN.','router eigrp WAN'],
  [R(d,'router'),'IPv4, AS 100.','address-family ipv4 unicast autonomous-system 100'],
  [R(d,'router-af'),`Omrežje ${net}/30.`,`network ${net} 0.0.0.3`]]}}},

{id:'eigrppas',tema:'usm',title:'EIGRP samo na tunelih',gen:p=>{const t=p.pick(TU),side=p.pick([0,1]),d=side?t[2]:t[0],tu=side?t[3]:t[1];return{dev:d,
 req:`Sosedstvo EIGRP WAN samo na nujnih vmesnikih (${tu}).`,
 steps:[[R(d,'router-af'),'Privzete nastavitve vseh vmesnikov.','af-interface default'],
  [R(d,'router-af-interface'),'Vsi pasivni.','passive-interface'],
  [R(d,'router-af-interface'),'Zapusti.','exit-af-interface'],
  [R(d,'router-af'),`Odpri ${tu}.`,`af-interface ${tu}`],
  [R(d,'router-af-interface'),'Ta ni pasiven.','no passive-interface']]}}},

{id:'bw',tema:'usm',title:'Primarni in rezervni tunel',gen:p=>{const d=p.pick(BR);return{dev:d,
 req:`${d}: tunel do RTR-HQ-01 (Tunnel1) je primarni z 1024 Kb, tunel do RTR-HQ-02 (Tunnel2) rezervni z 512 Kb.`,
 steps:[[R(d,'c'),'Odpri Tunnel1.','interface Tunnel1'],
  [R(d,'if'),'Pasovna širina 1024.','bandwidth 1024'],
  [R(d,'if'),'Odpri Tunnel2.','interface Tunnel2'],
  [R(d,'if'),'Pasovna širina 512.','bandwidth 512']]}}},

{id:'redist',tema:'usm',title:'Redistribucija OSPF ↔ EIGRP',gen:p=>{const d=p.pick(HQ);return{dev:d,
 req:`Na ${d} prenesi poti iz EIGRP WAN v OSPF 1 in obratno (poljubna metrika).`,
 steps:[[R(d,'c'),'Odpri OSPF 1.','router ospf 1'],
  [R(d,'router'),'Uvozi EIGRP 100.','redistribute eigrp 100 subnets'],
  [R(d,'router'),'Odpri EIGRP WAN.','router eigrp WAN'],
  [R(d,'router'),'IPv4, AS 100.','address-family ipv4 unicast autonomous-system 100'],
  [R(d,'router-af'),'Odpri topology base.','topology base'],
  [R(d,'router-af-topology'),'Uvozi OSPF 1 z metriko 100000 10 255 1 1500.','redistribute ospf 1 metric 100000 10 255 1 1500']]}}},

/* ---------- WAN in VPN ---------- */
{id:'nat',tema:'wan',title:'NAT notranji in zunanji',gen:p=>{const d=p.pick(HQ);return{dev:d,
 req:`${d}: vmesnika proti DSW sta notranja, Gi0/1/0 proti ponudniku je zunanji.`,
 steps:[[R(d,'c'),'Odpri Gi0/0/0 do 1.','interface range GigabitEthernet0/0/0-1'],
  [R(d,'if-range'),'Notranja stran.','ip nat inside'],
  [R(d,'if-range'),'Odpri Gi0/1/0.','interface GigabitEthernet0/1/0'],
  [R(d,'if'),'Zunanja stran.','ip nat outside']]}}},

{id:'pat',tema:'wan',title:'PAT za internet',gen:p=>{const d=p.pick(HQ);return{dev:d,
 req:'Vsa notranja omrežja 10.0.0.0/8 gredo v internet prek naslova vmesnika Gi0/1/0 (PAT).',
 steps:[[R(d,'c'),'Standardni ACL NAT-LAN.','ip access-list standard NAT-LAN'],
  [R(d,'std-nacl'),'Dovoli 10.0.0.0/8.','permit 10.0.0.0 0.255.255.255'],
  [R(d,'std-nacl'),'Nazaj v globalni način.','exit'],
  [R(d,'c'),'PAT na Gi0/1/0.','ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload']]}}},

{id:'gre',tema:'wan',title:'GRE tunel',gen:p=>{const t=p.pick(TU),side=p.pick([0,1]);const d=side?t[2]:t[0],tu=side?t[3]:t[1],ip=side?t[6]:t[5],o=side?t[0]:t[2],[dst]=ISP[o];return{dev:d,
 req:`${tu} na ${d} proti ${o}: naslov ${ip}/30, izvor Gi0/1/0, cilj ${dst}.`,
 steps:[[R(d,'c'),`Odpri ${tu}.`,`interface ${tu}`],
  [R(d,'if'),`Naslov ${ip}/30.`,`ip address ${ip} 255.255.255.252`],
  [R(d,'if'),'Izvor tunela Gi0/1/0.','tunnel source GigabitEthernet0/1/0'],
  [R(d,'if'),`Cilj ${dst}.`,`tunnel destination ${dst}`]]}}},

{id:'ikeprop',tema:'wan',title:'IKEv2 proposal in policy',gen:p=>{const d=p.pick([...HQ,...BR]);return{dev:d,
 req:'Proposal IKEv2_PROPOSAL: aes-cbc-256, sha256, DH14. Politika IKEv2_POLICY.',
 steps:[[R(d,'c'),'Ustvari proposal.','crypto ikev2 proposal IKEv2_PROPOSAL'],
  [R(d,'ikev2-proposal'),'Šifriranje aes-cbc-256.','encryption aes-cbc-256'],
  [R(d,'ikev2-proposal'),'Integriteta sha256.','integrity sha256'],
  [R(d,'ikev2-proposal'),'DH skupina 14.','group 14'],
  [R(d,'ikev2-proposal'),'Ustvari politiko.','crypto ikev2 policy IKEv2_POLICY'],
  [R(d,'ikev2-policy'),'Uporabi proposal.','proposal IKEv2_PROPOSAL']]}}},

{id:'ikekey',tema:'wan',title:'IKEv2 keyring',gen:p=>{const d=p.pick([...HQ,...BR]);return{dev:d,
 req:`Keyring IKEv2_KEYRING s ključem ${KEY} za katerikoli naslov.`,
 steps:[[R(d,'c'),'Ustvari keyring.','crypto ikev2 keyring IKEv2_KEYRING'],
  [R(d,'ikev2-keyring'),'Peer z imenom ANY.','peer ANY'],
  [R(d,'ikev2-keyring-peer'),'Vsi naslovi.','address 0.0.0.0 0.0.0.0'],
  [R(d,'ikev2-keyring-peer'),`Ključ ${KEY}.`,`pre-shared-key ${KEY}`]]}}},

{id:'ikeprof',tema:'wan',title:'IKEv2 profil',gen:p=>{const d=p.pick([...HQ,...BR]);return{dev:d,
 req:'Profil IKEv2_PROFILE_INET: katerikoli oddaljen naslov, PSK na obeh straneh, keyring IKEv2_KEYRING.',
 steps:[[R(d,'c'),'Ustvari profil.','crypto ikev2 profile IKEv2_PROFILE_INET'],
  [R(d,'ikev2-profile'),'Ujemanje: katerikoli oddaljen naslov.','match identity remote address 0.0.0.0'],
  [R(d,'ikev2-profile'),'Oddaljena stran s PSK.','authentication remote pre-share'],
  [R(d,'ikev2-profile'),'Lokalna stran s PSK.','authentication local pre-share'],
  [R(d,'ikev2-profile'),'Uporabi keyring.','keyring local IKEv2_KEYRING']]}}},

{id:'ipsec',tema:'wan',title:'IPsec profil na tunelu',gen:p=>{const t=p.pick(TU),side=p.pick([0,1]),d=side?t[2]:t[0],tu=side?t[3]:t[1];return{dev:d,
 req:`Transform-set TRANSFORM_SET (esp-aes 256, esp-sha-hmac), profil IPSEC_PROFILE_INET in zaščita ${tu}.`,
 steps:[[R(d,'c'),'Transform-set.','crypto ipsec transform-set TRANSFORM_SET esp-aes 256 esp-sha-hmac'],
  [R(d,'cfg-crypto-trans'),'Ustvari IPsec profil.','crypto ipsec profile IPSEC_PROFILE_INET'],
  [R(d,'ipsec-profile'),'Uporabi transform-set.','set transform-set TRANSFORM_SET'],
  [R(d,'ipsec-profile'),'Uporabi IKEv2 profil.','set ikev2-profile IKEv2_PROFILE_INET'],
  [R(d,'ipsec-profile'),`Odpri ${tu}.`,`interface ${tu}`],
  [R(d,'if'),'Zaščiti tunel.','tunnel protection ipsec profile IPSEC_PROFILE_INET']]}}},

{id:'roas',tema:'wan',title:'Router-on-a-stick na PE-01',gen:()=>({dev:'RTR-BR-01',
 req:'VLAN 100 (Zaposleni_PE) dobi prehod 10.10.100.1 na podvmesniku Gi0/0/1.100.',
 steps:[[R('RTR-BR-01','c'),'Odpri fizični Gi0/0/1.','interface GigabitEthernet0/0/1'],
  [R('RTR-BR-01','if'),'Prižgi ga.','no shutdown'],
  [R('RTR-BR-01','if'),'Odpri podvmesnik .100.','interface GigabitEthernet0/0/1.100'],
  [R('RTR-BR-01','subif'),'Oznaka VLAN 100.','encapsulation dot1Q 100'],
  [R('RTR-BR-01','subif'),'Naslov 10.10.100.1/24.','ip address 10.10.100.1 255.255.255.0']]})},

{id:'dhcp',tema:'wan',title:'DHCP na PE-01',gen:()=>({dev:'RTR-BR-01',
 req:'DHCP za VLAN 100: prvih 10 naslovov izključi, prehod 10.10.100.1.',
 steps:[[R('RTR-BR-01','c'),'Izključi 10.10.100.1 – 10.10.100.10.','ip dhcp excluded-address 10.10.100.1 10.10.100.10'],
  [R('RTR-BR-01','c'),'Pool PE-100.','ip dhcp pool PE-100'],
  [R('RTR-BR-01','!dhcp-config'),'Omrežje 10.10.100.0/24.','network 10.10.100.0 255.255.255.0'],
  [R('RTR-BR-01','!dhcp-config'),'Prehod 10.10.100.1.','default-router 10.10.100.1']]})},

{id:'pe02',tema:'wan',title:'LAN na PE-02',gen:()=>({dev:'RTR-BR-02',
 req:'PE-02 nima stikala: LAN 10.20.100.0/24 simuliraj z Loopback1 in ga oglašuj v EIGRP WAN.',
 steps:[[R('RTR-BR-02','c'),'Ustvari Loopback1.','interface Loopback1'],
  [R('RTR-BR-02','if'),'Naslov 10.20.100.1/24.','ip address 10.20.100.1 255.255.255.0'],
  [R('RTR-BR-02','c'),'Odpri EIGRP WAN.','router eigrp WAN'],
  [R('RTR-BR-02','router'),'IPv4, AS 100.','address-family ipv4 unicast autonomous-system 100'],
  [R('RTR-BR-02','router-af'),'Oglašuj 10.20.100.0/24.','network 10.20.100.0 0.0.0.255']]})},

/* ---------- varnost ---------- */
{id:'edge',tema:'varn',title:'Uporabniška vrata – STP zaščita',gen:p=>{const d=p.pick(ASW);return{dev:d,
 req:'Vrata Gi1/0/10–13 ne sodelujejo v proposal/agreement, zaščita pred priklopom stikala, opis UPORABNIK PC.',
 steps:[[R(d,'c'),'Odpri Gi1/0/10 do 13.','interface range GigabitEthernet1/0/10-13'],
  [R(d,'if-range'),'Opis UPORABNIK PC.','description UPORABNIK PC'],
  [R(d,'if-range'),'PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],
  [R(d,'if-range'),'BPDU Guard.','spanning-tree bpduguard enable']]}}},

{id:'storm',tema:'varn',title:'Storm control',gen:p=>{const d=p.pick(ASW);return{dev:d,
 req:'Broadcast in multicast omeji na 50 %, ob kršitvi dnevniški zapis, števci na 30 s.',
 steps:[[R(d,'if-range'),'Broadcast 50 %.','storm-control broadcast level 50'],
  [R(d,'if-range'),'Multicast 50 %.','storm-control multicast level 50'],
  [R(d,'if-range'),'Ob kršitvi pošlji trap/log.','storm-control action trap'],
  [R(d,'if-range'),'Osveževanje števcev 30 s.','load-interval 30']]}}},

{id:'rootguard',tema:'varn',title:'Root guard',gen:p=>{const d=p.pick(DSW);return{dev:d,
 req:`Na ${d} prepreči, da bi stikalo za Gi1/0/3 postalo vrh drevesa.`,
 steps:[[R(d,'c'),'Odpri Gi1/0/3.','interface GigabitEthernet1/0/3'],
  [R(d,'if'),'Root guard.','spanning-tree guard root']]}}},

{id:'snoop',tema:'varn',title:'DHCP snooping',gen:p=>{const d=p.pick(['ASW-02','ASW-03']);return{dev:d,
 req:`Zaščita pred lažnimi DHCP strežniki za VLAN 110 in 120; uplink Gi1/0/1 je zaupanja vreden.`,
 steps:[[R(d,'c'),'Vklopi DHCP snooping.','ip dhcp snooping'],
  [R(d,'c'),'Za VLAN 110 in 120.','ip dhcp snooping vlan 110,120'],
  [R(d,'c'),'Odpri uplink Gi1/0/1.','interface GigabitEthernet1/0/1'],
  [R(d,'if'),'Zaupaj DHCP odgovorom.','ip dhcp snooping trust']]}}},

{id:'psec',tema:'varn',title:'Port security',gen:p=>{const d=p.pick(ASW),i=p.pick([10,11,12,13]);return{dev:d,
 req:`Gi1/0/${i}: port security, vmesnik se ob kršitvi izklopi in se po 30 s sam vključi.`,
 steps:[[R(d,'c'),`Odpri Gi1/0/${i}.`,`interface GigabitEthernet1/0/${i}`],
  [R(d,'if'),'Vklopi port security.','switchport port-security'],
  [R(d,'if'),'Ob kršitvi izklopi vrata.','switchport port-security violation shutdown'],
  [R(d,'if'),'Nazaj v globalni način.','exit'],
  [R(d,'c'),'Samodejni vklop po kršitvi.','errdisable recovery cause psecure-violation'],
  [R(d,'c'),'Po 30 sekundah.','errdisable recovery interval 30']]}}},

{id:'ntp',tema:'varn',title:'NTP',gen:p=>{const d=p.pick([...SW,...BR]);return{dev:d,
 req:`${d} sinhronizira čas na RTR-HQ-01 (prednostno) in RTR-HQ-02 – na njuna Loopback0.`,
 steps:[[R(d,'c'),'Prednostni NTP 10.255.0.11.','ntp server 10.255.0.11 prefer'],
  [R(d,'c'),'Rezervni NTP 10.255.0.12.','ntp server 10.255.0.12'],
  [R(d,'c'),'Preveri.','do show ntp associations']]}}},

{id:'ntpmaster',tema:'varn',title:'NTP strežnik',gen:p=>{const d=p.pick(HQ);return{dev:d,
 req:`${d} je NTP strežnik stratum 1, odgovarja z Loopback0.`,
 steps:[[R(d,'c'),'Stratum 1.','ntp master 1'],
  [R(d,'c'),'Izvor Loopback0.','ntp source Loopback0']]}}},

{id:'vtyacl',tema:'varn',title:'SSH samo iz MGMT',gen:p=>{const d=p.pick(ALL);return{dev:d,
 req:'SSH na naprave samo iz omrežja MGMT 10.1.30.0/24.',
 steps:[[R(d,'c'),'Standardni ACL MGMT-SSH.','ip access-list standard MGMT-SSH'],
  [R(d,'std-nacl'),'Dovoli 10.1.30.0/24.','permit 10.1.30.0 0.0.0.255'],
  [R(d,'std-nacl'),'Odpri VTY 0–4.','line vty 0 4'],
  [R(d,'line'),'Uporabi ACL za dohodne povezave.','access-class MGMT-SSH in']]}}},

{id:'show',tema:'varn',title:'Preveri delovanje',gen:p=>{const d=p.pick(['DSW-01','DSW-02']);return{dev:d,
 req:`Na ${d} preveri EtherChannel, HSRP in OSPF sosede.`,
 steps:[[R(d),'Stanje EtherChannel skupin.','show etherchannel summary'],
  [R(d),'Povzetek HSRP.','show standby brief'],
  [R(d),'OSPF sosedje.','show ip ospf neighbor']]}}}
];
})();
