/* Priprava na topologijo 2027 – tečaj po poglavjih (zavihek »Priprava 2027«).
   Poglavje: {id, title, cilj, hi:[naprave na sliki], deli:[{h, p, koda, pasti:[], preveri:[[ukaz, kaj iščeš]]}],
              kviz:[[vprašanje, [možnosti], pravilni, razlaga]], napake:[[vprašanje, izpis, [možnosti], pravilni, razlaga]], dril:[id kartic]}
   V besedilu: [[ukaz]] = koda, **x** = poudarek, prazna vrstica = nov odstavek.
   Naslovi in imena so iz plana kartic (Plan naslovov v Igri); zahteve po vzoru naloge 2024 (CreditBank). */
window.PRIP=[];
(function(){const P=c=>window.PRIP.push(c);

/* ======================================================================= */
P({id:'strategija',title:'Strategija in vrstni red dela',
cilj:'Kako se lotiš 6-urnega modula A: v kakšnem vrstnem redu gradiš, kako preverjaš sproti in kako ne izgubiš točk zaradi malenkosti.',
hi:[],
deli:[
{h:'Kako se ocenjuje',p:`Sodniki ocenjujejo **delovanje in pravilnost konfiguracije kot celote**. Točka je navadno vezana na eno zahtevo (npr. »HSRP je aktiven na DSW-01 za VLAN 110«), preverjajo pa jo z [[show]] ukazi ali pingom. Če naprava ni dosegljiva prek SSH z uporabnikom iz naloge, lahko izgubiš vse točke te naprave – zato so osnove (ime, uporabnik, SSH) prve.

Naloga 2024 je imela 6 sklopov: osnove (1a–1i), L2 povezljivost (EtherChannel, VTP, VLAN, MST), osnovna IP povezljivost (SVI, HSRP, IPv6, robni usmerjevalniki), usmerjanje (OSPF, BGP, EIGRP, povzemanje), varna povezava CL–PE (GRE, IPsec, EIGRP, redistribucija) in varnost/upravljanje (NTP, root guard, dostopna vrata, DHCP snooping, BFD). Topologija 2027 ima iste gradnike, zato pričakuj zelo podobne zahteve.`},
{h:'Vrstni red gradnje',p:`Gradi od spodaj navzgor, tako da lahko vsak sloj preveriš, preden dodaš naslednjega:

1. **Osnove na vseh 10 napravah** – ime, gesla, uporabnik, domena, RSA, SSH, linije, čas, dnevnik. Shrani.
2. **L2 v CL** – VTP (najprej DSW-01 kot primary), VLAN-i, EtherChannel, trunki, MST.
3. **L3 v CL** – [[ip routing]], SVI-ji, HSRP, routed povezave DSW–RTR-HQ, Loopback0.
4. **OSPF** v CL – sosedstva, key chain, oglaševanje, privzeta pot.
5. **Rob** – naslovi do ponudnika, NAT/PAT, BGP.
6. **WAN** – GRE tuneli, IKEv2/IPsec, EIGRP čez tunele, redistribucija, povzemanje.
7. **Poslovni enoti** – router-on-a-stick, DHCP, LAN na Loopbacku.
8. **Varnost in upravljanje** – dostopna vrata, DHCP snooping, NTP, ACL za SSH.

Po vsakem koraku: [[show]] ukaz, ping, [[write memory]].`,
pasti:['Ne začni z WAN-om, preden deluje L2/L3 v CL – napake v nižjih slojih se pokažejo kot »tunel ne dela«.','Preberi vso nalogo pred začetkom (15 min branja je v urniku) in si izpiši vse vrednosti (imena, gesla, ASN, ključi) na en list.','Ne pozabi [[write memory]] – po izpadu elektrike ali ponovnem zagonu je vse izgubljeno.','Ne nastavljaj [[login local]] na konzoli, preden obstaja lokalni uporabnik – zakleneš se iz naprave.']},
{h:'Delo v paru in čas',p:`Oba tekmovalca delata na istem modulu. Smiselna delitev: eden gradi CL (stikala), drugi robne usmerjevalnike in WAN, osnove pa si razdelita po napravah. Dogovorita se o planu naslovov **pred** začetkom – vsak ga ima napisanega.

Ko se zatakneš za več kot 10 minut, zahtevo preskoči, zapiši si jo in nadaljuj. Pogosto se rešitev pokaže, ko deluje naslednji sloj.`},
{h:'Preverjanje sproti',preveri:[
['show ip interface brief','Vsi uporabljeni vmesniki up/up, pravi IP naslovi'],
['show running-config | section <ključ>','Hitro pogledaš le del konfiguracije (npr. section router ospf)'],
['show cdp neighbors','Ali so kabli res povezani tako, kot pravi tabela povezav'],
['ping <naslov> source <vmesnik>','Povezljivost z izbranega izvora (npr. Loopback0)'],
['show logging','Zadnja sporočila – sosedstva, err-disabled, napake']]}],
kviz:[
["V kakšnem vrstnem redu na DSW-01 gradiš L2/L3, da imaš najmanj ponovnega dela?", ["VTP in VLAN-i → trunki in EtherChannel → MST → SVI in HSRP → OSPF", "SVI in HSRP → VLAN-i → VTP → trunki → OSPF", "OSPF → SVI → VTP in VLAN-i → trunki → MST", "Trunki → OSPF → VTP in VLAN-i → HSRP → MST"], 0, "SVI potrebuje obstoječ VLAN, VLAN v VTPv3 nastane šele na primarnem strežniku, HSRP potrebuje SVI, OSPF pa delujoče L3 vmesnike. Vsak drug vrstni red pomeni popravljanje že vnesenega."],
["DSW-02 je VTPv3 server, a ne primary. Na njem vtipkaš [[vlan 150]]. Kaj se zgodi?", ["VLAN nastane in se razširi na vse odjemalce", "IOS zavrne – VLAN-e lahko spreminja samo primarni strežnik", "VLAN nastane samo lokalno, ker je DSW-02 server", "DSW-02 samodejno postane primarni strežnik"], 1, "V VTPv3 je server le rezerva: bazo VLAN-ov spreminja samo primary (»vtp primary vlan«). Zato VTP nastaviš pred VLAN-i in VLAN-e ustvariš samo na DSW-01."],
["Tunnel0 (še brez IPsec) je up/up, ping na tunelski naslov druge strani ne dela. Kaj preveriš najprej?", ["Ali ima druga stran pravilen tunnel destination in tunelski naslov v istem omrežju", "Ali je IKEv2 proposal na obeh straneh enak", "Ali je EIGRP na tunelu pasiven", "Ali je na tunelu nastavljen bandwidth"], 0, "GRE brez keepalive je up/up takoj, ko ima pot do destination – to ne pove, ali druga stran obstaja ali kaže nazaj. IKEv2 tu še ni v igri, EIGRP in bandwidth pa ne vplivata na ping."],
["Kaj izpiše [[show running-config | include ^interface|ip address]]?", ["Vrstice, ki se začnejo z interface, in vrstice z ip address", "Samo vmesnike, ki imajo naslov", "Napako – include ne zna znaka |", "Celoten blok vsakega vmesnika z naslovom"], 0, "Za include je ostanek vrstice regularni izraz: ^interface ALI ip address. Dobiš hiter pregled vmesnik → naslov. Cel blok bi dal »| section«."],
["Ocenjevalec ponovno zažene DSW-01, ti pa nisi naredil [[copy running-config startup-config]]. Kaj ostane?", ["Nič – vse je bilo samo v RAM", "VLAN-i (so v vlan.dat na flash), ostala konfiguracija izgine", "Vse, ker IOS konfiguracijo shrani samodejno", "Samo ime naprave in gesla"], 1, "Baza VLAN-ov (VTP server/client) je v vlan.dat in preživi reload, running-config pa ne. Po vsakem sklopu shrani – ocenjuje se tudi po ponovnem zagonu."]
],
napake:[],
dril:['con']});

/* ======================================================================= */
P({id:'topologija',title:'Topologija 2027 in plan naslovov',
cilj:'Vsaka naprava, vsaka povezava in vsak naslov. Na tekmovanju dobiš tabele naslovov – tu vadiš s planom kartic, ki je narejen po vzoru tabel 2024.',
hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02','RTR-ISP','RTR-BR-01','RTR-BR-02','ASW-BR-01'],
deli:[
{h:'Trije sloji centralne lokacije',p:`**Dostopni sloj**: ASW-01, ASW-02, ASW-03 – L2 stikala za računalnike. ASW-02 in ASW-03 imata uplink na DSW-01 oziroma DSW-02 in med sabo dve povezavi (EtherChannel). ASW-01 nima neposredne povezave z distribucijo: povezan je na ASW-02 in ASW-03, zato trikotnik ASW-01–02–03 tvori L2 zanko, ki jo razreši STP.

**Distribucija (collapsed core)**: DSW-01 in DSW-02 sta L3 stikali. Na njiju so SVI vmesniki VLAN-ov, HSRP prehodi in OSPF. Med sabo imata štiri povezave (en Port-channel), vsak je z routed povezavo /30 povezan na oba robna usmerjevalnika.

**Rob**: RTR-HQ-01 in RTR-HQ-02 povezujeta CL s ponudnikom RTR-ISP. Na njiju se srečajo OSPF (notranjost) in EIGRP (tuneli do poslovnih enot), tu sta NAT in BGP.`},
{h:'Poslovni enoti',p:`**PE-01**: RTR-BR-01 in za njim stikalo ASW-BR-01. LAN je VLAN 100 (10.10.100.0/24), prehod je podvmesnik Gi0/0/1.100 (router-on-a-stick), DHCP je na RTR-BR-01.

**PE-02**: samo RTR-BR-02, brez stikala. LAN simuliraš z vmesnikom Loopback1 (10.20.100.1/24).

Vsaka poslovna enota ima GRE tunel (zaščiten z IPsec) do obeh RTR-HQ – če pade en robni usmerjevalnik, ostane drugi. Primarni tunel določi pasovna širina (EIGRP metrika).

V uradnem PDF-ju sta napaki: obe distribucijski stikali sta označeni »DSW-01« in oba usmerjevalnika poslovnih enot »RTR-BR-01«. Desno stikalo je DSW-02, usmerjevalnik PE-02 je RTR-BR-02.`},
{h:'Plan naslovov (vaja)',p:`PDF topologije naslovov ne podaja – dobiš jih na tekmovanju. Plan v tem trenerju posnema tabele 2024:

- **VLAN-i**: 110 Uporabniki 10.1.10.0/24, 120 Gosti 10.1.20.0/24, 130 MGMT 10.1.30.0/24, 140 Alarm 10.1.40.0/24, 999 native.
- **Prehodi**: HSRP navidezni .1, DSW-01 .2, DSW-02 .3 (»nižji naslov na stikalu z nižjo številko«). DSW-01 aktiven za 110/120, DSW-02 za 130/140.
- **Loopback0**: 10.255.0.x/32 (DSW .1/.2, HQ .11/.12, BR .21/.22, ASW .31–.33).
- **DSW–HQ** (/30): 10.0.1.0, .4, .8, .12 – usmerjevalnik ima nižji naslov.
- **Ponudnik**: 203.0.113.0/30 … .12/30 (ISP ima .1, .5, .9, .13).
- **Tuneli**: 172.16.11.0/30 (HQ-01↔BR-01), .12 (HQ-01↔BR-02), .21 (HQ-02↔BR-01), .22 (HQ-02↔BR-02).
- **Ostalo**: AS 65001 (CL), 64496 (ISP), OSPF 1 area 0, EIGRP WAN AS 100, domena skills.local.`,
koda:`! Vmesniki (vaja)
DSW-x  Gi1/0/1 → RTR-HQ-01   Gi1/0/2 → RTR-HQ-02   Gi1/0/3 → ASW-02/03   Gi1/0/21-24 = Po10
ASW-02/03  Gi1/0/1 → DSW   Gi1/0/2 → ASW-01   Gi1/0/23-24 = Po10   Gi1/0/10-13 uporabniki
RTR-HQ-x  Gi0/0/0 → DSW-01   Gi0/0/1 → DSW-02   Gi0/1/0 → RTR-ISP
RTR-BR-x  Gi0/1/0 → RTR-ISP   (BR-01) Gi0/0/1 → ASW-BR-01`},
{h:'Kako bereš tabele na tekmovanju',p:`V nalogi 2024 so bile tabele: seznam VLAN-ov (ime, ID, omrežje, IPv6), Loopback/Tunnel naslovi, usmerjevalni protokoli po napravah (OSPF area, ASN), fizične povezave (naprava A, vmesnik A, vmesnik B, naprava B), IP naslovi povezav in javni naslovi po ekipah (»X« = številka delovnega mesta).

Ko jih dobiš, si nariši topologijo z **vmesniki in naslovi** na papir. Večina napak na tekmovanju je napačen vmesnik ali naslov, ne napačen ukaz.`,
pasti:['»Prvi prosti naslov« omrežja 198.51.100.0/29 je .1, zadnji uporaben .6 (.7 je broadcast).','»X« v naslovih zamenjaj s številko svojega delovnega mesta – povsod.','Preveri z [[show cdp neighbors]], ali je kabel res na vmesniku iz tabele, preden ga konfiguriraš.']}],
kviz:[
["ASW-03 in DSW-02 odpovesta hkrati. Ali ASW-01 še doseže DSW-01?", ["Da, prek ASW-02", "Ne, ASW-01 je vezan na ASW-03", "Da, a samo za VLAN-e instance 1", "Ne, ker STP povezavo ASW-01–ASW-02 drži blokirano"], 0, "ASW-01 ima povezavi na ASW-02 in ASW-03, ASW-02 pa uplink na DSW-01. STP blokirano povezavo odpre, ko pade pot čez ASW-03."],
["Koliko /30 omrežij rabiš za vse fizične L3 povezave (DSW↔RTR-HQ, RTR-HQ↔RTR-ISP, RTR-ISP↔RTR-BR)?", ["6", "7", "8", "10"], 2, "DSW↔RTR-HQ 4 (vsak z vsakim), RTR-HQ↔ISP 2, ISP↔RTR-BR 2 = 8. Tuneli imajo svoja omrežja posebej."],
["PE-02 nima stikala. Kako narediš LAN 10.20.100.0/24, ki je viden v EIGRP?", ["Loopback1 z 10.20.100.1/24 in oglaševanje v EIGRP", "Gi0/0/1 z 10.20.100.1/24 brez kabla in no shutdown", "Statična pot 10.20.100.0/24 v Null0 in redistribute static", "Podvmesnik Gi0/0/1.100 z dot1Q 100"], 0, "Vmesnik brez kabla je down in se ne oglašuje. Null0 bi oglaševal pot, a to ni LAN z naslovom prehoda. Podvmesnik brez stikala je prav tako down."],
["Po planu je VLAN 130 v 10.1.30.0/24 (.1 navidezni, .2 DSW-01, .3 DSW-02). Kaj je pravilno na DSW-02?", ["ip address 10.1.30.3 255.255.255.0 in standby 130 ip 10.1.30.1", "ip address 10.1.30.1 255.255.255.0 in standby 130 ip 10.1.30.3", "ip address 10.1.30.3 255.255.255.0 in standby 130 ip 10.1.30.3", "ip address 10.1.130.3 255.255.255.0 in standby 130 ip 10.1.130.1"], 0, "SVI dobi svoj naslov, HSRP pa navidezni .1, ki si ga stikali delita. Navidezni ne sme biti enak naslovu vmesnika, VLAN 130 pa je v tretjem oktetu 30, ne 130."],
["Kateri je zadnji uporabni naslov v 198.51.100.0/29?", ["198.51.100.5", "198.51.100.6", "198.51.100.7", "198.51.100.8"], 1, "/29 = 8 naslovov (.0–.7): .0 je omrežje, .7 broadcast, uporabni .1–.6. .8 je že naslednje omrežje."]
],
napake:[
['Na DSW-01 ne vidiš soseda RTR-HQ-02 na Gi1/0/2. Kaj je razvidno iz izpisa?',
`DSW-01#show cdp neighbors
Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
RTR-HQ-01        Gig 1/0/1         152             R B S I ISR4321   Gig 0/0/0
RTR-HQ-02        Gig 1/0/3         140             R B S I ISR4321   Gig 0/0/0
ASW-02           Gig 1/0/2         165              S I   WS-C2960X Gig 1/0/1`,
['RTR-HQ-02 je ugasnjen','Kabla za RTR-HQ-02 in ASW-02 sta zamenjana (Gi1/0/2 ↔ Gi1/0/3)','CDP je izklopljen','Napačen IP naslov'],1,'CDP kaže, da je RTR-HQ-02 na Gi1/0/3, ASW-02 pa na Gi1/0/2 – ravno obratno kot v tabeli. Prestavi kabla ali prilagodi konfiguracijo vmesnikov.']],
dril:['lo0','wanip','hqlink']});

/* ======================================================================= */
P({id:'osnove',title:'Osnove naprave in varen dostop',
cilj:'Zahteve 1a–1i naloge 2024: ime, Loopback, samo SSHv2, prijava z uporabnikom, šifrirana gesla, uporabnik z lokalno politiko gesel, časovni pas, časovni žigi, banner in velikost dnevnika.',
hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02','RTR-ISP','RTR-BR-01','RTR-BR-02','ASW-BR-01'],
deli:[
{h:'Kaj zahteva naloga',p:`»Na vseh napravah omogočite zgolj in samo varen oddaljen dostop preko SSHv2. Prijava naj bo mogoča samo z lokalnim uporabnikom na prvih pet navideznih terminalnih povezav. Uporabite domeno …« in »Preprečite prijavo brez vnosa uporabniškega imena in gesla. Vsa gesla naj bodo šifrirana. Vsi lokalni uporabniki naj imajo polne pravice.«

Iz tega sledi: lokalni uporabnik s [[privilege 15]], [[enable secret]], [[service password-encryption]], [[login local]] na konzoli in VTY, [[transport input ssh]] na VTY 0–4 in [[transport input none]] na ostalih linijah.`},
{h:'Ukazi in vrstni red',p:`Vrstni red ni naključen: RSA ključ potrebuje ime naprave in domeno (ključ dobi ime »ime.domena«), uporabnik mora obstajati, preden zahtevaš [[login local]].`,
koda:`hostname DSW-01
no ip domain lookup
enable secret SuperGeslo@2027
no enable password
service password-encryption
username netadmin privilege 15 secret SuperGeslo@2027
ip domain name skills.local
crypto key generate rsa modulus 2048
ip ssh version 2
line console 0
 login local
 logging synchronous
line vty 0 4
 login local
 transport input ssh
line vty 5 15
 transport input none
end
write memory`},
{h:'Čas, dnevnik in banner',p:`»Pravilen časovni pas za Ljubljano s spremembo zimskega in poletnega časa« pomeni dve vrstici: časovni pas CET in pravilo poletnega časa CEST. »Pred zapise log in debug pripis točnega časa na milisekundo z lokalnim časom, časovnim pasom in letom« so ključne besede [[datetime msec localtime show-timezone year]].`,
koda:`clock timezone CET 1
clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00
service timestamps log datetime msec localtime show-timezone year
service timestamps debug datetime msec localtime show-timezone year
logging buffered 200000
banner motd #Samo za pooblascene#`},
{h:'Uporabnik z lokalno politiko gesel',p:`Zahteva »uporabnik urgent s politiko CB-URGENT: najmanj 10 znakov, en poseben, en velik in en mali znak, življenjska doba 6 mesecev« se reši s [[aaa common-criteria policy]]. Politiko nato dodeliš uporabniku; geslo mora politiki ustrezati, sicer ga naprava zavrne. Na nekaterih IOS-ih je za ta ukaz potreben [[aaa new-model]] – takrat dodaj še [[aaa authentication login default local]], sicer se SSH prijava lahko pokvari.`,
koda:`aaa common-criteria policy CB-URGENT
 min-length 10
 special-case 1
 upper-case 1
 lower-case 1
 lifetime month 6
username urgent privilege 15 common-criteria-policy CB-URGENT password Urgent!Skills27`},
{h:'Pasti',pasti:['Ključ RSA ustvari šele po [[hostname]] in [[ip domain name]]. Če ime kasneje spremeniš, ključ ustvari znova.','Na novejših IOS je [[ip domain name]] brez vezaja; [[ip domain-name]] deluje na starejših.','Usmerjevalnik ima lahko VTY samo do 4 ali do 14 – [[line vty 5 15]] preveri z [[line vty ?]].','[[service password-encryption]] šifrira le gesla tipa 7 (šibko). Zato vedno [[secret]], ne [[password]] (razen pri urgent, kjer politika zahteva [[password]]).','Pred [[login local]] na konzoli imej odprto drugo sejo ali vsaj preveri, da uporabnik obstaja.']},
{h:'Preveri',preveri:[['show ip ssh','SSH Enabled - version 2.0'],['show running-config | section line','login local, transport input ssh na vty 0 4'],['show clock detail','Čas s CET/CEST, vir časa'],['show users','Si prijavljen kot netadmin prek vty'],['show aaa common-criteria policy all','Politika CB-URGENT z vsemi pravili']]}],
kviz:[
["Kaj določi ime RSA ključa, ki ga ustvari [[crypto key generate rsa]]?", ["hostname in ip domain name (npr. DSW-01.skills.local)", "Samo hostname", "Ime lokalnega uporabnika", "Serijska številka naprave"], 0, "Zato morata biti ime in domena nastavljena prej – brez domene IOS ključa ne ustvari."],
["Nastaviš [[username admin privilege 15 password Skills1]] in [[service password-encryption]]. Kako je geslo v konfiguraciji?", ["Tip 7 – šibko, reverzibilno šifrirano", "Tip 5 (MD5)", "Tip 9 (scrypt)", "V čistem besedilu"], 0, "service password-encryption šifrira »password« gesla samo s tipom 7, ki se ga da odšifrirati. Za močno zgoščeno geslo uporabi »secret« (tip 9 z algorithm-type scrypt)."],
["Katera kombinacija omogoči SSH prijavo z lokalnim uporabnikom?", ["login local in transport input ssh na line vty", "login in transport input ssh na line vty", "password na line vty in login local na konzoli", "login local in transport input telnet ssh na line console 0"], 0, "login brez local zahteva geslo linije, ne uporabnika. transport input na konzoli ne vpliva na SSH."],
["Katera ključna beseda pri [[service timestamps log datetime]] doda časovni pas?", ["localtime", "msec", "show-timezone", "year"], 2, "localtime pretvori v lokalni čas, msec doda milisekunde, year leto – časovni pas (CET) izpiše samo show-timezone."],
["Politika gesel: min-length 10, upper-case 1, numeric-count 1. Katero geslo bo sprejeto?", ["Skills2027!", "skills2027!x", "SKILLSgeslo!", "Sk2027!"], 0, "skills2027!x nima velike črke, SKILLSgeslo! nima številke, Sk2027! je prekratek (7 znakov)."]
],
napake:[
['SSH na RTR-HQ-01 ne dela. Kaj je narobe?',
`RTR-HQ-01#show ip ssh
SSH Disabled - version 1.99
%Please create RSA keys to enable SSH (and of atleast 768 bits for SSH v2).
RTR-HQ-01#show running-config | include domain
RTR-HQ-01#`,
['Manjka uporabnik','Ni RSA ključa, ker ni nastavljene domene','VTY linije so ugasnjene','Napačno geslo'],1,'SSH je onemogočen, ker ni RSA ključa; [[include domain]] ne vrne ničesar, zato ključa ni bilo mogoče ustvariti. Nastavi [[ip domain name skills.local]], nato [[crypto key generate rsa modulus 2048]].'],
['Prijava prek SSH vrne »% Authentication failed«, čeprav je geslo pravilno. Izpis:',
`ASW-02#show running-config | section line vty
line vty 0 4
 password 7 0822455D0A16
 login
 transport input ssh`,
['Na vty je login (geslo linije) namesto login local','SSH ni verzija 2','Manjka transport input','Napačna domena'],0,'[[login]] preverja geslo linije, ne lokalnega uporabnika. Zamenjaj z [[login local]] – takrat se preveri uporabnik netadmin.']],
dril:['ime','user','vty','con','cas','motd','urgent','urgentuser']});

/* ======================================================================= */
P({id:'vlan',title:'VLAN-i, trunki in VTP verzija 3',
cilj:'Zahteve 2c–2e: VTPv3 z enim primarnim strežnikom, VLAN-i iz tabele, na povezavah samo nujno potrebni VLAN-i.',
hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02'],
deli:[
{h:'Kaj je VTP verzija 3',p:`VTP razširja seznam VLAN-ov s strežnika na ostala stikala v isti **VTP domeni**. Verzija 3 ima pomembno varnostno izboljšavo: spreminjati sme samo **primarni strežnik** (primary server). Navaden strežnik (server) in odjemalec (client) spremembe samo sprejemata. Tako stikalo z višjo revizijo, ki ga nekdo priklopi, ne more več izbrisati VLAN-ov v vsem omrežju.

VTPv3 zna razširjati tudi **MST nastavitve** (ime regije, revizijo, instance) – to je ločena »funkcija« z ločenim primary: [[vtp mode server mst]] in [[vtp primary mst]].

Naloga 2024: »Verzija 3, domena cbank, geslo cbank@123. SW-CORE-CB-01 naj ima vlogo primarnega strežnika za razširjanje VLAN-ov in MST nastavitev, ostala stikala naj imajo vlogo klienta za MST in VLAN.« V topologiji 2027 je to DSW-01.`},
{h:'Ukazi',p:`Na **vseh** stikalih CL: domena, verzija, geslo. Domena mora biti nastavljena pred verzijo 3. Nato način. Ukaz [[vtp primary]] je v **privilegiranem** načinu (ne v config) in zahteva potrditev z »y«.`,
koda:`! DSW-01 (primary)
vtp domain skills
vtp version 3
vtp password skills@123
vtp mode server
vtp mode server mst
spanning-tree mode mst
end
vtp primary vlan
vtp primary mst
configure terminal
vlan 110
 name Uporabniki
vlan 120
 name Gosti
vlan 130
 name MGMT
vlan 140
 name Alarm
vlan 999
 name NATIVE
! ostala stikala CL
vtp domain skills
vtp version 3
vtp password skills@123
vtp mode client
vtp mode client mst
spanning-tree mode mst`},
{h:'Trunki in »samo nujno potrebni VLAN-i«',p:`Zahteva »Na vseh fizičnih in/ali logičnih povezavah dovolite zgolj in samo nujno potrebne VLAN-e« pomeni [[switchport trunk allowed vlan]] na **vsakem** trunku in na Port-channelu. Native VLAN premakni na neuporabljen VLAN (999), da promet brez oznake ne pristane v uporabniškem VLAN-u, DTP pa izklopi z [[switchport nonegotiate]].

Na starejših L3 stikalih (npr. 3560, Packet Tracer) moraš pred [[switchport mode trunk]] nastaviti [[switchport trunk encapsulation dot1q]]; na 2960 in 3650 ukaza ni.`,
koda:`interface GigabitEthernet1/0/1
 description DSW-01
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 110,120,130,140
 switchport nonegotiate
interface GigabitEthernet1/0/10
 switchport mode access
 switchport access vlan 110`},
{h:'Pasti',pasti:['[[switchport trunk allowed vlan 999]] brez »add« **prepiše** seznam – trunk takoj izgubi vse ostale VLAN-e. Dodajaš z [[switchport trunk allowed vlan add 999]].','VLAN ustvarjen na stikalu, ki ni primary, se ne razširi (ali ga ukaz zavrne).','Native VLAN mora biti enak na obeh straneh trunka, sicer CDP javi »native VLAN mismatch«.','Če VLAN 999 ni dovoljen na trunku, ga ni treba – native promet gre brez oznake. A VLAN 999 mora obstajati.','Geslo VTP in domena morata biti povsod enaka (velike/male črke štejejo).']},
{h:'Preveri',preveri:[['show vtp status','VTP Version 3, Domain skills, Operating Mode, Primary ID (MAC primary strežnika), Configuration Revision enaka povsod'],['show vtp password','Geslo VTP'],['show vlan brief','VLAN-i 110–140 in 999, uporabniška vrata v pravih VLAN-ih'],['show interfaces trunk','Mode on, Native vlan 999, Vlans allowed 110,120,130,140']]}],
kviz:[
["Kje vtipkaš [[vtp primary vlan]]?", ["V globalnem config načinu", "V privilegiranem načinu (#)", "Pod vlan database", "Na vmesniku proti odjemalcem"], 1, "vtp primary je exec ukaz (kot reload) – v config načinu ga IOS ne pozna. Zato ga pogosto iščeš na napačnem mestu."],
["Kaj naredi [[switchport trunk allowed vlan 999]] na trunku, ki je imel 110,120,130,140?", ["Doda VLAN 999 k obstoječim", "Zamenja seznam – ostane samo VLAN 999", "Javi napako, ker VLAN 999 še ne obstaja", "Velja samo, če je 999 tudi native VLAN"], 1, "Brez »add« ukaz seznam zamenja. Za dodajanje uporabi switchport trunk allowed vlan add 999."],
["Native VLAN je 999 samo na eni strani trunka. Kaj opaziš?", ["CDP javi native VLAN mismatch, netagiran promet pristane v različnih VLAN-ih", "Trunk se ne vzpostavi", "VTP preneha deliti VLAN-e", "Nič – native VLAN je lokalna nastavitev"], 0, "Trunk ostane gor, a netagirani okvirji se na drugi strani znajdejo v drugem VLAN-u. CDP to javlja v dnevniku."],
["ASW-01 je VTPv3 client, a VLAN-a 130 ni v [[show vlan brief]]. Kaj preveriš najprej?", ["Ali sta domena in geslo VTP enaka in je povezava proti DSW trunk", "Ali je na ASW-01 vklopljen ip routing", "Ali je ASW-01 root za instanco 2", "Ali je VLAN 130 v allowed seznamu na access vratih"], 0, "VTP oglasi gredo samo po trunkih in jih sprejme samo stikalo z isto domeno (in geslom). Access vrata nimajo allowed seznama."],
["Zakaj na ASW-01 nastaviš [[vtp mode client mst]]?", ["Da prek VTP dobi MST regijo z DSW-01", "Da postane rezervni root", "Da prejema VLAN-e, MST pa ostane lokalen", "Ker brez tega STP na ASW-01 ne teče"], 0, "VTPv3 deli ločeni bazi: vlan in mst. Brez »mst« bi MST regijo moral vnesti ročno na vsakem stikalu."]
],
napake:[
['ASW-02 ne dobi VLAN-ov z DSW-01. Izpis na ASW-02:',
`ASW-02#show vtp status
VTP Version capable             : 1 to 3
VTP version running             : 3
VTP Domain Name                 : Skills
VTP Pruning Mode                : Disabled
Device ID                       : 70d3.79be.6c00
Feature VLAN:
--------------
VTP Operating Mode                : Client
Number of existing VLANs          : 5`,
['ASW-02 je client','Domena je »Skills« namesto »skills« (velike črke štejejo)','Verzija 3 ne podpira odjemalcev','Manjka vtp primary na ASW-02'],1,'Ime domene je občutljivo na velike in male črke. »Skills« ≠ »skills«, zato stikalo ne sprejme oglasov. Popravi z [[vtp domain skills]].'],
['Uporabniki v VLAN 110 na ASW-03 nimajo povezave. Trunk na ASW-03:',
`ASW-03#show interfaces trunk
Port        Mode         Encapsulation  Status        Native vlan
Gi1/0/1     on           802.1q         trunking      999
Port        Vlans allowed on trunk
Gi1/0/1     999`,
['Native VLAN je napačen','Na trunku je dovoljen samo VLAN 999 (seznam je bil prepisan brez »add«)','Trunk ni vzpostavljen','Napačna enkapsulacija'],1,'Vlans allowed: 999 – nekdo je vpisal [[switchport trunk allowed vlan 999]] brez »add«. Popravi z [[switchport trunk allowed vlan 110,120,130,140]].']],
dril:['vtp','vtpprim','vtpcli','vlan','access','trunk']});

/* ======================================================================= */
P({id:'stp',title:'STP in MST',
cilj:'Zahteva 2f: MST z regijo, dvema instancama in deterministično izbranim vrhom drevesa (bridge priority) – ter zaščita drevesa (6b, 6c).',
hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02'],
deli:[
{h:'Zakaj MST',p:`STP prepreči L2 zanke tako, da izbere **vrh drevesa (root bridge)** in blokira odvečne poti. Rapid PVST+ teče eno drevo na VLAN; MST (802.1s) združi VLAN-e v **instance** – manj procesov, a ista prednost: različne instance imajo lahko različen vrh in tako uporabijo različne poti (delitev bremena).

Naloga 2024: »Ime domene cbank, instanca 1 naj vsebuje VLAN-e 1, 110, 120, instanca 2 VLAN-a 130 in 140. SW-CORE-CB-01 naj bo vedno vrh za instanco 1, SW-CORE-CB-02 za instanco 2. Vrh naj bo izvoljen na podlagi bridge priority.«

V 2027: DSW-01 vrh instance 1, DSW-02 vrh instance 2. Instanca 1 (110, 120) je ista skupina, kjer je DSW-01 aktiven HSRP prehod – promet gre po najkrajši poti do aktivnega prehoda.`},
{h:'Regija mora biti enaka povsod',p:`Stikala so v isti MST regiji samo, če imajo **enako ime, revizijo in preslikavo VLAN-ov v instance**. Če se karkoli razlikuje, je stikalo svoja regija in MST deluje le kot en sam CST med regijami – delitev bremena izgine. Z VTPv3 (mst) nastaviš regijo samo na DSW-01, ostala stikala jo dobijo.

Spremembe v [[spanning-tree mst configuration]] se uveljavijo šele ob **izhodu** iz načina.`,
koda:`! DSW-01 (VTP primary za MST)
spanning-tree mode mst
spanning-tree mst configuration
 name skills
 revision 1
 instance 1 vlan 1,110,120
 instance 2 vlan 130,140
exit
spanning-tree mst 1 priority 4096
spanning-tree mst 2 priority 8192
! DSW-02
spanning-tree mst 1 priority 8192
spanning-tree mst 2 priority 4096`},
{h:'Prioriteta: deterministično',p:`»Vrh naj bo izvoljen na podlagi bridge priority« pomeni ročno nastavljeno prioriteto (večkratnik 4096), ne [[root primary]] (ta izračuna prioriteto glede na trenutni vrh, kar ni deterministično, če se kasneje pojavi stikalo z nižjo). Nižja prioriteta zmaga; pri enaki odloča nižji MAC.

Rezervni vrh (8192) zagotovi, da ob izpadu vrh prevzame drugo distribucijsko stikalo, ne naključno dostopno.`},
{h:'Zaščita drevesa',p:`**PortFast** na vratih proti računalnikom: vrata gredo takoj v forwarding in ne sodelujejo v procesu Proposal/Agreement (zahteva 6c.i).

**BPDU Guard**: če na uporabniška vrata pride BPDU (nekdo priklopi stikalo), gredo vrata v err-disabled (6c.ii).

**Root Guard** na distribuciji, na vratih proti dostopnim stikalom: »ostala stikala ne morejo postati vrh drevesa« (6b). Če prek teh vrat pride boljši BPDU, se vrata blokirajo (root-inconsistent), dokler boljši BPDU-ji ne prenehajo.`,
koda:`! DSW-01, vrata proti ASW-02
interface GigabitEthernet1/0/3
 spanning-tree guard root
! ASW, uporabniška vrata
interface range GigabitEthernet1/0/10-13
 spanning-tree portfast
 spanning-tree bpduguard enable
errdisable recovery cause bpduguard
errdisable recovery interval 30`},
{h:'Pasti',pasti:['Root guard ne gre na povezavo med DSW-01 in DSW-02 (Po10) – tam je prav, da pride BPDU drugega vrha (za drugo instanco).','Prioriteta mora biti večkratnik 4096 (0, 4096, 8192 …), sicer IOS javi napako.','Če ime regije na enem stikalu ni enako (npr. »Skills«), [[show spanning-tree mst configuration]] pokaže drugačen digest – stikalo je v svoji regiji.','PortFast na trunku med stikali povzroči začasne zanke – samo na dostopnih vratih.']},
{h:'Preveri',preveri:[['show spanning-tree mst configuration','Name skills, Revision 1, instance 1 → 1,110,120; instance 2 → 130,140'],['show spanning-tree mst 1','Na DSW-01: »This bridge is the root«'],['show spanning-tree root','Root za vsako instanco in pot do njega'],['show spanning-tree inconsistentports','Vrata, ki jih je blokiral root guard'],['show spanning-tree interface g1/0/10 detail','»The port is in the portfast mode«, »Bpdu guard is enabled«']]}],
kviz:[
["Kaj mora biti enako, da sta stikali v isti MST regiji?", ["Samo ime regije", "Ime in revizija", "Ime, revizija in preslikava VLAN-ov v instance", "Ime, revizija, preslikava in prioriteta"], 2, "Prioriteta določa le vrh. Že ena drugače preslikana VLAN pomeni drugo regijo."],
["Kaj naredi [[spanning-tree mst 1 priority 5000]]?", ["IOS zavrne – prioriteta mora biti večkratnik 4096", "Nastavi prioriteto 5000", "Zaokroži na 4096", "Nastavi 5001 (doda sys-id)"], 0, "Dovoljene so samo 0, 4096, 8192 … 61440. Spodnjih 12 bitov je sistemski ID (VLAN/instanca)."],
["Kam postaviš root guard?", ["Na uporabniška vrata", "Na DSW, na vrata proti dostopnim stikalom", "Na Po10 med DSW-jema", "Na dostopnih stikalih, na uplink proti DSW"], 1, "Root guard prepreči, da bi stikalo za temi vrati postalo vrh. Na uplinku ASW proti DSW bi blokiral prav prave root BPDU-je."],
["Na vratih s portfast in BPDU Guard nekdo priklopi stikalo. Kaj se zgodi?", ["Vrata gredo v err-disabled; vrne jih shutdown/no shutdown ali errdisable recovery", "Vrata so blocking, ko BPDU-ji prenehajo, se sama odprejo", "Portfast se izklopi, vrata delujejo normalno", "Vrata preidejo v root-inconsistent"], 0, "Drugi odgovor opisuje loop/root guard, tretji portfast brez BPDU Guard, četrti root guard."],
["Kateri ukaz pokaže vlogo in stanje vrat (root, designated, alternate) za instanco 1?", ["show spanning-tree mst 1", "show spanning-tree mst configuration", "show spanning-tree summary", "show vtp status"], 0, "mst configuration pokaže ime, revizijo in preslikavo, summary samo števce stanj."]
],
napake:[
['Vrata Gi1/0/12 na ASW-02 so ugasnjena. Izpis:',
`ASW-02#show interfaces status err-disabled
Port      Name          Status       Reason               Err-disabled Vlans
Gi1/0/12  UPORABNIK PC  err-disabled bpduguard`,
['Port security kršitev','Na uporabniška vrata je bilo priklopljeno stikalo (BPDU Guard)','Storm control','Kabel je pokvarjen'],1,'Reason: bpduguard – na vrata je prišel BPDU. Odstrani stikalo; vrata vklopi s shutdown/no shutdown ali počakaj na errdisable recovery.'],
['DSW-02 je vrh za obe instanci, čeprav ima DSW-01 za instanco 1 prioriteto 4096. Izpis na DSW-01:',
`DSW-01#show spanning-tree mst configuration
Name      [Skills]
Revision  1     Instances configured 3
Instance  Vlans mapped
--------  ---------------------
0         2-109,111-119,121-4094
1         1,110,120
2         130,140`,
['Prioriteta je napačna','Ime regije »Skills« se razlikuje od »skills« na ostalih – DSW-01 je v svoji regiji','Instanca 2 manjka','Revizija mora biti 0'],1,'DSW-01 je v drugi regiji, zato je med regijama samo CST in njegove prioritete za instance ne veljajo zunaj regije. Popravi ime v [[name skills]] (na VTP primary).']],
dril:['mst','root','edge','rootguard']});

/* ======================================================================= */
P({id:'etherchannel',title:'EtherChannel (LACP)',
cilj:'Zahteva 2b: združevanje povezav z nelastniškim protokolom z zaščito pred napačno povezanimi kabli, kontrolni paketi vsako sekundo, oznaka 10.',
hi:['ASW-02','ASW-03','DSW-01','DSW-02'],
deli:[
{h:'Protokoli in načini',p:`EtherChannel združi več fizičnih povezav v eno logično (Port-channel). STP vidi eno povezavo – nič blokiranja – promet se porazdeli.

- **LACP** (802.3ad, odprt standard): načina [[active]] (začne pogajanje) in [[passive]] (samo odgovarja). Active–active ali active–passive deluje, passive–passive ne.
- **PAgP** (Cisco): [[desirable]] in [[auto]].
- **on**: brez protokola – ni zaščite pred napačno povezanim kablom.

»Nelastniški z zaščito pred napačno povezanimi kabli« = **LACP**. »Kontrolni paketi vsako sekundo« = [[lacp rate fast]] (privzeto vsakih 30 s). »Oznaka 10« = [[channel-group 10]] in Port-channel10.`},
{h:'Ukazi in vrstni red',p:`Vsa vrata v skupini morajo imeti enake nastavitve (hitrost, dupleks, način, VLAN-i). Preverjen postopek iz zapiskov 2024: vrata najprej ugasni, jih dodaj v skupino, nastavi hitrost LACP in jih prižgi. Nastavitve trunka nato daš na **Port-channel** – prenesejo se na člane.`,
koda:`interface range GigabitEthernet1/0/21-24
 shutdown
 channel-group 10 mode active
 lacp rate fast
 no shutdown
interface Port-channel10
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 110,120,130,140`},
{h:'Pasti',pasti:['[[lacp rate fast]] na 2960 ne obstaja (na 3650 da) – če ga naprava ne pozna, ga izpusti.','Če nastaviš trunk samo na enem članu, ne na Port-channelu, se vrata suspendirajo (»s« v izpisu) zaradi neskladja.','Na obeh straneh mora biti ista številka skupine? Ne – številka je lokalna. A zaradi preglednosti in zahteve »oznaka 10« uporabi 10 povsod.','passive na obeh straneh = ni EtherChannela.']},
{h:'Preveri',preveri:[['show etherchannel summary','Po10(SU) – S = L2, U = v uporabi; člani z (P) = bundled'],['show lacp neighbor','LACP sosed na vsakem članu, zastavice F = fast'],['show interfaces port-channel 10','up/up, pasovna širina = vsota članov'],['show interfaces trunk','Po10 kot trunk']]}],
kviz:[
["Katera kombinacija NE vzpostavi EtherChannela?", ["active – passive", "active – active", "desirable – auto", "passive – passive"], 3, "Passive samo odgovarja – če obe strani čakata, LACP-ja nihče ne začne. Enako velja za auto – auto pri PAgP."],
["Na enem članu si ročno nastavil switchport mode access, ostali so trunk. Kakšno zastavico ima v [[show etherchannel summary]]?", ["(s) – suspendiran zaradi neskladne nastavitve", "(P) – v uporabi", "(I) – samostojen, sosed ne govori LACP", "(H) – rezerva"], 0, "Člani morajo imeti enake L2 nastavitve. (I) je, ko sosed ne pošilja LACP, (H) pri več kot 8 aktivnih članih."],
["Kje nastaviš trunk in allowed VLAN-e za EtherChannel?", ["Na interface Port-channel10 – prenese se na člane", "Samo na vsakem članu posebej", "V VTP", "Na Port-channel in posebej na vsakem članu, sicer ne deluje"], 0, "Nastavitev na Port-channelu IOS prenese na člane. Ročno spreminjanje članov lahko povzroči suspend."],
["Zakaj vmesnike pred [[channel-group]] ugasneš?", ["Da med nastavljanjem ne nastane zanka ali err-disable zaradi neskladij", "Ker channel-group na prižganih vratih ne deluje", "Ker LACP zahteva ponoven zagon", "Ker sicer VTP izbriše VLAN-e"], 0, "Dokler ena stran še ni v skupini, bi bile povezave posamezna vrata – STP ali EtherChannel guard jih lahko ugasne v err-disabled."],
["Kaj pomeni zahteva »zaščita pred napačno povezanimi kabli«?", ["LACP/PAgP preveri, da so vsi člani povezani na isto stikalo", "Mode on preveri hitrost in dupleks", "BPDU Guard na Port-channelu", "UDLD na vsakem članu"], 0, "Protokol pogajanja zazna člana, ki gre na drugo stikalo, in ga ne doda. Mode on tega ne zna, UDLD pa zaznava enosmerne povezave."]
],
napake:[
['EtherChannel med DSW-01 in DSW-02 ni vzpostavljen. Izpis na DSW-01:',
`DSW-01#show etherchannel summary
Group  Port-channel  Protocol    Ports
------+-------------+-----------+--------------------------------
10     Po10(SD)        LACP      Gi1/0/21(I) Gi1/0/22(I) Gi1/0/23(I) Gi1/0/24(I)`,
['Vrata so ugasnjena','Vrata so samostojna (I) – druga stran ne govori LACP (verjetno passive–passive ali PAgP)','Napačna številka skupine','Trunk ni nastavljen'],1,'(I) = stand-alone: vrata ne prejemajo LACP paketov soseda. Preveri, da je vsaj ena stran active in da obe uporabljata LACP.']],
dril:['po10','po1','potrunk']});

/* ======================================================================= */
P({id:'l3',title:'L3 stikalo, SVI, HSRP in IPv6',
cilj:'Zahteve 3a–3e: upravljavski naslovi, routed povezave, privzeti prehodi z vedno aktivnim prehodom (FHRP) z MD5, IPv6 in RA samo z enega stikala.',
hi:['DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
deli:[
{h:'SVI in routed vrata',p:`L3 stikalo usmerja šele po [[ip routing]]. **SVI** ([[interface Vlan110]]) je prehod za VLAN – vmesnik je up, ko VLAN obstaja in je v njem vsaj en aktiven port (ali trunk, ki ga prenaša). **Routed vrata** ([[no switchport]]) so fizična vrata z IP naslovom, kot na usmerjevalniku – za povezave DSW–RTR-HQ.

Naloga 2024 je za povezave do usmerjevalnikov podala povezovalne VLAN-e (101, 102, 201, 202) – v zapiskih ste jih rešili z access vrati in SVI. Oboje deluje; uporabi, kar zahteva tabela.`,
koda:`ip routing
ipv6 unicast-routing
interface GigabitEthernet1/0/1
 description RTR-HQ-01
 no switchport
 ip address 10.0.1.2 255.255.255.252
 no shutdown
interface Vlan110
 ip address 10.1.10.2 255.255.255.0
 no shutdown`},
{h:'HSRP: kako prevedeš zahtevo',p:`Zahteva 3c iz 2024, točka za točko:

- »prvi prosti naslov za prehod, naslednja dva za vmesnika, nižji na stikalu z nižjo števko« → navidezni .1, DSW-01 .2, DSW-02 .3;
- »FHRP s šifrirano komunikacijo MD5« → [[standby 110 authentication md5 key-string …]];
- »številka skupine = VLAN ID« → [[standby 110 …]] na Vlan110;
- »MAC naslovi med 0000.0c9f.f000 in 0000.0c9f.ffff« → **HSRP verzija 2** ([[standby version 2]]);
- »vloga aktivnega deterministično« → prioriteta (110 na aktivnem, 100 na rezervi);
- »povrnitev prvotnega stanja« → [[standby 110 preempt]].`,
koda:`interface Vlan110
 ip address 10.1.10.2 255.255.255.0
 standby version 2
 standby 110 ip 10.1.10.1
 standby 110 priority 110
 standby 110 preempt
 standby 110 authentication md5 key-string Skills@2027
 ip helper-address 10.1.250.10
 no shutdown`},
{h:'VRRP – nelastniški FHRP',p:`Če naloga zahteva »nelastniški protokol« (2024 za DC usmerjevalnika), je to **VRRP**. Prioriteta in naslov podobno kot HSRP, preempt je privzeto vklopljen. Na IOS-XE z [[fhrp version vrrp v3]] je sintaksa drugačna ([[vrrp 110 address-family ipv4]], nato [[address 10.1.10.1 primary]]) – preveri z [[?]].`},
{h:'IPv6 in RA',p:`»Prvi prosti IPv6 naslov za DSW-01, drugi za DSW-02« → ::1 in ::2 v vsakem /64. »DSW-01 naj bo privzeti prehod za pošiljanje RA« → DSW-02 ne sme oglaševati RA: [[ipv6 nd ra suppress all]] na njegovih SVI. Brez [[ipv6 unicast-routing]] stikalo RA sploh ne pošilja.`,
koda:`! DSW-02
interface Vlan110
 ipv6 address 2001:db8:1:110::2/64
 ipv6 nd ra suppress all`},
{h:'Pasti',pasti:['HSRP verzija mora biti enaka na obeh stikalih, sicer se ne vidita (oba aktivna).','MD5 ključ in številka skupine morata biti enaka – sicer je stanje »Standby router is unknown«.','Brez preempt se po izpadu in vrnitvi DSW-01 vloga ne vrne.','SVI ostane down, če VLAN ne obstaja ali v njem ni aktivnega porta.','[[ip helper-address]] je na SVI (prehodu), ne na dostopnem stikalu.']},
{h:'Preveri',preveri:[['show standby brief','Vl110 Grp 110 Pri 110 P Active, Standby 10.1.10.3, Virtual IP 10.1.10.1'],['show standby vlan 110','Virtual MAC 0000.0c9f.f06e (v2), Authentication MD5'],['show ip interface brief | include Vlan','SVI-ji up/up'],['show ipv6 interface brief','IPv6 naslovi ::1/::2']]}],
kviz:[
["Katera zahteva določa HSRP verzijo 2?", ["»Številka skupine naj bo enaka VLAN ID«", "»MAC naslovi med 0000.0c9f.f000 in 0000.0c9f.ffff«", "»Prioriteta aktivnega naj bo 150«", "»Avtentikacija z MD5«"], 1, "Ta obseg MAC je samo v v2. Skupine 110–140 so manjše od 256 in delujejo tudi v v1, MD5 in prioriteta pa obstajata v obeh."],
["Kaj naredi [[standby 110 track 1 decrement 60]] (track 1 = uplink proti RTR-HQ)?", ["Ko uplink pade, se prioriteta zmanjša za 60 – z preempt DSW-02 prevzame", "Ko uplink pade, se SVI ugasne", "Za 60 sekund ustavi HSRP", "Nastavi hello na 60 ms"], 0, "Track spremlja objekt in zniža prioriteto. Drugi DSW prevzame samo, če ima preempt in je zdaj višji."],
["Kaj naredi [[ipv6 nd ra suppress all]] na DSW-02?", ["DSW-02 ne pošilja RA, zato ga odjemalci ne izberejo za privzeti prehod", "Izklopi SLAAC, RA pa še pošilja", "Odjemalcem prepove IPv6", "Izklopi HSRP za IPv6"], 0, "Odjemalci izberejo prehod iz RA. Brez RA ostane samo DSW-01 – tako je zahtevala naloga 2024."],
["Zakaj je SVI Vlan140 down/down?", ["Ker manjka ip routing", "Ker VLAN 140 ne obstaja ali v njem ni nobenih aktivnih vrat (tudi trunk)", "Ker manjka standby 140", "Ker na SVI ni no shutdown"], 1, "Brez no shutdown bi bil »administratively down«. ip routing in HSRP ne vplivata na stanje SVI."],
["Na DSW (C3650) pozabiš [[ip routing]]. Kaj opaziš?", ["SVI imajo naslove in se odzivajo na ping, a stikalo ne usmerja med VLAN-i", "SVI ne sprejmejo ip address", "HSRP ne deluje", "VLAN-i izginejo"], 0, "Brez ip routing je stikalo kot gostitelj: SVI so samo upravljavski naslovi. OSPF tudi ne bo delal."]
],
napake:[
['Oba DSW-ja sta za VLAN 110 aktivna. Izpis na DSW-02:',
`DSW-02#show standby brief
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl110       110  100 P Active  local           unknown         10.1.10.1`,
['Prioriteta 100 je prenizka','DSW-02 ne prejema HSRP sporočil DSW-01 – različna verzija ali MD5 ključ (Standby unknown)','preempt je vklopljen','Virtual IP je napačen'],1,'»Standby unknown« pomeni, da stikali ne slišita druga druge. Najpogosteje: na enem standby version 2, na drugem ne, ali različen MD5 ključ.']],
dril:['iprouting','svi','svi6','ra','hsrp','hsrpmd5','vrrp','routed','relay']});

/* ======================================================================= */
P({id:'ospf',title:'OSPF',
cilj:'Zahteve 4a–4b in 6f: OSPF nastavljen na vmesnikih, samo na L3 povezavah, točka-točka, Loopback in SVI oglaševani, sosedstvo šifrirano s key chain (hmac-sha-512), BFD.',
hi:['DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
deli:[
{h:'Kaj zahteva naloga',p:`2024, točka za točko:

- »proces 1, area 0« → [[router ospf 1]], [[ip ospf 1 area 0]];
- »sosedstvo samo na fizičnih L3 povezavah, konfiguracija na vmesnikih« → [[ip ospf 1 area 0]] na vmesniku (ne [[network]]);
- »vsi povezovalni segmenti so točka-točka« → [[ip ospf network point-to-point]];
- »oglaševanje Loopback« → [[ip ospf 1 area 0]] na Loopback0;
- »preprečite samodejno sosedstvo na novih vmesnikih« → [[passive-interface default]] in [[no passive-interface]] samo na povezavah;
- »omrežja SVI vidna v tabelah robnih usmerjevalnikov« → [[ip ospf 1 area 0]] na SVI (pasivni zaradi default).`},
{h:'Ukazi',koda:`key chain OSPF
 key 1
  key-string Skills@2027
  cryptographic-algorithm hmac-sha-512
interface GigabitEthernet1/0/1
 ip ospf 1 area 0
 ip ospf network point-to-point
 ip ospf authentication key-chain OSPF
 bfd interval 300 min_rx 300 multiplier 3
 ip ospf bfd
interface Loopback0
 ip ospf 1 area 0
interface Vlan110
 ip ospf 1 area 0
router ospf 1
 router-id 10.255.0.1
 passive-interface default
 no passive-interface GigabitEthernet1/0/1
 no passive-interface GigabitEthernet1/0/2`},
{h:'Avtentikacija s key chain',p:`»Šifrirana vzpostavitev sosedstva: ime DC, ključ 1, vrednost cbank@2024, algoritem hmac-sha-512« je OSPFv2 kriptografska avtentikacija (RFC 5709) s **key chain**. Key chain je skupen objekt; na vmesniku ga vklopiš z [[ip ospf authentication key-chain IME]]. Obe strani morata imeti enak ključ, ID ključa in algoritem.

Starejši način ([[ip ospf message-digest-key 1 md5 …]]) zna samo MD5 – ne ustreza zahtevi hmac-sha-512.`},
{h:'Privzeta pot in povzemanje',p:`Robna usmerjevalnika imata statično privzeto pot proti ponudniku in jo razširita v OSPF z [[default-information originate]] – distribucija jo dobi kot O*E2.

Povzemanje v OSPF je možno samo na mejnem usmerjevalniku območij (ABR, [[area 1 range …]]) ali ASBR ([[summary-address]] za zunanje poti). V 2024 (4e) sta CORE stikali kot ABR med area 0 in area 1 povzeli 10.1.10–40.0/24 v **10.1.0.0/18** (najmanjši blok, ki pokrije 10, 20, 30, 40).`},
{h:'Pasti',pasti:['Brez [[no passive-interface]] na povezavi ni sosedstva – passive-interface default velja za vse, tudi za routed povezave.','Točka-točka mora biti na obeh straneh; drugače se sosedstvo vzpostavi, a se omrežje oglašuje narobe (ali čaka na DR).','Router-id se izbere ob zagonu procesa; ko ga spremeniš, ukaz [[clear ip ospf process]].','Neujemanje: area, časovniki hello/dead, avtentikacija, MTU, maska – vse prepreči ali zatakne sosedstvo (EXSTART/EXCHANGE pri MTU).']},
{h:'Preveri',preveri:[['show ip ospf neighbor','Stanje FULL/  - (točka-točka nima DR)'],['show ip ospf interface brief','Vmesniki v area 0, Nbrs F/C, P2P'],['show ip ospf interface g1/0/1','Cryptographic authentication enabled, key chain OSPF'],['show ip route ospf','O 10.1.x.0/24, O*E2 0.0.0.0/0'],['show bfd neighbors','BFD seja Up do soseda']]}],
kviz:[
["Zakaj [[ip ospf 1 area 0]] na vmesniku namesto [[network … area 0]]?", ["Ker naloga zahteva »konfiguracija naj bo izvedena na vmesnikih«", "Ker network ne deluje na SVI", "Ker ip ospf samodejno nastavi point-to-point", "Ker network zahteva wildcard 0.0.0.0"], 0, "Rezultat je enak, ocenjuje pa se po zahtevi. network deluje tudi na SVI in z vsako wildcard masko, tip omrežja pa se ne spremeni."],
["Sosedstvo obstane v stanju EXSTART. Najverjetnejši vzrok?", ["Različna area", "Različen MTU", "Različna avtentikacija", "Pasiven vmesnik"], 1, "Pri različni area, avtentikaciji ali pasivnem vmesniku sosed sploh ne nastane (hello se ne ujema). Do EXSTART pridejo, nato DBD z različnim MTU zavržejo."],
["Katero najmanjše omrežje povzame 10.1.10.0/24, 10.1.20.0/24, 10.1.30.0/24 in 10.1.40.0/24?", ["10.1.0.0/16", "10.1.0.0/18", "10.1.0.0/20", "10.1.8.0/21"], 1, "40 = 00101000, 10 = 00001010 – skupni so prvi 2 biti tretjega okteta: /16+2 = /18 (10.1.0.0–10.1.63.255)."],
["Na RTR-HQ-01 je [[default-information originate]], DSW-ja pa nimata O*E2. Zakaj?", ["RTR-HQ-01 sam nima privzete poti v tabeli", "Manjka redistribute static subnets", "DSW sta v stub območju", "default-information deluje samo izven area 0"], 0, "Brez »always« se privzeta pot oglašuje samo, če je v tabeli. Area 0 ne more biti stub, redistribute static pa ni potreben."],
["Po [[passive-interface default]] sosedstvo z RTR-HQ pade. Kaj dodaš?", ["no passive-interface za vmesnika proti RTR-HQ", "ip ospf network point-to-point", "neighbor z naslovom RTR-HQ", "network za povezavi proti RTR-HQ"], 0, "Pasiven vmesnik ne pošilja hello. Omrežje se še oglašuje, sosed pa ne nastane, dokler ga ne izvzameš."]
],
napake:[
['DSW-01 nima soseda RTR-HQ-01. Izpis na DSW-01:',
`DSW-01#show ip ospf interface brief
Interface    PID   Area     IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0        10.255.0.1/32      1     LOOP  0/0
Vl110        1     0        10.1.10.2/24       1     DR    0/0
Gi1/0/1      1     0        10.0.1.2/30        1     DR    0/0
DSW-01#show running-config | section router ospf
router ospf 1
 router-id 10.255.0.1
 passive-interface default`,
['Napačna area','Gi1/0/1 je pasiven (manjka no passive-interface) in ni točka-točka (stanje DR)','Napačen router-id','Loopback ni oglaševan'],1,'passive-interface default brez izjeme → Gi1/0/1 ne pošilja hello paketov. Stanje DR pove še, da manjka ip ospf network point-to-point.'],
['Sosedstvo DSW-02 – RTR-HQ-02 ne nastane, v dnevniku:',
`%OSPF-4-INVALID_AUTH: Mismatched authentication type or key from 10.0.1.13, interface Gi1/0/2`,
['Različen MTU','Različen ključ ali algoritem v key chain (ali avtentikacija vklopljena le na eni strani)','Pasivni vmesnik','Napačna area'],1,'OSPF paketi prihajajo, a jih avtentikacija zavrne. Preveri key-string, ID ključa in cryptographic-algorithm na obeh straneh.']],
dril:['ospfif','ospfproc','ospflo','ospfkey','ospfauth','bfd','default']});

/* ======================================================================= */
P({id:'rob',title:'Rob omrežja: privzeta pot, NAT/PAT in BGP',
cilj:'Robna usmerjevalnika RTR-HQ-01/02: povezava do ponudnika, PAT za notranja omrežja in eBGP seja (zahteve 3f in 4c).',
hi:['RTR-HQ-01','RTR-HQ-02','RTR-ISP'],
deli:[
{h:'Povezava do ponudnika',p:`»Na napravah uporabite prvi prosti naslov IP iz vašega omrežja« – v /29 je prvi prosti .1; v planu vaje ima ponudnik nižji naslov /30, robni usmerjevalnik višjega. Statična privzeta pot kaže na naslov ponudnika.`,
koda:`interface GigabitEthernet0/1/0
 description RTR-ISP
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
 no shutdown
ip route 0.0.0.0 0.0.0.0 203.0.113.1`},
{h:'NAT in PAT',p:`NAT potrebuje tri stvari: **inside** vmesnike (proti notranjosti), **outside** vmesnik (proti ponudniku) in **pravilo**. PAT ([[overload]]) prevede mnogo notranjih naslovov v en javni naslov z različnimi vrati. Notranje naslove izbereš z ACL.

Statični NAT ([[ip nat inside source static]]) objavi notranji strežnik na javnem naslovu – povezave lahko začnejo tudi od zunaj.`,
koda:`interface range GigabitEthernet0/0/0-1
 ip nat inside
ip access-list standard NAT-LAN
 permit 10.0.0.0 0.255.255.255
ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload`},
{h:'BGP proti ponudniku',p:`eBGP: sosed v drugem AS ([[neighbor X remote-as 64496]]). Predloga 2024 je zahtevala še [[bgp router-id]] in [[neighbor X update-source <fizični vmesnik>]].

[[network 198.51.100.0 mask 255.255.255.248]] oglašuje omrežje **samo, če je v usmerjevalni tabeli z enako masko**. Javni bazen pogosto ni na nobenem vmesniku – zato dodaš statično pot na Null0, da je v tabeli.`,
koda:`ip route 198.51.100.0 255.255.255.248 Null0
router bgp 65001
 bgp router-id 10.255.0.11
 neighbor 203.0.113.1 remote-as 64496
 neighbor 203.0.113.1 update-source GigabitEthernet0/1/0
 network 198.51.100.0 mask 255.255.255.248`},
{h:'Pasti',pasti:['ACL za NAT mora zajeti notranja omrežja, ne pa prometa med lokacijami prek tunelov (tunel ni outside, zato tam NAT ne velja).','Brez [[ip nat inside]] na vmesnikih proti DSW se nič ne prevaja.','BGP network brez ujemajoče poti v tabeli se ne oglaša – [[show ip bgp]] ne pokaže »*>«.','Sosed BGP v stanju Active = TCP 179 se ne vzpostavi (napačen naslov, AS ali ni povezljivosti).']},
{h:'Preveri',preveri:[['show ip nat translations','Prevodi notranji → javni naslov z vrati'],['show ip nat statistics','Inside/Outside vmesniki, zadetki'],['show ip bgp summary','Sosed s številom prejetih poti (ne Active/Idle)'],['show ip bgp','*> 198.51.100.0/29 0.0.0.0 (lokalno)'],['show ip route','S* 0.0.0.0/0 proti ponudniku']]}],
kviz:[
["Kaj se zgodi, če pri [[ip nat inside source list NAT interface Gi0/0/0]] izpustiš overload?", ["Hkrati se lahko prevede samo en notranji naslov (1:1 na naslov vmesnika)", "NAT se sploh ne nastavi", "Deluje enako – overload je privzet", "Prevaja se v bazen naslovov"], 0, "Brez overload je to dinamični NAT z enim samim naslovom. PAT (overload) loči seje po vratih."],
["BGP ne oglašuje 198.51.100.0/29. Zakaj?", ["Manjka neighbor … remote-as", "Omrežja s točno to masko ni v usmerjevalni tabeli", "BGP ne oglašuje /29", "Manjka redistribute connected"], 1, "network v BGP oglasi samo predpono, ki je v tabeli z enako masko. Sosed obstaja (sicer ne bi bilo seje), /29 pa ni posebnost."],
["NAT ne prevaja, [[show ip nat translations]] je prazen, ACL je pravilen. Kaj preveriš najprej?", ["ip nat inside / outside na pravih vmesnikih", "Ali je BGP Established", "Ali je DSW-01 aktiven HSRP", "Ali je OSPF cost pravilen"], 0, "NAT prevaja samo promet, ki pride na inside in gre ven na outside. BGP, HSRP in OSPF na prevajanje ne vplivajo."],
["Sosed BGP je v stanju »Active«. Kaj to pomeni?", ["Seja je vzpostavljena in izmenjuje poti", "Usmerjevalnik poskuša vzpostaviti TCP sejo, a ne uspe", "Sosed je administrativno ugasnjen", "Seja je gor, a sosed ne pošilja poti"], 1, "Ugasnjen sosed je »Idle (Admin)«, vzpostavljena seja pa v stolpcu kaže število prejetih predpon."],
["Kaj je v [[show ip bgp summary]] v stolpcu State/PfxRcd, ko je seja vzpostavljena?", ["Število prejetih predpon", "Beseda Established", "Beseda Active", "OpenConfirm"], 0, "Ko je seja gor, IOS namesto stanja izpiše število predpon – številka (tudi 0) pomeni Established."]
],
napake:[
['Računalniki v VLAN 110 ne pridejo v internet. Izpis na RTR-HQ-01:',
`RTR-HQ-01#show ip nat statistics
Total active translations: 0 (0 static, 0 dynamic; 0 extended)
Outside interfaces:
  GigabitEthernet0/1/0
Inside interfaces:
Hits: 0  Misses: 0`,
['Manjka ACL','Ni nobenega inside vmesnika – manjka ip nat inside na Gi0/0/0 in Gi0/0/1','Manjka privzeta pot','BGP ni vzpostavljen'],1,'Seznam Inside interfaces je prazen, zato NAT ne obdeluje prometa iz notranjosti.']],
dril:['wanip','default','nat','pat','bgp']});

/* ======================================================================= */
P({id:'wan',title:'WAN: GRE tuneli in IPsec (IKEv2)',
cilj:'Zahteva 5a in 5b.iii: varna povezava CL–PE, ki prenaša unicast, multicast in broadcast, je podvojena in zaščitena z IKEv2/IPsec z imenovanimi konstrukti.',
hi:['RTR-HQ-01','RTR-HQ-02','RTR-ISP','RTR-BR-01','RTR-BR-02'],
deli:[
{h:'Zakaj GRE in zakaj IPsec',p:`»Povezava mora omogočati prenos unicast, multicast in broadcast« – čisti IPsec (crypto map) prenaša samo unicast, zato EIGRP/OSPF hello paketi (multicast) ne bi šli čez. **GRE** zapakira katerikoli promet v unicast med javnima naslovoma. GRE pa ne šifrira – zato ga zaščitiš z **IPsec profilom** na tunelu ([[tunnel protection ipsec profile]]).

»PE obvezno potrebuje podvojeno pot do CL ob izpadu posameznega robnega usmerjevalnika« – vsak BR ima dva tunela: do RTR-HQ-01 in do RTR-HQ-02.`},
{h:'Tunel GRE',p:`Tunel ima svoj naslov (/30 iz tabele), **izvor** (fizični vmesnik proti ponudniku) in **cilj** (javni naslov druge strani). Cilj mora biti dosegljiv po fizični poti – privzeta pot proti ponudniku.`,
koda:`interface Tunnel1
 description RTR-BR-01
 ip address 172.16.11.1 255.255.255.252
 tunnel source GigabitEthernet0/1/0
 tunnel destination 203.0.113.10
 tunnel protection ipsec profile IPSEC_PROFILE_INET`},
{h:'IKEv2 po korakih',p:`IKEv2 (1. faza) se gradi iz štirih konstruktov, vsak se sklicuje na prejšnjega:

1. **proposal** – algoritmi: šifriranje, integriteta, DH skupina;
2. **policy** – katere proposale uporabi;
3. **keyring** – skupni ključi (PSK) za sosede;
4. **profile** – s kom (match identity) in kako (authentication) se overimo, kateri keyring.

2. faza: **transform-set** (ESP algoritmi) in **IPsec profil**, ki poveže transform-set in IKEv2 profil. Profil nato daš na tunel.`,
koda:`crypto ikev2 proposal IKEv2_PROPOSAL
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
crypto ipsec profile IPSEC_PROFILE_INET
 set transform-set TRANSFORM_SET
 set ikev2-profile IKEv2_PROFILE_INET`},
{h:'Pasti',pasti:['**Rekurzivno usmerjanje**: če se javni naslov cilja tunela nauči prek tunela (npr. ker ga oglašuješ v EIGRP), tunel pade in se ciklično dviga (»%TUN-5-RECURDOWN«). V EIGRP ne oglašuj javnih omrežij.','Profil in ključ morata biti enaka na obeh straneh; [[pre-shared-key]] je občutljiv na velike in male črke.','V 2024 sta bila zahtevana dva profila (INET in MPLS) – imena konstruktov prepiši natančno, ker jih sodniki preverjajo.','Tunel je lahko up/up, čeprav IPsec ne dela – preveri šifriranje s števci encaps/decaps.']},
{h:'Preveri',preveri:[['show interfaces tunnel 1','up/up, Tunnel source in destination'],['show crypto ikev2 sa','Status READY za vsakega soseda'],['show crypto ipsec sa','#pkts encaps in #pkts decaps rasteta (oba!)'],['show crypto session','Session status: UP-ACTIVE'],['ping 172.16.11.2','Druga stran tunela odgovori']]}],
kviz:[
["Zakaj samo IPsec (crypto map) brez GRE ne zadošča za EIGRP med lokacijama?", ["Ker IPsec ne podpira IKEv2", "Ker crypto map IPsec ne prenaša multicasta, EIGRP hello pa je multicast", "Ker IPsec ne deluje čez NAT", "Ker brez GRE ne moreš nastaviti bandwidth"], 1, "GRE zapakira multicast v unicast, IPsec ga šifrira. IKEv2 in NAT-T obstajata, bandwidth pa bi šel tudi na VTI."],
["V kakšnem vrstnem redu se sklicujejo konstrukti IKEv2?", ["profile → keyring → policy → proposal", "proposal ← policy; keyring ← profile; IPsec profil ← transform-set + IKEv2 profil", "Vrstni red ni pomemben", "transform-set → keyring → proposal"], 1, "Policy uporablja proposal, IKEv2 profil keyring, IPsec profil pa transform-set in IKEv2 profil; na tunelu je tunnel protection ipsec profile."],
["Kaj je tunnel source na RTR-HQ-01?", ["Naslov Tunnel vmesnika", "Fizični vmesnik (ali naslov) proti ponudniku", "Loopback0 iz OSPF", "Naslov LAN-a"], 1, "Izvor in cilj tunela morata biti dosegljiva čez ponudnika. RTR-ISP zasebnega Loopback0 ne pozna."],
["V [[show crypto ipsec sa]] raste samo #pkts encaps, decaps ostaja 0. Kaj sklepaš?", ["Vse dela", "Mi šifriramo in pošiljamo, druga stran pa ne vrača", "IKEv2 ni vzpostavljen", "Tunel je ugasnjen"], 1, "Če bi IKEv2 ne bil gor, SA sploh ne bi bilo in encaps ne bi rasel. Iskati moraš na drugi strani (pot nazaj, IPsec)."],
["Zakaj na tunelu nastaviš [[ip mtu 1400]] in [[ip tcp adjust-mss 1360]]?", ["GRE in IPsec dodata glave – brez tega se veliki paketi fragmentirajo ali zavržejo", "Da EIGRP hitreje konvergira", "Ker IKEv2 zahteva MTU 1400", "Da se poveča bandwidth tunela"], 0, "GRE doda 24 B, IPsec še več. MSS zmanjša TCP segmente, da paket z glavami ne preseže 1500."]
],
napake:[
['Tunel na RTR-BR-01 neprestano pada in se dviga. Dnevnik:',
`%TUN-5-RECURDOWN: Tunnel1 temporarily disabled due to recursive routing
%LINEPROTO-5-UPDOWN: Line protocol on Interface Tunnel1, changed state to down`,
['Napačen PSK','Pot do cilja tunela (203.0.113.2) je naučena prek tunela samega – javno omrežje je oglaševano v EIGRP','Manjka transform-set','MTU je prevelik'],1,'Rekurzivno usmerjanje: pot do tunnel destination mora iti po fizični povezavi (privzeta pot), ne čez tunel. Iz EIGRP odstrani omrežja ponudnika.']],
dril:['gre','ikeprop','ikekey','ikeprof','ipsec']});

/* ======================================================================= */
P({id:'eigrp',title:'EIGRP (imenovani), redistribucija in povzemanje',
cilj:'Zahteve 4d, 5b in 4e: EIGRP z imenom procesa, sosedstva le na nujnih vmesnikih, primarna pot z atributom 1024/512, redistribucija OSPF ↔ EIGRP v obe smeri, povzemanje.',
hi:['RTR-HQ-01','RTR-HQ-02','RTR-BR-01','RTR-BR-02'],
deli:[
{h:'Imenovani EIGRP',p:`Naloga 2024 je dala predlogo imenovanega (named) EIGRP. Struktura: [[router eigrp IME]] → [[address-family ipv4 unicast autonomous-system AS]] → v njem [[network]], [[af-interface]] (nastavitve vmesnikov) in [[topology base]] (redistribucija, metrike). AS številka mora biti enaka pri sosedih, ime procesa je lokalno.

»Vzpostavitev sosedstev omogočena na minimalnem številu povezav, na vseh ostalih privzeto onemogočena« → [[af-interface default]] + [[passive-interface]], nato [[no passive-interface]] samo na tunelih. »V proces oglašujte samo povezovalne segmente s pripadajočo nadomestno masko« → [[network 172.16.11.0 0.0.0.3]].`,
koda:`router eigrp WAN
 address-family ipv4 unicast autonomous-system 100
  network 172.16.11.0 0.0.0.3
  network 172.16.12.0 0.0.0.3
  af-interface default
   passive-interface
  exit-af-interface
  af-interface Tunnel1
   no passive-interface
  exit-af-interface
  af-interface Tunnel2
   no passive-interface
  exit-af-interface
 exit-address-family`},
{h:'Primarna in rezervna pot',p:`»Primarna pot naj bo jasno določena z atributom v vrednosti 1024 Kb … sekundarna 512 Kb« – atribut je **bandwidth** na tunelskem vmesniku. EIGRP metrika upošteva najmanjšo pasovno širino na poti in vsoto zakasnitev; večja pasovna širina = manjša metrika = boljša pot. Bandwidth ne omejuje prometa, samo vpliva na metriko.

Nastavi ga na BR (vpliva na poti, ki jih BR nauči prek tunelov) – v 2024 je bila primarna pot tista z nižjim naslovom tunela na strani PE.`,
koda:`interface Tunnel1
 bandwidth 1024
interface Tunnel2
 bandwidth 512`},
{h:'Redistribucija v obe smeri',p:`Na robnih usmerjevalnikih se srečata OSPF (CL) in EIGRP (tuneli). »Redistribucija v obe smeri, poljubna metrika«:

- **EIGRP → OSPF**: [[redistribute eigrp 100 subnets]] pod [[router ospf 1]] (v OSPF je AS, ne ime);
- **OSPF → EIGRP**: pod [[topology base]] [[redistribute ospf 1 metric 100000 10 255 1 1500]] – EIGRP **mora** imeti metriko (bandwidth, delay, reliability, load, MTU), sicer so uvožene poti neuporabne.

Dva mejna usmerjevalnika in obojestranska redistribucija lahko povzročita zanke ali neoptimalne poti (pot se uvozi, izvozi nazaj …). V praksi to preprečiš z route-map in oznakami (tag). Za tekmovanje zadošča osnovna redistribucija, a znaj razložiti tveganje.`,
koda:`router ospf 1
 redistribute eigrp 100 subnets
router eigrp WAN
 address-family ipv4 unicast autonomous-system 100
  topology base
   redistribute ospf 1 metric 100000 10 255 1 1500
  exit-af-topology`},
{h:'Povzemanje',p:`»Omrežni segmenti 10.1.[1-4]0.0/24 naj se vidijo kot združena pot z najboljšim ujemanjem« – v EIGRP povzameš na izhodnem vmesniku: v named načinu [[summary-address 10.1.0.0 255.255.192.0]] pod [[af-interface Tunnel1]]. Najboljše ujemanje = najmanjši blok, ki pokrije vsa omrežja: 10, 20, 30, 40 so pod 64 → /18.`},
{h:'Pasti',pasti:['AS (100) mora biti enak pri vseh sosedih; ime (WAN) je lokalno.','Brez [[no passive-interface]] na tunelu ni sosedstva.','Redistribucija OSPF → EIGRP brez metrike: poti niso v EIGRP topologiji kot uporabne.','Ne oglašuj javnih omrežij ponudnika v EIGRP – rekurzivno usmerjanje tunelov.','Na tunelih je privzeti bandwidth majhen (npr. 100 Kb) – brez nastavitve je izbira poti naključna.']},
{h:'Preveri',preveri:[['show ip eigrp neighbors','Sosedje prek Tu1 in Tu2'],['show ip eigrp topology','Successor (primarni) in feasible successor (rezervni)'],['show ip route eigrp','D 10.1.0.0/18, D EX za redistribuirane poti'],['show eigrp address-family ipv4 interfaces','Vmesniki, kjer teče EIGRP (samo tuneli)'],['show ip ospf database external','Zunanje poti iz EIGRP v OSPF']]}],
kviz:[
["Kaj mora biti enako pri EIGRP sosedih?", ["Ime procesa (imenovani EIGRP)", "AS številka in K-vrednosti", "Router-id", "Hello in hold časovnika"], 1, "Ime je lokalno, router-id mora biti celo različen, časovnika se lahko razlikujeta."],
["Kateri atribut naloga misli z »1024 Kb« za primarno pot?", ["delay na tunelu", "bandwidth na tunelu", "ip mtu", "variance"], 1, "Bandwidth je v kilobitih in vstopa v metriko (najmanjši na poti). Delay je v desetinah µs, variance pa omogoči neenakomerno porazdelitev."],
["Zakaj [[redistribute ospf 1]] v EIGRP potrebuje metriko?", ["Ker OSPF cost in EIGRP metrika nista primerljiva – brez začetne metrike se poti ne oglašujejo", "Ker je OSPF link-state", "Ker sicer dobijo AD 170 in se ne uporabijo", "Ker EIGRP privzeto filtrira zunanje poti"], 0, "AD 170 imajo zunanje EIGRP poti vedno – to ni razlog. Brez metrike (ali default-metric) jih EIGRP sploh ne oglasi."],
["Kje se v imenovanem EIGRP nastavi redistribucija?", ["Pod af-interface", "Pod topology base", "Pod address-family neposredno", "Pod router eigrp IME neposredno"], 1, "Redistribucija, variance in default-metric spadajo v topology base, passive-interface v af-interface."],
["Kakšno je tveganje obojestranske redistribucije na dveh RTR-HQ?", ["Poti se lahko vrnejo v izvorni protokol – zanke ali neoptimalne poti", "EIGRP zunanje poti dobijo AD 90", "OSPF E2 poti povozijo povezane poti", "Ni tveganja, če je metrika enaka"], 0, "Rešitev je oznaka (tag) in route-map, ki zavrne poti s tujo oznako. Zunanje EIGRP poti imajo AD 170, povezane poti pa vedno 0."]
],
napake:[
['RTR-BR-01 nima EIGRP soseda prek Tunnel1. Izpis:',
`RTR-BR-01#show eigrp address-family ipv4 interfaces
EIGRP-IPv4 VR(WAN) Address-Family Interfaces for AS(100)
                    Xmit Queue   PeerQ        Mean   Pacing Time   Multicast    Pending
Interface    Peers  Un/Reliable  Un/Reliable  SRTT   Un/Reliable   Flow Timer   Routes
Lo1            0        0/0          0/0          0      0/0            0           0`,
['Napačen AS','Tunnel1 ni v seznamu – je pasiven (manjka no passive-interface) ali njegovo omrežje ni v network','Napačna pasovna širina','IPsec ne dela'],1,'V seznamu vmesnikov EIGRP ni tunelov. Preveri af-interface Tunnel1 → no passive-interface in network 172.16.11.0 0.0.0.3.']],
dril:['eigrp','eigrppas','bw','redist','summary']});

/* ======================================================================= */
P({id:'pe',title:'Poslovni enoti PE-01 in PE-02',
cilj:'LAN poslovnih enot: router-on-a-stick in DHCP na RTR-BR-01, LAN na Loopbacku na RTR-BR-02, oglaševanje v EIGRP.',
hi:['RTR-BR-01','RTR-BR-02','ASW-BR-01','RTR-ISP'],
deli:[
{h:'Router-on-a-stick (PE-01)',p:`RTR-BR-01 ima do ASW-BR-01 eno fizično povezavo, po kateri gre več VLAN-ov (trunk). Za vsak VLAN ustvariš **podvmesnik** z oznako 802.1Q in naslovom prehoda. Fizični vmesnik mora biti prižgan, sam nima naslova. Na stikalu so vrata proti usmerjevalniku trunk.`,
koda:`interface GigabitEthernet0/0/1
 no shutdown
interface GigabitEthernet0/0/1.100
 description Zaposleni_PE
 encapsulation dot1Q 100
 ip address 10.10.100.1 255.255.255.0
! ASW-BR-01
interface GigabitEthernet1/0/1
 switchport mode trunk
 switchport trunk allowed vlan 100`},
{h:'DHCP na usmerjevalniku',p:`Najprej izključi naslove, ki jih ne sme deliti (prehod, strežniki), nato ustvari bazen. [[default-router]] je prehod, ki ga dobijo odjemalci.`,
koda:`ip dhcp excluded-address 10.10.100.1 10.10.100.10
ip dhcp pool PE-100
 network 10.10.100.0 255.255.255.0
 default-router 10.10.100.1
 dns-server 10.1.40.10`},
{h:'PE-02 brez stikala',p:`LAN 10.20.100.0/24 simuliraš z [[interface Loopback1]]. Loopback je vedno up, zato je omrežje vedno v tabeli in ga lahko oglašuješ v EIGRP ([[network 10.20.100.0 0.0.0.255]]) – iz CL ga lahko pinguješ.

V 2024 je bil na R-BR za VLAN 100 namig »za testiranje lahko uporabite no autostate« – SVI ostane up, tudi če v VLAN-u ni naprave.`},
{h:'Pasti',pasti:['Brez [[no shutdown]] na fizičnem Gi0/0/1 so vsi podvmesniki down.','Številka podvmesnika (.100) je le ime; VLAN določi [[encapsulation dot1Q 100]].','Native VLAN: če VLAN ni označen na stikalu, potrebuješ [[encapsulation dot1Q X native]].','Izključeni naslovi: prehod mora biti izključen, sicer ga DHCP lahko dodeli računalniku.']},
{h:'Preveri',preveri:[['show ip interface brief','Gi0/0/1 in Gi0/0/1.100 up/up'],['show vlans','Podvmesnik 802.1Q VLAN 100, promet'],['show ip dhcp binding','Dodeljeni naslovi'],['show ip dhcp pool','Bazen in število oddanih naslovov'],['ping 10.20.100.1 source Loopback0','Iz CL do LAN-a PE-02 (prek tunela)']]}],
kviz:[
["Kaj določi VLAN podvmesnika?", ["Številka za piko (.100)", "encapsulation dot1Q 100", "description VLAN100", "switchport access vlan 100 na podvmesniku"], 1, "Številka za piko je samo ime – po dogovoru enaka VLAN-u. Podvmesnik switchport ukazov ne pozna."],
["Kako morajo biti nastavljena vrata ASW-BR-01 proti RTR-BR-01?", ["access vlan 100", "trunk", "routed (no switchport)", "access z native VLAN 100"], 1, "Usmerjevalnik s podvmesniki pošilja označene okvirje za več VLAN-ov – sprejme jih samo trunk."],
["Zakaj je Loopback1 primeren za simulacijo LAN-a na PE-02?", ["Ker je vedno up – omrežje je vedno v tabeli in ga lahko oglašuješ", "Ker ga EIGRP ne vidi", "Ker ima Loopback lahko samo /32", "Ker podpira DHCP"], 0, "Loopback ima lahko poljubno masko (npr. /24) in ne potrebuje kabla."],
["Na RTR-BR-01 je DHCP za VLAN 100. Kaj izključiš z [[ip dhcp excluded-address]]?", ["Naslov prehoda (in druge statične naslove)", "Celotno omrežje", "Naslov DHCP strežnika v CL", "Broadcast naslov"], 0, "Bazen sicer lahko odjemalcu dodeli naslov prehoda. Omrežni in broadcast naslov DHCP izpusti sam."]
],
napake:[
['Računalniki na PE-01 ne dobijo naslova. Izpis:',
`RTR-BR-01#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/1   unassigned      YES unset  administratively down down
Gi0/0/1.100            10.10.100.1     YES manual administratively down down`,
['Manjka DHCP bazen','Fizični vmesnik Gi0/0/1 je ugasnjen (manjka no shutdown)','Napačen VLAN','Manjka excluded-address'],1,'administratively down na fizičnem vmesniku – podvmesnik ne more biti up. [[interface GigabitEthernet0/0/1]] → [[no shutdown]].']],
dril:['roas','dhcp','pe02']});

/* ======================================================================= */
P({id:'varnost',title:'Varnost dostopa in upravljanje',
cilj:'Zahteve 6a, 6c–6e: NTP strežnika v paru, uporabniška vrata (PortFast, BPDU Guard, storm control, opis, predloga), dodelitev VLAN-ov, DHCP snooping, port security, SSH samo iz MGMT.',
hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
deli:[
{h:'NTP',p:`»R-INET in R-MPLS naj služita kot NTP strežnika STRATUM 1 v podvojeni postavitvi eden drugemu, z vmesnikom Loopback. Vse ostale naprave naj sinhronizirajo čas na njiju, prednostno na prvega.«

Na robnih usmerjevalnikih: [[ntp master 1]], [[ntp source Loopback0]] in [[ntp peer]] na Loopback drugega. Na vseh ostalih: dva [[ntp server]], prvi s [[prefer]]. Loopback mora biti dosegljiv (OSPF).`,
koda:`! RTR-HQ-01
ntp master 1
ntp source Loopback0
ntp peer 10.255.0.12
! ostale naprave
ntp server 10.255.0.11 prefer
ntp server 10.255.0.12`},
{h:'Uporabniška vrata in predloga',p:`Zahteva 6c iz 2024: »ne sodelujejo v Proposal/Agreement« = PortFast; »zaščita proti priklopu naprave s STP« = BPDU Guard; »poplavljanje multicast in broadcast 50 %, ob kršitvi dnevniški zapis« = storm control z [[action trap]]; »interval osveževanja števcev 30 s« = [[load-interval 30]]; »opis UPORABNIK PC«; »uporabite predlogo UPORABNIK«.

Predloga vmesnika ([[template UPORABNIK]]) zbere nastavitve na enem mestu; na vratih jo uporabiš s [[source template UPORABNIK]]. Ukazi v predlogi se ne pokažejo v running-config vmesnika – preveriš jih s [[show derived-config interface]].`,
koda:`template UPORABNIK
 description UPORABNIK PC
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
 storm-control broadcast level 50
 storm-control multicast level 50
 storm-control action trap
 load-interval 30
interface range GigabitEthernet1/0/10-13
 source template UPORABNIK
interface GigabitEthernet1/0/10
 switchport access vlan 110`},
{h:'DHCP snooping in port security',p:`DHCP snooping deli vrata na **zaupanja vredna** (proti pravemu DHCP strežniku ali relayu – uplinki) in nezaupanja vredna (uporabniki). Na nezaupanja vrednih zavrže DHCP odgovore – lažen strežnik ne deluje. Vklopiš ga globalno in za VLAN-e.

Ker DHCP strežnik ni na stikalu, ampak za relayem na DSW ([[ip helper-address]]), izklopi vstavljanje opcije 82 ([[no ip dhcp snooping information option]]) – sicer strežnik (npr. Windows) zahteve zavrže.

Port security omeji MAC naslove na vratih; »vmesnik se ob kršitvi izklopi in se po 30 s sam vključi« = [[violation shutdown]] + [[errdisable recovery]].`,
koda:`ip dhcp snooping
ip dhcp snooping vlan 110,120
no ip dhcp snooping information option
interface GigabitEthernet1/0/1
 ip dhcp snooping trust
interface GigabitEthernet1/0/10
 switchport port-security
 switchport port-security violation shutdown
errdisable recovery cause psecure-violation
errdisable recovery interval 30`},
{h:'SSH samo iz omrežja za upravljanje',p:`ACL na nadzorni ravni: standardni ACL dovoli omrežje MGMT, na VTY ga uporabiš z [[access-class … in]]. To ni ACL na vmesniku – velja samo za prijavo na napravo.`,
koda:`ip access-list standard MGMT-SSH
 permit 10.1.30.0 0.0.0.255
line vty 0 4
 access-class MGMT-SSH in`},
{h:'Pasti',pasti:['DHCP snooping brez trust na uplinku = nihče več ne dobi naslova.','Storm control [[action trap]] pošlje dnevniški zapis/trap; [[action shutdown]] bi vrata ugasnil – naloga zahteva zapis.','access-class brez dovoljenja za tvoje omrežje te zaklene iz naprave – testiraj v novi seji.','NTP peer in server: Loopback druge naprave mora biti dosegljiv, sicer sinhronizacija ne uspe (stratum 16).']},
{h:'Preveri',preveri:[['show ntp associations','* pred izbranim strežnikom, stratum 1/2'],['show ntp status','Clock is synchronized'],['show ip dhcp snooping','Vklopljeni VLAN-i, trusted vmesniki'],['show port-security interface g1/0/10','Port Security Enabled, Violation Mode Shutdown'],['show storm-control','Upper 50 %, Action trap'],['show derived-config interface g1/0/10','Nastavitve iz predloge']]},
{h:'Dodatno: kopije na strežnik TFTP',p:`Na poli 2024 tega ni bilo, je pa pogosta zahteva upravljanja. Naprava konfiguracijo pošilja na strežnik TFTP: ročno s [[copy running-config]] in samodejno v načinu [[archive]]. V poti je **$h** ime naprave.

Naprava je lahko tudi strežnik: [[tftp-server]] ponudi eno datoteko, ACL na koncu pove, kdo sme do nje. TFTP nima gesla in ne šifrira, zato naj ostane v omrežju MGMT.`,
koda:`ip tftp source-interface Loopback0
archive
 path tftp://10.1.30.50/$h
 write-memory
 time-period 1440
access-list 20 permit 10.1.30.0 0.0.0.255
tftp-server bootflash:zacetna.cfg 20`,
pasti:['Strežnik mora imeti pot nazaj do izvornega naslova (Loopback0), sicer prenos obstane.','Brez $h vse naprave pišejo v isto datoteko.'],
preveri:[['show archive','Ime naslednje kopije'],['show running-config | include tftp','Izvor, pot in ponujena datoteka']]}],
kviz:[
["Na katerih vratih nastaviš [[ip dhcp snooping trust]]?", ["Na uporabniških vratih", "Na uplinku proti distribuciji (proti DHCP strežniku/relayu)", "Na vseh trunkih in uporabniških vratih", "Samo na SVI"], 1, "Zaupaš le vratom, od koder pridejo pravi DHCP odgovori. Na uporabniških vratih bi zaupal lažnemu strežniku."],
["Zakaj [[no ip dhcp snooping information option]]?", ["Da izklopi snooping", "Ker stikalo sicer doda opcijo 82, ki jo DHCP strežnik za relayem pogosto zavrne", "Da poveča hitrost", "Da omogoči DHCPv6"], 1, "Opcija 82 z giaddr 0 povzroči, da relay ali strežnik zahtevo zavrže – odjemalci ne dobijo naslova."],
["Kako nastaviš, da se čas prednostno sinhronizira z RTR-HQ-01?", ["ntp master 1", "ntp server 10.255.0.11 prefer", "ntp peer 10.255.0.11", "ntp source Loopback0"], 1, "master naredi napravo vir časa, peer je enakovreden par, source določi izvorni naslov – prednost da samo prefer."],
["Kaj naredi [[access-class MGMT-SSH in]] na vty?", ["Filtrira ves promet skozi napravo", "Omeji, od kod se lahko povežeš na napravo", "Šifrira SSH sejo", "Omeji SSH povezave, ki jih naprava vzpostavi navzven"], 1, "access-class velja samo za vty seje do naprave. »out« bi omejil povezave iz naprave, ip access-group pa filtrira promet skozi vmesnik."],
["Vrata so err-disabled zaradi psecure-violation. Kaj jih prižge samodejno?", ["spanning-tree portfast", "errdisable recovery cause psecure-violation in interval", "storm-control action trap", "no shutdown v predlogi vmesnika"], 1, "Brez recovery jih prižgeš samo ročno (shutdown, no shutdown)."]
],
napake:[
['Po vklopu DHCP snoopinga noben računalnik v VLAN 110 ne dobi naslova:',
`ASW-02#show ip dhcp snooping
Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs:
110,120
Insertion of option 82 is enabled
Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------
GigabitEthernet1/0/10      no         no              unlimited`,
['VLAN 110 ni vklopljen','Uplink ni zaupanja vreden (ni na seznamu trusted) in opcija 82 je vklopljena','Rate limit je prenizek','Manjka port security'],1,'Uplink Gi1/0/1 ni trusted, zato stikalo zavrže DHCP odgovore. Poleg tega je opcija 82 vklopljena – za relay jo izklopi.']],
dril:['edge','storm','template','snoop','relay','psec','ntp','ntpmaster','vtyacl','tftpkop','tftpsrv']});

/* ======================================================================= */
P({id:'preverjanje',title:'Preverjanje in odpravljanje napak',
cilj:'Sistematičen pristop, ko nekaj ne dela: od fizičnega sloja navzgor, s pravim show ukazom za vsak sloj. In zaključni izziv: cela naprava.',
hi:[],
deli:[
{h:'Od spodaj navzgor',p:`Ko ping ne dela, ne ugibaj – pojdi po slojih:

1. **Fizično**: [[show ip interface brief]] (up/up?), [[show cdp neighbors]] (pravi sosed na pravem vmesniku?), [[show interfaces status err-disabled]].
2. **L2**: [[show vlan brief]], [[show interfaces trunk]] (allowed, native), [[show etherchannel summary]], [[show spanning-tree vlan X]] (blokirana vrata?).
3. **L3**: naslov in maska na obeh straneh, [[show ip route]] (pot do cilja in nazaj!), [[show arp]].
4. **Usmerjanje**: sosedje ([[show ip ospf neighbor]], [[show ip eigrp neighbors]], [[show ip bgp summary]]), oglaševana omrežja, pasivni vmesniki.
5. **Storitve**: NAT ([[show ip nat translations]]), IPsec ([[show crypto ipsec sa]]), HSRP ([[show standby brief]]), DHCP ([[show ip dhcp binding]]).

Ping v obe smeri in z izvorom: [[ping X source Loopback0]] preveri tudi povratno pot do Loopbacka.`},
{h:'Pogoste napake s tekmovanj',pasti:['Napačen vmesnik (kabel na drugih vratih kot v tabeli) – vedno [[show cdp neighbors]].','Pozabljen [[no shutdown]] na usmerjevalniku (vmesniki so privzeto ugasnjeni).','Trunk z napačnim seznamom VLAN-ov (prepisan brez »add«).','Pasiven vmesnik v OSPF/EIGRP, kjer bi moral biti sosed.','Različna avtentikacija/ključ na eni strani (OSPF, HSRP, IKE).','Pot nazaj manjka: paket pride do cilja, odgovor ne najde poti.','Pozabljen [[write memory]] pred ponovnim zagonom.']},
{h:'Uporabni filtri',koda:`show running-config | section interface Vlan110
show running-config | include username|ssh|domain
show ip interface brief | exclude unassigned
show ip route | begin Gateway
show logging | include OSPF|HSRP|LINK`},
{h:'Zaključni izziv',p:`Ko predelaš poglavja, pojdi na zavihek **Konfiguracija 2027** in reši celotne naprave: najprej »Osnove – vse naprave«, nato DSW-01, RTR-HQ-01 in RTR-BR-01. Plonk listek odpri šele po koncu in primerjaj. Potem **Igra** (10 naključnih kartic) in **Scenariji** z naključnimi topologijami – tam naslove razbereš s slike kot na tekmovanju.`}],
kviz:[
["Ping z DSW-01 na LAN PE-02 ne dela, DSW-01 pa nima poti do 10.20.100.0/24. Kje iščeš naprej?", ["Ali RTR-HQ to pot dobi v EIGRP in jo redistribuira v OSPF", "Ali je IPsec SA vzpostavljen", "Ali je DSW-01 aktiven HSRP", "Ali je VTP revizija enaka"], 0, "Pot manjka v OSPF – sledi ji proti izvoru: RTR-HQ (EIGRP, redistribucija). IPsec je pomemben šele, ko pot obstaja."],
["Kaj pomeni »up/down« v [[show ip interface brief]]?", ["Vse dela", "Fizično povezano, protokol L2 ne dela (enkapsulacija, keepalive ali ni soseda)", "Administrativno ugasnjeno", "Ni kabla"], 1, "Brez kabla je down/down, ugasnjen vmesnik je administratively down/down."],
["Ping pride do cilja (vidiš ga v debug), odgovora pa ni. Kaj je najverjetneje narobe?", ["Manjka pot nazaj na cilju ali na vmesnih napravah", "ACL na izhodu izvora", "Napačen VLAN na izvoru", "MTU na izvoru"], 0, "Če je paket prišel do cilja, je pot tja v redu – problem je na poti nazaj."],
["Kateri ukaz pokaže samo konfiguracijo vmesnika Vlan110?", ["show interface vlan 110", "show running-config interface Vlan110", "show vlan id 110", "show ip interface Vlan110"], 1, "show interface in show ip interface kažeta stanje in števce, show vlan pa člane VLAN-a."],
["Traceroute s PC v PE-01 do strežnika v CL pokaže RTR-BR-01, nato samo zvezdice. Kaj sklepaš?", ["RTR-BR-01 nima poti prek tunela ali tunel ne dela", "DNS ne dela", "PC nima prehoda", "Strežnik v CL je ugasnjen"], 0, "Brez prehoda PC ne bi prišel niti do RTR-BR-01, pri ugasnjenem strežniku pa bi videl skoke v CL."]
],
napake:[
['Med DSW-01 in RTR-HQ-01 ni pinga. Izpis na DSW-01:',
`DSW-01#show ip interface brief | include 1/0/1
GigabitEthernet1/0/1   10.0.1.2        YES manual up                    up
DSW-01#show ip route 10.0.1.0
Routing entry for 10.0.1.0/30
  Known via "connected", distance 0, metric 0 (connected, via interface)
DSW-01#ping 10.0.1.1
.....
RTR-HQ-01#show ip interface brief | include 0/0/0
GigabitEthernet0/0/0   10.0.1.5        YES manual up                    up`,
['DSW-01 nima poti','RTR-HQ-01 ima na Gi0/0/0 naslov 10.0.1.5 (iz omrežja do DSW-02) – napačen naslov ali kabel','OSPF ni vzpostavljen','Manjka no switchport'],1,'Na RTR-HQ-01 mora biti 10.0.1.1 (omrežje 10.0.1.0/30). .5 je iz drugega /30 – zamenjan naslov ali vmesnik. Preveri tudi show cdp neighbors.']],
dril:['show']});

})();
