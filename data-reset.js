/* Zavihek »Ponastavi«: kaj narediti, ko je nekaj že nastavljeno narobe ali se naprava drži starega stanja.
   window.PONASTAVI = {P: področja, L: primeri}. Primer:
   {id, t: področje, h: kaj se je zgodilo, nal: naloga za mešano vajo (vse vrednosti), dev, kor: koraki, kaj: kaj ukaz naredi, pade: kaj za hip pade,
    gled: na kaj gledaš v izpisu, zak: zakaj je to potrebno, nev: opozorilo (nevaren ukaz)}. Vprašanja in sporočila naprave izpiše simulator, zato jih tu ni.
   Začetno stanje naprave 2027 (reset.js ponStanje): mut = zamenjave za mrMut, zam = [staro, novo] v vseh ukazih, dod = še vtipkani ukazi, sos = {druga naprava: ukazi},
    iz = {show: [izpis prej, izpis potem ali null, regex ukaza, ki ga spremeni]}, nsh = 1: napaka še ni shranjena v startup-config, ist = 1: izpis show se ne spremeni,
    pog = 1: na vprašanje Save? odgovori no.
   m, lab = način in vaja (Windows, Linux). Koraki so v obliki kot pri vajah; configure terminal in end doda K sam. */
(()=>{
const M={'#':'#',c:'(config)#',i:'(config-if)#',ir:'(config-if-range)#',r:'(config-router)#',r6:'(config-rtr)#',af:'(config-router-af)#',e:'(config-ext-nacl)#',k:'(config-ikev2-keyring)#',kp:'(config-ikev2-keyring-peer)#'};
const K=(dev,...L)=>{const R=[];let kfg=false;L.forEach(([m,...x])=>{const e=m==='#';if(!e&&!kfg)R.push([dev+'#','Odpri konfiguracijski način.','configure terminal']);if(e&&kfg)R.push([dev+R0,'Zapri konfiguracijski način.','end']);kfg=!e;R0=M[m];R.push([dev+M[m],...x])});return R};let R0='';
const PS=(dev,...L)=>L.map(x=>[`[${dev}] PS C:\\>`,...x]),SH=(dev,...L)=>L.map(x=>[`root@${dev}:~#`,...x]);
const P=['Usmerjanje','NAT, DHCP in ARP','Stikala','HSRP in tuneli','Dostop','Konfiguracija','Windows in Linux'],L=[];let t='';
const D=(id,dev,h,nal,o)=>L.push({id,t,dev,h,nal,...o});

/* ---------- usmerjanje ---------- */
t=P[0];
D('ospf-rid','RTR-HQ-01','OSPF ima napačen router ID. Popravek je vpisan, a naprava še vedno uporablja starega.',
 'OSPF 1 na RTR-HQ-01 ima router ID 10.255.0.1, ki ga že ima DSW-01, zato se ne povežeta. Nastavi 10.255.0.11 in poskrbi, da ga proces res začne uporabljati. Nato preveri proces.',{
 mut:[['router ospf 1','router-id 10.255.0.11','router-id 10.255.0.1']],
 kor:K('RTR-HQ-01',['c','Odpri proces OSPF 1.','router ospf 1'],['r','Nastavi router ID 10.255.0.11.','router-id 10.255.0.11'],['#','Znova zaženi vse procese OSPF.',['clear ip ospf process','clear ip ospf 1 process']],['#','Preveri, kateri router ID proces uporablja.','show ip ospf']),
 kaj:'Proces OSPF se znova zažene: pozabi sosede in bazo LSA ter ob zagonu prebere nov router ID. Na vprašanje [no] odgovori yes – samo Enter pomeni ne in se ne zgodi nič.',
 pade:'Vsa sosedstva OSPF na tej napravi in vse poti O. Vrnejo se v nekaj sekundah (na omrežjih broadcast do 40 s, ker se znova voli DR).',
 gled:'V prvi vrstici izpisa show ip ospf mora pisati ID 10.255.0.11. Enako pove vrstica Router ID v show ip protocols. Pri sosedih poglej show ip ospf neighbor.',
 zak:'Router ID je ime naprave v bazi OSPF. Dokler ima proces sosede, ga IOS ne zamenja sam, ker bi s tem podrl vsa sosedstva. Brez clear velja stari ID do ponovnega zagona naprave.'});
D('ospf-proces','DSW-01','Na napravi teče še en proces OSPF, ki ga ne potrebuješ (napačna številka).',
 'Na DSW-01 je pomotoma nastavljen proces OSPF 10. Izbriši ga v celoti, proces 1 pusti pri miru, in preveri usmerjevalne protokole.',{
 dod:['router ospf 10','network 10.1.40.0 0.0.0.255 area 0'],
 kor:K('DSW-01',['c','Izbriši proces OSPF 10.','no router ospf 10'],['#','Preveri, kateri usmerjevalni protokoli tečejo.','show ip protocols']),
 kaj:'Izbriše proces z vsemi njegovimi ukazi (network, router-id, passive-interface …).',
 pade:'Vse, kar je oglašal ta proces. Proces 1 dela naprej.',
 gled:'V izpisu show ip protocols ostane samo ospf 1. S show running-config | include ip ospf preveri še vmesnike: ukaz ip ospf 10 area … proces znova ustvari.',
 zak:'Drugačna številka je drug proces, zato novi router ospf 1 starega ne zamenja. Oba tečeta hkrati.',
 nev:'no router ospf 1 izbriše celoten OSPF. Prej shrani izpis show running-config | section ospf, da ga lahko vpišeš nazaj.'});
D('ospfv3-rid','DSW-01','Enako pri OSPFv3 (IPv6): nov router ID ne prime.',
 'OSPFv3 proces 1 na DSW-01 ima router ID 10.255.0.9. Nastavi 10.255.0.1, uveljavi ga in preveri proces OSPFv3.',{
 dod:['ipv6 router ospf 1','router-id 10.255.0.9','interface Vlan110','ipv6 ospf 1 area 0'],sos:{'DSW-02':['ipv6 router ospf 1','router-id 10.255.0.2','interface Vlan110','ipv6 ospf 1 area 0']},
 kor:K('DSW-01',['c','Odpri proces OSPFv3 številka 1.','ipv6 router ospf 1'],['r6','Nastavi router ID 10.255.0.1.','router-id 10.255.0.1'],['#','Znova zaženi procese OSPF za IPv6.',['clear ipv6 ospf process','clear ipv6 ospf 1 process','clear ospfv3 process','clear ospfv3 1 process']],['#','Preveri proces OSPF za IPv6.','show ipv6 ospf']),
 kaj:'Znova zažene OSPF za IPv6. Proces za IPv4 ostane pri miru, ker je ločen.',
 pade:'Sosedstva in poti OSPFv3; IPv4 dela naprej.',
 gled:'Prva vrstica show ipv6 ospf mora kazati ID 10.255.0.1.',
 zak:'Tudi OSPFv3 uporablja router ID v obliki naslova IPv4. Če naprava nima nobenega naslova IPv4, ga moraš nastaviti ročno, sicer se proces ne zažene.'});
D('eigrp-rid','RTR-BR-01','EIGRP ima enak router ID kot druga naprava, zunanje poti manjkajo.',
 'EIGRP WAN (AS 100) na RTR-BR-01 ima router ID 10.255.0.22, ki pripada RTR-BR-02. Nastavi 10.255.0.21 in preveri tabelo topologije EIGRP.',{
 dod:['router eigrp WAN','address-family ipv4 unicast autonomous-system 100','eigrp router-id 10.255.0.22'],
 kor:K('RTR-BR-01',['c','Odpri proces EIGRP z imenom WAN.','router eigrp WAN'],['r','Odpri IPv4 za AS 100.',['address-family ipv4 unicast autonomous-system 100','address-family ipv4 autonomous-system 100']],['af','Nastavi router ID 10.255.0.21.','eigrp router-id 10.255.0.21'],['#','Preveri router ID v tabeli topologije EIGRP.','show ip eigrp topology']),
 kaj:'Nov router ID pri EIGRP velja takoj. Naprava sama za hip prekine sosedstva, zato clear ni potreben.',
 pade:'Sosedstva EIGRP za nekaj sekund.',
 gled:'V prvi vrstici show ip eigrp topology piše AS(100)/ID(10.255.0.21).',
 zak:'Naprava zavrže zunanje poti (D EX), ki nosijo njen lastni router ID, ker misli, da jih je oglasila sama. Notranje poti pri tem delajo, zato je napako težko opaziti.'});
D('eigrp-as','RTR-BR-01','EIGRP ima napačno številko AS in zato nobenega soseda.',
 'EIGRP WAN na RTR-BR-01 teče v AS 10 namesto v AS 100. Odstrani napačno družino naslovov in nastavi AS 100 z omrežji 172.16.11.0/30, 172.16.21.0/30 in 10.10.100.0/24 (z wildcard masko). Preveri sosede.',{
 zam:['autonomous-system 100','autonomous-system 10'],
 kor:K('RTR-BR-01',['c','Odpri proces EIGRP z imenom WAN.','router eigrp WAN'],['r','Odstrani IPv4 za AS 10.',['no address-family ipv4 unicast autonomous-system 10','no address-family ipv4 autonomous-system 10']],['r','Odpri IPv4 za AS 100.',['address-family ipv4 unicast autonomous-system 100','address-family ipv4 autonomous-system 100']],
  ['af','Vključi omrežje 172.16.11.0/30 (wildcard maska).','network 172.16.11.0 0.0.0.3'],['af','Vključi omrežje 172.16.21.0/30 (wildcard maska).','network 172.16.21.0 0.0.0.3'],['af','Vključi omrežje 10.10.100.0/24 (wildcard maska).','network 10.10.100.0 0.0.0.255'],['#','Preveri sosede EIGRP.','show ip eigrp neighbors']),
 kaj:'Številke AS ne moreš popraviti, lahko jo samo izbrišeš in vpišeš znova. Pri klasičnem zapisu je to no router eigrp 10 in nato router eigrp 100.',
 pade:'Vsi sosedi in poti starega AS ter vsi ukazi pod njim (network, passive-interface, summary-address) – vpiši jih znova.',
 gled:'V izpisu mora pisati AS(100) in v tabeli morata biti RTR-HQ-01 in RTR-HQ-02.',
 zak:'EIGRP se poveže samo s sosedi, ki imajo enako številko AS. Druga številka je drug proces.'});
D('eigrp-sosedi','RTR-HQ-01','EIGRP drži stare podatke ali želiš preveriti, ali se sosedstva vzpostavijo znova.',
 'Na RTR-HQ-01 prekini sosedstva EIGRP, da se vzpostavijo na novo, nato preveri, koliko časa trajajo.',{
 kor:K('RTR-HQ-01',['#','Ponastavi vsa sosedstva EIGRP.',['clear ip eigrp neighbors','clear ip eigrp 100 neighbors']],['#','Preveri sosede EIGRP.','show ip eigrp neighbors']),
 kaj:'Pozabi vse sosede in jih najde znova. Samo enega ponastaviš z naslovom ali vmesnikom: clear ip eigrp neighbors 172.16.11.2. Z besedo soft na koncu se samo znova izmenjajo poti, sosedstvo ostane.',
 pade:'Poti EIGRP za nekaj sekund; s soft nič.',
 gled:'Stolpec Uptime se začne znova. Če soseda ni nazaj, napaka ni v starem stanju: preveri AS, omrežja, avtentikacijo in passive-interface.',
 zak:'Nastavitve EIGRP praviloma veljajo takoj, zato je clear namenjen preverjanju, ne uveljavljanju.'});
D('bgp-soft','RTR-HQ-01','Pri BGP je spremenjen filter (prefix-list, route-map), oglašene poti pa so še stare.',
 'Na RTR-HQ-01 (AS 65001) manjka filter proti ponudniku 203.0.113.1. Dodaj prefix-list JAVNI za odhodne poti in jih pošlji znova, seja naj pri tem ostane vzpostavljena. Preveri povzetek BGP.',{ist:1,
 mut:[['router bgp 65001','neighbor 203.0.113.1 prefix-list JAVNI out',null]],
 kor:K('RTR-HQ-01',['c','Odpri BGP za AS 65001.','router bgp 65001'],['r','Za soseda 203.0.113.1 dodaj odhodni prefix-list JAVNI.','neighbor 203.0.113.1 prefix-list JAVNI out'],['#','Sosedu 203.0.113.1 znova pošlji poti brez prekinitve seje.',['clear ip bgp 203.0.113.1 soft out','clear ip bgp 203.0.113.1 out','clear ip bgp 203.0.113.1 soft','clear ip bgp * soft out','clear ip bgp * out','clear ip bgp * soft']],['#','Preveri povzetek BGP.','show ip bgp summary']),
 kaj:'Znova uporabi filtre in pošlje (out) ali znova zahteva (in) poti. Brez out in in naredi oboje.',
 pade:'Nič. Seja ostane vzpostavljena.',
 gled:'Stolpec Up/Down teče naprej (seja ni padla). Kaj oglašaš, pokaže show ip bgp neighbors 203.0.113.1 advertised-routes.',
 zak:'BGP filter uporabi samo takrat, ko pot pošlje ali prejme. Že poslanih poti sam ne popravi takoj.'});
D('bgp-hard','RTR-HQ-01','Seja BGP je obtičala ali želiš, da se vzpostavi povsem na novo.',
 'Na RTR-HQ-01 na novo vzpostavi samo sejo BGP s ponudnikom 203.0.113.1 in preveri povzetek BGP.',{
 kor:K('RTR-HQ-01',['#','Prekini in na novo vzpostavi sejo BGP s sosedom 203.0.113.1.',['clear ip bgp 203.0.113.1','clear ip bgp 64496']],['#','Preveri povzetek BGP.','show ip bgp summary']),
 kaj:'Zapre povezavo TCP s sosedom in jo odpre znova. Izmenjajo se vse poti.',
 pade:'Vse poti od tega soseda, torej internet, dokler se seja ne vrne (od nekaj sekund do minute).',
 gled:'Up/Down se začne znova, State/PfxRcd mora biti številka. Če piše Idle ali Active, seje ni: preveri naslov, AS in update-source.',
 zak:'Za filtre zadošča soft. Trdi reset potrebuješ, ko seja obtiči ali ko spremeniš nekaj, kar se dogovori ob vzpostavitvi.',
 nev:'clear ip bgp * prekine vse seje hkrati. Ponastavi raje samo enega soseda.'});
D('bgp-as','RTR-HQ-01','BGP je nastavljen z napačno lastno številko AS.',
 'Na RTR-HQ-01 teče BGP z AS 65010, pravilna je 65001. Izbriši ga in nastavi znova: router ID 10.255.0.11, sosed 203.0.113.1 v AS 64496, oglašaj 198.51.100.0/29. Preveri povzetek BGP.',{
 zam:['router bgp 65001','router bgp 65010'],
 kor:K('RTR-HQ-01',['c','Izbriši BGP z AS 65010.','no router bgp 65010'],['c','Odpri BGP z AS 65001.','router bgp 65001'],['r','Nastavi router ID 10.255.0.11.','bgp router-id 10.255.0.11'],['r','Dodaj soseda 203.0.113.1 v AS 64496.','neighbor 203.0.113.1 remote-as 64496'],['r','Oglašaj omrežje 198.51.100.0/29.','network 198.51.100.0 mask 255.255.255.248'],['#','Preveri povzetek BGP.','show ip bgp summary']),
 kaj:'Izbriše celoten BGP z vsemi sosedi in omrežji, nato ga začneš znova s pravo številko.',
 pade:'Vse seje BGP in vse poti B.',
 gled:'V prvi vrstici piše local AS number 65001, pri sosedu pa je v stolpcu State/PfxRcd številka.',
 zak:'Naprava ima lahko samo en BGP. Dokler teče stari, router bgp 65001 zavrne s sporočilom BGP is already running.',
 nev:'no router bgp izbriše vse sosede in omrežja brez vprašanja. Prej shrani izpis show running-config | section bgp.'});
D('pot','RTR-BR-01','Promet v centralo gre k ponudniku namesto po tunelu: ostala je stara statična pot.',
 'Na RTR-BR-01 je ostala statična pot do 10.1.10.0/24 prek ponudnika 203.0.113.9. Odstrani jo, da velja pot iz EIGRP, in preveri pot do 10.1.10.0.',{
 dod:['ip route 10.1.10.0 255.255.255.0 203.0.113.9'],
 kor:K('RTR-BR-01',['c','Odstrani statično pot do 10.1.10.0/24 prek 203.0.113.9.','no ip route 10.1.10.0 255.255.255.0 203.0.113.9'],['#','Preveri, po kateri poti gre promet do 10.1.10.0.','show ip route 10.1.10.0']),
 kaj:'no pred celim ukazom odstrani točno to pot.',
 pade:'Samo promet, ki je šel po tej poti.',
 gled:'Known via mora biti eigrp 100, naslednji skok pa naslov na drugi strani tunela (172.16.11.1). Vse statične poti pokaže show ip route static.',
 zak:'Statična pot ima administrativno razdaljo 1, EIGRP 90, zato statična vedno zmaga. Nov ip route stare poti ne zamenja, ampak doda drugo: če naslov popraviš brez no, se promet deli med obe.'});
D('tabela','RTR-HQ-01','Želiš, da naprava usmerjevalno tabelo sestavi na novo.',
 'Na RTR-HQ-01 izbriši usmerjevalno tabelo, da se sestavi na novo, in jo preveri.',{
 kor:K('RTR-HQ-01',['#','Izbriši vse poti iz usmerjevalne tabele.','clear ip route *'],['#','Preveri usmerjevalno tabelo.','show ip route']),
 kaj:'Izprazni usmerjevalno tabelo, protokoli in vmesniki pa vanjo takoj vpišejo poti znova. Samo eno pot osvežiš s clear ip route 10.1.10.0.',
 pade:'Promet za trenutek. Sosedstva OSPF, EIGRP in BGP ostanejo.',
 gled:'Čas ob poteh O in D se začne znova. Pot, ki je ni nazaj, protokol nima: napako išči pri njem.',
 zak:'Napačne poti s tem ne popraviš, ker se vrne iz istega vira. Namenjeno je preverjanju.'});

/* ---------- NAT, DHCP, ARP ---------- */
t=P[1];
D('nat','RTR-HQ-01','Pravila NAT ne moreš odstraniti ali pa po popravku še veljajo stari prevodi.',
 'Na RTR-HQ-01 pravilo NAT uporablja seznam 20 namesto NAT-LAN. Izprazni prevode, odstrani staro pravilo (vmesnik GigabitEthernet0/1/0, overload) in dodaj pravilno. Preveri statistiko NAT.',{
 mut:[['','ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload','ip nat inside source list 20 interface GigabitEthernet0/1/0 overload']],
 kor:K('RTR-HQ-01',['#','Izbriši vse dinamične prevode NAT.','clear ip nat translation *'],['c','Odstrani pravilo NAT s seznamom 20 čez GigabitEthernet0/1/0 z overload.','no ip nat inside source list 20 interface GigabitEthernet0/1/0 overload'],['c','Dodaj pravilo NAT s seznamom NAT-LAN čez GigabitEthernet0/1/0 z overload.','ip nat inside source list NAT-LAN interface GigabitEthernet0/1/0 overload'],['#','Preveri statistiko NAT.','show ip nat statistics']),
 kaj:'Izbriše vse dinamične prevode. Statični (ip nat inside source static) ostanejo, ker so v konfiguraciji.',
 pade:'Vse odprte povezave uporabnikov v internet; vzpostavijo se znova.',
 gled:'V show ip nat statistics mora biti pravilo z access-list NAT-LAN. Nove prevode po pingu pokaže show ip nat translations.',
 zak:'Obstoječ prevod velja, dokler ne poteče (TCP privzeto 24 ur), tudi če pravilo spremeniš. Pravila v uporabi naprava ne odstrani brez vprašanja. Če se prevodi sproti vračajo, na vmesniku za hip izklopi ip nat inside.'});
D('dhcp-naslov','RTR-BR-01','Računalnik je dobil naslov DHCP, ki ga ne sme imeti.',
 'Na RTR-BR-01 izbriši najem DHCP za naslov 10.10.100.11 in preveri, kateri najemi so ostali.',{
 kor:K('RTR-BR-01',['#','Izbriši najem DHCP za naslov 10.10.100.11.','clear ip dhcp binding 10.10.100.11'],['#','Preveri najeme DHCP.','show ip dhcp binding']),
 kaj:'Strežnik pozabi, komu je dal naslov. Vse najeme izbriše clear ip dhcp binding *.',
 pade:'Na računalniku nič: naslov uporablja naprej, dokler ga ne zahteva znova.',
 gled:'Vrstice z 10.10.100.11 ni več. Na računalniku nato poženi ipconfig /release in ipconfig /renew.',
 zak:'Strežnik odjemalca ne obvesti. Če računalnika ne osvežiš, lahko isti naslov dobi še kdo drug in nastane konflikt.'});
D('dhcp-konflikt','RTR-BR-01','Strežnik DHCP naslova ne dodeli več, ker ga ima zapisanega kot konflikt.',
 'Na RTR-BR-01 je 10.10.100.12 med konflikti DHCP, naprava s tem naslovom pa je odstranjena. Izbriši vse konflikte in preveri seznam.',{
 iz:{'show ip dhcp conflict':['IP address        Detection method   Detection time          VRF\n10.10.100.12      Ping               Dec 25 2026 09:14 AM',null,/^clear ip dhcp conflict/]},
 kor:K('RTR-BR-01',['#','Izbriši vse zapisane konflikte DHCP.',['clear ip dhcp conflict *','clear ip dhcp conflict 10.10.100.12']],['#','Preveri konflikte DHCP.','show ip dhcp conflict']),
 kaj:'Izprazni seznam naslovov, ki jih strežnik ne deli, ker so se oglasili na ping ali jih je zavrnil odjemalec.',
 pade:'Nič.',gled:'Pod naslovno vrstico ne sme biti nobenega naslova.',
 zak:'Naslov ostane na seznamu, dokler ga ne izbrišeš ročno, tudi če konflikta ni več. Najprej poišči napravo, ki naslov uporablja, sicer se bo vrnil.'});
D('dhcp-izjeme','RTR-BR-01','Pri ip dhcp excluded-address je tipkarska napaka, zato strežnik deli rezervirane naslove.',
 'Na RTR-BR-01 so iz DHCP izločeni naslovi 10.10.10.1–10.10.10.10 namesto 10.10.100.1–10.10.100.10. Popravi, izbriši vse najeme in jih preveri.',{
 mut:[['','ip dhcp excluded-address 10.10.100.1 10.10.100.10','ip dhcp excluded-address 10.10.10.1 10.10.10.10']],
 kor:K('RTR-BR-01',['c','Odstrani napačno izjemo 10.10.10.1–10.10.10.10.','no ip dhcp excluded-address 10.10.10.1 10.10.10.10'],['c','Iz DHCP izloči naslove 10.10.100.1–10.10.100.10.','ip dhcp excluded-address 10.10.100.1 10.10.100.10'],['#','Izbriši vse najeme DHCP.','clear ip dhcp binding *'],['#','Preveri najeme DHCP.','show ip dhcp binding']),
 kaj:'Nova izjema velja za naslednje najeme, clear pa počisti že dane napačne.',
 pade:'Nič takoj; računalniki dobijo nov naslov ob naslednji zahtevi.',
 gled:'V seznamu ni več naslovov od .1 do .10. Izjeme preveri s show running-config | include excluded.',
 zak:'Vsak ip dhcp excluded-address je svoja vrstica: novi ukaz stare ne zamenja. Že oddanih naslovov izjema ne prekliče.'});
D('arp','DSW-01','Naprava je zamenjana, naslov IP pa je isti in ping do nje ne gre.',
 'Na DSW-01 izprazni celoten predpomnilnik ARP in ga preveri.',{
 kor:K('DSW-01',['#','Izprazni predpomnilnik ARP.','clear arp-cache'],['#','Preveri tabelo ARP.',['show ip arp','show arp']]),
 kaj:'Pozabi, kateri naslov MAC pripada kateremu naslovu IP, in vpraša znova. Samo en naslov osvežiš s clear ip arp 10.1.10.21, pri IPv6 je to clear ipv6 neighbors.',
 pade:'Nič opaznega; naslovi se naučijo sproti.',
 gled:'Ostanejo vrstice z − v stolpcu Age (lastni naslovi naprave). Druge se vrnejo ob prvem prometu z novim MAC.',
 zak:'Cisco zapis ARP hrani 4 ure. Nova naprava z istim IP ima drug MAC, zato gredo okvirji do takrat na staro.'});

/* ---------- stikala ---------- */
t=P[2];
D('mac','ASW-02','Računalnik je prestavljen na druga vrata, promet pa gre še na stara.',
 'Na ASW-02 izbriši vse naučene naslove MAC in preveri tabelo naslovov MAC.',{
 kor:K('ASW-02',['#','Izbriši vse dinamične naslove MAC.','clear mac address-table dynamic'],['#','Preveri tabelo naslovov MAC.','show mac address-table']),
 kaj:'Stikalo pozabi naučene naslove. Omejiš ga lahko na vrata ali VLAN: clear mac address-table dynamic interface GigabitEthernet1/0/10.',
 pade:'Nič; okvirje za neznane naslove stikalo nekaj časa pošilja na vsa vrata v VLAN-u.',
 gled:'Vrstic DYNAMIC ni, dokler ni novega prometa. STATIC ostanejo – pri port-security so to zavarovani naslovi.',
 zak:'Naučen naslov poteče šele po 5 minutah brez prometa.'});
D('port-security','ASW-02','Port-security je ugasnil vrata, ker je na njih nov računalnik.',
 'Vrata GigabitEthernet1/0/10 na ASW-02 je ugasnil port-security. Pozabi naučene naslove na teh vratih, vrata ugasni in znova prižgi. Preveri port-security na teh vratih.',{
 mut:[['interface gigabitethernet1/0/10',null,'%err-disabled']],
 kor:K('ASW-02',['#','Izbriši naučene zavarovane naslove na GigabitEthernet1/0/10.',['clear port-security dynamic interface GigabitEthernet1/0/10','clear port-security all interface GigabitEthernet1/0/10','clear port-security sticky interface GigabitEthernet1/0/10','clear port-security dynamic','clear port-security all']],['c','Odpri vmesnik GigabitEthernet1/0/10.','interface GigabitEthernet1/0/10'],['i','Ugasni vrata.','shutdown'],['i','Prižgi vrata.','no shutdown'],['#','Preveri port-security na GigabitEthernet1/0/10.','show port-security interface GigabitEthernet1/0/10']),
 kaj:'clear port-security pozabi stari računalnik, shutdown in no shutdown pa vrata vrneta iz stanja err-disabled.',
 pade:'Samo ta vrata, ki tako ali tako ne delajo.',
 gled:'Port Status mora biti Secure-up (prej Secure-shutdown).',
 zak:'Vrata v err-disabled sam no shutdown ne prižge, ker niso ugasnjena z ukazom shutdown. Pri sticky je naslov tudi v konfiguraciji, zato brez clear stari računalnik ostane edini dovoljeni.'});
D('err-disabled','ASW-02','Vrata so v stanju err-disabled (port-security, BPDU guard, storm-control …).',
 'Na ASW-02 so vrata GigabitEthernet1/0/11 err-disabled, vzrok je že odpravljen. Oživi vrata in preveri, ali je še kaj v tem stanju.',{
 mut:[['interface gigabitethernet1/0/11',null,'%err-disabled']],
 kor:K('ASW-02',['c','Odpri vmesnik GigabitEthernet1/0/11.','interface GigabitEthernet1/0/11'],['i','Ugasni vrata.','shutdown'],['i','Prižgi vrata.','no shutdown'],['#','Preveri, katera vrata so err-disabled.','show interfaces status err-disabled']),
 kaj:'Ročno izbriše stanje napake in vrata zažene znova.',pade:'Samo ta vrata.',
 gled:'Seznam mora biti prazen. Vzrok pred popravkom piše v stolpcu Reason.',
 zak:'Najprej odpravi vzrok (odstrani tuje stikalo, popravi zanko), sicer vrata takoj spet ugasnejo. Samodejno oživljanje vklopi errdisable recovery cause bpduguard. Ukaz clear errdisable interface … vlan velja samo za posamezen VLAN na vratih.'});
D('snooping','ASW-02','V tabeli DHCP snooping so stari ali napačni zapisi.',
 'Na ASW-02 izprazni tabelo DHCP snooping in jo preveri.',{
 kor:K('ASW-02',['#','Izbriši vse zapise DHCP snooping.','clear ip dhcp snooping binding *'],['#','Preveri tabelo DHCP snooping.','show ip dhcp snooping binding']),
 kaj:'Stikalo pozabi, kateri računalnik ima kateri naslov na katerih vratih.',
 pade:'Promet vseh računalnikov v VLAN-ih, kjer sta vklopljena ip arp inspection ali ip verify source, dokler ne dobijo naslova znova.',
 gled:'Total number of bindings: 0. Po ipconfig /renew na računalniku se zapis vrne.',
 zak:'Tabela se polni samo iz sporočil DHCP. Računalnik, ki naslov že ima, se vanjo ne vpiše sam.',
 nev:'Z vklopljenim DAI (ip arp inspection) s tem odrežeš vse uporabnike. Raje izbriši samo en zapis: clear ip dhcp snooping binding interface GigabitEthernet1/0/10.'});
D('etherchannel','ASW-02','EtherChannel se ne združi: na eni strani je napačen način ali številka.',
 'Na ASW-02 sta vrata GigabitEthernet1/0/23–24 v skupini 10 z načinom on, na ASW-03 pa teče LACP. Vrata ugasni, odstrani skupino, nastavi skupino 10 z načinom active in vrata prižgi. Preveri EtherChannel.',{
 mut:[['interface range gigabitethernet1/0/23-24','channel-group 10 mode active','channel-group 10 mode on']],
 kor:K('ASW-02',['c','Odpri vmesnika GigabitEthernet1/0/23 in 24 hkrati.','interface range GigabitEthernet1/0/23-24'],['ir','Ugasni vrata.','shutdown'],['ir','Odstrani vrata iz skupine.','no channel-group'],['ir','Dodaj vrata v skupino 10 z LACP v načinu active.','channel-group 10 mode active'],['ir','Prižgi vrata.','no shutdown'],['#','Preveri stanje EtherChannel.','show etherchannel summary']),
 kaj:'Vrata zapustijo skupino in se vanjo vrnejo s pravim načinom. Pri napačni številki izbriši še odvečni no interface Port-channel 11.',
 pade:'Povezava med stikaloma, dokler se skupina ne sestavi znova.',
 gled:'Po10 mora imeti oznako SU, vrata pa P. Oznake s, I ali D pomenijo, da vrata niso združena.',
 zak:'Načina na vratih, ki so že v skupini, naprava ne zamenja, če se ne ujema z ostalimi vrati skupine. Ugasnjena vrata preprečijo, da bi med popravljanjem nastala zanka ali err-disabled.'});
D('vlan','DSW-01','V bazi je odvečen VLAN.',
 'Na DSW-01 izbriši VLAN 150, ki je nastal po pomoti, in preveri seznam VLAN-ov.',{
 dod:['vlan 150','name NAPAKA'],
 kor:K('DSW-01',['c','Izbriši VLAN 150.','no vlan 150'],['#','Preveri seznam VLAN-ov.','show vlan brief']),
 kaj:'Izbriše VLAN iz baze; strežnik VTP izbris pošlje tudi vsem odjemalcem v domeni.',
 pade:'Vsa vrata, ki so v tem VLAN-u: ostanejo v njem, a ne delajo, dokler VLAN-a ne ustvariš znova ali vrat ne prestaviš.',
 gled:'VLAN 150 ni več na seznamu. Vrata brez obstoječega VLAN-a manjkajo v izpisu – to je znak, da je izbrisanega preveč.',
 zak:'VLAN-i so shranjeni v datoteki vlan.dat, ne v startup-config, zato jih write erase ne izbriše.',
 nev:'Na strežniku VTP no vlan izbriše VLAN na vseh stikalih hkrati.'});
D('vtp','ASW-03','Rabljeno stikalo z višjo revizijo VTP bi ob priklopu prepisalo VLAN-e v omrežju.',
 'Na ASW-03 pred priklopom v omrežje ponastavi številko revizije VTP: domeno začasno spremeni v ZACASNA in nato nazaj v skills. Preveri stanje VTP.',{ist:1,
 kor:K('ASW-03',['c','Začasno spremeni domeno VTP v ZACASNA.','vtp domain ZACASNA'],['c','Vrni domeno VTP skills.','vtp domain skills'],['#','Preveri stanje VTP.','show vtp status']),
 kaj:'Zamenjava imena domene postavi številko revizije na 0, nato vrneš pravo ime. Pri VTP 1 in 2 enako naredi prehod v način transparent in nazaj.',
 pade:'Nič, če stikalo še ni priključeno.',
 gled:'Pred priklopom mora biti Configuration Revision 0; po priklopu stikalo prevzame številko domene. VTP Domain Name mora biti natanko skills (velike in male črke štejejo).',
 zak:'VTP različice 1 in 2 verjame stikalu z najvišjo revizijo, tudi če je to stara oprema z drugimi VLAN-i. Pri različici 3 VLAN-e spreminja samo primarni strežnik (vtp primary).',
 nev:'Če stikalo z višjo revizijo v isti domeni najprej priključiš, lahko izgubiš VLAN-e na vseh stikalih.'});
D('stp','DSW-01','Povezava med stikali po zamenjavi soseda ostane v starem načinu STP.',
 'Na DSW-01 zahtevaj, da vrata znova ugotovijo različico STP soseda, in preveri povzetek STP.',{ist:1,
 kor:K('DSW-01',['#','Znova zaženi zaznavanje različice STP na vseh vratih.','clear spanning-tree detected-protocols'],['#','Preveri povzetek STP.','show spanning-tree summary']),
 kaj:'Vrata znova preverijo, ali sosed govori RSTP ali MST, in nehajo uporabljati stari STP (802.1D).',
 pade:'Nič opaznega.',
 gled:'V show spanning-tree mst pri vratih ne sme več pisati Peer(STP).',
 zak:'Ko vrata enkrat slišijo stari STP, ostanejo v njem, tudi ko staro stikalo odstraniš. Topologije STP s tem ne spremeniš: korensko stikalo določa prioriteta.'});

/* ---------- HSRP in tuneli ---------- */
t=P[3];
D('hsrp','DSW-01','HSRP ima odvečno ali napačno številko skupine.',
 'Na DSW-01 je na Vlan110 poleg prave skupine HSRP 110 še skupina 11. Odstrani skupino 11 in preveri HSRP.',{
 dod:['interface Vlan110','standby 11 ip 10.1.10.254','standby 11 priority 120'],
 kor:K('DSW-01',['c','Odpri vmesnik Vlan110.','interface Vlan110'],['i','Odstrani vse nastavitve skupine HSRP 11.','no standby 11'],['#','Preveri kratek pregled HSRP.','show standby brief']),
 kaj:'Odstrani vse nastavitve te skupine z vmesnika.',
 pade:'Navidezni naslov skupine 11; skupina 110 dela naprej.',
 gled:'Na Vl110 ostane samo skupina 110, na eni napravi Active, na drugi Standby.',
 zak:'Ukaza clear za HSRP ni. Če pravi usmerjevalnik po popravku prioritete ne prevzame vloge Active, manjka preempt; za enkraten prevzem na trenutno aktivni napravi vmesnik ugasni in prižgi.'});
D('tunel','RTR-HQ-01','Na napravi je odvečen tunel.',
 'Na RTR-HQ-01 izbriši tunel 3, ki ni v načrtu, in preveri kratek seznam vmesnikov.',{
 dod:['interface Tunnel3','ip address 172.16.13.1 255.255.255.252'],
 kor:K('RTR-HQ-01',['c','Izbriši vmesnik Tunnel3.','no interface Tunnel3'],['#','Preveri kratek seznam vmesnikov.','show ip interface brief']),
 kaj:'Izbriše navidezni vmesnik z vsemi nastavitvami. Enako deluje za Loopback, Vlan in Port-channel.',
 pade:'Vse, kar teče čez ta tunel (sosedstva, poti).',
 gled:'Tunnel3 ni več na seznamu.',
 zak:'Fizičnega vmesnika (GigabitEthernet) ne moreš izbrisati, lahko ga samo počistiš z default interface.'});
D('ipsec','RTR-BR-01','Ključ IPsec je popravljen, tunel pa še vedno ne dela.',
 'Na RTR-BR-01 je v obroču IKEv2_KEYRING pri sosedu ANY napačen ključ. Nastavi Skills@2027, izbriši seje IPsec, da se tunela vzpostavita znova, in preveri seje.',{
 mut:[['crypto ikev2 keyring ikev2_keyring>peer any','pre-shared-key Skills@2027','pre-shared-key Skills2027']],
 kor:K('RTR-BR-01',['c','Odpri obroč ključev IKEv2_KEYRING.','crypto ikev2 keyring IKEv2_KEYRING'],['k','Odpri soseda ANY.','peer ANY'],['kp','Nastavi skupni ključ Skills@2027.','pre-shared-key Skills@2027'],['#','Izbriši vse seje IKE in IPsec.',['clear crypto session','clear crypto ikev2 sa']],['#','Preveri seje IPsec.','show crypto session']),
 kaj:'clear crypto session izbriše povezave IKEv2 in IPsec skupaj, zato se naprava s sosedom dogovori na novo. Ločeno jih izbrišeta clear crypto ikev2 sa in clear crypto sa.',
 pade:'Vsi tuneli IPsec za nekaj sekund, z njimi tudi EIGRP čeznje. Samo enega ponastaviš s clear crypto session remote 203.0.113.2.',
 gled:'Session status mora biti UP-ACTIVE. V show crypto ipsec sa morata naraščati encaps in decaps.',
 zak:'Že vzpostavljena povezava uporablja stare nastavitve, dokler ne poteče (IKEv2 privzeto 24 ur). Nov ključ ali algoritem se uporabi šele pri novem dogovoru.'});

/* ---------- dostop ---------- */
t=P[4];
D('ssh-kljuc','RTR-HQ-01','SSH ne dela: ključ RSA je prekratek ali narejen za staro ime naprave.',
 'Na RTR-HQ-01 izbriši vse ključe RSA in ustvari nov ključ dolžine 2048 bitov. Preveri stanje SSH.',{ist:1,
 kor:K('RTR-HQ-01',['c','Izbriši vse ključe RSA.','crypto key zeroize rsa'],['c','Ustvari ključ RSA dolžine 2048 bitov.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048']],['#','Preveri stanje SSH.','show ip ssh']),
 kaj:'Izbriše ključe naprave. Brez ključa se SSH izklopi, z novim se spet vklopi.',
 pade:'SSH do naprave, dokler ne ustvariš novega ključa.',
 gled:'SSH Enabled - version 2.0. Ključ in njegovo ime pokaže show crypto key mypubkey rsa.',
 zak:'Ključ dobi ime po hostname in ip domain name v trenutku, ko nastane. Odjemalec SSH bo ob novem ključu opozoril, da se je naprava spremenila – na Linuxu stari zapis odstraniš z ssh-keygen -R naslov.',
 nev:'Naredi to s konzole. Z zeroize izgubiš tudi potrdila (certifikate), narejena s temi ključi.'});
D('vty','RTR-HQ-01','Na napravo se ne moreš prijaviti, ker so vse linije vty zasedene.',
 'Na RTR-HQ-01 je na liniji vty 0 obtičala seja uporabnika urgent. Prekini jo in preveri prijavljene uporabnike.',{
 iz:{'show users':['    Line       User       Host(s)              Idle       Location\n*  0 con 0     netadmin   idle                 00:00:00\n   2 vty 0     urgent     idle                 01:12:40   10.1.30.50\n\n  Interface    User               Mode         Idle     Peer Address',null,/^clear line/]},
 kor:K('RTR-HQ-01',['#','Prekini sejo na liniji vty 0.',['clear line vty 0','clear line 2']],['#','Preveri prijavljene uporabnike.','show users']),
 kaj:'Prekine sejo na tej liniji. Številko vidiš v stolpcu Line izpisa show users.',
 pade:'Samo ta seja; neshranjene spremembe uporabnika ostanejo v running-config.',
 gled:'Vrstice vty 0 ni več. Zvezdica označuje tvojo sejo – te ne prekinjaj.',
 zak:'Zaprto okno terminala seje ne konča vedno. Da se to ne ponavlja, na linijah nastavi exec-timeout.'});
D('zaklenjen','RTR-HQ-01','Lokalni uporabnik je zaklenjen zaradi preveč napačnih gesel.',
 'Na RTR-HQ-01 je zaklenjen uporabnik urgent. Odkleni samo njega in preveri zaklenjene uporabnike.',{
 iz:{'show aaa local user lockout':['            Local-user         Lock time\n            urgent             10:02:11 CET Fri Dec 25 2026',null,/^clear aaa local user lockout/]},
 kor:K('RTR-HQ-01',['#','Odkleni uporabnika urgent.',['clear aaa local user lockout username urgent','clear aaa local user lockout all']],['#','Preveri zaklenjene uporabnike.','show aaa local user lockout']),
 kaj:'Odklene uporabnika. Vse hkrati odklene clear aaa local user lockout all.',pade:'Nič.',
 gled:'Uporabnika urgent ni več na seznamu.',
 zak:'Zaklepanje vklopi aaa local authentication attempts max-fail. Uporabnik ostane zaklenjen, dokler ga ne odklene skrbnik. Uporabnika s pravicami 15 to ne zaklene. Ukaz login block-for je nekaj drugega: za določen čas zavrne vse prijave in mine sam.'});

/* ---------- konfiguracija in cela naprava ---------- */
t=P[5];
D('vmesnik','ASW-02','Na vmesniku je preveč napačnih nastavitev za brisanje eno po eno.',
 'Na ASW-02 vrni vmesnik GigabitEthernet1/0/12 na tovarniške nastavitve z enim ukazom in preveri njegovo konfiguracijo.',{
 kor:K('ASW-02',['c','Vrni GigabitEthernet1/0/12 na privzete nastavitve.','default interface GigabitEthernet1/0/12'],['#','Preveri konfiguracijo vmesnika GigabitEthernet1/0/12.','show running-config interface GigabitEthernet1/0/12']),
 kaj:'Z vmesnika izbriše vse ukaze. Za več vmesnikov: default interface range GigabitEthernet1/0/12-13.',
 pade:'Vse, kar teče čez ta vmesnik.',
 gled:'Pod interface ni nobenega ukaza več.',
 zak:'Hitreje in zanesljiveje kot no pred vsakim ukazom, ker ničesar ne spregledaš.',
 nev:'Izgubiš tudi pravilne nastavitve (VLAN, naslov, trunk). Na oddaljeni napravi ne ponastavi vmesnika, čez katerega teče tvoja prijava.'});
D('blok','RTR-BR-01','Cel blok (bazen DHCP, seznam ACL, usmerjevalni proces) je napačen.',
 'Na RTR-BR-01 izbriši odvečni bazen DHCP z imenom TEST in preveri bazene DHCP.',{
 dod:['ip dhcp pool TEST','network 10.10.99.0 255.255.255.0','default-router 10.10.99.1'],
 kor:K('RTR-BR-01',['c','Izbriši bazen DHCP TEST.','no ip dhcp pool TEST'],['#','Preveri bazene DHCP.','show ip dhcp pool']),
 kaj:'no pred ukazom, ki odpre blok, izbriše cel blok z vsem, kar je v njem.',
 pade:'Vse, kar uporablja ta blok.',
 gled:'Bazena TEST ni več, PE-100 je ostal.',
 zak:'Enako deluje no ip access-list extended IME, no route-map IME, no class-map IME, no router eigrp IME in no interface Tunnel3. Bloka, ki je v uporabi, naprava včasih ne pusti izbrisati: najprej ga odstrani tam, kjer se uporablja.'});
D('acl','RTR-HQ-01','V seznamu ACL je ena vrstica napačna ali na napačnem mestu.',
 'V razširjenem ACL STREZNIK na RTR-HQ-01 vrstica 20 dovoli ves promet pred prepovedjo telneta. Izbriši samo vrstico 20 in dovoljenje za ves promet IP dodaj kot vrstico 40. Preveri sezname ACL.',{
 dod:['ip access-list extended STREZNIK','10 permit tcp any host 10.1.30.50 eq 443','20 permit ip any any','30 deny tcp any host 10.1.30.50 eq 23'],
 kor:K('RTR-HQ-01',['c','Odpri razširjeni ACL STREZNIK.','ip access-list extended STREZNIK'],['e','Izbriši vrstico 20.','no 20'],['e','Kot vrstico 40 dovoli ves promet IP.','40 permit ip any any'],['#','Preveri sezname ACL.',['show access-lists','show ip access-lists']]),
 kaj:'Izbriše samo to vrstico, ostale ostanejo. Številke vidiš v show access-lists.',
 pade:'Nič; sprememba velja takoj.',
 gled:'Vrstni red mora biti 10, 30, 40.',
 zak:'ACL se bere od zgoraj navzdol in ustavi pri prvem zadetku, zato je mesto vrstice pomembno. Tudi oštevilčen ACL lahko urejaš tako: ip access-list extended 100.',
 nev:'no access-list 100 permit … ne izbriše ene vrstice, ampak celoten seznam 100.'});
D('stevci','RTR-HQ-01','Na vmesniku so napake, a ne veš, ali so stare ali še nastajajo.',
 'Na RTR-HQ-01 postavi števce vmesnika GigabitEthernet0/1/0 na nič in vmesnik preveri.',{
 kor:K('RTR-HQ-01',['#','Postavi števce vmesnika GigabitEthernet0/1/0 na nič.',['clear counters GigabitEthernet0/1/0','clear counters']],['#','Preveri vmesnik GigabitEthernet0/1/0.','show interfaces GigabitEthernet0/1/0']),
 kaj:'Števce v show interfaces postavi na 0. Brez imena vmesnika velja za vse.',pade:'Nič.',
 gled:'packets input in output štejeta od začetka. Če napake (CRC, input errors) spet rastejo, je težava še tu.',
 zak:'Števci tečejo od zagona naprave, zato stara številka ne pove, kaj se dogaja zdaj. Števcev, ki jih bere SNMP, ukaz ne spremeni.'});
D('acl-stevci','RTR-HQ-01','Preveriti želiš, ali ACL prav zdaj zadene promet.',
 'Na RTR-HQ-01 postavi števce zadetkov vseh ACL na nič in preveri sezname ACL.',{
 iz:{'show access-lists':['Standard IP access list NAT-LAN\n    10 permit 10.0.0.0, wildcard bits 0.255.255.255 (1841 matches)\nStandard IP access list 20\n    10 permit 10.1.30.0, wildcard bits 0.0.0.255\nStandard IP access list MGMT-SSH\n    10 permit 10.1.30.0, wildcard bits 0.0.0.255 (12 matches)',null,/^clear (ip )?access-list/]},
 kor:K('RTR-HQ-01',['#','Postavi števce vseh ACL na nič.',['clear access-list counters','clear ip access-list counters']],['#','Preveri sezname ACL.',['show access-lists','show ip access-lists']]),
 kaj:'Izbriše številke matches ob vrsticah ACL.',pade:'Nič; pravila ostanejo ista.',
 gled:'Po clear pošlji testni promet: številka se pojavi pri vrstici, ki ga je zadela.',
 zak:'Tako hitro ugotoviš, katera vrstica prepusti ali ustavi promet.'});
D('dnevnik','RTR-HQ-01','V dnevniku je preveč starih sporočil, nova se med njimi izgubijo.',
 'Na RTR-HQ-01 izprazni dnevnik v pomnilniku in ga preveri.',{
 kor:K('RTR-HQ-01',['#','Izprazni dnevnik v pomnilniku naprave.','clear logging'],['#','Preveri dnevnik.','show logging']),
 kaj:'Izbriše sporočila v pomnilniku naprave. Tista na strežniku syslog ostanejo.',pade:'Nič.',
 gled:'Pod Log Buffer ni nobenega sporočila, nova se bodo pisala sproti.',
 zak:'Izprazni ga tik pred poskusom, nato vidiš samo to, kar je povzročil tvoj ukaz.',
 nev:'Če naloga zahteva dokaz v dnevniku (npr. prijave), ga prej ne izbriši.'});
D('debug','RTR-HQ-01','Terminal zasipajo sporočila debug.',
 'Na RTR-HQ-01 izklopi vse izpise debug in preveri, ali je kateri še vklopljen.',{
 iz:{'show debugging':['IP routing:\n  OSPF adjacency debugging is on',null,/^undebug all/]},
 kor:K('RTR-HQ-01',['#','Izklopi vse izpise debug.',['undebug all','no debug all','u all']],['#','Preveri, kateri debug je vklopljen.',['show debugging','show debug']]),
 kaj:'Izklopi vse vrste debug hkrati. Kratko: u all.',pade:'Nič.',gled:'Izpis je prazen.',
 zak:'Debug obremeni procesor in ostane vklopljen, tudi ko se odjaviš. Ukaz vtipkaj, tudi če ti izpisi trgajo vrstico – naprava ga razume.',
 nev:'debug all ali debug ip packet na obremenjeni napravi lahko napravo ustavi.'});
D('razveljavi','RTR-HQ-01','Zadnje spremembe so pokvarile omrežje, shranjena konfiguracija pa je dobra.',
 'Na RTR-HQ-01 je nekdo ugasnil GigabitEthernet0/0/0, spremembe pa še niso shranjene. Tekočo konfiguracijo v celoti zamenjaj s shranjeno v NVRAM in preveri kratek seznam vmesnikov.',{nsh:1,
 dod:['interface GigabitEthernet0/0/0','shutdown'],
 kor:K('RTR-HQ-01',['#','Tekočo konfiguracijo zamenjaj s shranjeno (nvram:startup-config).',['configure replace nvram:startup-config','configure replace nvram:startup-config force']],['#','Preveri kratek seznam vmesnikov.','show ip interface brief']),
 kaj:'Primerja obe konfiguraciji in vpiše samo razlike: doda, kar manjka, in odstrani, kar je odveč. Naprava se ne zažene znova. Z list na koncu izpiše vsak ukaz, ki ga vpiše.',
 pade:'Samo to, kar se razlikuje.',
 gled:'GigabitEthernet0/0/0 je spet up/up. Rollback Done pomeni, da je zamenjava uspela.',
 zak:'copy startup-config running-config konfiguraciji samo združi: vpiše shranjene ukaze, odvečnih pa ne odstrani. Ukaz shutdown bi zato ostal, ker v shranjeni konfiguraciji ne piše no shutdown.',
 nev:'Izgubiš vse neshranjeno, tudi dobre spremembe. Najprej poglej razliko s show archive config differences nvram:startup-config system:running-config.'});
D('varovalka','RTR-HQ-01','Spreminjaš oddaljeno napravo in lahko izgubiš povezavo z njo.',
 'Na RTR-HQ-01 shrani konfiguracijo in načrtuj ponovni zagon čez 10 minut. Ko spremembe delajo, zagon prekliči in preveri, da ni načrtovan noben.',{ist:1,
 kor:K('RTR-HQ-01',['#','Shrani konfiguracijo.',['write memory','copy running-config startup-config','write']],['#','Načrtuj ponovni zagon čez 10 minut.','reload in 10'],['#','Prekliči načrtovani ponovni zagon.','reload cancel'],['#','Preveri, ali je načrtovan ponovni zagon.','show reload']),
 kaj:'Naprava se čez 10 minut sama zažene s shranjeno konfiguracijo. Če izgubiš povezavo, samo počakaš.',
 pade:'Nič, če zagon pravočasno prekličeš.',
 gled:'No reload is scheduled. Šele zdaj znova shrani konfiguracijo.',
 zak:'Neshranjene spremembe ob zagonu izginejo – prav to tu izkoristiš. Med preizkušanjem zato ne shranjuj.',
 nev:'Če pozabiš na reload cancel, se naprava zažene sredi dela in izgubiš vse neshranjeno.'});
D('izbris','ASW-03','Napravo moraš povsem izbrisati in začeti od začetka.',
 'Stikalo ASW-03 vrni v tovarniško stanje: izbriši shranjeno konfiguracijo in datoteko VLAN-ov vlan.dat v flash, nato ga znova zaženi. Trenutne konfiguracije ne shrani. Po zagonu preveri seznam VLAN-ov.',{pog:1,
 kor:K('ASW-03',['#','Izbriši shranjeno konfiguracijo.',['write erase','erase startup-config','erase nvram:']],['#','Izbriši datoteko vlan.dat v flash.',['delete flash:vlan.dat','delete flash:/vlan.dat']],['#','Znova zaženi stikalo.','reload'],['#','Preveri seznam VLAN-ov.','show vlan brief']),
 kaj:'write erase izbriše startup-config, delete izbriše VLAN-e in VTP, reload pa napravo zažene prazno. Na usmerjevalniku datoteke vlan.dat ni, zato zadoščata prvi in zadnji ukaz.',
 pade:'Vse. Naprava se zaganja nekaj minut in nima ne naslova ne gesel.',
 gled:'Ostanejo samo privzeti VLAN-i, ime v pozivu je spet Switch.',
 zak:'VLAN-i in VTP niso v startup-config, zato brez brisanja vlan.dat ostanejo. Na vprašanje Save? odgovori no: z yes se trenutna konfiguracija zapiše nazaj v ravno izbrisani NVRAM.',
 nev:'Na tekmovanju tega ne poženi, razen če naloga to izrecno zahteva. Konfiguracije ni mogoče vrniti, zato jo prej kopiraj drugam (copy running-config tftp:). Nikoli ne poženi format flash: ali delete flash:*.bin – brez sistema IOS se naprava ne zažene.'});

/* ---------- Windows in Linux ---------- */
t=P[6];
D('win-dns','DC01','Zapis DNS v Windows je popravljen, ime pa se še prevede v stari naslov.',
 'Na DC01 izprazni predpomnilnik strežnika DNS (brez vprašanja) in predpomnilnik odjemalca, nato preveri ime www.skills.local.',{m:'ps',lab:'w-dns',
 kor:PS('DC01',['Izprazni predpomnilnik strežnika DNS brez vprašanja za potrditev.','Clear-DnsServerCache -Force'],['Izprazni predpomnilnik DNS odjemalca.',['Clear-DnsClientCache','ipconfig /flushdns']],['Preveri, v kateri naslov se prevede www.skills.local.',['Resolve-DnsName www.skills.local','nslookup www.skills.local']]),
 kaj:'Prvi ukaz izprazni odgovore, ki si jih je zapomnil strežnik od drugih strežnikov, drugi odgovore na tem računalniku. Drugi ukaz poženi tudi na računalniku, kjer vidiš stari naslov.',
 pade:'Nič; prvo naslednje poizvedovanje je malo počasnejše.',gled:'V odgovoru mora biti novi naslov.',
 zak:'Odgovor velja, dokler ne poteče njegov TTL (pogosto 1 uro). Nespremenjeni zapisi v coni niso v predpomnilniku in se ne izgubijo.'});
D('win-ip','PAW-TIER0','Odjemalec Windows ima star naslov iz DHCP (ali 169.254.x.x).',
 'Na PAW-TIER0 sprosti naslov DHCP, zahtevaj novega in preveri vse nastavitve IP.',{m:'ps',lab:'w-dhcp',
 kor:PS('PAW-TIER0',['Sprosti trenutni naslov DHCP.','ipconfig /release'],['Zahtevaj nov naslov DHCP.','ipconfig /renew'],['Preveri vse nastavitve IP.','ipconfig /all']),
 kaj:'Vrne naslov strežniku in zahteva novega z vsemi opcijami (prehod, DNS).',pade:'Omrežje na tem računalniku za nekaj sekund.',
 gled:'IPv4 Address je iz pravega obsega, DHCP Server je pravi strežnik. Naslov 169.254.x.x pomeni, da strežnik ni odgovoril.',
 zak:'Odjemalec stari naslov sam obnavlja, zato novih nastavitev na strežniku sam ne opazi takoj.',
 nev:'Prek RDP tega ne poženi: po release izgubiš povezavo in ne moreš vtipkati renew.'});
D('win-storitev','DC01','Storitev Windows po spremembi nastavitev še dela po starem.',
 'Na DC01 znova zaženi storitev DHCPServer in preveri njeno stanje.',{m:'ps',lab:'w-dhcp',
 kor:PS('DC01',['Znova zaženi storitev DHCPServer.','Restart-Service DHCPServer'],['Preveri stanje storitve DHCPServer.','Get-Service DHCPServer']),
 kaj:'Storitev ustavi in zažene znova, da prebere nastavitve. Druga imena: DNS, CertSvc, W32Time.',pade:'Storitev za nekaj sekund.',
 gled:'Status mora biti Running.',zak:'Nekatere nastavitve (potrdilo, vezava na vmesnik, overitelj potrdil) storitev prebere samo ob zagonu.'});
D('win-gpo','PAW-TIER0','Spremenjena politika GPO na računalniku še ne velja.',
 'Na PAW-TIER0 znova uporabi vse politike GPO in preveri, katere veljajo.',{m:'ps',lab:'w-gpo',
 kor:PS('PAW-TIER0',['Znova uporabi vse politike, tudi nespremenjene.','gpupdate /force'],['Izpiši, katere politike veljajo.','gpresult /r']),
 kaj:'Takoj prebere politike iz domene in jih uporabi znova.',pade:'Nič; nekatere politike zahtevajo odjavo ali ponovni zagon.',
 gled:'GPO mora biti pod Applied Group Policy Objects.',zak:'Računalnik politike sam osveži približno vsakih 90 minut.'});
D('lin-storitev','lin-proxy01','Storitev v Linuxu se po več napakah ne zažene več (start request repeated too quickly).',
 'Na lin-proxy01 je napaka v nastavitvah named že popravljena. Preveri nastavitve, pobriši stanje napake storitve named, jo znova zaženi in preveri njeno stanje.',{m:'sh',lab:'l-bind',
 kor:SH('lin-proxy01',['Preveri, ali so nastavitve BIND brez napak.','named-checkconf'],['Pobriši stanje napake storitve named.','systemctl reset-failed named'],['Znova zaženi storitev named.','systemctl restart named'],['Preveri stanje storitve named.','systemctl status named']),
 kaj:'reset-failed izbriše števec neuspelih zagonov, restart storitev ustavi in zažene z novimi nastavitvami.',pade:'Storitev za sekundo ali dve; reload samo znova prebere nastavitve in ne prekine nič.',
 gled:'Active: active (running). Če piše failed, vzrok pokaže journalctl -u named -e.',
 zak:'systemd po več zaporednih neuspelih zagonih noče več poskušati. Po spremembi datoteke .service je pred zagonom potreben še systemctl daemon-reload.'});
D('lin-dns','lin-proxy01','BIND odgovarja s starim zapisom iz druge domene.',
 'Na lin-proxy01 izprazni predpomnilnik BIND, znova naloži cone in preveri ime lin-db01.lab.local neposredno na strežniku 192.168.50.21.',{m:'sh',lab:'l-bind',
 kor:SH('lin-proxy01',['Izprazni predpomnilnik strežnika BIND.','rndc flush'],['Znova naloži nastavitve in cone.',['rndc reload','systemctl reload named']],['Pri strežniku 192.168.50.21 preveri ime lin-db01.lab.local.','dig @192.168.50.21 lin-db01.lab.local']),
 kaj:'flush pozabi zapomnjene odgovore drugih strežnikov, reload prebere spremenjene datoteke con.',pade:'Nič.',
 gled:'V ANSWER SECTION je novi naslov.',zak:'Če odgovor po popravku cone ostaja star, je treba povečati še serijsko številko v zapisu SOA.'});
D('lin-omrezje','lin-db01','Linux drži star naslov IP ali star zapis ARP.',
 'Na lin-db01 pobriši tabelo sosedov, znova zaženi omrežje in na kratko preveri naslove.',{m:'sh',lab:'l-net',
 kor:SH('lin-db01',['Pobriši celotno tabelo sosedov (ARP).',['ip neigh flush all','ip neighbor flush all','ip n flush all']],['Znova zaženi omrežje.','systemctl restart networking'],['Na kratko preveri naslove vmesnikov.',['ip -br a','ip -br addr','ip -br address']]),
 kaj:'Prvi ukaz pozabi naučene naslove MAC, drugi znova prebere /etc/network/interfaces.',pade:'Omrežje na strežniku za nekaj sekund.',
 gled:'Na vmesniku je samo novi naslov in stanje UP. Odvečnega odstraniš z ip addr del.',
 zak:'Sprememba datoteke sama ne spremeni že nastavljenega vmesnika.',
 nev:'Prek SSH to naredi samo, če so nastavitve zanesljivo prave: ob napaki se ne moreš več prijaviti.'});

window.PONASTAVI={P,L};

/* razlage ukazov, ki jih data-razlage.js še nima (uporabi se najdaljši ujemajoči začetek) */
if(window.RAZLAGE){const R=window.RAZLAGE;
 const N={ios:{
 'clear':'Izbriše začasno stanje (tabele, števce, seje). Konfiguracije ne spremeni.',
 'clear ip ospf process':'Znova zažene vse procese OSPF; šele takrat velja nov router ID. Odgovori yes, sosedstva za hip padejo.',
 'clear ip ospf * process':'Znova zažene samo ta proces OSPF. Odgovori yes, njegova sosedstva za hip padejo.',
 'clear ipv6 ospf process':'Znova zažene OSPF za IPv6; šele takrat velja nov router ID.','clear ipv6 ospf * process':'Znova zažene ta proces OSPF za IPv6.',
 'clear ospfv3 process':'Znova zažene procese OSPFv3.','clear ospfv3 * process':'Znova zažene ta proces OSPFv3.',
 'clear ip eigrp neighbors':'Prekine sosedstva EIGRP, da se vzpostavijo na novo. S soft se samo znova izmenjajo poti.','clear ip eigrp * neighbors':'Prekine sosedstva EIGRP v tem AS, da se vzpostavijo na novo.',
 'clear ip bgp *':'Prekine sejo BGP s tem sosedom (* = z vsemi) in jo vzpostavi znova; poti medtem ni.',
 'clear ip bgp * soft':'Znova izmenja poti BGP v obe smeri brez prekinitve seje.','clear ip bgp * soft out':'Sosedu znova pošlje poti, npr. po spremembi filtra; seja ostane.','clear ip bgp * out':'Sosedu znova pošlje poti, npr. po spremembi filtra; seja ostane.','clear ip bgp * in':'Od soseda znova zahteva poti; seja ostane.','clear ip bgp * soft in':'Od soseda znova zahteva poti; seja ostane.',
 'clear ip route *':'Izprazni usmerjevalno tabelo; protokoli poti takoj vpišejo znova.',
 'clear ip dhcp binding *':'Izbriše najem DHCP za ta naslov (* = vse). Računalnik naslov uporablja, dokler ga ne zahteva znova.',
 'clear ip dhcp conflict *':'Izbriše naslov (* = vse) s seznama konfliktov, da ga strežnik spet lahko dodeli.',
 'clear ip dhcp snooping binding *':'Izprazni tabelo DHCP snooping. Pozor: z DAI računalniki nimajo omrežja, dokler ne dobijo naslova znova.',
 'clear arp-cache':'Izprazni predpomnilnik ARP; naslovi MAC se naučijo znova.','clear ip arp *':'Pozabi naslov MAC za ta naslov IP.',
 'clear mac address-table dynamic':'Izbriše naučene naslove MAC; stikalo se jih nauči znova.',
 'clear port-security':'Izbriše zavarovane naslove MAC (dynamic, sticky ali vse), da vrata sprejmejo drug računalnik.',
 'clear spanning-tree detected-protocols':'Vrata znova ugotovijo, ali sosed uporablja RSTP/MST ali stari STP.',
 'clear crypto session':'Izbriše seje IKE in IPsec; tunel se dogovori na novo z novimi nastavitvami.','clear crypto ikev2 sa':'Izbriše povezave IKEv2; dogovor steče znova.','clear crypto sa':'Izbriše povezave IPsec; ključi se dogovorijo znova.',
 'clear line *':'Prekine sejo na tej liniji (številka iz show users).','clear line vty *':'Prekine sejo na tej liniji vty.',
 'clear aaa local user lockout':'Odklene lokalnega uporabnika, zaklenjenega zaradi napačnih gesel.',
 'clear counters':'Števce vmesnikov postavi na 0; potrdi z Enter.','clear access-list counters':'Števce zadetkov ACL postavi na 0.','clear ip access-list counters':'Števce zadetkov ACL postavi na 0.','clear logging':'Izprazni dnevnik v pomnilniku naprave; potrdi z Enter.',
 'reload':'Znova zažene napravo. Kar ni shranjeno, se izgubi.','reload in *':'Ponovni zagon čez toliko minut – varovalka pri delu na daljavo.','reload cancel':'Prekliče načrtovani ponovni zagon.','show reload':'Pove, ali je načrtovan ponovni zagon.',
 'write erase':'Izbriše shranjeno konfiguracijo (startup-config). Po reload je naprava prazna.','erase':'Izbriše shranjeno konfiguracijo (startup-config). Po reload je naprava prazna.',
 'delete':'Izbriše datoteko iz pomnilnika flash.','delete flash:vlan.dat':'Izbriše bazo VLAN-ov in VTP; velja po reload.','delete flash:/vlan.dat':'Izbriše bazo VLAN-ov in VTP; velja po reload.',
 'configure replace *':'Tekočo konfiguracijo v celoti zamenja z datoteko: doda, kar manjka, in odstrani, kar je odveč.',
 'copy startup-config running-config':'Shranjeno konfiguracijo doda tekoči. Odvečnih ukazov ne odstrani (samo združi).',
 'default interface *':'Vmesnik vrne na privzete nastavitve: izbriše vse ukaze na njem.',
 'crypto key zeroize rsa':'Izbriše ključe RSA; SSH ne dela, dokler ne ustvariš novega.',
 'no router ospf *':'Izbriše proces OSPF z vsemi ukazi v njem.','no router bgp *':'Izbriše celoten BGP z vsemi sosedi.','no address-family ipv4 unicast autonomous-system *':'Iz EIGRP odstrani ta AS z vsemi ukazi v njem.','no address-family ipv4 autonomous-system *':'Iz EIGRP odstrani ta AS z vsemi ukazi v njem.',
 'no ip route':'Odstrani točno to statično pot.','no ip nat inside source':'Odstrani to pravilo NAT; prej izprazni prevode.','no ip dhcp excluded-address':'Prekliče izjemo: strežnik te naslove spet deli.','no ip dhcp pool *':'Izbriše bazen DHCP z vsemi nastavitvami.',
 'no channel-group':'Vrata zapustijo EtherChannel.','no vlan *':'Izbriše VLAN iz baze; vrata v njem nehajo delati.','no standby *':'Odstrani vse nastavitve te skupine HSRP.','no interface *':'Izbriše navidezni vmesnik z vsemi nastavitvami.',
 'eigrp router-id *':'Ime naprave v EIGRP; v omrežju mora biti edinstveno.'},
 ps:{'clear-dnsservercache':'Izprazni predpomnilnik strežnika DNS.','clear-dnsclientcache':'Izprazni predpomnilnik DNS na tem računalniku.','ipconfig /flushdns':'Izprazni predpomnilnik DNS na tem računalniku.','ipconfig /release':'Vrne naslov strežniku DHCP; računalnik ostane brez naslova.','ipconfig /renew':'Od strežnika DHCP zahteva naslov.','ipconfig /all':'Izpiše vse nastavitve IP, tudi strežnik DHCP in DNS.'},
 sh:{'systemctl reset-failed':'Pobriše stanje napake in števec neuspelih zagonov storitve.','rndc flush':'Izprazni predpomnilnik strežnika BIND.','ip neigh':'Tabela sosedov (ARP): kateri MAC pripada naslovu IP.','ip neigh flush':'Pobriše naučene naslove MAC sosedov.','ip neighbor flush':'Pobriše naučene naslove MAC sosedov.','ip n flush':'Pobriše naučene naslove MAC sosedov.'}};
 for(const m in N)for(const k in N[m])if(!R[m][k])R[m][k]=N[m][k]}
})();
