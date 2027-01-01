/* Kako deluje: animirane razlage (zavihek »Kako deluje«, gumb »Kako deluje?« v trenerju).
   {id, short, title, desc, ch (poglavje Priprave), intro, topo:{w,h,nodes:[{id,t,x,y,sub (niz ali vrstice),subPos (b|t|l|r),tb:[dx,dy]}],links:[[a,b,oznaka,vmesnik a,vmesnik b]]},
    scenes:[{t, p, hi, pk:[['A>B>C', oznaka, razred, zamik]], tb:{naprava:[vrstice]}, st:{'A|B':stanje}, down:['A|B'], blk:[[naprava, sosed]]}],
    cmds:[{c, e, s (indeks scene)}]}
   Vmesnik povezave: »Gi0/0 .1« (vmesnik in zadnji oktet naslova), oznaka na sredini je omrežje ali vrsta povezave; ujemati se mora z ukazi in tabelami.
   Razredi paketov: hello, upd (posodobitve/LSA), data, ctl (ARP, DHCP, BPDU …), bad (zavržen). Vrstice v tabelah največ ~28 znakov.
   V besedilu [[x]] = koda, **x** = krepko, vrstice »- « = seznam. */
window.ANIM=[];
(function(){const A=x=>window.ANIM.push(x);

/* ======================================================================= */
A({id:'ip',short:'IP naslovi in vmesniki',title:'IP naslovi, vmesniki in neposredna omrežja',desc:'Kaj naredita ip address in no shutdown, ARP, zakaj usmerjevalnik pozna le svoja omrežja.',ch:'topologija',
intro:'Preden karkoli usmerjaš, mora vsak vmesnik imeti naslov in biti prižgan. Tako usmerjevalnik spozna **neposredno povezana omrežja** – in samo ta.',
topo:{w:700,h:330,nodes:[{id:'PC-A',t:'pc',x:90,y:230,sub:'10.1.1.10'},{id:'R1',t:'r',x:320,y:230,tb:[-120,-200]},{id:'R2',t:'r',x:560,y:230,sub:'LAN 10.2.2.0/24',tb:[-90,-200]}],
 links:[['PC-A','R1','10.1.1.0/24','','Gi0/1 .1'],['R1','R2','10.0.12.0/30','Gi0/0 .1','Gi0/0 .2']]},
scenes:[
{t:'Vmesniki brez naslova',p:'Na usmerjevalniku so vmesniki privzeto **ugasnjeni** (administratively down) in brez naslova. Usmerjevalna tabela je prazna – R1 ne pozna nobenega omrežja.',
 down:['PC-A|R1','R1|R2'],hi:['R1'],tb:{R1:['Usmerjevalna tabela R1:','(prazno)']}},
{t:'ip address + no shutdown',p:`[[ip address 10.1.1.1 255.255.255.0]] da vmesniku naslov in masko, [[no shutdown]] ga prižge. Ko je vmesnik up/up, IOS v tabelo sam doda dva vnosa:

- **C** (connected) – celo omrežje 10.1.1.0/24 je »za tem vmesnikom«;
- **L** (local) – točno naslov usmerjevalnika (/32).

Enako za povezavo do R2 (10.0.12.0/30).`,
 hi:['R1'],tb:{R1:['C 10.1.1.0/24  Gi0/1','L 10.1.1.1/32','C 10.0.12.0/30 Gi0/0','L 10.0.12.1/32']}},
{t:'ARP: od IP naslova do MAC',p:`PC-A pošilja v drugo omrežje, zato paket pošlje svojemu **privzetemu prehodu** (10.1.1.1). Za to potrebuje MAC naslov prehoda: pošlje **ARP zahtevo** (broadcast »kdo ima 10.1.1.1?«), R1 odgovori s svojim MAC. Šele nato gre pravi paket.`,
 pk:[['PC-A>R1','ARP: kdo ima .1?','ctl'],['R1>PC-A','ARP: jaz, MAC …','ctl',1.2],['PC-A>R1>R2','ping 10.0.12.2','data',2.4]],
 tb:{R1:['C 10.1.1.0/24  Gi0/1','L 10.1.1.1/32','C 10.0.12.0/30 Gi0/0','L 10.0.12.1/32']}},
{t:'Samo neposredna omrežja',p:`PC-A pinga 10.2.2.10 (LAN za R2). R1 v tabeli nima omrežja 10.2.2.0/24 in nima privzete poti – paket **zavrže** (in vrne ICMP »unreachable«).

Za omrežja, ki niso neposredno povezana, potrebuješ **statične poti** ali **usmerjevalni protokol** (OSPF, EIGRP …).`,
 pk:[['PC-A>R1','ping 10.2.2.10','bad']],tb:{R1:['C 10.1.1.0/24  Gi0/1','C 10.0.12.0/30 Gi0/0','10.2.2.0/24 ? ni poti']}},
{t:'Maske: /24 in /30',p:`/24 (255.255.255.0) ima 256 naslovov: .0 je omrežje, .255 broadcast, .1–.254 uporabni. Za LAN.

/30 (255.255.255.252) ima 4 naslove: omrežje, **dva uporabna**, broadcast – ravno za povezavo med dvema usmerjevalnikoma (10.0.12.1 in .2). »Prvi prosti naslov« je omrežje + 1.`,
 hi:['R1','R2'],tb:{R1:['10.0.12.0  omrežje','10.0.12.1  R1','10.0.12.2  R2','10.0.12.3  broadcast']}}],
cmds:[
{c:'interface GigabitEthernet0/1',e:'Odpre nastavitve vmesnika (poziv postane (config-if)#).'},
{c:'ip address 10.1.1.1 255.255.255.0',e:'Naslov in maska vmesnika. Iz njiju IOS izračuna omrežje (C) in lastni naslov (L).',s:1},
{c:'no shutdown',e:'Prižge vmesnik. Na usmerjevalniku so vmesniki privzeto ugasnjeni – brez tega ni C vnosa in ni povezave.',s:1},
{c:'description R2',e:'Opis vmesnika – ne vpliva na delovanje, olajša branje (sodniki ga radi vidijo).'},
{c:'show ip interface brief',e:'Vsi vmesniki z naslovom in stanjem (up/up = deluje, administratively down = manjka no shutdown).',s:0},
{c:'show ip route connected',e:'Samo neposredno povezana omrežja (C) – to je vse, kar usmerjevalnik pozna brez usmerjanja.',s:3}]});

/* ======================================================================= */
A({id:'static',short:'Statične poti',title:'Statične poti in privzeta pot',desc:'Kako usmerjevalnik izbere izhod, pot do cilja in nazaj, privzeta in rezervna pot.',ch:'rob',
intro:'Statična pot je ročno vpisano pravilo: »za omrežje X pošlji paket temu sosedu«. Velja samo na napravi, kjer jo vpišeš – vsaka naprava na poti potrebuje svojo, **tudi za pot nazaj**.',
topo:{w:720,h:340,nodes:[{id:'PC-A',t:'pc',x:80,y:250,sub:'10.1.1.10'},{id:'R1',t:'r',x:240,y:250,tb:[-140,-210]},{id:'R2',t:'r',x:440,y:250,tb:[-100,-210]},{id:'R3',t:'r',x:640,y:250,sub:'LAN 10.3.3.0/24',tb:[-170,-110]}],
 links:[['PC-A','R1','10.1.1.0/24','','Gi0/1 .1'],['R1','R2','10.0.12.0/30','Gi0/0 .1','Gi0/0 .2'],['R2','R3','10.0.23.0/30','Gi0/1 .1','Gi0/0 .2']]},
scenes:[
{t:'Brez poti',p:'R1 pozna samo svoji neposredni omrežji. Paket za 10.3.3.10 nima ujemanja v tabeli – R1 ga zavrže.',
 pk:[['PC-A>R1','→ 10.3.3.10','bad']],tb:{R1:['C 10.1.1.0/24','C 10.0.12.0/30']}},
{t:'Statična pot na R1',p:`[[ip route 10.3.3.0 255.255.255.0 10.0.12.2]]: za 10.3.3.0/24 pošlji paket R2 (naslednji skok). V tabeli se pojavi **S** vnos. Paket pride do R2 – a R2 še ne ve, kam z njim.`,
 hi:['R1'],pk:[['PC-A>R1>R2','→ 10.3.3.10','bad']],tb:{R1:['C 10.1.1.0/24','C 10.0.12.0/30','S 10.3.3.0/24 via .2'],R2:['C 10.0.12.0/30','C 10.0.23.0/30']}},
{t:'Pot na vsaki napravi',p:'Tudi R2 potrebuje pot do 10.3.3.0/24 (prek R3). Zdaj paket pride do cilja. **Odgovor pa ne pride nazaj**: R3 ne pozna omrežja 10.1.1.0/24.',
 hi:['R2'],pk:[['PC-A>R1>R2>R3','→ 10.3.3.10','data'],['R3>R2','odgovor','bad',3.4]],
 tb:{R1:['S 10.3.3.0/24 via .2'],R2:['S 10.3.3.0/24 via R3','10.1.1.0/24 ? ni poti'],R3:['C 10.0.23.0/30','C 10.3.3.0/24','10.1.1.0/24 ? ni poti']}},
{t:'Privzeta pot na koncu verige',p:`R3 je »krajni« usmerjevalnik – vse, česar ne pozna, je za R2. Namesto posameznih poti mu nastaviš **privzeto pot**: [[ip route 0.0.0.0 0.0.0.0 10.0.23.1]] (»vse ostalo«). R2 potrebuje še pot do 10.1.1.0/24. Zdaj ping deluje v obe smeri.`,
 hi:['R3','R2'],pk:[['PC-A>R1>R2>R3','ping','data'],['R3>R2>R1>PC-A','odgovor','data',3.4]],
 tb:{R2:['S 10.3.3.0/24 via R3','S 10.1.1.0/24 via R1'],R3:['C 10.3.3.0/24','S* 0.0.0.0/0 via .1']}},
{t:'Najdaljše ujemanje',p:`Ko se ujema več vnosov, zmaga **najdaljša maska** (najbolj specifičen): za 10.3.3.10 zmaga 10.3.3.0/24 pred 0.0.0.0/0. Privzeta pot se uporabi samo, ko nič drugega ne ustreza.

**Plavajoča pot**: [[ip route 0.0.0.0 0.0.0.0 203.0.113.5 200]] – z AD 200 je rezerva, ki se uporabi šele, ko glavna pot (AD 1) izgine.`,
 hi:['R3'],tb:{R3:['S* 0.0.0.0/0 [1/0] glavna','S* 0.0.0.0/0 [200/0] rezerva','C 10.3.3.0/24']}}],
cmds:[
{c:'ip route 10.3.3.0 255.255.255.0 10.0.12.2',e:'Statična pot: omrežje, maska, **naslov naslednjega skoka** (sosed, ki je bližje cilju).',s:1},
{c:'ip route 10.3.3.0 255.255.255.0 GigabitEthernet0/0',e:'Isto, z izhodnim vmesnikom namesto naslova. Na točka-točka povezavah in tunelih je to v redu.',s:1},
{c:'ip route 0.0.0.0 0.0.0.0 10.0.23.1',e:'Privzeta pot (»vse ostalo«) – na krajnih napravah in proti ponudniku.',s:3},
{c:'ip route 0.0.0.0 0.0.0.0 203.0.113.5 200',e:'Plavajoča (rezervna) pot z administrativno razdaljo 200.',s:4},
{c:'show ip route static',e:'Samo statične poti (S, S*).',s:3}]});

/* ======================================================================= */
A({id:'ospf',short:'OSPF',title:'OSPF – sosedstvo, oglaševanje in SPF',desc:'Kaj v resnici naredi ukaz network, kaj pomeni oglaševanje (LSA), kako nastanejo O poti.',ch:'ospf',
intro:`OSPF je **link-state** protokol: vsak usmerjevalnik pozna **celotno karto** območja (LSDB) in iz nje sam izračuna najkrajše poti. Ključno za razumevanje: »oglaševati omrežje« pomeni, da ga usmerjevalnik opiše v svojem LSA – to pa se zgodi samo za vmesnike, na katerih je OSPF vklopljen.`,
topo:{w:720,h:400,nodes:[{id:'PC-A',t:'pc',x:110,y:320,sub:'10.1.1.10'},{id:'R1',t:'r',x:110,y:190,sub:'RID 1.1.1.1',subPos:'t',tb:[-90,-175]},{id:'R2',t:'r',x:360,y:190,sub:'RID 2.2.2.2',subPos:'t',tb:[-100,-175]},
  {id:'R3',t:'r',x:610,y:190,sub:'RID 3.3.3.3',subPos:'t',tb:[-210,-175]},{id:'PC-C',t:'pc',x:610,y:320,sub:'10.3.3.10'}],
 links:[['PC-A','R1','10.1.1.0/24','','Gi0/1 .1'],['R1','R2','10.0.12.0/30','Gi0/0 .1','Gi0/0 .2'],['R2','R3','10.0.23.0/30','Gi0/1 .1','Gi0/0 .2'],['R3','PC-C','10.3.3.0/24','Gi0/1 .1','']]},
scenes:[
{t:'Izhodišče: samo neposredna omrežja',p:'Naslovi so nastavljeni, OSPF še ne teče. Vsak usmerjevalnik pozna samo svoja neposredna omrežja (C). R1 ne ve za LAN 10.3.3.0/24 za R3 – ping se ustavi na R1.',
 pk:[['PC-A>R1','ping 10.3.3.10','bad']],tb:{R1:['C 10.1.1.0/24','C 10.0.12.0/30'],R2:['C 10.0.12.0/30','C 10.0.23.0/30'],R3:['C 10.0.23.0/30','C 10.3.3.0/24']}},
{t:'network vklopi OSPF na vmesnikih',p:`[[router ospf 1]] zažene proces. [[network 10.0.12.0 0.0.0.3 area 0]] **ne pomeni »pošlji to omrežje«**. Pomeni: »na vseh mojih vmesnikih, katerih naslov je v tem obsegu, vklopi OSPF v area 0«. Enako naredi [[ip ospf 1 area 0]] neposredno na vmesniku.

Na vklopljenih vmesnikih usmerjevalnik vsakih 10 s pošlje **Hello** na multicast 224.0.0.5.`,
 hi:['R1','R2','R3'],pk:[['R1>R2','Hello','hello'],['R2>R1','Hello','hello',.4],['R2>R3','Hello','hello',.8],['R3>R2','Hello','hello',1.2]],st:{'R1|R2':'INIT','R2|R3':'INIT'}},
{t:'Sosedstvo: FULL',p:`Hello vsebuje area, časovnika hello/dead, masko omrežja in avtentikacijo. Če se vse ujema, sta usmerjevalnika **soseda**. Nato si izmenjata opis baz in manjkajoče zapise – ko sta bazi enaki, je stanje **FULL**.

Na točka-točka povezavi (/30) ni volitev DR/BDR, zato [[ip ospf network point-to-point]].`,
 st:{'R1|R2':'FULL','R2|R3':'FULL'},tb:{R1:['Sosedje R1:','2.2.2.2 FULL Gi0/0'],R2:['Sosedje R2:','1.1.1.1 FULL Gi0/0','3.3.3.3 FULL Gi0/1'],R3:['Sosedje R3:','2.2.2.2 FULL Gi0/0']}},
{t:'Oglaševanje = LSA',p:`Vsak usmerjevalnik naredi **LSA** (»Router LSA«): »jaz sem R1, moji OSPF vmesniki so 10.0.12.0/30 in 10.1.1.0/24«. To je **oglaševanje**.

LSA **poplavi** po vseh sosedih: R2 ga prejme in posreduje R3. Na koncu imajo vsi trije **enako bazo (LSDB)** – isto karto območja.`,
 st:{'R1|R2':'FULL','R2|R3':'FULL'},pk:[['R1>R2>R3','LSA R1','upd'],['R3>R2>R1','LSA R3','upd',.5],['R2>R1','LSA R2','upd',1],['R2>R3','LSA R2','upd',1]],
 tb:{R1:['LSDB (vsi enako):','R1: 10.1.1.0/24','R2: povezavi','R3: 10.3.3.0/24'],R2:['LSDB (vsi enako):','R1: 10.1.1.0/24','R2: povezavi','R3: 10.3.3.0/24'],R3:['LSDB (vsi enako):','R1: 10.1.1.0/24','R2: povezavi','R3: 10.3.3.0/24']}},
{t:'Česar ne vklopiš, ne oglašuješ',p:`Recimo, da na R3 pozabiš [[network 10.3.3.0 0.0.0.255 area 0]] (ali [[ip ospf 1 area 0]] na LAN vmesniku). Vmesnik LAN ni v OSPF, zato ga R3 **ne opiše v LSA** – R1 in R2 omrežja 10.3.3.0/24 ne dobita. Sosedstvo je FULL, a ping še vedno ne dela.

To je najpogostejša napaka: »OSPF dela, a omrežja ni v tabeli« → preveri, ali je vmesnik res v OSPF ([[show ip ospf interface brief]]).`,
 hi:['R3'],st:{'R1|R2':'FULL','R2|R3':'FULL'},pk:[['PC-A>R1','ping 10.3.3.10','bad']],tb:{R1:['C 10.1.1.0/24','C 10.0.12.0/30','O 10.0.23.0/30','10.3.3.0/24 ? ni v LSA'],R3:['LSA R3:','10.0.23.0/30','(LAN manjka!)']}},
{t:'SPF izračuna poti',p:`Ko je LAN v OSPF, ga R3 doda v LSA, ta poplavi do vseh. Vsak usmerjevalnik nato s **SPF** (Dijkstra) iz karte izračuna najkrajše poti in jih vpiše kot **O**. Cena = referenčna hitrost / hitrost povezave (100 Mb / 1 Gb → 1); [110/3] pomeni AD 110 in skupno ceno 3.

Ping zdaj deluje v obe smeri – tudi R3 ima O pot do 10.1.1.0/24.`,
 st:{'R1|R2':'FULL','R2|R3':'FULL'},pk:[['R3>R2>R1','LSA R3 (+LAN)','upd'],['PC-A>R1>R2>R3>PC-C','ping','data',2.4],['PC-C>R3>R2>R1>PC-A','odgovor','data',6.8]],
 tb:{R1:['C 10.1.1.0/24','C 10.0.12.0/30','O 10.0.23.0/30 [110/2]','O 10.3.3.0/24 [110/3]'],R3:['C 10.3.3.0/24','C 10.0.23.0/30','O 10.0.12.0/30 [110/2]','O 10.1.1.0/24 [110/3]']}},
{t:'Pasivni vmesnik',p:`Na LAN proti računalnikom ni OSPF sosedov – pošiljanje Hello tja je nepotrebno in nevarno (nekdo bi lahko vzpostavil sosedstvo). [[passive-interface GigabitEthernet0/1]] ustavi Hello na tem vmesniku, **omrežje pa se še naprej oglašuje** (ostane v LSA).

[[passive-interface default]] naredi pasivne vse vmesnike, z [[no passive-interface …]] pa sosedstvo dovoliš samo na povezavah med usmerjevalniki (zahteva naloge 2024).`,
 hi:['R1','R3'],st:{'R1|R2':'FULL','R2|R3':'FULL'},pk:[['R1>R2','Hello','hello'],['R3>R2','Hello','hello',.3],['R1>PC-A','Hello','bad',.6]],
 tb:{R1:['Gi0/0  aktiven (sosed)','Gi0/1  pasiven','LAN 10.1.1.0/24 v LSA ✓']}}],
cmds:[
{c:'router ospf 1',e:'Zažene OSPF proces 1. Številka procesa je **lokalna** – sosed ima lahko drugo.',s:1},
{c:'router-id 1.1.1.1',e:'ID usmerjevalnika v OSPF. Brez njega IOS vzame najvišji naslov Loopback (ali vmesnika). Mora biti unikaten; po spremembi [[clear ip ospf process]].',s:2},
{c:'network 10.0.12.0 0.0.0.3 area 0',e:'Vklopi OSPF na vmesnikih, katerih naslov je v obsegu (nadomestna maska: 0 = bit se mora ujemati, 1 = poljubno). Na teh vmesnikih pošilja Hello, njihova omrežja da v LSA.',s:1},
{c:'network 10.1.1.0 0.0.0.255 area 0',e:'Enako za LAN. Brez tega LAN-a ni v LSA in ga ostali ne poznajo (pogosta napaka).',s:4},
{c:'ip ospf 1 area 0',e:'Na vmesniku: isto kot network, le neposredno (zahteva »konfiguracija na vmesnikih«).',s:1},
{c:'ip ospf network point-to-point',e:'Povezava brez volitev DR/BDR – hitrejše sosedstvo na /30.',s:2},
{c:'passive-interface default',e:'Vsi vmesniki pasivni: ne pošiljajo Hello, njihova omrežja se še vedno oglašujejo.',s:6},
{c:'no passive-interface GigabitEthernet0/0',e:'Izjema: na tej povezavi dovoli sosedstvo.',s:6},
{c:'default-information originate',e:'Privzeto pot (npr. statično proti ponudniku) razširi v OSPF – drugi jo dobijo kot O*E2 0.0.0.0/0.'},
{c:'show ip ospf neighbor',e:'Sosedje in stanje – FULL pomeni sinhronizirano bazo.',s:2},
{c:'show ip ospf interface brief',e:'Kateri vmesniki so v OSPF in v katerem območju – tu vidiš, ali je LAN sploh vklopljen.',s:4},
{c:'show ip route ospf',e:'Poti, ki jih je izračunal SPF (O, O IA, O E2).',s:5}]});

/* ======================================================================= */
A({id:'ospfkey',short:'OSPF key chain',title:'OSPF avtentikacija s key chain',desc:'Zakaj podpisovati OSPF pakete, kaj je key chain, kako nastane podpis in kaj se mora ujemati pri sosedu.',ch:'ospf',
intro:`OSPF brez zaščite verjame **vsakomur**, ki na povezavi pošlje pravilen Hello. Z avtentikacijo usmerjevalnik vsak OSPF paket **podpiše** s skupno skrivnostjo, sosed pa sprejme samo pakete s pravilnim podpisom. **Key chain** je le shramba, v kateri je ta skrivnost zapisana.`,
topo:{w:720,h:350,nodes:[{id:'R1',t:'l3',x:120,y:190,tb:[-100,-180]},{id:'SW',t:'sw',x:360,y:190,sub:'10.0.12.0/24',subPos:'t'},{id:'R2',t:'r',x:600,y:190,tb:[-110,-180]},{id:'TUJEC',t:'pc',x:360,y:300}],
 links:[['R1','SW','','Gi1/0/1 .1','Gi1/0/11'],['SW','R2','','Gi1/0/12','Gi0/0/0 .2'],['SW','TUJEC','','Gi1/0/13','.66']]},
scenes:[
{t:'Brez avtentikacije',p:`Naprava TUJEC pošlje svoj OSPF Hello. R1 nima načina, da bi preveril, kdo ga je poslal, zato z njo vzpostavi sosedstvo. Tujec lahko zdaj oglašuje **lažne poti** in promet preusmeri k sebi.

Zato naloga zahteva avtentikacijo OSPF sosedstva.`,
 hi:['TUJEC'],pk:[['TUJEC>SW>R1','Hello','hello'],['TUJEC>SW>R1','lažni LSA','upd',1.6]],tb:{R1:['Sosedje R1:','R2     FULL','TUJEC  FULL  (!)']}},
{t:'Key chain = obesek s ključi',p:`Predstavljaj si obesek, na katerem visijo oštevilčeni ključi:

- [[key chain OSPF]] – obesek z imenom OSPF. Ime je **lokalno**, sosed ima lahko drugo.
- [[key 1]] – ključ številka 1 na tem obesku (Key ID).
- [[key-string Skills@2027]] – skupna skrivnost (geslo) tega ključa.
- [[cryptographic-algorithm hmac-sha-512]] – algoritem, s katerim se iz skrivnosti izračuna podpis.

S tem si ključ samo **pripravil**. Na povezavi se ne spremeni še nič.`,
 hi:['R1'],tb:{R1:['key chain OSPF','  key 1','    Skills@2027','    hmac-sha-512']}},
{t:'Vklop na vmesniku',p:`Šele [[ip ospf authentication key-chain OSPF]] na vmesniku pove: »na tej povezavi podpisuj in preverjaj s ključi z obeska OSPF«.

Če to narediš **samo na R1**, R1 zavrže Hello od R2, ker ni podpisan, R2 pa zavrže podpisanega od R1. Ko poteče Dead čas (privzeto 40 s), sosedstvo pade. To je med nastavljanjem običajno – vrne se, ko nastaviš še drugo stran.`,
 hi:['R1'],pk:[['R2>SW>R1','brez podpisa','bad'],['R1>SW>R2','podpisan','bad',1]],tb:{R1:['Sosedje R1:','(prazno)'],R2:['Sosedje R2:','(prazno)']}},
{t:'Kako nastane podpis',p:`R1 vzame OSPF paket in skrivnost ter z algoritmom HMAC-SHA-512 izračuna **podpis**. Na povezavo gredo paket, številka ključa in podpis. **Skrivnost se nikoli ne pošlje.**

R2 pogleda številko ključa, s svojo skrivnostjo izračuna podpis še sam in ju primerja. Če sta enaka, paket sprejme.

Pozor: vsebina paketa **ni šifrirana**, samo podpisana. Kdor prisluškuje, jo lahko prebere, ne more pa je ponarediti.`,
 hi:['R1','R2'],pk:[['R1>SW>R2','Hello + ID 1 + podpis','hello']],tb:{R1:['paket + Skills@2027','  = podpis 9f3a…'],R2:['paket + Skills@2027','  = podpis 9f3a…','enako -> sprejmi']}},
{t:'Obe strani nastavljeni',p:`R1 in R2 imata enak ključ, zato sta spet **FULL**. Tujec skrivnosti ne pozna, njegov Hello nima pravilnega podpisa in ga R1 zavrže.`,
 hi:['R1','R2'],pk:[['R1>SW>R2','podpisan','hello'],['R2>SW>R1','podpisan','hello',.4],['TUJEC>SW>R1','brez ključa','bad',1.6]],tb:{R1:['Sosedje R1:','R2     FULL'],R2:['Sosedje R2:','R1     FULL']}},
{t:'Kaj se mora ujemati',p:`Na obeh straneh mora biti **enako**:

- številka ključa ([[key 1]]),
- skrivnost ([[key-string]]) do znaka natančno, tudi velike in male črke ter presledek na koncu,
- algoritem ([[cryptographic-algorithm]]).

Ime key chaina je lahko različno. Če sosedstva ni, preveri [[show key chain]] in [[show ip ospf interface GigabitEthernet1/0/1]] (»Cryptographic authentication enabled«), razlog za zavrnjene pakete pa pokaže [[debug ip ospf adj]].`,
 hi:['R1','R2'],pk:[['R1>SW>R2','ID 1','bad'],['R2>SW>R1','ID 2','bad',1]],tb:{R1:['key chain OSPF','  key 1','    hmac-sha-512'],R2:['key chain KLJUCI','  key 2   <- napaka','    hmac-sha-512']}}],
cmds:[
{c:'key chain OSPF',e:'Ustvari obesek s ključi. Ime je lokalno in si ga izbereš sam.',s:1},
{c:'key 1',e:'Ključ številka 1. Številka gre v vsak paket, zato mora biti enaka pri sosedu.',s:1},
{c:'key-string Skills@2027',e:'Skupna skrivnost. Iz nje se računa podpis, sama se ne pošilja.',s:3},
{c:'cryptographic-algorithm hmac-sha-512',e:'Algoritem za podpis. Enak na obeh straneh.',s:3},
{c:'ip ospf authentication key-chain OSPF',e:'Na vmesniku: podpisuj in preverjaj OSPF pakete s tem obeskom. Brez tega ukaza key chain ne naredi nič.',s:2},
{c:'show ip ospf neighbor',e:'Sosed mora biti spet FULL, ko sta nastavljeni obe strani.',s:4}]});

/* ======================================================================= */
A({id:'bfd',short:'BFD',title:'BFD – izpad soseda v manj kot sekundi',desc:'Zakaj OSPF sam zazna izpad počasi, BFD seja, intervali, odjemalec OSPF, preklop na rezervo.',ch:'ospf',
intro:'OSPF zazna mrtvega soseda šele, ko več Hello paketov ne pride (**dead interval**). Če vmesnik ostane prižgan (izpad je za vmesnim stikalom ali pri ponudniku), lahko to traja 40 s. **BFD** je lahek protokol, ki samo preverja »si še tam?« – na stotine milisekund.',
topo:{w:720,h:360,nodes:[{id:'DSW-01',t:'l3',x:130,y:180,tb:[-110,50]},{id:'SW',t:'sw',x:360,y:90,sub:['vmesno stikalo','10.1.255.0/30'],subPos:'t'},{id:'RTR-HQ-01',t:'r',x:590,y:90,tb:[-70,48]},{id:'RTR-HQ-02',t:'r',x:590,y:290,sub:'rezervna pot'}],
 links:[['DSW-01','SW','','Gi1/0/1 .1','Gi1/0/11'],['SW','RTR-HQ-01','','Gi1/0/12','Gi0/0/0 .2'],['DSW-01','RTR-HQ-02','10.1.255.4/30','Gi1/0/2 .5','Gi0/0/0 .6']]},
scenes:[
{t:'OSPF Hello in dead interval',p:'Sosedstvo DSW-01 – RTR-HQ-01 drži OSPF Hello. Na ethernetu je privzeto Hello vsakih **10 s**, dead interval **40 s**: šele ko 40 s ni nobenega Hello, je sosed mrtev.',
 pk:[['DSW-01>SW>RTR-HQ-01','OSPF Hello (10 s)','hello'],['RTR-HQ-01>SW>DSW-01','Hello','hello',1.4]],tb:{'DSW-01':['OSPF sosed RTR-HQ-01: FULL','pot do HQ: prek Gi1/0/1']}},
{t:'Izpad brez BFD',p:'Povezava se prekine **za** vmesnim stikalom. Vmesnik Gi1/0/1 na DSW-01 je še vedno **up** – DSW-01 ne ve ničesar. Do 40 s še pošilja promet proti RTR-HQ-01, ki se izgubi (črna luknja).',
 down:['SW|RTR-HQ-01'],pk:[['DSW-01>SW>RTR-HQ-01','promet → HQ','bad']],tb:{'DSW-01':['Gi1/0/1: up','sosed: FULL (še do 40 s)','promet se izgublja']}},
{t:'BFD seja',p:`Na vmesniku na **obeh** straneh: [[bfd interval 300 min_rx 300 multiplier 3]]. Naprava vsakih 300 ms pošlje BFD kontrolni paket (UDP 3784); **min_rx** pove, kako hitro zna sprejemati; **multiplier 3** = sosed je mrtev po 3 zgrešenih paketih (3 × 300 ms = 900 ms).`,
 hi:['DSW-01','RTR-HQ-01'],pk:[['DSW-01>SW>RTR-HQ-01','BFD 300 ms','ctl'],['RTR-HQ-01>SW>DSW-01','BFD','ctl',.4],['DSW-01>SW>RTR-HQ-01','BFD','ctl',1.1],['RTR-HQ-01>SW>DSW-01','BFD','ctl',1.5]],
 st:{'DSW-01|SW':'BFD','SW|RTR-HQ-01':'BFD'}},
{t:'OSPF kot odjemalec BFD',p:`BFD sam ne naredi ničesar – le javi »sosed je padel«. Protokol se mora prijaviti: [[ip ospf bfd]] na vmesniku ali [[bfd all-interfaces]] pod [[router ospf 1]]. V [[show bfd neighbors]] je seja **Up**, odjemalec OSPF.`,
 st:{'DSW-01|SW':'BFD Up','SW|RTR-HQ-01':'BFD Up'},tb:{'DSW-01':['BFD RTR-HQ-01: Up','odjemalec: OSPF'],'RTR-HQ-01':['BFD DSW-01: Up','odjemalec: OSPF']}},
{t:'Izpad z BFD',p:'Isti izpad za stikalom. Trije BFD paketi ne pridejo → po **900 ms** BFD javi Down, OSPF takoj podre sosedstvo, ponovno izračuna SPF in promet gre po rezervni poti prek RTR-HQ-02. Brez BFD bi to trajalo do 40 s.',
 down:['SW|RTR-HQ-01'],pk:[['DSW-01>SW>RTR-HQ-01','BFD','bad'],['DSW-01>RTR-HQ-02','promet → HQ (rezerva)','data',1.2]],tb:{'DSW-01':['BFD: Down po 900 ms','OSPF sosed RTR-HQ-01: Down','pot do HQ: prek RTR-HQ-02']},hi:['DSW-01']},
{t:'Pasti',p:'- BFD mora biti nastavljen na **obeh** straneh, sicer seja ne nastane (show bfd neighbors je prazen).\n- Interval in multiplier sta v nalogi pogosto podana – vtipkaj ju natančno.\n- Brez [[ip ospf bfd]] (ali bfd all-interfaces) je seja Up, a OSPF je ne uporablja.\n- Krajši časi OSPF (hello/dead) bi tudi pomagali, a obremenijo CPU – BFD je narejen prav za to.',
 tb:{'DSW-01':['show bfd neighbors','NeighAddr  State  Int','10.1.255.2 Up     Gi1/0/1']}}],
cmds:[
{c:'bfd interval 300 min_rx 300 multiplier 3',e:'(vmesnik) pošiljaj vsakih 300 ms, sprejemaj do 300 ms, sosed mrtev po 3 zgrešenih.',s:2},
{c:'ip ospf bfd',e:'(vmesnik) OSPF uporablja BFD na tem vmesniku.',s:3},
{c:'bfd all-interfaces',e:'(router ospf) OSPF uporablja BFD na vseh vmesnikih z BFD.',s:3},
{c:'show bfd neighbors',e:'BFD seje: sosed, stanje Up/Down, vmesnik.',s:3}]});

/* ======================================================================= */
A({id:'eigrp',short:'EIGRP',title:'EIGRP – sosedje, posodobitve in metrika',desc:'Distance-vector z naprednimi lastnostmi: AS, Hello, posodobitve poti, successor in rezervna pot.',ch:'eigrp',
intro:'EIGRP ne gradi karte kot OSPF. Usmerjevalnik sosedom pošlje **svoje poti z metriko** (»do 10.3.3.0 imam razdaljo X«), vsak izbere najboljšo in si zapomni rezervno. Metrika upošteva **najmanjšo pasovno širino** na poti in **vsoto zakasnitev**.',
topo:{w:720,h:400,nodes:[{id:'BR',t:'r',x:120,y:200,sub:['LAN Gi0/0/1.100','10.10.100.0/24'],tb:[-100,-185]},{id:'HQ1',t:'r',x:470,y:90,tb:[40,-60]},{id:'HQ2',t:'r',x:470,y:310,tb:[40,0]},{id:'CL',t:'l3',x:660,y:200,sub:'10.1.0.0/18'}],
 links:[['BR','HQ1','172.16.11.0/30 · 1024 Kb','Tu1 .2','Tu1 .1'],['BR','HQ2','172.16.21.0/30 · 512 Kb','Tu2 .2','Tu1 .1'],['HQ1','CL','10.0.1.0/30','Gi0/0/0 .1','Gi1/0/1 .2'],['HQ2','CL','10.0.1.4/30','Gi0/0/0 .5','Gi1/0/2 .6']]},
scenes:[
{t:'AS in Hello',p:`[[router eigrp WAN]] → [[address-family ipv4 unicast autonomous-system 100]]. **AS (100) mora biti enak** pri sosedih, ime procesa (WAN) je lokalno. [[network 172.16.11.0 0.0.0.3]] vklopi EIGRP na vmesnikih v obsegu – tam pošilja Hello na 224.0.0.10.`,
 hi:['BR','HQ1','HQ2'],pk:[['BR>HQ1','Hello AS100','hello'],['HQ1>BR','Hello AS100','hello',.4],['BR>HQ2','Hello AS100','hello',.8],['HQ2>BR','Hello AS100','hello',1.2]],st:{'BR|HQ1':'sosed','BR|HQ2':'sosed'}},
{t:'Posodobitve: poti z metriko',p:'Ko sta soseda, si izmenjata **celotne tabele** (potem le spremembe). HQ1 in HQ2 sporočita BR: »do omrežij CL 10.1.0.0/18 imam razdaljo X«. EIGRP pošlje poti, ne karte.',
 st:{'BR|HQ1':'sosed','BR|HQ2':'sosed'},pk:[['HQ1>BR','Update 10.1.0.0/18','upd'],['HQ2>BR','Update 10.1.0.0/18','upd',.5]]},
{t:'Successor in feasible successor',p:`BR ima dve poti do CL. Metrika je odvisna od **najmanjše pasovne širine**: prek Tu1 (1024 Kb) je metrika manjša → **successor** (v tabeli, D). Pot prek Tu2 (512 Kb) je **feasible successor** – rezerva v topološki tabeli, ki se uporabi takoj ob izpadu, brez ponovnega računanja.

Zato v nalogi 2024 »primarna pot z atributom 1024 Kb, sekundarna 512 Kb«: [[bandwidth 1024]] / [[bandwidth 512]] na tunelih.`,
 hi:['BR'],st:{'BR|HQ1':'successor','BR|HQ2':'rezerva'},tb:{BR:['Topologija 10.1.0.0/18:','  via HQ1 Tu1  ← successor','  via HQ2 Tu2  (FS)','Tabela: D 10.1.0.0/18 Tu1']}},
{t:'Izpad primarne poti',p:'Tunel do HQ1 pade. Rezervna pot (feasible successor) je že znana – BR v trenutku preklopi na Tu2. Ko se Tu1 vrne, je spet boljši in promet gre nazaj.',
 down:['BR|HQ1'],st:{'BR|HQ2':'successor'},pk:[['BR>HQ2>CL','podatki','data']],tb:{BR:['Topologija 10.1.0.0/18:','  via HQ2 Tu2  ← successor','Tabela: D 10.1.0.0/18 Tu2']}},
{t:'Pasivni vmesniki',p:`[[af-interface default]] + [[passive-interface]]: vsi vmesniki so pasivni (brez Hello, brez sosedov), omrežja pa se še oglašujejo. Z [[af-interface Tunnel1]] + [[no passive-interface]] dovoliš sosedstvo samo na tunelih – »sosedstva na minimalnem številu povezav«.`,
 hi:['BR'],st:{'BR|HQ1':'sosed','BR|HQ2':'sosed'},pk:[['BR>HQ1','Hello','hello'],['BR>HQ2','Hello','hello',.3]],tb:{BR:['Tu1, Tu2  aktivna','LAN (Gi0/0/1.100) pasiven','LAN se oglašuje ✓']}}],
cmds:[
{c:'router eigrp WAN',e:'Imenovani (named) EIGRP; ime je lokalno.',s:0},
{c:'address-family ipv4 unicast autonomous-system 100',e:'IPv4 v AS 100 – AS se mora ujemati pri sosedih.',s:0},
{c:'network 172.16.11.0 0.0.0.3',e:'Vklopi EIGRP na vmesnikih v obsegu (nadomestna maska) – tam Hello, njihova omrežja v posodobitvah.',s:0},
{c:'af-interface default',e:'Nastavitve za vse vmesnike hkrati.',s:4},
{c:'passive-interface',e:'(pod af-interface default) vsi vmesniki brez sosedstva.',s:4},
{c:'af-interface Tunnel1',e:'Nastavitve samo za Tunnel1.',s:4},
{c:'no passive-interface',e:'Na tem vmesniku dovoli sosedstvo.',s:4},
{c:'bandwidth 1024',e:'(na vmesniku) pasovna širina za metriko – ne omejuje prometa, določi primarno pot.',s:2},
{c:'summary-address 10.1.0.0 255.255.192.0',e:'(pod af-interface) namesto posameznih omrežij oglašuj povzetek.'},
{c:'show ip eigrp neighbors',e:'Sosedje (če manjka: AS, pasiven vmesnik, network).',s:0},
{c:'show ip eigrp topology',e:'Successor in feasible successor za vsako omrežje.',s:2}]});

/* ======================================================================= */
A({id:'redist',short:'Redistribucija',title:'Redistribucija OSPF ↔ EIGRP',desc:'Kako poti iz enega protokola pridejo v drugega, metrika, zanke pri dveh mejah.',ch:'eigrp',
intro:'Vsak protokol pozna samo svoje poti. Na meji (robni usmerjevalnik, ki teče oba) jih moraš **prenesti** iz enega v drugega – v obe smeri, sicer pot ne obstaja nazaj.',
topo:{w:720,h:330,nodes:[{id:'DSW',t:'l3',x:100,y:200,sub:'OSPF',tb:[-80,-170]},{id:'HQ',t:'r',x:360,y:200,sub:'OSPF + EIGRP',tb:[-100,-170]},{id:'BR',t:'r',x:620,y:200,sub:'EIGRP · 10.10.100.0/24',tb:[-130,-170]}],
 links:[['DSW','HQ','OSPF · 10.0.1.0/30','Gi1/0/1 .2','Gi0/0/0 .1'],['HQ','BR','EIGRP · 172.16.11.0/30','Tu1 .1','Tu1 .2']]},
scenes:[
{t:'Dva svetova',p:'DSW pozna poti CL (OSPF), BR pozna poti PE (EIGRP). HQ pozna oboje, a protokola si poti **ne izmenjujeta sama**. DSW ne ve za 10.10.100.0/24, BR ne za 10.1.10.0/24.',
 hi:['HQ'],tb:{DSW:['O 10.1.10.0/24 (lokalno)','10.10.100.0/24 ? ni poti'],HQ:['O 10.1.10.0/24','D 10.10.100.0/24'],BR:['D 10.10.100.0/24 (lokalno)','10.1.10.0/24 ? ni poti']},pk:[['DSW>HQ','→ 10.10.100.10','bad']]},
{t:'EIGRP → OSPF',p:`Na HQ: [[router ospf 1]] → [[redistribute eigrp 100 subnets]]. Poti iz EIGRP AS 100 gredo v OSPF kot **zunanje (O E2)**. »subnets« prenese tudi podomrežja (na novejših IOS privzeto).`,
 hi:['HQ'],pk:[['HQ>DSW','LSA tip 5 10.10.100.0/24','upd']],tb:{DSW:['O 10.1.10.0/24','O E2 10.10.100.0/24 via HQ']}},
{t:'OSPF → EIGRP (z metriko)',p:`Pod [[topology base]] v named EIGRP: [[redistribute ospf 1 metric 100000 10 255 1 1500]]. EIGRP **potrebuje metriko** (pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU) – brez nje so uvožene poti neuporabne. BR jih dobi kot **D EX**.`,
 hi:['HQ'],pk:[['HQ>BR','Update 10.1.10.0/24 EX','upd']],tb:{BR:['D 10.10.100.0/24','D EX 10.1.10.0/24 via HQ']}},
{t:'Promet v obe smeri',p:'Zdaj imata obe strani pot do druge – ping gre tja in nazaj. Brez ene od smeri redistribucije bi paket prišel do cilja, odgovor pa ne.',
 pk:[['DSW>HQ>BR','ping','data'],['BR>HQ>DSW','odgovor','data',2.4]],tb:{DSW:['O E2 10.10.100.0/24'],BR:['D EX 10.1.10.0/24']}},
{t:'Pazi: dve meji',p:`V topologiji 2027 sta dva robna usmerjevalnika (HQ-01 in HQ-02), oba redistribuirata v obe smeri. Pot iz OSPF lahko gre v EIGRP na HQ-01, se vrne v OSPF na HQ-02 … → **zanke** ali neoptimalne poti. V praksi to preprečiš z **oznakami (tag)** in route-map; na tekmovanju znaj tveganje vsaj razložiti.`,
 hi:['HQ']}],
cmds:[
{c:'router ospf 1',e:'Odpri OSPF proces na mejnem usmerjevalniku.',s:1},
{c:'redistribute eigrp 100 subnets',e:'Uvozi poti iz EIGRP (AS 100, ne ime procesa) v OSPF kot O E2.',s:1},
{c:'topology base',e:'(named EIGRP, pod address-family) del za redistribucijo in metrike.',s:2},
{c:'redistribute ospf 1 metric 100000 10 255 1 1500',e:'Uvozi OSPF poti v EIGRP s seed metriko (bw kb/s, delay, reliability, load, MTU).',s:2},
{c:'show ip route',e:'O E2 (iz EIGRP v OSPF) in D EX (iz OSPF v EIGRP).',s:3}]});

/* ======================================================================= */
A({id:'bgp',short:'BGP',title:'BGP proti ponudniku',desc:'TCP seja, network ukaz in pot v tabeli, UPDATE z AS_PATH.',ch:'rob',
intro:'BGP je protokol med avtonomnimi sistemi (AS). Sosed se ne odkrije sam – ročno ga navedeš, med njima teče **TCP seja na vratih 179**. Po njej si izmenjata poti z atributi (npr. AS_PATH).',
topo:{w:720,h:330,nodes:[{id:'HQ',t:'r',x:150,y:200,sub:['AS 65001','Lo0 10.255.0.11'],tb:[-110,-170]},{id:'ISP',t:'r',x:420,y:200,sub:'AS 64496',tb:[-90,-170]},{id:'NET',t:'cloud',x:630,y:200,sub:'internet'}],
 links:[['HQ','ISP','203.0.113.0/30','Gi0/1/0 .2','.1'],['ISP','NET','']]},
scenes:[
{t:'Sosed je ročno določen',p:`[[router bgp 65001]] in [[neighbor 203.0.113.1 remote-as 64496]]. Različna AS → **eBGP**. HQ odpre TCP povezavo na vrata 179. Dokler se ne vzpostavi, je sosed v stanju **Active/Idle**.`,
 hi:['HQ'],st:{'HQ|ISP':'Active'},pk:[['HQ>ISP','TCP SYN :179','ctl'],['ISP>HQ','SYN-ACK','ctl',1]]},
{t:'OPEN in Established',p:'Po TCP si pošljeta **OPEN** (AS, router-id, časovnik). Če se AS ujema s pričakovanim, je seja **Established**. V [[show ip bgp summary]] namesto stanja vidiš število prejetih poti.',
 st:{'HQ|ISP':'Established'},pk:[['HQ>ISP','OPEN AS65001','ctl'],['ISP>HQ','OPEN AS64496','ctl',.5]]},
{t:'network oglašuje samo, kar je v tabeli',p:`[[network 198.51.100.0 mask 255.255.255.248]] oglaša to omrežje **samo, če je točno tako v usmerjevalni tabeli**. Javni bazen ni na nobenem vmesniku – zato prej [[ip route 198.51.100.0 255.255.255.248 Null0]]. Šele takrat gre UPDATE do ponudnika.`,
 hi:['HQ'],st:{'HQ|ISP':'Established'},tb:{HQ:['S 198.51.100.0/29 Null0','BGP: *> 198.51.100.0/29']},pk:[['HQ>ISP','UPDATE 198.51.100.0/29','upd']]},
{t:'AS_PATH',p:'Ponudnik zapiše pot z **AS_PATH 65001** in jo oglaša naprej (doda svoj AS: 64496 65001). AS_PATH preprečuje zanke (usmerjevalnik zavrne pot s svojim AS) in vpliva na izbiro poti (krajša je boljša).',
 st:{'HQ|ISP':'Established'},tb:{ISP:['*> 198.51.100.0/29','   path: 65001']},pk:[['ISP>NET','UPDATE path 64496 65001','upd']]}],
cmds:[
{c:'router bgp 65001',e:'BGP proces v svojem AS.',s:0},
{c:'bgp router-id 10.255.0.11',e:'ID usmerjevalnika v BGP (običajno Loopback0).',s:1},
{c:'neighbor 203.0.113.1 remote-as 64496',e:'Sosed in njegov AS. Drug AS = eBGP.',s:0},
{c:'neighbor 203.0.113.1 update-source GigabitEthernet0/1/0',e:'Seja z naslova tega vmesnika (pri eBGP na neposredni povezavi je to privzeto, predloga 2024 ga zahteva).',s:0},
{c:'ip route 198.51.100.0 255.255.255.248 Null0',e:'Pot v tabeli, da jo network lahko oglašuje.',s:2},
{c:'network 198.51.100.0 mask 255.255.255.248',e:'Oglašuj omrežje – maska se mora točno ujemati s potjo v tabeli.',s:2},
{c:'show ip bgp summary',e:'Sosedje: Established (število poti) ali Active/Idle (seja ne dela).',s:1},
{c:'show ip bgp',e:'BGP tabela: *> = veljavna, najboljša pot.',s:3}]});

/* ======================================================================= */
A({id:'vlan',short:'VLAN in trunk',title:'VLAN-i, access in trunk vrata',desc:'Ločene domene broadcast, oznaka 802.1Q na trunku, native VLAN, dovoljeni VLAN-i.',ch:'vlan',
intro:'VLAN razdeli eno stikalo na več ločenih **domen broadcast**. Računalnik v VLAN 110 ne vidi broadcastov iz VLAN 120 – med njima je potrebno usmerjanje. Med stikali VLAN-e nosi **trunk** z oznakami 802.1Q.',
topo:{w:720,h:360,nodes:[{id:'PC1',t:'pc',x:90,y:280,sub:['VLAN 110','10.1.10.21']},{id:'PC2',t:'pc',x:250,y:280,sub:['VLAN 120','10.1.20.21']},{id:'SW1',t:'sw',x:170,y:130,tb:[-150,-115]},{id:'SW2',t:'sw',x:550,y:130,tb:[40,-115]},
  {id:'PC3',t:'pc',x:470,y:280,sub:['VLAN 110','10.1.10.22']},{id:'PC4',t:'pc',x:630,y:280,sub:['VLAN 120','10.1.20.22']}],
 links:[['PC1','SW1','access 110','','Gi1/0/10'],['PC2','SW1','access 120','','Gi1/0/11'],['SW1','SW2','trunk 802.1Q','Gi1/0/1','Gi1/0/1'],['SW2','PC3','access 110','Gi1/0/10',''],['SW2','PC4','access 120','Gi1/0/11','']]},
scenes:[
{t:'Access vrata',p:`[[switchport mode access]] + [[switchport access vlan 110]]: vrata pripadajo enemu VLAN-u. Okvirji računalnika so **brez oznake** – VLAN določi stikalo po vratih.`,
 hi:['SW1'],tb:{SW1:['Gi1/0/10 access 110','Gi1/0/11 access 120']}},
{t:'Broadcast ostane v VLAN-u',p:'PC1 pošlje broadcast (npr. ARP). Stikalo ga pošlje samo na vrata VLAN 110 – PC2 v VLAN 120 ga ne dobi. Čez trunk gre z oznako 110 do SW2, ta ga dostavi samo PC3.',
 pk:[['PC1>SW1>SW2>PC3','broadcast VLAN 110','ctl'],['PC1>SW1>PC2','','bad',.6]]},
{t:'Oznaka 802.1Q na trunku',p:`[[switchport mode trunk]]: vrata nosijo več VLAN-ov. Vsak okvir dobi **4-bajtno oznako** z ID VLAN-a, prejemno stikalo jo prebere in odstrani pred dostavo na access vrata.`,
 hi:['SW1','SW2'],pk:[['PC2>SW1>SW2>PC4','tag 120','data'],['PC1>SW1>SW2>PC3','tag 110','data',.6]],st:{'SW1|SW2':'110,120 označeno'}},
{t:'Native VLAN',p:`Okvirji **native VLAN-a** gredo čez trunk **brez oznake**. Privzeto je to VLAN 1 – zato ga premakneš na neuporabljen VLAN ([[switchport trunk native vlan 999]]), da napadalec ne more izkoristiti netagiranega prometa. Native mora biti enak na obeh straneh.`,
 hi:['SW1','SW2'],st:{'SW1|SW2':'native 999 (brez oznake)'}},
{t:'Samo potrebni VLAN-i',p:`[[switchport trunk allowed vlan 110,120,130,140]]: drugih VLAN-ov trunk ne prenaša. **Pazi**: brez »add« ukaz seznam zamenja; dodajaš z [[switchport trunk allowed vlan add 999]].`,
 st:{'SW1|SW2':'allowed 110,120'},pk:[['PC1>SW1>SW2','VLAN 130','bad']]}],
cmds:[
{c:'vlan 110',e:'Ustvari VLAN (na VTPv3 samo na primary strežniku).',s:0},
{c:'name Uporabniki',e:'Ime VLAN-a.',s:0},
{c:'switchport mode access',e:'Vrata v enem VLAN-u – za računalnike.',s:0},
{c:'switchport access vlan 110',e:'VLAN access vrat.',s:0},
{c:'switchport mode trunk',e:'Vrata nosijo več VLAN-ov z oznako 802.1Q.',s:2},
{c:'switchport trunk native vlan 999',e:'VLAN brez oznake na trunku – premakni z VLAN 1.',s:3},
{c:'switchport trunk allowed vlan 110,120,130,140',e:'Samo nujno potrebni VLAN-i (zamenja seznam!).',s:4},
{c:'switchport nonegotiate',e:'Izklopi DTP – trunk se ne pogaja.'},
{c:'show interfaces trunk',e:'Trunki, native VLAN, dovoljeni VLAN-i.',s:4}]});

/* ======================================================================= */
A({id:'vtp',short:'VTP v3',title:'VTP verzija 3',desc:'Primary strežnik, revizija, razširjanje VLAN-ov in MST na odjemalce.',ch:'vlan',
intro:'VTP razširja **seznam VLAN-ov** (ne vrat!) z enega stikala na vsa stikala v isti domeni. V verziji 3 sme spreminjati le **primary server**.',
topo:{w:720,h:330,nodes:[{id:'DSW-01',t:'l3',x:360,y:90,sub:'primary server',tb:[60,-60]},{id:'ASW-02',t:'sw',x:170,y:225,sub:'client',tb:[-70,52]},{id:'ASW-03',t:'sw',x:550,y:225,sub:'client',tb:[-70,52]}],
 links:[['DSW-01','ASW-02','trunk','Gi1/0/3','Gi1/0/1'],['DSW-01','ASW-03','trunk','Gi1/0/4','Gi1/0/1']]},
scenes:[
{t:'Domena, verzija, geslo',p:`Na vseh stikalih: [[vtp domain skills]], [[vtp version 3]], [[vtp password skills@123]]. Domena in geslo se morata ujemati (velike/male črke štejejo), sicer stikalo oglasov ne sprejme.`,
 hi:['DSW-01','ASW-02','ASW-03']},
{t:'Primary server',p:`DSW-01: [[vtp mode server]], nato v **privilegiranem** načinu [[vtp primary vlan]] (potrdiš z y). Odjemalca: [[vtp mode client]]. Samo primary sme ustvariti VLAN.`,
 hi:['DSW-01'],tb:{'DSW-01':['Mode: Server (primary)','Revision: 0'],'ASW-02':['Mode: Client','Revision: 0'],'ASW-03':['Mode: Client','Revision: 0']}},
{t:'Nov VLAN → oglas',p:'Na DSW-01 ustvariš VLAN 110. Revizija se poveča na 1 in DSW-01 pošlje **oglas** po vseh trunkih. Odjemalca vidita višjo revizijo in prevzameta seznam.',
 hi:['DSW-01'],pk:[['DSW-01>ASW-02','VTP rev 1: +110','upd'],['DSW-01>ASW-03','VTP rev 1: +110','upd']],tb:{'DSW-01':['VLAN 110 Uporabniki','Revision: 1'],'ASW-02':['VLAN 110 Uporabniki','Revision: 1'],'ASW-03':['VLAN 110 Uporabniki','Revision: 1']}},
{t:'Odjemalec ne sme',p:'Na ASW-02 poskusiš [[vlan 150]] – zavrnjeno, odjemalec ne spreminja. VTPv3 s primary zaščiti pred klasično nesrečo VTPv1/2: stikalo z višjo revizijo, ki ga nekdo priklopi, bi prej izbrisalo VLAN-e v vsem omrežju.',
 hi:['ASW-02'],pk:[['ASW-02>DSW-01','vlan 150','bad']]},
{t:'Tudi MST',p:`VTPv3 razširja tudi **MST regijo** ([[vtp mode server mst]], [[vtp primary mst]] na DSW-01, [[vtp mode client mst]] na ostalih). Regijo tako nastaviš samo enkrat.`,
 pk:[['DSW-01>ASW-02','MST regija','upd'],['DSW-01>ASW-03','MST regija','upd']]}],
cmds:[
{c:'vtp domain skills',e:'Ime domene (enako povsod, velike/male črke štejejo).',s:0},
{c:'vtp version 3',e:'Verzija 3 (domena mora biti nastavljena prej).',s:0},
{c:'vtp password skills@123',e:'Geslo domene.',s:0},
{c:'vtp mode server',e:'Stikalo lahko postane primary.',s:1},
{c:'vtp primary vlan',e:'(privilegirani način) to stikalo postane primary za VLAN-e.',s:1},
{c:'vtp mode client',e:'Sprejema seznam VLAN-ov, ne spreminja.',s:1},
{c:'vtp mode server mst',e:'Strežnik tudi za MST nastavitve.',s:4},
{c:'show vtp status',e:'Verzija, domena, način, revizija, Primary ID.',s:2}]});

/* ======================================================================= */
A({id:'stp',short:'STP in MST',title:'STP in MST – zakaj in kako se blokira zanka',desc:'Zanka in nevihta broadcastov, izbira vrha (BPDU), vloge vrat, izpad, MST instance, PortFast/BPDU Guard.',ch:'stp',
intro:'L2 okvirji nimajo TTL – v zanki krožijo v neskončnost. STP izbere **vrh drevesa** in blokira toliko vrat, da ni zanke, ob izpadu pa blokirana vrata odpre.',
topo:{w:720,h:380,nodes:[{id:'DSW-01',t:'l3',x:180,y:100,sub:'prioriteta 4096',subPos:'t',tb:[-170,62]},{id:'DSW-02',t:'l3',x:540,y:100,sub:'prioriteta 8192',subPos:'t',tb:[40,62]},{id:'ASW',t:'sw',x:360,y:290,sub:'prioriteta 32768',tb:[50,0]}],
 links:[['DSW-01','DSW-02','Po10'],['DSW-01','ASW','','Gi1/0/1','Gi1/0/1'],['DSW-02','ASW','','Gi1/0/2','Gi1/0/2']]},
scenes:[
{t:'Brez STP: nevihta',p:'Trikotnik stikal je zanka. ASW pošlje broadcast na obe povezavi, vsako stikalo ga pošlje naprej … okvirji krožijo in se množijo (**broadcast storm**) – omrežje v sekundah obstane.',
 pk:[['ASW>DSW-01>DSW-02>ASW>DSW-01','broadcast','bad'],['ASW>DSW-02>DSW-01>ASW>DSW-02','broadcast','bad',.3]]},
{t:'BPDU in volitve vrha',p:`Stikala si pošiljajo **BPDU** z Bridge ID = **prioriteta + MAC**. Najnižji Bridge ID zmaga in postane **vrh (root)**. DSW-01 ima prioriteto 4096 ([[spanning-tree mst 1 priority 4096]]) – zmaga ne glede na MAC. Ročna prioriteta = determinističen vrh (zahteva naloge).`,
 hi:['DSW-01'],pk:[['DSW-01>DSW-02','BPDU root=DSW-01','ctl'],['DSW-01>ASW','BPDU root=DSW-01','ctl'],['DSW-02>ASW','BPDU','ctl',.6]],tb:{'DSW-01':['Jaz sem ROOT'],'DSW-02':['Root: DSW-01'],ASW:['Root: DSW-01']}},
{t:'Vloge vrat',p:`- **Root port**: na vsakem stikalu (razen vrha) vrata z najcenejšo potjo do vrha.
- **Designated**: na vsaki povezavi ena vrata, ki pošiljajo proti spodaj.
- **Alternate (blokirana)**: ostala – ne prenašajo podatkov.

ASW ima root port proti DSW-01; vrata proti DSW-02 so blokirana. Zanke ni več.`,
 blk:[['ASW','DSW-02']],tb:{ASW:['Gi1/0/1 Root FWD','Gi1/0/2 Altn BLK'],'DSW-02':['Po10 Root FWD','Gi1/0/2 Desg FWD']},pk:[['ASW>DSW-01>DSW-02','podatki','data']]},
{t:'Izpad povezave',p:'Povezava ASW–DSW-01 pade. ASW ne dobiva več BPDU-jev po tej poti, blokirana vrata postanejo **root port** in preklopijo v forwarding. Z RSTP/MST traja to manj kot sekundo.',
 down:['DSW-01|ASW'],tb:{ASW:['Gi1/0/2 Root FWD']},pk:[['ASW>DSW-02>DSW-01','podatki','data']]},
{t:'MST: različen vrh po instancah',p:`MST združi VLAN-e v **instance**. Instanca 1 (VLAN 1, 110, 120) ima vrh DSW-01, instanca 2 (130, 140) vrh DSW-02. Vsaka instanca blokira **drugo** povezavo – obe povezavi ASW sta v uporabi (delitev bremena). Regija (ime, revizija, preslikava) mora biti povsod enaka.`,
 hi:['DSW-01','DSW-02'],tb:{'DSW-01':['MST1 ROOT (4096)','MST2 (8192)'],'DSW-02':['MST1 (8192)','MST2 ROOT (4096)'],ASW:['MST1: blk → DSW-02','MST2: blk → DSW-01']},pk:[['ASW>DSW-01','VLAN 110','data'],['ASW>DSW-02','VLAN 130','data',.4]]},
{t:'Zaščita robov',p:`**PortFast** na vratih proti računalnikom: takoj v forwarding (brez čakanja, ne sodelujejo v proposal/agreement). **BPDU Guard**: če na ta vrata pride BPDU (nekdo priklopi stikalo), gredo v err-disabled. **Root Guard** na DSW proti ASW: ASW ne more postati vrh.`,
 hi:['ASW']}],
cmds:[
{c:'spanning-tree mode mst',e:'Vklopi MST (802.1s).',s:4},
{c:'spanning-tree mst configuration',e:'Nastavitve regije: name, revision, instance … (uveljavijo se ob izhodu).',s:4},
{c:'instance 1 vlan 1,110,120',e:'VLAN-i v instanci 1.',s:4},
{c:'spanning-tree mst 1 priority 4096',e:'Prioriteta v instanci 1 (večkratnik 4096) – najnižja postane vrh.',s:1},
{c:'spanning-tree portfast',e:'Vrata proti računalniku takoj v forwarding.',s:5},
{c:'spanning-tree bpduguard enable',e:'BPDU na teh vratih → err-disabled.',s:5},
{c:'spanning-tree guard root',e:'Stikalo za temi vrati ne more postati vrh.',s:5},
{c:'show spanning-tree mst 1',e:'Vrh in vloge vrat v instanci 1.',s:2}]});

/* ======================================================================= */
A({id:'etherchannel',short:'EtherChannel',title:'EtherChannel (LACP)',desc:'Dve povezavi kot ena: LACP pogajanje, porazdelitev prometa, izpad člana.',ch:'etherchannel',
intro:'Brez EtherChannela STP od dveh vzporednih povezav eno blokira. EtherChannel ju združi v **eno logično povezavo** (Port-channel) – obe nosita promet, izpad ene ne prekine povezave.',
topo:{w:720,h:300,nodes:[{id:'ASW-02',t:'sw',x:170,y:170,tb:[-150,-150]},{id:'ASW-03',t:'sw',x:550,y:170,tb:[-40,-150]}],
 links:[['ASW-02','ASW-03','','Gi1/0/23–24','Gi1/0/23–24']]},
scenes:[
{t:'Dve povezavi, STP blokira',p:'Brez združevanja STP vidi dve poti med istima stikaloma – zanka – zato eno povezavo blokira. Polovica pasovne širine je neuporabljena.',
 blk:[['ASW-03','ASW-02']],st:{'ASW-02|ASW-03':'1 aktivna + 1 blokirana'}},
{t:'LACP pogajanje',p:`[[channel-group 10 mode active]] na obeh straneh (ali active–passive). Stikali si pošiljata **LACPDU** (s [[lacp rate fast]] vsako sekundo) in preverita, da so vsa vrata povezana z istim sosedom in imajo enake nastavitve. »on« ne preverja ničesar.`,
 pk:[['ASW-02>ASW-03','LACPDU','ctl'],['ASW-03>ASW-02','LACPDU','ctl',.5]],tb:{'ASW-02':['Gi1/0/23 (P) bundled','Gi1/0/24 (P) bundled'],'ASW-03':['Gi1/0/23 (P) bundled','Gi1/0/24 (P) bundled']}},
{t:'Ena logična povezava',p:'Nastane **Port-channel10**. STP ga vidi kot eno povezavo – nič blokiranja. Nastavitve trunka daš na Port-channel, prenesejo se na člane. Promet se porazdeli po **hash-u** (npr. izvorni/ciljni IP) – en tok gre vedno po isti povezavi.',
 st:{'ASW-02|ASW-03':'Po10 (SU) 2 Gb/s'},pk:[['ASW-02>ASW-03','tok A','data'],['ASW-02>ASW-03','tok B','data',.4],['ASW-03>ASW-02','tok C','data',.8]]},
{t:'Izpad člana',p:'Ena fizična povezava pade – Port-channel ostane up, promet teče po preostali. Ni preračunavanja STP, ni prekinitve.',
 st:{'ASW-02|ASW-03':'Po10 up (1 član)'},pk:[['ASW-02>ASW-03','promet','data']],tb:{'ASW-02':['Gi1/0/23 (P)','Gi1/0/24 (D) down']}}],
cmds:[
{c:'interface range GigabitEthernet1/0/23-24',e:'Obe vrata hkrati – nastavitve morajo biti enake.'},
{c:'shutdown',e:'Vrata ugasni, preden jih združiš (izogneš se err-disabled zaradi neskladja).'},
{c:'channel-group 10 mode active',e:'Dodaj v skupino 10 z LACP, to stikalo začne pogajanje.',s:1},
{c:'lacp rate fast',e:'LACPDU vsako sekundo (kjer je podprto).',s:1},
{c:'no shutdown',e:'Prižgi vrata – začne se pogajanje.',s:1},
{c:'interface Port-channel10',e:'Logična povezava – sem daš trunk in allowed VLAN-e.',s:2},
{c:'show etherchannel summary',e:'Po10(SU), člani (P) = v skupini; (I) = samostojno, (s) = suspendirano.',s:2}]});

/* ======================================================================= */
A({id:'intervlan',short:'Usmerjanje med VLAN-i',title:'Usmerjanje med VLAN-i (router-on-a-stick in SVI)',desc:'Pot paketa iz VLAN 100 v VLAN 200 prek podvmesnikov ali SVI na L3 stikalu.',ch:'pe',
intro:'Različni VLAN-i so različna omrežja – med njimi mora usmerjati L3 naprava. Pri **router-on-a-stick** ima usmerjevalnik eno fizično povezavo (trunk) in za vsak VLAN **podvmesnik**.',
topo:{w:720,h:396,nodes:[{id:'R1',t:'r',x:360,y:80,sub:['Gi0/0/1.100 10.10.100.1','Gi0/0/1.200 10.20.200.1'],subPos:'l',tb:[60,-50]},{id:'SW',t:'sw',x:360,y:220,tb:[60,-20]},{id:'PC1',t:'pc',x:180,y:330,sub:['VLAN 100','10.10.100.10']},{id:'PC2',t:'pc',x:540,y:330,sub:['VLAN 200','10.20.200.10']}],
 links:[['R1','SW','trunk','Gi0/0/1','Gi1/0/2'],['SW','PC1','access 100','Gi1/0/10',''],['SW','PC2','access 200','Gi1/0/11','']]},
scenes:[
{t:'Podvmesnik za vsak VLAN',p:`[[interface GigabitEthernet0/0/1.100]] → [[encapsulation dot1Q 100]] → [[ip address 10.10.100.1 255.255.255.0]]. Podvmesnik sprejema okvirje z oznako 100 in je prehod za VLAN 100. Fizični vmesnik mora biti prižgan in nima naslova.`,
 hi:['R1'],tb:{R1:['.100 dot1Q 100 10.10.100.1','.200 dot1Q 200 10.20.200.1']}},
{t:'PC1 → prehod',p:'PC1 pošlje paket za PC2 svojemu prehodu 10.10.100.1. Stikalo ga čez trunk pošlje **z oznako 100** – usmerjevalnik ga sprejme na podvmesniku .100.',
 pk:[['PC1>SW>R1','tag 100','data']],st:{'R1|SW':'↑ tag 100'}},
{t:'Usmerjanje in nazaj dol',p:'Usmerjevalnik vidi cilj 10.20.200.10 v neposrednem omrežju podvmesnika .200, paket pošlje nazaj po istem kablu **z oznako 200**. Stikalo ga dostavi PC2 (brez oznake).',
 pk:[['R1>SW>PC2','tag 200','data']],st:{'R1|SW':'↓ tag 200'}},
{t:'Isto na L3 stikalu (SVI)',p:`Na L3 stikalu namesto podvmesnikov ustvariš **SVI**: [[interface Vlan100]] z naslovom prehoda, [[ip routing]] vklopi usmerjanje. Paket se usmeri znotraj stikala – brez poti do usmerjevalnika in nazaj. Tako delujeta DSW-01/02 v CL.`,
 hi:['SW'],tb:{SW:['ip routing','Vlan100 10.10.100.1','Vlan200 10.20.200.1']},pk:[['PC1>SW>PC2','usmerjeno v SW','data']]}],
cmds:[
{c:'interface GigabitEthernet0/0/1',e:'Fizični vmesnik proti stikalu.'},
{c:'no shutdown',e:'Prižgi ga – brez tega so vsi podvmesniki down.',s:0},
{c:'interface GigabitEthernet0/0/1.100',e:'Podvmesnik (številka je samo ime).',s:0},
{c:'encapsulation dot1Q 100',e:'Ta podvmesnik obdeluje okvirje VLAN 100.',s:1},
{c:'ip address 10.10.100.1 255.255.255.0',e:'Prehod za VLAN 100.',s:2},
{c:'ip routing',e:'(L3 stikalo) vklopi usmerjanje.',s:3},
{c:'interface Vlan100',e:'(L3 stikalo) SVI – prehod za VLAN 100.',s:3}]});

/* ======================================================================= */
A({id:'hsrp',short:'HSRP',title:'HSRP – vedno dosegljiv privzeti prehod',desc:'Navidezni IP in MAC, aktiven in rezervni, izpad, preempt, MD5.',ch:'l3',
intro:'Računalnik ima nastavljen **en** prehod. Če ta odpove, ostane brez povezave. HSRP naredi **navidezni prehod** (IP in MAC), ki ga drži eno od dveh stikal – ob izpadu ga prevzame drugo.',
topo:{w:720,h:380,nodes:[{id:'DSW-01',t:'l3',x:200,y:90,sub:['Vlan110 10.1.10.2','pri 110'],subPos:'t',tb:[-180,50]},{id:'DSW-02',t:'l3',x:520,y:90,sub:['Vlan110 10.1.10.3','pri 100'],subPos:'t',tb:[40,50]},{id:'ASW',t:'sw',x:360,y:220},{id:'PC',t:'pc',x:360,y:330,sub:['10.1.10.21','prehod 10.1.10.1'],subPos:'r'}],
 links:[['DSW-01','DSW-02','Po10'],['DSW-01','ASW','','Gi1/0/3','Gi1/0/1'],['DSW-02','ASW','','Gi1/0/3','Gi1/0/2'],['ASW','PC','VLAN 110 · 10.1.10.0/24','Gi1/0/10','']]},
scenes:[
{t:'Navidezni prehod',p:`Obe stikali imata svoj naslov (.2 in .3) in [[standby 110 ip 10.1.10.1]] – navidezni naslov, ki ga ima PC za prehod. Z [[standby version 2]] je navidezni MAC 0000.0c9f.f06e (skupina 110).`,
 hi:['DSW-01','DSW-02'],tb:{'DSW-01':['VIP 10.1.10.1','MAC 0000.0c9f.f06e'],'DSW-02':['VIP 10.1.10.1','MAC 0000.0c9f.f06e']}},
{t:'Hello in volitve',p:'Stikali si vsake 3 s pošiljata HSRP Hello (224.0.0.102). Višja **prioriteta** postane **Active** (110 > 100), druga **Standby**. Active odgovarja na ARP za .1 in usmerja promet.',
 pk:[['DSW-01>DSW-02','Hello pri 110','hello'],['DSW-02>DSW-01','Hello pri 100','hello',.5]],tb:{'DSW-01':['Active'],'DSW-02':['Standby']},hi:['DSW-01']},
{t:'Promet gre prek aktivnega',p:'PC pošlje paket na navidezni MAC – dobi ga DSW-01 (Active).',
 pk:[['PC>ASW>DSW-01','→ prehod .1','data']],tb:{'DSW-01':['Active'],'DSW-02':['Standby']}},
{t:'Izpad aktivnega',p:'DSW-01 odpove. DSW-02 po **hold time** (10 s) ne dobi Hello in postane Active – prevzame navidezni IP in MAC. PC ne opazi ničesar, prehod je isti.',
 down:['DSW-01|ASW','DSW-01|DSW-02'],tb:{'DSW-02':['Active (prevzel)']},pk:[['PC>ASW>DSW-02','→ prehod .1','data']],hi:['DSW-02']},
{t:'Preempt: vrnitev',p:`DSW-01 se vrne. Brez [[standby 110 preempt]] ostane Standby, čeprav ima višjo prioriteto. S preempt ponovno prevzame vlogo Active – »povrnitev prvotnega stanja« iz naloge.`,
 pk:[['DSW-01>DSW-02','Hello pri 110 (preempt)','hello']],tb:{'DSW-01':['Active (preempt)'],'DSW-02':['Standby']},hi:['DSW-01']},
{t:'MD5 avtentikacija',p:`[[standby 110 authentication md5 key-string Skills@2027]]: Hello je podpisan. Naprava brez pravilnega ključa ne more ukrasti prehoda. Ključ, skupina in verzija morajo biti enaki na obeh – sicer »Standby unknown« (oba Active).`,
 pk:[['DSW-01>DSW-02','Hello + MD5','hello']]}],
cmds:[
{c:'standby version 2',e:'HSRPv2: skupine 0–4095, MAC 0000.0c9f.fXXX.',s:0},
{c:'standby 110 ip 10.1.10.1',e:'Navidezni naslov skupine 110 – privzeti prehod računalnikov.',s:0},
{c:'standby 110 priority 110',e:'Višja prioriteta postane Active (privzeto 100).',s:1},
{c:'standby 110 preempt',e:'Ob vrnitvi prevzame vlogo Active nazaj.',s:4},
{c:'standby 110 authentication md5 key-string Skills@2027',e:'Podpisani Hello paketi.',s:5},
{c:'show standby brief',e:'Skupina, prioriteta, Active/Standby, navidezni IP.',s:1}]});

/* ======================================================================= */
A({id:'vrrp',short:'VRRP',title:'VRRP – nelastniški navidezni prehod',desc:'Master in backup, oglasi vsako sekundo, navidezni MAC, privzeti preempt, lastnik naslova, MD5, VRRPv3.',ch:'l3',
intro:'VRRP dela isto kot HSRP – dve napravi si delita **navidezni prehod** – a je **odprt standard** (RFC 5798), zato ga naloga zahteva, ko piše »nelastniški protokol«. Razlike so v imenih in privzetih vrednostih.',
topo:{w:720,h:380,nodes:[{id:'RTR-HQ-01',t:'r',x:200,y:90,sub:['10.1.250.2','pri 110'],subPos:'t',tb:[-180,50]},{id:'RTR-HQ-02',t:'r',x:520,y:90,sub:['10.1.250.3','pri 100'],subPos:'t',tb:[40,50]},{id:'SW',t:'sw',x:360,y:220},{id:'SRV',t:'srv',x:360,y:312,sub:['10.1.250.10','prehod 10.1.250.1'],subPos:'r'}],
 links:[['RTR-HQ-01','SW','','Gi0/0/2.250','Gi1/0/1'],['RTR-HQ-02','SW','','Gi0/0/2.250','Gi1/0/2'],['SW','SRV','VLAN 250 · 10.1.250.0/24','Gi1/0/10','']]},
scenes:[
{t:'Navidezni usmerjevalnik',p:`Na obeh usmerjevalnikih je na podvmesniku VLAN 250 [[vrrp 250 ip 10.1.250.1]]. Skupina 250 in naslov .1 tvorita **navidezni usmerjevalnik**. Njegov MAC je **0000.5e00.01XX**, kjer je XX številka skupine v šestnajstiškem (250 = fa) → 0000.5e00.01fa. Zato ima VRRP največ 255 skupin.`,
 hi:['RTR-HQ-01','RTR-HQ-02'],tb:{'RTR-HQ-01':['VIP 10.1.250.1','MAC 0000.5e00.01fa'],'RTR-HQ-02':['VIP 10.1.250.1','MAC 0000.5e00.01fa']}},
{t:'Master in backup',p:`Višja prioriteta postane **Master** (HSRP: Active), druga **Backup** (HSRP: Standby). [[vrrp 250 priority 110]] na RTR-HQ-01; privzeto je 100. Ob enaki prioriteti zmaga višji IP naslov vmesnika.`,
 hi:['RTR-HQ-01'],tb:{'RTR-HQ-01':['Master (pri 110)'],'RTR-HQ-02':['Backup (pri 100)']}},
{t:'Oglasi samo od Mastra',p:'Pri HSRP pošiljata Hello oba. Pri VRRP **samo Master** vsako sekundo pošlje **Advertisement** na 224.0.0.18 (IP protokol 112). Backup samo posluša.',
 pk:[['RTR-HQ-01>SW>RTR-HQ-02','Advertisement (1 s)','hello'],['RTR-HQ-01>SW>RTR-HQ-02','Advertisement','hello',2.4]],tb:{'RTR-HQ-01':['Master'],'RTR-HQ-02':['Backup – posluša']}},
{t:'Promet gre prek Mastra',p:'Strežnik pošlje ARP za 10.1.250.1 – odgovori Master z navideznim MAC. Promet gre prek RTR-HQ-01.',
 pk:[['SRV>SW>RTR-HQ-01','→ prehod .1','data']],tb:{'RTR-HQ-01':['Master'],'RTR-HQ-02':['Backup']}},
{t:'Izpad Mastra',p:'RTR-HQ-01 odpove. Backup tri intervale (≈ 3 s, **master down interval**) ne dobi oglasa in postane Master. Prevzame navidezni IP in MAC – strežnik ne opazi spremembe.',
 down:['RTR-HQ-01|SW'],pk:[['RTR-HQ-02>SW','Advertisement','hello'],['SRV>SW>RTR-HQ-02','→ prehod .1','data',1.4]],tb:{'RTR-HQ-02':['Master (prevzel)']},hi:['RTR-HQ-02']},
{t:'Preempt je privzeto vklopljen',p:`RTR-HQ-01 se vrne z višjo prioriteto in **sam** spet postane Master – pri VRRP je preempt privzeto vklopljen (pri HSRP ga moraš nastaviti s [[standby 110 preempt]]). Izklop: [[no vrrp 250 preempt]].`,
 pk:[['RTR-HQ-01>SW>RTR-HQ-02','Advertisement pri 110','hello']],tb:{'RTR-HQ-01':['Master (preempt)'],'RTR-HQ-02':['Backup']},hi:['RTR-HQ-01']},
{t:'Lastnik naslova',p:'Posebnost VRRP: navidezni naslov je lahko **pravi naslov vmesnika** (npr. .2 na RTR-HQ-01). Ta naprava je **lastnik** (owner), ima prioriteto 255 in je vedno Master. V nalogi običajno uporabiš ločen naslov .1, kot pri HSRP.',
 tb:{'RTR-HQ-01':['owner: pri 255'],'RTR-HQ-02':['Backup']}},
{t:'MD5 in VRRPv3',p:`[[vrrp 250 authentication md5 key-string Skills@2027]] podpiše oglase – ključ mora biti enak na obeh. Na IOS-XE z [[fhrp version vrrp v3]] je sintaksa drugačna: [[vrrp 250 address-family ipv4]], v njem [[address 10.1.250.1 primary]] in [[priority 110]]. Preveri z [[show vrrp brief]].`,
 pk:[['RTR-HQ-01>SW>RTR-HQ-02','Advertisement + MD5','hello']],tb:{'RTR-HQ-01':['Gi0/0/2.250 grp 250','pri 110 Master'],'RTR-HQ-02':['grp 250 pri 100','Backup']}}],
cmds:[
{c:'vrrp 250 ip 10.1.250.1',e:'Navidezni naslov skupine 250 – privzeti prehod naprav v VLAN 250.',s:0},
{c:'vrrp 250 priority 110',e:'Višja prioriteta postane Master (privzeto 100).',s:1},
{c:'vrrp 250 authentication md5 key-string Skills@2027',e:'Podpisani oglasi – enak ključ na obeh.',s:7},
{c:'no vrrp 250 preempt',e:'Izklopi preempt (privzeto je vklopljen).',s:5},
{c:'fhrp version vrrp v3',e:'(IOS-XE, globalno) preklop na VRRPv3 – nova sintaksa.',s:7},
{c:'vrrp 250 address-family ipv4',e:'(VRRPv3) odpre skupino za IPv4 …',s:7},
{c:'address 10.1.250.1 primary',e:'… in v njej navidezni naslov.',s:7},
{c:'show vrrp brief',e:'Skupina, prioriteta, Master/Backup, navidezni naslov.',s:1}]});

/* ======================================================================= */
A({id:'nat',short:'NAT in PAT',title:'NAT in PAT',desc:'Inside/outside, prevajalna tabela z vrati, povratni promet, statični NAT za strežnik.',ch:'rob',
intro:'Zasebni naslovi (10.x, 172.16–31.x, 192.168.x) se v internetu ne usmerjajo. Robni usmerjevalnik jih ob izhodu **prevede v javni naslov** in si zapomni, komu pripada odgovor.',
topo:{w:720,h:340,nodes:[{id:'PC1',t:'pc',x:90,y:140,sub:'10.1.10.20'},{id:'PC2',t:'pc',x:90,y:290,sub:'10.1.10.21'},{id:'SW',t:'sw',x:210,y:215},{id:'HQ',t:'r',x:425,y:215,sub:'203.0.113.2',tb:[-110,-200]},{id:'NET',t:'cloud',x:660,y:215,sub:'8.8.8.8'}],
 links:[['PC1','SW','','','Gi1/0/10'],['PC2','SW','','','Gi1/0/11'],['SW','HQ','inside · 10.1.10.0/24','Gi1/0/1','Gi0/0/0 .1'],['HQ','NET','outside · 203.0.113.0/30','Gi0/1/0 .2','']]},
scenes:[
{t:'Inside in outside',p:`[[ip nat inside]] na vmesnikih proti notranjosti, [[ip nat outside]] proti ponudniku. Prevajanje se zgodi, ko gre paket z inside na outside vmesnik. ACL ([[permit 10.0.0.0 0.255.255.255]]) določi, katere naslove prevajaš.`,
 hi:['HQ']},
{t:'PAT: prevod z vrati',p:`[[ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload]]. PC1 (10.1.10.20:51000) gre v internet – HQ zamenja izvor v **203.0.113.2:51000** in vpis shrani v prevajalno tabelo.`,
 pk:[['PC1>SW>HQ','10.1.10.20:51000','data'],['HQ>NET','203.0.113.2:51000','data',1.2]],tb:{HQ:['inside local → inside global','10.1.10.20:51000 → .2:51000']}},
{t:'Več računalnikov, en naslov',p:'PC2 gre ven sočasno. Dobi isti javni naslov, a **druga vrata** (overload = PAT). Po vratih HQ loči, čigav je odgovor.',
 pk:[['PC2>SW>HQ','10.1.10.21:51000','data'],['HQ>NET','203.0.113.2:51001','data',1.2]],tb:{HQ:['10.1.10.20:51000 → .2:51000','10.1.10.21:51000 → .2:51001']}},
{t:'Odgovor nazaj',p:'Odgovor pride na 203.0.113.2:51001. HQ v tabeli najde vpis in ga prevede nazaj v 10.1.10.21:51000 → PC2.',
 pk:[['NET>HQ','→ .2:51001','data'],['HQ>SW>PC2','→ 10.1.10.21','data',1.2]],tb:{HQ:['10.1.10.20:51000 → .2:51000','10.1.10.21:51000 → .2:51001']}},
{t:'Promet od zunaj',p:`Brez vpisa v tabeli povezava od zunaj ne more začeti – ni znano, komu jo dati. Za strežnik zato **statični NAT**: [[ip nat inside source static 10.1.250.10 198.51.100.2]] – javni naslov je stalno preslikan na notranjega.`,
 pk:[['NET>HQ','→ .2:443 (ni vpisa)','bad']]}],
cmds:[
{c:'ip nat inside',e:'(vmesnik proti notranjosti) notranja stran.',s:0},
{c:'ip nat outside',e:'(vmesnik proti ponudniku) zunanja stran.',s:0},
{c:'ip access-list standard NAT-LAN',e:'ACL, ki izbere notranje naslove za prevajanje.',s:0},
{c:'permit 10.0.0.0 0.255.255.255',e:'Prevajaj vse 10.x naslove.',s:0},
{c:'ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload',e:'PAT: naslove iz ACL prevedi v naslov vmesnika, overload = različna vrata.',s:1},
{c:'ip nat inside source static 10.1.250.10 198.51.100.2',e:'Statični NAT – omogoča povezave od zunaj.',s:4},
{c:'show ip nat translations',e:'Prevajalna tabela (inside local ↔ inside global).',s:3}]});

/* ======================================================================= */
A({id:'acl',short:'ACL',title:'ACL – vrstni red, smer in mesto',desc:'Preverjanje od zgoraj navzdol, prvi zadetek, implicitni deny, standardni vs razširjeni, in/out.',ch:'varnost',
intro:'ACL je seznam pravil permit/deny. Usmerjevalnik paket primerja **od zgoraj navzdol**, uporabi **prvo** ujemajoče pravilo in ostala preskoči. Na koncu je nevidni **deny any**.',
topo:{w:720,h:340,nodes:[{id:'PC-G',t:'pc',x:90,y:110,sub:'Gosti 10.1.20.10'},{id:'PC-U',t:'pc',x:90,y:280,sub:'Uporabniki 10.1.10.10'},{id:'R1',t:'r',x:340,y:205,tb:[-130,-195]},{id:'SRV',t:'srv',x:610,y:205,sub:'10.1.250.10'}],
 links:[['PC-G','R1','10.1.20.0/24','','Gi0/0 .1'],['PC-U','R1','10.1.10.0/24','','Gi0/1 .1'],['R1','SRV','10.1.250.0/24','Gi0/2 .1','']]},
scenes:[
{t:'Pravila po vrsti',p:`Razširjen ACL na Gi0/0 (vhod od gostov):

1. [[deny tcp 10.1.20.0 0.0.0.255 host 10.1.250.10 eq 22]]
2. [[permit ip any any]]

Paket preveri pravilo 1, če se ne ujema, pravilo 2 …`,
 hi:['R1'],tb:{R1:['ACL GOSTI (in, Gi0/0):','10 deny tcp gosti→SRV :22','20 permit ip any any','(deny any – nevidno)']}},
{t:'Prvi zadetek odloči',p:'Gost poskusi SSH na strežnik: ujema se pravilo 10 → **deny**. Pravilo 20 se ne preveri. Gost lahko odpre spletno stran na strežniku: pravilo 10 se ne ujema (vrata 443), pravilo 20 → permit.',
 pk:[['PC-G>R1','SSH :22','bad'],['PC-G>R1>SRV','HTTPS :443','data',1.2]]},
{t:'Vrstni red šteje',p:'Če bi bil [[permit ip any any]] **prvi**, bi se ujemal z vsem – deny nikoli ne bi prišel na vrsto. Zato najprej ožja pravila, nato širša.',
 tb:{R1:['10 permit ip any any  ← vse','20 deny … (nikoli)']},pk:[['PC-G>R1>SRV','SSH :22 (spuščen!)','data']]},
{t:'Implicitni deny',p:'ACL samo z [[deny …]] brez permit zavrne **ves** promet – na koncu je vedno nevidni deny any. Pogosta napaka: po vklopu ACL-ja »nič več ne dela«.',
 tb:{R1:['10 deny tcp gosti→SRV :22','(deny any)']},pk:[['PC-G>R1','HTTPS','bad']]},
{t:'Kje in v katero smer',p:`- **Razširjen** ACL (izvor, cilj, protokol, vrata) postavi **blizu izvora** – nepotreben promet se zavrže takoj.
- **Standardni** (samo izvor) **blizu cilja** – sicer bi blokiral izvor povsod.
- [[ip access-group IME in]] preverja promet, ki pride na vmesnik, **out** tistega, ki odide.
- [[access-class IME in]] na [[line vty]] omeji, kdo se sme prijaviti na napravo (SSH).`,
 hi:['R1']}],
cmds:[
{c:'ip access-list extended GOSTI',e:'Poimenovan razširjen ACL.',s:0},
{c:'deny tcp 10.1.20.0 0.0.0.255 host 10.1.250.10 eq 22',e:'Prepovej SSH iz omrežja gostov na strežnik.',s:1},
{c:'permit ip any any',e:'Dovoli vse ostalo – brez tega implicitni deny zavrne vse.',s:3},
{c:'interface GigabitEthernet0/0',e:'Vmesnik proti gostom (blizu izvora).'},
{c:'ip access-group GOSTI in',e:'ACL za promet, ki pride na vmesnik.',s:4},
{c:'access-list 10 permit 10.1.30.0 0.0.0.255',e:'Oštevilčen standardni ACL (1–99) – samo izvor.'},
{c:'show access-lists',e:'Pravila in števci zadetkov – vidiš, katero pravilo se uporablja.',s:1}]});

/* ======================================================================= */
A({id:'dhcp',short:'DHCP',title:'DHCP: DORA, relay in snooping',desc:'Kako računalnik dobi naslov, ip helper-address čez usmerjevalnik, zaščita pred lažnim strežnikom.',ch:'pe',
intro:'Računalnik brez naslova ne ve ničesar – niti, kje je strežnik. Zato začne z **broadcastom**. Broadcast ne gre čez usmerjevalnik, zato je za oddaljen strežnik potreben **relay**.',
topo:{w:720,h:360,nodes:[{id:'PC',t:'pc',x:90,y:250,sub:'0.0.0.0 → ?'},{id:'ASW',t:'sw',x:250,y:250,sub:'snooping'},{id:'DSW',t:'l3',x:430,y:250,sub:['Vlan110 10.1.10.1','helper 10.1.250.10'],tb:[-90,-200]},{id:'SRV',t:'srv',x:630,y:250,sub:'DHCP 10.1.250.10',tb:[-170,-200]},{id:'ROGUE',t:'pc',x:250,y:100,sub:'lažni DHCP'}],
 links:[['PC','ASW','untrusted','','Gi1/0/10'],['ASW','DSW','trusted','Gi1/0/1','Gi1/0/3'],['DSW','SRV','VLAN 250','Vlan250 .1',''],['ROGUE','ASW','untrusted','','Gi1/0/12']]},
scenes:[
{t:'Discover (broadcast)',p:'PC nima naslova in pošlje **DHCP Discover** na 255.255.255.255. Stikalo ga razširi po VLAN-u. Usmerjevalnik (DSW) broadcasta ne posreduje naprej – strežnik je v drugem omrežju in ga ne bi dobil.',
 pk:[['PC>ASW>DSW','Discover (broadcast)','ctl']]},
{t:'Relay: ip helper-address',p:`Na prehodu VLAN-a: [[ip helper-address 10.1.250.10]]. DSW Discover sprejme in ga kot **unicast** pošlje strežniku, v paket vpiše svoj naslov (giaddr 10.1.10.1) – po njem strežnik ve, iz katerega omrežja (bazena) naj da naslov.`,
 hi:['DSW'],pk:[['PC>ASW>DSW','Discover','ctl'],['DSW>SRV','Discover (unicast, giaddr .1)','ctl',2.2]]},
{t:'Offer, Request, Ack',p:'Strežnik ponudi naslov (**Offer**), PC ga zahteva (**Request**), strežnik potrdi (**Ack**) – DORA. PC dobi naslov, masko, prehod in DNS za čas najema.',
 pk:[['SRV>DSW>ASW>PC','Offer 10.1.10.50','ctl'],['PC>ASW>DSW>SRV','Request','ctl',3.4],['SRV>DSW>ASW>PC','Ack','ctl',6.8]],tb:{SRV:['Najem: 10.1.10.50','prehod 10.1.10.1, DNS …']}},
{t:'Lažni DHCP strežnik',p:'Nekdo priklopi svoj DHCP (npr. domači usmerjevalnik). Brez zaščite bi PC lahko dobil napačen prehod – ves promet skozi napadalca.',
 pk:[['ROGUE>ASW>PC','Offer prehod=napadalec','bad']]},
{t:'DHCP snooping',p:`[[ip dhcp snooping]] + [[ip dhcp snooping vlan 110,120]]. Odgovori strežnika (Offer, Ack) so dovoljeni samo na **trusted** vratih ([[ip dhcp snooping trust]] na uplinku proti DSW). Offer z nezaupanja vrednih vrat stikalo zavrže. Za relay izklopi opcijo 82: [[no ip dhcp snooping information option]].`,
 hi:['ASW'],pk:[['ROGUE>ASW','Offer','bad'],['SRV>DSW>ASW>PC','Offer (trusted)','ctl',.6]]}],
cmds:[
{c:'ip dhcp excluded-address 10.10.100.1 10.10.100.10',e:'(DHCP na usmerjevalniku) teh naslovov ne deli.'},
{c:'ip dhcp pool PE-100',e:'Bazen naslovov za eno omrežje.'},
{c:'network 10.10.100.0 255.255.255.0',e:'(v bazenu) omrežje, iz katerega deli naslove.'},
{c:'default-router 10.10.100.1',e:'(v bazenu) prehod, ki ga dobi odjemalec.',s:2},
{c:'ip helper-address 10.1.250.10',e:'(na prehodu VLAN-a) broadcast DHCP pošlje kot unicast oddaljenemu strežniku.',s:1},
{c:'ip dhcp snooping',e:'Vklopi zaščito pred lažnimi strežniki.',s:4},
{c:'ip dhcp snooping trust',e:'(uplink) od tu so DHCP odgovori dovoljeni.',s:4},
{c:'show ip dhcp binding',e:'Oddani naslovi (na DHCP strežniku – usmerjevalniku).',s:2}]});

/* ======================================================================= */
A({id:'snooping',short:'DHCP snooping',title:'DHCP snooping podrobno: vrata, vezave, opcija 82, DAI',desc:'Zaupanja vredna vrata, tabela vezav, zakaj opcija 82 pokvari relay, omejitev DHCP zahtev, ARP inspekcija.',ch:'varnost',
intro:'DHCP snooping je **filter na dostopnem stikalu**. Stikalo bere DHCP pakete, ki gredo skozi, in odloča: od kod smejo priti odgovori strežnika, kdo je dobil kateri naslov (tabela vezav) in koliko DHCP prometa so vrata lahko poslala. Na to tabelo se nato oprejo še DAI in IP Source Guard.',
topo:{w:720,h:380,nodes:[{id:'PC',t:'pc',x:100,y:290,sub:'10.1.10.50'},{id:'NAPADALEC',t:'pc',x:100,y:100},{id:'ASW',t:'sw',x:330,y:200,sub:'snooping',tb:[-110,62]},{id:'DSW',t:'l3',x:530,y:200,sub:['Vlan110 10.1.10.1','relay (helper)'],subPos:'r',tb:[-10,-150]},{id:'SRV',t:'srv',x:650,y:320,sub:'DHCP 10.1.250.10'}],
 links:[['PC','ASW','untrusted','','Gi1/0/10'],['NAPADALEC','ASW','untrusted','','Gi1/0/12'],['ASW','DSW','trusted','Gi1/0/1','Gi1/0/3'],['DSW','SRV','','Vlan250 .1','']]},
scenes:[
{t:'Vrata: trusted in untrusted',p:`Po [[ip dhcp snooping]] in [[ip dhcp snooping vlan 110,120]] so **vsa vrata nezaupanja vredna**. Zaupanja vredna so samo tista, kjer je [[ip dhcp snooping trust]] – uplinki proti relayu/strežniku.
- Na untrusted vratih stikalo **prepusti** sporočila odjemalca (DISCOVER, REQUEST, RELEASE).
- **Zavrže** sporočila strežnika (OFFER, ACK, NAK) – te lahko pridejo samo s trusted vrat.`,
 hi:['ASW'],tb:{ASW:['Gi1/0/1     trusted','Gi1/0/10-13 untrusted']}},
{t:'Lažni strežnik je zavrnjen',p:'Napadalec (ali domači usmerjevalnik, priklopljen v vtičnico) odgovori z OFFER, v katerem je kot prehod sam. Ker pride z untrusted vrat, ga stikalo zavrže – računalnik dobi samo pravi odgovor s trusted uplinka.',
 pk:[['PC>ASW>DSW','DISCOVER','ctl'],['NAPADALEC>ASW','OFFER (lažni)','bad',.4],['DSW>ASW>PC','OFFER (pravi)','ctl',2.4]],tb:{ASW:['zavrženo: OFFER z Gi1/0/12']}},
{t:'Tabela vezav (binding)',p:'Ko gre skozi stikalo ACK pravega strežnika, si stikalo zapiše **vezavo**: MAC odjemalca, dodeljen IP, čas najema, VLAN in vrata. To vidiš s [[show ip dhcp snooping binding]]. Tabela je osnova za DAI in IP Source Guard.',
 pk:[['PC>ASW>DSW','REQUEST','ctl'],['DSW>ASW>PC','ACK 10.1.10.50','ctl',2.2]],tb:{ASW:['MAC            IP          VLAN Vrata','5254.0012.3456 10.1.10.50  110  Gi1/0/10']}},
{t:'Opcija 82 pokvari relay',p:`Privzeto stikalo v vsako zahtevo vstavi **opcijo 82** (na katerem stikalu in vratih je odjemalec) z giaddr 0.0.0.0. Relay na DSW tak paket zavrže (ali ga strežnik, npr. Windows, ne sprejme) – **nihče ne dobi naslova**. Ker je strežnik za relayem: [[no ip dhcp snooping information option]].`,
 pk:[['PC>ASW>DSW','DISCOVER + opcija 82','bad']],tb:{DSW:['zavrženo: giaddr 0.0.0.0','+ opcija 82']}},
{t:'Izčrpanje bazena (starvation)',p:`Napadalec pošilja na stotine DISCOVER z izmišljenimi MAC naslovi in porabi ves bazen. [[ip dhcp snooping limit rate 15]] na uporabniških vratih: več kot 15 DHCP paketov/s → vrata gredo v **err-disabled**. Z [[errdisable recovery cause dhcp-rate-limit]] se po intervalu spet vključijo.`,
 down:['NAPADALEC|ASW'],pk:[['NAPADALEC>ASW','DISCOVER ×100','bad'],['NAPADALEC>ASW','DISCOVER','bad',.3],['NAPADALEC>ASW','DISCOVER','bad',.6]],tb:{ASW:['Gi1/0/12 err-disabled','dhcp-rate-limit']}},
{t:'DAI uporablja tabelo vezav',p:`Napadalec pošlje ARP »10.1.10.1 (prehod) je na mojem MAC« in bi tako prestregel promet. Z [[ip arp inspection vlan 110,120]] stikalo vsak ARP na untrusted vratih primerja s tabelo vezav: tega para MAC–IP ni → ARP zavrže. Uplinki dobijo [[ip arp inspection trust]].`,
 pk:[['NAPADALEC>ASW','ARP: .1 = napadalec','bad'],['PC>ASW>DSW','ARP (ustreza vezavi)','data',1]],tb:{ASW:['5254.0012.3456 10.1.10.50 ✓','napadalec 10.1.10.1 ✗ ni vezave']}},
{t:'Pasti in preverjanje',p:`- Snooping mora biti vklopljen **globalno in za VLAN** – samo eno od obojega ne naredi ničesar.
- Brez trust na uplinku **nihče** ne dobi naslova (vsi odgovori strežnika pridejo z uplinka).
- Na stikalu z relayem/strežnikom za njim: [[no ip dhcp snooping information option]].
- DAI zavrže ARP naprav s **statičnim** IP (niso v tabeli vezav) – tiste potrebujejo ARP ACL ali trusted vrata.
- Preveri: [[show ip dhcp snooping]] (VLAN-i, trusted vrata, opcija 82) in [[show ip dhcp snooping binding]].`,
 tb:{ASW:['DHCP snooping is enabled','VLANs: 110,120','Insertion of option 82 is disabled','Gi1/0/1  yes (trusted)']}}],
cmds:[
{c:'ip dhcp snooping',e:'Globalno vklopi DHCP snooping.',s:0},
{c:'ip dhcp snooping vlan 110,120',e:'Snooping deluje v teh VLAN-ih.',s:0},
{c:'ip dhcp snooping trust',e:'(uplink) od tu so dovoljeni odgovori strežnika.',s:1},
{c:'no ip dhcp snooping information option',e:'Ne vstavljaj opcije 82 – nujno, ko je strežnik za relayem.',s:3},
{c:'ip dhcp snooping limit rate 15',e:'(uporabniška vrata) največ 15 DHCP paketov/s.',s:4},
{c:'errdisable recovery cause dhcp-rate-limit',e:'Samodejni vklop vrat po prekoračitvi.',s:4},
{c:'ip arp inspection vlan 110,120',e:'DAI: ARP mora ustrezati vezavi.',s:5},
{c:'ip arp inspection trust',e:'(uplink) ARP se ne preverja.',s:5},
{c:'show ip dhcp snooping binding',e:'Tabela vezav MAC–IP–VLAN–vrata.',s:2},
{c:'show ip dhcp snooping',e:'Stanje: VLAN-i, trusted vrata, opcija 82.',s:6}]});

/* ======================================================================= */
A({id:'gre',short:'GRE in IPsec',title:'GRE tunel z IPsec (IKEv2)',desc:'Zapakiran paket, zunanji in notranji naslovi, multicast čez tunel, šifriranje in vzpostavitev IKEv2.',ch:'wan',
intro:'Ponudnik pozna samo javne naslove (203.0.113.x) – zasebnih omrežij poslovne enote in centrale ne usmerja. GRE zasebni paket **zapakira** v nov paket z javnimi naslovi, IPsec pa ga **šifrira**.',
topo:{w:720,h:360,nodes:[{id:'LAN-BR',t:'pc',x:70,y:200,sub:'10.10.100.10'},{id:'BR',t:'r',x:210,y:200,sub:'203.0.113.10',tb:[-140,-185]},{id:'ISP',t:'r',x:400,y:290,sub:'pozna le javne'},{id:'HQ',t:'r',x:590,y:200,sub:'203.0.113.2',tb:[-215,-155]},{id:'CL',t:'l3',x:590,y:60,sub:'10.1.10.0/24',subPos:'r'}],
 links:[['LAN-BR','BR','','','Gi0/0/1 .1'],['BR','ISP','203.0.113.8/30','Gi0/1/0 .10','.9'],['ISP','HQ','203.0.113.0/30','.1','Gi0/1/0 .2'],['HQ','CL','10.0.1.0/30','Gi0/0/0 .1','Gi1/0/1 .2']]},
scenes:[
{t:'Ponudnik ne pozna zasebnih',p:'Paket 10.10.100.10 → 10.1.10.10 pride do ISP, ki omrežja 10.1.x nima v tabeli – zavrže ga. Zasebna omrežja potujejo čez internet samo zapakirana.',
 pk:[['LAN-BR>BR>ISP','→ 10.1.10.10','bad']]},
{t:'GRE: paket v paketu',p:`Tunel: [[interface Tunnel1]], [[tunnel source GigabitEthernet0/1/0]], [[tunnel destination 203.0.113.2]]. Usmerjevalnik originalni paket zapakira: **zunanja glava** 203.0.113.10 → 203.0.113.2 (to ISP zna usmeriti), v njej GRE in originalni paket. HQ ovoj odstrani in paket pošlje naprej v CL.`,
 hi:['BR','HQ'],pk:[['LAN-BR>BR','10.10.100.10→10.1.10.10','data'],['BR>ISP>HQ','[.10→.2 | GRE | original]','data',1.1],['HQ>CL','10.10.100.10→10.1.10.10','data',3.3]]},
{t:'Usmerjanje čez tunel',p:`Tunel ima svoje omrežje (172.16.11.0/30) – za usmerjevalnika je kot neposredna povezava. GRE prenaša tudi **multicast**, zato EIGRP Hello gre čez tunel in nastane sosedstvo. Čisti IPsec brez GRE tega ne bi zmogel.`,
 pk:[['BR>ISP>HQ','EIGRP Hello (v GRE)','hello'],['HQ>ISP>BR','EIGRP Hello','hello',.6]],st:{'BR|ISP':'Tu1 172.16.11.0/30','ISP|HQ':'Tu1'}},
{t:'IKEv2: dogovor o ključih',p:`Preden gre podatkovni promet, se usmerjevalnika dogovorita (IKEv2): primerjata **proposal** (aes-gcm-256, prf sha512, DH 21), se overita s **PSK** iz keyringa in izpeljeta ključe. Nastane IKE SA, nato IPsec SA.`,
 pk:[['BR>ISP>HQ','IKE_SA_INIT','ctl'],['HQ>ISP>BR','IKE_SA_INIT','ctl',2.2],['BR>ISP>HQ','IKE_AUTH (PSK)','ctl',4.4],['HQ>ISP>BR','IKE_AUTH ✓','ctl',6.6]],tb:{BR:['IKEv2 SA: READY','IPsec SA: aktivna'],HQ:['IKEv2 SA: READY','IPsec SA: aktivna']}},
{t:'Šifriran promet (ESP)',p:`[[tunnel protection ipsec profile IPSEC_PROFILE_INET]]: GRE paket se še zašifrira v **ESP**. ISP vidi samo javna naslova in šifriran tovor. V [[show crypto ipsec sa]] morata rasti oba števca: **encaps** (poslano) in **decaps** (prejeto).`,
 pk:[['LAN-BR>BR>ISP>HQ>CL','ESP [šifrirano]','data']],tb:{BR:['#pkts encaps: 152','#pkts decaps: 149']}},
{t:'Past: rekurzivno usmerjanje',p:'Če javno omrežje 203.0.113.0 oglašuješ v EIGRP čez tunel, se pot do **cilja tunela** nauči prek tunela samega – tunel pade, ponovno vzpostavi … (»recursive routing«). Pot do tunnel destination mora iti po fizični povezavi (privzeta pot).',
 pk:[['BR>ISP','do .2 prek Tu1?!','bad']]}],
cmds:[
{c:'interface Tunnel1',e:'Ustvari GRE tunel (privzeti način GRE IP).',s:1},
{c:'ip address 172.16.11.2 255.255.255.252',e:'Naslov tunela – svoje /30 omrežje med obema koncema.',s:2},
{c:'tunnel source GigabitEthernet0/1/0',e:'Lokalni javni vmesnik – izvor zunanje glave.',s:1},
{c:'tunnel destination 203.0.113.2',e:'Javni naslov druge strani – cilj zunanje glave.',s:1},
{c:'crypto ikev2 proposal IKEv2_PROPOSAL',e:'Algoritmi 1. faze: aes-gcm-256, prf sha512, group 21.',s:3},
{c:'crypto ikev2 keyring IKEv2_KEYRING',e:'Skupni ključi (PSK) za sosede.',s:3},
{c:'crypto ikev2 profile IKEv2_PROFILE_INET',e:'S kom in kako se overimo (match identity, authentication, keyring).',s:3},
{c:'crypto ipsec transform-set TRANSFORM_SET esp-gcm 256',e:'Algoritem ESP (2. faza): AES-GCM šifrira in preverja celovitost.',s:4},
{c:'crypto ipsec profile IPSEC_PROFILE_INET',e:'Poveže transform-set in IKEv2 profil.',s:4},
{c:'tunnel protection ipsec profile IPSEC_PROFILE_INET',e:'Šifriraj ves promet tunela.',s:4},
{c:'show crypto ipsec sa',e:'Števca encaps/decaps – oba morata rasti.',s:4}]});

/* ======================================================================= */
A({id:'ipv6',short:'IPv6 in RA',title:'IPv6: naslovi, RA in SLAAC',desc:'Kako računalnik sam dobi IPv6 naslov in prehod, zakaj ipv6 unicast-routing, RA samo z enega stikala.',ch:'l3',
intro:'V IPv6 računalnik pogosto ne rabi DHCP: usmerjevalnik oglašuje **predpono** (Router Advertisement), računalnik si iz nje sam sestavi naslov (**SLAAC**) in za prehod vzame usmerjevalnikov link-local naslov.',
topo:{w:720,h:340,nodes:[{id:'DSW-01',t:'l3',x:220,y:100,sub:'2001:db8:1:110::1',subPos:'t',tb:[-90,-95]},{id:'DSW-02',t:'l3',x:500,y:100,sub:'2001:db8:1:110::2',subPos:'t',tb:[40,40]},{id:'PC',t:'pc',x:360,y:280,sub:'SLAAC',tb:[60,-30]}],
 links:[['DSW-01','PC','VLAN 110','Vlan110 ::1',''],['DSW-02','PC','','Vlan110 ::2','']]},
scenes:[
{t:'Naslov in usmerjanje',p:`[[ipv6 address 2001:db8:1:110::1/64]] na SVI. Brez [[ipv6 unicast-routing]] naprava IPv6 ne usmerja in **ne pošilja RA** – odjemalci ne dobijo prehoda.`,
 hi:['DSW-01'],tb:{'DSW-01':['ipv6 unicast-routing ✓','::1/64 + link-local fe80::…']}},
{t:'Router Solicitation in Advertisement',p:'PC ob priklopu vpraša »je tu usmerjevalnik?« (**RS**, multicast ff02::2). Usmerjevalnik odgovori z **RA**: predpona 2001:db8:1:110::/64 in »jaz sem prehod«.',
 pk:[['PC>DSW-01','RS','ctl'],['DSW-01>PC','RA 2001:db8:1:110::/64','ctl',1.2]]},
{t:'SLAAC',p:'PC si iz predpone /64 in svojega ID-ja (EUI-64 iz MAC ali naključno) sestavi naslov, npr. 2001:db8:1:110:5054:ff:fe12:3456. Za privzeti prehod vzame **link-local** naslov usmerjevalnika (fe80::…).',
 tb:{PC:['2001:db8:1:110:5054:ff:fe12:3456','prehod: fe80::1 (DSW-01)']}},
{t:'Dva usmerjevalnika – dva prehoda',p:'Če RA pošiljata obe stikali, ima PC dva prehoda in promet gre nepredvidljivo prek obeh. Naloga 2024: »SW-CORE-CB-01 naj bo privzeti prehod za pošiljanje RA«.',
 pk:[['DSW-01>PC','RA','ctl'],['DSW-02>PC','RA','ctl',.4]],tb:{PC:['prehod: fe80::1 ali fe80::2 ?']}},
{t:'ipv6 nd ra suppress all',p:`Na DSW-02: [[ipv6 nd ra suppress all]] – ne pošilja RA (niti kot odgovor na RS). Edini prehod je DSW-01.`,
 hi:['DSW-02'],pk:[['DSW-01>PC','RA','ctl'],['DSW-02>PC','RA','bad',.4]],tb:{PC:['prehod: fe80::1 (DSW-01)']}}],
cmds:[
{c:'ipv6 unicast-routing',e:'Vklopi IPv6 usmerjanje in pošiljanje RA.',s:0},
{c:'ipv6 address 2001:db8:1:110::1/64',e:'Naslov s predpono /64 (prvi prosti za DSW-01).',s:0},
{c:'ipv6 nd ra suppress all',e:'Ta vmesnik ne pošilja Router Advertisement.',s:4},
{c:'show ipv6 interface brief',e:'IPv6 naslovi vmesnikov (globalni in link-local).',s:2}]});

/* ======================================================================= */
A({id:'l2sec',short:'Varnost L2',title:'Port security in storm control',desc:'Omejitev MAC naslovov na vratih, kršitev in err-disabled, samodejni vklop, omejitev broadcasta.',ch:'varnost',
intro:'Dostopna vrata so vstopna točka za napade in napake: tuja naprava, stikalo pod mizo, zanka. Stikalo zna omejiti, **kdo** sme na vrata in **koliko** broadcasta prenese.',
topo:{w:720,h:330,nodes:[{id:'PC',t:'pc',x:110,y:230,sub:'MAC aaaa'},{id:'TUJ',t:'pc',x:110,y:90,sub:'MAC bbbb'},{id:'ASW',t:'sw',x:380,y:160,tb:[50,-140]},{id:'DSW',t:'l3',x:620,y:160}],
 links:[['PC','ASW','','','Gi1/0/10'],['TUJ','ASW','po menjavi','','Gi1/0/10'],['ASW','DSW','','Gi1/0/1','Gi1/0/3']]},
scenes:[
{t:'Port security',p:`[[switchport port-security]]: vrata si zapomnijo MAC naslov prve naprave (privzeto največ 1). S [[switchport port-security mac-address sticky]] se naučeni MAC zapiše v konfiguracijo.`,
 pk:[['PC>ASW>DSW','MAC aaaa','data']],tb:{ASW:['Gi1/0/10 secure MAC: aaaa','max 1']}},
{t:'Kršitev',p:'Nekdo priklopi drug računalnik (MAC bbbb). To je **kršitev**. Z [[switchport port-security violation shutdown]] gredo vrata v **err-disabled** (ugasnjena). Druga načina: restrict (zavrže in zapiše), protect (samo zavrže).',
 down:['PC|ASW'],pk:[['TUJ>ASW','MAC bbbb','bad']],tb:{ASW:['Gi1/0/10 err-disabled','psecure-violation']}},
{t:'Samodejni vklop',p:`[[errdisable recovery cause psecure-violation]] in [[errdisable recovery interval 30]]: vrata se po 30 s sama prižgejo (»vmesnik naj se samodejno ponovno vključi po 30 sekundah« iz naloge 2018). Če je tuja naprava še tam, gredo spet v err-disabled.`,
 tb:{ASW:['po 30 s: Gi1/0/10 up']}},
{t:'Storm control',p:`Zanka ali okvarjena kartica lahko pošilja ogromno broadcastov. [[storm-control broadcast level 50]]: nad 50 % kapacitete stikalo broadcast zavrže; [[storm-control action trap]] pri tem pošlje dnevniški zapis.`,
 pk:[['PC>ASW','broadcast','data'],['PC>ASW','broadcast','data',.3],['PC>ASW','broadcast >50 %','bad',.6]]}],
cmds:[
{c:'switchport port-security',e:'Vklopi omejitev MAC naslovov (vrata morajo biti access).',s:0},
{c:'switchport port-security maximum 2',e:'Največ toliko MAC naslovov.',s:0},
{c:'switchport port-security violation shutdown',e:'Ob kršitvi err-disabled.',s:1},
{c:'errdisable recovery cause psecure-violation',e:'Samodejni vklop po kršitvi …',s:2},
{c:'errdisable recovery interval 30',e:'… po 30 sekundah.',s:2},
{c:'storm-control broadcast level 50',e:'Omejitev broadcasta na 50 % kapacitete.',s:3},
{c:'show port-security interface GigabitEthernet1/0/10',e:'Stanje, naučeni MAC, števec kršitev.',s:1}]});

/* ======================================================================= */
A({id:'ntp',short:'NTP',title:'NTP – sinhronizacija časa',desc:'Stratum, strežnik in odjemalci, par strežnikov, prefer.',ch:'varnost',
intro:'Brez točnega časa so dnevniki neuporabni (ne veš, kaj se je zgodilo prej), certifikati in IPsec pa lahko ne delujejo. NTP razširi čas od vira po hierarhiji **stratum**.',
topo:{w:720,h:340,nodes:[{id:'HQ-01',t:'r',x:220,y:90,sub:['Lo0 10.255.0.11','master stratum 1'],subPos:'t',tb:[-200,40]},{id:'HQ-02',t:'r',x:500,y:90,sub:['Lo0 10.255.0.12','master stratum 1'],subPos:'t',tb:[40,40]},{id:'DSW',t:'l3',x:360,y:260,sub:'odjemalec',tb:[60,-20]}],
 links:[['HQ-01','HQ-02','peer','Lo0','Lo0'],['HQ-01','DSW','prefer · 10.0.1.0/30','Gi0/0/0 .1','Gi1/0/1 .2'],['HQ-02','DSW','10.0.1.4/30','Gi0/0/0 .5','Gi1/0/2 .6']]},
scenes:[
{t:'Vir časa',p:`[[ntp master 1]]: usmerjevalnik uporabi svojo uro kot vir **stratum 1** (v laboratoriju ni GPS). [[ntp source Loopback0]] – NTP odgovarja z Loopback naslova, ki je vedno dosegljiv.`,
 hi:['HQ-01','HQ-02']},
{t:'Par strežnikov',p:`[[ntp peer 10.255.0.12]] na HQ-01 (in obratno): strežnika se sinhronizirata med sabo – podvojena postavitev. Če eden izgubi vir, ostane drugi.`,
 pk:[['HQ-01>HQ-02','NTP peer','ctl'],['HQ-02>HQ-01','NTP peer','ctl',.5]]},
{t:'Odjemalci',p:`Na ostalih napravah: [[ntp server 10.255.0.11 prefer]] in [[ntp server 10.255.0.12]]. Odjemalec vpraša oba, izbere prednostnega in postane **stratum 2** (eno stopnjo dlje od vira).`,
 pk:[['DSW>HQ-01','NTP vprašanje','ctl'],['HQ-01>DSW','čas (stratum 1)','ctl',1.1],['DSW>HQ-02','NTP vprašanje','ctl',.3]],tb:{DSW:['*10.255.0.11 st1 (prefer)',' 10.255.0.12 st1','Clock synchronized, st2']}},
{t:'Izpad prednostnega',p:'HQ-01 pade – DSW preklopi na HQ-02. Pogoj: Loopback strežnika mora biti dosegljiv (v OSPF), sicer ura ostane nesinhronizirana (stratum 16).',
 down:['HQ-01|DSW','HQ-01|HQ-02'],pk:[['HQ-02>DSW','čas','ctl']],tb:{DSW:['*10.255.0.12 st1','Clock synchronized, st2']}}],
cmds:[
{c:'ntp master 1',e:'Ta naprava je vir časa stratum 1.',s:0},
{c:'ntp source Loopback0',e:'NTP pošilja/odgovarja z Loopback0.',s:0},
{c:'ntp peer 10.255.0.12',e:'Simetrični par z drugim strežnikom.',s:1},
{c:'ntp server 10.255.0.11 prefer',e:'Prednostni strežnik za odjemalca.',s:2},
{c:'show ntp associations',e:'Strežniki; * = izbran.',s:2},
{c:'show ntp status',e:'Clock is synchronized, stratum.',s:2}]});

/* ======================================================================= */
A({id:'tftp',short:'TFTP',title:'TFTP – kopije konfiguracij na strežnik',desc:'Prenos v blokih, samodejni arhiv, naprava kot strežnik in omejitev z ACL.',ch:'varnost',
intro:'Konfiguracija, ki je samo na napravi, izgine skupaj z njo. **TFTP** je najpreprostejši prenos datotek: brez prijave in brez šifriranja, zato ga uporabljaš samo v omrežju za upravljanje. Isti protokol novi napravi prinese osnovno konfiguracijo.',
topo:{w:760,h:380,nodes:[{id:'HQ-01',t:'r',x:340,y:100,sub:['Lo0 10.255.0.11','bootflash:zacetna.cfg'],subPos:'t',tb:[60,-60]},{id:'DSW',t:'l3',x:340,y:270,sub:['Vlan130 10.1.30.2','Vlan110 10.1.10.2'],subPos:'b'},{id:'SRV',t:'srv',x:110,y:270,sub:['strežnik TFTP','10.1.30.50'],tb:[-90,-140]},{id:'ASW',t:'sw',x:600,y:200,sub:['novo stikalo','Vlan130 10.1.30.11'],subPos:'r'},{id:'PC',t:'pc',x:600,y:320,sub:'gost 10.1.10.50',subPos:'r'}],
 links:[['HQ-01','DSW','10.0.1.0/30','Gi0/0/0 .1','Gi1/0/1 .2'],['SRV','DSW','VLAN 130','','Gi1/0/5'],['DSW','ASW','trunk','Gi1/0/3','Gi1/0/1'],['PC','DSW','VLAN 110','','Gi1/0/4']]},
scenes:[
{t:'Zahteva za zapis',p:`[[copy running-config tftp://10.1.30.50/HQ-01.cfg]]: HQ-01 strežniku na vrata **UDP 69** pošlje zahtevo za zapis (WRQ) z imenom datoteke. Izvor je Loopback0 ([[ip tftp source-interface Loopback0]]), zato mora omrežje poznati pot nazaj do 10.255.0.11.`,
 hi:['HQ-01','SRV'],pk:[['HQ-01>DSW>SRV','WRQ HQ-01.cfg','ctl'],['SRV>DSW>HQ-01','ACK 0','ctl',1.3]]},
{t:'Prenos po blokih',p:'Datoteka gre v blokih po 512 bajtov. Vsak blok strežnik potrdi, šele nato pride naslednji. Blok, krajši od 512 bajtov, pomeni konec. Na napravi vidiš **!** za prenesene bloke in **.** za čakanje brez odgovora.',
 pk:[['HQ-01>DSW>SRV','blok 1','data'],['SRV>DSW>HQ-01','ACK 1','ctl',1.1],['HQ-01>DSW>SRV','blok 2 (zadnji)','data',2.2],['SRV>DSW>HQ-01','ACK 2','ctl',3.3]],tb:{SRV:['HQ-01.cfg']}},
{t:'Samodejni arhiv',p:`Ročna kopija hitro zastari. V načinu [[archive]] poveš pot ([[path tftp://10.1.30.50/$h]]) in kdaj: [[write-memory]] ob vsakem shranjevanju, [[time-period 1440]] vsakih 1440 minut. **$h** naprava zamenja s svojim imenom.`,
 pk:[['HQ-01>DSW>SRV','po write memory','data'],['HQ-01>DSW>SRV','po 1440 minutah','data',1.8]],tb:{SRV:['HQ-01.cfg','HQ-01-…-0','HQ-01-…-1']}},
{t:'Naprava kot strežnik',p:`[[tftp-server bootflash:zacetna.cfg 20]]: HQ-01 ponudi eno samo datoteko. Novo stikalo jo prenese z [[copy tftp://10.255.0.11/zacetna.cfg flash:]] – zdaj je stikalo odjemalec in pošlje zahtevo za branje (RRQ).`,
 hi:['HQ-01','ASW'],pk:[['ASW>DSW>HQ-01','RRQ zacetna.cfg','ctl'],['HQ-01>DSW>ASW','blok 1','data',1.4]],tb:{'HQ-01':['ACL 20:','permit 10.1.30.0/24']}},
{t:'Kdo ne sme',p:`TFTP ne vpraša za geslo. Zato [[access-list 20 permit 10.1.30.0 0.0.0.255]] dovoli samo omrežje za upravljanje. Gost iz 10.1.10.0/24 pošlje enako zahtevo, a datoteke ne dobi.`,
 pk:[['PC>DSW>HQ-01','RRQ zacetna.cfg','bad'],['HQ-01>DSW>PC','zavrnjeno','bad',1.4]],tb:{'HQ-01':['ACL 20:','permit 10.1.30.0/24','deny vse ostalo']}}],
cmds:[
{c:'ip tftp source-interface Loopback0',e:'Izvor vseh paketov TFTP te naprave.',s:0},
{c:'copy running-config tftp://10.1.30.50/HQ-01.cfg',e:'Ročna kopija, takoj.',s:0},
{c:'archive',e:'Odpre nastavitve samodejnega arhiva.',s:2},
{c:'path tftp://10.1.30.50/$h',e:'Kam: strežnik in ime naprave.',s:2},
{c:'write-memory',e:'Ob vsakem shranjevanju.',s:2},
{c:'time-period 1440',e:'Še vsakih 1440 minut.',s:2},
{c:'access-list 20 permit 10.1.30.0 0.0.0.255',e:'Kdo sme do datoteke.',s:4},
{c:'tftp-server bootflash:zacetna.cfg 20',e:'Naprava ponudi datoteko naslovom iz ACL 20.',s:3},
{c:'copy tftp://10.255.0.11/zacetna.cfg flash:',e:'Na novi napravi: prenos v flash.',s:3},
{c:'show archive',e:'Shranjene kopije in ime naslednje.',s:2}]});

A({id:'ftp',short:'FTP',title:'FTP – kopije in prenos s prijavo',desc:'Dve povezavi TCP, prijava, pasivni način, arhiv in nočna kopija.',ch:'varnost',
intro:'**FTP** naredi isto kot TFTP, vendar se mora naprava prijaviti z uporabnikom in geslom, prenos pa teče prek TCP, zato je zanesljiv tudi pri velikih datotekah. Šifriran ni, zato ga uporabljaš samo po notranjem omrežju.',
topo:{w:760,h:380,nodes:[{id:'HQ-01',t:'r',x:340,y:100,sub:'Lo0 10.255.0.11',subPos:'t',tb:[60,-60]},{id:'DSW',t:'l3',x:340,y:270,sub:['Vlan130 10.1.30.2','Vlan110 10.1.10.2'],subPos:'b'},{id:'SRV',t:'srv',x:110,y:270,sub:['strežnik FTP','10.1.30.50'],tb:[-90,-140]},{id:'PC',t:'pc',x:600,y:270,sub:['uporabnik','10.1.10.50']}],
 links:[['HQ-01','DSW','10.0.1.0/30','Gi0/0/0 .1','Gi1/0/1 .2'],['SRV','DSW','VLAN 130','','Gi1/0/5'],['PC','DSW','VLAN 110','','Gi1/0/4']]},
scenes:[
{t:'Prijava',p:`HQ-01 odpre povezavo **TCP 21** in se prijavi s podatki iz [[ip ftp username kopije]] in [[ip ftp password Skills@2027]]. Izvor je Loopback0 ([[ip ftp source-interface Loopback0]]). Geslo potuje čitljivo.`,
 hi:['HQ-01','SRV'],pk:[['HQ-01>DSW>SRV','USER kopije','ctl'],['SRV>DSW>HQ-01','vpiši geslo','ctl',1.2],['HQ-01>DSW>SRV','PASS …','ctl',2.4],['SRV>DSW>HQ-01','prijava uspela','ctl',3.6]]},
{t:'Druga povezava za podatke',p:`Po vratih 21 gredo samo ukazi. Za datoteko potrebuje FTP **drugo povezavo**. V pasivnem načinu ([[ip ftp passive]]) strežnik pove vrata, odpre pa jo HQ-01. V aktivnem bi jo strežnik odprl proti napravi in požarni zid bi jo ustavil.`,
 hi:['HQ-01','SRV'],pk:[['HQ-01>DSW>SRV','PASV','ctl'],['SRV>DSW>HQ-01','vrata 50021','ctl',1.2],['HQ-01>DSW>SRV','nova povezava','hello',2.4]]},
{t:'Prenos',p:`[[copy running-config ftp://10.1.30.50/HQ-01.cfg]]: datoteka teče v enem toku. TCP izgubljene dele pošlje znova in ne čaka na potrditev vsakega bloka, zato je hitrejši od TFTP.`,
 pk:[['HQ-01>DSW>SRV','HQ-01.cfg','data'],['HQ-01>DSW>SRV','HQ-01.cfg','data',0.5],['HQ-01>DSW>SRV','HQ-01.cfg','data',1],['SRV>DSW>HQ-01','prenos končan','ctl',2.2]],tb:{SRV:['HQ-01.cfg']}},
{t:'Samodejni arhiv',p:`V načinu [[archive]] je pot [[path ftp://10.1.30.50/$h]]. Kopija nastane ob vsakem shranjevanju ([[write-memory]]) in vsakih 1440 minut ([[time-period 1440]]). Prijavo uporabi isto.`,
 pk:[['HQ-01>DSW>SRV','po write memory','data'],['HQ-01>DSW>SRV','po 1440 minutah','data',1.8]],tb:{SRV:['HQ-01.cfg','HQ-01-…-0','HQ-01-…-1']}},
{t:'V obratno smer',p:`[[copy ftp://10.1.30.50/zacetna.cfg flash:]] datoteko prenese na napravo. Naprava je tudi tu odjemalec: nove naprave Cisco strežnika FTP nimajo.`,
 pk:[['HQ-01>DSW>SRV','RETR zacetna.cfg','ctl'],['SRV>DSW>HQ-01','zacetna.cfg','data',1.4]],tb:{'HQ-01':['flash:','zacetna.cfg']}},
{t:'Kdo ne sme',p:`Na strežniku so konfiguracije vseh naprav. ACL na vmesniku uporabnikov ([[deny tcp any host 10.1.30.50 eq ftp]]) zapre vrata 21, zato se uporabnik sploh ne more prijaviti.`,
 pk:[['PC>DSW','TCP 21','bad']],tb:{DSW:['ACL BREZ-FTP:','deny tcp … eq ftp','permit ip any any']}}],
cmds:[
{c:'ip ftp username kopije',e:'Uporabnik na strežniku.',s:0},
{c:'ip ftp password Skills@2027',e:'Njegovo geslo.',s:0},
{c:'ip ftp source-interface Loopback0',e:'Izvor vseh paketov FTP te naprave.',s:0},
{c:'ip ftp passive',e:'Tudi podatkovno povezavo odpre naprava.',s:1},
{c:'copy running-config ftp://10.1.30.50/HQ-01.cfg',e:'Ročna kopija, takoj.',s:2},
{c:'archive',e:'Odpre nastavitve samodejnega arhiva.',s:3},
{c:'path ftp://10.1.30.50/$h',e:'Kam: strežnik in ime naprave.',s:3},
{c:'write-memory',e:'Ob vsakem shranjevanju.',s:3},
{c:'time-period 1440',e:'Še vsakih 1440 minut.',s:3},
{c:'copy ftp://10.1.30.50/zacetna.cfg flash:',e:'Prenos s strežnika v flash.',s:4},
{c:'show archive',e:'Shranjene kopije in ime naslednje.',s:3}]});

/* ======================================================================= */
A({id:'ssh',short:'SSH in dostop',title:'Varen dostop: SSH, uporabnik, linije',desc:'RSA ključ, SSH seja, login local, VTY linije, access-class.',ch:'osnove',
intro:'Sodniki do vsake naprave dostopajo prek SSH z uporabnikom iz naloge. Če to ne dela, ne morejo preveriti ničesar. Poglejmo, kaj se zgodi ob prijavi.',
topo:{w:720,h:300,nodes:[{id:'PC-MGMT',t:'pc',x:110,y:180,sub:'10.1.30.50'},{id:'DSW-01',t:'l3',x:420,y:180,sub:'skills.local',tb:[60,-150]},{id:'PC-GOST',t:'pc',x:110,y:60,sub:'10.1.20.10'}],
 links:[['PC-MGMT','DSW-01','VLAN 130 · 10.1.30.0/24','','Vlan130 .1'],['PC-GOST','DSW-01','VLAN 120 · 10.1.20.0/24','','Vlan120 .1']]},
scenes:[
{t:'RSA ključ',p:`SSH šifrira sejo, za to potrebuje ključ. [[crypto key generate rsa modulus 4096]] – ključ se poimenuje po **imenu naprave in domeni**, zato najprej [[hostname]] in [[ip domain name skills.local]]. [[ip ssh version 2]] dovoli samo varno verzijo.`,
 hi:['DSW-01'],tb:{'DSW-01':['DSW-01.skills.local','RSA 4096 ✓','SSH Enabled 2.0']}},
{t:'SSH seja',p:'Odjemalec se poveže na vrata 22. Strani se dogovorita o šifriranju (izmenjava ključev) – od tu je vse šifrirano, tudi geslo.',
 pk:[['PC-MGMT>DSW-01','TCP :22','ctl'],['DSW-01>PC-MGMT','ključ strežnika','ctl',1],['PC-MGMT>DSW-01','šifrirano','data',2]]},
{t:'Prijava: login local',p:`Na [[line vty 0 4]] je [[login local]]: naprava zahteva **uporabniško ime in geslo** iz lokalne baze ([[username netadmin privilege 15 secret …]]). privilege 15 = takoj privilegirani način. [[transport input ssh]] zavrne telnet.`,
 pk:[['PC-MGMT>DSW-01','netadmin / ******','data']],tb:{'DSW-01':['vty 0-4: login local, ssh','uporabnik netadmin priv 15','→ DSW-01#']}},
{t:'Ostale linije zaprte',p:`Naloga: prijava samo na prvih pet VTY. [[line vty 5 15]] + [[transport input none]] – na ostalih linijah ni povezav. Pet hkratnih sej zadostuje.`,
 tb:{'DSW-01':['vty 0-4: ssh','vty 5-15: none']}},
{t:'Samo iz omrežja za upravljanje',p:`[[access-class MGMT-SSH in]] na VTY s standardnim ACL, ki dovoli 10.1.30.0/24. Gost iz VLAN 120 se ne more niti povezati – prijava se zavrne pred geslom.`,
 pk:[['PC-GOST>DSW-01','SSH','bad'],['PC-MGMT>DSW-01','SSH','data',.6]]}],
cmds:[
{c:'ip domain name skills.local',e:'Domena – del imena RSA ključa.',s:0},
{c:'crypto key generate rsa modulus 4096',e:'Ključ za SSH (potrebuje hostname in domeno).',s:0},
{c:'ip ssh version 2',e:'Samo SSH verzija 2.',s:0},
{c:'username netadmin privilege 15 secret Skills@2027',e:'Lokalni uporabnik s polnimi pravicami, zgoščeno geslo.',s:2},
{c:'line vty 0 4',e:'Prvih pet navideznih terminalov.',s:2},
{c:'login local',e:'Prijava z lokalnim uporabnikom.',s:2},
{c:'transport input ssh',e:'Samo SSH (ne telnet).',s:2},
{c:'access-class MGMT-SSH in',e:'Povezave samo iz omrežja v ACL.',s:4},
{c:'show ip ssh',e:'SSH Enabled – version 2.0.',s:0}]});

/* ========== teme, ki jih na poli 2024 ni bilo (zahteva uporabnika 1. 1. 2027) ========== */
A({id:'vrf',short:'VRF',title:'VRF – ločena omrežja na enem usmerjevalniku',desc:'Dve usmerjevalni tabeli na isti napravi, vmesnik v VRF, tunel in izhod v internet za goste.',ch:'wan',
intro:'Gostje, kamere ali partnerji ne smejo do omrežja podjetja, svojega usmerjevalnika pa nimajo. **VRF** naredi na isti napravi še eno, popolnoma ločeno usmerjevalno tabelo. Uporabljajo ga ponudniki in podjetja, ki si delijo opremo.',
topo:{w:760,h:380,nodes:[{id:'PC',t:'pc',x:80,y:110,sub:'10.1.10.10'},{id:'GOST',t:'pc',x:80,y:290,sub:'172.16.20.10'},{id:'R1',t:'r',x:290,y:200,sub:'203.0.113.2',tb:[-95,-190]},{id:'ISP',t:'r',x:480,y:200,sub:'internet'},{id:'R2',t:'r',x:660,y:200,sub:'172.16.30.0/24',tb:[-90,45]}],
 links:[['PC','R1','10.1.10.0/24','','Gi0/0/0 .1'],['GOST','R1','172.16.20.0/24','','Gi0/0/1 .1'],['R1','ISP','203.0.113.0/30','Gi0/1/0 .2','.1'],['ISP','R2','203.0.113.8/30','.9','Gi0/1/0 .10']]},
scenes:[
{t:'Brez VRF vidijo vse',p:'Usmerjevalnik pozna obe omrežji, zato ju tudi povezuje. Gost doseže računalnik podjetja, dokler tega ne prepove ACL. Če v ACL pozabiš eno vrstico, je pot odprta.',
 pk:[['GOST>R1>PC','→ 10.1.10.10','data']],tb:{R1:['Ena tabela:','C 10.1.10.0/24','C 172.16.20.0/24']}},
{t:'Dve tabeli',p:`[[vrf definition GOSTI]] ustvari drugo tabelo, [[vrf forwarding GOSTI]] vanjo prestavi vmesnik. Gost je zdaj v tabeli, v kateri omrežja podjetja sploh ni. Paket do 10.1.10.10 usmerjevalnik **zavrže**, ker poti ne pozna.`,
 hi:['R1'],pk:[['GOST>R1','→ 10.1.10.10','bad']],tb:{R1:['Globalna: C 10.1.10.0/24','GOSTI: C 172.16.20.0/24']}},
{t:'Najprej VRF, nato naslov',p:`Ko vmesnik prestaviš v VRF, mu IOS **izbriše naslov IP**, saj je ta spadal v staro tabelo. Zato najprej [[vrf forwarding GOSTI]] in šele nato [[ip address 172.16.20.1 255.255.255.0]].`,
 hi:['R1'],tb:{R1:['% Interface Gi0/0/1 IPv4','disabled and address(es)','removed']}},
{t:'Isti VRF na drugi lokaciji',p:`Ponudnik VRF-ja ne pozna. Lokaciji poveže tunel, ki je v VRF, njegov izvor in cilj pa sta v globalni tabeli. V VRF nato teče statična pot, OSPF ali EIGRP, popolnoma ločeno od podjetja.`,
 pk:[['GOST>R1>ISP>R2','GRE, ključ 60','data']],st:{'R1|ISP':'Tu60','ISP|R2':'Tu60'},tb:{R1:['Tabela GOSTI:','C 172.16.20.0/24','S 172.16.30.0/24 Tu60']}},
{t:'Gostje samo v internet',p:`[[ip route vrf GOSTI 0.0.0.0 0.0.0.0 203.0.113.1 global]]: beseda **global** pove, da naslednji skok poišči v globalni tabeli. Odgovor se vrne prek NAT, ki si zapomni, iz katerega VRF je šla povezava.`,
 pk:[['GOST>R1>ISP','NAT → 203.0.113.2','data'],['ISP>R1>GOST','odgovor','data',1.6]],tb:{R1:['Tabela GOSTI:','S* 0.0.0.0/0 (global)','C 172.16.20.0/24']}}],
cmds:[
{c:'vrf definition GOSTI',e:'Ustvari ločeno usmerjevalno tabelo.',s:1},
{c:'vrf forwarding GOSTI',e:'Vmesnik prestavi v VRF in mu izbriše naslov.',s:2},
{c:'ip address 172.16.20.1 255.255.255.0',e:'Naslov vpiši za vrf forwarding.',s:2},
{c:'ip route vrf GOSTI 0.0.0.0 0.0.0.0 203.0.113.1 global',e:'Privzeta pot iz VRF prek globalne tabele.',s:4},
{c:'show ip route vrf GOSTI',e:'Samo poti tega VRF.',s:3},
{c:'ping vrf GOSTI 172.16.30.1',e:'Navaden ping bi iskal v globalni tabeli.',s:3}]});

/* ======================================================================= */
A({id:'dmvpn',short:'DMVPN',title:'DMVPN – en tunel za vse podružnice',desc:'mGRE, prijava NHRP pri središču, pot naravnost med podružnicami.',ch:'wan',
intro:'Pri 20 podružnicah bi navaden GRE potreboval 20 tunelov v centrali, za neposredne povezave pa 190. **DMVPN** ima na vsaki napravi en sam tunel. Uporabljajo ga podjetja z veliko poslovalnicami: trgovine, banke, bencinski servisi.',
topo:{w:760,h:420,nodes:[{id:'HQ',t:'r',x:380,y:60,sub:['Tu100 172.16.100.1'],subPos:'t',tb:[60,-45]},{id:'ISP',t:'r',x:380,y:220,sub:'internet',subPos:'r'},{id:'BR-01',t:'r',x:130,y:320,sub:['Tu100 172.16.100.2'],tb:[-110,-170]},{id:'BR-02',t:'r',x:630,y:320,sub:['Tu100 172.16.100.3'],tb:[-90,-170]}],
 links:[['HQ','ISP','203.0.113.0/30','Gi0/1/0 .2','.1'],['BR-01','ISP','203.0.113.8/30','Gi0/1/0 .10','.9'],['BR-02','ISP','203.0.113.12/30','Gi0/1/0 .14','.13']]},
scenes:[
{t:'Tunel brez cilja',p:`[[tunnel mode gre multipoint]]: tunel nima ukaza tunnel destination, zato ima lahko več sosedov hkrati. Vse naprave so v istem omrežju 172.16.100.0/24. Manjka pa podatek, kateri javni naslov je za katerim naslovom v tunelu.`,
 hi:['HQ','BR-01','BR-02']},
{t:'Prijava pri središču (NHRP)',p:`Podružnica pozna samo središče: [[ip nhrp nhs 172.16.100.1 nbma 203.0.113.2 multicast]]. Pošlje mu »v tunelu sem .2, moj javni naslov je 203.0.113.10«. Središče si to zapiše. Podružnice zato v centrali ni treba nastavljati.`,
 pk:[['BR-01>ISP>HQ','NHRP prijava','ctl'],['BR-02>ISP>HQ','NHRP prijava','ctl',1],['HQ>ISP>BR-01','potrjeno','ctl',2.6]],tb:{HQ:['NHRP:','.2 → 203.0.113.10','.3 → 203.0.113.14']}},
{t:'Usmerjanje čez tunel',p:`Hello gre od podružnice do središča in nazaj ([[ip nhrp map multicast dynamic]]). Podružnici druge druge ne slišita. Pri EIGRP zato na središču izklopi split-horizon, pri OSPF nastavi [[ip ospf network point-to-multipoint]].`,
 pk:[['BR-01>ISP>HQ','Hello','hello'],['HQ>ISP>BR-01','Hello','hello',.8],['BR-02>ISP>HQ','Hello','hello',.4],['HQ>ISP>BR-02','Hello','hello',1.2]]},
{t:'Prvi paket gre prek središča',p:`BR-01 pošlje paket za BR-02 v centralo, ker druge poti ne pozna. Središče ga posreduje in pošlje sporočilo **redirect**: »obstaja krajša pot« ([[ip nhrp redirect]]).`,
 pk:[['BR-01>ISP>HQ>ISP>BR-02','podatki','data'],['HQ>ISP>BR-01','redirect','ctl',3.6]]},
{t:'Neposredna pot',p:`BR-01 vpraša za javni naslov BR-02 in odpre tunel **naravnost** do njega ([[ip nhrp shortcut]]). Centrala ni več na poti: manj prometa na njeni povezavi in manjša zakasnitev. To je faza 3.`,
 pk:[['BR-01>ISP>BR-02','podatki naravnost','data'],['BR-02>ISP>BR-01','odgovor','data',2.2]],tb:{'BR-01':['show dmvpn:','.1  203.0.113.2   UP S','.3  203.0.113.14  UP D']}}],
cmds:[
{c:'tunnel mode gre multipoint',e:'En tunel z več sosedi.',s:0},
{c:'ip nhrp network-id 100',e:'Vklopi NHRP na tunelu.',s:1},
{c:'ip nhrp nhs 172.16.100.1 nbma 203.0.113.2 multicast',e:'Podružnica: kje je središče.',s:1},
{c:'ip nhrp map multicast dynamic',e:'Središče: Hello pošlji vsem prijavljenim.',s:2},
{c:'ip nhrp redirect',e:'Središče: povej za krajšo pot.',s:3},
{c:'ip nhrp shortcut',e:'Podružnica: krajšo pot uporabi.',s:4},
{c:'show dmvpn',e:'S = stalno nastavljen, D = naučen sproti.',s:4}]});

/* ======================================================================= */
A({id:'qos',short:'QoS',title:'QoS – kdo gre prvi, ko je povezava polna',desc:'Oznaka DSCP, prednostna vrsta za govor, zagotovljena pasovna širina in omejitev gostov.',ch:'wan',
intro:'LAN ima 1 Gb/s, povezava do ponudnika pa 50 Mb/s. Na izhodu nastane čakalna vrsta. **QoS** določi, kdo v njej čaka. Potrebuješ ga povsod, kjer po isti povezavi tečejo telefonija, sestanki in prenosi datotek.',
topo:{w:760,h:360,nodes:[{id:'TEL',t:'pc',x:80,y:80,sub:'telefon'},{id:'PC',t:'pc',x:80,y:270,sub:'prenos datotek'},{id:'R1',t:'r',x:330,y:175,tb:[-85,-170]},{id:'ISP',t:'r',x:540,y:175,sub:'50 Mb/s'},{id:'HQ',t:'srv',x:690,y:175,sub:'centrala'}],
 links:[['TEL','R1','10.1.150.0/24','','Gi0/0/1 .1'],['PC','R1','10.1.110.0/24','','Gi0/0/0 .1'],['R1','ISP','203.0.113.0/30','Gi0/1/0 .2','.1'],['ISP','HQ','','','']]},
scenes:[
{t:'Brez QoS: kdor prvi pride',p:'Prenos datoteke napolni vrsto, glasovni paketi čakajo za njim ali pa jih usmerjevalnik zavrže. Pogovor se seka, čeprav zanj potrebuješ samo 0,1 Mb/s.',
 pk:[['PC>R1>ISP>HQ','datoteka','data'],['PC>R1>ISP>HQ','datoteka','data',.5],['TEL>R1','govor','bad',.8]],tb:{R1:['Izhodna vrsta (polna):','D D D D D D G D D']}},
{t:'Označi ob vstopu',p:`Usmerjevalnik paket prepozna **enkrat**, na vhodu, in mu zapiše oznako **DSCP**: govor dobi EF (46), pomembni podatki AF21. Vse naprave naprej gledajo samo še oznako. Uporabnikovi lastni oznaki ne zaupaj.`,
 pk:[['TEL>R1','DSCP EF','ctl'],['PC>R1','DSCP 0','data',.6]],tb:{R1:['policy-map OZNACI:','govor → EF','ostalo → 0']}},
{t:'Prednostna vrsta',p:`[[priority percent 20]]: govor gre vedno prvi, vendar največ 20 % povezave, da drugih ne izstrada. [[bandwidth percent 30]] drugemu razredu zagotovi delež, [[fair-queue]] preostanek razdeli pravično.`,
 pk:[['TEL>R1>ISP>HQ','govor','ctl'],['PC>R1>ISP>HQ','datoteka','data',1]],tb:{R1:['G | prednost 20 %','S | zagotovljeno 30 %','D D D | ostalo']}},
{t:'Oblikuj na hitrost ponudnika',p:`Vmesnik je gigabiten, zato misli, da zastoja ni, pakete pa zavrže ponudnik. [[shape average 50000000]] promet upočasni na 50 Mb/s, da vrsta nastane **pri tebi**, kjer velja tvoja prednost.`,
 hi:['R1'],pk:[['TEL>R1>ISP>HQ','govor','ctl'],['PC>R1','čaka','data',.6]],tb:{R1:['shape: 50 Mb/s','vrsta je v R1','ponudnik ne zavrže nič']}},
{t:'Omeji (police)',p:`[[police cir 5000000 conform-action transmit exceed-action drop]]: presežek nad 5 Mb/s takoj **zavrže**. Shape pakete zadrži, police jih odvrže. Police uporabi za goste ali za zaščito procesorja.`,
 pk:[['PC>R1>ISP','5 Mb/s','data'],['PC>R1','presežek','bad',.8]]}],
cmds:[
{c:'class-map match-any GLAS',e:'Kaj je govor.',s:1},
{c:'match dscp ef',e:'Prepoznaj po oznaki.',s:2},
{c:'priority percent 20',e:'Vedno prvi, največ 20 %.',s:2},
{c:'bandwidth percent 30',e:'Zagotovljen delež ob zastoju.',s:2},
{c:'shape average 50000000',e:'Upočasni na hitrost ponudnika.',s:3},
{c:'police cir 5000000 conform-action transmit exceed-action drop',e:'Presežek zavrzi.',s:4},
{c:'show policy-map interface GigabitEthernet0/1/0',e:'Paketi in zavržki po razredih.',s:2}]});

/* ======================================================================= */
A({id:'zbf',short:'Požarni zid (ZBF)',title:'Požarni zid po območjih (ZBF)',desc:'Območja, pregledovanje sej, par območij in zaščita same naprave.',ch:'varnost',
intro:'ACL gleda vsak paket posebej in si ne zapomni, kdo je začel. Požarni zid si **zapomni sejo**: odgovor spusti nazaj samo, če je nekdo znotraj vprašal. Postavi ga na rob, med notranje omrežje in internet.',
topo:{w:760,h:360,nodes:[{id:'PC',t:'pc',x:80,y:170,sub:['10.1.10.10','območje NOTRI']},{id:'FW',t:'r',x:300,y:170,tb:[-95,-165]},{id:'ISP',t:'r',x:500,y:170,sub:'območje ZUNAJ'},{id:'SPLET',t:'srv',x:670,y:80,sub:'198.51.100.80'},{id:'NAPAD',t:'pc',x:670,y:270,sub:'napadalec'}],
 links:[['PC','FW','10.1.10.0/24','','Gi0/0/0 .1'],['FW','ISP','203.0.113.0/30','Gi0/1/0 .2','.1'],['ISP','SPLET','','',''],['ISP','NAPAD','','','']]},
scenes:[
{t:'Vmesnika v območji',p:`[[zone-member security NOTRI]] in [[zone-member security ZUNAJ]]. Od tega trenutka med območjema **ne gre nič**, dokler tega izrecno ne dovoliš. Zato vmesnika dodaš nazadnje.`,
 hi:['FW'],pk:[['PC>FW','HTTPS','bad'],['ISP>FW','karkoli','bad',.6]]},
{t:'Dovoljen promet: inspect',p:`Par območij NOTRI → ZUNAJ uporabi politiko. Za razred SPLET velja [[inspect]]: paket spusti in sejo zapiše v tabelo.`,
 pk:[['PC>FW>ISP>SPLET','HTTPS','data']],tb:{FW:['Seje:','10.1.10.10:50123 →','198.51.100.80:443']}},
{t:'Odgovor pride sam',p:'Odgovor se ujema s sejo v tabeli, zato ga požarni zid spusti nazaj. Pravila za promet od zunaj navznoter ni in ga tudi ne potrebuješ.',
 pk:[['SPLET>ISP>FW>PC','odgovor','data']],tb:{FW:['Seje:','10.1.10.10:50123 ↔','198.51.100.80:443  ✓']}},
{t:'Kdor začne zunaj, ostane zunaj',p:'Napadalec pošlje paket na notranji naslov. Take seje v tabeli ni, para ZUNAJ → NOTRI pa tudi ne, zato ga požarni zid zavrže.',
 pk:[['NAPAD>ISP>FW','tcp 3389','bad']],tb:{FW:['Seja obstaja?  ne','Par obstaja?   ne','→ zavrzi']}},
{t:'Sama naprava: območje self',p:`Promet **v usmerjevalnik** je izjema: brez para je dovoljen. Zato naredi par [[zone-pair security ZS source ZUNAJ destination self]] in spusti samo IKE, ESP in odgovore na ping. Za te uporabi [[pass]], ker jih inspect ne zna pregledovati.`,
 hi:['FW'],pk:[['NAPAD>ISP>FW','SSH','bad'],['ISP>FW','IKE, ESP','ctl',1]]}],
cmds:[
{c:'zone security NOTRI',e:'Ustvari območje.',s:0},
{c:'class-map type inspect match-any SPLET',e:'Kateri promet je dovoljen.',s:1},
{c:'policy-map type inspect NOTRI-ZUNAJ',e:'Kaj se z njim zgodi.',s:1},
{c:'inspect',e:'Spusti in si zapomni sejo.',s:1},
{c:'zone-pair security NZ source NOTRI destination ZUNAJ',e:'Smer: kdo sme začeti.',s:1},
{c:'zone-member security ZUNAJ',e:'Vmesnik v območje, vedno nazadnje.',s:0},
{c:'show policy-map type inspect zone-pair sessions',e:'Odprte seje.',s:2}]});

/* ======================================================================= */
A({id:'sla',short:'IP SLA in EEM',title:'IP SLA, track in EEM – naprava opazi izpad sama',desc:'Meritev dosegljivosti, statična pot, ki izgine, zakasnitev preklopa in samodejna dejanja.',ch:'rob',
intro:'Statična pot izgine samo, če ugasne tvoj vmesnik. Če ponudniku odpove nekaj naprej, pot ostane in promet izginja. **IP SLA** zato ves čas preverja cilj. Uporabi ga na robu z dvema ponudnikoma ali z rezervno povezavo LTE.',
topo:{w:760,h:380,nodes:[{id:'PC',t:'pc',x:70,y:190,sub:'10.1.10.10'},{id:'R1',t:'r',x:260,y:190,tb:[-110,-185]},{id:'ISP-A',t:'r',x:480,y:90,sub:'glavni',subPos:'t'},{id:'ISP-B',t:'r',x:480,y:300,sub:'rezerva'},{id:'CILJ',t:'srv',x:670,y:190,sub:'198.51.100.1'}],
 links:[['PC','R1','10.1.10.0/24','','Gi0/0/0 .1'],['R1','ISP-A','203.0.113.0/30','Gi0/1/0 .2','Gi0/0 .1'],['R1','ISP-B','192.0.2.0/30','Gi0/2/0 .2','Gi0/0 .1'],['ISP-A','CILJ','','Gi0/1',''],['ISP-B','CILJ','','Gi0/1','']]},
scenes:[
{t:'Navidezno je vse v redu',p:'Ponudnik A ima okvaro za svojim usmerjevalnikom. Vmesnik R1 je še vedno up, zato statična pot ostane v tabeli. Uporabniki so brez interneta, rezervna povezava pa čaka neuporabljena.',
 down:['ISP-A|CILJ'],pk:[['PC>R1>ISP-A','→ internet','bad']],tb:{R1:['S* 0.0.0.0/0 via','   203.0.113.1  (mrtva)']}},
{t:'Meritev',p:`[[ip sla 10]] z [[icmp-echo 198.51.100.1 source-interface GigabitEthernet0/1/0]] vsakih 30 s pinga cilj **prek glavnega ponudnika**. Začne šele, ko vpišeš [[ip sla schedule 10 life forever start-time now]].`,
 pk:[['R1>ISP-A>CILJ','ping','ctl'],['CILJ>ISP-A>R1','odgovor','ctl',1.6]],tb:{R1:['IP SLA 10: OK, 12 ms','Track 10: Up']}},
{t:'Izpad',p:`Odgovora ni, objekt [[track 10]] pade. Statična pot z dodatkom **track 10** izgine iz tabele, zato začne veljati rezervna z razdaljo 250.`,
 down:['ISP-A|CILJ'],pk:[['R1>ISP-A','ping','bad'],['PC>R1>ISP-B>CILJ','→ internet','data',1.4]],tb:{R1:['IP SLA 10: Timeout','Track 10: Down','S* 0/0 via 192.0.2.1 [250]']}},
{t:'Ne preklapljaj prehitro',p:`Ob kratki motnji bi pot skakala sem in tja, z njo pa vse seje. [[delay down 15 up 30]]: počakaj 15 s, preden objekt pade, in 30 s, preden se vrne.`,
 hi:['R1'],pk:[['R1>ISP-A','ping','bad'],['R1>ISP-A>CILJ','ping','ctl',1.4]],tb:{R1:['Track 10: Up','Delay: down 15 s, up 30 s']}},
{t:'EEM: naredi še kaj',p:`Stari prevodi NAT kažejo na naslov ponudnika A, zato odprte seje visijo. Program [[event manager applet IZPAD]] se sproži ob padcu objekta, počisti prevode in izpad zapiše v dnevnik.`,
 hi:['R1'],down:['ISP-A|CILJ'],tb:{R1:['event track 10 state down','1.0 zapiši v dnevnik','2.0 enable','3.0 clear ip nat transl. *']}}],
cmds:[
{c:'ip sla 10',e:'Ustvari meritev.',s:1},
{c:'icmp-echo 198.51.100.1 source-interface GigabitEthernet0/1/0',e:'Kaj pingaš in kje gre ven.',s:1},
{c:'ip sla schedule 10 life forever start-time now',e:'Zaženi meritev.',s:1},
{c:'track 10 ip sla 10 reachability',e:'Objekt, ki sledi rezultatu.',s:2},
{c:'ip route 0.0.0.0 0.0.0.0 203.0.113.1 track 10',e:'Pot velja samo, ko je objekt Up.',s:2},
{c:'delay down 15 up 30',e:'Zakasnitev preklopa.',s:3},
{c:'event track 10 state down',e:'Sprožilec programa EEM.',s:4},
{c:'show track',e:'Stanje objekta in kdo ga uporablja.',s:2}]});

/* ======================================================================= */
A({id:'mcast',short:'Multicast',title:'Multicast – en tok za veliko gledalcev',desc:'Skupina, IGMP, PIM sparse-mode, stičišče RP in preverjanje izvora.',ch:'ospf',
intro:'Kamera pošilja 5 Mb/s. Če jo gleda 100 ljudi, bi moral strežnik poslati 500 Mb/s. Pri **multicastu** pošlje en tok na naslov skupine (239.x.x.x), omrežje pa ga podvoji šele tam, kjer se poti razidejo. Uporabljajo ga IPTV, videonadzor, pozivanje po zvočnikih in borze.',
topo:{w:780,h:380,nodes:[{id:'KAMERA',t:'srv',x:70,y:190,sub:'10.1.30.50'},{id:'R1',t:'r',x:230,y:190,tb:[-90,-165]},{id:'RP',t:'r',x:410,y:190,sub:'Lo0 10.255.0.12',tb:[-95,-165]},{id:'R3',t:'r',x:580,y:190,tb:[-70,-165]},{id:'PC1',t:'pc',x:720,y:90,sub:'gleda'},{id:'PC2',t:'pc',x:720,y:290,sub:'ne gleda'}],
 links:[['KAMERA','R1','10.1.30.0/24','','Gi0/0/0 .1'],['R1','RP','10.0.1.0/30','Gi0/0/1 .1','Gi0/0/0 .2'],['RP','R3','10.0.1.4/30','Gi0/0/1 .5','Gi0/0/0 .6'],['R3','PC1','','Gi0/0/1 .1',''],['R3','PC2','','Gi0/0/2 .1','']]},
scenes:[
{t:'Kdo hoče gledati? (IGMP)',p:'PC1 odpre kamero. Računalnik svojemu prehodu pošlje sporočilo **IGMP**: »hočem skupino 239.1.1.1«. R3 si zapiše, za katerim vmesnikom je gledalec. PC2 ni vprašal, zato ne bo dobil ničesar.',
 pk:[['PC1>R3','IGMP: 239.1.1.1','ctl']],tb:{R3:['IGMP skupine:','239.1.1.1  Gi0/0/1']}},
{t:'Naročilo do stičišča (PIM)',p:`R3 ne ve, kje je kamera. Ve pa za **stičišče RP** ([[ip pim rp-address 10.255.0.12]]), zato naročilo (Join) pošlje proti njemu. Naslov RP mora biti na vseh napravah enak.`,
 pk:[['R3>RP','PIM Join','ctl']],tb:{RP:['(*, 239.1.1.1)','ven: Gi0/0/1']}},
{t:'Pošiljatelj se javi',p:'Kamera začne oddajati. R1 njen prvi paket pošlje na RP (Register). Na RP se pošiljatelj in prejemnik »srečata«.',
 pk:[['KAMERA>R1','239.1.1.1','data'],['R1>RP','Register','ctl',1]],tb:{R1:['(10.1.30.50, 239.1.1.1)','noter: Gi0/0/0']}},
{t:'En tok, podvojen na koncu',p:'Promet teče po drevesu do R3 in samo skozi vmesnik s prejemnikom. Če kamero odpre še PC2, R3 tok podvoji. Povezave pred njim niso nič bolj obremenjene.',
 pk:[['KAMERA>R1>RP>R3>PC1','video 5 Mb/s','data'],['KAMERA>R1>RP>R3>PC1','video','data',1.2]],tb:{R3:['(10.1.30.50, 239.1.1.1)','noter: Gi0/0/0','ven:   Gi0/0/1']}},
{t:'Past: preverjanje izvora (RPF)',p:`Naprava sprejme multicast samo na vmesniku, po katerem bi sama šla **do pošiljatelja**. Tako ni zank. Če na enem vmesniku na poti pozabiš [[ip pim sparse-mode]], se to dvoje ne ujema in videa ni, čeprav ping dela.`,
 hi:['RP'],pk:[['KAMERA>R1>RP','video','bad']],tb:{RP:['Incoming: Null','RPF nbr 0.0.0.0']}}],
cmds:[
{c:'ip multicast-routing',e:'Vklopi usmerjanje multicasta.',s:0},
{c:'ip pim sparse-mode',e:'Na vsakem vmesniku na poti in proti prejemnikom.',s:1},
{c:'ip pim rp-address 10.255.0.12',e:'Stičišče, enako na vseh napravah.',s:1},
{c:'ip igmp version 3',e:'Prejemnik lahko izbere tudi pošiljatelja.',s:0},
{c:'show ip igmp groups',e:'Kdo je naročil katero skupino.',s:0},
{c:'show ip pim neighbor',e:'Sosedje PIM.',s:1},
{c:'show ip mroute',e:'Od kod promet pride in kam gre.',s:3}]});

/* ======================================================================= */
A({id:'utrd',short:'Utrjevanje naprav',title:'Utrjevanje: zapri vse, česar ne potrebuješ',desc:'Gesla tipa 9, močan SSH, zaščita procesorja (CoPP), pogledi za operaterje in dnevnik ukazov.',ch:'varnost',
intro:'Napadalec ne napade najmočnejšega dela omrežja, ampak pozabljeno storitev ali šibko geslo. **Utrjevanje** (hardening) je seznam nastavitev, ki ga izvedeš na vsaki napravi, preden gre v omrežje. Zahtevajo ga tudi pregledi, kot sta NIS2 in ISO 27001.',
topo:{w:740,h:360,nodes:[{id:'ADMIN',t:'pc',x:90,y:90,sub:'10.1.99.10'},{id:'NAPAD',t:'pc',x:90,y:280,sub:'napadalec'},{id:'R1',t:'r',x:380,y:185,tb:[40,-170]},{id:'SYSLOG',t:'srv',x:640,y:185,sub:'10.1.250.10'}],
 links:[['ADMIN','R1','10.1.99.0/24','','Gi0/0/0 .1'],['NAPAD','R1','10.1.110.0/24','','Gi0/0/1 .1'],['R1','SYSLOG','10.1.250.0/24','Gi0/0/2 .1','']]},
scenes:[
{t:'Geslo, ki zdrži',p:`Kdor dobi kopijo konfiguracije, lahko gesla ugiba doma. Geslo tipa 7 razkrije v sekundi, MD5 (tip 5) v nekaj urah. Pri **scrypt** (tip 9) vsak poskus traja dolgo: [[enable algorithm-type scrypt secret Skills@2027]].`,
 hi:['R1'],tb:{R1:['tip 7: takoj','tip 5: ure ali dnevi','tip 9: praktično nikoli']}},
{t:'Močan SSH',p:`Privzeto SSH sprejme tudi stare algoritme. [[ip ssh server algorithm encryption aes256-ctr]] in [[ip ssh dh min size 4096]] pustita samo močne. Starega odjemalca naprava zavrne že pri dogovoru.`,
 pk:[['ADMIN>R1','SSH aes256','ctl'],['NAPAD>R1','SSH 3des','bad',.9]]},
{t:'Poplava na procesor',p:'Pakete skozi napravo usmerja posebno vezje. Paketi **v napravo** (SSH, ping, OSPF) pa gredo v procesor. Nekaj tisoč pingov na sekundo ga zasede in sosedstva OSPF padejo.',
 pk:[['NAPAD>R1','ping','bad'],['NAPAD>R1','ping','bad',.3],['NAPAD>R1','ping','bad',.6]],tb:{R1:['CPU: 99 %','%OSPF-5-ADJCHG: Down']}},
{t:'CoPP: meja za procesor',p:`Politiko QoS pripneš na [[control-plane]]. Za ping in SSH dovoliš 64 kb/s, presežek zavržeš. Skrbnik dela naprej, poplava pa se ustavi pred procesorjem.`,
 pk:[['ADMIN>R1','SSH','ctl'],['NAPAD>R1','ping','bad',.5],['NAPAD>R1','ping','bad',.9]],tb:{R1:['CPU: 4 %','CP-UPRAVLJANJE:','  exceeded → drop']}},
{t:'Kdo je kaj spremenil',p:`[[parser view OPERATER]] operaterju dovoli samo nekaj ukazov. [[log config]] zapiše vsak vpisan ukaz z imenom in uro ter ga pošlje na syslog. Ko nekaj neha delati, pogledaš zadnje spremembe.`,
 pk:[['ADMIN>R1','ukaz','ctl'],['R1>SYSLOG','kdo, kdaj, kaj','upd',1]],tb:{R1:['1 netadmin: interface Gi0/0/2','2 netadmin: shutdown']}}],
cmds:[
{c:'enable algorithm-type scrypt secret Skills@2027',e:'Geslo tipa 9.',s:0},
{c:'ip ssh server algorithm encryption aes256-ctr',e:'Samo AES 256.',s:1},
{c:'ip ssh dh min size 4096',e:'Močna izmenjava ključev.',s:1},
{c:'control-plane',e:'Tu velja politika za procesor.',s:3},
{c:'service-policy input COPP',e:'Uporabi politiko.',s:3},
{c:'parser view OPERATER',e:'Seznam dovoljenih ukazov.',s:4},
{c:'log config',e:'Dnevnik vpisanih ukazov (pod archive).',s:4},
{c:'show policy-map control-plane',e:'Koliko paketov je bilo zavrženih.',s:3}]});

/* ======================================================================= */
A({id:'nadzor',short:'Nadzor in EEM',title:'Nadzor: SNMPv3, traps, EEM in API',desc:'Branje podatkov, takojšnja obvestila, samodejna dejanja in programski dostop.',ch:'varnost',
intro:'O izpadu hočeš izvedeti pred uporabniki. Naprave zato spremlja nadzorni sistem (Zabbix, PRTG), spremembe na desetih napravah hkrati pa naredi orodje, kot je Ansible.',
topo:{w:760,h:370,nodes:[{id:'ZABBIX',t:'srv',x:90,y:100,sub:'10.1.250.10'},{id:'ANSIBLE',t:'srv',x:90,y:285,sub:'10.1.250.20'},{id:'R1',t:'r',x:380,y:190,sub:'Lo0 10.255.0.11',tb:[-95,-180]},{id:'ISP',t:'r',x:640,y:190,sub:'ponudnik'}],
 links:[['ZABBIX','R1','10.1.250.0/24','','Gi0/0/0 .1'],['ANSIBLE','R1','','','Gi0/0/1'],['R1','ISP','203.0.113.0/30','Gi0/1/0 .2','.1']]},
scenes:[
{t:'Zabbix sprašuje (SNMP)',p:`Vsako minuto prebere promet na vmesnikih in obremenitev procesorja. **SNMPv3** zahteva uporabnika in promet šifrira. Pogled ([[snmp-server view POGLED internet included]]) omeji, kaj sme brati.`,
 pk:[['ZABBIX>R1','GET promet?','ctl'],['R1>ZABBIX','842 Mb/s','upd',1.1]],tb:{R1:['skupina NADZOR, v3 priv','bere: POGLED','piše: nič']}},
{t:'Naprava se oglasi sama (trap)',p:`Povezava pade. R1 ne čaka na naslednje vprašanje, ampak takoj pošlje **trap**. Izvor naj bo Loopback0 ([[snmp-server trap-source Loopback0]]), da sistem vedno ve, katera naprava je to.`,
 down:['R1|ISP'],pk:[['R1>ZABBIX','trap: linkDown','upd']],tb:{R1:['Gi0/1/0: down','trap → 10.1.250.10']}},
{t:'Dnevnik, ki ga lahko bereš',p:`Ena okvara sproži na stotine sporočil. [[logging rate-limit all 5 except errors]] jih omeji, [[service sequence-numbers]] oštevilči. Luknja v številkah pomeni, da se je kakšno izgubilo.`,
 pk:[['R1>ZABBIX','syslog 000127','upd'],['R1>ZABBIX','syslog 000128','upd',.9]],tb:{R1:['000127: %LINK-3-UPDOWN','000128: %BGP-5-ADJCHANGE']}},
{t:'EEM: naprava dela namesto tebe',p:`Program se zažene ob uri ([[event timer cron name NOC cron-entry "0 3 * * *"]]) ali ob sporočilu v dnevniku. Dejanja tečejo po številkah: najprej enable, nato ukaz.`,
 hi:['R1'],tb:{R1:['03:00 → SHRANI','1.0 enable','2.0 write memory','3.0 zapiši v dnevnik']}},
{t:'API: nastavitve s programom',p:`[[netconf-yang]] in [[restconf]] odpreta vmesnik, prek katerega Ansible ali Python bere in spreminja nastavitve kot podatke. Dostop omeji z ACL in samo prek HTTPS.`,
 pk:[['ANSIBLE>R1','PATCH /restconf','ctl'],['R1>ANSIBLE','204 uspeh','upd',1.2]]}],
cmds:[
{c:'snmp-server view POGLED internet included',e:'Kaj sme sistem brati.',s:0},
{c:'snmp-server group NADZOR v3 priv read POGLED',e:'Skupina: overjanje in šifriranje, samo branje.',s:0},
{c:'snmp-server host 10.1.250.10 version 3 priv zabbix',e:'Kam gredo traps.',s:1},
{c:'logging rate-limit all 5 except errors',e:'Največ 5 sporočil na sekundo.',s:2},
{c:'event manager applet SHRANI',e:'Ustvari program EEM.',s:3},
{c:'action 2.0 cli command "write memory"',e:'Dejanje programa.',s:3},
{c:'restconf',e:'Vklopi programski vmesnik.',s:4},
{c:'show event manager policy registered',e:'Programi, ki čakajo na dogodek.',s:3}]});

/* ======================================================================= */
A({id:'dot1x',short:'802.1X in MAB',title:'802.1X – vrata se odprejo šele po prijavi',desc:'Prijava prek strežnika RADIUS, MAB za tiskalnike, VLAN za goste in izpad strežnika.',ch:'varnost',
intro:'V sejni sobi je prosta mrežna vtičnica. Brez zaščite je vsak, ki vanjo priklopi računalnik, v omrežju podjetja. Pri **802.1X** stikalo vrata odpre šele, ko prijavo potrdi strežnik RADIUS. Uporabljajo ga podjetja, šole in bolnišnice.',
topo:{w:760,h:380,nodes:[{id:'PC',t:'pc',x:90,y:80,sub:'služben računalnik'},{id:'TISK',t:'pc',x:90,y:200,sub:'tiskalnik'},{id:'GOST',t:'pc',x:90,y:320,sub:'gost'},{id:'ASW',t:'sw',x:380,y:200,tb:[-95,-190]},{id:'NPS',t:'srv',x:640,y:200,sub:['RADIUS','10.1.250.10']}],
 links:[['PC','ASW','','','Gi1/0/10'],['TISK','ASW','','','Gi1/0/11'],['GOST','ASW','','','Gi1/0/12'],['ASW','NPS','','Gi1/0/24','']]},
scenes:[
{t:'Vrata so zaprta',p:`[[authentication port-control auto]]: dokler se naprava ne prijavi, stikalo na vratih sprejema samo prijavo (EAPoL). Vse drugo zavrže, tudi DHCP.`,
 pk:[['PC>ASW','DHCP','bad'],['GOST>ASW','ping','bad',.5]],tb:{ASW:['Gi1/0/10 Unauthorized','Gi1/0/11 Unauthorized','Gi1/0/12 Unauthorized']}},
{t:'Prijava prek RADIUS',p:'Računalnik pošlje ime in geslo ali certifikat. Stikalo prijave **ne preverja samo**, ampak jo posreduje strežniku. Ta odgovori z Accept in lahko določi tudi VLAN.',
 pk:[['PC>ASW','EAP: prijava','ctl'],['ASW>NPS','RADIUS zahteva','ctl',1],['NPS>ASW','Accept, VLAN 110','upd',2.2]],tb:{ASW:['Gi1/0/10 Authorized','  VLAN 110, dot1x']}},
{t:'Tiskalnik: MAB',p:`Tiskalnik 802.1X ne pozna. Stikalo nekaj časa čaka, nato namesto prijave pošlje njegov **naslov MAC** ([[mab]]). Zaščita je šibkejša, saj se MAC da ponarediti, zato mu strežnik dodeli omejen VLAN.`,
 pk:[['ASW>TISK','EAP: kdo si?','ctl'],['ASW>NPS','MAC tiskalnika','ctl',1.3],['NPS>ASW','Accept, VLAN 130','upd',2.4]],tb:{ASW:['Gi1/0/11 Authorized','  VLAN 130, mab']}},
{t:'Gost in izpad strežnika',p:`Gost se ne more prijaviti, zato dobi VLAN 950 samo z internetom ([[authentication event fail action authorize vlan 950]]). Če ne dela **strežnik**, zaposleni ne smejo ostati brez omrežja: [[authentication event server dead action authorize vlan 951]].`,
 pk:[['GOST>ASW','napačna prijava','ctl'],['ASW>NPS','RADIUS','ctl',.8],['NPS>ASW','Reject','bad',1.8]],tb:{ASW:['Gi1/0/12 VLAN 950','  (gostje)']}},
{t:'Sprememba med sejo (CoA)',p:'Protivirusni program na računalniku najde okužbo. Strežnik stikalu sam pošlje zahtevo **CoA**: napravo odklopi ali jo prestavi v karanteno. Stikalo mora za to poslušati ukaze strežnika.',
 pk:[['NPS>ASW','CoA: VLAN 999','upd']],tb:{ASW:['Gi1/0/10 VLAN 999','  (karantena)']}}],
cmds:[
{c:'aaa new-model',e:'Vklopi AAA, brez tega 802.1X ne dela.',s:1},
{c:'aaa authentication dot1x default group radius',e:'Prijave preverja RADIUS.',s:1},
{c:'dot1x system-auth-control',e:'Vklopi 802.1X na stikalu.',s:0},
{c:'authentication port-control auto',e:'Vrata čakajo na prijavo.',s:0},
{c:'dot1x pae authenticator',e:'Stikalo zahteva prijavo.',s:1},
{c:'mab',e:'Rezerva: prijava z naslovom MAC.',s:2},
{c:'authentication event server dead action authorize vlan 951',e:'VLAN ob izpadu strežnika.',s:3},
{c:'show authentication sessions',e:'Kdo je na vratih in kako se je prijavil.',s:2}]});

})();
