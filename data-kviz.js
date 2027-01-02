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
- Statična pot do sosednjega AS
- Zunanji EIGRP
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

# c-ospf|OSPF podrobneje
? Sosednji napravi sta FULL, a poti prek te povezave ni v tabeli. Na eni strani piše [[ip ospf network point-to-point]], na drugi nič. Kaj je vzrok?
= Različna tipa omrežja: opisa povezave v bazi LSDB se ne ujemata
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
= Povečaš referenčno pasovno širino na vseh usmerjevalnikih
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
- [[clear ip route *]]
- [[shutdown]] in [[no shutdown]] soseda
- [[clear arp-cache]]
- [[copy running-config startup-config]]
! Soft osveži poti z route refresh. Druga in četrta možnost sejo podreta, [[clear ip route]] pa politike BGP ne dotakne.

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
- Ping uporablja UDP, ne ICMP
- Pravilo velja šele po [[clear access-list counters]]
- ACL je prezrt, dokler na vmesniku ni nastavljen NAT
- Na vmesniku je lahko samo standardni ACL
! Lastni promet naprave gre mimo odhodnega ACL. Zato ACL preizkušaj z druge naprave.
? Kje praviloma postaviš razširjeni ACL, ki enemu omrežju prepove en strežnik?
= Čim bližje izvoru, na vhod
- Čim bližje cilju, na izhod
- Na linijo VTY strežnikovega prehoda
- Na vmesnik Loopback usmerjevalnika
- Na vmesnik proti ponudniku, v smeri noter
- Na vseh vmesnikih hkrati, v obe smeri
! Razširjeni ACL pozna cilj, zato promet ustavi takoj in ne obremenjuje omrežja. Bližje cilju sodi standardni, ki pozna samo izvor.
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
? Stikali sta povezani z LACP v načinu [[active]], [[show etherchannel summary]] pa kaže Po10(SD) in vrata (I). Kaj je najverjetneje?
= Druga stran ne govori LACP, zato vrata delajo samostojno
- Hitrost vrat se razlikuje, zato so vrata suspendirana
- Port-channel nima naslova IP
- Na trunku ni dovoljen noben VLAN
- Obe strani sta active, kar ni dovoljeno
- Manjka [[spanning-tree portfast trunk]]
! (I) pomeni stand-alone: sosed ni poslal LACP. Pri neskladni nastavitvi bi bila oznaka (s).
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
= Po naslovu vmesnika, ki ga posrednik vpiše v zahtevo (giaddr)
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
- DAI zavrže vse okvirje brez oznake 802.1Q
- Tiskalnik ne podpira šifriranega ARP
- DAI dovoli samo en MAC na vratih
- DAI dovoli ARP samo prek zaupanja vrednih vrat odjemalcev
- Tiskalnik ima drugačen privzeti prehod kot računalniki
! DAI primerja ARP s tabelo DHCP snooping. Za statične naprave potrebuješ ACL za ARP ali ročno vezavo. Število MAC omejuje port security.
? Port security v načinu [[restrict]]: kaj se zgodi ob neznanem naslovu MAC?
= Okvirji se zavržejo in zabeležijo, vrata ostanejo vklopljena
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

# c-wan|GRE, IPsec, DMVPN in VRF
? Tunel GRE se stalno vklaplja in izklaplja, v dnevniku je »recursive routing«. Kaj je narobe?
= Pot do cilja tunela se je naučil prek samega tunela
- Cilj tunela ni v isti podmreži kot izvor
- Na tunelu manjka [[keepalive]]
- MTU tunela je prevelik
- Izvor tunela je Loopback namesto fizičnega vmesnika
- Druga stran ima drugačno številko tunela
! Zunanji naslov druge strani mora biti dosegljiv po fizični povezavi. Javnih omrežij zato ne oglašuj v protokolu, ki teče čez tunel.
? Zakaj je za GRE, zaščiten z IPsec med istima naslovoma, primernejši način transport?
= Ne doda še ene glave IP
- Ne potrebuje izmenjave ključev
- Omogoča multicast, ki ga tunnel ne
- Skrije naslova obeh usmerjevalnikov
- Omogoča več sosedov na istem tunelu
- Zmanjša šifrirne ključe na polovico
! GRE že ima zunanjo glavo IP z istima naslovoma, način tunnel bi jo podvojil (20 bajtov). Multicast prenaša GRE v obeh načinih.
? [[show crypto ikev2 sa]] kaže READY, prometa prek tunela pa ni, sosedstva EIGRP tudi ne. Kaj preveriš najprej?
= [[show crypto ipsec sa]]: ali rasteta števca encaps in decaps
- [[show crypto ikev2 proposal]]: ali je predlog še pripet
- [[show ip nat translations]]: ali je UDP 500 preveden
- [[show crypto key mypubkey rsa]]: ali ključ obstaja
- [[show vlan brief]]: ali VLAN tunela obstaja
- [[show crypto ikev2 profile]]: ali je vnaprej deljeni ključ enak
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

# c-odz|BFD, IP SLA in EEM
? [[bfd interval 300 min_rx 300 multiplier 3]]: kdaj BFD približno zazna izpad?
= Po 900 ms
- Po 300 ms
- Po 600 ms
- Po 3 s
- Po 90 ms
- Po 1,2 s
! Čas zaznave je interval krat množitelj: 300 ms × 3.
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
- [[ip sla responder]] na cilju
- [[ip sla enable reaction-alerts]]
- [[track 1 list boolean and]]
- [[ip sla logging traps]]
- [[ip route … track 1]] za cilj meritve
! Meritev brez urnika ne teče. Za navaden ping odzivnik na cilju ni potreben.
? Program EEM z [[action 1.0 cli command "configure terminal"]] ne naredi ničesar. Kaj je treba dodati pred tem?
= Ukaz [[enable]] kot prvo dejanje
- Ukaz [[event none]] kot sprožilec
- Ukaz [[action 0.5 wait 5]]
- Ukaz [[terminal length 0]]
- Ukaz [[event manager run]] v konfiguraciji vmesnika
- Ukaz [[action 0.5 syslog msg]]
! EEM začne v uporabniškem načinu, zato je [[configure terminal]] brez [[enable]] neveljaven.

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
? Katera vrednost DSCP je EF, ki se uporablja za govor?
= 46
- 34
- 40
- 26
- 48
- 32
! 34 je AF41 (video), 26 je AF31, 40 je CS5.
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
- Ali je na sprejemniku nastavljen naslov 224.0.0.1
- Ali je TTL vseh paketov natanko 1
! V sparse-mode se izvor in sprejemnik najprej srečata pri RP. Skupin 224.0.0.0/24 usmerjevalniki sploh ne posredujejo.
? Kaj je pregled RPF pri multicastu?
= Paket mora priti po vmesniku, ki vodi nazaj k izvoru
- Paket mora imeti TTL, večji od praga vmesnika
- Sprejemnik mora biti v unicast tabeli izvora
- RP mora potrditi izvor, preden gre tok naprej
- Paket mora imeti isti cilj kot prijava IGMP sprejemnika
- Usmerjevalnik mora imeti najnižji naslov na segmentu
! Če pride po drugem vmesniku, se zavrže, sicer bi nastajale zanke. Zato asimetrične poti multicast pogosto ustavijo.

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
? Katera raven SNMPv3 preveri geslo in tudi šifrira vsebino?
= [[priv]]
- [[auth]]
- [[noauth]]
- [[v2c]]
- [[encrypted]]
- [[rw]]
! [[auth]] samo overi in zaščiti pred spremembo, vsebina ostane berljiva. v2c ni raven, ampak starejša verzija.
? SSH ne dela, [[show ip ssh]] izpiše »SSH Disabled«. Kaj je vzrok?
= Ni para ključev RSA
- Na VTY je [[transport input telnet]]
- Ni lokalnega uporabnika
- Na VTY manjka [[login local]]
- Ura naprave ni nastavljena
- Na vmesniku je ACL, ki ustavi TCP 22
! Strežnik SSH se vklopi, ko obstaja ključ. Ostale tri napake prijavo preprečijo, SSH pa bi bil vseeno Enabled.
? Zakaj linije VTY 5–15 nastaviš enako strogo kot 0–4?
= Šesta hkratna prijava sicer dobi linijo z drugačnimi pravili
- Linije 5–15 so namenjene samo konzoli
- SSH uporablja samo linije od 5 naprej
- Brez njih [[access-class]] na 0–4 ne velja
- Linije 5–15 sicer prevzamejo geslo konzole
- Linije 5–15 sicer ne prikažejo sporočila dneva
! Naprava dodeli prvo prosto linijo. Ko je prvih pet zasedenih, velja nastavitev linij 5–15.
`),
...beri('Windows',String.raw`
# w-ad|AD DS in domenski krmilniki
? WIN-AD02 še ni v domeni. Kateri DNS mora imeti, da ga lahko povišaš v dodatni krmilnik?
= Naslov WIN-AD01
- Svoj naslov
- Naslov prehoda
- 127.0.0.1, nato WIN-AD01
- 10.1.40.1 kot prehod in javni 8.8.8.8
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
= Krmilnik še ni pripravljen, začetna replikacija ni končana
- Deljenje datotek je v požarnem zidu izklopljeno
- Krmilnik nima vloge Global Catalog
- V domeni še ni nobenega GPO
- Krmilnik nima nameščenih orodij RSAT
- Krmilnik je izgubil vlogo PDC Emulator
! Deljenji nastaneta, ko se SYSVOL prvič uskladi. Dokler ju ni, krmilnik prijav ne streže pravilno.
? Zakaj navideznega krmilnika ne smeš klonirati kot navaden strežnik?
= Nastaneta dva z isto identiteto, replikacija se pokvari
- Klon izgubi vse zapise DNS
- Klon lahko deluje samo kot RODC
- Windows klonirani disk zavrne
- Klon ne more več pridobiti naslova od DHCP
- Klon prevzame vse vloge FSMO prvotnega
! Kopija ima isto ime, SID in identiteto baze. Kloniraj čisto sliko (sysprep) in jo šele nato povišaj.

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
- Spremeni se v dinamičnega
- Preimenuje se in označi kot podvojen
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
- V reverzni coni strežnika CRLCA
- V datoteki hosts na korenskem CA
- V coni creditbank.local kot zapis A namesto CNAME
! Odjemalec išče točno ime iz certifikata. Vzdevek v creditbank.local bi bil pki.creditbank.local.
? Kateri zapis odjemalec išče, da najde domenski krmilnik?
= SRV _ldap._tcp.dc._msdcs.<domena>
- MX _kerberos.<domena>
- CNAME dc.<domena>
- TXT _gc._tcp.<domena>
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

# w-dhcpt|DHCP
? Strežnik DHCP v domeni ima obseg, odjemalci pa ne dobijo naslovov. Storitev teče. Kaj preveriš najprej?
= Ali je strežnik avtoriziran v AD
- Ali je odjemalec že član domene
- Ali ima obseg nastavljen failover
- Ali je cona DNS varna
- Ali je maska obsega krajša od /24
- Ali ima strežnik dinamičen naslov iz istega obsega
! Neavtoriziran strežnik v domeni naslovov ne deli ([[Add-DhcpServerInDC]]). Odjemalcu za najem ni treba biti v domeni.
? Katere možnosti DHCP so privzeti prehod, strežnik DNS in domensko ime?
= 3, 6, 15
- 3, 15, 6
- 1, 6, 66
- 6, 3, 44
- 3, 6, 66
- 6, 15, 3
! 1 je maska, 66 strežnik TFTP, 44 WINS.
? DNS strežnik je nastavljen na ravni strežnika, obsega in rezervacije, vsakič drugače. Kaj dobi rezervirani računalnik?
= Vrednost z rezervacije
- Vrednost z obsega
- Vrednost s strežnika
- Vse tri vrednosti po vrsti
- Vrednost, ki je bila nastavljena zadnja
- Vrednost, ki jo ima že nastavljeno ročno v BIOS-u
! Bolj natančna raven prepiše splošnejšo: strežnik < obseg < rezervacija.
? Zakaj za dinamične posodobitve DNS nastaviš namenski račun, če DHCP teče na krmilniku?
= Da zapisi niso v lasti računa krmilnika in jih lahko ureja tudi drugi strežnik
- Ker krmilnik brez njega v DNS ne more pisati
- Ker se sicer najemi ne shranijo v bazo
- Da odjemalec ne potrebuje pravice do DNS
- Ker DHCP sicer ne more ustvariti rezervacij
- Da se najemi podaljšajo brez povezave z DC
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
= Da uporabnik ne zamenja gesla večkrat zapored in se vrne na staro
- Da ima skrbnik čas za potrditev novega gesla
- Da se novo geslo replicira na vse krmilnike
- Da se račun po menjavi ne zaklene
- Da se geslo LAPS ne zamenja hkrati
- Da geslo ne poteče med delovnim časom
! Brez najnižje starosti zgodovino obideš v nekaj minutah.
? [[LockoutDuration 0]] v politiki zaklepanja pomeni:
= Račun ostane zaklenjen, dokler ga skrbnik ne odklene
- Zaklepanje je izklopljeno
- Račun se odklene takoj po pravilnem geslu
- Račun je zaklenjen do polnoči
- Račun se odklene po 30 minutah
- Račun se ob zaklepu izbriše iz skupin
! Zaklepanje izklopi [[LockoutThreshold 0]], ne trajanje 0.
? GPO na računalnik ne učinkuje. S čim najhitreje vidiš, ali je bil uporabljen ali zavrnjen in zakaj?
= [[gpresult /h C:\r.html]]
- [[gpupdate /force]]
- [[Get-GPO -All]]
- [[repadmin /showrepl]]
- [[Get-GPOReport -All -ReportType Xml]]
- [[dcdiag /test:sysvolcheck]]
! Poročilo našteje uporabljene in zavrnjene politike z razlogom. [[gpupdate]] samo osveži, [[Get-GPO]] pa pokaže, kaj obstaja v domeni.
? Iz varnostnega filtra GPO odstraniš Authenticated Users in dodaš skupino uporabnikov. Politika ne dela več. Kaj manjka?
= Pravica branja za računalnike
- Pravica Apply za skrbnike domene
- Povezava na vsebnik Users
- Filter WMI za verzijo sistema
- Nastavitev Enforced na povezavi
- Pravica Read za skupino Domain Admins
! Politiko uporabnika bere računalnik v svojem imenu. Authenticated Users ali Domain Computers zato potrebujejo vsaj Read.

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
? Kolikokrat v gozdu poženeš [[Update-LapsADSchema]]?
= Enkrat
- Na vsakem krmilniku posebej
- Na vsakem upravljanem računalniku
- Ob vsaki novi OU
- Po vsaki spremembi politike gesel
- Na vsaki lokaciji AD enkrat
! Shema je skupna celemu gozdu in se replicira.

# w-pki1|PKI: korenski CA
? Zakaj je korenski CA izklopljen in zunaj domene?
= Njegov zasebni ključ tako ni dosegljiv po omrežju
- Ker Standalone CA v domeni ne deluje
- Da odjemalci ne potrebujejo njegovega certifikata
- Ker domena dovoli samo en CA
- Ker korenski CA zna izdati samo en certifikat
- Da njegov CRL nikoli ne poteče
! Če napadalec dobi ključ korena, pade cela PKI. Standalone CA v domeni sicer lahko deluje. Odjemalci morajo korenu še vedno zaupati.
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

# w-pki2|PKI: SUBCA, CRL in predloge
? Storitev certsvc na SUBCA se ne zažene, koda 0x80092013. Kaj to pomeni?
= Preklica ni mogoče preveriti, ker CRL korena ni dosegljiv
- Certifikat SUBCA je preklican
- Zasebni ključ ne ustreza certifikatu
- Ime CA v certifikatu je napačno
- Predloga certifikata ni objavljena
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
- Ker CRL vsebuje zasebne ključe
- Ker je https počasnejši od LDAP
- Ker https deluje samo znotraj domene
- Ker bi se zgostitev CRL pri prenosu spremenila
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
- Objavi CRL 65-krat na leto
- Objavi samo delta CRL prek LDAP
- Objavi osnovni CRL vsakih 65 ur
- Ta naslov vpiši v razširitev AIA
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
- [[iisreset]] na CRLCA
- [[repadmin /kcc]] na odjemalcu
- [[Restart-Service certsvc]] na SUBCA
- [[Update-LapsADSchema]] na krmilniku
! Odjemalci objavljene korene iz AD prenesejo ob osvežitvi politike ali vpisovanja certifikatov.

# w-dat|Datoteke, DFS in kvote
? Deljenje dovoli Everyone Full Control, NTFS pa skupini samo Read. Kaj lahko uporabnik naredi prek omrežja?
= Samo bere
- Vse, ker je deljenje širše
- Vse, razen brisanja mape
- Nič, ker sta pravici različni
- Bere in ustvarja nove datoteke
- Vse, če je lokalni skrbnik svojega računalnika
! Prek omrežja velja strožja od obeh. Ob prijavi na strežniku samem štejejo samo pravice NTFS.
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
? Kaj je razlika med trdo in mehko kvoto FSRM?
= Trda prepreči zapis, mehka samo obvešča
- Trda velja za mapo, mehka za uporabnika
- Trda velja takoj, mehka po 24 urah
- Trda šteje datoteke, mehka velikost
- Trda velja za deljenje, mehka za NTFS
- Trdo nastavi skrbnik, mehko uporabnik sam
! Enako je pri filtrih: aktivni prepreči, pasivni samo zapiše.
? Za vsako novo podmapo oddelka naj samodejno velja 5 GB. Kaj uporabiš?
= Auto apply kvoto na nadrejeni mapi
- Navadno kvoto na nadrejeni mapi
- Kvoto NTFS na celem pogonu
- Filter datotek s predlogo 5 GB
- Predlogo kvote na vsaki mapi ročno
- Pravico NTFS z omejitvijo velikosti
! Navadna kvota bi omejila vse skupaj. Kvota NTFS šteje po uporabniku na pogonu.

# w-var|Varnost, RDP in AppLocker
? Ustvariš prvo pravilo AppLocker za izvršljive datoteke, brez privzetih. Kaj se zgodi, ko politika velja?
= Vse, česar pravilo ne dovoli, je prepovedano, tudi sistemski programi
- Prepovedan je samo program iz pravila
- Pravilo samo beleži, dokler ne dodaš drugega
- Omejeni so samo lokalni skrbniki
- Dovoljeno ostane vse, kar je podpisal Microsoft
- Prepovedani so samo skripti in namestitveni programi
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
- Po velikosti in datumu datoteke
- Po lastniku datoteke
! Brez podpisa pravilo izdajatelja ne gre, pot pa se spreminja. Slabost: po posodobitvi programa je treba novo zgostitev.
? Kaj doda NLA pri oddaljenem namizju?
= Uporabnika preveri, preden ustvari sejo
- Povezavo preseli na vrata 443
- Zahteva pametno kartico
- Dovoli samo računalnike iz domene
- Promet RDP stisne in pospeši
- Zaklene račun po prvi napačni prijavi
! Strežnik nepreverjenim ne porabi virov za prijavno okno, zato je napadalna površina manjša.
? V registru je fDenyTSConnections = 0, a povezava RDP od drugod ne uspe. Kaj je najverjetneje?
= Požarni zid nima vklopljene skupine Remote Desktop
- Vrednost mora biti 1
- Manjka vloga Remote Desktop Services
- Uporabnik mora biti Enterprise Admin
- Strežnik nima javnega certifikata
- Storitev Remote Registry je izklopljena
! 0 pomeni »ne zavračaj«. Za skrbniški dostop vloga RDS ni potrebna.
? Pravilo požarnega zidu TCP 445 dovoli, drugo isti promet blokira. Kaj velja?
= Blokada
- Dovoljenje
- Pravilo, ustvarjeno prej
- Pravilo z manjšo številko
- Pravilo, ki ima krajše ime
- Pravilo z ožjim obsegom naslovov
! V Windows izrecna blokada prevlada nad navadnim dovoljenjem, vrstnega reda ni.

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
= [[Test-ComputerSecureChannel -Repair]]
- [[gpupdate /force]]
- [[Reset-LapsPassword]]
- [[ipconfig /registerdns]]
- [[nltest /dsregdns]]
- [[netdom query fsmo]]
! Geslo računa računalnika se ne ujema več, pogosto po vrnitvi na posnetek. Ukaz ga ponastavi, pri tem potrebuješ račun domene.
? Odjemalci v Mariboru se prijavljajo na krmilniku v Ljubljani, čeprav imajo svojega. Kaj manjka?
= Njihovo podomrežje ni dodeljeno lokaciji MARIBOR
- Krmilnik v Mariboru nima vloge PDC
- V Mariboru ni strežnika DHCP
- Na odjemalcih ni nastavljen WINS
- V DNS manjka zapis CNAME za Maribor
- Krmilnik v Mariboru je Global Catalog
! Lokacijo odjemalec določi po podomrežju. Brez ujemanja dobi katerikoli krmilnik.
? Z [[New-ADReplicationSite]] ustvariš lokacijo in vanjo premakneš krmilnik, replikacija pa se ne vzpostavi. Kaj preveriš?
= Ali je lokacija v povezavi (site link)
- Ali ima lokacija svojo domeno
- Ali je v lokaciji vsaj en odjemalec
- Ali je lokacija povezana z GPO
- Ali ima krmilnik v njej nov naslov MAC
- Ali je vklopljen AD Recycle Bin
! Nova lokacija iz PowerShella ni v nobeni povezavi, zato KCC ne more načrtovati poti.
? Ping do DC01 dela, prijava v domeno ne. Kako preveriš, ali je dosegljiv LDAP?
= [[Test-NetConnection dc01 -Port 389]]
- [[Resolve-DnsName dc01 -Type PTR]]
- [[tracert dc01]]
- [[arp -a]]
- [[Test-Path \\dc01\c$]]
- [[nslookup dc01]]
! Ping pove samo, da naprava odgovarja na ICMP. Vrata TCP preveri samo prva možnost.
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
? Kako najhitreje vidiš naslove vseh vmesnikov v kratki obliki?
= [[ip -br a]]
- [[ip r]]
- [[ss -tulpn]]
- [[ip neigh]]
- [[ip -s link]]
- [[nmcli dev wifi]]
! [[ip r]] so poti, [[ss]] vrata, [[ip neigh]] tabela sosedov (ARP).
? Strežnik doseže naprave v svojem omrežju, drugih pa ne. Kaj preveriš najprej?
= [[ip route]]: ali obstaja vrstica default
- [[ip neigh]]: ali je prehod v tabeli
- [[resolvectl status]]: ali je DNS pravi
- [[ss -tulpn]]: ali posluša na vratih 53
- [[hostname -f]]: ali je ime popolno
- [[ip link]]: ali je vmesnik v stanju UP
! Brez privzete poti paket sploh nima kam. Tabela sosedov pove nekaj šele, ko pot obstaja.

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
? Kateri paket vsebuje datoteko /usr/sbin/sshd, ki je že na sistemu?
= Pove [[dpkg -S /usr/sbin/sshd]]
- Pove [[dpkg -L /usr/sbin/sshd]]
- Pove [[apt search sshd]]
- Pove [[which sshd]]
- Pove [[apt-cache depends sshd]]
- Pove [[dpkg -c /usr/sbin/sshd]]
! -S išče po datoteki, -L po paketu. [[which]] vrne samo pot.

# l-sshu|Uporabniki, sudo in SSH
? [[usermod -G docker ana]] brez [[-a]]: kaj je posledica?
= Ana ostane samo v skupini docker, iz drugih dodatnih izpade
- Ana dobi docker kot dodatno skupino
- Ani se zamenja glavna skupina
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
= Pri sshd velja prva prebrana vrednost, Include je na vrhu
- Datoteke v mapi .d vedno prepišejo glavno
- Vrednost yes je močnejša od no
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
? Uporabnik naj datoteko bere in piše, skupina bere, ostali nič. Katere pravice?
= 640
- 644
- 660
- 750
- 600
- 740
! 6 = rw, 4 = r, 0 = nič. 644 bi dovolil branje vsem, 750 je za mape in programe.

# l-bindt|DNS: BIND
? V coni lab.local je vrstica [[@ IN NS lin-proxy01.lab.local]] brez pike na koncu. Kako jo razume BIND?
= lin-proxy01.lab.local.lab.local
- lin-proxy01.lab.local
- lin-proxy01
- Kot napako sintakse
- lab.local.lin-proxy01
- Kot zapis, ki kaže na korensko cono
! Imenu brez končne pike doda ime cone. Sintaksa je pravilna, zato napako pokaže šele [[named-checkzone]], ker tak NS nima naslova.
? Spremenil si zapis na glavnem strežniku, sekundarni pa vrača starega. Kaj si pozabil?
= Povečati serial v SOA
- Povečati TTL zapisa
- Dodati zapis PTR
- Dodati sekundarnega v [[forwarders]]
- Spremeniti ime datoteke cone
- Skrajšati čas expire v SOA
! Sekundarni cono prenese samo, če je serial višji od njegovega.
? [[named-checkconf]] ne javi napake, cona pa se ne naloži. S čim nadaljuješ?
= [[named-checkzone lab.local /etc/bind/db.lab.local]]
- [[rndc flush]]
- [[dig lab.local SOA @8.8.8.8]]
- [[named-checkconf -p]]
- [[dig -x 192.168.50.21]]
- [[systemctl enable named]]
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
= Napadalci ga izrabijo za ojačene napade na druge
- Ker bi jim pokazal celotno vsebino con
- Ker rekurzija izklopi predpomnilnik
- Ker rekurzija deluje samo prek TCP
- Ker bi s tem lahko spreminjali zapise
- Ker rekurzija razkrije ključ DNSSEC
! Majhna poizvedba s ponarejenim izvorom sproži velik odgovor proti žrtvi. Izpis con omejuje [[allow-transfer]].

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
- php-mysql
- mariadb-server
- php-cli
- apache2-utils
- php-curl
! Apache datoteke ne da v izvajanje in jo pošlje kot besedilo. Brez php-mysql bi dobil napako 500 ali prazno stran.
? Spletna aplikacija samo bere eno bazo. Katera dodelitev je prava?
= [[GRANT SELECT ON todo_db.* TO …]]
- [[GRANT SELECT ON *.* TO …]]
- [[GRANT USAGE ON todo_db.* TO …]]
- [[GRANT ALL PRIVILEGES ON todo_db.* TO …]]
- [[GRANT SELECT, GRANT OPTION ON *.* TO …]]
- [[GRANT INSERT, UPDATE ON todo_db.* TO …]]
! Načelo najmanjših pravic. USAGE ne dovoli ničesar, *.* pa odpre vse baze.

# l-kon|Zabojniki: Podman in Docker
? [[podman run -p 8080:80 …]]: kaj pomenita številki?
= Gostitelj 8080, zabojnik 80
- Gostitelj 80, zabojnik 8080
- Odprt obseg vrat od 80 do 8080
- 8080 za TCP in 80 za UDP
- Gostitelj 8080, zabojnik izbere prosta vrata do 80
- Notranja vrata 8080, zunanja 80
! Vrstni red je vedno gostitelj:zabojnik, enako pri nosilcih ([[-v]]).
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
- Ponovni zagon z [[--restart always]]
- Skupni nosilec z [[-v]]
- Zagon obeh z istim imenom slike
- Vnos obeh v /etc/hosts gostitelja
! Razreševanje imen je vgrajeno v uporabniška omrežja, v privzetem bridge ga ni.
? Zabojnik izbrišeš in ustvariš znova, podatki pa morajo ostati. Kaj je potrebno?
= Podatki v nosilcu, podanem z [[-v]]
- Oznaka slike z [[podman tag]]
- Ustavitev s [[podman stop]] pred brisanjem
- Možnost [[--restart always]]
- Zagon z možnostjo [[--rm]]
- Shranitev slike s [[podman save]]
! Sloj zabojnika se izbriše skupaj z njim. Nosilec živi ločeno.
? Brez interneta imaš sliko v datoteki .tar, shranjeno s [[podman save]]. Kako jo dobiš v lokalno shrambo?
= [[podman load -i slika.tar]]
- [[podman import slika.tar]]
- [[podman pull slika.tar]]
- [[podman build slika.tar]]
- [[podman cp slika.tar]]
- [[podman commit slika.tar]]
! [[import]] je za datotečni sistem iz [[export]] in izgubi podatke o slojih in zagonu.
? Zabojnik se takoj po zagonu ustavi. Kaj je prvi korak?
= [[podman logs ime]]
- [[podman exec -it ime bash]]
- [[podman rm -f ime]]
- [[podman port ime]]
- [[podman pull]] iste slike
- [[podman network prune]]
! [[exec]] deluje samo v tekočem zabojniku, izbris pa bi odstranil dokaze.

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
= [[Hostname]] agenta in ime gostitelja v Zabbixu
- Naslov IP vmesnika in DNS ime
- Različica agenta in strežnika
- Skupnost SNMP na obeh straneh
- Skupina gostiteljev in predloga
- Časovni pas strežnika in agenta
! Aktivni agent se predstavi z imenom, ki mora biti enako do črke natančno.
? [[snmpwalk]] s pravo skupnostjo vrne samo podatke system, vmesnikov pa ne. Zakaj?
= Pogled (view) v snmpd.conf je omejen na systemonly
- snmpd posluša samo na 127.0.0.1
- Skupnost dovoli samo pisanje
- Vmesniki so na voljo samo v SNMPv3
- Odgovor je omejen na 20 vrstic
- Manjkajo datoteke MIB za vmesnike
! Privzeti snmpd.conf v Debianu dovoli ozek pogled. Če bi poslušal samo lokalno, ne bi dobil ničesar.
? Kaj preveriš, če [[snmpwalk]] z drugega strežnika poteče (Timeout), lokalno pa dela?
= Naslov poslušanja in UDP 161 v požarnem zidu
- TCP 161 v požarnem zidu in certifikat
- UDP 162 na strani odjemalca
- Ime gostitelja v /etc/hosts
- TCP 10050 na odjemalcu
- UDP 514 na strežniku
! SNMP uporablja UDP 161, na 162 gredo obvestila trap. snmpd privzeto pogosto posluša samo lokalno.
? Uvoz sheme Zabbix javi napako 1419 o binarnem dnevniku. Kaj začasno nastaviš?
= [[log_bin_trust_function_creators = 1]]
- [[max_allowed_packet = 1]]
- [[skip_name_resolve = 1]]
- [[innodb_strict_mode = 0]]
- [[bind-address = 0.0.0.0]]
- [[sql_mode = TRADITIONAL]]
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
? Na katerih vratih privzeto posluša Squid?
= 3128
- 8080
- 3306
- 1080
- 8000
- 443
! 3306 je MySQL, 1080 SOCKS, 8080 pogosta vrata spletnih aplikacij.
? Stran v sites-available si uredil, [[nginx -t]] je v redu, strani pa ni. Kaj manjka?
= Povezava v sites-enabled in reload
- Zapis v /etc/hosts na strežniku
- Vrstica [[include]] v nginx.conf za sites-available
- Končnica .conf v imenu datoteke
- Ponovni zagon PHP-FPM
- Pravica izvajanja na datoteki strani
! Nginx bere samo sites-enabled, zato je tudi [[nginx -t]] brez povezave ni preveril.
? Zaledni strežnik za Nginxom v dnevniku vidi samo naslov posrednika. Kaj dodaš?
= [[proxy_set_header X-Real-IP $remote_addr]]
- [[proxy_set_header Host $host]]
- [[proxy_pass_request_body on]]
- [[server_name $remote_addr]]
- [[proxy_redirect off]]
- [[access_log off]]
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

# l-log|Rsyslog in dnevniki
? [[*.* @@10.1.40.111:514]]: kako se pošiljajo dnevniki?
= Prek TCP
- Prek UDP
- Prek TLS
- Na dva strežnika hkrati
- Prek UDP, vsak zapis dvakrat
- Prek relacijske baze
! En @ je UDP, dva sta TCP. TLS potrebuje dodatne nastavitve.
? Odjemalec pošilja z @@, strežnik ima naložen samo imudp. Kaj vidiš?
= Na odjemalcu zavrnjeno povezavo na 514
- Podvojene zapise na strežniku
- Zapise brez imena gostitelja
- Zapise samo najvišje stopnje
- Zapise z napačnim časom
- Nič posebnega, strežnik sam preklopi na TCP
! Na TCP 514 nihče ne posluša. Potrebna sta modul imtcp in njegov input.
? Kako na odjemalcu narediš preskusni zapis za centralni dnevnik?
= [[logger "test"]]
- [[echo "test" > /var/log/syslog]]
- [[journalctl "test"]]
- [[rsyslogd -N1 "test"]]
- [[dmesg -n 1 "test"]]
- [[systemctl kill -s HUP rsyslog]]
! Samo logger gre skozi sistem dnevnikov. Neposreden zapis v datoteko rsyslog ne pošlje, [[-N1]] pa preveri konfiguracijo.
? Kaj v pravilih strežnika naredi vrstica [[& stop]]?
= Zapisi prejšnjega pravila se ne obdelujejo naprej
- rsyslog se po napaki ustavi
- Odjemalcu pove, naj neha pošiljati
- Zapre datoteko in jo zavrti
- Zavrže zapise s tem imenom storitve na odjemalcu
- Konča branje konfiguracijskih datotek v mapi .d
! Oddaljeni zapisi se tako ne podvojijo še v lokalnem /var/log/syslog.
? Storitev se ne zažene. Kateri ukaz pokaže njene zadnje zapise?
= [[journalctl -u ime -e]]
- [[systemctl list-units ime]]
- [[dmesg -T ime]]
- [[systemctl cat ime]]
- [[loginctl show-user ime]]
- [[systemd-analyze blame ime]]
! [[systemctl cat]] izpiše datoteko enote, dmesg pa sporočila jedra.

# l-nft|Požarni zid
? Pravila nftables si dodal z [[nft add rule]], po ponovnem zagonu jih ni. Kaj manjka?
= Zapis v /etc/nftables.conf in vklopljena storitev
- Ukaz [[nft commit]]
- Možnost [[persistent]] pri verigi
- Ponovni zagon omrežja
- Ponovna namestitev paketa nftables
- Ukaz [[nft flush ruleset]] pred zagonom
! Ukaz spremeni samo tekoče stanje. Shraniš z [[nft list ruleset > /etc/nftables.conf]] in [[systemctl enable nftables]].
? Veriga input ima policy drop in dovoljena samo vrata 22. Strežnik sam ne more več do DNS. Zakaj?
= Odgovori niso dovoljeni, manjka established,related
- Veriga output privzeto vse zavrže
- DNS potrebuje dovoljena vhodna vrata 53
- policy drop velja tudi za izhod
- DNS uporablja samo IPv6, ki je izklopljen
- Strežnik potrebuje pravilo za ICMP
! Poizvedba odide, odgovor pa pride na vhod in ga nobeno pravilo ne dovoli. Vhodna vrata 53 bi potreboval strežnik DNS.
? Prek SSH na novem strežniku poženeš [[ufw enable]] brez pravil. Kaj tvegaš?
= Nove povezave SSH bodo zavrnjene
- Strežnik izgubi naslov IP
- Izbrišejo se pravila Dockerja
- Nič, ufw SSH vedno dovoli
- Strežnik preklopi na nftables in izgubi SSH ključe
- Odprta vrata se zapišejo v fstab
! Privzeto je vhod zavrnjen. Najprej [[ufw allow 22/tcp]], šele nato vklop.
? V pravilu za bazo želiš dovoliti samo lin-zbx01 (.12). Katera vrstica ufw je prava?
= [[ufw allow from 192.168.50.12 to any port 3306 proto tcp]]
- [[ufw allow 3306/tcp from 192.168.50.12]]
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
- Nastane zahteva, ki jo podpiše CA
- Ključ se zapiše v obliki PKCS#12
- Izpiše se vsebina obstoječega certifikata
- Certifikat velja samo za strežnik HTTPS
- Uporabi se različica X.509 v1
! Brez -x509 dobiš CSR. Vsebino certifikata izpiše [[openssl x509 -text]].
? Kaj pošlješ overitelju, da ti izda certifikat?
= Datoteko CSR
- Zasebni ključ
- Zasebni ključ in CSR
- Samopodpisan certifikat
- Datoteko PKCS#12 z geslom
- Javni ključ in geslo zasebnega ključa
! V CSR sta javni ključ in ime, podpisana z zasebnim ključem. Zasebni ključ nikoli ne zapusti strežnika.
? Lastnemu CA naj zaupa celoten sistem Debian. Kam gre ca.crt in kaj sledi?
= V /usr/local/share/ca-certificates/, nato [[update-ca-certificates]]
- V /etc/ssl/private/, nato [[systemctl reload ssl]]
- V /etc/ssl/certs/, nato [[openssl verify]]
- V /etc/apache2/ssl/, nato [[a2enmod ssl]]
- V /etc/ca-certificates.conf, nato [[apt update]]
- V ~/.ssh/, nato [[ssh-add]]
! Datoteka mora imeti končnico .crt in biti v obliki PEM. Mapa private je za ključe.
? Kaj naredi [[-nodes]] pri ustvarjanju ključa?
= Ključ ni zaščiten z geslom
- Certifikat nima vmesnih overiteljev
- Ključ velja samo na tem strežniku
- Ustvari se samo javni ključ
- Ključ se ne shrani na disk
- Certifikat ne more biti preklican
! »No DES«: storitev lahko ključ prebere brez vpisa gesla, zato ga varujejo samo pravice datoteke.
? Apache po [[a2ensite splet]] strani še ne streže. Kaj je naslednje?
= [[systemctl reload apache2]]
- [[a2enconf splet]]
- [[apachectl configtest]]
- [[update-rc.d apache2 enable]]
- [[a2dissite 000-default]]
- [[a2enmod splet]]
! a2ensite ustvari samo povezavo. configtest preveri sintakso, naloži pa je ne.

# l-dsk|RAID, LVM in fstab
? Štirje diski po 2 TB v RAID 5. Koliko prostora imaš?
= 6 TB
- 8 TB
- 4 TB
- 5 TB
- 7 TB
- 3 TB
! Za pariteto gre velikost enega diska. 4 TB bi dala RAID 6 ali RAID 10.
? Koliko diskov lahko hkrati odpove v RAID 6, ne da izgubiš podatke?
= Dva
- Enega
- Tri
- Polovico
- Nobenega
- Enega, drugega samo z rezervnim diskom
! RAID 6 ima dvojno pariteto. RAID 10 preživi dva samo, če nista v istem paru.
? [[lvextend -L +1G]] brez [[-r]] uspe, [[df -h]] pa kaže staro velikost. Kaj manjka?
= Povečanje datotečnega sistema
- Ponovni zagon strežnika
- Povečanje skupine VG
- Nov vnos v fstab
- Brisanje starih posnetkov LVM
- Ponovno formatiranje nosilca
! Povečan je samo nosilec. Za ext4 poženeš [[resize2fs]], [[-r]] pa to naredi sam.
? V katerem vrstnem redu gradiš LVM?
= pvcreate, vgcreate, lvcreate, mkfs
- vgcreate, pvcreate, lvcreate, mkfs
- pvcreate, lvcreate, vgcreate, mkfs
- mkfs, pvcreate, vgcreate, lvcreate
- vgcreate, lvcreate, pvcreate, mkfs
- pvcreate, vgcreate, mkfs, lvcreate
! Fizični nosilec, skupina, logični nosilec, šele na njem datotečni sistem.
? Po ponovnem zagonu se polje pojavi kot /dev/md127 namesto md0. Kaj si izpustil?
= Zapis v mdadm.conf in [[update-initramfs -u]]
- Zapis v fstab z UUID
- Ukaz [[mdadm --assemble --force]]
- Oznako particije z [[e2label]]
- Datotečni sistem na polju
- Zapis v /etc/hosts
! Ob zagonu sistem polja iz initramfs ne pozna in mu da nadomestno ime.
? Zakaj v fstab raje UUID kot /dev/sdb1?
= Ime naprave se lahko po zagonu ali menjavi diska spremeni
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
? Kdaj se izvede [[30 2 * * 1]]?
= Vsak ponedeljek ob 2:30
- Vsak dan januarja ob 2:30
- Prvega v mesecu ob 2:30
- Vsak ponedeljek ob 30 in 2 uri
- Vsako uro v ponedeljek, od 2. do 30. minute
- Prvega januarja ob 2:30
! Polja: minuta, ura, dan v mesecu, mesec, dan v tednu.
? vsftpd javi »refusing to run with writable root inside chroot()«. Kaj dodaš?
= [[allow_writeable_chroot=YES]]
- [[write_enable=NO]]
- [[chroot_local_user=NO]]
- [[pasv_enable=YES]]
- [[anonymous_enable=YES]]
- [[local_umask=022]]
! Uporabnik je zaprt v mapo, v katero sme pisati. Rešitev je tudi nezapisljiv koren z zapisljivo podmapo.
? Prijava FTP prek požarnega zidu uspe, izpis mape pa obvisi. Kaj manjka?
= Dovoljen obseg vrat za pasivni način
- Dovoljena vrata TCP 22
- Dovoljena vrata UDP 21
- Pravica branja na domači mapi
- Dovoljen ICMP od odjemalca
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
- Podatki se šifrirajo z drugim algoritmom
- Odjemalec ne potrebuje certifikata
- Strežnik lahko posluša na TCP
- Promet se pred šifriranjem stisne
- Odjemalci dobijo stalne naslove
! Zaščiti in skrije kontrolni kanal, zato strežnika ni mogoče zlahka odkriti. Certifikati so še vedno potrebni.
? Kaj naredi [[push "route 192.168.50.0 255.255.255.0"]]?
= Odjemalcu doda pot do omrežja podjetja prek tunela
- Strežniku doda pot do odjemalcev
- Ves promet odjemalca preusmeri v tunel
- Omrežju podjetja doda pot do odjemalcev
- Strežnikom v podjetju odpre požarni zid
- Odjemalcu nastavi naslov iz 192.168.50.0/24
! Ves promet preusmeri [[redirect-gateway]]. Pot nazaj moraš na prehodu podjetja nastaviti posebej.

# l-adt|Linux v domeni AD
? [[realm discover skills.local]] ne najde domene, ping do DC01 po naslovu IP dela. Kaj je vzrok?
= Linux ne uporablja DNS domenskega krmilnika
- Paket samba ni nameščen
- Računalnik še nima računa v AD
- Ura odstopa od DC01 za 2 minuti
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
? V sudoers želiš dati pravice skupini iz AD. Kako se začne vrstica?
= Z znakom %
- Z znakom @
- Z znakom #
- Z besedo group:
- Z znakom $
- Z znakom +
! Brez % bi sudo ime razumel kot uporabnika. Pri polnih imenih dodaš še @domena.
? [[kinit]] javi »Clock skew too great«. Kaj popraviš?
= Sinhronizacijo časa z DC
- Časovni pas v /etc/timezone
- Veljavnost vozovnice v krb5.conf
- Geslo računalnika v AD
- Zapis PTR za DC
- Dolžino ključa v keytab
! Kerberos dovoli 5 minut razlike v času UTC, zato časovni pas sam po sebi ne vpliva.

# l-sysd|Storitve in diagnostika
? Kaj naredi [[systemctl enable nginx]] brez [[--now]]?
= Zažene se ob naslednjem zagonu sistema, zdaj pa ne
- Zažene se takoj in ob vsakem zagonu
- Zažene se takoj, po zagonu sistema pa ne
- Dovoli zagon navadnim uporabnikom
- Ustvari datoteko enote, če je ni
- Zažene se ob prvi prijavi uporabnika
! Takojšen zagon je [[start]], oboje skupaj [[enable --now]].
? Spremenil si datoteko enote .service. Kaj poženeš pred [[restart]]?
= [[systemctl daemon-reload]]
- [[systemctl reset-failed]]
- [[systemctl reenable]]
- [[systemctl isolate]]
- [[systemctl enable --now]]
- [[journalctl --rotate]]
! systemd mora datoteke enot znova prebrati, sicer uporabi staro različico.
? [[ss -tlnp]] kaže 127.0.0.1:3306. Kaj to pomeni za druge strežnike?
= Do baze ne morejo, ker posluša samo lokalno
- Do baze lahko, če poznajo geslo
- Do baze ne morejo zaradi požarnega zidu
- Do baze lahko samo prek UDP
- Do baze lahko samo iz istega podomrežja
- Do baze lahko, če je v DNS zapis zanjo
! Za dostop od drugod mora biti 0.0.0.0 ali naslov strežnika. Požarnega zidu ss ne kaže.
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
- Datoteka je v smetnjaku
- df se osveži šele ob zagonu
- Prostor je rezerviran za root
- Dnevnik se je samodejno znova ustvaril enako velik
- Prostor se sprosti po [[sync]]
! Prostor se sprosti, ko proces datoteko zapre ali se znova zažene. Najde ga [[lsof +L1]].
? Kaj naredi [[systemctl mask]] v primerjavi z [[disable]]?
= Prepreči vsak zagon, tudi ročnega in odvisnega
- Skrije storitev z izpisa, a jo pusti teči
- Storitev ustavi samo do ponovnega zagona
- Odstrani paket, nastavitve pa ohrani
- Zažene storitev z nižjimi pravicami
- Zamrzne njeno različico ob posodobitvah
! Pri disable jo lahko še vedno zažene druga enota ali ti ročno.
`)];
/* Dodatne napačne možnosti za poglavja Priprave (po vrsti: najprej njihov kviz, nato »napake«), da je tudi tam izbor vsakič drugačen. */
window.KVIZ_PRIP={
strategija:[
 ["MST → trunki in EtherChannel → OSPF → VTP in VLAN-i → SVI in HSRP","SVI in HSRP → OSPF → MST → trunki in EtherChannel → VTP in VLAN-i"],
 ["VLAN nastane, a ostane suspendiran do potrditve primarnega","Ukaz se shrani in izvede ob naslednjem ponovnem zagonu"],
 ["Ali sta na obeh straneh enaka številka vmesnika Tunnel in opis","Ali je naslov Loopback0 v OSPF"],
 ["Vrstice, v katerih sta hkrati interface in ip address","Samo prvo vrstico z interface in prvo z ip address"],
 ["Samo nastavitve vmesnikov, ker so zapisane v flash","VLAN-i in gesla, ker so v NVRAM"]],
topologija:[
 ["Da, a šele ko ročno spremeniš prioriteto STP","Ne, ker DSW-01 brez DSW-02 ne prenaša prometa"],
 ["9","12"],
 ["Loopback1 z 10.20.100.1/32 in oglaševanje v EIGRP","SVI Vlan100 z 10.20.100.1/24 na RTR-BR-02"],
 ["ip address 10.1.30.2 255.255.255.0 in standby 130 ip 10.1.30.1","ip address 10.1.30.3 255.255.255.0 in standby 30 ip 10.1.130.1"],
 ["198.51.100.7, ker je .8 broadcast","198.51.100.14"],
 ["RTR-HQ-02 ne podpira CDP, zato je prikazan na napačnih vratih","Čas holdtime soseda RTR-HQ-02 je potekel"]],
osnove:[
 ["Ime domene brez imena naprave","Naslov vmesnika Loopback0"],
 ["Tip 6 (AES)","Tip 8 (PBKDF2)"],
 ["login local na line vty, brez transport input","enable secret in transport input ssh na line vty"],
 ["timezone","utc-offset"],
 ["Skills!geslo","S2027geslo"],
 ["Na VTY manjka transport input ssh","Verzija 1.99 dovoli samo odjemalce SSHv1"],
 ["Uporabnik nima privilegija 15","Ključ RSA je krajši od 1024 bitov"]],
vlan:[
 ["V načinu vmesnika trunk proti DSW-02","Pod interface Vlan1"],
 ["Odstrani VLAN 999 s seznama, ostali ostanejo","Dovoli vse VLAN-e do 999"],
 ["STP na obeh straneh izklopi vsa vrata v VLAN 1","Označen promet VLAN 999 se na obeh straneh zavrže"],
 ["Ali ima ASW-01 naslov na SVI Vlan130","Ali je ASW-01 nastavljen kot primarni strežnik"],
 ["Da MST teče samo na trunkih proti DSW-01","Da ASW-01 spreminja regijo MST na ostalih stikalih"],
 ["Stikalo teče v verziji 1, domena pa zahteva verzijo 3","Pruning je izklopljen, zato se VLAN-i ne prenesejo"],
 ["VTP je izbrisal VLAN 110 zaradi višje revizije","Native VLAN 999 ni označen, zato trunk zavrže ostale"]],
stp:[
 ["Ime, revizija in verzija VTP","Ime, prioriteta in hello čas"],
 ["Nastavi prioriteto 5000 samo za VLAN 1","Zaokroži na 8192"],
 ["Na vrata DSW proti usmerjevalnikom RTR-HQ","Na vsa vrata v stanju alternate"],
 ["Stikalo prevzame vlogo root, če ima nižjo prioriteto","Vrata zavržejo BPDU-je in normalno prenašajo promet"],
 ["show spanning-tree root","show spanning-tree vlan 1"],
 ["Nativni VLAN se na vratih ne ujema (PVID)","UDLD je zaznal enosmerno povezavo"],
 ["Instanca 1 ima preveč VLAN-ov, da bi veljala","VLAN 1 mora biti v instanci 0, sicer stikalo ne kandidira"]],
etherchannel:[
 ["on – on","passive – active"],
 ["(D) – vrata brez povezave","(w) – čaka na združitev"],
 ["Na globalni ravni s port-channel load-balance","Na prvem članu, drugi ga prevzamejo"],
 ["Ker se sicer izbrišejo naslovi MAC na vratih","Ker ukaz sicer velja samo za prvi vmesnik v obsegu"],
 ["Root guard na obeh koncih Port-channela","Loop guard na vseh članih skupine"],
 ["Sosed je v načinu on in zavrača LACP zaradi hitrosti","Dosežena je največja dovoljena velikost skupine"]],
l3:[
 ["»Prehod naj bo dosegljiv najpozneje v 1 sekundi«","»Navidezni naslov naj bo prvi v omrežju«"],
 ["Ko uplink pade, se prioriteta poveča za 60, da prehod ostane","Ko uplink pade, se po 60 sekundah zamenja navidezni naslov"],
 ["DSW-02 zavrača RA drugih naprav na istem VLAN-u","DSW-02 oglaša predpono brez zastavice A"],
 ["Ker ima VLAN 140 previsoko številko za SVI","Ker HSRP za VLAN 140 še ni aktiven"],
 ["Stikalo usmerja samo prek OSPF, ne med VLAN-i z lastnimi naslovi","SVI padejo v stanje down, dokler ni privzete poti"],
 ["DSW-02 ima napačno masko na Vl110, zato ne vidi soseda na ravni ICMP","Skupina 110 je prevelika za HSRP verzije 1, zato se ne zažene"]],
ospf:[
 ["Ker network na vmesniku izklopi BFD","Ker se z network območja ne da določiti"],
 ["Različna router-id","Različni časi hello"],
 ["10.1.0.0/19","10.1.0.0/17"],
 ["Metrika privzete poti je višja od 1","DSW-ja imata vklopljen passive-interface default"],
 ["default-information originate na RTR-HQ","ip ospf hello-interval 1 na obeh straneh"],
 ["Cena vmesnika je 1, zato je povezava neuporabna","Številka procesa se razlikuje od soseda"],
 ["Različna čas hello in dead","Podvojen router-id v območju"]],
rob:[
 ["Prevajanje deluje samo za ICMP","Vsak paket dobi drug naslov"],
 ["Blok je v tabeli samo kot statična pot v Null0","Manjka neighbor … activate za IPv6"],
 ["Ali je v ACL na koncu izrecni permit any","Ali ima ponudnik pot do 10.0.0.0/8"],
 ["Sosed je sprejel sejo in čaka na prve poti","Usmerjevalnik je izbran za aktivnega v paru"],
 ["Številko AS soseda","Število oglašenih predpon"],
 ["Zunanji vmesnik je napačen, mora biti Loopback1","Čas prevodov je potekel, zato so števci 0"]],
wan:[
 ["Ker crypto map dovoli samo en protokol na vmesnik","Ker EIGRP zahteva vmesnik s privatnim naslovom"],
 ["keyring ← proposal; policy ← profile; transform-set ← IPsec profil","proposal ← keyring; policy ← transform-set; IKEv2 profil ← IPsec profil"],
 ["Naslov druge strani tunela","Vmesnik proti DSW-01"],
 ["Ključ PSK je na eni strani napačen","Druga stran šifrira z drugim algoritmom in zavrača prejete pakete v prvi fazi"],
 ["Da se TCP seje delijo po obeh tunelih","Da GRE prenaša multicast"],
 ["Ponudnik na povezavi omejuje promet GRE","Številka tunela se na drugi strani ne ujema"]],
eigrp:[
 ["Pasovna širina in zakasnitev vmesnikov","Maska naslovov Loopback"],
 ["offset-list","metric weights"],
 ["Ker se sicer redistribuirajo samo poti z oznako","Ker brez metrike EIGRP poti razglasi za povezane"],
 ["Pod key chain","Pod vmesnikom tunela"],
 ["OSPF in EIGRP se med seboj izklopita na skupnih vmesnikih","Poti dobijo naključno oznako, zato jih sosedje zavržejo"],
 ["Loopback1 ni nastavljen kot stub","Ključ overjanja na tunelu se ne ujema s sosedom, zato vmesnika ni na seznamu"]],
pe:[
 ["Naslov IP podvmesnika","Native VLAN na trunku stikala"],
 ["access vlan 100 z vklopljenim portfast","trunk, na katerem je dovoljen samo native VLAN"],
 ["Ker samodejno odgovarja na zahteve ARP drugih naprav","Ker se v EIGRP oglaša brez stavka network"],
 ["Vse naslove, ki so že v najemu","Naslov tunela do RTR-HQ"],
 ["Ukaz encapsulation manjka, zato podvmesnik ne deluje","Glavni vmesnik mora imeti svoj naslov IP"]],
varnost:[
 ["Na vratih, kjer je vklopljen portfast","Na vseh vratih v VLAN 110"],
 ["Da stikalo ne beleži vezav v bazo","Da odjemalci dobijo naslov brez posrednika"],
 ["ntp server 10.255.0.11 key 1","ntp access-group serve 10.255.0.11"],
 ["Dovoli samo ukaze show uporabnikom z ACL","Omeji število hkratnih sej SSH"],
 ["switchport port-security aging time","switchport port-security violation protect"],
 ["Snooping deluje šele po ponovnem zagonu stikala","VLAN 120 preprečuje delovanje VLAN 110"]],
preverjanje:[
 ["Ali je NAT na RTR-HQ vklopljen za 10.20.100.0/24","Ali ima PE-02 naslov v istem omrežju kot DSW-01"],
 ["Vmesnik je v err-disabled","Vmesnik čaka na naslov od DHCP"],
 ["Duplikat naslova IP na izvoru","TTL na izvoru je prenizek"],
 ["show interfaces Vlan110 switchport","show vlan brief"],
 ["RTR-BR-01 ima napačen naslov na podvmesniku LAN","HSRP v CL ravno menja aktivno napravo"],
 ["DSW-01 ima na vmesniku masko /24 namesto /30","Na RTR-HQ-01 je vmesnik administrativno izklopljen"]]};
})();
