/* Kako deluje: »Nastavitev po vrsti« – za vsak protokol vsi koraki v pravem vrstnem redu, z ukazi in razlago.
   POTEK[id] = {id, ime (samo postopki brez animacije), desc, kje, koraki:[{h, p, izb, c:[{m: način, c: ukaz, e: razlaga}]}], preveri:[{c, e}], napake:[{h, e}]}; id je enak kot v data-anim.js.
   Oznake za »Najmanj ukazov« (neobvezno, druga možnost, vloga) so na koncu datoteke (M): x.s, x.v, p.vloge, p.primer.
   Zapis: »@ kje«, »= korak | zakaj« (»+ « = izbirno), »> način«, »ukaz :: razlaga«, »? show :: kaj mora pisati«, »! napaka :: vzrok in rešitev«.
   Test: potek.test.js (vsak ukaz iz vaj, kartic in scenarijev mora biti v kakšnem postopku). */
(function(){
const P={};window.POTEK=P;
const N=(id,t,ime,desc)=>{const o={id,ime,desc,kje:'',koraki:[],preveri:[],napake:[]};let k=null,m='';
  t.trim().split('\n').forEach(v=>{v=v.trim();if(!v)return;const z=v[0],r=v.slice(1).trim(),[a,...b]=r.split(z==='='||z==='+'?' | ':' :: '),e=b.join(z==='='||z==='+'?' | ':' :: ');
    if(z==='@'&&v[1]===' ')o.kje=r;else if((z==='='||z==='+')&&v[1]===' '){k={h:a,p:e,izb:z==='+',c:[]};o.koraki.push(k)}else if(z==='>'&&v[1]===' ')m=r;
    else if(z==='?'&&v[1]===' ')o.preveri.push({c:a,e});else if(z==='!'&&v[1]===' ')o.napake.push({h:a,e});
    else{const i=v.indexOf(' :: ');k.c.push({m,c:i<0?v:v.slice(0,i),e:i<0?'':v.slice(i+4)})}});P[id]=o};

N('ssh',`
@ Na vsaki napravi, najprej. Šele ko SSH dela, nastavljaj ostalo.
= Poimenuj napravo in ustavi iskanje DNS | Ime je del ključa RSA, zato pride pred SSH.
> #
configure terminal :: Iz privilegiranega načina v globalni konfiguracijski način.
> (config)#
hostname DSW-01 :: Ime naprave, enako kot na sliki.
no ip domain-lookup :: Napačno vtipkanega ukaza ne išče v DNS, zato konzola ne zmrzne. Na novejših napravah [[no ip domain lookup]].
= Zaščiti privilegirani način in gesla | Geslo naj bo zgoščeno, ne samo zakrito.
enable secret Skills@2027 :: Zgoščeno geslo za ukaz enable.
no enable password :: Odstrani staro nezgoščeno geslo, če obstaja.
service password-encryption :: Zakrije še vsa ostala gesla v konfiguraciji (tip 7).
= Ustvari lokalnega uporabnika | Z njim se prijaviš prek SSH in na konzoli. Da po prijavi takoj pristaneš v privilegiranem načinu (#) in ne v (>), sta potrebni dve stvari: [[privilege 15]] pri uporabniku in [[login local]] na liniji. Z [[aaa new-model]] potrebuješ še [[aaa authorization exec default local]].
username netadmin privilege 15 secret Skills@2027 :: Privilegij 15 pomeni polne pravice takoj po prijavi.
= Pripravi ključ in vklopi SSH 2 | Ključ potrebuje ime naprave in domeno.
ip domain name skills.local :: Domena. Starejši zapis je [[ip domain-name skills.local]].
crypto key generate rsa modulus 4096 :: Par ključev RSA, najdaljši možni. SSH se vklopi šele, ko obstaja. Če naloga dolžino predpiše, vpiši njeno.
ip ssh version 2 :: Dovoli samo varno različico 2.
= Odpri samo prvih pet linij za SSH | Preostale linije zapri, sicer ostanejo odprte.
line vty 0 4 :: Prvih pet hkratnih oddaljenih prijav.
> (config-line)#
login local :: Prijava z lokalnim uporabnikom.
transport input ssh :: Samo SSH, brez Telneta.
exec-timeout 5 0 :: Odjava po 5 minutah nedejavnosti.
exit :: Nazaj v globalni način.
> (config)#
line vty 5 15 :: Ostale linije.
> (config-line)#
transport input none :: Na njih ne dovoli ničesar.
= Zaščiti konzolo | Tudi fizični dostop zahteva prijavo.
> (config)#
line console 0 :: Konzolna vrata, krajše [[line con 0]].
> (config-line)#
login local :: Ista prijava kot za SSH.
logging synchronous :: Sporočila ne prekinjajo tipkanja.
exec-timeout 5 0 :: Samodejna odjava.
+ Omeji, od kod je dovoljen SSH | ACL pove, katero omrežje sme do naprave.
> (config)#
ip access-list standard MGMT-SSH :: Seznam dovoljenih omrežij.
> (config-std-nacl)#
permit 10.1.30.0 0.0.0.255 :: Samo omrežje za upravljanje.
deny any log :: Vse ostalo zavrni in zapiši v dnevnik.
> (config)#
line vty 0 4 :: Nazaj na linije.
> (config-line)#
access-class MGMT-SSH in :: Za linije je access-class, za vmesnike pa ip access-group.
+ Zaostri prijavo | Proti ugibanju gesel.
> (config)#
login block-for 120 attempts 3 within 60 :: Po 3 napačnih prijavah v 60 s zapri prijavo za 120 s.
login on-failure log :: Neuspešne prijave v dnevnik.
login on-success log :: Uspešne prijave v dnevnik.
ip ssh time-out 60 :: Toliko sekund ima odjemalec za prijavo.
ip ssh authentication-retries 3 :: Največ trije poskusi.
+ Dodaj pozdravno sporočilo | Znak na začetku in koncu (#) je ločilo.
banner motd #Samo za pooblascene# :: Izpiše se pred prijavo.
= Shrani | Brez tega po ponovnem zagonu ni ničesar.
end :: Naravnost v privilegirani način.
> #
copy running-config startup-config :: Isto naredi [[write memory]].
write memory :: Krajši zapis istega.
? show ip ssh :: SSH Enabled - version 2.0 in Modulus Size : 4096 bits
? show running-config | section line :: Na linijah 0–4 login local in transport input ssh, na 5–15 transport input none.
? show users :: Kdo je prijavljen in od kod.
! Ključa ni mogoče ustvariti :: Manjka hostname ali domena.
! Prijava ne sprejme uporabnika :: Na liniji manjka login local (ali AAA, če je vklopljen).
`);

N('aaa',`
@ Na vsaki napravi, ko sta uporabnik in SSH že nastavljena.
= Najprej ustvari lokalnega uporabnika | AAA takoj zahteva prijavo. Brez uporabnika se zakleneš ven.
> (config)#
username netadmin privilege 15 secret Skills@2027 :: Rezervna prijava, ki vedno dela.
= Vklopi AAA in določi, kdo preverja prijave | »default« velja za vse linije naenkrat.
aaa new-model :: Vklopi AAA. Ukaz login local na linijah od tu naprej ne velja več.
aaa authentication login default local :: Kdo si: preveri v lokalni bazi.
aaa authorization exec default local :: Kaj smeš: privilegij vzemi iz lokalne baze. Brez tega ukaza te prijava pusti v načinu >, tudi če ima uporabnik privilegij 15. Na konzoli velja šele z [[aaa authorization console]].
+ Zahtevaj močna gesla | Politika velja za uporabnike, ki jim jo dodeliš.
aaa common-criteria policy CB-URGENT :: Ustvari politiko gesel.
> (config-cc-policy)#
min-length 10 :: Najmanj 10 znakov.
upper-case 1 :: Vsaj ena velika črka.
lower-case 1 :: Vsaj ena mala črka.
special-case 1 :: Vsaj en poseben znak.
lifetime month 6 :: Geslo poteče po 6 mesecih.
> (config)#
username urgent privilege 15 common-criteria-policy CB-URGENT password Skills@2027 :: Uporabnik s to politiko. Tu mora biti password, ker naprava preveri geslo. Brez polnih pravic: [[username urgent common-criteria-policy CB-URGENT password Skills@2027]].
+ Prijava prek strežnika RADIUS | Lokalna baza ostane rezerva, če strežnika ni.
radius server NPS :: Opis strežnika.
> (config-radius-server)#
address ipv4 10.1.250.10 auth-port 1812 acct-port 1813 :: Naslov in vrata.
key Skills@2027 :: Skupno geslo naprave in strežnika.
> (config)#
aaa authentication login default group radius local :: Najprej RADIUS, nato lokalno.
+ Uporabnik z manj pravicami | Stopnji 5 dodaš samo izbrane ukaze.
username podpora privilege 5 secret Skills@2027 :: Uporabnik stopnje 5.
privilege exec level 5 show running-config :: Stopnja 5 sme pogledati konfiguracijo.
privilege exec level 5 ping :: In uporabiti ping.
? show aaa common-criteria policy all :: Politika in njene zahteve.
? show privilege :: Stopnja, s katero si prijavljen.
! Po aaa new-model ne prideš več noter :: Ni lokalnega uporabnika ali pa je default samo group radius. Dodaj local.
`,'AAA in gesla','Kdo se sme prijaviti in kaj sme: lokalna baza, RADIUS, politika gesel, stopnje pravic.');

N('ip',`
@ Na vseh napravah, pred vsakim usmerjevalnim protokolom.
= Nastavi vmesnik | Usmerjevalnik pozna omrežje šele, ko ima vmesnik naslov in je prižgan.
> (config)#
interface GigabitEthernet0/0/0 :: Odpri vmesnik.
> (config-if)#
description DSW-01 :: Opis: kdo je na drugi strani.
ip address 10.0.1.5 255.255.255.252 :: Naslov in maska. /30 sta dva uporabna naslova.
no shutdown :: Prižgi. Na usmerjevalniku so vmesniki privzeto ugasnjeni.
= Dodaj Loopback0 | Vedno prižgan naslov za router-id, NTP, dnevnik in upravljanje.
> (config)#
interface Loopback0 :: Navidezni vmesnik, no shutdown ni potreben.
> (config-if)#
ip address 10.255.0.11 255.255.255.255 :: En sam naslov (/32).
+ Neuporabljene vmesnike ugasni | Varnost: prosta vrata ne smejo delati.
shutdown :: Ugasne vmesnik.
+ Zaščiti vmesnik proti ponudniku | Naprava naj ne razkriva poti in ne odgovarja za druge.
> (config)#
interface GigabitEthernet0/1/0 :: Zunanji vmesnik.
> (config-if)#
ip verify unicast source reachable-via rx allow-default :: uRPF: zavrzi pakete s ponarejenim izvorom. allow-default upošteva privzeto pot.
no ip redirects :: Ne pošiljaj ICMP Redirect.
no ip proxy-arp :: Ne odgovarjaj na ARP za tuje naslove.
? show ip interface brief :: Vsi uporabljeni vmesniki up/up.
? show ip route connected :: Vrstica C za vsako omrežje.
? ping 10.0.1.6 :: Sosed odgovarja (!!!!!).
! administratively down :: Manjka no shutdown.
! up/down :: Druga stran je ugasnjena ali kabel ni pravi.
! Bad mask /30 :: Naslov je omrežni ali broadcast. Izberi enega od srednjih dveh.
`);

N('static',`
@ Kjer ni usmerjevalnega protokola: krajne naprave, podružnice, pot proti ponudniku.
= Zapiši, kam mora vsaka naprava znati | Pot rabiš tja in nazaj. Povezanih omrežij ne pišeš.
> (config)#
ip route 10.3.3.0 255.255.255.0 10.0.12.2 :: Omrežje, maska, naslednji skok (sosedov naslov na skupni povezavi).
ip route 10.3.4.0 255.255.255.0 Tunnel1 :: Na tunelih in povezavah točka-točka zadošča izhodni vmesnik.
= Dodaj privzeto pot | Vse, česar ni v tabeli, pošlji ponudniku.
ip route 0.0.0.0 0.0.0.0 203.0.113.1 :: Privzeta pot, v tabeli S*.
+ Dodaj plavajočo rezervno pot | V tabelo pride šele, ko glavna izgine.
ip route 0.0.0.0 0.0.0.0 203.0.113.5 200 :: Večja administrativna razdalja (200) pomeni rezervo.
+ Preverjaj, ali ponudnik res dela (IP SLA) | Vmesnik je lahko prižgan, internet pa vseeno ne dela.
ip sla 1 :: Ustvari meritev 1.
> (config-ip-sla)#
icmp-echo 203.0.113.1 source-interface GigabitEthernet0/1/0 :: Ping na naslednji skok s tega vmesnika.
> (config-ip-sla-echo)#
frequency 5 :: Vsakih 5 sekund.
> (config)#
ip sla schedule 1 life forever start-time now :: Zaženi takoj, brez konca. Brez tega meritev stoji.
track 10 ip sla 1 reachability :: Objekt 10 pove, ali cilj odgovarja.
ip route 0.0.0.0 0.0.0.0 203.0.113.1 track 10 :: Pot velja samo, dokler je objekt Up.
+ Hitra zaznava z BFD | Namesto pinga, če BFD podpira tudi ponudnik.
interface GigabitEthernet0/1/0 :: Vmesnik proti ponudniku.
> (config-if)#
bfd interval 300 min_rx 300 multiplier 3 :: Časi BFD.
> (config)#
ip route static bfd GigabitEthernet0/1/0 203.0.113.1 :: BFD za statične poti prek tega soseda.
+ Pot v prazno za javni blok | Potrebuje jo BGP, da blok lahko oglasi.
ip route 198.51.100.0 255.255.255.248 Null0 :: Naslovi brez natančnejše poti se zavržejo, zanke ni.
? show ip route static :: S za vsako pot, S* za privzeto.
? show track 10 :: Reachability is Up
? show ip sla statistics :: Latest operation return code: OK
! Ping gre tja, nazaj pa ne :: Na drugi strani manjka povratna pot.
! Poti ni v tabeli :: Naslednji skok ni v povezanem omrežju ali je vmesnik ugasnjen.
`);

N('ospf',`
@ Na vseh notranjih usmerjevalnikih in stikalih L3. Na računalnikih, dostopnih stikalih in proti ponudniku ne.
= Zaženi proces in določi router-id | Router-id nastavi takoj. Kasnejša sprememba zahteva ponoven zagon procesa.
> (config)#
router ospf 1 :: Številka procesa velja samo na tej napravi.
> (config-router)#
router-id 10.255.0.1 :: Unikaten ID, običajno Loopback0.
= Utišaj vse vmesnike, odpri samo povezave med napravami | V LAN ne pošiljaj paketov Hello, omrežje pa se vseeno oglaša.
passive-interface default :: Vsi vmesniki pasivni.
no passive-interface GigabitEthernet1/0/2 :: Tu nastane sosedstvo.
= Vključi vmesnike v območje | Dva načina, uporabi tistega, ki ga zahtevajo navodila.
> (config)#
interface GigabitEthernet1/0/2 :: Povezava proti sosedu.
> (config-if)#
ip ospf 1 area 0 :: Prvi način: neposredno na vmesniku (proces 1, območje 0).
> (config)#
interface Loopback0 :: Tudi Loopback mora v OSPF.
> (config-if)#
ip ospf 1 area 0 :: Enako za vsak LAN ali SVI.
> (config-router)#
network 10.0.1.4 0.0.0.3 area 0 :: Drugi način: vsi vmesniki z naslovom v tem obsegu. /30 ima nadomestno masko 0.0.0.3.
network 10.255.0.1 0.0.0.0 area 0 :: Natanko en naslov.
= Povezavo med dvema napravama nastavi kot točka-točka | Brez volitev DR/BDR, sosedstvo je hitrejše. Enako na obeh straneh.
> (config-if)#
ip ospf network point-to-point :: Velja za ta vmesnik.
= Oglasi privzeto pot | Samo na robnem usmerjevalniku, ki pot do ponudnika že ima.
> (config-router)#
default-information originate :: Ostali, tudi jedrna stikala, dobijo O*E2 0.0.0.0/0. Če privzete poti v lastni tabeli nimaš, je ne oglašaš (razen z [[always]]).
default-information originate metric 10 metric-type 1 :: Različica E1: k metriki 10 se prišteva še pot do robnega usmerjevalnika.
+ Pazi: Loopback, ki predstavlja celo omrežje | OSPF ga vedno oglašuje kot en naslov (/32), čeprav ima masko /24.
> (config)#
interface Loopback10 :: Preskusno omrežje.
> (config-if)#
ip address 172.24.10.1 255.255.255.0 :: Maska celega omrežja.
ip ospf network point-to-point :: Zdaj oglašuje celo omrežje /24. Samo na tem usmerjevalniku.
ip ospf 1 area 0 :: Vključi ga v OSPF.
+ Prilagodi stroške | Privzeto sta 1 Gb/s in 10 Gb/s enaka (strošek 1).
auto-cost reference-bandwidth 10000 :: Računaj glede na 10 Gb/s. Enako na vseh usmerjevalnikih.
> (config-if)#
ip ospf cost 20 :: Ročni strošek vmesnika. Manjši je boljši.
+ Pospeši zaznavo izpada | Najboljše je BFD, lahko pa skrajšaš časovnike.
bfd interval 300 min_rx 300 multiplier 3 :: BFD vsakih 300 ms, izpad po treh zgrešenih.
ip ospf bfd :: OSPF uporablja BFD na tem vmesniku.
> (config-router)#
bfd all-interfaces :: Ali za vse vmesnike OSPF naenkrat.
> (config-if)#
ip ospf hello-interval 1 :: Hello vsako sekundo. Na obeh straneh enako, sicer sosedstva ni.
ip ospf dead-interval 4 :: Sosed je izpadel po 4 s. Če na poli piše samo »izpad v 4 sekundah«, moraš hello na 1 s dodati sam: dead je običajno 4 × hello.
+ Izberi DR | Samo na omrežjih z več usmerjevalniki.
ip ospf priority 255 :: Najvišja prioriteta postane DR. 0 pomeni nikoli.
+ Overi sosede z MD5 | Samo če ga naloga zahteva, ker je MD5 zlomljen. Najmočnejši način (key chain s HMAC-SHA-512, vse točke) je v postopku »OSPF key chain«.
ip ospf message-digest-key 1 md5 Skills@2027 :: Ključ 1. Številka in geslo enaka na obeh straneh.
ip ospf authentication message-digest :: Vklopi overjanje. Brez tega ključ ne naredi nič.
+ Po zagonu počakaj s prometom | Naprava naj ne prevzame prometa, dokler nima vseh poti.
> (config-router)#
max-metric router-lsa on-startup 120 :: Prvih 120 s oglaša najvišjo metriko.
? show ip ospf neighbor :: Vsak sosed FULL. Na povezavi točka-točka piše FULL/ -.
? show ip route ospf :: O (isto območje), O IA (drugo območje), O*E2 (privzeta pot).
? show ip ospf interface brief :: Kateri vmesniki so v OSPF, v katerem območju in s kakšnim stroškom.
? show ip protocols :: Router-id, omrežja in pasivni vmesniki.
! Sosed se ne pojavi :: Pasiven vmesnik, drugo območje, različni časovniki ali maska.
! Sosed obstane v EXSTART :: Različen MTU na povezavi.
! Router-id se ne spremeni :: Zaženi clear ip ospf process (zavihek Ponastavi).
`);

N('ospfobm',`
@ Na ABR (usmerjevalnik v dveh območjih) in na vseh usmerjevalnikih posebnega območja.
= Razdeli vmesnike v območja | Vsako območje se mora dotikati območja 0. Meja je na usmerjevalniku.
> (config)#
interface GigabitEthernet0/0/0 :: Vmesnik v hrbtenici.
> (config-if)#
ip ospf 1 area 0 :: Območje 0.
> (config)#
interface GigabitEthernet0/0/1 :: Vmesnik v drugem območju.
> (config-if)#
ip ospf 1 area 1 :: Usmerjevalnik je zdaj ABR.
+ Združi omrežja v povzetek | Samo na ABR. V območje 0 gre ena pot namesto več.
> (config-router)#
area 1 range 10.196.196.0 255.255.254.0 :: Območje, iz katerega so omrežja, in povzetek z običajno masko.
+ Stub: brez zunanjih poti | Območje z enim izhodom ne rabi poti E1/E2, dobi privzeto pot.
area 10 stub :: Na vseh usmerjevalnikih območja, sicer sosedstvo pade.
area 51 stub no-summary :: Totally stubby: ustavi še O IA. no-summary samo na ABR.
area 1 default-cost 10 :: Strošek privzete poti, ki jo ABR pošlje v območje.
+ NSSA: stub, ki sme uvoziti svoje poti | Ko je v območju redistribucija.
area 10 nssa :: Na vseh usmerjevalnikih območja.
area 61 nssa no-summary :: Totally NSSA, no-summary samo na ABR. Privzeta pot gre v območje sama.
area 1 nssa default-information-originate :: Navadno območje NSSA privzete poti ne dobi samo, zato jo ABR oglasi s tem.
redistribute static subnets :: Na usmerjevalniku znotraj NSSA: uvozi statične poti kot O N2.
? show ip ospf :: »It is a stub area« ali »It is a NSSA area« in seznam območij.
? show ip route ospf :: O IA iz drugih območij, O*IA privzeta pot v stub, O N2 v NSSA.
? show ip ospf border-routers :: ABR in ASBR, ki ju naprava pozna.
! Po area 10 stub sosed izgine :: Ukaz manjka na drugi strani.
! Povzetka ni v tabeli :: Ukaz je na napačni napravi ali območju. Biti mora na ABR, z območjem, kjer so omrežja.
`,'OSPF območja, stub in NSSA','Več območij, povzetki na ABR, stub, totally stubby in NSSA.');

N('ospfkey',`
@ Na obeh straneh vsake povezave OSPF.
= Ustvari obesek s ključem | Ime obeska je lokalno. Številka ključa, geslo in algoritem morajo biti enaki pri sosedu.
> (config)#
key chain OSPF :: Ustvari obesek.
> (config-keychain)#
key 1 :: Ključ številka 1.
> (config-keychain-key)#
key-string Skills@2027 :: Skupno geslo.
cryptographic-algorithm hmac-sha-512 :: Najmočnejši algoritem za podpis, vse točke. Brez njega OSPF ključa ne uporabi.
= Uporabi ga na vmesniku | Sosedstvo pade, dokler tega ne narediš še na drugi strani. To je pričakovano.
> (config)#
interface GigabitEthernet1/0/2 :: Povezava proti sosedu.
> (config-if)#
ip ospf authentication key-chain OSPF :: Podpisuj in preverjaj pakete s tem obeskom.
+ Če naloga zahteva MD5 | Starejši način brez obeska. MD5 je zlomljen, zato ga pri prosti izbiri ne uporabi: prinese 1 točko od 5. Korakov z obeskom takrat ne potrebuješ.
> (config)#
interface GigabitEthernet1/0/2 :: Povezava proti sosedu.
> (config-if)#
ip ospf message-digest-key 1 md5 Skills@2027 :: Številka ključa in geslo enaka na obeh straneh.
ip ospf authentication message-digest :: Vklopi overjanje. Za vse vmesnike območja naenkrat velja tudi »area 0 authentication message-digest« v procesu OSPF, ključ pa je vedno na vmesniku.
? show key chain :: Ključ 1, valid now.
? show ip ospf interface GigabitEthernet1/0/2 :: Cryptographic authentication enabled
? show ip ospf neighbor :: Spet FULL.
! Sosed ostane izgubljen :: Druga številka ključa, presledek na koncu gesla ali drug algoritem.
`);

N('ospfv3',`
@ Na istih napravah kot OSPF, za omrežja IPv6.
= Vklopi usmerjanje IPv6 | Brez tega se proces ne zažene.
> (config)#
ipv6 unicast-routing :: Vklopi usmerjanje IPv6.
= Zaženi proces | Router-id ima obliko naslova IPv4 tudi pri IPv6.
ipv6 router ospf 1 :: Proces OSPFv3.
> (config-rtr)#
router-id 10.255.0.1 :: Obvezno, če naprava nima naslova IPv4.
passive-interface GigabitEthernet0/0 :: V LAN ne pošiljaj paketov Hello.
bfd all-interfaces :: Izbirno: BFD na vseh vmesnikih.
= Vključi vmesnike | Ukaza network tu ni, vedno na vmesniku.
> (config)#
interface GigabitEthernet1/0/2 :: Povezava proti sosedu.
> (config-if)#
ipv6 enable :: Naslov link-local, če vmesnik nima drugega naslova IPv6.
ipv6 ospf 1 area 0 :: Proces 1, območje 0.
ipv6 ospf bfd :: Izbirno: BFD na tem vmesniku.
? show ipv6 ospf neighbor :: Sosed FULL.
? show ipv6 route ospf :: Poti O prek naslova FE80::…
! Proces se ne zažene :: Manjka router-id ali ipv6 unicast-routing.
`,'OSPFv3 (IPv6)','OSPF za IPv6: proces, router-id in vključitev na vmesnikih.');

N('bfd',`
@ Na obeh straneh povezave, kjer mora biti preklop hiter.
= Nastavi čase na vmesniku | To samo pripravi BFD. Seje še ni, dokler je kdo ne zahteva.
> (config)#
interface GigabitEthernet1/0/2 :: Povezava proti sosedu.
> (config-if)#
bfd interval 300 min_rx 300 multiplier 3 :: Pošiljaj vsakih 300 ms, sprejemaj vsakih 300 ms, izpad po treh zgrešenih (900 ms).
= Poveži ga z usmerjevalnim protokolom | Uporabi tistega, ki teče na povezavi.
ip ospf bfd :: OSPF na tem vmesniku.
> (config-router)#
bfd all-interfaces :: OSPF na vseh vmesnikih (pod router ospf).
neighbor 203.0.113.1 fall-over bfd :: BGP za tega soseda (pod router bgp).
> (config)#
ip route static bfd GigabitEthernet0/1/0 203.0.113.1 :: Statične poti prek tega soseda.
> (config-if)#
ipv6 ospf bfd :: OSPFv3 na tem vmesniku.
? show bfd neighbors :: Sosed v stanju Up.
? show bfd neighbors details :: Registered protocols: OSPF, časi in večkratnik.
! Seznam je prazen :: Časi so nastavljeni, a noben protokol BFD ne uporablja (ali manjka na drugi strani).
`);

N('eigrp',`
@ Na usmerjevalnikih, ki jih povezujejo tuneli ali povezave WAN. Proti ponudniku in v LAN ne.
= Poimenuj proces in odpri IPv4 | Ime je lokalno. Številka AS mora biti enaka na vseh sosedih.
> (config)#
router eigrp WAN :: Imenovani EIGRP z imenom WAN.
> (config-router)#
address-family ipv4 unicast autonomous-system 100 :: Tu nastane proces za IPv4 v AS 100.
= Nastavi router-id | Preden nastanejo sosedstva.
> (config-router-af)#
eigrp router-id 10.255.0.11 :: Običajno Loopback0.
= Oglašuj omrežja | Vsak network vklopi EIGRP na vmesnikih v obsegu in njihova omrežja oglasi.
network 172.16.11.0 0.0.0.3 :: Tunel (/30).
network 10.10.100.0 0.0.0.255 :: LAN (/24).
network 10.255.0.11 0.0.0.0 :: Samo Loopback0.
= Nastavi pasivne vmesnike | Najprej utišaj vse, nato dovoli tunele.
af-interface default :: Velja za vse vmesnike procesa.
> (config-router-af-interface)#
passive-interface :: Brez paketov Hello, brez sosedov. Omrežja se še oglašujejo.
exit-af-interface :: Nazaj v address-family.
> (config-router-af)#
af-interface Tunnel1 :: Samo ta tunel.
> (config-router-af-interface)#
no passive-interface :: Tu nastane sosedstvo.
+ Povzetek sosedom | Namesto več omrežij pošlji eno pot.
summary-address 10.1.0.0 255.255.192.0 :: Pod af-interface vmesnika, prek katerega ga pošiljaš.
+ Zaščiti in pospeši sosedstvo | Vse je pod istim af-interface, enako na obeh straneh.
authentication mode hmac-sha-256 Skills@2027 :: Overjanje s SHA-256, najmočnejše, kar EIGRP pozna.
hello-interval 2 :: Hello vsaki 2 sekundi.
hold-time 6 :: Sosed izpade po 6 s, običajno trikratnik.
exit-af-interface :: Nazaj v address-family.
+ Podružnica naj bo stub | Sosedje je ne sprašujejo po tujih poteh, prek nje ne gre tuj promet.
> (config-router-af)#
eigrp stub connected summary :: Oglašuj samo priključena omrežja in povzetke.
+ Uporabi tudi slabšo pot in uvozi druge poti | Vse to je v osnovni topologiji.
topology base :: Odpri osnovno topologijo.
> (config-router-af-topology)#
variance 2 :: Promet deli še prek poti z največ dvakratno metriko.
redistribute static :: Uvozi statične poti (npr. privzeto).
redistribute static metric 100000 10 255 1 1500 :: Isto z izrecno metriko.
default-metric 100000 10 255 1 1500 :: Privzeta metrika za vse, kar uvoziš.
no auto-summary :: Ne povzemaj na razredne meje (na novejših različicah privzeto).
exit-af-topology :: Nazaj v address-family.
> (config-router-af)#
exit-address-family :: Nazaj v router eigrp.
= Določi glavno pot | Z imenovano ali klasično obliko enako: na tunelu.
> (config)#
interface Tunnel1 :: Glavni tunel.
> (config-if)#
bandwidth 1024 :: Metrika. Rezervni tunel dobi manj, npr. 512. Hitrosti ne spremeni.
+ Klasični zapis istega | Če navodila zahtevajo router eigrp s številko.
> (config)#
router eigrp 100 :: Številka je AS.
> (config-router)#
eigrp router-id 10.255.0.11 :: Router-id.
network 10.10.100.0 0.0.0.255 :: Omrežje z nadomestno masko.
passive-interface GigabitEthernet0/0/0 :: Pasiven vmesnik proti LAN.
eigrp stub connected summary :: Stub.
no auto-summary :: Brez razrednih povzetkov.
> (config-if)#
ip summary-address eigrp 100 172.25.4.0 255.255.252.0 :: Povzetek je pri klasičnem zapisu na vmesniku.
? show ip eigrp neighbors :: Sosed na vsakem tunelu, Q Cnt 0.
? show ip route eigrp :: D (notranje) in D EX (uvožene poti).
? show ip eigrp topology :: Successor in feasible successor.
? show ip protocols :: AS, omrežja in pasivni vmesniki.
! Ni soseda :: Različen AS, pasiven tunel, manjka network ali različno geslo.
! Ukaza redistribute ali variance ne sprejme :: Pri imenovanem EIGRP nisi v topology base.
`);

N('redist',`
@ Samo na usmerjevalniku, ki teče oba protokola (meja).
= Uvozi EIGRP v OSPF | Številka je AS, ne ime procesa.
> (config)#
router ospf 1 :: Odpri OSPF.
> (config-router)#
redistribute eigrp 100 subnets :: Brez subnets nekatere različice uvozijo samo razredna omrežja.
= Uvozi OSPF v EIGRP | EIGRP brez metrike uvožene poti ne sprejme.
> (config)#
router eigrp WAN :: Odpri EIGRP.
> (config-router)#
address-family ipv4 unicast autonomous-system 100 :: Ista družina naslovov.
> (config-router-af)#
topology base :: Redistribucija je tukaj.
> (config-router-af-topology)#
redistribute ospf 1 metric 100000 10 255 1 1500 :: Pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU.
default-metric 100000 10 255 1 1500 :: Druga možnost: privzeta metrika, nato …
redistribute ospf 1 :: … redistribucija brez metrike.
+ Prepreči zanke pri dveh mejah | Poti označi ob uvozu in označenih ne vračaj nazaj.
> (config)#
route-map OSPF-TO-EIGRP deny 10 :: Prva vrstica: zavrni …
> (config-route-map)#
match tag 100 :: … poti, ki so prišle iz EIGRP (oznaka 100).
> (config)#
route-map OSPF-TO-EIGRP permit 20 :: Druga vrstica: vse ostalo dovoli …
> (config-route-map)#
set tag 200 :: … in označi z 200.
> (config-router-af-topology)#
redistribute ospf 1 metric 100000 10 255 1 1500 route-map OSPF-TO-EIGRP :: Uporabi route-map pri uvozu. V drugo smer naredi zrcalno.
? show ip route :: O E2 na strani OSPF, D EX na strani EIGRP.
? show ip protocols :: Redistributing: …
? show route-map :: Vrstice in število zadetkov.
! V EIGRP ni poti iz OSPF :: Manjka metrika.
! V OSPF ni poti iz EIGRP :: Napisal si ime procesa namesto AS ali manjka subnets.
`);

N('bgp',`
@ Samo med robnim usmerjevalnikom in ponudnikom. V lokalnem omrežju ga ni.
= Pripravi pot za javni blok | BGP oglasi samo omrežje, ki je že v usmerjevalni tabeli z isto masko.
> (config)#
ip route 198.51.100.0 255.255.255.248 Null0 :: Pot v prazno za ves javni blok.
= Zaženi BGP v svojem AS | Številko AS dobiš v navodilih.
router bgp 65001 :: Tvoj AS.
> (config-router)#
bgp router-id 10.255.0.11 :: Običajno Loopback0.
bgp log-neighbor-changes :: Spremembe sosedov v dnevnik (običajno že privzeto).
= Dodaj ponudnika | Drug AS pomeni eBGP.
neighbor 203.0.113.1 remote-as 64496 :: Ponudnikov naslov in njegov AS.
neighbor 203.0.113.1 description ISP :: Opis.
neighbor 203.0.113.1 update-source GigabitEthernet0/1/0 :: Izvor seje je vmesnik proti ponudniku.
= Oglašuj samo javni blok | Zasebnih naslovov in Loopback0 ponudnik ne sme dobiti.
network 198.51.100.0 mask 255.255.255.248 :: Tu je običajna maska, ne nadomestna. Ujemati se mora s potjo v tabeli.
= Zavaruj, kaj pošiljaš ven | Tudi če kdo doda napačen network ali redistribucijo.
> (config)#
ip prefix-list JAVNI seq 5 permit 198.51.100.0/29 :: Dovoli natanko ta blok. Ostalo se zavrne samo.
> (config-router)#
neighbor 203.0.113.1 prefix-list JAVNI out :: Filter na izhodu.
+ Zaščiti sejo | Enako mora nastaviti tudi ponudnik.
neighbor 203.0.113.1 password Skills@2027 :: Podpis MD5 seje TCP.
neighbor 203.0.113.1 ttl-security hops 1 :: Sprejmi samo neposredno povezanega soseda.
neighbor 203.0.113.1 fall-over bfd :: Hiter preklop (na vmesniku mora biti nastavljen bfd interval).
+ Izberi izhodno pot z local-preference | Višja vrednost zmaga, velja v celem tvojem AS.
> (config)#
route-map OD-ISP permit 10 :: Kaj se zgodi s prejetimi potmi.
> (config-route-map)#
set local-preference 150 :: Privzeto je 100.
> (config-router)#
neighbor 203.0.113.1 route-map OD-ISP in :: Na vhodu glavnega ponudnika.
+ Vpliva na vhodni promet s podaljšano potjo | Daljši AS_PATH je za druge slabši.
> (config)#
route-map K-ISP permit 10 :: Kaj se zgodi z oglašenimi potmi.
> (config-route-map)#
set as-path prepend 65001 65001 :: Svoj AS dodaj še dvakrat.
> (config-router)#
neighbor 203.0.113.5 route-map K-ISP out :: Na izhodu rezervnega ponudnika.
+ iBGP med svojima robnima usmerjevalnikoma | Isti AS na obeh straneh, seja med Loopback0.
neighbor 10.255.0.12 remote-as 65001 :: Isti AS pomeni iBGP.
neighbor 10.255.0.12 update-source Loopback0 :: Seja preživi izpad ene povezave.
neighbor 10.255.0.12 next-hop-self :: Drugemu pošlji sebe kot naslednji skok, ker ponudnikovega naslova ne pozna.
= Uveljavi spremembe filtrov | Brez prekinitve seje.
> #
clear ip bgp 203.0.113.1 soft out :: Znova pošlji oglase po novih pravilih.
? show ip bgp summary :: Pri sosedu v zadnjem stolpcu številka. Beseda (Idle, Active) pomeni, da seje ni.
? show ip bgp :: Tvoj blok z *> in Weight 32768.
? show ip bgp neighbors 203.0.113.1 advertised-routes :: Samo javni blok.
? show ip route bgp :: Poti B od ponudnika.
! Stanje Active ali Idle :: Napačen naslov ali AS, geslo na eni strani, ponudnik ni dosegljiv.
! Bloka ni v show ip bgp :: Ni poti Null0 ali pa maska ni enaka.
`);

N('vlan',`
@ Na vseh stikalih. VLAN-e ustvari pred vrati.
= Ustvari VLAN-e | Pri VTP samo na primarnem strežniku, sicer na vsakem stikalu.
> (config)#
vlan 110 :: Ustvari VLAN 110.
> (config-vlan)#
name Uporabniki :: Ime iz tabele.
= Nastavi vrata proti računalnikom | Ena naprava, en VLAN.
> (config)#
interface range GigabitEthernet1/0/10-13 :: Več vrat hkrati.
> (config-if-range)#
switchport mode access :: Dostopna vrata.
switchport access vlan 110 :: VLAN računalnika.
switchport voice vlan 150 :: Izbirno: telefon ima svoj VLAN na istih vratih.
= Nastavi trunk med stikali | Na obeh straneh enako.
> (config)#
interface range GigabitEthernet1/0/1-2 :: Povezave med stikali.
> (config-if-range)#
switchport trunk encapsulation dot1q :: Samo na starejših stikalih, ki poznajo tudi ISL.
switchport mode trunk :: Prenaša več VLAN-ov.
switchport trunk native vlan 999 :: Promet brez oznake naj ne gre v VLAN 1. Ta VLAN mora obstajati in biti tudi med dovoljenimi, če naj ga povezava prenaša.
switchport trunk allowed vlan 110,120,130,140 :: Samo potrebni VLAN-i. Ukaz seznam zamenja!
switchport trunk allowed vlan add 999 :: Z add seznamu dodaš.
switchport nonegotiate :: Izklopi pogajanje DTP.
+ Zasebni VLAN | Strežniki v istem omrežju se med seboj ne vidijo.
> (config)#
vlan 501 :: Sekundarni VLAN.
> (config-vlan)#
private-vlan isolated :: Vrata v njem vidijo samo prehod.
> (config)#
vlan 500 :: Primarni VLAN.
> (config-vlan)#
private-vlan primary :: Določi vlogo.
private-vlan association 501 :: Poveži sekundarnega.
> (config-if)#
switchport mode private-vlan host :: Vrata strežnika.
switchport private-vlan host-association 500 501 :: Par primarni, sekundarni.
? show vlan brief :: VLAN-i z imeni in dostopna vrata.
? show interfaces trunk :: Način, native VLAN in dovoljeni VLAN-i.
? show interfaces GigabitEthernet1/0/10 switchport :: Vse o enih vratih.
! Native VLAN mismatch :: Na eni strani trunka je drug native VLAN.
! Računalnika v istem VLAN-u se ne vidita :: VLAN ni dovoljen na trunku ali ne obstaja na vmesnem stikalu.
`);

N('vtp',`
@ Na vseh stikalih iste domene, preden ustvariš VLAN-e.
= Pridruži stikala domeni | Domena mora biti nastavljena pred verzijo 3.
> (config)#
vtp domain skills :: Enaka povsod, velike in male črke štejejo.
vtp version 3 :: Verzija 3.
vtp password skills@123 :: Enako geslo povsod.
= Določi strežnik in odjemalce | En strežnik je dovolj.
vtp mode server :: Na distribucijskem stikalu.
vtp mode client :: Na dostopnih stikalih.
+ Prenašaj tudi nastavitve MST | Vloga MST se določi posebej.
vtp mode server mst :: Na strežniku.
vtp mode client mst :: Na odjemalcih.
= Prevzemi primarno vlogo | V privilegiranem načinu! Brez tega VLAN-ov ne moreš ustvariti.
> #
vtp primary vlan :: Primarni strežnik za VLAN-e. Vpraša za geslo.
vtp primary mst :: Primarni strežnik za MST.
= Šele zdaj ustvari VLAN-e | Odjemalci jih dobijo prek trunkov.
> (config)#
vlan 110 :: Ustvari na primarnem strežniku.
> (config-vlan)#
name Uporabniki :: Ime.
? show vtp status :: Verzija 3, ista domena, Primary ID enak na vseh.
? show vlan brief :: Na odjemalcu so isti VLAN-i.
! VTP VLAN configuration not allowed when device is not the primary server :: Manjka vtp primary vlan.
! Odjemalec ne dobi VLAN-ov :: Druga domena, geslo ali pa povezava ni trunk.
`);

N('stp',`
@ Na vseh stikalih. Vrh drevesa so distribucijska stikala.
= Izberi način | Enak na vseh stikalih.
> (config)#
spanning-tree mode rapid-pvst :: Eno drevo na VLAN, hiter preklop.
spanning-tree mode mst :: Ali MST: več VLAN-ov v eni instanci.
= Pri MST nastavi regijo | Ime, revizija in razdelitev VLAN-ov morajo biti enaki povsod.
spanning-tree mst configuration :: Odpri nastavitve regije.
> (config-mst)#
name skills :: Ime regije.
revision 1 :: Številka revizije.
instance 1 vlan 1,110,120 :: VLAN-i v instanci 1.
instance 2 vlan 130,140 :: VLAN-i v instanci 2.
exit :: Regija se uveljavi šele ob izhodu.
= Določi vrh in rezervo | Najnižja prioriteta zmaga, večkratnik 4096.
> (config)#
spanning-tree mst 1 priority 4096 :: MST: vrh instance 1. Rezerva dobi 8192.
spanning-tree vlan 60 priority 4096 :: Rapid PVST+: vrh za VLAN 60.
spanning-tree vlan 130 root primary :: Stikalo si dovolj nizko prioriteto izračuna samo.
spanning-tree vlan 50 root secondary :: Rezervni vrh.
= Zaščiti vrata proti računalnikom | Takoj posredujejo, a stikala na njih ne dovolijo.
interface range GigabitEthernet1/0/10-13 :: Uporabniška vrata.
> (config-if-range)#
spanning-tree portfast :: Brez čakanja 30 s.
spanning-tree bpduguard enable :: Ob prejetem BPDU se vrata ugasnejo.
+ Isto za vsa dostopna vrata naenkrat | Globalno.
> (config)#
spanning-tree portfast default :: PortFast na vseh dostopnih vratih.
spanning-tree portfast bpduguard default :: BPDU Guard na vseh vratih s PortFast.
+ Zaščiti vrh in povezave | Vsak ukaz ima svoje mesto.
> (config-if)#
spanning-tree guard root :: Na vrhu, na vratih proti dostopnim stikalom: stikalo za njimi ne more postati vrh.
> (config)#
spanning-tree loopguard default :: Vrata brez BPDU ne začnejo posredovati.
udld aggressive :: Zazna enosmerno optično povezavo.
udld message time 7 :: Interval sporočil UDLD.
> (config-if)#
udld port aggressive :: UDLD na bakrenih vratih vklopiš posebej.
? show spanning-tree mst 1 :: »This bridge is the root« na pravem stikalu.
? show spanning-tree vlan 130 :: Isto za Rapid PVST+.
? show spanning-tree mst configuration :: Ime, revizija in instance.
? show spanning-tree summary :: Način in privzete zaščite.
! Vsako stikalo je svoj vrh :: Različna regija MST ali pa trunk ne dela.
! Vrata err-disabled :: BPDU Guard je zaznal stikalo. Odstrani ga, nato shutdown in no shutdown.
`);

N('etherchannel',`
@ Na obeh stikalih, ki ju povezuje več vzporednih kablov.
= Ugasni vrata, ki jih boš združil | Med nastavljanjem ne nastane zanka in ni err-disabled.
> (config)#
interface range GigabitEthernet1/0/23-24 :: Vsa vrata skupine.
> (config-if-range)#
shutdown :: Začasno ugasni.
= Dodaj jih v skupino | Način mora biti združljiv z drugo stranjo.
channel-group 10 mode active :: LACP, najboljša izbira: standard, ki povezavo sproti preverja. Začne pogajanje. Druga stran active ali passive.
channel-group 19 mode passive :: LACP, samo odgovarja. Dva passive se ne povežeta.
channel-group 1 mode desirable :: PAgP (samo Cisco), začne pogajanje.
channel-group 19 mode auto :: PAgP, samo odgovarja. Dva auto se ne povežeta.
channel-group 16 mode on :: Brez protokola. Na obeh straneh mora biti on.
= Nastavi trunk na logičnem vmesniku | Velja za vsa vrata skupine.
> (config)#
interface Port-channel10 :: Številka je enaka kot pri channel-group.
> (config-if)#
description DSW-02 :: Opis soseda.
switchport mode trunk :: Trunk.
switchport trunk native vlan 999 :: Native VLAN.
switchport trunk allowed vlan 110,120,130,140 :: Dovoljeni VLAN-i.
= Prižgi vrata | Zdaj se začne pogajanje.
> (config-if-range)#
no shutdown :: Na obeh straneh.
+ Pazi: povezava brez VLAN-ov (usmerjana skupina) | Vrata morajo biti usmerjana, preden gredo v skupino. Naslov IP ima skupina.
> (config)#
interface range GigabitEthernet1/0/21-22 :: Vsa vrata skupine.
> (config-if-range)#
no switchport :: Najprej. Vrata L2 in skupina L3 se ne združijo.
channel-group 20 mode active :: Port-channel20 nastane kot usmerjan.
> (config)#
interface Port-channel20 :: Logični vmesnik.
> (config-if)#
ip address 10.0.0.1 255.255.255.252 :: Samo tu, na posameznih vratih naslova ni.
+ Dodatne nastavitve | Porazdelitev je globalna, ostalo na vmesnikih.
> (config)#
port-channel load-balance src-dst-ip :: Promet deli po izvornem in ciljnem naslovu IP.
lacp system-priority 4096 :: Nižja vrednost odloča, katera vrata so aktivna.
> (config-if-range)#
lacp rate fast :: LACP vsako sekundo namesto vsakih 30.
> (config-if)#
port-channel min-links 2 :: Pod Port-channel: vsaj dve povezavi, sicer se skupina ugasne.
? show etherchannel summary :: Po10(SU) in (P) pri vsakih vratih. Pri usmerjani skupini piše (RU).
? show etherchannel load-balance :: Način porazdelitve.
? show interfaces trunk :: V seznamu je Po10, ne posamezna vrata.
! (I) ali (s) pri vratih :: Drug način, VLAN ali hitrost na eni strani.
! (SD) :: Skupina ne dela. Preveri način na drugi strani.
`);

N('intervlan',`
@ Na usmerjevalniku s podvmesniki ali na stikalu L3. Izberi eno možnost.
= Možnost A: podvmesniki na usmerjevalniku | Ena povezava proti stikalu nosi vse VLAN-e. Vrata stikala so trunk.
> (config)#
interface GigabitEthernet0/0/1 :: Fizični vmesnik ostane brez naslova.
> (config-if)#
no shutdown :: Prižge tudi vse podvmesnike.
> (config)#
interface GigabitEthernet0/0/1.100 :: Podvmesnik. Številka naj bo enaka VLAN-u.
> (config-subif)#
encapsulation dot1Q 100 :: Pred naslovom! Podvmesnik obdeluje okvirje VLAN 100.
ip address 10.10.100.1 255.255.255.0 :: Prehod za ta VLAN.
> (config)#
interface GigabitEthernet0/0/1.999 :: Podvmesnik za native VLAN.
> (config-subif)#
encapsulation dot1Q 999 native :: Promet brez oznake.
= Možnost B: SVI na stikalu L3 | Hitreje in brez posebnega usmerjevalnika.
> (config)#
ip routing :: Vklopi usmerjanje na stikalu.
interface Vlan110 :: SVI je prehod VLAN-a 110.
> (config-if)#
ip address 10.1.10.2 255.255.255.0 :: Naslov prehoda.
no shutdown :: Prižgi.
= Povezava stikala L3 proti usmerjevalniku | Iz vrat stikala naredi vmesnik usmerjevalnika.
> (config)#
interface GigabitEthernet1/0/2 :: Vrata proti usmerjevalniku.
> (config-if)#
no switchport :: Šele potem sprejme naslov IP.
ip address 10.0.1.6 255.255.255.252 :: Naslov povezave.
no shutdown :: Prižgi.
+ Dostopno stikalo za upravljanje | Stikalo L2 ne usmerja, zato rabi prehod.
> (config)#
interface Vlan130 :: VLAN za upravljanje.
> (config-if)#
ip address 10.1.30.12 255.255.255.0 :: Naslov stikala.
> (config)#
ip default-gateway 10.1.30.1 :: Samo na stikalih brez ip routing.
? show ip interface brief :: Podvmesniki oziroma SVI up/up.
? show ip route connected :: C za vsak VLAN.
? show vlans :: VLAN-i na podvmesnikih usmerjevalnika.
! SVI je up/down :: VLAN ne obstaja ali nima nobenih prižganih vrat.
! Naslova ne sprejme :: Manjka encapsulation (podvmesnik) ali no switchport (vrata stikala L3).
`);

N('hsrp',`
@ Na obeh prehodih istega VLAN-a, na SVI ali vmesniku proti LAN.
= Vsak prehod naj ima svoj naslov | Navidezni naslov je tretji, ki ga uporabljajo računalniki.
> (config)#
interface Vlan110 :: SVI na DSW-01. Na DSW-02 enako z naslovom .3.
> (config-if)#
ip address 10.1.10.2 255.255.255.0 :: Pravi naslov te naprave.
= Ustvari skupino | Na obeh ista verzija, številka in navidezni naslov.
standby version 2 :: Najprej verzija: skupine do 4095 in IPv6.
standby 110 ip 10.1.10.1 :: Navidezni naslov, privzeti prehod računalnikov.
= Določi, kdo je aktiven | Na drugem prehodu pusti privzeto prioriteto 100.
standby 110 priority 110 :: Višja zmaga.
standby 110 preempt :: Po vrnitvi prevzame vlogo nazaj. Privzeto je izklopljeno.
+ Zaščiti skupino | Enak ključ na obeh.
standby 110 authentication md5 key-string Skills@2027 :: Podpis MD5. HSRP pozna samo še golo besedilo, zato je to najmočnejša izbira.
+ Spremljaj povezavo navzgor | Aktiven prehod brez poti ven ne koristi nikomur.
> (config)#
track 1 interface GigabitEthernet1/0/1 line-protocol :: Objekt spremlja vmesnik.
> (config-if)#
standby 110 track 1 decrement 20 :: Ob izpadu 110 − 20 = 90, drugi (100) prevzame.
+ Prilagodi čase | Na obeh enako.
standby 110 timers 1 3 :: Hello 1 s, izpad po 3 s.
standby 110 preempt delay minimum 30 :: Počakaj 30 s, da se vzpostavi usmerjanje.
+ Prehod za IPv6 | Skupina IPv6 je druga številka, verzija mora biti 2.
standby 111 ipv6 autoconfig :: Navidezni naslov link-local nastane sam.
standby 111 priority 110 :: Prioriteta skupine IPv6.
standby 111 preempt :: Prevzem.
? show standby brief :: Active na enem, Standby na drugem, P pomeni preempt.
? show standby :: Ključ, časi in sledenje.
! Oba sta Active :: Ne vidita se: VLAN ni dovoljen na trunku, druga verzija ali ključ.
! Po vrnitvi ne prevzame :: Manjka preempt.
`);

N('vrrp',`
@ Na obeh prehodih, kadar navodila zahtevajo standardni (nelastniški) protokol.
= Ustvari skupino | Na obeh ista številka in navidezni naslov.
> (config)#
interface Vlan250 :: Vmesnik proti strežnikom.
> (config-if)#
ip address 10.1.250.2 255.255.255.0 :: Pravi naslov te naprave.
vrrp 250 ip 10.1.250.1 :: Navidezni naslov.
= Določi glavnega | Prevzem je pri VRRP že privzeto vklopljen.
vrrp 250 priority 110 :: Višja prioriteta je Master, privzeto 100.
no vrrp 250 preempt :: Izbirno: izklopi samodejni prevzem.
+ Zaščiti skupino | Enak ključ na obeh.
vrrp 250 authentication md5 key-string Skills@2027 :: Podpis MD5 (VRRPv2). Druga možnost je samo golo besedilo.
+ Novejši zapis VRRPv3 | Na novejših napravah IOS-XE, tudi za IPv6.
> (config)#
fhrp version vrrp v3 :: Globalno preklopi na VRRPv3. Stari zapis ne dela več.
> (config-if)#
vrrp 250 address-family ipv4 :: Odpri skupino za IPv4.
> (config-if-vrrp)#
address 10.1.250.1 primary :: Navidezni naslov.
priority 110 :: Prioriteta.
? show vrrp brief :: Master na enem, Backup na drugem.
! Oba sta Master :: Ne vidita se ali imata drug ključ.
`);

N('nat',`
@ Samo na robnem usmerjevalniku, med zasebnim omrežjem in ponudnikom.
= Označi strani | Brez obeh oznak se nič ne prevede.
> (config)#
interface GigabitEthernet0/0/0 :: Vmesnik proti notranjemu omrežju.
> (config-if)#
ip nat inside :: Notranja stran. Označi vse notranje vmesnike.
> (config)#
interface GigabitEthernet0/1/0 :: Vmesnik proti ponudniku.
> (config-if)#
ip nat outside :: Zunanja stran.
= Določi, koga prevajaš | ACL tu ničesar ne blokira, samo izbere.
> (config)#
ip access-list standard NAT-LAN :: Seznam notranjih omrežij.
> (config-std-nacl)#
permit 10.0.0.0 0.255.255.255 :: Vsa zasebna omrežja 10.x.
= Vklopi PAT | Mnogo notranjih naslovov prek enega javnega.
> (config)#
ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload :: Prevajaj v naslov vmesnika. overload loči povezave po številkah vrat.
+ Ali prevajaj v javni bazen | Če navodila zahtevajo naslove iz javnega bloka.
ip nat pool JAVNI 198.51.100.1 198.51.100.6 netmask 255.255.255.248 :: Prvi in zadnji naslov bazena.
ip nat inside source list NAT-LAN pool JAVNI overload :: Uporabi bazen, s PAT.
+ Objavi strežnik | Da ga dosežejo iz interneta.
ip nat inside source static 10.1.250.10 198.51.100.2 :: Cel naslov ena na ena.
ip nat inside source static tcp 10.1.30.50 443 198.51.100.2 443 extendable :: Samo HTTPS. extendable dovoli več preslikav istega javnega naslova.
+ Pazi: notranji vmesnik je podvmesnik | Promet VLAN-a pride na njegov podvmesnik. Oznaka na fizičnem vmesniku ne naredi nič.
interface GigabitEthernet0/0/1.110 :: Na vsakem podvmesniku posebej.
> (config-subif)#
ip nat inside :: Notranja stran za ta VLAN.
+ Omeji prevajalno tabelo | Zaščita naprave.
> (config)#
ip nat translation max-entries 2000 :: Največ toliko prevodov.
ip nat translation tcp-timeout 1800 :: Neaktivne povezave TCP pobriši po 30 minutah.
? show ip nat translations :: Notranji in javni naslov z vrati.
? show ip nat statistics :: Inside in outside vmesniki, število zadetkov.
! Tabela je prazna :: Napačna stran inside/outside ali pa ACL ne zajame naslova.
! Dela samo en računalnik :: Manjka overload.
`);

N('acl',`
@ Standardni ACL čim bližje cilju, razširjeni čim bližje izvoru.
= Napiši standardni ACL | Gleda samo izvor. Primeren za SSH, NAT in SNMP.
> (config)#
ip access-list standard MGMT-SSH :: Imenovani standardni ACL.
> (config-std-nacl)#
permit 10.1.30.0 0.0.0.255 :: Dovoli omrežje. Nadomestna maska za /24 je 0.0.0.255.
deny any log :: Ostalo je zavrnjeno že samo, s tem pa se še zapiše.
> (config)#
access-list 10 permit 10.1.30.0 0.0.0.255 :: Isto kot oštevilčen ACL (1–99).
access-list 59 deny 192.168.192.64 0.0.0.63 :: Prepovej eno omrežje …
access-list 59 permit any :: … in dovoli ostale.
= Napiši razširjeni ACL | Izvor, cilj, protokol in vrata. Velja prvi zadetek, zato najprej posebna pravila.
ip access-list extended GOSTI-IN :: Imenovani razširjeni ACL.
> (config-ext-nacl)#
permit udp any eq bootpc any eq bootps :: DHCP: odjemalec še nima naslova, zato any.
permit udp any any eq 67 :: Krajši zapis istega.
deny ip 10.1.20.0 0.0.0.255 10.1.0.0 0.0.255.255 :: Gostje ne smejo v notranja omrežja.
permit ip 10.1.20.0 0.0.0.255 any :: V internet smejo.
permit ip any any :: Če navodila pravijo »ostalo dovoli«. Sicer je na koncu nevidni deny.
= Uporabi ga na vmesniku | Smer gledaš z naprave: in pomeni, da promet pride vanjo.
> (config)#
interface Vlan120 :: Prehod gostov, blizu izvora.
> (config-if)#
ip access-group GOSTI-IN in :: Razširjeni na vhodu.
ip access-group 59 out :: Standardni na izhodu pri cilju.
+ Oštevilči vrstice | Da lahko pozneje vstaviš ali odstraniš eno samo.
> (config-ext-nacl)#
10 permit tcp 10.1.30.0 0.0.0.255 any eq 22 :: SSH iz omrežja za upravljanje.
20 deny tcp any any eq 22 log :: Vsem ostalim SSH prepovej in zapiši.
30 permit ip any any :: Ostalo dovoli.
5 permit udp any eq bootpc any eq bootps :: Številka 5 pride pred vse ostale.
+ Omeji Telnet ali splet do ene naprave | host pomeni natanko en naslov.
deny tcp 10.1.20.0 0.0.0.255 any eq 80 :: Splet prepovej do vseh.
deny tcp 192.168.25.0 0.0.0.255 host 192.168.114.213 eq 80 log :: Splet do enega strežnika prepovej in zapiši.
10 deny tcp 192.168.25.0 0.0.0.255 host 192.168.114.213 eq 80 log :: Isto s številko vrstice.
deny tcp 172.30.102.16 0.0.0.15 host 172.30.44.10 eq 23 :: Telnet prepovej.
+ Pravilo naj velja samo ob določenem času | Ura naprave mora biti prava (NTP).
> (config)#
time-range VIKEND :: Časovno obdobje.
> (config-time-range)#
periodic weekend 0:00 to 23:59 :: Sobota in nedelja.
> (config-ext-nacl)#
deny tcp 10.1.20.0 0.0.0.255 any eq 80 time-range VIKEND :: Prepoved velja samo v tem obdobju.
deny tcp 192.168.201.0 0.0.0.127 host 192.168.210.69 eq 23 time-range VIKEND :: Isto do ene same naprave.
+ ACL za IPv6 | Vedno imenovan, z dolžino predpone namesto maske.
> (config)#
ipv6 access-list V6-FILTER :: Ustvari ACL.
> (config-ipv6-acl)#
deny ipv6 2001:db8:1:110::/64 2001:db8:1:130::/64 :: Prepovej med omrežjema.
permit ipv6 any any :: Ostalo dovoli.
> (config-if)#
ipv6 traffic-filter V6-FILTER in :: Za IPv6 je na vmesniku traffic-filter.
? show access-lists :: Vrstice in število zadetkov (matches).
? show ip interface Vlan120 :: Inbound access list is GOSTI-IN
? show time-range :: active ali inactive.
! Po uporabi ne dela nič :: Manjka permit na koncu (nevidni deny).
! Pravilo nima zadetkov :: Pred njim je splošnejše pravilo ali pa je smer napačna.
`);

N('dhcp',`
@ Strežnik na usmerjevalniku ali stikalu L3, posrednik na prehodu vsakega VLAN-a, kjer strežnika ni.
= Najprej izloči naslove | Sicer lahko računalnik dobi naslov prehoda.
> (config)#
ip dhcp excluded-address 10.10.100.1 10.10.100.10 :: Prvi in zadnji izločeni naslov.
= Ustvari bazen | En bazen za vsako omrežje.
ip dhcp pool PE-100 :: Ime bazena.
> (dhcp-config)#
network 10.10.100.0 255.255.255.0 :: Omrežje z običajno masko.
default-router 10.10.100.1 :: Prehod. Pri HSRP navidezni naslov.
dns-server 10.1.40.10 10.1.40.11 :: Strežnika DNS.
domain-name skills.local :: Domena.
lease 7 :: Najem 7 dni.
lease 0 4 :: Ali najem 4 ure (dnevi, ure).
option 150 ip 10.1.250.30 :: Izbirno: strežnik TFTP za telefone.
+ Rezerviraj naslov eni napravi | V svojem bazenu.
> (config)#
ip dhcp pool TISKALNIK :: Poseben bazen.
> (dhcp-config)#
host 10.10.100.50 255.255.255.0 :: Naslov naprave.
client-identifier 0152.5400.1234.56 :: 01 in nato naslov MAC.
= Če je strežnik v drugem omrežju, dodaj posrednika | Broadcast ne gre čez usmerjevalnik.
> (config)#
interface Vlan110 :: Prehod odjemalcev, ne strežnika.
> (config-if)#
ip helper-address 10.1.250.10 :: Zahteve pošlje strežniku. Bazen na strežniku mora imeti omrežje tega vmesnika.
+ Pazi: prehod je na stikalu L3 | Posrednik mora biti tam, kamor zahteva pride. Na stikalu je to vmesnik VLAN ali usmerjana vrata.
> (config)#
ip routing :: Brez tega stikalo med omrežji ne usmerja.
interface Vlan110 :: Odjemalci so v VLAN-u: naslov in posrednik sta na vmesniku VLAN, vrata ostanejo L2.
> (config-if)#
ip address 10.1.10.1 255.255.255.0 :: Prehod odjemalcev.
ip helper-address 10.1.250.10 :: Posrednik na istem vmesniku.
> (config)#
interface GigabitEthernet1/0/5 :: Odjemalci niso v VLAN-u: prehod so kar vrata.
> (config-if)#
no switchport :: Vedno prvi. Dokler so vrata L2, stikalo naslov IP zavrne.
ip address 10.1.50.1 255.255.255.0 :: Prehod odjemalcev.
ip helper-address 10.1.250.10 :: Posrednik na istih vratih.
+ Pazi: prehod je podvmesnik usmerjevalnika | Fizični vmesnik nima naslova, zato posrednik na njem ne pomaga.
> (config)#
interface GigabitEthernet0/0/1.110 :: Za vsak VLAN svoj podvmesnik.
> (config-subif)#
encapsulation dot1Q 110 :: Vedno prvi. Brez oznake VLAN-a podvmesnik naslov zavrne.
ip address 10.1.10.1 255.255.255.0 :: Prehod odjemalcev.
ip helper-address 10.1.250.10 :: Na vsakem podvmesniku posebej.
+ Pazi: strežnik potrebuje pot nazaj | Odgovor pošlje na naslov prehoda odjemalcev. Če poti ne pozna, naslova ne dobi nihče.
> (config)#
ip route 10.1.10.0 255.255.255.0 10.1.0.2 :: Na strežniku, kadar poti ne dobi od OSPF ali EIGRP.
+ Razdeli naslove v ločenem VRF | Bazen in izjema morata vedeti, v kateri tabeli sta.
> (config)#
ip dhcp excluded-address vrf GOSTI 10.1.20.1 10.1.20.10 :: Izjema velja samo v tem VRF.
ip dhcp pool Gosti_120 :: Ime VLAN-a in njegova številka.
> (dhcp-config)#
vrf GOSTI :: Bazen za naprave v tem VRF.
network 10.1.20.0 255.255.255.0 :: Omrežje gostov.
default-router 10.1.20.1 :: Prehod gostov.
? show ip dhcp binding :: Oddani naslovi in MAC.
? show ip dhcp pool :: Velikost bazena in zasedenost.
? show ip dhcp conflict :: Naslovi, ki so že v uporabi.
! Računalnik dobi 169.254.x.x :: Strežnika ne doseže: manjka helper-address, VLAN ali povratna pot.
! Bazen ne deli :: Omrežje v bazenu ni enako omrežju vmesnika.
`);

N('snooping',`
@ Na dostopnih stikalih, kjer so priklopljeni uporabniki.
= Najprej določi zaupanja vredna vrata | Če najprej vklopiš zaščito, odjemalci ostanejo brez naslova.
> (config)#
interface range GigabitEthernet1/0/1-2 :: Povezave proti strežniku DHCP.
> (config-if-range)#
ip dhcp snooping trust :: Odgovori strežnika smejo samo od tu.
= Vklopi DHCP snooping | Potrebuješ oba ukaza.
> (config)#
ip dhcp snooping vlan 110,120 :: Kateri VLAN-i.
no ip dhcp snooping information option :: Ne dodajaj opcije 82, sicer posrednik zahteve zavrže.
ip dhcp snooping :: Vklopi globalno.
= Omeji zahteve na uporabniških vratih | Napadalec ne more izprazniti bazena.
interface range GigabitEthernet1/0/10-13 :: Uporabniška vrata.
> (config-if-range)#
ip dhcp snooping limit rate 10 :: Največ 10 paketov na sekundo.
+ Preverjaj ARP (DAI) | Uporablja tabelo, ki jo napolni DHCP snooping.
> (config)#
interface range GigabitEthernet1/0/1-2 :: Povezave proti stikalom.
> (config-if-range)#
ip arp inspection trust :: Tu ne preverjaj. Najprej to!
> (config)#
ip arp inspection vlan 110,120 :: Vklopi za VLAN-e.
ip arp inspection validate src-mac dst-mac ip :: Preveri še naslove v okvirju.
+ Naprave s stalnim naslovom | Ni jih v tabeli, zato jih vpišeš ročno.
ip source binding 5254.0012.3456 vlan 140 10.1.40.12 interface GigabitEthernet1/0/13 :: MAC, VLAN, naslov in vrata.
+ Dovoli samo dodeljene naslove (IP Source Guard) | Na uporabniških vratih.
> (config-if-range)#
ip verify source :: Promet z drugega izvornega naslova se zavrže.
+ Naj se vrata sama prižgejo | Po prekoračitvi so err-disabled.
> (config)#
errdisable recovery cause dhcp-rate-limit :: Vzrok.
errdisable recovery interval 30 :: Po 30 sekundah.
? show ip dhcp snooping :: Vklopljeno, VLAN-i, zaupanja vredna vrata.
? show ip dhcp snooping binding :: MAC, naslov, VLAN in vrata vsakega odjemalca.
? show ip arp inspection :: Število zavrnjenih paketov ARP.
? show ip verify source :: Vrata in dovoljeni naslovi.
! Nihče ne dobi naslova :: Povezava proti strežniku ni trust ali pa je vklopljena opcija 82.
! Strežnik s stalnim naslovom ne dela več :: DAI ga ne najde v tabeli. Dodaj ip source binding.
`);

N('l2sec',`
@ Na uporabniških vratih dostopnih stikal.
= Vrata naj bodo dostopna | Port security na trunku s pogajanjem ne dela.
> (config)#
interface range GigabitEthernet1/0/10-13 :: Uporabniška vrata.
> (config-if-range)#
switchport mode access :: Dostopna vrata.
switchport access vlan 110 :: VLAN.
= Omeji število naprav | Najprej omejitve, vklop na koncu.
switchport port-security maximum 2 :: Največ dva naslova MAC.
switchport port-security mac-address sticky :: Naučene naslove zapiši v konfiguracijo.
switchport port-security violation restrict :: Tujo napravo zavrni in zapiši, vrata ostanejo prižgana.
switchport port-security violation protect :: Zavrni brez zapisa.
switchport port-security violation shutdown :: Ugasni vrata (privzeto).
switchport port-security :: Brez tega ukaza ne velja nič od zgornjega!
= Omeji nevihte | Broadcast in multicast ne smeta zasesti omrežja.
storm-control broadcast level 50 :: Največ 50 % hitrosti vrat.
storm-control multicast level 50 :: Enako za multicast.
storm-control action trap :: Ob prekoračitvi pošlji opozorilo SNMP.
load-interval 30 :: Statistiko računaj za zadnjih 30 s.
+ Izoliraj vrata med seboj | Npr. gostje na istem stikalu.
switchport protected :: Dvoje zaščitenih vrat se ne vidi.
switchport block unicast :: Ne pošiljaj prometa za neznane naslove MAC.
switchport block multicast :: Enako za neznani multicast.
+ Samodejno prižgi ugasnjena vrata | Za vsak vzrok posebej.
> (config)#
errdisable recovery cause psecure-violation :: Kršitev port security.
errdisable recovery cause bpduguard :: BPDU Guard.
errdisable recovery interval 30 :: Po 30 sekundah.
+ Združi nastavitve v predlogo | Ena sprememba za vsa vrata.
template UPORABNIK :: Predloga vmesnikov.
> (config-template)#
switchport mode access :: Nastavitve, ki veljajo povsod.
spanning-tree portfast :: Takoj posreduje.
spanning-tree bpduguard enable :: Brez stikal.
> (config-if-range)#
source template UPORABNIK :: Uporabi predlogo na vratih.
+ Zavrzi lažne oglase IPv6 | Računalnik ne sme biti usmerjevalnik.
> (config)#
ipv6 nd raguard policy ODJEMALCI :: Politika RA Guard.
> (config-nd-raguard)#
device-role host :: Za vrati so samo računalniki.
> (config-if-range)#
ipv6 nd raguard attach-policy ODJEMALCI :: Uporabi na uporabniških vratih.
? show port-security :: Največ, naučenih, kršitve in ukrep.
? show port-security interface GigabitEthernet1/0/10 :: Port Security: Enabled, Secure-up.
? show storm-control :: Meje in trenutni promet.
? show interfaces status err-disabled :: Ugasnjena vrata in vzrok.
! Port Security: Disabled :: Manjka zadnji ukaz switchport port-security brez dodatkov.
`);

N('dot1x',`
@ Na dostopnem stikalu. Računalnik dobi omrežje šele po prijavi.
= Vklopi AAA in dodaj strežnik | Stikalo samo prenaša prijavo, odloča RADIUS.
> (config)#
aaa new-model :: Vklopi AAA.
radius server NPS :: Strežnik RADIUS.
> (config-radius-server)#
address ipv4 10.1.250.10 auth-port 1812 acct-port 1813 :: Naslov in vrata.
key Skills@2027 :: Skupno geslo.
= Vklopi 802.1X | Najprej globalno.
> (config)#
aaa authentication dot1x default group radius :: Prijave 802.1X preverja RADIUS.
dot1x system-auth-control :: Vklopi 802.1X na stikalu.
= Vklopi preverjanje na vratih | Vrata morajo biti dostopna.
interface GigabitEthernet1/0/10 :: Uporabniška vrata.
> (config-if)#
switchport mode access :: Dostopna vrata.
authentication port-control auto :: Vrata se odprejo šele po prijavi.
dot1x pae authenticator :: Stikalo je tisti, ki zahteva prijavo.
? show dot1x all :: Sysauthcontrol Enabled in stanje vrat.
? show authentication sessions :: Authorized pri prijavljenih.
! Vrata ostanejo Unauthorized :: RADIUS ni dosegljiv ali pa ima drugo skupno geslo.
`,'802.1X','Prijava računalnika na vratih stikala prek strežnika RADIUS.');

N('gre',`
@ Na robnih usmerjevalnikih obeh lokacij, prek interneta.
= Preveri, da se javna naslova vidita | Tunel stoji na povezavi, ki že dela.
> #
ping 203.0.113.10 source GigabitEthernet0/1/0 :: Brez odgovora ne nadaljuj, najprej uredi privzeto pot.
= Ustvari tunel GRE | Najprej brez šifriranja. Ko ping čezenj dela, dodaj IPsec. GRE prenaša unicast, multicast in broadcast, zato po njem delata OSPF in EIGRP. Sam IPsec prenaša samo unicast.
> (config)#
interface Tunnel1 :: Navidezni vmesnik.
> (config-if)#
ip address 172.16.11.1 255.255.255.252 :: Notranji naslov tunela.
tunnel source GigabitEthernet0/1/0 :: Vmesnik, na katerem je tvoj javni naslov. Če je naslov na SVI ali podvmesniku (npr. [[Vlan92]]), je izvor ta vmesnik in ne fizična vrata pod njim, sicer tunel nima izvornega naslova.
tunnel destination 203.0.113.10 :: Javni naslov druge strani.
ip mtu 1400 :: Prostor za dodatne glave.
ip tcp adjust-mss 1360 :: TCP naj pošilja manjše pakete (MTU − 40).
= IKEv2, 1. faza: kako se napravi dogovorita | Predlog, nato politika, ki ga uporabi. Algoritmi v tem postopku so najmočnejši in prinesejo vse točke. Na obeh straneh morajo biti enaki. Če jih naloga predpiše, vpiši njene.
> (config)#
crypto ikev2 proposal IKEv2_PROPOSAL :: Predlog algoritmov.
> (config-ikev2-proposal)#
encryption aes-gcm-256 :: Šifrira in hkrati preverja celovitost. Starejši način je [[encryption aes-cbc-256]].
prf sha512 :: Izpelje ključe. Pri GCM je obvezen in stoji namesto integrity. Pri CBC je tu [[integrity sha512]] ali šibkejši [[integrity sha256]].
group 21 :: Skupina Diffie-Hellman z eliptično krivuljo, 521 bitov. Šibkejša je [[group 14]].
> (config)#
crypto ikev2 policy IKEv2_POLICY :: Politika.
> (config-ikev2-policy)#
proposal IKEv2_PROPOSAL :: Uporabi predlog.
= Skupni ključ | Shrani se v keyring.
> (config)#
crypto ikev2 keyring IKEv2_KEYRING :: Zbirka ključev.
> (config-ikev2-keyring)#
peer DRUGI :: Oznaka druge strani.
> (config-ikev2-keyring-peer)#
address 203.0.113.10 :: Njen javni naslov. Za poljubnega [[address 0.0.0.0 0.0.0.0]].
pre-shared-key Skills@2027 :: Enak ključ na obeh straneh.
= Profil IKEv2 | Pove, koga sprejmeš in kako se overita.
> (config)#
crypto ikev2 profile IKEv2_PROFILE_INET :: Profil.
> (config-ikev2-profile)#
match identity remote address 203.0.113.10 255.255.255.255 :: Koga sprejmeš. [[0.0.0.0]] pomeni vsakogar.
authentication remote pre-share :: Druga stran se overi s ključem.
authentication local pre-share :: Tudi ti.
keyring local IKEv2_KEYRING :: Kje je ključ.
= IPsec, 2. faza: kako se šifrirajo podatki | Transform-set in profil, ki vse poveže.
> (config)#
crypto ipsec transform-set TRANSFORM_SET esp-gcm 256 :: Algoritem za podatke, šifrira in preverja celovitost. Šibkejša možnost je [[crypto ipsec transform-set TRANSFORM_SET esp-aes 256 esp-sha-hmac]].
> (cfg-crypto-trans)#
mode transport :: Pri GRE zadošča transportni način (manj glav).
mode tunnel :: Privzeti način, če ga zahtevajo navodila.
> (config)#
crypto ipsec profile IPSEC_PROFILE_INET :: Profil IPsec.
> (ipsec-profile)#
set transform-set TRANSFORM_SET :: Algoritem za podatke.
set ikev2-profile IKEv2_PROFILE_INET :: Overjanje.
= Zaščiti tunel | Zadnji korak, na obeh straneh.
> (config)#
interface Tunnel1 :: Nazaj na tunel.
> (config-if)#
tunnel protection ipsec profile IPSEC_PROFILE_INET :: Od zdaj je ves promet v tunelu šifriran.
+ Preverjaj, ali je druga stran živa (DPD) | Mrtve seje se hitreje pobrišejo.
> (config)#
crypto ikev2 dpd 10 3 periodic :: Vsakih 10 s, ponovitev po 3 s.
crypto ikev2 dpd 10 3 on-demand :: Samo, kadar pošiljaš in ni odgovora.
= Usmeri promet v tunel | Tunel sam ne pove, kaj je na drugi strani.
ip route 10.10.100.0 255.255.255.0 172.16.11.2 :: Statična pot, ali pa EIGRP oziroma OSPF na tunelu.
? show interfaces Tunnel1 :: Tunnel1 is up, line protocol is up
? show crypto ikev2 sa :: Stanje READY.
? show crypto ipsec sa :: Števca encaps in decaps rasteta.
? show crypto session :: UP-ACTIVE
! Tunel je up, ping pa ne dela :: IPsec je samo na eni strani ali pa je ključ drugačen.
! Predlog IKEv2 je »Incomplete« :: Pri AES-GCM manjka prf, pri AES-CBC pa integrity.
! Tunel utripa (recursive routing) :: Pot do javnega naslova druge strani gre skozi tunel. Tega omrežja ne oglašuj.
`);

N('dmvpn',`
@ Središče (hub) v centrali, podružnice so spoke. Vsi imajo naslov v istem omrežju tunela.
= Nastavi središče | En vmesnik za vse podružnice.
> (config)#
interface Tunnel100 :: Tunel na središču.
> (config-if)#
ip address 172.16.100.1 255.255.255.0 :: Skupno omrežje tunela.
ip nhrp network-id 100 :: Vklopi NHRP.
ip nhrp map multicast dynamic :: Multicast (EIGRP, OSPF) pošlji vsem prijavljenim.
ip nhrp redirect :: Faza 3: podružnicam sporoči krajšo pot.
tunnel source GigabitEthernet0/1/0 :: Javni vmesnik.
tunnel mode gre multipoint :: En tunel z več sosedi, brez tunnel destination.
= Nastavi podružnico | Prijavi se pri središču.
ip address 172.16.100.2 255.255.255.0 :: Naslov v istem omrežju.
ip nhrp network-id 100 :: Isto omrežje NHRP.
ip nhrp nhs 172.16.100.1 nbma 203.0.113.2 multicast :: Središče: naslov v tunelu in njegov javni naslov.
ip nhrp shortcut :: Faza 3: dovoli neposredno pot do druge podružnice.
tunnel source GigabitEthernet0/1/0 :: Javni vmesnik.
tunnel mode gre multipoint :: Da lahko odpre tunel tudi do druge podružnice.
= Dodaj šifriranje | Isti profil kot pri GRE z IPsec, ključ za poljubnega soseda.
> (config-ikev2-keyring)#
peer ANY :: Vse podružnice.
> (config-ikev2-keyring-peer)#
address 0.0.0.0 0.0.0.0 :: Poljuben naslov.
> (config-ikev2-profile)#
match identity remote address 0.0.0.0 :: Sprejmi vsakogar s pravim ključem.
> (config-if)#
tunnel protection ipsec profile IPSEC_PROFILE_INET :: Zaščiti tunel.
? show dmvpn :: Podružnice v stanju UP.
? show ip nhrp :: Preslikave naslovov tunela v javne.
! Podružnice se ne prijavijo :: Napačen javni naslov središča ali drug network-id.
! Sosedstva EIGRP utripajo :: Na središču manjka ip nhrp map multicast dynamic.
`,'DMVPN','En tunel za vse podružnice: mGRE, NHRP in neposredna pot med podružnicami.');

N('vrf',`
@ Na usmerjevalniku, ki mora dve omrežji držati popolnoma ločeni (npr. goste).
= Ustvari VRF | Samostojna usmerjevalna tabela.
> (config)#
vrf definition GOSTI :: Ime VRF.
> (config-vrf)#
rd 65001:200 :: Oznaka, ki loči poti tega VRF.
address-family ipv4 :: Brez tega v VRF ni naslovov IPv4.
> (config-vrf-af)#
exit-address-family :: Nazaj.
= Dodaj vmesnik | Vrstni red je pomemben: vrf forwarding izbriše naslov.
> (config)#
interface GigabitEthernet0/0/1.200 :: Podvmesnik gostov. Na stikalu L3 je to interface Vlan120, brez encapsulation.
> (config-subif)#
encapsulation dot1Q 200 :: VLAN gostov.
vrf forwarding GOSTI :: Najprej VRF …
ip address 10.10.200.1 255.255.255.0 :: … nato naslov.
? show vrf :: VRF in njegovi vmesniki.
? show ip route vrf GOSTI :: Samo poti gostov.
? ping vrf GOSTI 10.10.200.10 :: Ping iz tega VRF.
! Vmesnik je izgubil naslov :: Naslov si nastavil pred vrf forwarding. Vpiši ga še enkrat.
`,'VRF','Ločene usmerjevalne tabele na istem usmerjevalniku.');

N('ipv6',`
@ Na stikalih L3 in usmerjevalnikih, ki so prehod za računalnike.
= Vklopi usmerjanje IPv6 | Brez tega naprava ne usmerja in ne pošilja oglasov RA.
> (config)#
ipv6 unicast-routing :: Globalno.
= Nastavi naslove | Računalniki si iz /64 naslov sestavijo sami (SLAAC).
interface Vlan110 :: Prehod VLAN-a.
> (config-if)#
ipv6 address 2001:db8:1:110::1/64 :: Naslov z dolžino predpone.
ipv6 enable :: Samo naslov link-local, če drugega ne rabiš.
no shutdown :: Prižgi.
= Oglase naj pošilja samo en prehod | Na drugem jih izklopi, prav tako med usmerjevalniki.
ipv6 nd ra suppress all :: Brez oglasov RA, tudi na zahtevo ne.
= Dodaj pot ven | Privzeta pot je ::/0.
> (config)#
ipv6 route ::/0 2001:db8:ffff::1 :: Naslednji skok je ponudnik.
+ DNS prek DHCPv6 (stateless) | Naslov s SLAAC, ostalo iz bazena.
ipv6 dhcp pool V6-110 :: Bazen.
> (config-dhcpv6)#
dns-server 2001:db8:1:250::10 :: Strežnik DNS.
domain-name skills.local :: Domena.
> (config-if)#
ipv6 dhcp server V6-110 :: Uporabi bazen na vmesniku.
ipv6 nd other-config-flag :: Oglas pove: naslov sestavi sam, ostalo vprašaj DHCPv6.
+ Naslovi prek DHCPv6 (stateful) | Naprava vodi, kdo ima kateri naslov.
> (config-dhcpv6)#
address prefix 2001:db8:1:110::/64 :: Iz te predpone deli naslove.
> (config-if)#
ipv6 nd managed-config-flag :: Oglas pove: tudi naslov vprašaj DHCPv6.
? show ipv6 interface brief :: Globalni naslov in FE80::…
? show ipv6 route :: C, L in S ::/0.
? show ipv6 dhcp binding :: Oddani naslovi (stateful).
! Računalnik ne dobi naslova :: Manjka ipv6 unicast-routing ali pa predpona ni /64.
! Računalnik ima dva prehoda :: Na drugem prehodu manjka ipv6 nd ra suppress all.
`);

N('ntp',`
@ Strežnik je robni ali jedrni usmerjevalnik, vse ostale naprave so odjemalci.
= Nastavi časovni pas | NTP prenaša UTC, pas je nastavitev vsake naprave.
> (config)#
clock timezone CET 1 :: UTC + 1. Na IOS-XE [[clock timezone CET 1 0]].
clock summer-time CEST recurring last Sun Mar 2:00 last Sun Oct 3:00 :: Samodejni poletni čas.
= Določi strežnik | Naprava uporablja svojo uro kot vir.
ntp master 1 :: Stratum 1. Manjša številka pomeni bližje viru.
ntp source Loopback0 :: Odgovarjaj z naslova, ki je vedno prižgan.
ntp peer 10.255.0.12 :: Izbirno: drugi strežnik kot enakovreden par.
= Nastavi odjemalce | Na vseh ostalih napravah.
ntp server 10.255.0.11 prefer :: Prednostni strežnik.
ntp server 10.255.0.12 :: Rezervni.
+ Overi čas s ključem | Ključ in geslo enaka na strežniku in odjemalcih.
ntp authentication-key 1 hmac-sha2-256 Skills@2027 :: Ključ 1 z najmočnejšim algoritmom. Če naloga predpiše MD5 ali naprava novejšega ne pozna: [[ntp authentication-key 1 md5 Skills@2027]].
ntp trusted-key 1 :: Temu ključu zaupaj.
ntp authenticate :: Vklopi overjanje.
ntp server 10.255.0.11 key 1 :: Odjemalec uporablja ključ 1.
ntp server 10.255.0.11 key 1 prefer :: Isto za prednostni strežnik.
? show ntp associations :: Zvezdica (*) pri izbranem strežniku.
? show ntp status :: Clock is synchronized
? show clock detail :: Time source is NTP
! Ni sinhronizirano :: Počakaj nekaj minut. Nato preveri ping do strežnika in ključ.
`);

N('uprav',`
@ Na vseh napravah, ko omrežje že dela.
= Označi zapise s časom | Prave ure daje NTP.
> (config)#
service timestamps log datetime msec localtime show-timezone year :: Čas pri sporočilih dnevnika.
service timestamps debug datetime msec localtime show-timezone year :: Enako pri debug.
= Pošiljaj dnevnik na strežnik | Hrani ga tudi v napravi.
logging buffered 200000 :: Dnevnik v pomnilniku (bajti).
logging host 10.1.250.10 :: Strežnik syslog.
logging trap notifications :: Stopnja 5 in resnejše. Možno tudi [[warnings]] (4) ali [[informational]] (6).
logging trap informational :: Stopnja 6 in resnejše.
logging trap warnings :: Stopnja 4 in resnejše.
logging source-interface Loopback0 :: Vedno isti izvorni naslov.
= Nastavi SNMPv3 | Edina različica s šifriranjem.
snmp-server group SKILLS-GRP v3 priv :: Skupina zahteva overjanje in šifriranje.
snmp-server user snmpadmin SKILLS-GRP v3 auth sha Skills@2027 priv aes 256 Skills@2027 :: Uporabnik z geslom za overjanje in geslom za šifriranje. AES 256 je najmočnejši. Če naloga predpiše AES 128, vpiši 128.
snmp-server location Ljubljana :: Izbirno: lokacija.
+ SNMPv2c samo za branje | Če ga zahteva stari nadzorni sistem.
snmp-server community SkillsRO RO MGMT-SSH :: Niz, samo branje, z ACL.
= Izklopi, česar ne rabiš | Spletni vmesnik je pogosta luknja.
no ip http server :: Brez HTTP.
no ip http secure-server :: Brez HTTPS.
= Odkrivanje sosedov | LLDP je standard, CDP samo Cisco.
lldp run :: Vklopi LLDP.
interface GigabitEthernet0/1/0 :: Proti ponudniku …
> (config-if)#
no cdp enable :: … ne razkrivaj podatkov o napravi.
+ Shranjuj konfiguracijo na strežnik | Ob vsakem shranjevanju in enkrat na uro.
> (config)#
ip tftp source-interface Loopback0 :: Izvor prenosa.
archive :: Samodejno arhiviranje.
> (config-archive)#
path tftp://10.1.30.50/$h :: $h je ime naprave.
write-memory :: Ob vsakem shranjevanju.
time-period 60 :: Vsakih 60 minut.
> #
copy running-config tftp://10.1.30.50/DSW-01.cfg :: Ročna kopija.
+ Ponudi datoteko drugim napravam | Naprava je strežnik TFTP.
> (config)#
access-list 10 permit 10.1.30.0 0.0.0.255 :: Kdo sme.
tftp-server bootflash:zacetna.cfg 10 :: Samo ta datoteka, samo omrežju iz ACL 10.
? show logging :: Stopnja, strežnik in zadnja sporočila.
? show snmp user :: Uporabnik, skupina, SHA in AES256.
? show lldp neighbors :: Sosednje naprave in vrata.
? show archive :: Shranjene različice.
! Na strežnik ne pride nič :: Previsoka stopnja, napačen naslov ali ni poti do strežnika.
`,'Dnevnik, SNMP in arhiv','Časovne oznake, syslog, SNMPv3, LLDP, arhiviranje konfiguracije in TFTP.');

N('tftp',`
@ Na vsaki napravi, ki naj ima varnostno kopijo. Strežnik TFTP je v omrežju za upravljanje; datoteko za nove naprave lahko ponudi tudi usmerjevalnik.
= Preveri, da je strežnik dosegljiv | Ping z istim izvorom preveri tudi pot nazaj.
> (config)#
ip tftp source-interface Loopback0 :: Izvor prenosa. Na stikalu L2 je to SVI za upravljanje, npr. Vlan130.
= Naredi prvo kopijo ročno | Takoj vidiš, ali prenos deluje.
> #
copy running-config tftp://10.1.30.50/DSW-01.cfg :: Najprej kaj, nato kam. Ker je celoten naslov v ukazu, naprava samo še potrdi.
= Vklopi samodejni arhiv | Da kopija nikoli ni zastarela.
> (config)#
archive :: Odpre nastavitve arhiva.
> (config-archive)#
path tftp://10.1.30.50/$h :: Kam. $h je ime naprave.
path flash:$h-$t :: Ali na napravi sami: $h je ime naprave, $t časovni žig.
write-memory :: Ob vsakem shranjevanju konfiguracije.
time-period 1440 :: Še vsakih 1440 minut (enkrat na dan).
+ Ponudi datoteko drugim napravam | Naprava postane strežnik TFTP za eno datoteko.
> (config)#
access-list 20 permit 10.1.30.0 0.0.0.255 :: Kdo sme. TFTP nima gesla, zato je ACL edina zaščita.
tftp-server bootflash:zacetna.cfg 20 :: Datoteka in številka ACL.
+ Prenesi datoteko na novo napravo | Tu je naprava odjemalec.
> #
copy tftp://10.255.0.11/zacetna.cfg flash: :: Najprej od kod, nato kam. Ime ostane isto.
? show running-config | section archive :: Pot, write-memory in time-period.
? show archive :: Število kopij in ime naslednje.
? show running-config | include tftp :: Izvor, pot in ponujena datoteka.
? ping 10.1.30.50 source Loopback0 :: Klicaji: pot do strežnika in nazaj deluje.
! Pri kopiranju so same pike, nato Timed out :: Strežnik ni dosegljiv ali nima poti nazaj do izvora. Preveri s ping … source.
! Naprave si med sabo prepisujejo kopijo :: V poti manjka [[$h]], zato vse pišejo v isto datoteko.
! Nova naprava datoteke ne dobi :: Njen naslov ni v omrežju iz ACL ali pa je ime datoteke napačno (velike in male črke štejejo).
`);

N('span',`
@ SPAN na stikalu, kjer je opazovana naprava. NetFlow na robnem usmerjevalniku.
= Zrcali promet za Wireshark (SPAN) | Izvor in cilj sta na istem stikalu, številka seje je ista.
> (config)#
monitor session 1 source interface GigabitEthernet1/0/10 :: Opazovana vrata, privzeto obe smeri.
monitor session 1 source interface GigabitEthernet1/0/10 both :: Isto, zapisano izrecno. Možno je tudi rx ali tx.
monitor session 1 destination interface GigabitEthernet1/0/20 :: Sem priklopi računalnik z Wiresharkom. Ta vrata niso več običajna.
= NetFlow: kam pošiljaš podatke | Izvoznik (exporter).
flow exporter IZVOZ :: Ustvari izvoznik.
> (config-flow-exporter)#
destination 10.1.250.30 :: Zbiralnik.
source Loopback0 :: Izvorni naslov.
transport udp 2055 :: Vrata zbiralnika.
= NetFlow: kaj meriš | Monitor združi zapis in izvoznik.
> (config)#
flow monitor PROMET :: Ustvari monitor.
> (config-flow-monitor)#
record netflow ipv4 original-input :: Vgrajeni zapis za dohodni promet.
exporter IZVOZ :: Kam gre.
= NetFlow: kje meriš | Na vmesniku.
> (config)#
interface GigabitEthernet0/1/0 :: Vmesnik proti ponudniku.
> (config-if)#
ip flow monitor PROMET input :: Dohodni promet.
? show monitor session 1 :: Izvor, smer in cilj.
? show flow exporter IZVOZ :: Naslov, vrata in izvor.
? show flow monitor PROMET cache :: Tokovi: naslovi, vrata in količina.
! Računalnik na ciljnih vratih nima omrežja :: Pričakovano, vrata samo sprejemajo kopijo.
`,'SPAN in NetFlow','Opazovanje prometa: zrcaljenje vrat za Wireshark in podatki o tokovih.');

N('qos',`
@ Na odhodnem vmesniku proti počasnejši povezavi, običajno proti ponudniku.
= Prepoznaj promet (class-map) | Kateri paketi so pomembni.
> (config)#
class-map match-any GLAS :: match-any: zadošča eno ujemanje.
> (config-cmap)#
match dscp ef :: Oznaka za govor.
> (config)#
class-map match-any SIGNALIZACIJA :: Drugi razred.
> (config-cmap)#
match dscp cs3 :: Signalizacija telefonov.
match dscp af31 :: Starejša oznaka za isto.
= Določi, kaj dobi vsak razred (policy-map) | Odstotki veljajo za hitrost iz zunanje politike.
> (config)#
policy-map WAN-QOS :: Notranja politika.
> (config-pmap)#
class GLAS :: Razred za govor.
> (config-pmap-c)#
priority percent 10 :: Prednostna vrsta, a največ 10 %.
> (config-pmap)#
class SIGNALIZACIJA :: Razred za signalizacijo.
> (config-pmap-c)#
bandwidth percent 5 :: Zagotovljenih najmanj 5 %.
> (config-pmap)#
class class-default :: Ves ostali promet.
> (config-pmap-c)#
fair-queue :: Pošteno si deli preostanek.
= Oblikuj na hitrost ponudnika | Vrata so 1 Gb/s, linija 20 Mb/s. Brez tega vrste nikoli ne nastanejo.
> (config)#
policy-map OBLIKUJ :: Zunanja politika.
> (config-pmap)#
class class-default :: Ves promet.
> (config-pmap-c)#
shape average 20000000 :: Povprečno 20 Mb/s (v bitih na sekundo).
service-policy WAN-QOS :: Znotraj uporabi notranjo politiko.
= Uporabi na vmesniku | Oblikovanje dela samo na izhodu.
> (config)#
interface GigabitEthernet0/1/0 :: Proti ponudniku.
> (config-if)#
service-policy output OBLIKUJ :: Zunanja politika na izhodu.
+ Omeji hitrost gostom (policing) | Presežek se zavrže, ne čaka.
> (config)#
ip access-list standard GOSTI-NET :: Omrežje gostov.
> (config-std-nacl)#
permit 10.1.20.0 0.0.0.255 :: Dovoli pomeni »izberi«.
> (config)#
class-map match-all GOSTI :: match-all: ujemati se mora vse.
> (config-cmap)#
match access-group name GOSTI-NET :: Promet iz ACL.
> (config)#
policy-map OMEJI :: Politika.
> (config-pmap)#
class GOSTI :: Razred gostov.
> (config-pmap-c)#
police cir 5000000 :: Največ 5 Mb/s.
> (config-if)#
service-policy input OMEJI :: Na vhodu vmesnika gostov.
? show policy-map interface GigabitEthernet0/1/0 :: Paketi v vsakem razredu, shape average 20000000.
? show class-map :: Razredi in pogoji.
! V razredu GLAS ni paketov :: Telefoni ne označujejo z EF ali pa stikalo oznako izbriše.
`,'QoS','Prednost za govor, oblikovanje na hitrost linije in omejitev gostov.');

N('pbr',`
@ Na usmerjevalniku, kjer promet vstopa. Navadno usmerjanje gleda cilj, PBR pa izvor.
= Izberi promet | Z ACL.
> (config)#
ip access-list standard PBR-NET :: Omrežje, ki naj gre drugam.
> (config-std-nacl)#
permit 10.1.20.0 0.0.0.255 :: Dovoli pomeni »izberi«.
= Napiši pravilo | Kaj narediti z izbranim prometom.
> (config)#
route-map PBR permit 10 :: Pravilo, vrstica 10.
> (config-route-map)#
match ip address PBR-NET :: Promet iz ACL …
set ip next-hop 203.0.113.1 :: … pošlji na ta naslednji skok.
= Uporabi na vhodnem vmesniku | Tam, kjer promet pride v napravo.
> (config)#
interface GigabitEthernet0/0/1 :: Proti izbranemu omrežju.
> (config-if)#
ip policy route-map PBR :: Vklopi PBR.
? show ip policy :: Vmesnik in route-map.
? show route-map PBR :: Policy routing matches raste.
! Zadetkov ni :: Uporabljeno je na izhodnem vmesniku ali pa ACL ne zajame izvora.
`,'PBR','Usmerjanje po izvoru: route-map na vhodnem vmesniku.');

N('zbf',`
@ Na robnem usmerjevalniku med notranjim omrežjem in internetom.
= Ustvari območji | Imena si izbereš.
> (config)#
zone security NOTRI :: Notranje območje.
zone security ZUNAJ :: Zunanje območje.
= Prepoznaj dovoljen promet | Vedno z »type inspect«.
class-map type inspect match-any SPLET :: Zadošča eno ujemanje.
> (config-cmap)#
match protocol https :: HTTPS.
match protocol dns :: DNS.
= Določi, kaj se z njim zgodi | Kar ni v razredu, se zavrže.
> (config)#
policy-map type inspect NOTRI-ZUNAJ :: Politika.
> (config-pmap)#
class type inspect SPLET :: Dovoljen promet.
> (config-pmap-c)#
inspect :: Spusti ven in si zapomni sejo, zato gre odgovor samodejno nazaj.
> (config-pmap)#
class class-default :: Vse ostalo.
> (config-pmap-c)#
drop log :: Zavrzi in zapiši.
= Poveži območji | Smer: kdo začne promet.
> (config)#
zone-pair security NZ source NOTRI destination ZUNAJ :: Par za promet od znotraj ven.
> (config-sec-zone-pair)#
service-policy type inspect NOTRI-ZUNAJ :: Uporabi politiko.
= Na koncu dodaj vmesnike v območji | Od tega trenutka promet brez politike ne gre več.
> (config)#
interface GigabitEthernet0/0/0 :: Notranji vmesnik.
> (config-if)#
zone-member security NOTRI :: V notranje območje.
> (config)#
interface GigabitEthernet0/1/0 :: Zunanji vmesnik.
> (config-if)#
zone-member security ZUNAJ :: V zunanje območje.
? show zone security :: Območji in vmesniki.
? show zone-pair security :: Par in politika.
? show policy-map type inspect zone-pair sessions :: Odprte seje.
! Nič ne dela :: En vmesnik je v območju, drugi ne. Med njima je promet prepovedan.
! Ping ne gre ven :: V razredu ni match protocol icmp.
`,'Požarni zid (ZBF)','Območji, razred, politika in par območij na usmerjevalniku.');

/* »Najmanj ukazov« (zahteva uporabnika: na tekmovanju ukaze prešteje in ve, da je vse). Število izračuna ptkStej v app.js, tu so samo oznake, ukazov ne spreminjajo.
   M(id, vloge, oznake, primer): vloge = naprave z različnim številom, ločene z » | «; primer = na kaj se število nanaša.
   Oznaka v vrstici: »korak znak ukaz« (* = vsi ukazi koraka); a = druga možnost, n = po izbiri (deluje in ustreza poli 2024 tudi brez njega), d = šteje se pri drugi temi, 1/2 = samo za to vlogo.
   Koraki »+« se ne štejejo v skupno število. Navigacija (configure terminal, exit, end) in preverjanje (ping, clear) sta izločena sama. Napačna oznaka gre v .nap, pazi potek.test.js. */
const M=(id,vloge,t,primer)=>{const p=P[id],nap=p.nap=[];p.vloge=vloge?vloge.split(' | '):[];if(primer)p.primer=primer;
  p.koraki.forEach(k=>k.c.forEach(x=>{if(/^(configure terminal|exit\b|exit-|end$)/.test(x.c))x.s='p';else if(/^(ping|show|traceroute|clear) /.test(x.c))x.s='v'}));
  t.trim().split('\n').forEach(v=>{v=v.trim();if(!v)return;const [,i,z,c]=/^(\d+) ([and\d]) (.+)$/.exec(v)||[],L=((p.koraki[i-1]||{}).c||[]).filter(x=>c==='*'||x.c===c);if(!L.length)nap.push(v);L.forEach(x=>{if(/\d/.test(z)){if(p.vloge[z-1])x.v=z-1;else nap.push(v)}else x.s=x.s||z})})};
M('ssh','',`
2 n no enable password
6 n logging synchronous
7 n deny any log
10 a copy running-config startup-config`);
M('aaa','',``);
M('ip','',`
1 n description DSW-01`,'en vmesnik in Loopback0');
M('static','',`
1 a ip route 10.3.4.0 255.255.255.0 Tunnel1`,'eno omrežje in privzeto pot');
M('ospf','notranja naprava | robni usmerjevalnik',`
3 a network 10.0.1.4 0.0.0.3 area 0
3 a network 10.255.0.1 0.0.0.0 area 0
5 a default-information originate metric 10 metric-type 1
5 2 *
7 a ip ospf cost 20
8 a bfd all-interfaces
8 a ip ospf hello-interval 1
8 a ip ospf dead-interval 4`,'eno povezavo in Loopback0');
M('ospfobm','',`
3 a area 51 stub no-summary
3 n area 1 default-cost 10
4 a area 61 nssa no-summary
4 n area 1 nssa default-information-originate
4 n redistribute static subnets`,'en vmesnik v vsakem območju');
M('ospfkey','',``,'eno povezavo');
M('ospfv3','',`
2 n bfd all-interfaces
3 n ipv6 ospf bfd`,'eno povezavo');
M('bfd','',`
2 a bfd all-interfaces
2 a neighbor 203.0.113.1 fall-over bfd
2 a ip route static bfd GigabitEthernet0/1/0 203.0.113.1
2 a ipv6 ospf bfd`,'eno povezavo z OSPF');
M('eigrp','',`
8 a redistribute static metric 100000 10 255 1 1500
8 n default-metric 100000 10 255 1 1500
8 n no auto-summary
10 n no auto-summary
10 n ip summary-address eigrp 100 172.25.4.0 255.255.252.0`,'tri omrežja in en tunel');
M('redist','',`
2 a default-metric 100000 10 255 1 1500
2 a redistribute ospf 1`);
M('bgp','',`
2 n bgp log-neighbor-changes
3 n neighbor 203.0.113.1 description ISP`,'enega ponudnika');
M('vlan','',`
2 n switchport voice vlan 150
3 n switchport trunk encapsulation dot1q
3 n switchport trunk allowed vlan add 999
3 n switchport nonegotiate`,'en VLAN, uporabniška vrata in trunk');
M('vtp','strežnik | odjemalec',`
2 1 vtp mode server
2 2 vtp mode client
3 1 vtp mode server mst
3 2 vtp mode client mst
4 1 *
4 n vtp primary mst
5 1 *`,'en VLAN');
M('stp','jedrno stikalo | dostopno stikalo',`
1 a spanning-tree mode rapid-pvst
3 1 *
3 a spanning-tree vlan 60 priority 4096
3 a spanning-tree vlan 130 root primary
3 a spanning-tree vlan 50 root secondary
4 2 *`,'MST z dvema instancama, prioriteto za eno');
M('etherchannel','',`
2 a channel-group 19 mode passive
2 a channel-group 1 mode desirable
2 a channel-group 19 mode auto
2 a channel-group 16 mode on
3 n description DSW-02`,'eno skupino s trunkom');
M('intervlan','možnost A (usmerjevalnik) | možnost B (stikalo L3)',`
1 1 *
2 2 *
3 2 *`,'en VLAN');
M('hsrp','aktivni prehod | rezervni prehod',`
3 1 standby 110 priority 110
5 1 *`,'en VLAN');
M('vrrp','glavni prehod | rezervni prehod',`
2 1 *
2 n no vrrp 250 preempt`,'en VLAN');
M('nat','',`
5 a ip nat inside source static tcp 10.1.30.50 443 198.51.100.2 443 extendable`,'en notranji vmesnik');
M('acl','standardni ACL | razširjeni ACL',`
1 1 *
1 n deny any log
1 a access-list 10 permit 10.1.30.0 0.0.0.255
1 a access-list 59 deny 192.168.192.64 0.0.0.63
1 a access-list 59 permit any
2 2 *
2 a permit udp any any eq 67
2 a permit ip any any
3 2 ip access-group GOSTI-IN in
3 1 ip access-group 59 out
4 n 5 permit udp any eq bootpc any eq bootps
5 a deny tcp 192.168.25.0 0.0.0.255 host 192.168.114.213 eq 80 log
5 a 10 deny tcp 192.168.25.0 0.0.0.255 host 192.168.114.213 eq 80 log
5 a deny tcp 172.30.102.16 0.0.0.15 host 172.30.44.10 eq 23
6 a deny tcp 192.168.201.0 0.0.0.127 host 192.168.210.69 eq 23 time-range VIKEND`,'en seznam na enem vmesniku');
M('dhcp','strežnik | posrednik',`
1 1 *
2 1 *
2 a lease 0 4
2 n option 150 ip 10.1.250.30
3 1 *
4 2 *`,'en bazen oziroma en VLAN');
M('snooping','',`
4 n ip arp inspection validate src-mac dst-mac ip`);
M('l2sec','',`
2 a switchport port-security violation protect
2 a switchport port-security violation shutdown`,'eno skupino uporabniških vrat');
M('dot1x','',``,'ena vrata');
M('gre','samo GRE | GRE z IPsec',`
3 2 *
4 2 *
5 2 *
6 2 *
6 a mode tunnel
7 2 *
8 a crypto ikev2 dpd 10 3 on-demand`,'en tunel');
M('dmvpn','središče | podružnica',`
1 1 ip address 172.16.100.1 255.255.255.0
1 1 ip nhrp network-id 100
1 1 ip nhrp map multicast dynamic
1 1 ip nhrp redirect
1 1 tunnel source GigabitEthernet0/1/0
1 1 tunnel mode gre multipoint
2 2 *
3 d *`,'tunel brez šifriranja');
M('vrf','',``,'en VRF z enim vmesnikom');
M('ipv6','prehod, ki pošilja oglase | drugi prehod',`
2 a ipv6 enable
3 2 *`,'en VLAN');
M('ntp','strežnik | odjemalec',`
2 1 *
3 2 *
4 a ntp server 10.255.0.11 key 1 prefer`);
M('uprav','',`
2 a logging trap informational
2 a logging trap warnings
3 n snmp-server location Ljubljana
7 n copy running-config tftp://10.1.30.50/DSW-01.cfg`);
M('tftp','',`
3 a path flash:$h-$t`);
M('span','SPAN | NetFlow',`
1 1 *
1 a monitor session 1 source interface GigabitEthernet1/0/10 both
2 2 *
3 2 *
4 2 *`);
M('qos','',`
1 n match dscp af31`);
M('pbr','',``);
M('zbf','',`
3 n class class-default
3 n drop log`,'dva dovoljena protokola');
// kdaj potrebuješ korak »po potrebi« (tabela »Koliko ukazov ima vsak del« v Kako deluje): po vrsti za vse korake »+« postopka
Object.entries({
ssh:'naloga omeji, od kod je dovoljen SSH|naloga zahteva omejitev poskusov prijave|naloga zahteva pozdravno sporočilo',
aaa:'naloga predpiše dolžino in sestavo gesel|naloga omenja strežnik RADIUS|naloga zahteva uporabnika z omejenimi pravicami',
ip:'naloga zahteva izklop prostih vrat|naloga zahteva zaščito proti ponudniku',
static:'naloga zahteva rezervno pot|mora pot izginiti, ko internet ne dela|naloga pri statični poti zahteva BFD|javni blok oglašuješ v BGP',
ospf:'Loopback predstavlja celo omrežje (/24)|naloga predpiše strošek ali referenčno hitrost|naloga zahteva hitro zaznavo izpada|naloga določi, kdo je DR|naloga izrecno zahteva MD5|naloga zahteva, da naprava po zagonu počaka s prometom',
ospfobm:'naloga zahteva povzetek med območji|naloga zahteva stub ali totally stubby|naloga zahteva NSSA ali je v območju stub redistribucija',
ospfkey:'naloga izrecno zahteva MD5',
eigrp:'naloga zahteva povzetek|naloga zahteva overjanje, časovnike ali BFD|naloga zahteva stub|naloga zahteva variance ali redistribucijo|naloga zahteva router eigrp s številko',
redist:'poti uvažata dve napravi',
bgp:'naloga zahteva geslo ali zaščito seje|imaš dva izhoda in naloga določi glavnega|naloga določi, po kateri povezavi pride promet noter|imata BGP dva tvoja usmerjevalnika',
vlan:'naloga zahteva ločene naprave v istem VLAN-u',
vtp:'naloga zahteva MST prek VTP',
stp:'naj zaščita velja za vsa dostopna vrata naenkrat|naloga zahteva zaščito vrha ali povezav',
etherchannel:'ima skupina naslov IP|naloga predpiše porazdelitev, LACP ali najmanj povezav',
intervlan:'stikalo L2 upravljaš na daljavo',
hsrp:'naloga zahteva overjanje|naloga zahteva preklop ob izpadu povezave navzgor|naloga predpiše časovnike|ima VLAN tudi IPv6',
vrrp:'naloga zahteva overjanje|naloga zahteva VRRPv3 ali IPv6',
nat:'naloga da javni bazen naslovov|mora biti strežnik dosegljiv iz interneta|je prehod podvmesnik|naloga omeji število ali čas prevodov',
acl:'naloga predpiše številke vrstic|naloga blokira samo eno storitev|pravilo velja samo ob določenem času|je v omrežju IPv6',
dhcp:'naloga zahteva stalen naslov za eno napravo|je prehod stikalo L3|je prehod podvmesnik usmerjevalnika|je strežnik v drugem omrežju|so gostje v svojem VRF',
snooping:'naloga zahteva ARP inspection|imajo naprave stalen naslov|naloga zahteva IP Source Guard|naj se vrata po kršitvi sama prižgejo',
l2sec:'naloga zahteva ločena vrata|naj se vrata po kršitvi sama prižgejo|ima več vrat enake nastavitve|je v omrežju IPv6',
gre:'naloga zahteva DPD',
ipv6:'naloga zahteva DNS prek DHCPv6|naj naslove deli DHCPv6',
ntp:'naloga zahteva overjen NTP',
uprav:'naloga zahteva SNMPv2c|naloga zahteva samodejno shranjevanje na strežnik|naj naprava drugim ponudi datoteko',
tftp:'naj naprava drugim ponudi datoteko|datoteko prenašaš z druge naprave',
qos:'naloga omeji hitrost gostom'
}).forEach(([id,t])=>{const K=P[id].koraki.filter(k=>k.izb);t.split('|').forEach((x,i)=>{if(K[i])K[i].kdaj='če '+x;else P[id].kdajX=x})});
})();
