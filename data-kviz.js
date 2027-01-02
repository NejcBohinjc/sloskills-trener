/* Kviz za telefon (zavihek #kviz, prikaz kviz.js). Vprašanja za Windows in Linux ter dodatna za Cisco; poglavja Priprave doda kviz.js sam.
   Zapis: »# id|Ime teme«, nato vprašanja: ? vprašanje, ~ vrstica izpisa (neobvezno), = pravilni odgovor, - napačni (vedno 5, kviz vsakič izbere druge 3), ! razlaga.
   [[x]] = koda. Možnosti se prikažejo premešane. Vsi napačni odgovori morajo biti verjetni (pravi ukazi in pojmi), razlaga pove, zakaj so napačni. */
(function(){
const beri=(pod,t)=>{const T=[];let q;t.split('\n').forEach(l=>{const z=l[0],v=l.slice(2);
  if(z==='#'){const[id,ime]=v.split('|');T.push({id,pod,ime,q:[]})}
  else if(z==='?'){q={q:v,o:[],w:'',k:[]};T[T.length-1].q.push(q)}
  else if(z==='~')q.k.push(v);else if(z==='=')q.o.unshift(v);else if(z==='-')q.o.push(v);else if(z==='!')q.w=v});return T};
window.KVIZ=[
...beri('Cisco',String.raw`
# c-usm|Usmerjanje: izbira poti
? Usmerjevalnik pozna 10.1.0.0/16 prek OSPF, 10.1.30.0/24 prek EIGRP (zunanja) in 0.0.0.0/0 statično. Kam pošlje paket za 10.1.30.7?
= Po poti EIGRP, ker ima najdaljšo masko
- Po poti OSPF, ker je 110 manj kot 170
- Po statični poti, ker ima razdaljo 1
- Izmenično po poteh OSPF in EIGRP
- Po poti OSPF, ker /16 zajame več naslovov kot /24
- Po statični poti, ker je privzeta pot vedno prva v tabeli
! Najprej odloča dolžina maske, šele pri enaki maski administrativna razdalja. Razdalje 110, 170 in 1 se tu sploh ne primerjajo, ker gre za tri različna omrežja.
? Isto omrežje 10.2.0.0/16 ponujajo eBGP, OSPF, notranji EIGRP in iBGP. Katera pot pride v tabelo?
= eBGP
- OSPF
- Notranji EIGRP
- iBGP
- eBGP in iBGP, ker sta isti protokol
- Tista z najnižjo metriko
! Razdalje: eBGP 20, EIGRP 90, OSPF 110, iBGP 200. Zmaga najmanjša.
? Statična pot naj bo rezerva poti, ki jo sicer prinese OSPF. Katera razdalja je prava?
= 120
- 90
- 110
- 100
- 1
- 20
! Rezervna pot mora imeti razdaljo, večjo od 110. Pri 90 ali 100 bi statična izpodrinila OSPF, pri 110 pa bi bili razdalji enaki in ne bi bila čista rezerva.
? Statična pot kaže samo na izhodni vmesnik Ethernet, brez naslova naslednjega skoka. Kaj se dogaja?
= Usmerjevalnik za vsak cilj posebej sprašuje z ARP
- Poti ni v tabeli, dokler ne dodaš naslova
- Promet gre na naslov broadcast tega omrežja
- Pot velja samo za sosednjo napravo
- Usmerjevalnik uporabi naslov MAC svojega prehoda
- Paketi se zavržejo, dokler ni nastavljen [[ip classless]]
! Na večdostopnem omrežju brez naslednjega skoka velja cilj za neposredno priključenega. Dela le, če sosed odgovarja s proxy ARP, tabela ARP pa raste.
? V katero omrežje spada 172.16.37.200/22?
= 172.16.36.0
- 172.16.37.0
- 172.16.32.0
- 172.16.38.0
- 172.16.36.128
- 172.16.0.0
! Maska /22 ima v tretjem oktetu korak 4: 32, 36, 40. Naslov 37 je v bloku 36–39.
? Katera nadomestna maska (wildcard) ustreza omrežju s 6 uporabnimi naslovi?
= 0.0.0.7
- 0.0.0.6
- 0.0.0.15
- 0.0.0.3
- 0.0.0.8
- 0.0.0.31
! 6 uporabnih naslovov ima /29, torej 255.255.255.248, obratno 0.0.0.7. 0.0.0.3 je /30 (2 naslova), 0.0.0.15 je /28 (14).
? Zakaj se za povzetek, ki ga oglašuješ, v tabeli pojavi pot v Null0?
= Da paketi za neobstoječa podomrežja ne krožijo po privzeti poti
- Da povzetek dobi manjšo metriko kot posamezna omrežja
- Da sosed ne more sprejeti bolj natančnih poti
- Da se povzetek ohrani tudi, ko vsa podomrežja izginejo
- Da ima povzetek vedno prednost pred potmi drugih protokolov
- Da sosedje povzetka ne oglašujejo nazaj
! Brez Null0 bi paket za neuporabljeno podomrežje odšel po privzeti poti nazaj k sosedu in nastala bi zanka. Samodejni povzetek izgine, ko ni več nobenega podomrežja.

? Ping z RTR-BR-01 na 10.1.10.20 uspe. Računalnik v LAN-u PE-01 svoj prehod doseže, 10.1.10.20 pa ne. Kaj preveriš najprej?
= Ali centrala pozna pot do LAN-a PE-01
- Ali RTR-BR-01 pozna pot do 10.1.10.0/24
- Ali centrala pozna pot do omrežja tunela
- Ali je tunel na obeh straneh up/up
- Ali 10.1.10.20 odgovarja na ICMP
- Ali je IKEv2 na RTR-BR-01 v stanju READY
! Ping z usmerjevalnika ima za izvor naslov tunela, zato dokaže pot tja, tunel in odgovor cilja. Ne dokaže pa poti nazaj do LAN-a. Preveriš jo s [[ping 10.1.10.20 source …]] z naslovom LAN-a.
? DSW-01 kot ABR oglašuje povzetek 10.1.0.0/18. VLAN 130 (10.1.30.0/24) izpade povsod, drugi VLAN-i delajo. Kaj se zgodi s paketom za 10.1.30.5, ki ga dobi RTR-HQ-01?
= Pošlje ga DSW-01, ta pa ga zavrže prek Null0
- Zavrže ga RTR-HQ-01, ker /24 ni več v tabeli
- RTR-HQ-01 ga pošlje po privzeti poti k ponudniku
- Kroži med RTR-HQ-01 in DSW-01, dokler ne poteče TTL
- Pošlje ga DSW-01, ta pa ga po privzeti poti vrne
- Povzetek se umakne, zato ga zavrže RTR-HQ-01
! Povzetek velja, dokler obstaja vsaj eno podomrežje. RTR-HQ-01 pozna samo /18. Na DSW-01 je za /18 pot v Null0 natančnejša od privzete, zato zanke ni.
? RTR-HQ-01 ima rezervno privzeto pot z razdaljo 250, seja BGP s ponudnikom je Established. V tabeli je vseeno ta pot. Kaj je vzrok?
~ RTR-HQ-01#show ip route | include 0.0.0.0/0
~ S*    0.0.0.0/0 [250/0] via 203.0.113.1
= Ponudnik po BGP ne pošilja privzete poti
- Pot eBGP ima razdaljo 200 in je zato slabša
- Statična pot ima vedno prednost pred BGP
- Na RTR-HQ-01 manjka [[network 0.0.0.0]]
- Privzeta pot iz BGP gre samo v tabelo BGP
- Naslednji skok obeh poti je isti, zato obvelja S
! eBGP ima razdaljo 20 in bi izpodrinil 250. Če ga v tabeli ni, privzeta pot ne pride. [[network 0.0.0.0]] bi jo oglaševal ponudniku, ne pa prejel. Preveriš s [[show ip bgp 0.0.0.0]].
? Katere naslove ujame zapis [[10.1.0.0 0.0.254.255]] v ACL?
= 10.1.x.x s sodim tretjim oktetom
- 10.1.x.x z lihim tretjim oktetom
- Vse od 10.1.0.0 do 10.1.254.255
- Samo 10.1.0.0/23
- Vse od 10.1.0.0 do 10.1.1.255
- Samo omrežje 10.1.254.0/24
! V nadomestni maski 1 pomeni »ni pomembno«. 254 je 11111110: zadnji bit tretjega okteta mora biti 0, torej sodo število. Maska ni nujno zvezna.
# c-ospf|OSPF podrobneje
? Sosednji napravi sta FULL, a poti prek te povezave ni v tabeli. Na eni strani piše [[ip ospf network point-to-point]], na drugi nič. Kaj je vzrok?
= Opisa te povezave v bazi LSDB se ne ujemata
- Različna časa hello, zato se poti ne izmenjajo
- Na povezavi ni izvoljenega DR, zato LSA ne potujejo
- Vmesnik point-to-point potrebuje masko /30
- Različni ceni vmesnikov, zato se baza ne uskladi
- Enaka router-id na obeh straneh povezave
! Ethernet broadcast in point-to-point imata oba hello 10 s, zato sosedstvo nastane. Ena stran povezavo opiše z DR, druga brez, zato izračun SPF poti ne uporabi. Ob različnih časih hello sosedstva sploh ne bi bilo.
? DSW-01 ima na segmentu prioriteto OSPF 255, a je DR še vedno DSW-02 s prioriteto 1. Zakaj?
= DSW-02 je bil izvoljen prej, DR pa se ne zamenja sam
- Prioriteta 255 pomeni, da naprava ne kandidira
- DR določa samo najvišji router-id
- Prioriteta velja šele po [[clear ip route *]]
- Prioriteta velja samo na vmesnikih point-to-point
- DSW-02 ima nižji router-id, ki ima prednost pred prioriteto
! Volitve DR nimajo prevzema (preempt). Zamenja se šele ob izpadu ali po [[clear ip ospf process]]. Ne kandidira naprava s prioriteto 0.
? V območju 10 naj usmerjevalnik dobi samo privzeto pot, brez medobmočnih in zunanjih. Kje nastaviš totally stubby?
= [[no-summary]] samo na ABR, navadni stub na vseh v območju
- [[no-summary]] na vseh usmerjevalnikih v območju 10
- Navadni stub samo na ABR
- [[no-summary]] na ASBR, ki prinaša zunanje poti
- [[default-information originate]] na vseh v območju, brez zastavice stub
- [[no-summary]] na vseh, razen na ABR
! Zastavica stub se mora ujemati na vseh v območju, LSA tipa 3 pa ustavlja samo ABR. ASBR na to nima vpliva.
? V stub območju mora usmerjevalnik vnesti statične poti v OSPF. Kateri tip območja to dovoli?
= NSSA
- Totally stubby
- Stub z virtualno povezavo
- Navadni stub z [[default-cost]]
- Območje 0 z nastavljenim [[area 0 range]]
- Totally stubby z izjemo [[no-summary]] na ASBR
! NSSA prenaša zunanje poti kot LSA tipa 7, ABR jih spremeni v tip 5. V stub območju ASBR ni dovoljen, virtualna povezava čezenj pa tudi ne.
? Pot O E2 ima povsod v omrežju metriko 20, čeprav je oddaljena različno daleč. Zakaj?
= Pri E2 se notranja cena do ASBR ne prišteje
- Cena vmesnikov ni nastavljena
- Redistribucija je brez besede [[subnets]]
- Poti E2 imajo vedno administrativno razdaljo 20
- Ker je metrika 20 največja dovoljena za zunanje poti
- Ker ABR ceno zunanjih poti ob prehodu med območji ponastavi
! E2 kaže samo zunanjo metriko, notranja cena odloča šele pri enakih poteh. Pri E1 se cena do ASBR prišteva.
? Do istega omrežja vodita pot O IA s ceno 5 in pot O s ceno 400. Katero izbere OSPF?
= Pot O, ker ima pot znotraj območja vedno prednost
- Pot O IA, ker je njena cena nižja
- Obe, ker imata isto administrativno razdaljo
- Pot O IA, ker prihaja iz hrbteničnega območja
- Obe, promet pa deli v razmerju cen
- Pot O IA, ker LSA tipa 3 prevlada nad tipom 1
! Vrstni red je O, O IA, E1/N1, E2/N2. Cena se primerja šele znotraj iste vrste.
? Povezavi 1 Gb/s in 10 Gb/s imata v OSPF isto ceno 1. Kaj narediš?
= Povsod povečaš referenčno pasovno širino
- Na hitrejši povezavi zvišaš prioriteto OSPF
- Na počasnejši povezavi skrajšaš čas hello
- Nastaviš [[maximum-paths 1]], da izbere hitrejšo
- Na obeh povezavah nastaviš enak [[bandwidth]]
- Hitrejšo povezavo prestaviš v območje 0
! Privzeta referenca je 100 Mb/s, zato imata obe ceno 1. Spremeniti jo moraš povsod, sicer usmerjevalniki računajo različno. Prioriteta vpliva samo na DR.
? Spremeniš [[router-id]], [[show ip ospf]] pa še kaže starega. Zakaj?
= Novi velja šele po ponovnem zagonu procesa OSPF
- Router-id mora biti naslov obstoječega vmesnika
- Loopback ima prednost pred ročnim router-id
- Router-id se zamenja, ko poteče dead timer
- Nastavitev velja šele, ko jo potrdi DR
- Spremeniti ga je treba tudi na vseh sosedih hkrati
! Potreben je [[clear ip ospf process]] ali reload. Ročni router-id ima prednost pred loopbackom in ni nujno naslov vmesnika.
? Kje v OSPF povzameš zunanje poti, ki jih vnaša redistribucija iz EIGRP?
= Na ASBR z [[summary-address]]
- Na ABR z [[area 0 range]]
- Na vmesniku z [[ip summary-address]]
- Na vseh usmerjevalnikih z [[area 0 range]]
- Na ABR z [[summary-address]]
- Na ASBR z [[area 0 range]]
! [[area … range]] na ABR povzema notranje poti med območji. Ukaz na vmesniku je za EIGRP.

? DSW-01 vidi RTR-HQ-01 v stanju INIT, RTR-HQ-01 pa DSW-01 sploh nima na seznamu. Kaj iz tega sledi?
= Hello od DSW-01 do RTR-HQ-01 ne pridejo ali jih ta zavrne
- Hello od RTR-HQ-01 do DSW-01 ne pridejo ali jih ta zavrne
- MTU se razlikuje, zato se izmenjava baze ne začne
- Obe napravi imata isti router-id in se zavračata
- Vmesnik na DSW-01 je pasiven, na RTR-HQ-01 pa ne
- Obe napravi imata prioriteto 0, zato ni DR
! INIT pomeni: slišim soseda, a v njegovem hello ni mojega router-id. RTR-HQ-01 torej DSW-01 ne sliši (ACL, overjanje). S pasivnim vmesnikom DSW-01 soseda sploh ne bi imel, MTU ustavi šele EXSTART.
? Na segmentu so štirje usmerjevalniki OSPF. Med dvema je stanje že eno uro [[2WAY/DROTHER]]. Kaj narediš?
= Nič, za ti dve napravi je to končno stanje
- Uskladiš MTU, ker se je izmenjava baze ustavila
- Uskladiš tip omrežja, ker eden pričakuje DR
- Zaženeš [[clear ip ospf process]], da se volitve ponovijo
- Obema zvišaš prioriteto, ker sta zdaj na 0
- Uskladiš časa hello in dead na obeh straneh
! DROTHER izmenja bazo samo z DR in BDR, z drugimi DROTHER ostane v 2-WAY. Različni časi sosedstva sploh ne bi dovolili, različen MTU bi se ustavil v EXSTART.
? Edina usmerjevalnika na povezavi Ethernet imata oba [[ip ospf priority 0]]. V kakšnem stanju obstaneta?
= 2-WAY, ker DR ni izvoljen
- FULL, ker pri dveh napravah DR ni potreben
- EXSTART, ker ni določeno, kdo je master
- INIT, ker prioriteta 0 ustavi hello
- FULL, poti pa niso v tabeli
- EXCHANGE, ker ni BDR za potrditev
! Ethernet je broadcast, zato potrebuje DR. Prioriteta 0 pomeni, da naprava ne kandidira. Rešitev je prioriteta vsaj 1 na eni strani ali [[ip ospf network point-to-point]] na obeh.
? Do istega omrežja vodita O E1 s ceno 150 in O E2 s ceno 20. Katero pot uporabi OSPF?
= E1, ker ima ta vrsta vedno prednost pred E2
- E2, ker je 20 manj kot 150
- E2, ker se ji notranja cena ne prišteje
- Obe, ker imata isto administrativno razdaljo
- Tisto, katere ASBR je bližje
- E1, vendar samo, če je ASBR v istem območju
! Vrstni red je O, O IA, E1, E2 in šele nato cena. Ceni E1 in E2 se med seboj ne primerjata.
? ABR ima [[area 10 range 10.1.0.0 255.255.192.0]]. V območju 10 so 10.1.10.0/24, 10.1.40.0/24 in 10.1.70.0/24. Kaj vidi območje 0?
= 10.1.0.0/18 in posebej 10.1.70.0/24
- Samo 10.1.0.0/18
- 10.1.0.0/18 in vsa tri omrežja /24
- Samo tri omrežja /24, ker povzetek ne pokrije vseh
- 10.1.0.0/17, ker zajame vsa tri omrežja
- 10.1.0.0/18 in posebej 10.1.40.0/24
! /18 pokrije tretji oktet od 0 do 63. Omrežje 70 je zunaj, zato gre naprej neodvisno od povzetka.
? Območje 10 je NSSA, brez [[no-summary]]. Notranji usmerjevalnik nima privzete poti. Kaj dodaš na ABR?
= [[area 10 nssa default-information-originate]]
- [[default-information originate always]]
- [[area 10 nssa no-redistribution]]
- [[area 10 default-cost 1]]
- [[area 10 stub no-summary]]
- [[area 10 range 0.0.0.0 0.0.0.0]]
! V navadni NSSA ABR privzete poti ne doda sam, samo pri [[no-summary]]. [[default-information originate]] ustvari LSA tipa 5, ki v NSSA ne sme.
? Na obeh straneh je [[ip ospf message-digest-key 1 md5 …]] z enakim ključem, [[ip ospf authentication message-digest]] pa na nobeni. Kaj je res?
= Sosedstvo nastane, a ni overjeno
- Sosedstvo nastane in je overjeno z MD5
- Sosedstvo ne nastane, ker vrsta ni določena
- Sosedstvo nastane, ključ pa se pošilja nešifriran
- Sosedstvo ne nastane, dokler ni ključa v procesu
- Sosedstvo obstane v stanju EXSTART
! Ključ sam overjanja ne vklopi. Preveriš s [[show ip ospf interface]]: če ni vrstice o message digest, overjanja ni.
? OSPF overjaš s key chain in HMAC-SHA-256. Niz in algoritem sta enaka, na eni strani je [[key 1]], na drugi [[key 2]]. Kaj se zgodi?
= Sosedstva ni, ujemati se mora tudi številka ključa
- Sosedstvo nastane, ker se primerja samo niz
- Sosedstvo nastane, ker se številka ključa dogovori
- Sosedstva ni, ker mora OSPF uporabljati ključ 0
- Sosedstvo nastane, a se posodobitve zavračajo
- Sosedstvo obstane v stanju EXCHANGE
! Paket nosi številko ključa. Prejemnik poišče ključ s to številko, in če ga nima, paket zavrže.
? Tunel GRE ima [[bandwidth 100]], referenčna pasovna širina OSPF je privzeta. Kolikšna je cena OSPF?
= 1000
- 1
- 100
- 10
- 10000
- 65535
! Cena = 100 Mb/s : 100 kb/s = 1000. Zato OSPF tunel brez popravka cene ali pasovne širine skoraj nikoli ne izbere.
# c-eigrp|EIGRP in redistribucija
? Najboljša pot ima FD 3000. Rezervna ima skupno metriko 4500, sosed pa zanjo oglašuje 3200. Je feasible successor?
= Ne, ker 3200 ni manj kot 3000
- Da, ker je 3200 manj kot 4500
- Da, ker je 4500 manj kot dvakrat 3000
- Ne, ker 4500 ni manj kot 3000
- Ne, ker 3200 ni manj kot polovica od 4500
- Da, ker sta obe vrednosti večji od 3000
! Pogoj: oglašena razdalja soseda mora biti manjša od FD najboljše poti. Skupna metrika 4500 pri tem ne odloča, dvakratnik pa je stvar variance.
? Nastavil si [[variance 3]], a rezervna pot s FD manj kot trikratnik najboljše ni v tabeli. Zakaj?
= Ne izpolnjuje pogoja feasible successor
- Variance deluje samo pri enakih metrikah
- Manjka še [[traffic-share balanced]]
- Rezervna pot ima drugo številko AS
- Variance mora biti nastavljena tudi na sosedu
- Poti morata imeti isti naslednji skok
! Variance doda samo poti, ki so dokazano brez zanke (feasible successor). Delitev prometa je že privzeto vklopljena.
? Središče DMVPN z EIGRP ne posreduje omrežij ene poslovalnice drugi. Kaj je vzrok?
= Split horizon na vmesniku tunela v središču
- Poslovalnici imata različna router-id
- Samodejno povzemanje na poslovalnicah
- Manjka [[passive-interface]] na tunelu
- Središče nima nastavljenega [[eigrp stub]]
- Poslovalnici nista v istem omrežju tunela
! Vse poslovalnice so na istem vmesniku mGRE, zato split horizon poti ne pošlje nazaj skozenj. Pri ločenih tunelih p2p te težave ni.
? Med stavkoma [[redistribute]] na dveh mejnih usmerjevalnikih se poti vračajo v izvorni protokol. Kaj je prava rešitev?
= Poti ob redistribuciji označiš (tag), označene pa nazaj zavrneš
- Na obeh usmerjevalnikih zvišaš metriko redistribucije
- Redistribucijo pustiš samo v eno smer na obeh
- Na obeh vklopiš [[no auto-summary]]
- Na obeh znižaš administrativno razdaljo zunanjih poti na 90
- Na obeh oglašuješ samo privzeto pot v obe smeri
! Oznaka z route-map prepreči vračanje ne glede na metriko. Višja metrika težavo samo skrije, enosmerna redistribucija pa vzame eni strani poti.
? V klasičnem EIGRP redistribuiraš OSPF brez metrike in brez [[default-metric]]. Kaj vidiš pri sosedih?
= Teh poti ni
- Poti so z metriko 0
- Poti so z oznako D EX in najvišjo metriko
- Poti so, a z administrativno razdaljo 90
- Poti so, a samo pri sosedih z vklopljenim wide metric
- Poti so kot notranje D z metriko OSPF
! Začetna metrika je privzeto neskončna, zato poti ne gredo naprej. Izjema so povezane in statične poti ter drug EIGRP.
? Zakaj poslovno enoto nastaviš kot [[eigrp stub]]?
= Da je sosedje ob izpadu ne sprašujejo za poti
- Da ne prejema nobenih poti razen privzete
- Da se prek nje ne vzpostavi sosedstvo
- Da njene poti dobijo administrativno razdaljo 170
- Da se ji poti pošiljajo samo ob zagonu
- Da s sosedi uporablja unicast namesto multicasta
! Stub ustavi poizvedbe (query) in prepreči, da bi bila tranzit. Poti iz središča še vedno dobi vse.

? Nastavljeno je [[variance 2]]. Katere poti so v tabeli?
~ Pot  FD (metrika)   RD (sosedova)
~ A    10000           8000
~ B    19000           9000
~ C    15000          11000
~ D    21000           8000
= A in B
- A, B in C
- A in C
- A, B in D
- Samo A
- A, B, C in D
! C ni feasible successor (11000 ni manj kot 10000). D je, a 21000 presega 2 × 10000. Veljati morata oba pogoja.
? Katero administrativno razdaljo ima povzetek EIGRP na napravi, ki ga ustvari, in katero pri sosedu?
= 5 na napravi, 90 pri sosedu
- 90 na napravi, 90 pri sosedu
- 5 na napravi, 170 pri sosedu
- 90 na napravi, 5 pri sosedu
- 5 na napravi, 5 pri sosedu
- 0 na napravi, 90 pri sosedu
! Lokalna pot v Null0 ima 5. Sosed povzetek vidi kot navadno notranjo pot EIGRP.
? RTR-BR-01 ima [[eigrp stub connected summary]] in [[redistribute static]]. Statične poti v centrali ni. Zakaj?
= Stub oglašuje samo navedene vrste, manjka [[static]]
- Pri [[redistribute static]] manjka metrika
- Stub oglašuje samo omrežja iz ukaza [[network]]
- Centrala zunanjih poti od soseda stub ne sprejme
- Na tunelu centrale manjka [[no split-horizon]]
- Zunanjo pot EIGRP izpodrine povzetek centrale
! Stub omeji, kaj naprava pove sosedom. Za statične poti metrika ni obvezna, vzame se z izhodnega vmesnika.
? Omrežje partnerja je v EIGRP zunanje (D EX). RTR-HQ-01 ga prenese v OSPF. RTR-HQ-02 ga dobi iz obeh protokolov. Katero pot uporabi?
= Pot OSPF, ker je 110 manj kot 170
- Pot EIGRP, ker je 90 manj kot 110
- Pot EIGRP, ker jo je dobil iz izvornega protokola
- Obe poti, ker je omrežje enako
- Pot OSPF, ker ima nižjo metriko
- Pot EIGRP, ker so zunanje poti OSPF na koncu
! Notranji EIGRP (90) bi zmagal, zunanji (170) izgubi proti vsem potem OSPF. Zato dvojna redistribucija rada naredi ovinek ali zanko.
? V [[redistribute ospf 1 metric 100000 10 255 1 1500]]: kaj pomenijo številke po vrsti?
= Pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU
- Zakasnitev, pasovna širina, zanesljivost, obremenitev, MTU
- Pasovna širina, zakasnitev, obremenitev, zanesljivost, MTU
- Pasovna širina, zanesljivost, zakasnitev, obremenitev, MTU
- Pasovna širina, zakasnitev, zanesljivost, MTU, obremenitev
- Zakasnitev, pasovna širina, obremenitev, zanesljivost, MTU
! Pasovna širina je v kb/s, zakasnitev v desetinah mikrosekunde, 255 je popolna zanesljivost, 1 najmanjša obremenitev.
# c-bgp|BGP in rob omrežja
? Seja eBGP med naslovoma Loopback obeh usmerjevalnikov ne zaživi, ping med njima dela, [[update-source]] je nastavljen. Kaj manjka?
= [[ebgp-multihop 2]]
- [[next-hop-self]]
- [[neighbor … activate]] za IPv6
- [[no synchronization]]
- [[neighbor … password]] na obeh straneh
- [[maximum-paths 2]]
! eBGP privzeto pošilja s TTL 1 in zahteva neposredno povezanega soseda. [[next-hop-self]] vpliva na poti, ne na vzpostavitev seje.
? Ponudnika A in B: želiš, da ves odhodni promet avtonomnega sistema gre prek A. Kateri atribut nastaviš?
= Višji local preference za poti od A
- Višji MED za poti od A
- Daljši AS-path proti A
- Nižji weight za poti od A
- Višji MED za poti od B, poslan ponudniku B
- Nižji local preference za poti od A
! Local preference velja v celem AS in zmaga višji. MED in podaljšan AS-path vplivata na dohodni promet. Weight velja samo na enem usmerjevalniku, višji pa je boljši.
? Kaj dosežeš s podaljšanjem AS-path (prepend) proti ponudniku B?
= Internet do tebe raje pride prek drugega ponudnika
- Tvoj odhodni promet gre raje prek B
- Ponudnik B tvojih omrežij ne oglašuje naprej
- Tvoj AS dobi prednost pri volitvah najboljše poti
- Ponudnik B dobi višji local preference za tvoja omrežja
- Seja s ponudnikom B postane pasivna
! Drugi vidijo pot prek B kot daljšo, zato je rezerva. Na tvoj odhodni promet ne vpliva, oglaševanja pa ne ustavi.
? V iBGP sosed vidi pot, a je ne uporabi, ker je next-hop naslov ponudnika. Kaj nastaviš na robnem usmerjevalniku?
= [[next-hop-self]] proti sosedu iBGP
- [[ebgp-multihop]] proti ponudniku
- [[default-information originate]] v BGP
- [[route-reflector-client]] za soseda
- [[soft-reconfiguration inbound]] za ponudnika
- [[neighbor … send-community]] proti sosedu iBGP
! iBGP naslova next-hop ne spremeni, notranji usmerjevalnik pa poti do ponudnikovega omrežja ne pozna. Route reflector next-hopa ne popravi.
? V BGP oglašuješ javni blok 198.51.100.0/29, ki ga uporabljaš samo za NAT. Kako ga spraviš v tabelo?
= S statično potjo za ta blok v Null0
- Z [[aggregate-address]] brez drugih poti
- Z NAT bazenom, ki pot ustvari sam
- Z [[redistribute nat]] pod BGP
- Z [[default-information originate]] pod BGP
- Z naslovom iz bloka na vmesniku z masko /32
! Stavek network potrebuje v tabeli točno to omrežje in masko. Agregat potrebuje vsaj eno bolj natančno pot v BGP, bazen NAT pa poti v BGP ne prinese.
? Spremenil si route-map za soseda BGP. Kako jo uveljaviš brez prekinitve seje?
= [[clear ip bgp … soft]]
- [[clear ip bgp …]] brez dodatka
- [[clear ip bgp … dampening]]
- [[clear ip bgp … flap-statistics]]
- [[clear ip route *]]
- [[shutdown]] in [[no shutdown]] soseda
! Soft osveži poti z route refresh. Druga in četrta možnost sejo podreta, [[clear ip route]] pa politike BGP ne dotakne.

? Kaj v [[show ip bgp]] pomeni oznaka [[r>]] pred omrežjem?
= Najboljša pot v BGP, v tabeli pa je pot drugega izvora
- Najboljša pot v BGP, prejeta od route reflectorja
- Najboljša pot v BGP, a naslednji skok ni dosegljiv
- Pot je zavrnil vhodni route-map, zato ni v tabeli
- Pot je začasno umaknjena, ker je prepogosto nihala
- Pot je zastarela in čaka na obnovo seje
! r je RIB-failure. Pogosto je vzrok ista predpona iz OSPF, EIGRP ali statične poti. Pot se sosedom BGP privzeto vseeno oglašuje.
? Za isto omrežje imaš tri poti. Katero izbere BGP?
~ Pot  LocPrf  AS-path               MED
~ A    100     64496 64500           10
~ B    100     64497 64499 64500      0
~ C    200     64498 64501 64502 64500  50
= C, ker se local preference primerja pred dolžino AS-path
- A, ker ima najkrajši AS-path
- B, ker ima najnižji MED
- A, ker local preference velja samo za lastne poti
- B, ker se MED primerja pred AS-path
- A in C, ker se promet deli po local preference
! Vrstni red: weight, local preference, lasten izvor, AS-path, origin, MED. Višji local preference zmaga ne glede na AS-path.
? R1, R2 in R3 so v istem AS. Seji iBGP sta R1–R2 in R2–R3. R3 ne dobi poti, ki jih oglašuje R1. Zakaj?
= R2 poti iz iBGP ne posreduje drugim sosedom iBGP
- R3 pot zavrne, ker je v AS-path njegov AS
- R1 svojih poti ne oglaša brez [[next-hop-self]]
- R2 jih posreduje šele, ko so tudi v OSPF
- R3 potrebuje [[ebgp-multihop]], ker R1 ni sosed
- R2 pot posreduje, a s tem izgubi local preference
! To je pravilo split horizon za iBGP. Rešitev je polna mreža sej ali R2 kot route reflector. Znotraj AS se AS-path ne spremeni, zato tam zanke ne zazna.
? Od ponudnika želiš sprejeti samo privzeto pot. Katera vrstica seznama predpon je prava?
= [[permit 0.0.0.0/0]]
- [[permit 0.0.0.0/0 le 32]]
- [[permit 0.0.0.0/0 ge 1]]
- [[permit 0.0.0.0/32]]
- [[deny 0.0.0.0/0 ge 1]]
- [[permit 0.0.0.0/0 ge 32]]
! Brez [[ge]] in [[le]] se mora ujemati natanko dolžina /0. [[le 32]] dovoli vse. Sam [[deny]] ne dovoli ničesar, ker je na koncu še skriti deny.
? Kaj ujame [[ip prefix-list LAN permit 10.1.0.0/16 le 24]]?
= 10.1.0.0/16 in njegova podomrežja do vključno /24
- Samo podomrežja /24 znotraj 10.1.0.0/16
- Podomrežja od /24 do /32 znotraj 10.1.0.0/16
- Samo 10.1.0.0/16 in 10.1.0.0/24
- Podomrežja od /17 do /24, sam /16 pa ne
- Vsa omrežja z masko /16 ali krajšo
! [[le 24]] razširi pogoj od navedene dolžine /16 do /24. Za same /24 bi napisal [[ge 24 le 24]].
# c-nat|NAT in ACL
? Na zunanjem vmesniku je vhodni ACL, strežnik 10.1.40.20 pa je s statičnim NAT objavljen kot 198.51.100.3. Kateri ciljni naslov dovoliš v ACL?
= 198.51.100.3, ker se vhodni ACL preveri pred prevajanjem
- 10.1.40.20, ker se naslov prevede pred ACL
- Oba, ker ACL preveri paket dvakrat
- Naslov zunanjega vmesnika, ker NAT uporablja njega
- 198.51.100.1, ker ACL vidi naslov ponudnika
- 10.1.40.20 v vhodnem in 198.51.100.3 v odhodnem ACL istega vmesnika
! Od zunaj navznoter je vrstni red: vhodni ACL, NAT, usmerjanje. V ACL je zato še javni naslov.
? V ACL za PAT prva vrstica s [[deny]] našteje promet 10.1.0.0/16 → 10.20.0.0/16. Kaj se zgodi s tem prometom?
= Ne prevede se, usmeri pa se normalno
- Usmerjevalnik ga zavrže
- Prevede se s prvim prostim naslovom bazena
- Gre na vmesnik Null0
- Prevede se, a se odgovor zavrže
- Shrani se v vrsto, dokler ne poteče časovnik NAT
! ACL pri NAT samo izbira, kaj se prevaja. Deny pomeni »brez prevajanja«, ne »zavrzi«.
? Razširjeni ACL na vmesniku v smeri [[out]] prepoveduje ICMP. Z istega usmerjevalnika ping skozi ta vmesnik vseeno dela. Zakaj?
= Odhodni ACL ne preverja prometa, ki ga ustvari usmerjevalnik sam
- ICMP se v razširjenem ACL prepove samo na vhodu
- Pravilo ujame odgovore, ne pa zahtev ping
- Pravilo velja šele po [[clear access-list counters]]
- ACL velja samo za promet, ki ga prevede NAT
- Ping uporabi naslov vmesnika, tega pa ACL ne preverja
! Lastni promet naprave gre mimo odhodnega ACL. Zato ACL preizkušaj z druge naprave.
? Po dodajanju ACL na vmesnik sosedstvo OSPF čez nekaj časa pade, ping pa dela. Kaj je manjkalo?
= Dovoljenje za protokol OSPF
- Dovoljenje za UDP 520
- Dovoljenje za TCP 179
- Dovoljenje za ICMP unreachable
- Dovoljenje za protokol 88
- Dovoljenje za UDP 3784
! OSPF je svoj protokol IP (89) in ga ustavi skriti deny na koncu. UDP 520 je RIP, TCP 179 je BGP.
? Kaj naredi [[permit tcp any any established]] na vhodu z interneta?
= Dovoli pakete TCP z zastavico ACK ali RST
- Dovoli samo seje, ki so v tabeli NAT
- Dovoli samo pakete z zastavico SYN
- Spremlja stanje sej kot požarni zid
- Dovoli samo promet TCP na znanih vratih do 1023
- Dovoli pakete seje šele, ko usmerjevalnik vidi celoten začetni dogovor
! Gleda samo zastavice, stanja sej pa ne pozna. Začetni SYN od zunaj se zato ustavi, ponarejen ACK pa ne.

? Gostje še vedno pridejo v notranje omrežje. Kako popraviš?
~ RTR-HQ-01#show access-lists GOSTI
~ Extended IP access list GOSTI
~     10 permit ip 10.1.20.0 0.0.0.255 any (812 matches)
~     20 deny ip 10.1.20.0 0.0.0.255 10.1.0.0 0.0.255.255
= Vrstico 10 izbrišeš in jo dodaš kot 30
- Dodaš 30 z enakim deny in besedo [[log]]
- Dodaš 30 [[deny ip any any]]
- ACL na vmesniku obrneš iz smeri in v out
- V vrstici 20 zamenjaš izvor in cilj
- Vrstico 20 izbrišeš in jo dodaš kot 15
! ACL se bere od zgoraj, prvo ujemanje obvelja. Deny mora biti pred splošnim permit, 15 je še vedno za 10.
? Na SVI VLAN-a 120 je vhodni ACL z edino vrstico [[permit ip 10.1.20.0 0.0.0.255 any]]. Odjemalci ne dobijo naslova DHCP. Zakaj?
= Prva zahteva ima izvor 0.0.0.0, ki ga ACL ne dovoli
- Odgovor strežnika pride na SVI in ga ACL zavrže
- Prva zahteva ima izvor 169.254.x.x, ki ga ACL ne dovoli
- [[ip helper-address]] deluje samo brez ACL na vmesniku
- ACL dovoli IP, zahteva DHCP pa je UDP
- Zahteva ima cilj 255.255.255.255, ki ga [[any]] ne zajame
! Odjemalec še nima naslova. Dodaš [[permit udp host 0.0.0.0 eq bootpc host 255.255.255.255 eq bootps]]. Odgovor strežnika gre skozi SVI v smeri out.
? Strežnik 10.1.40.20 je s statičnim NAT objavljen kot 198.51.100.3. Z interneta dela, notranji računalnik pa 198.51.100.3 ne doseže. Zakaj?
= Cilj se prevede samo pri paketih z vmesnika outside
- Notranji ACL za PAT prevede tudi naslov strežnika
- Statični NAT dovoli samo seje, začete od zunaj
- Usmerjevalnik lastnih javnih naslovov nima v tabeli
- Statični in dinamični NAT ne delujeta hkrati
- Strežnik odgovori z javnim naslovom, ki ga PC zavrne
! Notranji promet vstopi skozi vmesnik inside, tam se prevaja izvor in ne cilj. Običajna rešitev je, da notranji DNS vrne naslov 10.1.40.20.
# c-l2|Stikala, STP in EtherChannel
? Kolikšna je privzeta prioriteta korenskega mostu za VLAN 110 pri rapid-pvst?
= 32878
- 32768
- 4206
- 24686
- 4096
- 32769
! Privzeti 32768 se prišteje številka VLAN (extended system ID): 32768 + 110. 24686 dobiš z [[root primary]], kadar je drugi most na privzeti vrednosti.
? V MST je VLAN 130 v instanci 2, na trunku, ki je za instanco 2 v stanju forwarding, pa ga ni na seznamu dovoljenih. Kaj bo?
= VLAN 130 tam ne dela, čeprav druga pot obstaja
- MST za VLAN 130 samodejno odpre drugo povezavo
- VLAN 130 se preseli v instanco 0
- Stikalo trunk izklopi zaradi neskladja
- VLAN 130 preide na native VLAN trunka
- Stikalo samodejno doda VLAN 130 na seznam
! MST računa drevo po instancah in seznama dovoljenih VLAN-ov ne upošteva. Zato imajo vsi trunki vse VLAN-e iste instance.
? Kateri VLAN-i so v MST v instanci 0?
= Vsi, ki jih nisi preslikal drugam
- Samo VLAN 1
- Samo native VLAN trunkov
- Nobeni, instanca 0 je rezervirana za BPDU
- Samo VLAN-i, ki jih prenaša VTP
- Samo rezervirani VLAN-i 1002–1005
! Instanca 0 (IST) dobi vse nepreslikane VLAN-e, zato morebiten pozabljen VLAN dela, a po drugem drevesu.
? Kaj se zgodi na vratih z root guard, ko tam prispe boljši BPDU?
= Vrata gredo v stanje root-inconsistent, dokler boljši BPDU prihajajo
- Vrata gredo v err-disabled, dokler jih ne vklopiš ročno
- BPDU se zavrže, vrata normalno delujejo naprej
- Stikalo zniža svojo prioriteto, da ostane koren
- Vrata preidejo v learning in čakajo na odločitev sosedov
- Vrata postanejo root port, stikalo pa v dnevnik zapiše opozorilo
! Root guard se sam odpravi, ko boljši BPDU prenehajo. V err-disabled vrže BPDU Guard, BPDU pa tiho zavrže BPDU Filter.
? Med dvema napravama teče ena sama velika datoteka prek EtherChannela 4 × 1 Gb/s. Kolikšna je največja hitrost?
= Približno 1 Gb/s
- Približno 4 Gb/s
- Približno 2 Gb/s
- Odvisno od nastavljenega [[bandwidth]]
- Približno 4 Gb/s, če je porazdelitev po src-dst-ip
- Približno 400 Mb/s, ker se ena seja razdeli z izgubo
! Porazdelitev po zgoščeni vrednosti naslovov eno sejo vedno pošlje po isti povezavi. Skupne 4 Gb/s dosežejo šele številne seje.
? DSW-01 po izpadu spet dela, a aktivni HSRP ostane DSW-02 z nižjo prioriteto. Zakaj?
= Na DSW-01 ni vklopljen preempt
- Na DSW-02 ni vklopljen preempt
- Skupini sta v različnih verzijah HSRP
- Virtualni naslov je že v tabeli ARP odjemalcev
- Na obeh je enaka številka skupine
- DSW-01 ima prekratek čas hello
! Preempt mora imeti tisti, ki vlogo prevzema. Pri različnih verzijah bi bili aktivni obe napravi.
? Kakšen je virtualni MAC za HSRP verzije 2, skupina 110?
= 0000.0c9f.f06e
- 0000.0c07.ac6e
- 0000.5e00.016e
- 0000.0c9f.f110
- 0000.0c9f.f0110
- 0000.5e00.026e
! 110 je šestnajstiško 6e. 0000.0c07.ac je verzija 1, 0000.5e00.01 je VRRP, zadnja možnost pa številke ne pretvori.
? V čem se VRRP privzeto razlikuje od HSRP?
= Preempt je vklopljen brez posebnega ukaza
- Deluje samo med dvema napravama
- Zmaga nižja prioriteta
- Virtualni naslov ne sme biti naslov vmesnika
- Overjanje MD5 je obvezno
- Skupina ima vedno dva aktivna usmerjevalnika
! Pri VRRP je naslov lahko celo resnični naslov vmesnika (prioriteta 255). Tudi pri VRRP zmaga višja prioriteta.

? DSW-01 ima HSRP prioriteto 150 in [[track 1 decrement 30]], DSW-02 prioriteto 110. Preempt je na obeh. Uplink na DSW-01 pade. Kdo je aktiven?
= DSW-01, ker ima še vedno 120
- DSW-02, ker sledenje izklopi skupino
- DSW-02, ker ima zdaj višjo prioriteto
- DSW-02, ker preempt prevzame ob vsakem izpadu
- DSW-01, dokler ne poteče hold time, nato DSW-02
- Oba, ker DSW-01 ne pošilja več hello
! 150 − 30 = 120, kar je več kot 110. Zmanjšanje mora biti večje od razlike, torej vsaj 41.
? ASW-02 ima v eni skupini LACP dva kabla do DSW-01 in dva do DSW-02. Stikali nista v skladu (stack). Kaj nastane?
= Združi se samo par proti enemu od stikal DSW
- Združijo se vsi štirje, ker je številka skupine enaka
- Ne združi se noben kabel, ker se skupina ne ujema
- Nastaneta dva Port-channela z isto številko
- Združijo se vsi štirje, STP pa blokira polovico
- Združijo se vsi štirje, a promet teče samo po dveh
! LACP v eno skupino sprejme samo vrata z istim sistemskim ID soseda. To je zaščita pred napačno povezanimi kabli.
# c-dhcp|DHCP in varnost dostopa
? DHCP strežnik je v drugem omrežju. Kje nastaviš [[ip helper-address]]?
= Na vmesniku L3, ki je prehod odjemalcev
- Na vmesniku L3 pred strežnikom DHCP
- Na dostopnih vratih odjemalca
- Na trunku med stikaloma
- Na vseh vmesnikih L3 po poti do strežnika
- V bazenu DHCP na samem strežniku
! Broadcast odjemalca pride samo do prehoda njegovega VLAN-a. Ta ga kot unicast pošlje strežniku.
? Po čem strežnik DHCP izbere bazen za zahtevo, ki pride prek posrednika?
= Po naslovu, ki ga posrednik vpiše v zahtevo
- Po izvornem naslovu MAC odjemalca
- Po vmesniku, na katerega je zahteva prispela
- Po številki VLAN v oznaki 802.1Q
- Po imenu odjemalca v možnosti 12
- Po prvem bazenu v konfiguraciji, ki ima prost naslov
! Giaddr pove, iz katerega omrežja je odjemalec. Po vmesniku izbere samo pri neposredno priključenih odjemalcih.
? Vklopil si DHCP snooping za VLAN 110, zdaj nihče ne dobi naslova. Kaj si pozabil?
= [[ip dhcp snooping trust]] na povezavi proti strežniku
- [[ip dhcp snooping trust]] na vratih odjemalcev
- [[ip dhcp snooping limit rate]] na povezavi
- [[ip verify source]] na vratih odjemalcev
- [[ip helper-address]] na vratih odjemalcev
- [[switchport port-security]] na povezavi proti strežniku
! Na nezaupanja vrednih vratih stikalo zavrže ponudbe strežnika. Zaupanje na vratih odjemalcev bi zaščito izničilo.
? Po vklopu dinamičnega pregleda ARP (DAI) tiskalnik s statičnim naslovom ne dela več. Zakaj?
= Ni v tabeli vezav, ki jo polni DHCP snooping
- DAI zavrže okvirje ARP brez oznake 802.1Q
- Tiskalnik odgovarja z ARP, ki ga ni nihče zahteval
- DAI na vratih dovoli samo en naslov MAC
- DAI dovoli ARP samo na vratih s trust
- Tiskalnik ima drugačen prehod kot računalniki
! DAI primerja ARP s tabelo DHCP snooping. Za statične naprave potrebuješ ACL za ARP ali ročno vezavo. Število MAC omejuje port security.
? Port security v načinu [[restrict]]: kaj se zgodi ob neznanem naslovu MAC?
= Okvirji se zavržejo, kršitev se zabeleži
- Vrata gredo v err-disabled
- Okvirji se zavržejo brez vsakega zapisa
- Novi naslov zamenja najstarejšega
- Vrata se za minuto izklopijo in se nato sama vrnejo
- Vrata se preselijo v VLAN za goste
! Shutdown vrata izklopi, protect zavrže tiho, restrict zavrže, šteje in obvesti.
? V [[aaa authentication login default group radius local]] strežnik RADIUS zavrne geslo. Kaj sledi?
= Prijava je zavrnjena
- Naprava preveri še lokalne uporabnike
- Naprava vpraša za enable geslo
- Naprava poskusi naslednjo skupino strežnikov
- Naprava ponovi vprašanje istemu strežniku še trikrat
- Prijava uspe s pravicami ravni 1
! Na naslednjo metodo gre samo, kadar strežnik ne odgovori. Zavrnitev je dokončen odgovor.
? Vrata 802.1X: računalnik nima odjemalca 802.1X. Kaj mu lahko omogoči dostop po naslovu MAC?
= MAB
- Port security sticky
- Critical VLAN
- DHCP snooping
- Gostujoči trunk z native VLAN
- Dinamični pregled ARP (DAI)
! MAB pošlje MAC strežniku RADIUS kot uporabnika. Critical VLAN velja, kadar strežnik RADIUS ni dosegljiv.

# c-v6|IPv6
? Kako se pri SLAAC z EUI-64 za MAC 0011.2233.4455 konča naslov?
= 211:22ff:fe33:4455
- 11:22ff:fe33:4455
- 211:22fe:ff33:4455
- 11:2233:4455:fffe
- 200:11ff:fe22:3344:55
- 11:22ff:ff33:4455
! Na sredino gre ff:fe, sedmi bit prvega okteta pa se obrne: 00 postane 02.
? Statična pot IPv6 ima za naslednji skok naslov fe80::1. Kaj še potrebuje?
= Izhodni vmesnik
- Administrativno razdaljo
- Ključno besedo [[permanent]]
- Globalni naslov na istem vmesniku soseda
- Masko /128 za naslov naslednjega skoka
- Vklopljen [[ipv6 enable]] na vmesniku Loopback
! Naslov link-local je lahko na vsakem vmesniku, zato mora usmerjevalnik vedeti, na katerem je sosed.
? Računalniki v VLAN-u dobijo samo naslov fe80::, globalnega pa ne. SVI ima 2001:db8:110::1/64. Kaj manjka na stikalu L3?
= [[ipv6 unicast-routing]]
- [[ipv6 enable]] na SVI
- [[ipv6 address autoconfig]] na SVI
- [[ipv6 nd ra suppress]] na SVI
- [[standby version 2]] na SVI
- Bazen DHCPv6 z domeno skills.local
! Brez usmerjanja IPv6 naprava ne pošilja oglasov RA. [[ipv6 enable]] ob nastavljenem naslovu ni potreben, suppress pa oglase ravno ugasne.
? Kdaj odjemalec kljub SLAAC strežnik DNS dobi prek DHCPv6?
= Ko je v oglasu RA vklopljena zastavica O
- Ko je predpona krajša od /64
- Ko je v oglasu RA izklopljena zastavica A
- Ko usmerjevalnik nima naslova link-local
- Ko je v oglasu RA življenjska doba usmerjevalnika 0
- Ko je naslov usmerjevalnika iz predpone ULA
! O = druge nastavitve prek DHCPv6 (naslov ostane SLAAC). Zastavica M pove, da je prek DHCPv6 tudi naslov, brez zastavice A pa SLAAC ne naredi naslova.
? OSPFv3 se na usmerjevalniku samo z naslovi IPv6 ne zažene. Kaj mu manjka?
= Ročno nastavljen router-id
- Maska /64 na vseh vmesnikih
- Območje 0 na vmesniku Loopback
- Globalni naslov na povezavi do soseda
- Ključ za overjanje IPsec
- Vklopljen OSPFv2 na istih vmesnikih
! Router-id je 32-bitni in se sicer vzame iz naslova IPv4. Sosedstvo teče prek naslovov link-local, zato globalni na povezavi ni potreben.

? [[show ipv6 route]] kaže pot OSPF prek FE80::2, GigabitEthernet0/0/0. [[ping FE80::2]] brez dodatka ne steče. Zakaj?
= Naprava ne ve, skozi kateri vmesnik naj gre
- Naslovi link-local na ping privzeto ne odgovarjajo
- Sosed mora za ping imeti tudi globalni naslov
- Na vmesniku manjka [[ipv6 unicast-routing]]
- Naslednji skok OSPF je samo oznaka, ne pravi naslov
- V tabeli ni poti za omrežje FE80::/10
! Isti FE80::2 je lahko na vsaki povezavi. Zato naprava vpraša za Output Interface, prav tako ga potrebuje statična pot.
# c-wan|GRE, IPsec, DMVPN in VRF
? Zakaj je za GRE, zaščiten z IPsec med istima naslovoma, primernejši način transport?
= Ne doda še ene glave IP
- Ne potrebuje izmenjave ključev
- Omogoča multicast, ki ga tunnel ne
- Skrije naslova obeh usmerjevalnikov
- Omogoča več sosedov na istem tunelu
- Zmanjša šifrirne ključe na polovico
! GRE že ima zunanjo glavo IP z istima naslovoma, način tunnel bi jo podvojil (20 bajtov). Multicast prenaša GRE v obeh načinih.
? [[show crypto ikev2 sa]] kaže READY, prometa prek tunela pa ni, sosedstva EIGRP tudi ne. Kaj preveriš najprej?
= [[show crypto ipsec sa]]: ali rasteta oba števca
- [[show crypto ikev2 proposal]]: ali sta predloga enaka
- [[show ip nat translations]]: ali je UDP 500 preveden
- [[show crypto ikev2 profile]]: ali je identiteta prava
- [[show ip eigrp topology]]: ali je naslednik izbran
- [[show ip interface Tunnel1]]: ali je MTU 1400
! READY pove, da je prva faza uspela, torej so predlog, ključ in UDP 500 v redu. Naslednja stopnja so asociacije IPsec.
? Na vmesnik z naslovom vpišeš [[vrf forwarding GOSTI]]. Kaj se zgodi?
= Naslov IP se odstrani in ga moraš vpisati znova
- Naslov ostane in se prenese v VRF GOSTI
- IOS ukaz zavrne, dokler je na vmesniku naslov
- Vmesnik je hkrati v globalni tabeli in v VRF
- Naslov ostane, a se vmesnik izklopi
- Naslov se spremeni v sekundarnega
! IOS ob menjavi VRF naslov izbriše in to izpiše. Najprej VRF, nato naslov.
? Tunel ima [[vrf forwarding GOSTI]] in [[tunnel vrf INTERNET]]. Kaj pomeni drugi ukaz?
= Cilj tunela se išče v tabeli VRF INTERNET
- Promet iz tunela pride v VRF INTERNET
- Tunel povezuje oba VRF med seboj
- Sosed mora imeti enako imenovan VRF
- Naslov tunela pripada VRF INTERNET
- IPsec ključe išče v VRF GOSTI
! [[tunnel vrf]] velja za zunanje pakete, [[vrf forwarding]] za promet v tunelu. Ime VRF je lokalno.
? DMVPN faza 3: kaj nastaviš, da poslovalnici gradita neposreden tunel?
= [[ip nhrp redirect]] v središču in [[ip nhrp shortcut]] na poslovalnicah
- [[ip nhrp shortcut]] v središču in [[ip nhrp redirect]] na poslovalnicah
- [[tunnel destination]] druge poslovalnice na vsaki
- [[ip nhrp map multicast dynamic]] na vseh
- [[ip nhrp network-id]] različen na vsaki poslovalnici
- [[no ip split-horizon]] na poslovalnicah
! Središče pove, da obstaja krajša pot (redirect), poslovalnica jo vpiše (shortcut). Zadnji ukaz v središču služi multicastu usmerjevalnih protokolov.
? Kaj ponuja mGRE, česar tunel GRE p2p nima?
= En vmesnik za več sosedov brez fiksnega cilja
- Šifriranje prometa brez IPsec
- Delovanje brez naslova IP na tunelu
- Samodejno izbiro usmerjevalnega protokola
- Manjšo glavo kot navaden GRE
- Podporo za multicast, ki je p2p ne zna
! Cilj določi NHRP sproti. Šifriranje še vedno naredi IPsec, tunel pa potrebuje naslov.

? Na RTR-HQ-01 raste samo encaps, na RTR-BR-01 pa samo decaps. Kaj je najverjetneje narobe?
= RTR-BR-01 odgovorov ne pošilja v tunel
- RTR-HQ-01 prometa ne pošilja v tunel
- Skupni ključ se na eni strani razlikuje
- Transform-set se na eni strani razlikuje
- Ponudnik med lokacijama zavrača ESP
- RTR-HQ-01 prejetih paketov ne zna dešifrirati
! Paketi pridejo in se dešifrirajo, torej sta ključ in nabor prava. Nazaj ne gre nič: na RTR-BR-01 preveriš pot do izvornega omrežja.
? Pri vzpostavljanju IKEv2 vidiš NO_PROPOSAL_CHOSEN že v prvi izmenjavi (IKE_SA_INIT). Kaj se ne ujema?
= Algoritmi ali skupina DH v predlogu IKEv2
- Skupni ključ v keyringu na eni od strani
- Šifriranje ali integriteta v transform-set
- Naslov v [[match identity remote]] v profilu
- Način transport ali tunnel v transform-set
- Način overjanja lokalne in oddaljene strani
! V prvi izmenjavi se dogovorijo samo algoritmi IKE. Ključ in identiteta prideta na vrsto v IKE_AUTH, transform-set za njima.
? IKE_SA_INIT uspe, IKE_AUTH pa konča z AUTHENTICATION_FAILED. Kje iščeš?
= V skupnem ključu in identiteti v profilu
- V skupini DH in algoritmih predloga IKEv2
- V transform-set in njegovem načinu
- V požarnem zidu, ki ustavi UDP 500
- V poti do omrežja na drugi strani tunela
- V nastavitvi MTU in MSS na tunelu
! Ker je prva izmenjava uspela, so algoritmi in UDP 500 v redu. Ostane, kdo si in s katerim ključem to dokažeš.
? Podružnica z naslovom 203.0.113.14 se ne poveže, druga z 203.0.113.10 se. Kaj popraviš?
~ crypto ikev2 keyring IKEv2_KEYRING
~  peer PODRUZNICE
~   address 203.0.113.8 255.255.255.248
~   pre-shared-key Skills@2027
~ crypto ikev2 profile IKEv2_PROFILE_INET
~  match identity remote address 203.0.113.10 255.255.255.255
= Naslov v profilu, ker sprejme samo .10
- Masko v keyringu, ker sega samo do .13
- Naslov v keyringu, ker mora biti .9
- Ime peera, ker mora biti enako imenu naprave
- Masko v keyringu, ker mora biti nadomestna
- Keyring, ker vsaka podružnica potrebuje svoj peer
! Keyring /29 pokrije .8 do .15, torej ima ključ za obe. Profil pa z masko /32 sprejme eno samo. Dodaš vrstico za .14 ali uporabiš isti /29.
? Fizična povezava ima MTU 1500. Koliko podatkov IP prenese čisti GRE brez šifriranja, ne da bi razdelil paket?
= 1476 bajtov
- 1400 bajtov
- 1480 bajtov
- 1472 bajtov
- 1460 bajtov
- 1452 bajtov
! GRE doda 4 bajte, nova glava IP 20, skupaj 24. 1400 je varna vrednost, ko je dodan še IPsec, 1460 pa največji MSS brez tunela.
? Podružnica je za domačim usmerjevalnikom, ki dela PAT. Kako potuje šifrirani promet IPsec?
= ESP v paketih UDP na vratih 4500
- ESP neposredno, kot protokol IP 50
- ESP v paketih UDP na vratih 500
- ESP v seji TCP na vratih 443
- AH neposredno, kot protokol IP 51
- ESP v paketih GRE, protokol IP 47
! PAT potrebuje številke vrat, ESP pa jih nima. IKEv2 zazna NAT in preklopi na UDP 4500 (NAT-T). Na vmesnih zidovih morata biti odprta UDP 500 in 4500.
? DMVPN faza 2 z EIGRP: poslovalnici poznata omrežji druga druge, promet med njima pa vedno teče prek središča. Kaj manjka v središču?
= [[no ip next-hop-self eigrp 100]]
- [[no ip split-horizon eigrp 100]]
- [[ip nhrp map multicast dynamic]]
- [[ip nhrp network-id 1]]
- [[tunnel mode gre multipoint]]
- [[no ip summary-address eigrp 100]]
! Središče sebe vpiše kot naslednji skok, zato promet pride k njemu. Brez [[no ip split-horizon]] omrežij sploh ne bi poznali.
# c-odz|BFD, IP SLA in EEM
? Na vmesnikih obeh strani je [[bfd interval …]], [[show bfd neighbors]] pa je prazen. Zakaj?
= Noben protokol še ne uporablja BFD
- BFD potrebuje svoj naslov Loopback
- BFD deluje šele po ponovnem zagonu OSPF
- Intervala na obeh straneh nista enaka
- Na vmesniku manjka [[no shutdown]] za BFD
- BFD seje pokaže samo [[show ip ospf]]
! Ukaz na vmesniku določi samo čase. Sejo sproži protokol, npr. OSPF z [[ip ospf bfd]]. Različni časi niso ovira, napravi se uskladita.
? Privzeta pot prek ponudnika A je vezana na IP SLA, ki pinga 8.8.8.8. Po izpadu A se pot ves čas vklaplja in izklaplja. Zakaj?
= Ping po preklopu uspe prek ponudnika B, zato se pot A vrne
- IP SLA po prvi napaki neha meriti
- Statična pot s sledenjem ne sme imeti rezerve
- Pogostost meritve je krajša od časa [[timeout]]
- Privzeta pot prek B ima previsoko razdaljo
- Naslov 8.8.8.8 ne odgovarja na pakete z izvorom Loopback
! Meritev mora vedno iti prek A: cilj pripneš s statično potjo prek A ali meriš njegov neposredni naslov.
? Nastavil si [[ip sla 1]] in [[track 1 ip sla 1 reachability]], a je track ves čas Down. Kaj manjka?
= [[ip sla schedule 1 life forever start-time now]]
- [[ip sla responder]] na napravi, ki jo meriš
- [[ip sla enable reaction-alerts]]
- [[track 1 list boolean and]]
- [[ip sla logging traps]]
- [[ip route … track 1]] za pot do cilja meritve
! Meritev brez urnika ne teče. Za navaden ping odzivnik na cilju ni potreben.
? Program EEM z [[action 1.0 cli command "configure terminal"]] ne naredi ničesar. Kaj je treba dodati pred tem?
= Ukaz [[enable]] kot prvo dejanje
- Ukaz [[event none]] kot sprožilec
- Ukaz [[action 0.5 wait 5]]
- Ukaz [[terminal length 0]]
- Ukaz [[event manager run]] v konfiguraciji vmesnika
- Ukaz [[action 0.5 syslog msg]]
! EEM začne v uporabniškem načinu, zato je [[configure terminal]] brez [[enable]] neveljaven.

? Naprava A ima [[bfd interval 300 min_rx 300 multiplier 3]], naprava B [[bfd interval 500 min_rx 500 multiplier 3]]. Po kolikšnem času A zazna izpad B?
= 1500 ms
- 900 ms
- 500 ms
- 1200 ms
- 2400 ms
- 1800 ms
! Velja počasnejša od obeh vrednosti: B pošilja na 500 ms, večkratnik je 3. 900 ms bi bilo, če bi imeli obe strani 300.
? V OSPF je [[bfd all-interfaces]], na Gi1/0/2 pa ni ukaza [[bfd interval]]. Kaj velja na tej povezavi?
= Seje BFD ni, izpad zazna dead timer OSPF
- Seja BFD teče s privzetimi 50 ms
- Sosedstvo OSPF pade, ker BFD ne odgovori
- Seja BFD teče z vrednostmi prvega vmesnika
- Sosedstvo OSPF ostane v stanju INIT
- Seja BFD teče, a izpada ne sporoči OSPF
! OSPF se samo prijavi na BFD, časi pa so nastavitev vmesnika. Brez njih BFD na vmesniku ni.
# c-qos|QoS, požarni zid in multicast
? Kaj je razlika med shaping in policing?
= Shaping presežek zadrži v vrsti, policing ga zavrže ali preoznači
- Shaping deluje na vhodu in izhodu, policing samo na izhodu
- Policing presežek zadrži v vrsti, shaping ga zavrže
- Shaping velja samo za govor, policing za podatke
- Shaping promet označi z DSCP, policing ga samo šteje
- Shaping deluje po paketih, policing po sejah
! Ker shaping potrebuje vrsto, deluje samo na izhodu. Policing deluje v obe smeri.
? Razred z ukazom [[priority 512]] ob zasičeni povezavi pošlje 700 kb/s. Kaj se zgodi?
= Presežek nad 512 kb/s se zavrže
- Presežek dobi prostor drugih razredov
- Presežek počaka v vrsti razreda class-default
- Celoten razred izgubi prednost
- Presežek se preoznači v DSCP 0 in pošlje
- Povezava se začasno razširi na 700 kb/s
! Prednostna vrsta je ob zasičenju omejena, da ne izstrada drugih. Zagotovljeno najmanjšo širino brez omejitve da [[bandwidth]].
? Požarni zid po območjih: Gi0/0 je v območju INSIDE, Gi0/1 pa v nobenem. Kaj se zgodi s prometom med njima?
= Zavrže se
- Prepusti se, ker par območij ni določen
- Prepusti se samo v smeri od INSIDE
- Pregleda se po razredu class-default
- Prepusti se, če ga dovoljuje ACL na vmesniku
- Obravnava se kot promet do območja self
! Promet med vmesnikom v območju in vmesnikom brez območja je vedno zavrnjen. Prost je med dvema vmesnikoma istega območja ali dvema brez območja.
? V pravilniku ZBF za par INSIDE → OUTSIDE uporabiš [[pass]] namesto [[inspect]]. Kaj bo narobe?
= Odgovori od zunaj se zavržejo
- Promet navzven se zavrže
- Dovoljen bo samo prvi paket seje
- Zunanji lahko prosto začenjajo seje navznoter
- Promet se dvakrat prešteje v števcih
- Seje se prekinejo po 30 sekundah
! Pass ne ustvari stanja in velja samo v eno smer. Inspect povratni promet dovoli sam.
? PIM sparse-mode: sprejemnik se je prijavil z IGMP, toka pa ni. Kaj preveriš najprej?
= Ali vsi usmerjevalniki poznajo isti RP
- Ali je na vseh vmesnikih dense-mode
- Ali ima izvor naslov iz omrežja sprejemnika
- Ali je skupina v območju 224.0.0.0/24
- Ali je sprejemnik v istem VLAN-u kot RP
- Ali je na sprejemniku IGMP verzije 3
! V sparse-mode se izvor in sprejemnik najprej srečata pri RP. Skupin 224.0.0.0/24 usmerjevalniki sploh ne posredujejo.
? Kaj je pregled RPF pri multicastu?
= Paket mora priti po vmesniku, ki vodi nazaj k izvoru
- Paket mora imeti TTL, večji od praga vmesnika
- Sprejemnik mora biti v unicast tabeli izvora
- RP mora potrditi izvor, preden gre tok naprej
- Paket mora imeti isti cilj kot prijava IGMP sprejemnika
- Usmerjevalnik mora imeti najnižji naslov na segmentu
! Če pride po drugem vmesniku, se zavrže, sicer bi nastajale zanke. Zato asimetrične poti multicast pogosto ustavijo.

? V [[class-map match-all GOVOR]] sta vrstici [[match dscp ef]] in [[match dscp af41]]. Kaj ujame?
= Nobenega paketa
- Pakete z oznako EF ali AF41
- Samo pakete z oznako EF
- Samo pakete z oznako AF41
- Vse pakete z DSCP od AF41 do EF
- Pakete EF, AF41 pa v razred class-default
! Pri [[match-all]] mora veljati vse hkrati, paket pa ima eno samo oznako. Uporabiš [[match-any]] ali obe vrednosti v eni vrstici.
# c-upr|Dostop, NTP, SNMP in dnevniki
? [[logging trap warnings]]: katera sporočila gredo na strežnik syslog?
= Stopnje 0 do 4
- Samo stopnja 4
- Stopnje 4 do 7
- Stopnje 0 do 3
- Stopnje 5 do 7
- Vse stopnje, warnings je samo oznaka
! Nižja številka je resnejša. Nastavljena stopnja zajame sebe in vse resnejše. 0–3 bi bilo [[errors]].
? [[show ntp associations]] kaže strežnik s stratum 16. Kaj to pomeni?
= Strežnik sam ni sinhroniziran
- Strežnik je 16 skokov oddaljen
- Sinhronizacija je uspela na 16 s natančno
- Overjanje NTP je uspelo
- Strežnik uporablja NTP verzije 1
- Strežnik je nastavljen kot [[prefer]]
! Stratum 16 je oznaka za neuporaben čas. Uporabne vrednosti so od 1 do 15.
? Nastavil si [[ntp authentication-key]] in [[ntp trusted-key]], naprava pa čas sprejme tudi od nepodpisanega strežnika. Kaj manjka?
= [[ntp authenticate]]
- [[ntp access-group peer]]
- [[ntp server … prefer]]
- [[ntp master]]
- [[ntp update-calendar]]
- [[service timestamps log datetime]]
! Šele [[ntp authenticate]] vklopi zahtevo po overjanju, pri strežniku pa dodaš še [[key]]. Prefer vpliva samo na izbiro.
`),
...beri('Windows',String.raw`
# w-ad|AD DS in domenski krmilniki
? WIN-AD02 še ni v domeni. Kateri DNS mora imeti, da ga lahko povišaš v dodatni krmilnik?
= Naslov WIN-AD01
- Svoj naslov
- Naslov privzetega prehoda
- 127.0.0.1, nato WIN-AD01
- Javni 8.8.8.8, nato WIN-AD01
- Naslov strežnika DHCP
! Domeno najde po zapisih SRV, ki so samo na AD01. Šele po povišanju ima svoj DNS z repliciranimi conami.
? Kaj naredi [[Install-WindowsFeature AD-Domain-Services]]?
= Namesti vlogo, strežnik pa še ni domenski krmilnik
- Ustvari gozd in znova zažene strežnik
- Strežnik vključi v obstoječo domeno
- Namesti samo orodja za upravljanje
- Namesti vlogo in replicira imenik iz obstoječega krmilnika
- Ustvari domeno, gozd pa dodaš pozneje
! Krmilnik nastane šele z [[Install-ADDSForest]] ali [[Install-ADDSDomainController]]. Orodja doda [[-IncludeManagementTools]].
? Čemu služi geslo DSRM?
= Prijavi v krmilnik, ko imenik ne teče
- Odklepanju zaklenjenega skrbnika domene
- Dodajanju novih krmilnikov v domeno
- Šifriranju replikacije med krmilniki
- Prijavi skrbnika na odjemalcih, ko ni omrežja
- Podpisovanju vozovnic Kerberos
! DSRM je način za obnovitev imenika, kjer računi domene niso na voljo. Nov krmilnik dodaš z računom skrbnika domene.
? Kdaj ti vklopljen AD Recycle Bin ne pomaga?
= Ko je bil uporabnik izbrisan pred vklopom
- Ko je bil uporabnik član več skupin
- Ko je imel uporabnik spremenjeno geslo
- Ko je bila izbrisana tudi njegova OU
- Ko je bil uporabnik izbrisan s PowerShellom
- Ko je bil uporabnik izbrisan na drugem krmilniku
! Koš hrani polne objekte samo od vklopa naprej, z atributi in članstvi. OU moraš obnoviti pred uporabnikom, a gre. Vklopa ni mogoče razveljaviti.
? Kateri krmilnik je privzeti vir časa za celo domeno?
= Nosilec vloge PDC Emulator
- Nosilec vloge Schema Master
- Vsak krmilnik z vlogo Global Catalog
- Krmilnik, na katerem teče DHCP
- Nosilec vloge RID Master
- Krmilnik, ki je v domeni najdlje
! Ostali krmilniki čas vzamejo od njega, odjemalci od svojega krmilnika. Zato zunanji NTP nastaviš na PDC.
? Uporabnik se ne more prijaviti v domeno, ura računalnika zaostaja 12 minut. Zakaj je to težava?
= Kerberos privzeto dovoli največ 5 minut razlike
- DNS zavrne zapise s starejšo uro
- Geslo računalnika poteče ob vsakem zamiku
- Replikacija SYSVOL se ustavi na vseh krmilnikih
- LDAP dovoli samo 10 minut razlike
- Računalnik brez točnega časa ne dobi naslova DHCP
! Vozovnice Kerberos imajo časovni žig. Večji zamik pomeni zavrnjeno overjanje.
? Po povišanju [[net share]] ne pokaže SYSVOL in NETLOGON. Kaj to pomeni?
= Začetna replikacija še ni končana
- Deljenje datotek je v požarnem zidu izklopljeno
- Krmilnik nima vloge Global Catalog
- V domeni še ni nobenega svojega GPO
- Krmilnik nima nameščenih orodij RSAT
- Krmilnik je izgubil vlogo PDC Emulator
! Deljenji nastaneta, ko se SYSVOL prvič uskladi. Dokler ju ni, krmilnik prijav ne streže pravilno.
? Krmilnik DC02 je bil ugasnjen 200 dni, življenjska doba izbrisanih objektov (tombstone) je 180 dni. Kaj narediš?
= Odstraniš ga iz domene in znova povišaš
- Prižgeš ga in počakaš na naslednjo replikacijo
- Prižgeš ga in poženeš [[repadmin /syncall /AdeP]]
- Prižgeš ga in mu znova nastaviš geslo DSRM
- Prižgeš ga in nanj preneseš vlogo PDC Emulator
- Podaljšaš življenjsko dobo na 365 dni in ga prižgeš
! Po tem času je drugod izbris že pozabljen, zato bi DC02 izbrisane objekte vrnil (lingering objects). Podaljšanje dobe tega za nazaj ne popravi.
? Strežnik z vlogo RID Master ne dela že več tednov. Kaj bo najprej opaziti?
= Na krmilniku ni več mogoče ustvariti novih uporabnikov
- Sprememba gesla na drugem krmilniku ne velja takoj
- Shema ne sprejme razširitve za LAPS
- V gozd ni mogoče dodati nove domene
- Ure odjemalcev se začnejo razhajati
- Prijava z obstoječimi uporabniki ne uspe
! Vsak krmilnik ima zalogo RID-ov in dela, dokler je ne porabi. Gesla in čas ureja PDC Emulator, shemo Schema Master, domene Domain Naming Master.
? DC01 z vlogami FSMO je nepovratno pokvarjen. Kako vloge dobiš na DC02?
= [[Move-ADDirectoryServerOperationMasterRole]] z možnostjo [[-Force]]
- [[Move-ADDirectoryServerOperationMasterRole]] brez [[-Force]]
- [[Install-ADDSDomainController]] z istim imenom DC01
- [[netdom query fsmo]] na DC02, nato ponovni zagon
- [[repadmin /syncall]] na DC02, nato ponovni zagon
- [[Uninstall-ADDSDomainController]] na DC02
! Brez [[-Force]] se prenos dogovori s starim nosilcem, ki ga ni. Z njim vlogo prevzameš (seize). DC01 potem ne sme več v omrežje.
# w-ou|OU, uporabniki in skupine
? Zakaj GPO ne moreš povezati na vgrajeni Computers v korenu domene?
= Ker je vsebnik (CN), ne OU
- Ker so računalniki v njem onemogočeni
- Ker nanj vpliva samo Default Domain Controllers Policy
- Ker nima blokade dedovanja
- Ker se vgrajenih objektov ne da replicirati
- Ker sme GPO veljati samo za uporabnike
! GPO povežeš samo na lokacijo, domeno ali OU. Objekti v vsebniku dobijo le politike domene.
? Kaj naredi [[redircmp "OU=Computers,OU=SKILLS,DC=skills,DC=local"]]?
= Novi računalniki ob vključitvi pristanejo v tej OU
- Vse obstoječe računalnike prestavi v to OU
- Na OU poveže privzeto politiko računalnikov
- Uporabnikom dovoli dodajanje računalnikov v to OU
- Ustvari OU Computers, če še ne obstaja
- Računalnike iz te OU izključi iz privzete politike domene
! Velja samo za nove račune brez izrecne OU. Obstoječe prestaviš z [[Move-ADObject]].
? Ustvariš uporabnika z [[New-ADUser -Name "Ana Kos"]] brez drugih parametrov. Kakšen je račun?
= Onemogočen
- Omogočen s praznim geslom
- Omogočen, geslo določi ob prvi prijavi
- Zaklenjen, dokler ga ne odkleneš
- Omogočen, a brez pravice do prijave
- Omogočen z geslom iz politike domene
! Brez gesla in [[-Enabled $true]] je račun onemogočen. Zaklenjen je nekaj drugega: posledica napačnih gesel.
? Po modelu AGDLP: kam dodaš uporabnike in kateri skupini daš pravice na mapi?
= Uporabnike v globalno, pravice domenski lokalni skupini
- Uporabnike v domensko lokalno, pravice globalni skupini
- Uporabnike v univerzalno, pravice neposredno uporabnikom
- Uporabnike in pravice v isto globalno skupino
- Uporabnike v domensko lokalno, to pa v globalno s pravicami
- Uporabnike v skupino Domain Users, pravice skupini Everyone
! Accounts → Global → Domain Local → Permissions. Globalno skupino dodaš v domensko lokalno.
? Skupina za fino politiko gesel (PSO) mora biti kakšna?
= Globalna varnostna
- Domenska lokalna varnostna
- Univerzalna distribucijska
- Globalna distribucijska
- Univerzalna varnostna
- Vgrajena lokalna skupina strežnika
! PSO dodeliš globalni varnostni skupini ali uporabniku. Distribucijske skupine nimajo varnostnega pomena.
? Uporabnika si dodal v skupino s pravico do mape, a dostopa še nima. Kaj najprej?
= Odjava in ponovna prijava
- [[gpupdate /force]] na strežniku
- [[repadmin /syncall]] na odjemalcu
- Ponovni zagon storitve Server
- Brisanje predpomnilnika DNS na odjemalcu
- Ponovno povezavo deljenja z drugo črko pogona
! Članstva so zapisana v žetonu, ki nastane ob prijavi. GPO na članstvo tu ne vpliva.

? [[New-ADUser … -AccountPassword $vrstica.geslo]] pri uvozu iz CSV javi napako o vrsti podatka. Kaj popraviš?
= Geslo pretvoriš v SecureString
- Geslo v CSV zapišeš v narekovajih
- Datoteko CSV shraniš v zapisu UTF-8
- Dodaš parameter [[-Enabled $true]]
- Geslo zapišeš kot zgostitev NTLM
- Parameter zamenjaš s [[-Password]]
! [[ConvertTo-SecureString $vrstica.geslo -AsPlainText -Force]]. Brez [[-Enabled $true]] bi ukaz uspel, račun pa bi bil onemogočen.
# w-dnst|DNS
? [[Add-DnsServerResourceRecordA … -CreatePtr]] ustvari zapis A, zapisa PTR pa ne. Zakaj?
= Ni reverzne cone za to omrežje
- Cona ne dovoli dinamičnih posodobitev
- Ime gostitelja že obstaja kot CNAME
- Strežnik nima posredovalnika
- Zapis A je že starejši od intervala No-refresh
- Zapis PTR nastane šele po replikaciji na drugi DC
! PTR potrebuje cono, npr. 40.1.10.in-addr.arpa. Ob obstoječem CNAME z istim imenom ne bi nastal niti zapis A.
? Kdaj lahko cona uporablja samo varne dinamične posodobitve (Secure)?
= Ko je shranjena v Aktivnem imeniku
- Ko je podpisana z DNSSEC
- Ko ima vsaj dva strežnika NS
- Ko je vklopljeno staranje zapisov
- Ko na njej ni zapisov CNAME
- Ko je strežnik hkrati strežnik DHCP
! Varne posodobitve temeljijo na pravicah v AD. V coni, shranjeni v datoteki, ta izbira ni na voljo.
? No-refresh je 7 dni, Refresh 7 dni, čiščenje je vklopljeno. Kdaj je zapis računalnika, ki se ne oglaša več, najprej primeren za brisanje?
= Po 14 dneh od zadnje osvežitve
- Po 7 dneh od zadnje osvežitve
- Po 14 dneh od vklopa staranja
- Takoj, ko poteče najem DHCP
- Po 7 dneh od nastanka zapisa
- Po 21 dneh od zadnje osvežitve
! Intervala se seštejeta od časovnega žiga. Dejansko ga izbriše naslednje čiščenje po tem.
? Staranje je vklopljeno. Kaj se zgodi z ročno dodanim zapisom A?
= Ostane, ker nima časovnega žiga
- Izbriše se po seštevku obeh intervalov
- Izbriše se ob prvem čiščenju
- Ob prvi osvežitvi postane dinamičen
- Izbriše se, če računalnik več ne odgovarja
- Ostane samo, če ima ustrezen PTR
! Statični zapisi imajo žig 0 in jih čiščenje preskoči, razen če jim staranje ročno vklopiš.
? Staranje si vklopil na coni, stari zapisi pa ostajajo tudi po mesecu dni. Kaj manjka?
= Čiščenje (scavenging) na strežniku
- Dovoljenje za prenos cone
- Zapis PTR za vsak računalnik
- Krajši TTL v zapisu SOA
- Ponovna registracija z [[ipconfig /registerdns]] na vseh odjemalcih
- Vloga DHCP na istem strežniku
! Cona pove, kateri zapisi so stari, briše pa jih strežnik. Vklopiti je treba oboje.
? Certifikati kažejo na pki.creditbank.com. Domena AD je creditbank.local. Kje mora biti zapis pki?
= V coni creditbank.com
- V coni creditbank.local
- V coni _msdcs.creditbank.local
- V coni pki.creditbank.local
- V reverzni coni strežnika WIN-CRLCA
- V posredovalniku za creditbank.com
! Odjemalec išče točno ime iz certifikata. Vzdevek v creditbank.local bi bil pki.creditbank.local.
? Kateri zapis odjemalec išče, da najde domenski krmilnik?
= SRV _ldap._tcp.dc._msdcs.<domena>
- SRV _ldap._udp.<domena>
- CNAME _msdcs.dc.<domena>
- SRV _kpasswd._tcp.dc._msdcs.<domena>
- NS skills.<domena>
- A _msdcs.<domena>
! Zapise SRV registrira storitev Netlogon. Če manjkajo, jih obnoviš z njenim ponovnim zagonom.
? Zakaj je conditional forwarder za partner.si boljši od navadnega posredovalnika?
= K drugemu strežniku gredo samo poizvedbe za to domeno
- Hrani celotno kopijo cone partner.si
- Poizvedbe za partner.si šifrira
- Deluje tudi, ko strežnik partnerja ne dela
- Sprejme samo varne dinamične posodobitve partnerja
- Odgovore partnerja podpiše z DNSSEC
! Navadni posredovalnik dobi vse neznane poizvedbe. Kopijo cone hrani sekundarna cona.

? Odjemalec ima strežnika DNS 10.1.40.10 (DC) in 8.8.8.8. Občasno ne najde skills.local. Zakaj?
= 8.8.8.8 odgovori, da imena ni, in to obvelja
- 8.8.8.8 ne odgovori, zato poizvedba prepozno pride do DC
- DC odgovore za skills.local posreduje na 8.8.8.8
- Odjemalec oba odgovora primerja in izbere javnega
- DC zavrne odjemalca, ki uporablja še drug strežnik
- 8.8.8.8 vrne zastarel zapis iz predpomnilnika
! Odgovor »ne obstaja« je veljaven odgovor. Odjemalci v domeni zato uporabljajo samo domenske strežnike, ti pa imajo posredovalnik.
? [[nslookup]] ob zagonu izpiše »Default Server: UnKnown«, poizvedbe pa delajo. Kaj manjka?
= Zapis PTR za naslov strežnika DNS
- Zapis A za ime strežnika DNS
- Posredovalnik na strežniku DNS
- Domenska pripona na odjemalcu
- Zapis NS v coni skills.local
- Zapis SRV za storitev DNS
! nslookup za naslov strežnika poišče ime v reverzni coni. Na razreševanje drugih imen to ne vpliva.
# w-dhcpt|DHCP
? Strežnik DHCP v domeni ima obseg, odjemalci pa ne dobijo naslovov. Storitev teče. Kaj preveriš najprej?
= Ali je strežnik avtoriziran v AD
- Ali je odjemalec že član domene
- Ali ima obseg nastavljen failover
- Ali je cona DNS varna
- Ali je maska obsega krajša od /24
- Ali ima strežnik dinamičen naslov iz istega obsega
! Neavtoriziran strežnik v domeni naslovov ne deli ([[Add-DhcpServerInDC]]). Odjemalcu za najem ni treba biti v domeni.
? DNS strežnik je nastavljen na ravni strežnika, obsega in rezervacije, vsakič drugače. Kaj dobi rezervirani računalnik?
= Vrednost z rezervacije
- Vrednost z obsega
- Vrednost s strežnika
- Vse tri vrednosti po vrsti
- Vrednost, nastavljeno zadnjo
- Vrednost z obsega in rezervacije
! Bolj natančna raven prepiše splošnejšo: strežnik < obseg < rezervacija.
? Zakaj za dinamične posodobitve DNS nastaviš namenski račun, če DHCP teče na krmilniku?
= Da zapisi niso v lasti računa krmilnika
- Ker krmilnik v DNS sicer ne more pisati
- Da lahko odjemalec zapis ureja sam
- Ker se zapisi PTR sicer ne ustvarijo
- Da se zapisi ob izteku najema izbrišejo
- Ker DHCP na krmilniku sicer ni avtoriziran
! V varni coni sme zapis spreminjati njegov lastnik. S skupnim računom zapise posodabljata oba strežnika DHCP, krmilnik pa ne uporablja svojih visokih pravic.
? Razlika med načinoma failover Load Balance in Hot Standby?
= Pri Load Balance delita oba, pri Hot Standby eden čaka
- Pri Load Balance ima vsak svoj obseg, pri Hot Standby skupnega
- Hot Standby podpira več kot dva strežnika
- Load Balance deluje samo v istem podomrežju
- Load Balance je za IPv4, Hot Standby za IPv6
- Pri Hot Standby se najemi ne replicirajo
! V obeh načinih sta strežnika natanko dva in imata isti obseg z repliciranimi najemi.
? Spremenil si obseg na DC01, ki je v razmerju failover. Na DC02 spremembe ni. Zakaj?
= Nastavitve obsega se ne prenašajo same
- Failover prenaša samo rezervacije
- DC02 mora biti najprej v stanju Partner Down
- Spremembo prenese replikacija AD čez 15 minut
- Najprej je treba izbrisati vse najeme
- DC02 sprejme spremembe samo prek DHCP Relay
! Samodejno se prenašajo najemi. Nastavitve pošlješ z [[Invoke-DhcpServerv4FailoverReplication]].

# w-gpot|GPO in politika gesel
? V kakšnem vrstnem redu se uporabijo politike?
= Lokalna, lokacija, domena, OU
- Lokacija, lokalna, OU, domena
- Domena, lokacija, OU, lokalna
- OU, domena, lokacija, lokalna
- Lokalna, domena, lokacija, OU
- Lokalna, OU, domena, lokacija
! Zadnja zmaga, zato pri sporu velja najbližja OU.
? OU ima Block Inheritance, politika na domeni pa je Enforced. Kaj velja v OU?
= Politika domene
- Samo politike te OU
- Nobena, ker se pravili izključita
- Tista, ki je bila povezana pozneje
- Samo varnostne nastavitve politike domene
- Politika domene, a samo za računalnike
! Enforced premaga blokado in tudi politike nižje v drevesu.
? GPO z uporabniškimi nastavitvami povežeš na OU, v kateri so samo računalniki. Kaj se zgodi uporabnikom na teh računalnikih?
= Nič, razen če vklopiš loopback
- Dobijo jih ob naslednji prijavi
- Dobijo jih po [[gpupdate /force]]
- Dobijo jih samo lokalni skrbniki
- Dobijo jih, ker ima računalnik prednost
- Dobijo jih samo uporabniki iz drugih domen
! Uporabniške nastavitve se iščejo po OU uporabnika. Loopback processing pove, naj se upošteva OU računalnika.
? Strožjo dolžino gesla za domenske račune nastaviš v GPO na OU z uporabniki. Kaj se zgodi?
= Za domenske račune se ne spremeni nič
- Velja samo za uporabnike v tej OU
- Velja po naslednji menjavi gesla
- Velja, če je GPO nastavljen kot Enforced
- Velja, ko OU nastaviš Block Inheritance
- Velja samo za račune, ki so člani Domain Admins
! Politika gesel domene se bere s korena domene. Za izjeme uporabiš fino politiko (PSO).
? Za uporabnika prek dveh skupin veljata PSO s Precedence 10 in 50. Kateri zmaga?
= 10
- 50
- Strožji od obeh
- Oba, nastavitve se združijo
- Noben, obvelja Default Domain Policy
- Tisti, ki je bil ustvarjen zadnji
! Manjša številka ima prednost, vedno velja en sam PSO. Če je PSO dodeljen neposredno uporabniku, zmaga ta.
? Zakaj poleg zgodovine gesel nastaviš še najnižjo starost 1 dan?
= Da se uporabnik ne vrne takoj na staro geslo
- Da se novo geslo replicira na vse krmilnike
- Da se račun ob pogosti menjavi ne zaklene
- Da uporabnik geslo zamenja najmanj enkrat na dan
- Da novo geslo začne veljati šele naslednji dan
- Da skrbnik menjavo v enem dnevu lahko razveljavi
! Brez najnižje starosti zgodovino obideš v nekaj minutah.
? [[LockoutDuration 0]] v politiki zaklepanja pomeni:
= Račun ostane zaklenjen, dokler ga skrbnik ne odklene
- Zaklepanje je izklopljeno
- Račun se odklene takoj po pravilnem geslu
- Račun se zaklene že ob prvem napačnem geslu
- Račun se odklene po privzetih 30 minutah
- Račun je zaklenjen, dokler se števec ne ponastavi
! Zaklepanje izklopi [[LockoutThreshold 0]], ne trajanje 0.
? Iz varnostnega filtra GPO odstraniš Authenticated Users in dodaš skupino uporabnikov. Politika ne dela več. Kaj manjka?
= Pravica branja za računalnike
- Pravica Apply za skrbnike domene
- Povezava na vsebnik Users
- Filter WMI za verzijo sistema
- Nastavitev Enforced na povezavi
- Pravica Read za skupino Domain Admins
! Politiko uporabnika bere računalnik v svojem imenu. Authenticated Users ali Domain Computers zato potrebujejo vsaj Read.

? GPO A na domeni in GPO B na OU nastavljata isto vrednost, oba sta Enforced. Kateri obvelja v tej OU?
= A, ker pri Enforced zmaga višja raven
- B, ker se OU obdela zadnja
- B, ker je bližje uporabniku
- Tisti z nižjo številko link order
- Nobeden, obvelja privzeta vrednost
- Tisti, ki je bil spremenjen zadnji
! Brez Enforced bi zmagal B. Enforced vrstni red obrne: nižja raven višje ne more preglasiti.
? Na isti OU sta povezana GPO z link order 1 in 2, oba nastavljata isto vrednost. Kateri obvelja?
= Link order 1, ker se obdela zadnji
- Link order 2, ker se obdela zadnji
- Link order 1, ker se obdela prvi
- Link order 2, ker ima večjo težo
- Tisti, ki je bil povezan prej
- Tisti z ožjim varnostnim filtrom
! Povezave na isti ravni se obdelajo od največje številke proti 1. Kar se obdela zadnje, ostane.
? Loopback je v načinu Merge. GPO uporabnika in GPO na OU računalnika nastavita isto uporabniško vrednost. Kaj obvelja?
= Vrednost iz GPO na OU računalnika
- Vrednost iz GPO na OU uporabnika
- Strožja od obeh vrednosti
- Nobena, v načinu Merge se izključita
- Vrednost iz GPO z nižjo številko link order
- Vrednost iz politike na ravni domene
! Pri Merge se politike računalnika obdelajo za uporabnikovimi, zato ob sporu zmagajo. Pri Replace se uporabnikove sploh ne berejo.
? Preusmeritev map (Folder Redirection) si nastavil v GPO in pognal [[gpupdate /force]]. Mapa je še vedno lokalna. Kaj sledi?
= Odjava in ponovna prijava uporabnika
- Ponovni zagon krmilnika domene
- [[gpupdate /target:computer]] na odjemalcu
- Povezava GPO tudi na OU z računalniki
- Vklop loopback v načinu Replace
- Vklop Enforced na povezavi GPO
! Preusmeritev map in namestitev programov se izvedeta samo ob prijavi oziroma zagonu, ne med delom.
# w-laps|LAPS
? V politiki LAPS si nastavil dolžino in kompleksnost, gesel v AD pa ni. Kaj je najverjetneje izpuščeno?
= Backup directory ni nastavljen na Active Directory
- Lokalni skrbnik je preimenovan
- Gozd nima vklopljenega Recycle Bin
- Računalniki nimajo certifikata
- Uporabnik ni skrbnik domene
- Politika je povezana na OU z računalniki namesto na uporabnike
! Dokler ni cilja za shranjevanje, LAPS gesla ne upravlja in drugih nastavitev ne upošteva.
? Čemu služi [[Set-LapsADComputerSelfPermission]]?
= Računalnikom v OU dovoli zapis svojega gesla
- Skrbnikom dovoli branje gesel v OU
- Shemo razširi z atributi LAPS
- Vsem računalnikom takoj zamenja geslo
- Skrbnikom dovoli ponastavitev gesla računalnika
- Na OU poveže privzeti GPO za LAPS
! Branje daš z [[Set-LapsADReadPasswordPermission]], shemo razširi [[Update-LapsADSchema]], takojšnjo menjavo pa naredi [[Reset-LapsPassword]] na računalniku.
# w-pki1|PKI: korenski CA
? CAPolicy.inf si v C:\Windows kopiral po namestitvi AD CS. Kaj je z nastavitvami?
= Pri namestitvi niso bile upoštevane
- Veljajo po [[Restart-Service certsvc]]
- Veljajo po objavi novega CRL
- Veljajo za vse pozneje izdane certifikate
- Veljajo samo za CRL, ne pa za certifikat
- Veljajo po [[certutil -setreg]] z istimi vrednostmi
! Datoteka se bere ob postavitvi CA in ob obnovi njegovega certifikata. Ponovni zagon storitve je ne prebere.
? Na korenskem CA spremeniš CDP po tem, ko je že izdal certifikat za SUBCA. Kaj je z njim?
= Ima stari naslov, treba ga je izdati znova
- Naslov se popravi ob naslednji objavi CRL
- Naslov se popravi z [[certutil -dspublish]]
- Naslov se popravi po zagonu SUBCA
- Naslov se popravi z [[gpupdate /force]] na SUBCA
- Naslov je v registru SUBCA, zato ga popraviš tam
! CDP in AIA se zapišeta v certifikat ob izdaji, podpisane vsebine pa ni mogoče spremeniti.
? ROOTCA izda certifikat SUBCA z veljavnostjo 1 leto, čeprav želiš 5. Kaj je treba nastaviti pred izdajo?
= [[CA\ValidityPeriodUnits]] na ROOTCA
- RenewalValidityPeriodUnits na SUBCA
- [[CA\CRLPeriodUnits]] na ROOTCA
- Veljavnost v predlogi SubCA na ROOTCA
- Dolžina ključa v zahtevi SUBCA
- [[CA\CRLOverlapUnits]] na SUBCA
! Standalone CA predlog nima, veljavnost izdanih certifikatov določa register. Nato je potreben ponovni zagon certsvc.
? Po [[certutil -setreg CA\CRLPeriodUnits 6]] se ni spremenilo nič. Kaj manjka?
= [[Restart-Service certsvc]], nato [[certutil -crl]]
- [[certutil -dspublish]], nato [[gpupdate]]
- [[certutil -pulse]], nato prijava
- [[certreq -submit]], nato [[certutil -resubmit]]
- [[Install-AdcsCertificationAuthority]], nato ponovni zagon
- [[certutil -installcert]], nato [[iisreset]]
! Storitev register prebere ob zagonu, nov CRL pa ima novo trajanje šele ob objavi.
? Zakaj ima korenski CA CRL za 6 mesecev in brez delta CRL?
= Ker ga ročno prižgeš samo za objavo CRL
- Ker Standalone CA ne podpira krajšega časa
- Ker delta CRL deluje samo prek LDAP
- Ker root nikoli ne prekliče certifikata
- Ker ga odjemalci shranijo za največ 6 mesecev
- Ker SUBCA sicer zavrne certifikat korena
! Izklopljen CA ne more objavljati vsak dan. SUBCA, ki je stalno prižgan, ima kratek CRL in delta.

? ROOTCA je bil ugasnjen 7 mesecev, njegov CRL velja 6 mesecev. Kaj se zgodi najprej?
= Storitev certsvc na SUBCA se ne zažene
- SUBCA sam podpiše nov CRL za korenski CA
- Odjemalci korenskemu certifikatu ne zaupajo več
- Certifikat korenskega CA poteče skupaj s CRL
- Težave ni, ker je korenski CA zaupanja vreden
- Težave ni, ker SUBCA objavlja svoj delta CRL
! CRL korena lahko podpiše samo koren. Prižgeš ga, objaviš s [[certutil -crl]] in datoteko kopiraš na CDP.
# w-pki2|PKI: SUBCA, CRL in predloge
? Storitev certsvc na SUBCA se ne zažene, koda 0x80092013. Kaj to pomeni?
= CRL korenskega CA ni dosegljiv ali je potekel
- Certifikat SUBCA je na korenskem CA preklican
- Zasebni ključ ne ustreza certifikatu
- Ime CA v certifikatu je napačno
- Predloga za SUBCA na korenskem CA ni objavljena
- Baza CA že vsebuje drug certifikat
! Preveri DNS pki, spletni strežnik in ali je datoteka root.crl res na naslovu iz certifikata. Certifikat ni pokvarjen.
? Osnovni CRL se prek spleta prenese, delta CRL pa vrne napako 404.11. Kaj nastaviš v IIS?
= [[allowDoubleEscaping]], ker ima ime znak +
- Directory Browsing, ker mapa nima strani
- Anonimni dostop, ker odjemalec ni prijavljen
- Vrsto MIME za končnico .crl
- Veljavnost SSL certifikata spletnega strežnika
- Število sočasnih povezav skupine aplikacij
! IIS znak + v poti privzeto zavrne. Brez brskanja po mapi bi bila napaka 403.14, pri dostopu pa 401.
? Zakaj naj bo naslov CDP [[http]] in ne [[https]]?
= Za preverjanje certifikata strežnika bi spet potreboval CRL
- Ker IIS datotek .crl prek TLS ne streže
- Ker CRL vsebuje podatke, ki niso za javnost
- Ker certifikat strežnika ne sme izdati isti CA
- Ker https deluje samo znotraj domene
- Ker odjemalec pri https CRL vedno vzame iz predpomnilnika
! Nastal bi krog. CRL je podpisan, zato šifriranje prenosa ni potrebno.
? SUBCA ne more objaviti CRL v \\WIN-CRLCA\CRL. Pravice deljenja so Full Control. Kaj preveriš?
= Pravice NTFS za račun WIN-SUBCA$
- Pravice NTFS za prijavljenega skrbnika
- Anonimni dostop v IIS
- Članstvo WIN-CRLCA$ v Domain Admins
- Predlogo certifikata za spletni strežnik
- Odprt port 443 na WIN-SUBCA
! CA objavlja z računom računalnika, velja pa strožja od pravic deljenja in NTFS.
? V nastavitvi CRLPublicationURLs je predpona [[65:]]. Kaj pomeni?
= Sem objavi osnovni in delta CRL
- Ta naslov vpiši v CDP izdanih certifikatov
- Sem objavi osnovni CRL, delta pa ne
- Sem objavi delta CRL, osnovnega pa ne
- Ta naslov vpiši v razširitev AIA
- Naslov delta CRL vpiši v osnovni CRL
! 65 = 1 (objavi CRL) + 64 (objavi delta). V CDP gre naslov z 2, v CRL za iskanje delta s 4, skupaj 6.
? Prilagojena predloga je v certtmpl.msc, pri zahtevi certifikata pa je ni. Kaj najprej?
= Predlogo objaviš na CA
- Predlogo izvoziš v GPO
- Na odjemalcu poženeš [[certutil -crl]]
- CA spremeniš v Standalone
- Predlogo podvojiš z novim imenom
- Predlogi podaljšaš veljavnost
! Predloga v AD še ni ponujena: [[Add-CATemplate]] ali Certificate Template to Issue. Standalone CA predlog sploh ne pozna.
? Katere pravice potrebuje skupina na predlogi za samodejno izdajo?
= Read, Enroll in Autoenroll
- Samo Autoenroll
- Enroll in Write
- Read in Full Control
- Enroll in Modify Owner
- Read in Write za skupino Domain Computers
! Poleg pravic potrebuješ še GPO za samodejno vpisovanje. Write bi dovolil spreminjanje predloge, kar je varnostna luknja.
? Predloga ima veljavnost 10 let, register SUBCA 5 let, SUBCA pa poteče čez 3 leta. Koliko velja nov certifikat?
= 3 leta
- 5 let
- 10 let
- Zahteva je zavrnjena
- 12 let, kolikor velja koren
- 1 leto, privzeto za Enterprise CA
! Velja najkrajši od treh: certifikat ne more preživeti CA, ki ga je izdal.
? [[certreq -submit]] na korenskem CA vrne »Certificate request is pending«. Kako nadaljuješ?
= [[certutil -resubmit <ID>]], nato [[certreq -retrieve <ID>]]
- [[certreq -accept <ID>]], nato [[certutil -crl]]
- [[certutil -installcert <ID>]], nato zagon certsvc
- [[certreq -new]], nato ponovni [[-submit]]
- [[certutil -dspublish <ID>]], nato [[gpupdate /force]]
- [[certutil -revoke <ID>]], nato ponovna oddaja
! Standalone CA zahteve zadrži za ročno odobritev. [[-installcert]] pride šele na SUBCA z dobljenim certifikatom.
? Root si objavil s [[certutil -dspublish -f root.cer RootCA]]. Odjemalec v domeni mu še ne zaupa. Kaj sproži prenos?
= [[gpupdate /force]] na odjemalcu
- [[certutil -crl]] na ROOTCA
- [[certutil -pulse]] na ROOTCA
- [[repadmin /kcc]] na krmilniku
- [[Restart-Service certsvc]] na SUBCA
- [[iisreset]] na CRLCA
! Odjemalci objavljene korene iz AD prenesejo ob osvežitvi politike ali vpisovanja certifikatov.

? Odjemalci zaupajo korenskemu CA, spletna stran pa nekaterim javi neznanega izdajatelja. Strežnik pošilja samo svoj certifikat. Kaj manjka?
= Certifikat SUBCA v verigi, ki jo pošilja strežnik
- Certifikat ROOTCA v verigi, ki jo pošilja strežnik
- Ime strani v polju Subject Alternative Name
- Dosegljiv CRL, ki ga objavlja SUBCA
- Zasebni ključ v shrambi na odjemalcu
- Namen Server Authentication v predlogi
! Odjemalec mora sestaviti pot do korena. Nekateri vmesni certifikat že imajo ali ga prenesejo prek AIA, zato napaka ni povsod.
# w-dat|Datoteke, DFS in kvote
? Uporabnik naj map, ki jih ne sme brati, sploh ne vidi. Kaj vklopiš?
= Access-based enumeration
- Blokado dedovanja NTFS
- Skrito deljenje z znakom $
- Aktivni filter datotek
- Mehko kvoto FSRM na mapi
- Predpomnjenje brez povezave (offline files)
! $ skrije celotno deljenje vsem. Prekinjeno dedovanje pravice spremeni, map pa ne skrije.
? Kaj pomenijo oznake [[(OI)(CI)(IO)F]] pri [[icacls]]?
= Poln dostop samo za vsebino mape, ne za mapo samo
- Poln dostop za mapo in vso vsebino
- Poln dostop samo za datoteke v tej mapi
- Poln dostop samo za lastnika mape
- Poln dostop samo za podmape prve ravni
- Poln dostop, ki velja do prekinitve dedovanja
! OI in CI dedujeta na datoteke in mape, IO pomeni samo dedovanje. Zato uporabnik mape same ne more izbrisati s to pravico.
? Kaj naredi DFS Namespace sam, brez DFS Replication?
= Da eno skupno pot do map na različnih strežnikih
- Ohranja enako vsebino na vseh strežnikih
- Združi diske strežnikov v en pogon
- Ob izpadu premakne datoteke drugam
- Šifrira promet med odjemalcem in strežnikom
- Uporabniku izbere strežnik z najnovejšo datoteko
! Imenski prostor samo usmerja. Če imaš dva cilja brez replikacije, uporabniki vidijo različne datoteke.
? Za vsako novo podmapo oddelka naj samodejno velja 5 GB. Kaj uporabiš?
= Auto apply kvoto na nadrejeni mapi
- Navadno kvoto na nadrejeni mapi
- Kvoto NTFS na celem pogonu
- Filter datotek s predlogo 5 GB
- Predlogo kvote na vsaki mapi ročno
- Pravico NTFS z omejitvijo velikosti
! Navadna kvota bi omejila vse skupaj. Kvota NTFS šteje po uporabniku na pogonu.

? Mapa podeduje [[Deny Write]] za skupino Pripravniki, na sami mapi pa je izrecno [[Allow Modify]] za Prodaja. Ana je v obeh. Ali lahko piše?
= Da, ker je dovoljenje izrecno, prepoved pa podedovana
- Da, ker Modify vsebuje več pravic kot Write
- Da, ker se pravice obeh skupin seštejejo, prepoved pa je samo ena
- Ne, ker prepoved vedno velja pred dovoljenjem
- Ne, ker podedovane pravice veljajo pred izrecnimi
- Ne, ker članstvo v dveh skupinah pravice izniči
! Vrstni red: izrecni deny, izrecni allow, podedovani deny, podedovani allow. »Deny vedno zmaga« drži samo na isti ravni.
? Skupini daš [[icacls D:\Deli /grant "Prodaja:(CI)M"]]. Kaj velja za datoteke, ki nastanejo v D:\Deli?
= Od te pravice ne podedujejo nič
- Podedujejo pravico Modify
- Podedujejo samo pravico branja
- Podedujejo jo šele v podmapah
- Podedujejo jo, mapa sama pa ne
- Podedujejo jo po ponovni prijavi
! (CI) deduje samo na mape, (OI) na datoteke. Običajno želiš [[(OI)(CI)M]].
? Deljenje dovoli skupini Prodaja samo Read, NTFS pa Modify. Ana iz Prodaje sedi neposredno za strežnikom in odpre D:\Deli. Kaj lahko?
= Spreminja datoteke, ker pravice deljenja lokalno ne veljajo
- Samo bere, ker velja strožja od obeh pravic
- Samo bere, ker ima deljenje prednost pred NTFS
- Spreminja datoteke, ker se pravici seštejeta
- Nič, ker je mapa dostopna samo prek deljenja
- Spreminja datoteke, ker ima Modify prednost pred Read
! Pravice deljenja se preverijo samo ob dostopu prek omrežja (\\strežnik\deljenje). Prek omrežja bi Ana samo brala.
# w-var|Varnost, RDP in AppLocker
? Ustvariš prvo pravilo AppLocker za izvršljive datoteke, brez privzetih. Kaj se zgodi, ko politika velja?
= Prepovedano je vse, česar pravilo ne dovoli
- Prepovedano je samo, kar pravilo izrecno navede
- Prepovedani so samo programi brez podpisa
- Pravilo samo beleži, dokler ni privzetih pravil
- Prepovedani so samo programi zunaj C:\Windows
- Omejeni so uporabniki, lokalni skrbniki pa ne
! Zbirka z vsaj enim pravilom dovoli samo našteto. Zato najprej privzeta pravila za Windows in Program Files.
? Politika AppLocker je na odjemalcu, prepovedani program pa se zažene. Katera storitev ne teče?
= Application Identity
- Windows Defender Firewall
- Software Protection
- Cryptographic Services
- Group Policy Client
- Windows Event Log
! AppIDSvc ugotavlja istovetnost programov. Brez nje se pravila ne uveljavijo.
? Program brez podpisa se pogosto seli med mapami. Katero pravilo AppLocker je primerno?
= Po zgostitvi (hash)
- Po izdajatelju
- Po poti
- Po imenu datoteke
- Po imenu in različici
- Po lastniku datoteke
! Brez podpisa pravilo izdajatelja ne gre, pot pa se spreminja. Slabost: po posodobitvi programa je treba novo zgostitev.
? V registru je fDenyTSConnections = 0, a povezava RDP od drugod ne uspe. Kaj je najverjetneje?
= Požarni zid nima vklopljene skupine Remote Desktop
- Vrednost mora biti 1, nato ponovni zagon
- Manjka vloga Remote Desktop Services
- Uporabnik mora biti v skupini Domain Admins
- Strežnik nima certifikata, ki ga je izdal javni CA
- Storitev Remote Registry na strežniku ne teče
! 0 pomeni »ne zavračaj«. Za skrbniški dostop vloga RDS ni potrebna.
? Pravilo požarnega zidu TCP 445 dovoli, drugo isti promet blokira. Kaj velja?
= Prepoved, ker velja pred dovoljenjem
- Dovoljenje, ker velja pred prepovedjo
- Pravilo, ki je bilo ustvarjeno prej
- Pravilo z ožjim obsegom naslovov
- Pravilo, ki ga je postavil GPO
- Privzeto dejanje profila, ker se izničita
! V Windows izrecna blokada prevlada nad navadnim dovoljenjem, vrstnega reda ni.

? Uporabnik je v skupini Remote Desktop Users, na domenski krmilnik pa se prek RDP ne more prijaviti. Zakaj?
= Politika krmilnikov to pravico daje samo skrbnikom
- Na krmilniku skupina Remote Desktop Users ne obstaja
- Krmilnik dovoli RDP samo brez preverjanja NLA
- Uporabnik mora biti v skupini Domain Computers
- Krmilnik potrebuje vlogo Remote Desktop Session Host
- Uporabnik mora imeti geslo, krajše od 30 dni
! Pravico Allow log on through Remote Desktop Services na krmilnikih določa politika (Default Domain Controllers Policy) in je privzeto samo za Administrators.
? AppLocker dovoli vse podpisane programe in prepoveduje pot [[C:\Temp\*]]. Uporabnik v C:\Temp zažene podpisan program. Kaj se zgodi?
= Ne zažene se, ker prepoved velja pred dovoljenjem
- Zažene se, ker je pravilo po izdajatelju bolj natančno
- Zažene se, ker se pravila po izdajatelju preverijo prva
- Ne zažene se, ker se pravila po poti preverijo prva
- Zažene se, v dnevnik pa se zapiše opozorilo
- Ne zažene se, ker AppLocker sprejme samo eno vrsto pravil
! Vrsta pravila in vrstni red nista pomembna: če se ujema katerikoli Deny, program ne teče.
? Pravilo požarnega zidu dovoli RDP samo za profil Domain. Strežnik v domeni je dobil nov naslov DNS in krmilnika ne najde več. Kaj bo z RDP?
= Ne dela, ker omrežje ni več prepoznano kot domensko
- Dela, ker je strežnik še vedno član domene
- Dela, ker se profil določi samo ob vključitvi v domeno
- Ne dela, ker pravilo brez krmilnika izgubi podpis
- Dela, a samo za lokalne uporabnike strežnika
- Ne dela, ker se požarni zid brez krmilnika ugasne
! Profil Domain velja, ko je krmilnik na tem omrežju dosegljiv. Sicer velja Public ali Private. Preveriš z [[Get-NetConnectionProfile]].
# w-dia|Diagnostika, lokacije in čas
? Kateri ukaz najhitreje pokaže povzetek napak replikacije vseh krmilnikov?
= [[repadmin /replsummary]]
- [[repadmin /syncall /AdeP]]
- [[dcdiag /test:dns]]
- [[nltest /dsgetdc:skills.local]]
- [[repadmin /showobjmeta]]
- [[net share]]
! [[/syncall]] replikacijo sproži, [[dcdiag /test:dns]] preveri DNS, [[nltest]] pa pove, kateri krmilnik je našel odjemalec.
? Prijava javi, da zaupanje med računalnikom in domeno ni uspelo. Kaj popraviš brez izstopa iz domene?
= [[Test-ComputerSecureChannel]] s popravilom
- [[gpupdate /force]]
- [[Reset-LapsPassword]] na tem računalniku
- [[ipconfig /registerdns]] in ponovna prijava
- [[nltest /dsregdns]] na krmilniku domene
- [[netdom query fsmo]]
! Geslo računa računalnika se ne ujema več, pogosto po vrnitvi na posnetek. Ukaz ga ponastavi, pri tem potrebuješ račun domene.
? Odjemalci v Mariboru se prijavljajo na krmilniku v Ljubljani, čeprav imajo svojega. Kaj manjka?
= Njihovo podomrežje ni dodeljeno lokaciji MARIBOR
- Krmilnik v Mariboru nima vloge PDC
- V Mariboru ni strežnika DHCP
- Odjemalci imajo DNS krmilnika v Ljubljani
- Povezava med lokacijama ima previsoko ceno
- Krmilnik v Mariboru je Global Catalog
! Lokacijo odjemalec določi po podomrežju. Brez ujemanja dobi katerikoli krmilnik.
? Z [[New-ADReplicationSite]] ustvariš lokacijo in vanjo premakneš krmilnik, replikacija pa se ne vzpostavi. Kaj preveriš?
= Ali je lokacija v povezavi (site link)
- Ali ima lokacija svoj obseg DHCP
- Ali ima lokacija svojo cono DNS
- Ali je krmilnik v njej tudi Global Catalog
- Ali je vloga PDC Emulator v isti lokaciji
- Ali je v lokaciji že kakšen odjemalec
! Nova lokacija iz PowerShella ni v nobeni povezavi, zato KCC ne more načrtovati poti.
? Lokaciji Ljubljana in Maribor povezuje site link s privzetimi nastavitvami. Uporabnika ustvariš v Ljubljani. Kdaj ga najpozneje pričakuješ v Mariboru?
= V 180 minutah
- V 15 minutah
- V 15 sekundah
- V 5 minutah
- V 60 minutah
- V 24 urah
! Med lokacijami je privzeti razmik 180 minut, najmanjši 15. Znotraj lokacije se sprememba razpošlje v sekundah.
? [[w32tm /query /source]] na krmilniku s PDC Emulator vrne »Local CMOS Clock«. Kaj to pomeni?
= Zunanji vir časa ni nastavljen ali ni dosegljiv
- Čas dobiva od drugega krmilnika v domeni
- Čas dobiva od gostitelja navideznih strojev
- To je pravilno, ker je PDC vrh domene
- Storitev W32Time na krmilniku ne teče
- Krmilnik je vlogo PDC predal drugemu
! Cela domena sledi PDC, ta pa zdaj samo svoji uri. Nastaviš [[w32tm /config /manualpeerlist:… /syncfromflags:manual /reliable:yes /update]].
`),
...beri('Linux',String.raw`
# l-nett|Omrežje in ime
? Z [[nmcli con mod]] si spremenil DNS, poizvedbe pa še vedno gredo na starega. Kaj manjka?
= [[nmcli con up]] za to povezavo
- [[nmcli con reload]] in nova prijava
- [[systemctl daemon-reload]]
- [[hostnamectl set-hostname]]
- [[ip link set ens192 up]]
- [[systemctl restart systemd-hostnamed]]
! Sprememba je shranjena v profilu, uveljavi se ob ponovnem vklopu povezave. [[con reload]] samo znova prebere datoteke.
? [[nslookup creditbank.local]] deluje, [[ping creditbank.local]] pa javi »Name or service not known«. Kje iščeš?
= V /etc/nsswitch.conf
- V /etc/resolv.conf
- V /etc/network/interfaces
- V /etc/hostname
- V /etc/hosts.allow
- V /etc/services
! nslookup vpraša DNS neposredno, ping pa gre po vrstnem redu iz nsswitch.conf, kjer mDNS prestreže .local. Če bi bil napačen resolv.conf, tudi nslookup ne bi delal.
? V /etc/network/interfaces napišeš [[iface ens192 inet static]] z vsem potrebnim, po zagonu pa vmesnik ni vklopljen. Kaj manjka?
= [[auto ens192]]
- [[allow-hotplug lo]]
- [[dns-nameservers]]
- [[network 192.168.50.0]]
- [[iface ens192 inet dhcp]]
- [[up ip link show]]
! Brez auto (ali allow-hotplug ens192) ga ifupdown ob zagonu ne vklopi, ročni [[ifup ens192]] pa deluje.
? [[curl http://192.168.50.30]] takoj vrne »Connection refused«. Kaj že veš?
= Strežnik je dosegljiv, na vratih 80 pa nič ne sprejema
- Strežnik je dosegljiv, požarni zid pa pakete tiho zavrže
- Strežnik ni dosegljiv, ker do njega ni poti
- Spletna storitev teče, a strani ni našla
- Spletna storitev teče, a zahteva HTTPS
- Strežnik je ugasnjen, odgovori pa prehod
! Zavrnitev je odgovor RST: nihče ne posluša ali pa zid zavrača z reject. Pri drop bi čakal do »timed out«, pri manjkajoči strani bi dobil 404.
# l-aptt|apt in paketi iz ISO
? V sources.list imaš [[deb file://mnt/ISO trixie main]]. Kaj se zgodi?
= Napaka, ker pot potrebuje tri poševnice
- Deluje, ker apt manjkajočo poševnico doda
- Deluje, a brez preverjanja podpisa
- Napaka, ker mora biti namesto file beseda cdrom
- Deluje šele po [[mount -a]]
- Napaka, ker mora biti pot v narekovajih
! Po [[file://]] pride absolutna pot /mnt/ISO, torej [[file:///mnt/ISO]].
? Strežnik brez interneta: [[apt update]] dolgo čaka in javlja napake, čeprav je ISO dodan. Kaj popraviš?
= Zakomentiraš spletne vire
- Dodaš [[trusted=yes]] k spletnim virom
- Poženeš [[apt clean]]
- ISO priklopiš z možnostjo rw
- Zamenjaš trixie z imenom stable
- Poženeš [[dpkg --configure -a]]
! apt poskuša osvežiti vse vire. Čaka na nedosegljive strežnike, vir ISO pa je v redu.
? Zakaj je v fstab pri ISO dobro dodati [[nofail]]?
= Da se sistem zažene tudi brez vstavljenega medija
- Da se pogon ob napaki priklopi kot rw
- Da se ob zagonu preskoči preverjanje podpisa
- Da se pogon priklopi šele ob prvi uporabi
- Da se ISO po uporabi samodejno odklopi
- Da mount ne potrebuje pravic root
! Brez nofail lahko manjkajoč pogon ustavi zagon v zasilnem načinu. Priklop ob uporabi naredi [[x-systemd.automount]].
? Kateri ukaz pove, iz katerega vira bo nameščen paket in katera različica?
= [[apt-cache policy paket]]
- [[apt list --installed]]
- [[dpkg -L paket]]
- [[apt-mark hold paket]]
- [[apt show --installed]]
- [[dpkg -s paket]]
! [[dpkg -L]] našteje datoteke nameščenega paketa, [[apt-mark hold]] zamrzne različico.
# l-sshu|Uporabniki, sudo in SSH
? [[usermod -G docker ana]] brez [[-a]]: kaj je posledica?
= Ana izpade iz vseh drugih dodatnih skupin
- Ana dobi docker kot še eno dodatno skupino
- Ani se glavna skupina zamenja z docker
- Ukaz javi napako
- Ani se domača mapa prestavi v /home/docker
- Ukaz skupino docker najprej ustvari
! -G nastavi celoten seznam dodatnih skupin, -a doda. Tako zlahka izgubiš članstvo v sudo. Glavno skupino menja -g.
? V /etc/sudoers.d/ si dodal datoteko [[lin.admins]], pravila pa ne veljajo. Zakaj?
= sudo preskoči datoteke s piko v imenu
- Datoteka mora imeti končnico .conf
- Po spremembi je treba zagnati sudo.service
- Pravila v tej mapi veljajo samo za skupine
- Datoteka mora biti izvedljiva (pravice 755)
- Datoteka mora pripadati skupini sudo
! Preskočene so tudi datoteke, ki se končajo z ~. Ime naj bo npr. lin_admins, pravice 0440, sintakso preveri [[visudo -c]].
? V sshd_config si nastavil [[PasswordAuthentication no]], gesla pa še delujejo. V /etc/ssh/sshd_config.d/ je datoteka z [[yes]]. Zakaj zmaga ta?
= Pri sshd obvelja vrednost, ki je prebrana prva
- Datoteke v mapi .d vedno prepišejo glavno
- Pri nasprotju obvelja manj stroga vrednost
- sshd glavne datoteke ob obstoječi mapi .d ne bere
- Datoteke v mapi .d se preberejo zadnje
- Geslo je dovoljeno, dokler obstaja ssh-agent
! Ni pomembna mapa, ampak vrstni red: prva najdena vrednost obvelja. Dejansko stanje pokaže [[sshd -T]].
? Ključ je pravilno v authorized_keys, strežnik ga zavrača. V dnevniku je »bad ownership or modes«. Kaj je narobe?
= Domača mapa, .ssh ali datoteka je zapisljiva drugim
- Ključ je vrste ed25519, ki ni dovoljena
- Javni ključ ima geslo
- Manjka uporabnikov vnos v AllowUsers
- Zasebni ključ je na strežniku in ne na odjemalcu
- Na strežniku teče starejši OpenSSL
! StrictModes zahteva, da teh poti ne more spreminjati nihče drug: 700 za .ssh, 600 za authorized_keys.
? V kakšnem vrstnem redu varno preklopiš na prijavo samo s ključem?
= Kopiraš ključ, preizkusiš prijavo, izklopiš gesla, [[sshd -t]], ponovni zagon
- Izklopiš gesla, ponovni zagon, kopiraš ključ, preizkusiš prijavo
- Kopiraš ključ, izklopiš gesla, ponovni zagon, [[sshd -t]], odjava
- Izklopiš gesla, kopiraš ključ, [[sshd -t]], ponovni zagon
- Kopiraš ključ, ponovni zagon, izklopiš gesla, odjava, preizkusiš prijavo
- Izklopiš gesla, [[sshd -t]], kopiraš ključ, ponovni zagon
! Z izklopljenimi gesli ključa z [[ssh-copy-id]] ne moreš več prenesti, test sintakse pa mora biti pred zagonom. Staro sejo pusti odprto.
? Mapa ima pravice [[drwxrws---]]. Kaj pomeni s pri skupini?
= Nove datoteke v njej dobijo skupino mape
- Datoteke lahko briše samo lastnik
- Programi v njej tečejo kot root
- Mapa je skrita drugim uporabnikom
- Samo root sme spreminjati pravice mape
- Mapa je deljena prek Sambe
! To je setgid. Brisanje samo svojih datotek omeji sticky bit (t na koncu).
? Na konec sshd_config, za blok [[Match User ana]], dodaš [[PermitRootLogin no]]. Root se še vedno prijavi. Zakaj?
= Vrstica spada v blok Match in velja samo za ano
- Vrstica velja šele po [[systemctl daemon-reload]]
- Root je izjema, dokler je v skupini sudo
- Vrednost mora biti [[prohibit-password]]
- Blok Match nastavitve pod seboj izklopi
- Vrstica mora biti v datoteki ssh_config
! Blok Match traja do naslednjega Match ali konca datoteke. Splošne nastavitve morajo biti pred njim. Preveriš s [[sshd -T]].
? V sudoers sta po vrsti [[%admins ALL=(ALL) NOPASSWD: ALL]] in [[%admins ALL=(ALL) ALL]]. Ali sudo vpraša za geslo?
= Da, ker obvelja zadnje ujemanje
- Ne, ker obvelja prvo ujemanje
- Ne, ker je NOPASSWD močnejši
- Da, ker je geslo pri skupinah obvezno
- Ne, ker se pravili združita
- Da, ker je NOPASSWD dovoljen samo za en ukaz
! Pri sudoers velja zadnja ustrezna vrstica, pri sshd_config pa prva prebrana vrednost. Ravno obratno.
? Uporabnik ima [[umask 027]]. Kakšne pravice dobita nova datoteka in nova mapa?
= 640 in 750
- 750 in 750
- 644 in 755
- 640 in 640
- 660 in 770
- 600 in 750
! Datoteka začne s 666, mapa s 777. Umask odvzame skupini pisanje (2), ostalim vse (7).
# l-bindt|DNS: BIND
? V coni lab.local je vrstica [[@ IN NS lin-proxy01.lab.local]] brez pike na koncu. Kako jo razume BIND?
= lin-proxy01.lab.local.lab.local
- lin-proxy01.lab.local
- lin-proxy01
- Kot napako sintakse
- lab.local.lin-proxy01
- Kot zapis, ki kaže na korensko cono
! Imenu brez končne pike doda ime cone. Sintaksa je pravilna, zato napako pokaže šele [[named-checkzone]], ker tak NS nima naslova.
? [[named-checkconf]] ne javi napake, cona pa se ne naloži. S čim nadaljuješ?
= [[named-checkzone]] za cono lab.local
- [[rndc flush]]
- [[dig]] za zapis SOA na 8.8.8.8
- [[named-checkconf -p]]
- [[dig -x]] za naslov strežnika
- [[systemctl enable]] za storitev named
! Brez [[-z]] named-checkconf vsebine con ne preveri. [[-p]] samo izpiše nastavitve, [[rndc flush]] sprazni predpomnilnik.
? Pogled za vse (any) je v named.conf pred pogledom za notranje omrežje. Kaj se zgodi?
= Tudi notranji dobijo odgovore iz pogleda any
- Notranji dobijo združene odgovore obeh pogledov
- BIND sam izbere bolj natančen pogled
- named se zaradi prekrivanja ne zažene
- Notranji dobijo SERVFAIL
- Odgovor je izmenično iz enega in drugega pogleda
! Obvelja prvi pogled, ki ustreza odjemalcu. Ozek mora biti zato pred širokim.
? Po uvedbi pogledov se named ne zažene, čeprav so tvoje cone v pogledih. Kaj je najverjetneje ostalo zunaj?
= Privzete cone iz named.conf.default-zones
- Blok [[options]]
- Blok [[acl]] z notranjimi naslovi
- Ključ za [[rndc]]
- Vrstica [[listen-on]] za notranji vmesnik
- Komentarji in vrstice include za named.conf.options
! Ko obstaja en view, morajo biti v pogledih vse cone. Options in acl ostaneta zunaj.
? Kako z [[dig]] preveriš reverzni zapis za 192.168.50.11 na strežniku .21?
= [[dig @192.168.50.21 -x 192.168.50.11]]
- [[dig @192.168.50.11 -x 192.168.50.21]]
- [[dig 192.168.50.11 PTR @192.168.50.21]]
- [[dig -r 192.168.50.11 @192.168.50.21]]
- [[dig @192.168.50.21 11.50.168.192]]
- [[dig @192.168.50.21 192.168.50.11 A]]
! -x sam sestavi ime 11.50.168.192.in-addr.arpa. Tretja možnost išče PTR za dobesedno ime »192.168.50.11«.
? Zakaj javni strežnik DNS neznanim odjemalcem ne sme dovoliti rekurzije?
= Ker bi bil uporaben za napade na druge
- Ker bi jim pokazal celotno vsebino con
- Ker rekurzija izklopi predpomnilnik
- Ker mora pri rekurziji odgovoriti prek TCP
- Ker bi s tem lahko spreminjali zapise
- Ker rekurzija razkrije ključ DNSSEC
! Majhna poizvedba s ponarejenim izvorom sproži velik odgovor proti žrtvi. Izpis con omejuje [[allow-transfer]].

? Sekundarni strežnik v dnevniku zapiše »Transfer status: REFUSED«. Kaj popraviš na primarnem?
= Sekundarnega dodaš v [[allow-transfer]]
- Sekundarnega dodaš v [[allow-query]]
- Sekundarnega dodaš v [[allow-recursion]]
- Sekundarnega dodaš v [[also-notify]]
- Sekundarnega dodaš v [[forwarders]]
- Povečaš serial v zapisu SOA
! REFUSED pomeni, da strežnik je dosegljiv, a prenosa ne dovoli. [[also-notify]] samo obvesti o spremembi, serial pa odloča, ali je prenos potreben.
? V coni sta vrstici [[www IN CNAME splet]] in [[www IN A 192.168.50.30]]. Kaj se zgodi?
= Cona se ne naloži, ker CNAME ne sme imeti drugih zapisov
- Odgovori izmenično enkrat z A, drugič s CNAME
- Obvelja zapis A, ker je bolj neposreden
- Obvelja CNAME, ker je v datoteki prvi
- Obvelja zadnja vrstica, prva se preskoči z opozorilom
- Naloži se, [[www]] pa vrne oba zapisa hkrati
! Ime s CNAME je samo vzdevek. [[named-checkzone]] javi »CNAME and other data«.
# l-dbt|MariaDB in LAMP
? Uporabnik 'zabbix'@'localhost' obstaja, prijava z 192.168.50.12 pa je zavrnjena. Zakaj?
= Račun velja samo za povezave z istega strežnika
- MariaDB oddaljenih prijav ne podpira
- Uporabnik potrebuje pravico SUPER
- Geslo je treba prek omrežja poslati šifrirano
- Baza zabbix mora biti najprej prazna
- Manjka [[FLUSH TABLES]]
! Uporabnik je par ime in gostitelj. Ustvari 'zabbix'@'192.168.50.12'.
? Oddaljena povezava na MariaDB vrne »Connection refused«, račun je pravilen. Kaj preveriš?
= [[bind-address]] v 50-server.cnf
- Pravice [[GRANT]] uporabnika
- Nabor znakov baze
- [[max_connections]] v 50-server.cnf
- Vrsto pogona InnoDB
- Pravico uporabnika do baze mysql
! Privzeto posluša samo na 127.0.0.1, zato povezavo zavrne že sistem. Ob napačnih pravicah bi dobil »Access denied«.
? Zakaj se root v MariaDB na Debianu prijavi brez gesla, navaden uporabnik s [[mariadb -u root]] pa ne more?
= Root se overi po sistemskem uporabniku (unix_socket)
- Geslo za root je prazno za vse
- Geslo je shranjeno v /etc/mysql/debian.cnf
- Strežnik teče z možnostjo skip-grant-tables
- Root ima geslo shranjeno v zgodovini lupine
- Dostop roota se preverja z geslom iz /etc/shadow
! Strežnik preveri, kateri uporabnik sistema se povezuje prek vtičnice. Zato [[sudo mariadb]] deluje.
? Stran todo_list.php v brskalniku pokaže izvorno kodo. Kaj manjka?
= libapache2-mod-php
- php-mysql in mariadb-server
- php-common
- php-cli
- apache2-utils in php-cli
- php-curl
! Apache datoteke ne da v izvajanje in jo pošlje kot besedilo. Brez php-mysql bi dobil napako 500 ali prazno stran.
? Obstajata 'ana'@'%' in 'ana'@'localhost' z različnima gesloma. Ana se na samem strežniku prijavi z geslom prvega računa. Kaj se zgodi?
= Zavrnjena je, ker obvelja natančnejši 'localhost'
- Uspe, ker % zajame tudi localhost
- Uspe, ker strežnik preizkusi oba računa
- Zavrnjena je, ker sta dva računa z istim imenom
- Uspe, a dobi pravice računa 'localhost'
- Zavrnjena je, ker % velja samo za TCP
! Strežnik izbere en račun, najprej tistega z natančnejšim gostiteljem, in preveri samo njegovo geslo.
# l-kon|Zabojniki: Podman in Docker
? Navaden uporabnik s Podmanom ne more objaviti vrat 80. Zakaj?
= Vrata pod 1024 so privzeto rezervirana za root
- Rootless Podman objave vrat ne podpira
- Vrata 80 so rezervirana za Docker
- Uporabnik mora biti v skupini podman
- Požarni zid zavrača vse uporabniške procese
- Navaden uporabnik ne sme uporabljati TCP
! Objavi višja vrata, npr. 8080, ali spremeni [[net.ipv4.ip_unprivileged_port_start]].
? Uporabniška storitev z zabojnikom se ustavi ob odjavi in se po zagonu strežnika ne zažene. Kaj manjka?
= [[loginctl enable-linger]]
- [[systemctl --user daemon-reload]]
- [[podman system migrate]]
- [[podman run --restart=always]]
- [[chmod +x]] na datoteki storitve
- [[systemctl enable podman.socket]]
! Brez linger uporabnikov systemd teče samo med prijavo. Politika restart tega ne reši.
? Zabojnik Zabbix v nastavitvi baze uporablja localhost, baza pa teče v drugem zabojniku. Kaj bo?
= Ne najde je, ker je localhost zabojnik sam
- Najde jo, ker si zabojniki delijo localhost
- Najde jo, če sta zabojnika v istem omrežju
- Ne najde je, ker baza ne posluša na TCP
- Najde jo, če baza posluša na 0.0.0.0
- Ne najde je, ker manjka [[--restart always]]
! Uporabi ime zabojnika v skupnem omrežju. Localhost si zabojniki delijo samo v istem podu ali z omrežjem gostitelja.
? Dva zabojnika Docker na privzetem omrežju bridge se po imenu ne najdeta. Kaj je rešitev?
= Lastno omrežje z [[docker network create]]
- Objava vrat z [[-p]] pri obeh
- Skupni nosilec z [[-v]] pri obeh
- Možnost [[--hostname]] pri obeh
- Vnos imen v /etc/hosts na gostitelju
- Možnost [[--dns]] z naslovom gostitelja
! Razreševanje imen je vgrajeno v uporabniška omrežja, v privzetem bridge ga ni.
? Brez interneta imaš sliko v datoteki .tar, shranjeno s [[podman save]]. Kako jo dobiš v lokalno shrambo?
= [[podman load -i slika.tar]]
- [[podman import slika.tar]]
- [[podman pull slika.tar]]
- [[podman build slika.tar]]
- [[podman cp slika.tar]]
- [[podman commit slika.tar]]
! [[import]] je za datotečni sistem iz [[export]] in izgubi podatke o slojih in zagonu.
# l-zbx|Zabbix in SNMP
? Pasivni pregled: kdo se povezuje kam?
= Strežnik na agenta, TCP 10050
- Agent na strežnik, TCP 10051
- Strežnik na agenta, UDP 161
- Agent na strežnik, TCP 10050
- Agent na agenta, TCP 10052
- Spletni vmesnik na agenta, TCP 8080
! Pri aktivnih pregledih agent kliče strežnik na 10051. UDP 161 je SNMP.
? Agent v dnevniku zavrača povezavo z 192.168.50.12. Kaj popraviš v zabbix_agentd.conf?
= [[Server]]
- [[ServerActive]]
- [[Hostname]]
- [[ListenPort]]
- [[LogFile]]
- [[Timeout]]
! Server našteje, kdo sme spraševati agenta. ServerActive je naslov, kamor agent sam pošilja.
? Aktivni pregledi ne delajo, v dnevniku strežnika je »host not found«. Kaj se ne ujema?
= [[Hostname]] agenta in gostitelj v Zabbixu
- Naslov v [[ListenIP]] in vmesnik gostitelja
- Različica agenta in strežnika
- Skupnost SNMP na obeh straneh
- Skupina gostiteljev in predloga za agenta
- Časovni pas strežnika in agenta
! Aktivni agent se predstavi z imenom, ki mora biti enako do črke natančno.
? [[snmpwalk]] s pravo skupnostjo vrne samo podatke system, vmesnikov pa ne. Zakaj?
= Pogled v snmpd.conf je omejen na systemonly
- snmpd posluša samo na 127.0.0.1
- Skupnost v snmpd.conf dovoli samo pisanje
- Vmesniki so na voljo samo v SNMPv3
- Odgovor je omejen na 20 vrstic
- Na strežniku manjkajo datoteke MIB za vmesnike
! Privzeti snmpd.conf v Debianu dovoli ozek pogled. Če bi poslušal samo lokalno, ne bi dobil ničesar.
? Kaj preveriš, če [[snmpwalk]] z drugega strežnika poteče (Timeout), lokalno pa dela?
= Naslov poslušanja in UDP 161 v požarnem zidu
- Dovoljen TCP 161 v požarnem zidu strežnika
- UDP 162 na strani odjemalca
- Ime gostitelja v /etc/hosts
- Skupnost v snmpd.conf in TCP 10050
- UDP 514 na strežniku
! SNMP uporablja UDP 161, na 162 gredo obvestila trap. snmpd privzeto pogosto posluša samo lokalno.
? Uvoz sheme Zabbix javi napako 1419 o binarnem dnevniku. Kaj začasno nastaviš?
= [[log_bin_trust_function_creators = 1]]
- [[max_allowed_packet = 64M]]
- [[binlog_expire_logs_seconds = 0]]
- [[log_slave_updates = OFF]]
- [[bind-address = 0.0.0.0]]
- [[innodb_file_per_table = ON]]
! Ob vklopljenem binarnem dnevniku navaden uporabnik brez tega ne sme ustvariti prožilcev. Po uvozu jo vrni na 0.

# l-prx|Posredniki: Squid, Nginx, HAProxy
? V Squidu je [[http_access allow lab]] pred [[http_access deny blok]]. Kaj se zgodi, ko računalnik iz lab odpre blokirano stran?
= Odpre se, ker obvelja prvo ujemanje
- Zavrnjena je, ker je deny močnejši
- Zavrnjena je, ker je deny zadnji
- Squid javi napako v konfiguraciji
- Odpre se samo prek HTTPS
- Squid vpraša za uporabniško ime
! Pravila se berejo od zgoraj navzdol. Prepoved mora biti pred splošnim dovoljenjem.
? Stran v sites-available si uredil, [[nginx -t]] je v redu, strani pa ni. Kaj manjka?
= Povezava v sites-enabled in reload
- Zapis v /etc/hosts na strežniku
- Vrstica [[include]] v nginx.conf za sites-available
- Končnica .conf v imenu datoteke
- Ponovni zagon PHP-FPM
- Pravica izvajanja na datoteki strani
! Nginx bere samo sites-enabled, zato je tudi [[nginx -t]] brez povezave ni preveril.
? Zaledni strežnik za Nginxom v dnevniku vidi samo naslov posrednika. Kaj dodaš?
= [[proxy_set_header]] z naslovom odjemalca
- [[proxy_set_header]] z imenom strani
- [[proxy_pass_request_body on]]
- [[server_name]] z naslovom odjemalca
- [[proxy_redirect off]]
- [[access_log]] v obliki combined
! Glava Host prenese ime strani, ne odjemalca. Zaledni strežnik mora glavo tudi zapisovati.
? HAProxy ne sprejme certifikata za [[bind *:443 ssl crt splet.pem]]. Kaj mora biti v datoteki?
= Certifikat in zasebni ključ skupaj
- Samo certifikat, ključ je v ločeni nastavitvi
- Certifikat in zahteva CSR
- Zasebni in javni ključ CA
- Zasebni ključ in zahteva CSR
- Zasebni ključ, zaščiten z geslom, brez certifikata
! HAProxy pričakuje eno datoteko PEM: certifikat, morebitne vmesne in ključ.
? Kaj v HAProxy doda beseda [[check]] za strežnikom v backend?
= Nedosegljiv strežnik se izloči iz razdeljevanja
- Preverjanje certifikata zalednega strežnika
- Preverjanje sintakse ob zagonu
- Enakomerno razdelitev sej
- Zapisovanje vseh zahtev v dnevnik
- Preusmeritev HTTP na HTTPS
! Brez check HAProxy promet pošilja tudi strežniku, ki ne dela. Sintakso preveri [[haproxy -c -f]], razdelitev določa balance.
? Zakaj je [[systemctl reload nginx]] boljši od [[restart]]?
= Obstoječe povezave se ne prekinejo
- Spremembe veljajo tudi po ponovnem zagonu
- Samo reload prebere sites-enabled
- Reload počisti predpomnilnik posrednika
- Nastavitve se zapišejo v varnostno kopijo
- Reload poveča število delovnih procesov
! Ob napaki v nastavitvah reload obdrži staro delujočo različico, restart pa strežnik ustavi.

? Nginx ima [[location /app/ { proxy_pass http://10.0.0.5/; }]]. Odjemalec zahteva /app/seznam. Katero pot dobi zaledni strežnik?
= /seznam
- /app/seznam
- /app/app/seznam
- /app/
- //seznam
- /
! Poševnica za naslovom v [[proxy_pass]] pomeni, da se /app/ zamenja z /. Brez nje bi zaledje dobilo /app/seznam.
? HAProxy dela v načinu [[mode tcp]], zaledje pa naj dobi glavo X-Forwarded-For. Zakaj [[option forwardfor]] ne učinkuje?
= V načinu tcp HAProxy zahteve HTTP ne bere, potrebuje [[mode http]]
- V načinu tcp mora biti [[option forwardfor]] v razdelku global
- V načinu tcp glavo doda samo skupaj z besedo [[check]]
- V načinu tcp se glava imenuje X-Real-IP
- V načinu tcp glavo doda samo pri [[balance source]]
- V načinu tcp glavo odstrani zaledni strežnik
! Pri tcp samo prenaša bajte, zato glave ne more vstaviti. Pri šifriranem prometu mora HAProxy tudi zaključiti TLS.
# l-log|Rsyslog in dnevniki
? [[*.* @@10.1.40.111:514]]: kako se pošiljajo dnevniki?
= Prek TCP
- Prek UDP
- Prek TLS
- Prek TCP in UDP hkrati
- Prek UDP s potrditvijo
- Na dva strežnika hkrati
! En @ je UDP, dva sta TCP. TLS potrebuje dodatne nastavitve.
? Odjemalec pošilja z @@, strežnik ima naložen samo imudp. Kaj vidiš?
= Na odjemalcu zavrnjeno povezavo na 514
- Podvojene zapise na strežniku
- Zapise brez imena gostitelja
- Zapise samo najvišje stopnje
- Zapise z napačnim časom
- Nič posebnega, strežnik sam preklopi na TCP
! Na TCP 514 nihče ne posluša. Potrebna sta modul imtcp in njegov input.
? Kaj v pravilih strežnika naredi vrstica [[& stop]]?
= Zapisi prejšnjega pravila se ne obdelujejo naprej
- rsyslog se po napaki ustavi
- Odjemalcu pove, naj neha pošiljati
- Zapre datoteko in jo zavrti
- Zavrže zapise s tem imenom storitve na odjemalcu
- Konča branje konfiguracijskih datotek v mapi .d
! Oddaljeni zapisi se tako ne podvojijo še v lokalnem /var/log/syslog.
? [[journalctl -b -1]] javi, da podatkov o prejšnjem zagonu ni. Kaj je vzrok?
= Dnevnik je samo v /run, mape /var/log/journal ni
- Dnevnik prejšnjega zagona prevzame rsyslog
- Za prejšnji zagon je potreben [[journalctl -k]]
- Dnevnik je bil ob ugašanju stisnjen v .gz
- Uporabnik ni v skupini systemd-journal
- V journald.conf je nastavljen [[Storage=persistent]]
! Pri [[Storage=auto]] je dnevnik trajen samo, če mapa /var/log/journal obstaja. /run je v pomnilniku.
# l-nft|Požarni zid
? Pravila nftables si dodal z [[nft add rule]], po ponovnem zagonu jih ni. Kaj manjka?
= Zapis v /etc/nftables.conf in vklopljena storitev
- Ukaz [[nft commit]]
- Možnost [[persistent]] pri verigi, ki jo naložiš
- Ponovni zagon omrežja
- Paket iptables-persistent, ki pravila shrani
- Ukaz [[nft flush ruleset]] pred zagonom
! Ukaz spremeni samo tekoče stanje. Shraniš z [[nft list ruleset > /etc/nftables.conf]] in [[systemctl enable nftables]].
? Veriga input ima policy drop in dovoljena samo vrata 22. Strežnik sam ne more več do DNS. Zakaj?
= Veriga input zavrže odgovore strežnika DNS
- Veriga output brez pravil zavrže vse poizvedbe
- Strežnik potrebuje dovoljena vhodna vrata 53
- policy drop velja tudi za izhod
- DNS uporablja samo IPv6, ki je izklopljen
- Strežnik potrebuje pravilo za ICMP
! Poizvedba odide, odgovor pa pride na vhod in ga nobeno pravilo ne dovoli. Vhodna vrata 53 bi potreboval strežnik DNS.
? V pravilu za bazo želiš dovoliti samo lin-zbx01 (.12). Katera vrstica ufw je prava?
= [[ufw allow from 192.168.50.12 to any port 3306 proto tcp]]
- [[ufw allow in on any from any to 192.168.50.12 port 3306 proto tcp]]
- [[ufw allow to 192.168.50.12 port 3306 proto tcp]]
- [[ufw limit 3306/tcp]]
- [[ufw deny from 192.168.50.12 to any port 3306]]
- [[ufw allow out 3306/tcp]]
! Najprej izvor (from), nato cilj (to) in vrata. Tretja odpre promet proti .12, zadnja samo omeji pogostost.
? Isti promet ustreza dvema praviloma v verigi nft: prvo [[accept]], drugo [[drop]]. Kaj velja?
= Prvo, ker accept konča pregled verige
- Drugo, ker obvelja zadnje ujemanje
- Drugo, ker je drop močnejši
- policy verige, ker se pravili izničita
- Obe, paket se podvoji
- Nobeno, ker mora biti najprej [[counter]]
! V verigi se pregled konča pri prvi dokončni odločitvi. Zato splošni drop sodi na konec.

? Dve verigi na istem kaveljčku input: prva (priority 0) SSH sprejme, druga (priority 10) ima policy drop in nobenega pravila. Kaj bo s SSH?
= Zavrže se, ker accept konča samo prvo verigo
- Sprejme se, ker accept velja za ves kaveljček
- Sprejme se, ker ima nižja prioriteta prednost
- Zavrže se, ker se prioriteta 10 obdela prva
- Sprejme se, ker prazna veriga ne velja
- Zavrže se, ker je pri dveh verigah privzeti drop
! V nftables je accept dokončen samo za trenutno verigo, paket gre še v naslednjo. Drop je dokončen takoj.
? [[ufw deny 8080]] velja, zabojnik Docker z [[-p 8080:80]] pa je od zunaj vseeno dosegljiv. Zakaj?
= Preusmerjen promet ne gre skozi pravila ufw za input
- Docker ob zagonu pravila ufw izklopi
- Pravilo ufw brez navedbe protokola velja samo za UDP
- Pravilo bi moralo prepovedati vrata 80
- Docker posluša kot root, zato ga ufw vedno izpusti
- Pravilo velja šele po ponovnem zagonu zabojnika
! Docker doda svoja pravila NAT in forward. Vrata objaviš samo lokalno z [[-p 127.0.0.1:8080:80]] ali pravilo daš v verigo DOCKER-USER.
# l-tls|Splet in certifikati
? Brskalnik javi, da ime strani ne ustreza certifikatu, čeprav je CN pravilen. Kaj manjka?
= Ime v razširitvi subjectAltName
- Ime v polju Organization
- Zasebni ključ v certifikatu
- Certifikat korena v isti datoteki
- Podpis z algoritmom SHA-1
- Zapis PTR za strežnik
! Sodobni brskalniki CN ne upoštevajo več, gledajo samo SAN.
? Kaj v [[openssl req -x509 …]] pomeni [[-x509]]?
= Nastane samopodpisan certifikat namesto zahteve
- Nastane zahteva, ki jo pozneje podpiše CA
- Ključ se zapiše v obliki PKCS#12
- Izpiše se vsebina obstoječega certifikata
- Certifikat velja samo za strežnik HTTPS
- Uporabi se različica X.509 v1
! Brez -x509 dobiš CSR. Vsebino certifikata izpiše [[openssl x509 -text]].
? Lastnemu CA naj zaupa celoten sistem Debian. Kam gre ca.crt in kaj sledi?
= V /usr/local/share/ca-certificates/, nato [[update-ca-certificates]]
- V /etc/ssl/private/, nato [[systemctl reload ssl]]
- V /etc/ssl/certs/, nato [[openssl rehash /etc/ssl/private]]
- V /etc/apache2/ssl/, nato [[a2enmod ssl]]
- V /usr/share/ca-certificates/, nato [[systemctl daemon-reload]]
- V ~/.ssh/, nato [[ssh-add]]
! Datoteka mora imeti končnico .crt in biti v obliki PEM. Mapa private je za ključe.
? [[openssl s_client -connect splet:443]] javi »unable to get local issuer certificate«, certifikat strežnika pa je veljaven. Kaj je najverjetneje?
= Veriga do zaupanja vrednega korena ni popolna
- Certifikatu manjka ime strežnika v subjectAltName
- Zasebni ključ na strežniku ne ustreza certifikatu
- Certifikat je potekel, ura odjemalca pa zaostaja
- Strežnik podpira samo starejšo različico TLS
- Certifikat je bil preklican in je na seznamu CRL
! Napaka govori o izdajatelju: veriga do znanega korena ni popolna. Pri neujemanju ključa se spletni strežnik sploh ne zažene.
# l-dsk|RAID, LVM in fstab
? [[lvextend -L +1G]] brez [[-r]] uspe, [[df -h]] pa kaže staro velikost. Kaj manjka?
= Povečanje datotečnega sistema
- Ponovni zagon strežnika
- Povečanje skupine VG
- Nov vnos v fstab
- Brisanje starih posnetkov LVM
- Ponovno formatiranje nosilca
! Povečan je samo nosilec. Za ext4 poženeš [[resize2fs]], [[-r]] pa to naredi sam.
? Po ponovnem zagonu se polje pojavi kot /dev/md127 namesto md0. Kaj si izpustil?
= Zapis v mdadm.conf in [[update-initramfs -u]]
- Zapis v fstab z UUID in [[mount -a]]
- Ukaz [[mdadm --assemble --force]] in ponovni zagon
- Oznako particije z [[e2label]]
- Datotečni sistem na polju
- Zapis v /etc/hosts
! Ob zagonu sistem polja iz initramfs ne pozna in mu da nadomestno ime.
? Zakaj v fstab raje UUID kot /dev/sdb1?
= Ime naprave se lahko ob zagonu spremeni
- Priklop z UUID je hitrejši
- /dev/sdb1 v fstab ni dovoljen
- UUID vključi samodejno preverjanje diska
- UUID deluje tudi brez datotečnega sistema
- Z UUID ni treba navesti vrste datotečnega sistema
! Vrstni red odkrivanja diskov ni zagotovljen. UUID je zapisan v datotečnem sistemu.
? Kako preveriš novo vrstico v fstab, ne da znova zaženeš strežnik?
= [[mount -a]]
- [[lsblk -f]]
- [[blkid]]
- [[fsck -A]]
- [[df -i]]
- [[systemctl status fstab]]
! mount -a priklopi vse iz fstab in javi napake. Druga dva samo izpišeta naprave, fsck pa preverja datotečne sisteme.

? V RAID 10 iz štirih diskov odpovesta dva. Kaj je s podatki?
= Ostanejo, če diska nista iz istega zrcalnega para
- Ostanejo vedno, ker prenese izpad dveh
- Izgubljeni so vedno, ker prenese izpad enega
- Ostanejo, če sta diska iz istega zrcalnega para
- Ostanejo, a samo za branje
- Ostanejo, če je vmes še rezervni disk
! Vsak par hrani iste podatke. Če odpovesta oba iz para, polovica podatkov manjka. RAID 6 prenese katerakoli dva.
? Nosilec LVM z datotečnim sistemom XFS želiš zmanjšati z 20 na 10 GB. Kako?
= Podatke prekopiraš na nov, manjši nosilec
- [[lvreduce -r -L 10G]], ki zmanjša tudi datotečni sistem
- [[xfs_growfs -D]] z manjšo velikostjo, nato [[lvreduce]]
- [[resize2fs 10G]], nato [[lvreduce -L 10G]]
- [[lvreduce -L 10G]], nato [[xfs_repair]]
- Odklopiš nosilec in poženeš [[lvresize -l 50%VG]]
! XFS se lahko samo poveča. [[resize2fs]] je za ext4, ki ga odklopljenega lahko tudi zmanjšaš.
# l-dat|NFS, Samba, FTP, rsync in cron
? V /etc/exports piše [[/srv/nfs 192.168.50.21 (rw,sync)]] s presledkom pred oklepajem. Kaj to pomeni?
= .21 dobi privzete možnosti, rw velja za vse druge
- Enako kot brez presledka
- exportfs vrstico zavrne
- Izvoz velja samo za .21, a samo za branje
- Presledek ni pomemben, ker ga exportfs odstrani
- .21 dobi rw, vsi drugi samo branje
! Presledek loči dva vnosa: naslov brez možnosti in »ves svet« z rw. To je resna varnostna napaka.
? Root na odjemalcu NFS ne more pisati v izvoz z [[rw]]. Zakaj?
= root_squash ga spremeni v nobody
- rw velja samo za lastnika mape
- NFS zahteva geslo za root
- sync prepove pisanje z odjemalca
- Mapa je na particiji ext4
- Odjemalec uporablja napačna vrata
! Privzeta zaščita. Izklopi jo [[no_root_squash]], a samo ob dobrem razlogu.
? Uporabnik ftpuser ima na enem strežniku UID 1001, na drugem 2001. Kaj vidiš na priklopljenem NFS?
= Datoteke pripadajo napačnemu uporabniku
- Priklop je zavrnjen
- Nič posebnega, ker je ime enako
- Datoteke so samo za branje za vse
- Strežnik številke samodejno preslika po imenu
- Priklop uspe samo za root
! NFS z overjanjem sys prenaša številke, ne imen. UID mora biti povsod enak.
? [[smbpasswd -a ana]] javi napako »Failed to add entry«. Kaj je vzrok?
= Uporabnik ana ne obstaja v sistemu
- Ana ni v skupini sambashare
- V smb.conf ni deljenja za ano
- Storitev smbd ne teče
- Geslo je krajše od 14 znakov
- V /etc/samba manjka datoteka lmhosts
! Samba privzeto potrebuje obstoječ sistemski račun, geslo pa hrani ločeno.
? [[rsync -a /data /backup]] in [[rsync -a /data/ /backup]]: kaj je razlika?
= Prvi naredi /backup/data, drugi kopira samo vsebino
- Prvi kopira samo vsebino, drugi naredi /backup/data
- Prvi kopira brez podmap, drugi z njimi
- Nobene
- Prvi ohrani pravice, drugi ne
- Prvi izbriše odvečne datoteke v /backup, drugi ne
! Poševnica na koncu vira pomeni »vsebina te mape«. Z [[--delete]] je ta napaka lahko draga.
? vsftpd javi »refusing to run with writable root inside chroot()«. Kaj dodaš?
= [[allow_writeable_chroot=YES]]
- [[write_enable=NO]]
- [[chroot_list_enable=YES]]
- [[pasv_enable=YES]]
- [[anon_mkdir_write_enable=YES]]
- [[local_umask=022]]
! Uporabnik je zaprt v mapo, v katero sme pisati. Rešitev je tudi nezapisljiv koren z zapisljivo podmapo.
? Prijava FTP prek požarnega zidu uspe, izpis mape pa obvisi. Kaj manjka?
= Dovoljen obseg vrat za pasivni način
- Dovoljena vrata TCP 22
- Dovoljena vrata UDP 21
- Pravica branja na domači mapi
- Dovoljena vrata TCP 20 na odjemalcu
- Certifikat TLS na strežniku FTP
! Ukazi tečejo po 21, podatki po ločenih vratih. Določi [[pasv_min_port]] in [[pasv_max_port]] ter ju dovoli.
? Stikalo ne more naložiti nove datoteke na tftpd-hpa: »File not found«. Mapa je zapisljiva. Kaj manjka?
= Možnost [[--create]]
- Možnost [[--secure]]
- Vrata TCP 69
- Uporabnik in geslo na stikalu
- Datoteka na stikalu ima napačno končnico
- Dovoljen protokol TCP 21 v požarnem zidu
! Brez --create strežnik sprejme samo že obstoječe datoteke. TFTP uporablja UDP 69 in prijave ne pozna.

? Kdaj se izvede opravilo [[0 3 1 * 1]]?
= Prvega v mesecu in vsak ponedeljek ob 3:00
- Prvega v mesecu, samo če je ponedeljek, ob 3:00
- Prvi ponedeljek v mesecu ob 3:00
- Prvega januarja in vsak ponedeljek ob 3:00
- Vsak ponedeljek ob 3:01
- Prvega v mesecu ob 3:00, dan v tednu se ne upošteva
! Če sta omejena dan v mesecu in dan v tednu, cron opravilo izvede, ko se ujema katerikoli od njiju.
? Skripta iz ukazne vrstice dela, iz crona pa javi »command not found«. Kaj je vzrok?
= cron ima krajši PATH kot prijavljen uporabnik
- cron skripte vedno požene z uporabnikom nobody
- cron zahteva končnico .sh v imenu datoteke
- cron skripti odvzame pravico izvajanja
- cron nima dostopa do map zunaj /etc
- cron potrebuje ponovni zagon po vsaki spremembi
! cron ne prebere .bashrc in .profile. V skripti uporabi celo pot do ukaza ali PATH nastavi na vrhu crontab.
? Deljenje Samba ima [[read only = no]] in ano v [[valid users]]. Ana datoteke vidi, zapisati pa ne more. Kaj preveriš?
= Pravice mape na datotečnem sistemu
- Geslo ane v [[smbpasswd]]
- Vrata TCP 445 v požarnem zidu
- Nastavitev [[browseable]] za to deljenje
- Ime delovne skupine na odjemalcu
- Lupino ane v /etc/passwd
! Prijava in branje delata, torej so geslo, vrata in valid users v redu. Samba nikoli ne da več, kot dovoli sistem.
? V /etc/exports dodaš vrstico, odjemalec pa novega izvoza ne vidi. Kaj poženeš na strežniku?
= [[exportfs -ra]]
- [[exportfs -v]]
- [[mount -a]]
- [[systemctl daemon-reload]]
- [[showmount -e localhost]]
- [[rpcinfo -p]]
! [[exportfs -ra]] datoteko prebere znova. [[-v]] in [[showmount]] samo pokažeta, kar je trenutno izvoženo.
# l-vpnt|OpenVPN
? Odjemalec se poveže in pinga 10.8.0.1, strežnikov v 192.168.50.0/24 pa ne. Strežnik VPN ima posredovanje vklopljeno, pot je poslana. Kaj še manjka?
= Strežniki ne poznajo poti nazaj do 10.8.0.0/24
- Certifikat odjemalca nima pravega CN
- Vrata UDP 1194 niso odprta
- Na odjemalcu manjka [[topology subnet]]
- Strežnik VPN mora biti v istem omrežju kot odjemalec
- Manjka [[client-to-client]] na strežniku
! Povezava že stoji, torej sta certifikat in 1194 v redu. Paket pride do cilja, odgovor pa gre na drug prehod.
? Zaposleni z VPN odide iz podjetja. Kaj narediš?
= Prekličeš njegov certifikat in strežniku daš CRL
- Zamenjaš certifikat strežnika
- Izbrišeš njegov certifikat na strežniku
- Zamenjaš ključ CA
- Spremeniš vrata strežnika
- Zamenjaš skupni ključ ta.key samo na strežniku
! Izbris datoteke ne pomaga, certifikat ostane veljaven. Menjava CA bi izklopila vse.
? Kaj doda [[tls-crypt ta.key]]?
= Strežnik brez skupnega ključa sploh ne odgovori
- Podatki se šifrirajo še drugič, z drugim algoritmom
- Odjemalec ne potrebuje več svojega certifikata
- Strežnik lahko posluša na TCP
- Promet se pred šifriranjem stisne
- Odjemalci dobijo stalne naslove
! Zaščiti in skrije kontrolni kanal, zato strežnika ni mogoče zlahka odkriti. Certifikati so še vedno potrebni.
? Kaj naredi [[push "route 192.168.50.0 255.255.255.0"]]?
= Odjemalcu doda pot do omrežja prek tunela
- Strežniku doda pot do odjemalcev
- Ves promet odjemalca preusmeri v tunel
- Omrežju podjetja doda pot do odjemalcev
- Strežnikom v podjetju odpre požarni zid
- Odjemalcu nastavi naslov iz 192.168.50.0/24
! Ves promet preusmeri [[redirect-gateway]]. Pot nazaj moraš na prehodu podjetja nastaviti posebej.

? Odjemalec OpenVPN po minuti javi »TLS key negotiation failed to occur within 60 seconds«. Kaj preveriš najprej?
= Ali paketi sploh pridejo do vrat strežnika
- Ali je odjemalčev certifikat na seznamu preklicanih
- Ali strežnik odjemalcu pošlje pravo pot s [[push]]
- Ali je na strežniku vklopljeno posredovanje paketov
- Ali imata obe strani enak obseg naslovov tunela
- Ali ima odjemalec prost vmesnik tun
! Odgovora ni bilo, zato dogovor ni niti začel teči. Pri preklicanem certifikatu bi strežnik v dnevniku zapisal napako preverjanja.
# l-adt|Linux v domeni AD
? [[realm discover skills.local]] ne najde domene, ping do DC01 po naslovu IP dela. Kaj je vzrok?
= Linux sprašuje drug strežnik DNS
- Paket samba ni nameščen
- Računalnik še nima računa v AD
- Ura odstopa od DC01 za več kot 2 minuti
- Manjka skupina lin_sudo_users
- Vrata TCP 22 na DC01 so zaprta
! Domena se išče po zapisih SRV v DNS. Račun računalnika nastane šele ob [[realm join]].
? Uporabnik iz AD se prijavi, a dobi sporočilo, da nima domače mape. Kaj manjka?
= [[pam-auth-update --enable mkhomedir]]
- [[realm permit --all]]
- [[usermod -m -d]]
- [[kinit Administrator]]
- [[systemctl enable smbd]]
- [[realm leave]] in ponovni [[realm join]]
! Ob prvi prijavi jo ustvari modul PAM. Dovoljenje za prijavo očitno ima, usermod pa je za lokalne račune.
? Kako prijavo omejiš na skupino lin_sudo_users?
= [[realm permit -g lin_sudo_users]]
- [[realm join -g lin_sudo_users]]
- [[AllowUsers lin_sudo_users]] v sshd_config
- [[gpasswd -a lin_sudo_users sudo]]
- [[usermod -aG lin_sudo_users]] za vsakega uporabnika
- [[pam-auth-update --enable lin_sudo_users]]
! AllowUsers pričakuje uporabnike, za skupine je AllowGroups, in to samo za SSH. Permit velja za vse prijave prek SSSD.
? [[id ana@skills.local]] vrne uporabnika, [[id ana]] pa ne. Kaj nastaviš v sssd.conf?
= [[use_fully_qualified_names = False]]
- [[ldap_id_mapping = False]]
- [[cache_credentials = False]]
- [[access_provider = simple]]
- [[fallback_homedir = /home/%u]]
- [[krb5_store_password_if_offline = True]]
! Povezava z domeno dela, le ime mora biti popolno. [[fallback_homedir]] določa samo domačo mapo.
# l-sysd|Storitve in diagnostika
? Kaj naredi [[systemctl enable nginx]] brez [[--now]]?
= Zažene se šele ob naslednjem zagonu sistema
- Zažene se takoj in ob vsakem zagonu
- Zažene se takoj, po zagonu sistema pa ne
- Zažene se, ko jo zahteva druga storitev
- Ustvari datoteko enote, če je ni
- Zažene se ob prvi prijavi uporabnika
! Takojšen zagon je [[start]], oboje skupaj [[enable --now]].
? Disk ima po [[df -h]] še 40 % prostora, zapis pa javi »No space left on device«. Kaj preveriš?
= [[df -i]]
- [[free -h]]
- [[du -sh /]]
- [[lsblk]]
- [[mount -a]]
- [[swapon --show]]
! Lahko je zmanjkalo inodov, npr. zaradi milijonov majhnih datotek.
? Izbrisal si velik dnevnik, [[df]] pa ne kaže več prostora. Zakaj?
= Proces ima datoteko še odprto
- Prostor se sprosti šele po ukazu [[sync]]
- Prostor je rezerviran za uporabnika root
- Datotečni sistem čaka na [[fstrim]]
- Inode ostane zaseden do ponovnega zagona
- Datoteko še hrani [[logrotate]] v svoji mapi
! Prostor se sprosti, ko proces datoteko zapre ali se znova zažene. Najde ga [[lsof +L1]].
? Kaj naredi [[systemctl mask]] v primerjavi z [[disable]]?
= Prepreči vsak zagon, tudi ročnega in odvisnega
- Skrije storitev z izpisa, a jo pusti teči
- Storitev ustavi samo do ponovnega zagona
- Odstrani paket, nastavitve pa ohrani
- Zažene storitev z nižjimi pravicami
- Zamrzne njeno različico ob posodobitvah
! Pri disable jo lahko še vedno zažene druga enota ali ti ročno.
? Enota app.service ima [[After=mariadb.service]] in ničesar drugega. MariaDB je onemogočena (disabled). Kaj bo ob zagonu sistema?
= app se zažene, MariaDB pa ne
- app se ne zažene, ker MariaDB manjka
- app zažene tudi MariaDB, nato še sebe
- app čaka, dokler MariaDB ne zaženeš ročno
- app se zažene in po napaki ustavi MariaDB
- Zaženeta se hkrati, ker vrstni red odpade
! After določa samo vrstni red, če se zaganjata obe. Odvisnost določi [[Requires=]] ali [[Wants=]].
`)];
/* Možnosti za vprašanja iz poglavij Priprave (po vrsti: najprej njihov kviz, nato »napake«). null = vprašanje je za kviz prelahko in ga ni,
   2 niza = dodatni napačni možnosti, 5 = vse napačne, 6 = pravilna in vse napačne (krajše ali verjetnejše kot v poglavju). */
window.KVIZ_PRIP={
strategija:[
 null,
 ["IOS zavrne, ker VLAN-e spreminja samo primarni strežnik","VLAN nastane in se razširi, ker je DSW-02 server","VLAN nastane samo lokalno, ker DSW-02 ni primarni","VLAN nastane, DSW-01 pa ga ob naslednji posodobitvi izbriše","IOS zavrne, ker ob ukazu manjka geslo VTP","VLAN nastane, a ostane suspendiran do potrditve"],
 ["Ali ima druga stran pravi tunnel destination in naslov","Ali je predlog IKEv2 na obeh straneh enak","Ali je EIGRP na tunelu pasiven na eni strani","Ali imata obe strani isto številko vmesnika Tunnel","Ali je na obeh straneh nastavljen ip mtu 1400","Ali je naslov tunela oglaševan v OSPF"],
 ["Vrstice, ki se začnejo z interface ali z ip address","Samo vmesnike, ki imajo nastavljen naslov IP","Cel blok vsakega vmesnika, ki ima naslov IP","Vrstice, v katerih sta interface in ip address hkrati","Nič, ker IOS znaka | znotraj include ne sprejme"],
 ["VLAN-i, ker so v vlan.dat na flash","Nič, ker je bilo vse samo v RAM","VLAN-i in SVI, ker so v vlan.dat na flash","VLAN-i in gesla, ker so v NVRAM","Ime naprave in ključ SSH, ker sta v NVRAM","Vse, ker konfiguracijo obnovi VTP z DSW-02"]],
topologija:[
 null,
 null,
 ["Loopback1 z 10.20.100.1/32 in oglaševanje v EIGRP","SVI Vlan100 z 10.20.100.1/24 na RTR-BR-02"],
 ["ip address 10.1.30.2 255.255.255.0 in standby 130 ip 10.1.30.1","ip address 10.1.30.3 255.255.255.0 in standby 30 ip 10.1.130.1"],
 null,
 ["Kabla do RTR-HQ-02 in ASW-02 sta zamenjana","Na Gi1/0/2 je CDP izklopljen","Na Gi1/0/2 manjka no switchport","Naslov na Gi1/0/2 je iz napačnega omrežja","Vnos RTR-HQ-02 je star, holdtime še ni potekel","RTR-HQ-02 uporablja napačen svoj vmesnik"]],
osnove:[
 null,
 ["Tip 7, ki se da razvozlati","Tip 5, zgostitev MD5","Tip 9, zgostitev scrypt","Tip 8, zgostitev PBKDF2","Tip 6, šifrirano z AES","Tip 0, v čistem besedilu"],
 ["login local na line vty, brez transport input","enable secret in transport input ssh na line vty"],
 null,
 ["Skills!geslo","S2027geslo"],
 ["Ni ključa RSA, ker ni nastavljene domene","Na VTY je samo transport input telnet","Ključ RSA je krajši od 768 bitov","Vklopljena je samo verzija SSH 1","Ni lokalnega uporabnika z geslom","Na VTY manjka login local"],
 ["Na vty je login namesto login local","Uporabnik nima privilegija 15","Na vty manjka access-class za odjemalca","Geslo tipa 7 pri SSH ne velja","Ključ RSA je krajši od 1024 bitov","Linije od 5 do 15 niso nastavljene"]],
vlan:[
 null,
 ["Odstrani VLAN 999 s seznama, ostali ostanejo","Dovoli vse VLAN-e do 999"],
 ["CDP javi neujemanje, netagiran promet pristane v drugem VLAN-u","Trunk se ne vzpostavi, dokler native VLAN-a nista enaka","VTP prek tega trunka preneha deliti VLAN-e","Nič, ker je native VLAN samo lokalna nastavitev","Označen promet VLAN-a 999 se na obeh straneh zavrže","Trunk dela, netagiran promet pa druga stran vedno zavrže"],
 ["Ali sta domena in geslo VTP enaka in je zveza trunk","Ali je VLAN 130 dovoljen na access vratih","Ali ima ASW-01 naslov na SVI Vlan130","Ali je na DSW-01 HSRP za VLAN 130 aktiven","Ali je ASW-01 root za instanco z VLAN-om 130","Ali je bil na ASW-01 pognan vtp primary"],
 ["Da MST teče samo na trunkih proti DSW-01","Da ASW-01 spreminja regijo MST na ostalih stikalih"],
 ["Domena je »Skills«, drugje pa »skills«","Pruning je izklopljen, zato se VLAN-i ne prenesejo","Na ASW-02 manjka ukaz vtp primary","Verzija 3 VLAN-e deli samo med strežniki","Client VLAN-e dobi šele po ponovnem zagonu","Vseh 5 mest v tabeli VLAN-ov je že zasedenih"],
 ["Seznam dovoljenih VLAN-ov je bil prepisan, ostal je 999","Native VLAN 999 ni označen, zato trunk zavrže ostale","VLAN 110 je na tem trunku blokiral STP","VTP je VLAN 110 izbrisal zaradi višje revizije","Trunk je v načinu on in se s sosedom ne dogovori","VLAN 110 je s trunka izločil VTP pruning"]],
stp:[
 ["Ime, revizija in verzija VTP","Ime, prioriteta in hello čas"],
 ["Ukaz zavrne, ker 5000 ni večkratnik 4096","Nastavi prioriteto 5000 za instanco 1","Prioriteto zaokroži navzdol na 4096","Prioriteto zaokroži navzgor na 8192","Nastavi 5001, ker prišteje številko instance","Nastavi prioriteto 5000 samo za VLAN 1"],
 ["Na vrata DSW proti usmerjevalnikom RTR-HQ","Na vsa vrata v stanju alternate"],
 ["Vrata gredo v err-disabled, dokler jih ne obnoviš","Vrata se zaprejo in odprejo, ko BPDU-ji prenehajo","Vrata izgubijo portfast in gredo skozi običajni STP","Vrata preidejo v stanje root-inconsistent","Vrata BPDU-je zavržejo, promet pa teče naprej","Vrata ostanejo odprta, v dnevnik se zapiše opozorilo"],
 null,
 null,
 ["Ime »Skills« ni »skills«, zato je DSW-01 v svoji regiji","VLAN 1 mora biti v instanci 0, sicer DSW-01 ne kandidira","Prioriteta 4096 v MST velja samo za instanco 0","Revizija je 1, obvelja pa stikalo z revizijo 0","V instanci 1 so trije VLAN-i, v regiji pa jih je največ dva","DSW-02 ima nižji MAC, ta pa odloči pred prioriteto"]],
etherchannel:[
 null,
 ["(s) – suspendiran","(I) – samostojen","(D) – ugasnjen","(H) – v rezervi","(P) – v skupini","(w) – čaka na združitev"],
 null,
 null,
 null,
 ["Druga stran LACP ne uporablja ali pa sta obe passive","Seznam dovoljenih VLAN-ov se na članih razlikuje","Skupina na drugi strani ima drugačno številko","Presežena je meja štirih članov v skupini","DSW-01 je passive, sosed pa active","Hitrost se razlikuje, zato so vrata suspendirana"]],
l3:[
 null,
 ["Ko uplink pade, se prioriteta zmanjša za 60","Ko uplink pade, se prioriteta nastavi na 60","Ko uplink pade, HSRP preklopi po 60 sekundah","Ko uplink pade, se SVI ugasne za 60 sekund","Ko uplink pade, se prioriteta soseda zviša za 60","Ko uplink pade, se hello skrajša na 60 ms"],
 ["DSW-02 ne pošilja RA, zato ni prehod odjemalcev","DSW-02 pošilja RA brez zastavice A, zato ni SLAAC","DSW-02 zavrača RA drugih naprav v istem VLAN-u","DSW-02 odgovarja na RS, rednih RA pa ne pošilja","DSW-02 si sam ne določi več naslova prek SLAAC","DSW-02 na tem vmesniku ne usmerja več IPv6"],
 ["VLAN 140 ne obstaja ali v njem ni aktivnih vrat","Na vmesniku Vlan140 manjka no shutdown","Na stikalu manjka globalni ukaz ip routing","Vmesnik Vlan140 še nima naslova IP","HSRP za skupino 140 še ni v stanju Active","VLAN 140 ni v nobeni instanci MST"],
 ["SVI delajo, promet med VLAN-i pa se ne usmerja","SVI ne sprejmejo naslova IP, dokler ga ne vklopiš","SVI so v stanju up/down, dokler ni privzete poti","Med VLAN-i dela, proti RTR-HQ pa se ne usmerja","Odjemalci ne dosežejo niti svojega prehoda","SVI delajo, odjemalci pa ne dobijo odgovora ARP"],
 ["DSW-02 ne prejema hello od DSW-01","DSW-01 ima nižjo prioriteto in se zato ne oglasi","Na DSW-02 je preempt, zato DSW-01 stalno izriva","Navidezni naslov je na obeh enak, kar sproži spor","Skupina 110 je prevelika za HSRP verzije 1","Obe stikali imata prioriteto 100, zato sta obe aktivni"]],
ospf:[
 null,
 ["Različna router-id","Različni časi hello"],
 ["10.1.0.0/19","10.1.0.0/17"],
 ["Metrika privzete poti je višja od 1","DSW-ja imata vklopljen passive-interface default"],
 ["default-information originate na RTR-HQ","ip ospf hello-interval 1 na obeh straneh"],
 ["Vmesnik Gi1/0/1 je pasiven","DSW-01 je DR, sosed pa pričakuje BDR","Cena 1 je prenizka za fizično povezavo","Območje na Gi1/0/1 se razlikuje od soseda","Router-id je naslov Loopback0, ki ni oglaševan","Maska /30 pri tipu broadcast ni dovoljena"],
 ["Ključ ali način overjanja se na koncih razlikuje","Čas hello ali dead se na koncih razlikuje","Router-id je na obeh koncih enak","Naslov 10.0.1.13 ni v istem omrežju","Vmesnik Gi1/0/2 je na eni strani pasiven","MTU se na koncih razlikuje"]],
rob:[
 null,
 ["Blok je v tabeli samo kot statična pot v Null0","Manjka neighbor … activate za IPv6"],
 ["Ali sta ip nat inside in outside na pravih vmesnikih","Ali ima ponudnik pot do notranjih omrežij","Ali je na koncu ACL vrstica permit ip any any","Ali je zunanji vmesnik naveden tudi v ACL","Ali je časovnik prevodov daljši od 60 sekund","Ali je seja BGP v stanju Established"],
 ["Sosed je sprejel sejo in čaka na prve poti","Usmerjevalnik je izbran za aktivnega v paru"],
 null,
 ["Na notranjih vmesnikih manjka ip nat inside","ACL ne ujame nobenega notranjega naslova","Na usmerjevalniku manjka privzeta pot","Zunanji vmesnik bi moral biti Loopback1","Prevodi so potekli, zato so števci na 0","V pravilu NAT manjka beseda overload"]],
wan:[
 ["Crypto map ne prenaša multicasta, hello EIGRP pa je multicast","Crypto map prenaša samo TCP in UDP, EIGRP pa je svoj protokol","EIGRP potrebuje pasovno širino, ki je crypto map nima","EIGRP ne deluje pri manjšem MTU, ki ga povzroči ESP","Crypto map zamenja izvorni naslov, zato EIGRP soseda zavrne","EIGRP svoje pakete šifrira sam, dvojno šifriranje pa ni mogoče"],
 null,
 null,
 ["Pošiljamo šifrirano, odgovorov pa ne dobimo","Pošiljamo nešifrirano, odgovori pa so šifrirani","Skupni ključ se na eni strani ne ujema","Druga stran pošilja, mi pa ne znamo dešifrirati","Seja IKEv2 še ni vzpostavljena","Naš promet se sploh ne ujame v pravilo za šifriranje"],
 ["Ker glave GRE in IPsec vzamejo del prostora v paketu","Ker IKEv2 paketov nad 1400 bajtov ne sprejme","Ker EIGRP pri večjem MTU ne vzpostavi sosedstva","Ker ponudniki prenašajo največ 1400 bajtov","Ker tunel brez tega ne prenaša multicasta","Ker ESP šifrira samo v blokih po 1360 bajtov"],
 ["Pot do cilja tunela prihaja po tunelu samem","Do cilja tunela vodita dve enako dobri poti","Naslova tunela na koncih sta v različnih omrežjih","Na drugi strani manjka tunnel destination","Keepalive GRE se izgublja zaradi premajhnega MTU","Izvor tunela je Loopback namesto fizičnega vmesnika"]],
eigrp:[
 ["Pasovna širina in zakasnitev vmesnikov","Maska naslovov Loopback"],
 null,
 ["Ker cene OSPF ne zna pretvoriti v svojo metriko","Ker bi poti sicer dobile razdaljo 170","Ker bi poti sicer označil kot notranje","Ker bi sicer prevzel ceno OSPF, ki je previsoka","Ker OSPF svoje cene drugim protokolom ne razkrije","Ker bi sicer prenesel samo poti s klasično masko"],
 null,
 null,
 ["Tunnel1 je pasiven ali ni zajet v stavku network","Številka AS se razlikuje od soseda","Ključ overjanja se razlikuje od soseda","Tunnel1 ima prenizko pasovno širino za hello","Ponudnik multicasta prek Tunnel1 ne prenaša","K-vrednosti se razlikujejo od soseda"]],
pe:[
 null,
 null,
 null,
 null,
 ["Fizični vmesnik Gi0/0/1 je ugasnjen","Fizični vmesnik Gi0/0/1 nima naslova IP","Na Gi0/0/1.100 manjka encapsulation dot1Q","Na Gi0/0/1.100 manjka ip helper-address","V bazenu DHCP ni določen privzeti prehod","Vrata stikala proti RTR-BR-01 so v načinu access"]],
varnost:[
 null,
 ["Ker strežnik zahtevo z dodano opcijo 82 lahko zavrne","Ker opcija 82 zamenja naslov MAC odjemalca","Ker stikalo vezav z opcijo 82 ne shrani v tabelo","Ker opcija 82 deluje samo na vratih s trust","Ker posrednik zahteve z opcijo 82 ne pošlje z giaddr","Ker odjemalec odgovora z opcijo 82 ne razume"],
 null,
 ["Omeji, kam se lahko povežeš z naprave","Omeji, kateri uporabniki se lahko prijavijo","Filtrira promet SSH, ki gre skozi napravo","Omeji, na kateri naslov naprave se povežeš","Filtrira ves promet, ki je namenjen napravi"],
 null,
 ["Uplink ni trust, opcija 82 pa je vklopljena","VLAN 110 v snoopingu ni vklopljen","Na Gi1/0/10 manjka trust za odjemalca","Gi1/0/10 nima omejitve zahtev, zato se zapre","Snooping nima shranjene baze vezav na flash","VLAN 110 potrebuje tudi vklopljen pregled ARP"]],
preverjanje:[
 ["Ali RTR-HQ pot dobi v EIGRP in jo da v OSPF","Ali ima PE-02 privzeto pot proti centrali","Ali NAT na RTR-HQ prevede 10.20.100.0/24","Ali ACL na PE-02 dovoli ICMP z DSW-01","Ali je 10.20.100.0/24 v OSPF nastavljeno na DSW-01","Ali je DSW-01 za VLAN izvora aktiven v HSRP"],
 ["Fizična zveza je, protokol na njej pa ne dela","Kabla ni, vmesnik pa je vklopljen","Vmesnik je ročno ugasnjen, kabel pa je priklopljen","Vmesnik dela, nima pa naslova IP","Vmesnik dela, sosedstva OSPF pa še ni","Vmesnik je v err-disabled zaradi varnosti"],
 ["Cilj ali vmesna naprava nima poti nazaj","Izvor nima poti do omrežja cilja","ACL na izvoru ustavi odhodni ICMP","MTU na poti je premajhen za pakete ping","TTL poteče, preden ping pride do cilja","Izvor ima napačen privzeti prehod"],
 null,
 null,
 ["RTR-HQ-01 ima naslov iz drugega omrežja /30","DSW-01 ima na Gi1/0/1 napačno masko","Na vmesniku DSW-01 manjka no switchport","OSPF med napravama še ni vzpostavljen","ACL na RTR-HQ-01 zavrača ICMP","DSW-01 nima poti do 10.0.1.0/30"]]};
})();
