/* Modul A – Cisco. Koraki: [poziv, naloga, odgovor(i), namig] */
(function(){
const R=(d,m)=>d+(!m?'#':m[0]==='!'?'('+m.slice(1)+')#':'('+(m==='c'?'config':'config-'+m)+')#');
window.TRACKS=window.TRACKS||[];
window.TRACKS.push({id:'net',name:'Omrežje (Cisco)',mode:'ios',labs:[

{id:'osnove',title:'Osnovne nastavitve naprave',dev:['vse naprave'],
theory:['Vsaka naprava: ime, enable secret, lokalni uporabnik s privilege 15, šifrirana gesla, banner.','service password-encryption šifrira le gesla tipa 7 (šibko); enable secret je vedno hash.','Časovni pas CET/CEST in točni časovni žigi so pogosta točka na tekmovanju.'],
ref:`hostname DSW-01
no ip domain-lookup
enable secret Skills@2027
service password-encryption
username netadmin privilege 15 secret Skills@2027
banner motd #Dostop samo za pooblascene osebe!#
clock timezone CET 1 0
clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
service timestamps log datetime msec localtime show-timezone year
service timestamps debug datetime msec localtime show-timezone year
logging buffered 200000
line con 0
 login local
 logging synchronous
 exec-timeout 10 0`,
verify:['show running-config | section line','show clock detail','show users'],
steps:[
[R('Switch'),'Vstopi v globalni konfiguracijski način.','configure terminal','krajše: conf t'],
[R('Switch','c'),'Napravi daj ime DSW-01.','hostname DSW-01'],
[R('DSW-01','c'),'Izklopi DNS iskanje ob napačno vtipkanih ukazih.','no ip domain-lookup','krajše: no ip domain lookup (na novejših IOS brez vezaja)'],
[R('DSW-01','c'),'Nastavi enable geslo Skills@2027 (hash, ne password).','enable secret Skills@2027'],
[R('DSW-01','c'),'Šifriraj vsa gesla v konfiguraciji.','service password-encryption'],
[R('DSW-01','c'),'Ustvari uporabnika netadmin s polnimi pravicami (privilegij 15) in geslom Skills@2027.','username netadmin privilege 15 secret Skills@2027'],
[R('DSW-01','c'),'Nastavi sporočilo dneva »Samo za pooblascene« z ločilom #.',['banner motd #Samo za pooblascene#','banner motd # Samo za pooblascene #']],
[R('DSW-01','c'),'Nastavi časovni pas CET (+1).',['clock timezone CET 1','clock timezone CET 1 0'],'Najprej ime pasu, nato zamik v urah.'],
[R('DSW-01','c'),'Nastavi poletni čas CEST (zadnja nedelja marca 2:00 do zadnje nedelje oktobra 3:00).','clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00'],
[R('DSW-01','c'),'Nastavi časovne žige za log zapise: datum, milisekunde, lokalni čas, časovni pas in leto.','service timestamps log datetime msec localtime show-timezone year'],
[R('DSW-01','c'),'Nastavi enake časovne žige še za debug zapise.','service timestamps debug datetime msec localtime show-timezone year'],
[R('DSW-01','c'),'Povečaj medpomnilnik dnevnika na 200000.','logging buffered 200000'],
[R('DSW-01','c'),'Vstopi v nastavitve konzole.','line console 0','krajše: line con 0'],
[R('DSW-01','line'),'Nastavi, da konzola zahteva prijavo z lokalnim uporabnikom.','login local'],
[R('DSW-01','line'),'Nastavi, da sistemska sporočila ne prekinjajo tipkanja.','logging synchronous'],
[R('DSW-01','line'),'Vrni se v privilegirani način.','end'],
[R('DSW-01'),'Shrani konfiguracijo.',['copy running-config startup-config','write memory','write'],'krajše: copy run start ali wr']
]},

{id:'ssh',title:'SSH, loopback in VTY',dev:['vse naprave'],
theory:['SSHv2 potrebuje ime naprave, domeno in RSA ključ (vsaj 768, raje 2048).','Na VTY linijah samo SSH in lokalna prijava. Prvih 5 linij = line vty 0 4.','Loopback je vedno "up", zato je idealen za router-id, NTP in upravljanje.'],
ref:`ip domain-name skills.local
crypto key generate rsa modulus 2048
ip ssh version 2
ip ssh time-out 60
ip ssh authentication-retries 3
line vty 0 4
 login local
 transport input ssh
line vty 5 15
 transport input none
interface Loopback0
 ip address 10.255.0.1 255.255.255.255`,
verify:['show ip ssh','show ssh','show ip interface brief | include Loop'],
steps:[
[R('DSW-01','c'),'Nastavi domeno skills.local.',['ip domain name skills.local','ip domain-name skills.local'],'Na novejših IOS brez vezaja.'],
[R('DSW-01','c'),'Generiraj RSA ključ dolžine 2048.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048']],
[R('DSW-01','c'),'Dovoli samo SSH verzijo 2.','ip ssh version 2'],
[R('DSW-01','c'),'Vstopi na prvih pet VTY linij.','line vty 0 4'],
[R('DSW-01','line'),'Nastavi prijavo z lokalnim uporabnikom.','login local'],
[R('DSW-01','line'),'Dovoli samo SSH.','transport input ssh'],
[R('DSW-01','line'),'Pojdi na linije 5–15.',['line vty 5 15','line vty 5 14'],'Usmerjevalnik ima lahko samo do 14.'],
[R('DSW-01','line'),'Na teh linijah prepovej vse protokole.','transport input none'],
[R('DSW-01','line'),'Ustvari vmesnik Loopback0.','interface loopback 0','krajše: int lo0'],
[R('DSW-01','if'),'Nastavi naslov 10.255.0.1/32.','ip address 10.255.0.1 255.255.255.255'],
[R('DSW-01','if'),'Preveri SSH (iz config načina).','do show ip ssh']
]},

{id:'vlan',title:'VLAN-i, access in trunk',dev:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02'],
theory:['VLAN ustvariš na VTP strežniku (oz. na vsakem stikalu, če je VTP transparent/off).','Access vrata: en VLAN. Trunk: 802.1Q, dovoli samo nujne VLAN-e.','Native VLAN prestavi na neuporabljen VLAN (npr. 999) in izklopi DTP z nonegotiate.','Na starejših L3 stikalih (3560, Packet Tracer) je pred mode trunk potrebno switchport trunk encapsulation dot1q.'],
ref:`vlan 110
 name Uporabniki
vlan 120
 name Gosti
vlan 130
 name MGMT
vlan 140
 name Alarm
vlan 999
 name NATIVE
interface range GigabitEthernet1/0/1-2
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 110,120,130,140
 switchport nonegotiate
interface GigabitEthernet1/0/10
 switchport mode access
 switchport access vlan 110
interface range GigabitEthernet1/0/20-24
 shutdown`,
verify:['show vlan brief','show interfaces trunk','show interfaces g1/0/10 switchport'],
steps:[
[R('ASW-02','c'),'Ustvari VLAN 110.','vlan 110'],
[R('ASW-02','vlan'),'Poimenuj ga Uporabniki.','name Uporabniki'],
[R('ASW-02','vlan'),'Ustvari še VLAN 120.','vlan 120'],
[R('ASW-02','vlan'),'Poimenuj ga Gosti.','name Gosti'],
[R('ASW-02','vlan'),'Odpri vmesnik GigabitEthernet1/0/10.','interface GigabitEthernet1/0/10','krajše: int g1/0/10'],
[R('ASW-02','if'),'Nastavi ga kot access vrata.','switchport mode access'],
[R('ASW-02','if'),'Dodeli ga VLAN-u 110.','switchport access vlan 110'],
[R('ASW-02','if'),'Odpri skupino vmesnikov Gi1/0/1 do Gi1/0/2 (uplinki).','interface range GigabitEthernet1/0/1-2','krajše: int range g1/0/1-2'],
[R('ASW-02','if-range'),'Nastavi trunk.','switchport mode trunk'],
[R('ASW-02','if-range'),'Nastavi native VLAN 999.','switchport trunk native vlan 999'],
[R('ASW-02','if-range'),'Dovoli samo VLAN-e 110,120,130,140.','switchport trunk allowed vlan 110,120,130,140'],
[R('ASW-02','if-range'),'Kasneje dodaj še VLAN 999 na obstoječi seznam (brez brisanja ostalih).','switchport trunk allowed vlan add 999','VLAN dodaj k obstoječemu seznamu, sicer ga prepišeš.'],
[R('ASW-02','if-range'),'Izklopi DTP pogajanje.','switchport nonegotiate'],
[R('ASW-02','if-range'),'Preveri trunke.','do show interfaces trunk']
]},

{id:'vtp',title:'VTP verzija 3',dev:['DSW-01 (primary server)','ostala stikala (client)'],
theory:['VTPv3: samo primary server lahko spreminja VLAN-e (ali MST). Primary postaneš z ukazom v EXEC načinu: vtp primary.','Domena in geslo morata biti enaka na vseh stikalih.','VTPv3 lahko širi tudi MST konfiguracijo (vtp mode server mst + vtp primary mst).','Client stikalo ne more ustvarjati VLAN-ov – zato jih ustvariš samo na primary.'],
ref:`! vsa stikala
vtp domain skills
vtp version 3
vtp password skills@123
! DSW-01
vtp mode server
vtp mode server mst
end
vtp primary vlan
vtp primary mst
! ostala
vtp mode client
vtp mode client mst`,
verify:['show vtp status','show vtp password','show vtp devices'],
steps:[
[R('DSW-01','c'),'Nastavi VTP domeno skills.','vtp domain skills'],
[R('DSW-01','c'),'Nastavi verzijo 3.','vtp version 3'],
[R('DSW-01','c'),'Nastavi VTP geslo skills@123.','vtp password skills@123'],
[R('DSW-01','c'),'Nastavi DSW-01 kot VTP strežnik za VLAN-e.','vtp mode server'],
[R('DSW-01','c'),'Nastavi DSW-01 kot VTP strežnik tudi za MST.','vtp mode server mst'],
[R('DSW-01','c'),'Pojdi nazaj v EXEC način.','end'],
[R('DSW-01'),'Postani primary server za VLAN-e.',['vtp primary vlan','vtp primary'],'Vpraša za potrditev – odgovori y.'],
[R('DSW-01'),'Postani primary server za MST.','vtp primary mst'],
[R('ASW-01','c'),'Na dostopnem stikalu nastavi način client za VLAN-e.','vtp mode client'],
[R('ASW-01','c'),'Nastavi ga kot odjemalca še za MST.','vtp mode client mst'],
[R('ASW-01','c'),'Preveri stanje VTP.','do show vtp status']
]},

{id:'mst',title:'STP in MST',dev:['vsa stikala CL'],
theory:['MST združi VLAN-e v instance – manj BPDU-jev kot PVST.','Ime, revizija in mapiranje instanc morajo biti IDENTIČNI na vseh stikalih, sicer so v različnih regijah.','Vrh (root) določiš s priority (večkratnik 4096) ali z root primary/secondary.','Delitev bremena: DSW-01 root za instanco 1, DSW-02 root za instanco 2.'],
ref:`spanning-tree mode mst
spanning-tree mst configuration
 name skills
 revision 1
 instance 1 vlan 1,110,120
 instance 2 vlan 130,140
! DSW-01
spanning-tree mst 1 priority 4096
spanning-tree mst 2 priority 8192
! DSW-02
spanning-tree mst 1 priority 8192
spanning-tree mst 2 priority 4096`,
verify:['show spanning-tree mst configuration','show spanning-tree mst 1','show spanning-tree root'],
steps:[
[R('DSW-01','c'),'Vklopi način MST.','spanning-tree mode mst'],
[R('DSW-01','c'),'Vstopi v MST konfiguracijo.','spanning-tree mst configuration'],
[R('DSW-01','mst'),'Poimenuj regijo skills.','name skills'],
[R('DSW-01','mst'),'Nastavi revizijo 1.','revision 1'],
[R('DSW-01','mst'),'Dodaj VLAN-e 1, 110 in 120 v instanco 1.','instance 1 vlan 1,110,120'],
[R('DSW-01','mst'),'Dodaj VLAN-a 130 in 140 v instanco 2.','instance 2 vlan 130,140'],
[R('DSW-01','mst'),'Zapusti MST način (spremembe se uveljavijo ob izhodu).','exit'],
[R('DSW-01','c'),'Nastavi DSW-01 kot vrh (root) instance 1 s prioriteto 4096.','spanning-tree mst 1 priority 4096'],
[R('DSW-01','c'),'Nastavi ga kot rezervni vrh instance 2 s prioriteto 8192.','spanning-tree mst 2 priority 8192'],
[R('DSW-01','c'),'Preveri, kdo je root v instanci 1.',['do show spanning-tree mst 1','do show spanning-tree root']],
[R('ASW-01'),'Prikaži vrata, ki jih STP blokira zaradi nekonsistentnosti.','show spanning-tree inconsistentports'],
[R('ASW-01'),'Prikaži povzetek STP (način, portfast, bpduguard privzeto).','show spanning-tree summary']
]},

{id:'stpsec',title:'Zaščita STP in dostopnih vrat',dev:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02'],
theory:['PortFast: access vrata takoj v forwarding (ne sodelujejo v proposal/agreement).','BPDU Guard: vrata gredo v err-disabled, če prejmejo BPDU (nekdo priklopi stikalo).','Root Guard na distribuciji: dol-povezave ne smejo postati pot do novega roota.','Storm control omeji broadcast/multicast; action trap pošlje log/SNMP trap.'],
ref:`! dostopna vrata
interface range GigabitEthernet1/0/10-13
 description UPORABNIK PC
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
 storm-control broadcast level 50
 storm-control multicast level 50
 storm-control action trap
 load-interval 30
! distribucija, vrata proti dostopnim
interface GigabitEthernet1/0/10
 spanning-tree guard root
! globalno
spanning-tree portfast default
spanning-tree portfast bpduguard default
errdisable recovery cause bpduguard
errdisable recovery interval 60`,
verify:['show spanning-tree interface g1/0/10 detail','show storm-control','show interfaces status err-disabled'],
steps:[
[R('ASW-02','c'),'Odpri vmesnike Gi1/0/10 do 13.','interface range GigabitEthernet1/0/10-13','krajše: int range g1/0/10-13'],
[R('ASW-02','if-range'),'Dodaj opis UPORABNIK PC.','description UPORABNIK PC'],
[R('ASW-02','if-range'),'Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],
[R('ASW-02','if-range'),'Vklopi BPDU Guard.','spanning-tree bpduguard enable'],
[R('ASW-02','if-range'),'Omeji broadcast na 50 %.','storm-control broadcast level 50'],
[R('ASW-02','if-range'),'Omeji multicast na 50 %.','storm-control multicast level 50'],
[R('ASW-02','if-range'),'Nastavi, da se ob kršitvi pošlje dnevniški zapis.','storm-control action trap'],
[R('ASW-02','if-range'),'Nastavi interval osveževanja števcev na 30 s.','load-interval 30'],
[R('DSW-01','c'),'Na DSW-01 odpri vrata proti ASW-02 (Gi1/0/10).','interface GigabitEthernet1/0/10','krajše: int g1/0/10'],
[R('DSW-01','if'),'Prepreči, da bi stikalo za temi vrati postalo root.','spanning-tree guard root'],
[R('ASW-02','c'),'Nastavi samodejno obnovitev vrat, ki jih BPDU Guard postavi v err-disabled.','errdisable recovery cause bpduguard'],
[R('ASW-02'),'Prikaži vrata v stanju err-disabled.','show interfaces status err-disabled']
]},

{id:'etherchannel',title:'EtherChannel (LACP / PAgP)',dev:['DSW-01 ↔ DSW-02 (Po10)','ASW-02 ↔ ASW-03 (Po1)'],
theory:['LACP (802.3ad) je odprt standard: active/passive. PAgP je Cisco: desirable/auto. "on" = brez protokola.','Vsa vrata v skupini morajo imeti enake nastavitve (hitrost, duplex, trunk, VLAN-i).','lacp rate fast: LACPDU vsako sekundo (kjer platforma podpira – 3650 da, 2960 ne).','Pred channel-group vrata ugasni (shutdown), na koncu prižgi – tako se izogneš err-disabled.','Trunk nastavitve daš na vmesnik Port-channel – prenesejo se na člane.'],
ref:`interface range GigabitEthernet1/0/21-24
 shutdown
 switchport mode trunk
 channel-group 10 mode active
 lacp rate fast
 no shutdown
interface Port-channel10
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 110,120,130,140
port-channel load-balance src-dst-ip
! PAgP primer (ASW-02 – ASW-03)
interface range GigabitEthernet1/0/23-24
 channel-group 1 mode desirable`,
verify:['show etherchannel summary','show lacp neighbor','show interfaces port-channel 10'],
steps:[
[R('DSW-01','c'),'Odpri vmesnike Gi1/0/21 do 24 proti DSW-02.','interface range GigabitEthernet1/0/21-24','krajše: int range g1/0/21-24'],
[R('DSW-01','if-range'),'Ugasni jih, preden jih združiš.','shutdown'],
[R('DSW-01','if-range'),'Nastavi trunk.','switchport mode trunk'],
[R('DSW-01','if-range'),'Združi jih v skupino 10 z LACP, aktivni način.','channel-group 10 mode active'],
[R('DSW-01','if-range'),'Nastavi pošiljanje LACPDU vsako sekundo.','lacp rate fast','Kjer je podprto (3650 da, 2960 ne).'],
[R('DSW-01','if-range'),'Prižgi jih.','no shutdown'],
[R('DSW-01','if-range'),'Odpri logični vmesnik Port-channel 10.','interface Port-channel10','krajše: int po10'],
[R('DSW-01','if'),'Dovoli samo VLAN-e 110,120,130,140.','switchport trunk allowed vlan 110,120,130,140'],
[R('DSW-01','if'),'Pojdi v globalni način.','exit'],
[R('DSW-01','c'),'Nastavi razporejanje bremena po izvornem in ciljnem IP.','port-channel load-balance src-dst-ip'],
[R('ASW-02','c'),'Na ASW-02 odpri Gi1/0/23-24 proti ASW-03.','interface range GigabitEthernet1/0/23-24','krajše: int range g1/0/23-24'],
[R('ASW-02','if-range'),'Uporabi PAgP (Cisco), skupina 1, način, ki sam začne pogajanje.','channel-group 1 mode desirable'],
[R('ASW-02','if-range'),'Preveri stanje (zastavica SU/P pomeni OK).','do show etherchannel summary']
]},

{id:'l3sw',title:'L3 stikalo: SVI in routed vrata',dev:['DSW-01','DSW-02'],
theory:['ip routing vklopi usmerjanje na L3 stikalu.','SVI (interface vlan X) je prehod za VLAN; vmesnik je up, le če obstaja VLAN in vsaj en aktiven port v njem.','no switchport naredi iz fizičnih vrat L3 (routed) vrata – za povezave proti usmerjevalnikom.'],
ref:`ip routing
interface Vlan110
 ip address 10.1.10.2 255.255.255.0
 no shutdown
interface GigabitEthernet1/0/1
 description -> RTR-HQ-01
 no switchport
 ip address 10.0.1.2 255.255.255.252
 no shutdown
ipv6 unicast-routing
interface Vlan110
 ipv6 address 2001:db8:1:110::2/64`,
verify:['show ip interface brief','show ip route connected','show ipv6 interface brief'],
steps:[
[R('DSW-01','c'),'Vklopi IPv4 usmerjanje.','ip routing'],
[R('DSW-01','c'),'Ustvari SVI za VLAN 110.','interface vlan 110','krajše: int vlan110'],
[R('DSW-01','if'),'Nastavi naslov 10.1.10.2/24.','ip address 10.1.10.2 255.255.255.0'],
[R('DSW-01','if'),'Prižgi vmesnik.','no shutdown'],
[R('DSW-01','if'),'Odpri Gi1/0/1 (proti RTR-HQ-01).','interface GigabitEthernet1/0/1','krajše: int g1/0/1'],
[R('DSW-01','if'),'Naredi ga L3 vmesnik.','no switchport'],
[R('DSW-01','if'),'Nastavi naslov 10.0.1.2/30.','ip address 10.0.1.2 255.255.255.252'],
[R('DSW-01','if'),'Pojdi v globalni način.','exit'],
[R('DSW-01','c'),'Vklopi IPv6 usmerjanje.','ipv6 unicast-routing'],
[R('DSW-01','c'),'Odpri SVI VLAN 110.','interface vlan 110'],
[R('DSW-01','if'),'Nastavi IPv6 naslov 2001:db8:1:110::2/64.','ipv6 address 2001:db8:1:110::2/64'],
[R('DSW-01','if'),'Prikaži povzetek vmesnikov.','do show ip interface brief']
]},

{id:'roas',title:'Router-on-a-stick (podvmesniki)',dev:['RTR-BR-01 ↔ ASW-BR-01'],
theory:['En fizični vmesnik usmerjevalnika, več podvmesnikov – vsak z encapsulation dot1Q in svojim VLAN-om.','Fizični vmesnik mora biti no shutdown, sam nima IP-ja.','Na stikalu so vrata proti usmerjevalniku trunk.'],
ref:`interface GigabitEthernet0/0/1
 no shutdown
interface GigabitEthernet0/0/1.100
 description Zaposleni_PE
 encapsulation dot1Q 100
 ip address 10.10.100.1 255.255.255.0`,
verify:['show ip interface brief','show vlans'],
steps:[
[R('RTR-BR-01','c'),'Odpri fizični vmesnik Gi0/0/1.','interface GigabitEthernet0/0/1','krajše: int g0/0/1'],
[R('RTR-BR-01','if'),'Prižgi ga.','no shutdown'],
[R('RTR-BR-01','if'),'Ustvari podvmesnik .100.','interface GigabitEthernet0/0/1.100','krajše: int g0/0/1.100'],
[R('RTR-BR-01','subif'),'Nastavi oznako 802.1Q za VLAN 100.','encapsulation dot1Q 100'],
[R('RTR-BR-01','subif'),'Nastavi naslov 10.10.100.1/24.','ip address 10.10.100.1 255.255.255.0'],
[R('ASW-BR-01','c'),'Na stikalu odpri Gi1/0/1 proti usmerjevalniku.','interface GigabitEthernet1/0/1','krajše: int g1/0/1'],
[R('ASW-BR-01','if'),'Nastavi trunk.','switchport mode trunk'],
[R('ASW-BR-01','if'),'Dovoli samo VLAN 100.','switchport trunk allowed vlan 100']
]},

{id:'hsrp',title:'FHRP: HSRP in VRRP',dev:['DSW-01/DSW-02 (HSRP)','usmerjevalniki (VRRP)'],
theory:['HSRP je Cisco; verzija 2 uporablja MAC 0000.0c9f.fxxx in skupine do 4095 (skupina = VLAN ID).','Aktivna vloga deterministično: višji priority + preempt (vrnitev po izpadu).','VRRP je odprt standard (nelastniški). Na IOS-XE z VRRPv3: fhrp version vrrp v3 in drugačna sintaksa.','Delitev: DSW-01 aktiven za 110/120, DSW-02 za 130/140.'],
ref:`interface Vlan110
 ip address 10.1.10.2 255.255.255.0
 standby version 2
 standby 110 ip 10.1.10.1
 standby 110 priority 110
 standby 110 preempt
 standby 110 authentication md5 key-string Skills@2027
 standby 110 track 1 decrement 20
track 1 interface GigabitEthernet1/0/1 line-protocol
! VRRP (IOS 15, usmerjevalnik)
interface GigabitEthernet0/1.250
 vrrp 250 ip 10.1.250.1
 vrrp 250 priority 110
 vrrp 250 authentication md5 key-string Skills@2027
! VRRPv3 (IOS-XE)
fhrp version vrrp v3
interface Vlan250
 vrrp 250 address-family ipv4
  address 10.1.250.1 primary
  priority 110`,
verify:['show standby brief','show standby vlan 110','show vrrp brief'],
steps:[
[R('DSW-01','c'),'Odpri SVI VLAN 110.','interface vlan 110','krajše: int vlan110'],
[R('DSW-01','if'),'Uporabi HSRP verzijo 2.','standby version 2'],
[R('DSW-01','if'),'Ustvari HSRP skupino 110 z navideznim prehodom 10.1.10.1.','standby 110 ip 10.1.10.1'],
[R('DSW-01','if'),'Nastavi DSW-01 kot aktivnega s prioriteto 110.','standby 110 priority 110'],
[R('DSW-01','if'),'Vklopi preempt, da ob vrnitvi spet prevzame aktivno vlogo.','standby 110 preempt'],
[R('DSW-01','if'),'Vklopi MD5 avtentikacijo s ključem Skills@2027.','standby 110 authentication md5 key-string Skills@2027'],
[R('DSW-01','if'),'Ustvari sledilni objekt 1 za protokolno stanje Gi1/0/1.','track 1 interface GigabitEthernet1/0/1 line-protocol','krajše: track 1 int g1/0/1 line-protocol'],
[R('DSW-01','track'),'Odpri spet SVI VLAN 110.','interface vlan 110'],
[R('DSW-01','if'),'Če objekt 1 pade, zmanjšaj priority za 20.','standby 110 track 1 decrement 20'],
[R('RTR-HQ-01','c'),'Na usmerjevalniku odpri podvmesnik Gi0/0/2.250.','interface GigabitEthernet0/0/2.250','krajše: int g0/0/2.250'],
[R('RTR-HQ-01','subif'),'Ustvari VRRP skupino 250 z navideznim naslovom 10.1.250.1.','vrrp 250 ip 10.1.250.1'],
[R('RTR-HQ-01','subif'),'Nastavi prioriteto 110.','vrrp 250 priority 110'],
[R('RTR-HQ-01','subif'),'Vklopi MD5 avtentikacijo s ključem Skills@2027.','vrrp 250 authentication md5 key-string Skills@2027'],
[R('DSW-01'),'Preveri HSRP povzetek.','show standby brief']
]},

{id:'ospf',title:'OSPF',dev:['DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
theory:['Proces 1, area 0. Konfiguracija na vmesnikih: ip ospf 1 area 0.','passive-interface default + no passive-interface samo na L3 povezavah = brez nenamernih sosedstev.','ip ospf network point-to-point na /30 povezavah: brez DR/BDR volitev, hitrejše sosedstvo.','Avtentikacija s key-chain (hmac-sha-512) od IOS 15.4 naprej. BFD pospeši zaznavo izpada.','area X range povzame omrežja na ABR.'],
ref:`router ospf 1
 router-id 10.255.0.1
 passive-interface default
 no passive-interface GigabitEthernet1/0/1
 no passive-interface GigabitEthernet1/0/2
 auto-cost reference-bandwidth 10000
interface GigabitEthernet1/0/1
 ip ospf 1 area 0
 ip ospf network point-to-point
interface Loopback0
 ip ospf 1 area 0
interface Vlan110
 ip ospf 1 area 0
! avtentikacija
key chain OSPF
 key 1
  key-string Skills@2027
  cryptographic-algorithm hmac-sha-512
interface GigabitEthernet1/0/1
 ip ospf authentication key-chain OSPF
 bfd interval 300 min_rx 300 multiplier 3
 ip ospf bfd
router ospf 1
! ali namesto ip ospf bfd na vsakem vmesniku:
 bfd all-interfaces
 area 1 range 10.1.0.0 255.255.0.0
 default-information originate`,
verify:['show ip ospf neighbor','show ip ospf interface brief','show bfd neighbors','show ip route ospf','show ip protocols'],
steps:[
[R('DSW-01','c'),'Zaženi OSPF proces 1.','router ospf 1'],
[R('DSW-01','router'),'Nastavi router-ID 10.255.0.1.','router-id 10.255.0.1'],
[R('DSW-01','router'),'Nastavi vse vmesnike kot privzeto pasivne.','passive-interface default'],
[R('DSW-01','router'),'Dovoli sosedstvo samo na Gi1/0/1.','no passive-interface GigabitEthernet1/0/1','krajše: no passive-interface g1/0/1'],
[R('DSW-01','router'),'Pojdi v globalni način.','exit'],
[R('DSW-01','c'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1','krajše: int g1/0/1'],
[R('DSW-01','if'),'Dodaj vmesnik v OSPF 1, area 0.','ip ospf 1 area 0'],
[R('DSW-01','if'),'Nastavi tip povezave točka-točka.','ip ospf network point-to-point'],
[R('DSW-01','if'),'Odpri Loopback0.','interface loopback 0','krajše: int lo0'],
[R('DSW-01','if'),'Oglašuj ga v OSPF 1, area 0.','ip ospf 1 area 0'],
[R('DSW-01','if'),'Pojdi v globalni način.','exit'],
[R('DSW-01','c'),'Ustvari key chain z imenom OSPF.','key chain OSPF'],
[R('DSW-01','keychain'),'Ustvari ključ številka 1.','key 1'],
[R('DSW-01','keychain-key'),'Nastavi vrednost ključa Skills@2027.','key-string Skills@2027'],
[R('DSW-01','keychain-key'),'Nastavi algoritem hmac-sha-512.','cryptographic-algorithm hmac-sha-512'],
[R('DSW-01','keychain-key'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1','krajše: int g1/0/1'],
[R('DSW-01','if'),'Uporabi key chain OSPF za avtentikacijo.','ip ospf authentication key-chain OSPF'],
[R('DSW-01','if'),'Nastavi BFD: pošiljanje in sprejem vsakih 300 ms, večkratnik 3.','bfd interval 300 min_rx 300 multiplier 3'],
[R('DSW-01','if'),'Uporabi BFD za OSPF na tem vmesniku.','ip ospf bfd'],
[R('RTR-HQ-01','router'),'Na robnem usmerjevalniku pošlji privzeto pot v OSPF.','default-information originate'],
[R('DSW-01'),'Preveri sosede (stanje FULL).','show ip ospf neighbor'],
[R('DSW-01'),'Preveri, ali je BFD seja s sosedom Up.','show bfd neighbors']
]},

{id:'eigrp',title:'EIGRP (named in klasični)',dev:['RTR-HQ-01','RTR-HQ-02','RTR-BR-01','RTR-BR-02'],
theory:['Named način: router eigrp IME → address-family ipv4 unicast autonomous-system ASN.','af-interface default + passive-interface, nato no passive-interface samo na potrebnih (tuneli).','Metrika upošteva bandwidth in delay – bandwidth na tunelu določi primarno pot.','Klasični način: router eigrp 100, network, no auto-summary.'],
ref:`router eigrp WAN
 address-family ipv4 unicast autonomous-system 100
  af-interface default
   passive-interface
  exit-af-interface
  af-interface Tunnel1
   no passive-interface
  exit-af-interface
  topology base
  exit-af-topology
  network 172.16.11.0 0.0.0.3
  network 10.255.0.11 0.0.0.0
  eigrp router-id 10.255.0.11
 exit-address-family
interface Tunnel1
 bandwidth 1024
! klasični
router eigrp 100
 network 10.10.100.0 0.0.0.255
 passive-interface default
 no passive-interface Tunnel1
 no auto-summary`,
verify:['show ip eigrp neighbors','show ip eigrp topology','show ip route eigrp','show eigrp address-family ipv4 neighbors'],
steps:[
[R('RTR-HQ-01','c'),'Zaženi named EIGRP z imenom WAN.','router eigrp WAN'],
[R('RTR-HQ-01','router'),'Odpri IPv4 address-family z AS 100.','address-family ipv4 unicast autonomous-system 100'],
[R('RTR-HQ-01','router-af'),'Vstopi v privzete nastavitve vmesnikov.','af-interface default'],
[R('RTR-HQ-01','router-af-interface'),'Nastavi vse vmesnike kot pasivne.','passive-interface'],
[R('RTR-HQ-01','router-af-interface'),'Zapusti af-interface.','exit-af-interface'],
[R('RTR-HQ-01','router-af'),'Odpri nastavitve za Tunnel1.','af-interface Tunnel1','krajše: af-interface tu1'],
[R('RTR-HQ-01','router-af-interface'),'Na tunelu dovoli sosedstvo.','no passive-interface'],
[R('RTR-HQ-01','router-af-interface'),'Zapusti af-interface.','exit-af-interface'],
[R('RTR-HQ-01','router-af'),'Oglašuj tunelsko omrežje 172.16.11.0/30 (wildcard).','network 172.16.11.0 0.0.0.3'],
[R('RTR-HQ-01','router-af'),'Nastavi router-ID 10.255.0.11.','eigrp router-id 10.255.0.11'],
[R('RTR-BR-01','c'),'Na podružnici zaženi klasični EIGRP AS 100.','router eigrp 100'],
[R('RTR-BR-01','router'),'Oglašuj LAN 10.10.100.0/24.','network 10.10.100.0 0.0.0.255'],
[R('RTR-BR-01','router'),'Izklopi samodejno povzemanje.','no auto-summary'],
[R('RTR-BR-01','c'),'Odpri Tunnel1 (primarna pot).','interface Tunnel1','krajše: int tu1'],
[R('RTR-BR-01','if'),'Nastavi bandwidth 1024 Kb (sekundarni tunel dobi 512).','bandwidth 1024'],
[R('RTR-BR-01'),'Preveri EIGRP sosede.','show ip eigrp neighbors']
]},

{id:'redist',title:'Redistribucija OSPF ↔ EIGRP',dev:['RTR-HQ-01','RTR-HQ-02'],
theory:['Redistribucija na mejnih usmerjevalnikih (HQ) v obe smeri.','EIGRP potrebuje metriko (bandwidth delay reliability load MTU), sicer so poti nedosegljive. Named način: pod topology base.','OSPF: redistribute eigrp 100 subnets (na novejših IOS je subnets privzet).','Pri dveh mejnih usmerjevalnikih pazi na zanke – uporabi route-map s tag-i.'],
ref:`router ospf 1
 redistribute eigrp 100 subnets
router eigrp WAN
 address-family ipv4 unicast autonomous-system 100
  topology base
   redistribute ospf 1 metric 100000 10 255 1 1500
  exit-af-topology
! klasični EIGRP
router eigrp 100
 redistribute ospf 1 metric 100000 10 255 1 1500
! ali
 default-metric 100000 10 255 1 1500
! preprečevanje zank s tagi
route-map OSPF-TO-EIGRP deny 10
 match tag 100
route-map OSPF-TO-EIGRP permit 20
 set tag 200`,
verify:['show ip route','show ip ospf database external','show ip eigrp topology | include EX'],
steps:[
[R('RTR-HQ-01','c'),'Odpri OSPF proces 1.','router ospf 1'],
[R('RTR-HQ-01','router'),'Uvozi poti iz EIGRP AS 100 (z vsemi podomrežji).','redistribute eigrp 100 subnets'],
[R('RTR-HQ-01','router'),'Odpri named EIGRP WAN.','router eigrp WAN'],
[R('RTR-HQ-01','router'),'Odpri address-family ipv4 z AS 100.','address-family ipv4 unicast autonomous-system 100'],
[R('RTR-HQ-01','router-af'),'Vstopi v topology base.','topology base'],
[R('RTR-HQ-01','router-af-topology'),'Uvozi OSPF 1 z metriko 100000 10 255 1 1500.','redistribute ospf 1 metric 100000 10 255 1 1500'],
[R('RTR-HQ-01','router-af-topology'),'Zapusti topology.','exit-af-topology'],
[R('RTR-BR-01','router'),'V klasičnem EIGRP nastavi privzeto metriko za vse redistribucije.','default-metric 100000 10 255 1 1500'],
[R('RTR-HQ-01'),'Prikaži zunanje (E2) poti v OSPF bazi.','show ip ospf database external'],
[R('DSW-01'),'Na DSW-01 preveri, da vidiš poti podružnic (O E2).','show ip route ospf']
]},

{id:'static',title:'Statično usmerjanje in IPv6',dev:['vsi usmerjevalniki'],
theory:['Privzeta pot: ip route 0.0.0.0 0.0.0.0 <next-hop>.','Plavajoča (floating) pot ima višjo AD (npr. 200) – rezerva.','IPv6: ipv6 unicast-routing, ipv6 route ::/0 <next-hop>.'],
ref:`ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 0.0.0.0 0.0.0.0 203.0.113.5 200
ip route 10.20.100.0 255.255.255.0 Tunnel2
ipv6 unicast-routing
ipv6 route ::/0 2001:db8:ffff::1`,
verify:['show ip route static','show ipv6 route'],
steps:[
[R('RTR-HQ-01','c'),'Nastavi privzeto pot proti ISP 203.0.113.1.','ip route 0.0.0.0 0.0.0.0 203.0.113.1'],
[R('RTR-HQ-01','c'),'Nastavi rezervno privzeto pot proti 203.0.113.5 z AD 200.','ip route 0.0.0.0 0.0.0.0 203.0.113.5 200'],
[R('RTR-HQ-01','c'),'Nastavi statično pot do 10.20.100.0/24 prek vmesnika Tunnel2.','ip route 10.20.100.0 255.255.255.0 Tunnel2','krajše: ip route 10.20.100.0 255.255.255.0 tu2'],
[R('RTR-HQ-01','c'),'Vklopi IPv6 usmerjanje.','ipv6 unicast-routing'],
[R('RTR-HQ-01','c'),'Nastavi IPv6 privzeto pot proti 2001:db8:ffff::1.','ipv6 route ::/0 2001:db8:ffff::1'],
[R('RTR-HQ-01'),'Prikaži statične poti.','show ip route static']
]},

{id:'bgp',title:'BGP proti ISP',dev:['RTR-HQ-01'],
theory:['eBGP: različna AS. Sosed z neighbor X remote-as ASN.','network ukaz oglašuje omrežje, ki MORA obstajati v usmerjevalni tabeli z enako masko.','router-id ročno (npr. loopback ali javni naslov).','update-source je pomemben pri seji med loopbacki (iBGP).'],
ref:`router bgp 65001
 bgp router-id 10.255.0.11
 bgp log-neighbor-changes
 neighbor 203.0.113.1 remote-as 64496
 neighbor 203.0.113.1 description RTR-ISP
 network 198.51.100.0 mask 255.255.255.248
! iBGP med HQ usmerjevalnikoma
 neighbor 10.255.0.12 remote-as 65001
 neighbor 10.255.0.12 update-source Loopback0
 neighbor 10.255.0.12 next-hop-self`,
verify:['show ip bgp summary','show ip bgp','show ip bgp neighbors 203.0.113.1 advertised-routes'],
steps:[
[R('RTR-HQ-01','c'),'Zaženi BGP v AS 65001.','router bgp 65001'],
[R('RTR-HQ-01','router'),'Nastavi router-ID 10.255.0.11.','bgp router-id 10.255.0.11'],
[R('RTR-HQ-01','router'),'Dodaj BGP soseda 203.0.113.1 v AS 64496.','neighbor 203.0.113.1 remote-as 64496'],
[R('RTR-HQ-01','router'),'Oglašuj 198.51.100.0/29.','network 198.51.100.0 mask 255.255.255.248'],
[R('RTR-HQ-01','router'),'Dodaj iBGP soseda 10.255.0.12 v istem AS.','neighbor 10.255.0.12 remote-as 65001'],
[R('RTR-HQ-01','router'),'Nastavi, da seja gre iz Loopback0.','neighbor 10.255.0.12 update-source Loopback0','krajše: neighbor 10.255.0.12 update-source lo0'],
[R('RTR-HQ-01','router'),'Za iBGP soseda nastavi sebe kot next-hop.','neighbor 10.255.0.12 next-hop-self'],
[R('RTR-HQ-01'),'Preveri seje (stanje = število prejetih poti).','show ip bgp summary']
]},

{id:'nat',title:'NAT / PAT',dev:['RTR-HQ-01','RTR-HQ-02'],
theory:['Označi notranje (inside) in zunanje (outside) vmesnike.','PAT: ACL za notranja omrežja + ip nat inside source list … interface … overload.','Statični NAT za strežnik: ip nat inside source static <notranji> <javni>.'],
ref:`interface GigabitEthernet0/0/0
 ip nat inside
interface GigabitEthernet0/1/0
 ip nat outside
ip access-list standard NAT-LAN
 permit 10.0.0.0 0.255.255.255
ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload
ip nat inside source static 10.1.250.10 198.51.100.2`,
verify:['show ip nat translations','show ip nat statistics','clear ip nat translation *'],
steps:[
[R('RTR-HQ-01','c'),'Odpri Gi0/0/0 (proti DSW).','interface GigabitEthernet0/0/0','krajše: int g0/0/0'],
[R('RTR-HQ-01','if'),'Označi kot notranji.','ip nat inside'],
[R('RTR-HQ-01','if'),'Odpri Gi0/1/0 (proti ISP).','interface GigabitEthernet0/1/0','krajše: int g0/1/0'],
[R('RTR-HQ-01','if'),'Označi kot zunanji.','ip nat outside'],
[R('RTR-HQ-01','if'),'Ustvari standardni imenovani ACL NAT-LAN.','ip access-list standard NAT-LAN'],
[R('RTR-HQ-01','std-nacl'),'Dovoli 10.0.0.0/8.','permit 10.0.0.0 0.255.255.255'],
[R('RTR-HQ-01','std-nacl'),'Pojdi v globalni način.','exit'],
[R('RTR-HQ-01','c'),'Nastavi PAT: prevajaj NAT-LAN na naslov Gi0/1/0.','ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload','krajše: … interface g0/1/0 overload'],
[R('RTR-HQ-01','c'),'Nastavi statični NAT 10.1.250.10 → 198.51.100.2.','ip nat inside source static 10.1.250.10 198.51.100.2'],
[R('RTR-HQ-01'),'Prikaži prevode.','show ip nat translations']
]},

{id:'acl',title:'ACL (promet in nadzorna raven)',dev:['DSW-01','RTR-HQ-01'],
theory:['Standardni ACL filtrira po izvoru – blizu cilja. Razširjeni (extended) po izvoru, cilju, protokolu, vratih – blizu izvora.','Na koncu je implicitni deny any.','ACL za nadzorno raven: access-class na line vty (kdo sme SSH).','ip access-group <ime> in|out na vmesnik.'],
ref:`ip access-list extended GOSTI-IN
 deny ip 10.1.20.0 0.0.0.255 10.1.0.0 0.0.255.255
 permit udp any any eq 67
 permit ip any any
interface Vlan120
 ip access-group GOSTI-IN in
ip access-list standard MGMT-SSH
 permit 10.1.30.0 0.0.0.255
 deny any log
line vty 0 4
 access-class MGMT-SSH in`,
verify:['show access-lists','show ip interface vlan 120 | include access list'],
steps:[
[R('DSW-01','c'),'Ustvari razširjeni ACL GOSTI-IN.','ip access-list extended GOSTI-IN'],
[R('DSW-01','ext-nacl'),'Prepovej promet iz 10.1.20.0/24 v 10.1.0.0/16.','deny ip 10.1.20.0 0.0.0.255 10.1.0.0 0.0.255.255'],
[R('DSW-01','ext-nacl'),'Dovoli DHCP (UDP 67) od kjerkoli.','permit udp any any eq 67',' eq bootps je enako'],
[R('DSW-01','ext-nacl'),'Dovoli ves ostali IP promet.','permit ip any any'],
[R('DSW-01','ext-nacl'),'Odpri SVI VLAN 120.','interface vlan 120','krajše: int vlan120'],
[R('DSW-01','if'),'Uporabi ACL na vhodu.','ip access-group GOSTI-IN in'],
[R('DSW-01','if'),'Ustvari standardni ACL MGMT-SSH.','ip access-list standard MGMT-SSH'],
[R('DSW-01','std-nacl'),'Dovoli samo MGMT omrežje 10.1.30.0/24.','permit 10.1.30.0 0.0.0.255'],
[R('DSW-01','std-nacl'),'Odpri VTY 0–4.','line vty 0 4'],
[R('DSW-01','line'),'Omeji SSH dostop z ACL MGMT-SSH.','access-class MGMT-SSH in'],
[R('DSW-01'),'Prikaži zadetke ACL-ov.','show access-lists']
]},

{id:'gre',title:'GRE tunel + IPsec (IKEv2)',dev:['RTR-HQ-01','RTR-HQ-02','RTR-BR-01','RTR-BR-02'],
theory:['GRE prenaša unicast, multicast in broadcast – zato EIGRP/OSPF delujeta čez tunel.','IKEv2: proposal (šifra, integriteta, DH) → policy → keyring (PSK) → profile.','IPsec: transform-set → ipsec profile (set transform-set + set ikev2-profile) → tunnel protection.','Tunnel source = fizični vmesnik, destination = javni naslov druge strani.'],
ref:`crypto ikev2 proposal IKEv2_PROPOSAL
 encryption aes-cbc-256
 integrity sha256
 group 14
crypto ikev2 policy IKEv2_POLICY
 proposal IKEv2_PROPOSAL
crypto ikev2 keyring IKEv2_KEYRING
 peer ANY
  address 0.0.0.0 0.0.0.0
  pre-shared-key Skills@2027
crypto ikev2 profile IKEv2_PROFILE_INET
 match identity remote address 0.0.0.0
 authentication remote pre-share
 authentication local pre-share
 keyring local IKEv2_KEYRING
crypto ipsec transform-set TRANSFORM_SET esp-aes 256 esp-sha-hmac
 mode tunnel
crypto ipsec profile IPSEC_PROFILE_INET
 set transform-set TRANSFORM_SET
 set ikev2-profile IKEv2_PROFILE_INET
interface Tunnel1
 ip address 172.16.11.1 255.255.255.252
 bandwidth 1024
 tunnel source GigabitEthernet0/1/0
 tunnel destination 203.0.113.10
 tunnel protection ipsec profile IPSEC_PROFILE_INET`,
verify:['show interfaces tunnel 1','show crypto ikev2 sa','show crypto ipsec sa','show crypto session'],
steps:[
[R('RTR-HQ-01','c'),'Ustvari IKEv2 proposal IKEv2_PROPOSAL.','crypto ikev2 proposal IKEv2_PROPOSAL'],
[R('RTR-HQ-01','ikev2-proposal'),'Nastavi šifriranje AES-CBC-256.','encryption aes-cbc-256'],
[R('RTR-HQ-01','ikev2-proposal'),'Nastavi integriteto SHA256.','integrity sha256'],
[R('RTR-HQ-01','ikev2-proposal'),'Nastavi Diffie-Hellman skupino 14.','group 14'],
[R('RTR-HQ-01','ikev2-proposal'),'Ustvari politiko IKEv2_POLICY.','crypto ikev2 policy IKEv2_POLICY'],
[R('RTR-HQ-01','ikev2-policy'),'Poveži jo s proposalom.','proposal IKEv2_PROPOSAL'],
[R('RTR-HQ-01','ikev2-policy'),'Ustvari keyring IKEv2_KEYRING.','crypto ikev2 keyring IKEv2_KEYRING'],
[R('RTR-HQ-01','ikev2-keyring'),'Ustvari peer z imenom ANY.','peer ANY'],
[R('RTR-HQ-01','ikev2-keyring-peer'),'Nastavi, da ključ velja za vse naslove.','address 0.0.0.0 0.0.0.0'],
[R('RTR-HQ-01','ikev2-keyring-peer'),'Nastavi skupni ključ Skills@2027.','pre-shared-key Skills@2027'],
[R('RTR-HQ-01','ikev2-keyring-peer'),'Ustvari profil IKEv2_PROFILE_INET.','crypto ikev2 profile IKEv2_PROFILE_INET'],
[R('RTR-HQ-01','ikev2-profile'),'Ujemaj katerikoli oddaljeni naslov.',['match identity remote address 0.0.0.0','match identity remote address 0.0.0.0 0.0.0.0']],
[R('RTR-HQ-01','ikev2-profile'),'Nastavi, da se oddaljena stran overi s PSK.','authentication remote pre-share'],
[R('RTR-HQ-01','ikev2-profile'),'Nastavi, da se lokalna stran overi s PSK.','authentication local pre-share'],
[R('RTR-HQ-01','ikev2-profile'),'Uporabi lokalni keyring.','keyring local IKEv2_KEYRING'],
[R('RTR-HQ-01','ikev2-profile'),'Ustvari transform-set TRANSFORM_SET z esp-aes 256 in esp-sha-hmac.','crypto ipsec transform-set TRANSFORM_SET esp-aes 256 esp-sha-hmac'],
[R('RTR-HQ-01','!cfg-crypto-trans'),'Nastavi tunelski način.','mode tunnel'],
[R('RTR-HQ-01','!cfg-crypto-trans'),'Ustvari IPsec profil IPSEC_PROFILE_INET.','crypto ipsec profile IPSEC_PROFILE_INET'],
[R('RTR-HQ-01','!ipsec-profile'),'Uporabi transform-set.','set transform-set TRANSFORM_SET'],
[R('RTR-HQ-01','!ipsec-profile'),'Uporabi IKEv2 profil.','set ikev2-profile IKEv2_PROFILE_INET'],
[R('RTR-HQ-01','!ipsec-profile'),'Ustvari Tunnel1.','interface Tunnel1','krajše: int tu1'],
[R('RTR-HQ-01','if'),'Nastavi naslov 172.16.11.1/30.','ip address 172.16.11.1 255.255.255.252'],
[R('RTR-HQ-01','if'),'Nastavi izvor tunela Gi0/1/0.','tunnel source GigabitEthernet0/1/0','krajše: tunnel source g0/1/0'],
[R('RTR-HQ-01','if'),'Nastavi cilj tunela 203.0.113.10 (RTR-BR-01).','tunnel destination 203.0.113.10'],
[R('RTR-HQ-01','if'),'Zaščiti tunel z IPsec profilom.','tunnel protection ipsec profile IPSEC_PROFILE_INET'],
[R('RTR-HQ-01'),'Preveri IKEv2 SA (stanje READY).','show crypto ikev2 sa']
]},

{id:'l2sec',title:'Port security, DHCP snooping, DAI',dev:['ASW-01','ASW-02','ASW-03'],
theory:['Port security omeji število MAC naslovov; sticky si jih zapomni. Violation: protect / restrict / shutdown.','DHCP snooping: samo trust vrata (uplink proti strežniku) smejo pošiljati DHCP odgovore.','DAI preverja ARP proti DHCP snooping bazi – zato najprej snooping.','Na dostopnem stikalu pogosto izklopi option 82 (no ip dhcp snooping information option), če strežnik ni nastavljen.'],
ref:`interface GigabitEthernet1/0/10
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation restrict
ip dhcp snooping
ip dhcp snooping vlan 110,120
no ip dhcp snooping information option
interface GigabitEthernet1/0/1
 ip dhcp snooping trust
 ip arp inspection trust
ip arp inspection vlan 110,120
! DSW: relay do DHCP strežnika
interface Vlan110
 ip helper-address 10.1.250.10`,
verify:['show port-security','show ip dhcp snooping','show ip dhcp snooping binding','show ip arp inspection'],
steps:[
[R('ASW-02','c'),'Odpri Gi1/0/10.','interface GigabitEthernet1/0/10','krajše: int g1/0/10'],
[R('ASW-02','if'),'Vklopi port security.','switchport port-security'],
[R('ASW-02','if'),'Dovoli največ 2 MAC naslova.','switchport port-security maximum 2'],
[R('ASW-02','if'),'Zapomni si naučene MAC naslove v konfiguracijo.','switchport port-security mac-address sticky'],
[R('ASW-02','if'),'Ob kršitvi zavrzi promet in zapiši log (vrata ostanejo up).','switchport port-security violation restrict'],
[R('ASW-02','if'),'Pojdi v globalni način.','exit'],
[R('ASW-02','c'),'Vklopi DHCP snooping globalno.','ip dhcp snooping'],
[R('ASW-02','c'),'Vklopi DHCP snooping za VLAN-a 110 in 120.','ip dhcp snooping vlan 110,120'],
[R('ASW-02','c'),'Izklopi vstavljanje option 82.','no ip dhcp snooping information option'],
[R('ASW-02','c'),'Odpri uplink Gi1/0/1.','interface GigabitEthernet1/0/1','krajše: int g1/0/1'],
[R('ASW-02','if'),'Nastavi uplink kot zaupanja vreden za DHCP.','ip dhcp snooping trust'],
[R('ASW-02','if'),'Nastavi ga kot zaupanja vrednega še za ARP inspekcijo.','ip arp inspection trust'],
[R('ASW-02','if'),'Pojdi v globalni način.','exit'],
[R('ASW-02','c'),'Vklopi DAI za VLAN 110 in 120.','ip arp inspection vlan 110,120'],
[R('DSW-01','if'),'Na SVI VLAN 110 posreduj DHCP na 10.1.250.10.','ip helper-address 10.1.250.10'],
[R('ASW-02'),'Prikaži DHCP snooping vezave.','show ip dhcp snooping binding']
]},

{id:'services',title:'DHCP, NTP, SNMP, Syslog, SPAN',dev:['RTR-HQ-01','vse naprave'],
theory:['DHCP na usmerjevalniku: najprej izključi naslove, potem pool.','NTP strežnik: ntp master <stratum>; odjemalci: ntp server X prefer. Izvor iz Loopback0.','SNMPv2c community RO + ACL; SNMPv3 group/user s auth in priv.','SPAN (port mirroring): monitor session.'],
ref:`ip dhcp excluded-address 10.10.100.1 10.10.100.10
ip dhcp pool PE-100
 network 10.10.100.0 255.255.255.0
 default-router 10.10.100.1
 dns-server 10.1.40.10 10.1.40.11
 domain-name skills.local
 lease 7
ntp master 1
ntp source Loopback0
ntp peer 10.255.0.12
ntp server 10.255.0.11 prefer
ntp server 10.255.0.12
snmp-server community SkillsRO RO MGMT-SSH
snmp-server group ADMINS v3 priv
snmp-server user zabbix ADMINS v3 auth sha Skills@2027 priv aes 128 Skills@2027
snmp-server location Ljubljana
logging host 192.168.50.12
logging trap informational
logging source-interface Loopback0
monitor session 1 source interface GigabitEthernet1/0/10
monitor session 1 destination interface GigabitEthernet1/0/20`,
verify:['show ip dhcp binding','show ntp associations','show ntp status','show snmp user','show logging','show monitor session 1'],
steps:[
[R('RTR-BR-01','c'),'Izključi naslove 10.10.100.1–10.10.100.10 iz DHCP.','ip dhcp excluded-address 10.10.100.1 10.10.100.10'],
[R('RTR-BR-01','c'),'Ustvari DHCP pool PE-100.','ip dhcp pool PE-100'],
[R('RTR-BR-01','!dhcp-config'),'Nastavi omrežje 10.10.100.0/24.','network 10.10.100.0 255.255.255.0'],
[R('RTR-BR-01','!dhcp-config'),'Nastavi privzeti prehod 10.10.100.1.','default-router 10.10.100.1'],
[R('RTR-BR-01','!dhcp-config'),'Nastavi DNS strežnika 10.1.40.10 in 10.1.40.11.','dns-server 10.1.40.10 10.1.40.11'],
[R('RTR-BR-01','!dhcp-config'),'Nastavi najem na 7 dni.','lease 7'],
[R('RTR-HQ-01','c'),'Nastavi RTR-HQ-01 kot NTP strežnik stratum 1.','ntp master 1'],
[R('RTR-HQ-01','c'),'Pošiljaj NTP pakete iz Loopback0.','ntp source Loopback0','krajše: ntp source lo0'],
[R('RTR-HQ-01','c'),'Nastavi par z RTR-HQ-02 (10.255.0.12) za podvojeno postavitev.','ntp peer 10.255.0.12'],
[R('DSW-01','c'),'Nastavi prednostno sinhronizacijo DSW-01 na 10.255.0.11.','ntp server 10.255.0.11 prefer'],
[R('DSW-01','c'),'Ustvari SNMPv3 skupino ADMINS z avtentikacijo in šifriranjem.','snmp-server group ADMINS v3 priv'],
[R('DSW-01','c'),'Pošiljaj syslog na 192.168.50.12.',['logging host 192.168.50.12','logging 192.168.50.12']],
[R('DSW-01','c'),'Pošiljaj nivoje do informational.','logging trap informational'],
[R('ASW-02','c'),'Ustvari SPAN sejo 1 z izvorom Gi1/0/10.','monitor session 1 source interface GigabitEthernet1/0/10','krajše: … source interface g1/0/10'],
[R('ASW-02','c'),'Nastavi cilj SPAN seje (analizator) Gi1/0/20.','monitor session 1 destination interface GigabitEthernet1/0/20'],
[R('DSW-01'),'Preveri NTP sinhronizacijo.','show ntp status']
]},

{id:'aaa',title:'Politika gesel in predloge vmesnikov',dev:['vse naprave'],
theory:['Common criteria politika zahteva aaa new-model.','Po aaa new-model določi lokalno avtentikacijo (aaa authentication login default local), da se ne zakleneš.','Interface template (IOS-XE) združi nastavitve dostopnih vrat; na vrata ga daš s source template.'],
ref:`aaa new-model
aaa authentication login default local
aaa authorization exec default local
aaa common-criteria policy URGENT
 min-length 10
 special-case 1
 upper-case 1
 lower-case 1
 lifetime month 6
username urgent common-criteria-policy URGENT password Skills@2027
template UPORABNIK
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
interface GigabitEthernet1/0/10
 source template UPORABNIK`,
verify:['show aaa common-criteria policy all','show template','show derived-config interface g1/0/10'],
steps:[
[R('DSW-01','c'),'Vklopi AAA.','aaa new-model'],
[R('DSW-01','c'),'Nastavi privzeto prijavo z lokalnimi uporabniki.','aaa authentication login default local'],
[R('DSW-01','c'),'Ustvari politiko gesel URGENT.','aaa common-criteria policy URGENT'],
[R('DSW-01','cc-policy'),'Nastavi najmanj 10 znakov.','min-length 10'],
[R('DSW-01','cc-policy'),'Zahtevaj vsaj 1 poseben znak.','special-case 1'],
[R('DSW-01','cc-policy'),'Zahtevaj vsaj 1 veliko črko.','upper-case 1'],
[R('DSW-01','cc-policy'),'Zahtevaj vsaj 1 malo črko.','lower-case 1'],
[R('DSW-01','cc-policy'),'Nastavi življenjsko dobo gesla na 6 mesecev.','lifetime month 6'],
[R('DSW-01','cc-policy'),'Ustvari predlogo vmesnikov UPORABNIK.','template UPORABNIK'],
[R('DSW-01','template'),'Nastavi access način v predlogi.','switchport mode access'],
[R('DSW-01','template'),'Odpri Gi1/0/10.','interface GigabitEthernet1/0/10','krajše: int g1/0/10'],
[R('DSW-01','if'),'Uporabi predlogo UPORABNIK.','source template UPORABNIK']
]},

/* ---------- Naloga 2022 (sklop A): zahteve, ki jih pola 2024 ni imela; naprave in naslovi topologije 2027 ---------- */
{id:'n22-cl',title:'2022 · Gosti v VRF, DHCP in zaščita vrat',dev:['DSW-02','ASW-01'],
theory:['Prirejeno po nalogi SloSkills 2022, sklop A. Imena, naslovi in VLAN-i so iz topologije tega trenerja.','Gosti imajo svojo usmerjevalno tabelo (VRF): do omrežja podjetja ne pridejo, ker poti do njega v njihovi tabeli ni. Ukaz vrf forwarding pobriše naslov vmesnika, zato je naslov vedno za njim.','DHCP teče na jedrnem stikalu. Izjema in bazen za goste morata biti v istem VRF kot njihov vmesnik.','Protokol 802.1w za vsak VLAN posebej je Rapid PVST+. Vrh drevesa naj bo na istem stikalu kot aktivni prehod za ta VLAN, sicer gre promet po ovinku.','Kršitev restrict zavrže promet tuje naprave in jo zapiše v dnevnik, vrata pa ostanejo prižgana.','V imenu arhiva naprava $h zamenja s svojim imenom, $t pa s časom.'],
ref:`! DSW-02
vrf definition GOSTI
 address-family ipv4
interface Vlan120
 vrf forwarding GOSTI
 ip address 10.1.20.3 255.255.255.0
 standby version 2
 standby 120 ip 10.1.20.1
 standby 120 priority 110
 standby 120 preempt
ip dhcp excluded-address 10.1.10.1 10.1.10.10
ip dhcp excluded-address vrf GOSTI 10.1.20.1 10.1.20.10
ip dhcp pool Uporabniki_110
 network 10.1.10.0 255.255.255.0
 default-router 10.1.10.1
ip dhcp pool Gosti_120
 vrf GOSTI
 network 10.1.20.0 255.255.255.0
 default-router 10.1.20.1
spanning-tree mode rapid-pvst
spanning-tree vlan 120,140 priority 4096
spanning-tree vlan 110,130 priority 8192
archive
 path flash:$h-$t
 write-memory
! ASW-01
interface range GigabitEthernet1/0/10-13
 spanning-tree portfast
 switchport port-security maximum 2
 switchport port-security violation restrict
 switchport port-security
 storm-control broadcast level 20
 storm-control multicast level 20`,
verify:['show vrf','show standby brief','show ip dhcp pool','show spanning-tree summary','show port-security'],
steps:[
[R('DSW-02','c'),'Ustvari VRF GOSTI.','vrf definition GOSTI'],
[R('DSW-02','vrf'),'Vklopi družino naslovov IPv4.','address-family ipv4'],
[R('DSW-02','vrf-af'),'Odpri vmesnik VLAN 120.','interface Vlan120'],
[R('DSW-02','if'),'Vmesnik dodaj v VRF GOSTI.','vrf forwarding GOSTI'],
[R('DSW-02','if'),'Nastavi naslov 10.1.20.3/24.','ip address 10.1.20.3 255.255.255.0'],
[R('DSW-02','if'),'Uporabi različico HSRP z naslovi MAC 0000.0c9f.f000–ffff.','standby version 2'],
[R('DSW-02','if'),'Navidezni prehod skupine 120 je 10.1.20.1.','standby 120 ip 10.1.20.1'],
[R('DSW-02','if'),'Za skupino 120 nastavi prioriteto 110.','standby 120 priority 110'],
[R('DSW-02','if'),'Stikalo naj po izpadu vlogo prevzame nazaj.','standby 120 preempt'],
[R('DSW-02','c'),'Iz deljenja izključi 10.1.10.1–10.1.10.10.','ip dhcp excluded-address 10.1.10.1 10.1.10.10'],
[R('DSW-02','c'),'V VRF GOSTI iz deljenja izključi 10.1.20.1–10.1.20.10.','ip dhcp excluded-address vrf GOSTI 10.1.20.1 10.1.20.10'],
[R('DSW-02','c'),'Ustvari bazen Uporabniki_110.','ip dhcp pool Uporabniki_110'],
[R('DSW-02','!dhcp-config'),'Bazen velja za omrežje 10.1.10.0/24.','network 10.1.10.0 255.255.255.0'],
[R('DSW-02','!dhcp-config'),'Prehod je 10.1.10.1.','default-router 10.1.10.1'],
[R('DSW-02','c'),'Ustvari bazen Gosti_120.','ip dhcp pool Gosti_120'],
[R('DSW-02','!dhcp-config'),'Bazen dodaj v VRF GOSTI.','vrf GOSTI'],
[R('DSW-02','!dhcp-config'),'Bazen velja za omrežje 10.1.20.0/24.','network 10.1.20.0 255.255.255.0'],
[R('DSW-02','!dhcp-config'),'Prehod je 10.1.20.1.','default-router 10.1.20.1'],
[R('DSW-02','c'),'Vklopi hitro vpeto drevo (802.1w) za vsak VLAN posebej.','spanning-tree mode rapid-pvst'],
[R('DSW-02','c'),'Za VLAN 120 in 140 nastavi prioriteto 4096 (en ukaz).','spanning-tree vlan 120,140 priority 4096'],
[R('DSW-02','c'),'Za VLAN 110 in 130 nastavi prioriteto 8192 (en ukaz).','spanning-tree vlan 110,130 priority 8192'],
[R('DSW-02','c'),'Odpri nastavitve arhiva.','archive'],
[R('DSW-02','archive'),'Kopijo shrani v flash z imenom naprave, vezajem in časovnim žigom.','path flash:$h-$t'],
[R('DSW-02','archive'),'Arhiviraj ob vsakem shranjevanju.','write-memory'],
[R('ASW-01','c'),'Odpri vrata Gi1/0/10–13.','interface range GigabitEthernet1/0/10-13'],
[R('ASW-01','if-range'),'Vrata naj ne sodelujejo v procesu Proposal/Agreement.',['spanning-tree portfast','spanning-tree portfast edge']],
[R('ASW-01','if-range'),'Dovoli največ dve napravi.','switchport port-security maximum 2'],
[R('ASW-01','if-range'),'Ob kršitvi samo zapiši v dnevnik.','switchport port-security violation restrict'],
[R('ASW-01','if-range'),'Vklopi port security.','switchport port-security'],
[R('ASW-01','if-range'),'Omeji broadcast na 20 % kapacitete.','storm-control broadcast level 20'],
[R('ASW-01','if-range'),'Omeji multicast na 20 % kapacitete.','storm-control multicast level 20'],
[R('DSW-02'),'Prikaži kratek pregled HSRP.','show standby brief']
]},

{id:'verify',title:'Preverjanje in odpravljanje napak',dev:['vse naprave'],
theory:['Ocenjevalci preverjajo delovanje – vedno zaključi s show ukazi in ping/traceroute.','Iz config načina dodaj do pred show.','Filtri: | include, | section, | begin.'],
ref:`show ip interface brief
show interfaces status
show running-config | section router ospf
show cdp neighbors detail
show lldp neighbors
ping 10.1.40.10 source Loopback0
traceroute 10.10.100.1
debug ip ospf adj
undebug all`,
verify:[],
steps:[
[R('DSW-01'),'Prikaži kratek pregled vseh vmesnikov in IP-jev.','show ip interface brief','krajše: sh ip int br'],
[R('DSW-01'),'Prikaži priklopljene Cisco sosede (CDP).','show cdp neighbors'],
[R('DSW-01'),'Prikaži samo OSPF del konfiguracije.','show running-config | section router ospf','krajše: sh run | sec ospf'],
[R('DSW-01'),'Prikaži stanje EtherChannel skupin.','show etherchannel summary'],
[R('DSW-01'),'Prikaži stanje VTP.','show vtp status'],
[R('DSW-01'),'Prikaži povzetek HSRP.','show standby brief'],
[R('DSW-01'),'Prikaži MST instanco 2.','show spanning-tree mst 2'],
[R('RTR-HQ-01'),'Prikaži EIGRP sosede.','show ip eigrp neighbors'],
[R('RTR-HQ-01'),'Prikaži povzetek BGP.','show ip bgp summary'],
[R('RTR-HQ-01'),'Prikaži števce IPsec SA (encaps/decaps).','show crypto ipsec sa'],
[R('RTR-HQ-01'),'Pinguj 10.10.100.1 z izvorom Loopback0.','ping 10.10.100.1 source Loopback0','krajše: ping 10.10.100.1 source lo0'],
[R('RTR-HQ-01'),'Izklopi vse debug izpise.',['undebug all','no debug all','u all']]
]}
]});
})();
