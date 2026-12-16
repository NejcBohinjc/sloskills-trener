/* Vodena lekcija topologije modula A (PDF 20. 11. 2026) in končni kviz.
   Korak: {t:naslov, x:razlaga, hi:[naprave], q:{k:'click'|'mc', q, a, o}, why, tbl}
   click: a = seznam pravilnih naprav; mc: o = možnosti, a = indeks pravilne. */
window.LESSON=[
{t:'Tri lokacije',x:'Modul A ima centralno lokacijo (CL) in dve poslovni enoti (PE-01, PE-02). Fizično jih povezuje samo ponudnik RTR-ISP, ki zasebnih omrežij ne pozna. Vsaka PE ima GRE tunel do obeh RTR-HQ, med PE-jema tunela ni.',
 hi:['RTR-ISP'],
 q:{k:'mc',q:'Po kateri poti gre promet iz LAN-a PE-01 v LAN PE-02?',o:['RTR-BR-01 → RTR-ISP → RTR-BR-02, nešifrirano po javnem omrežju','Po tunelu do RTR-HQ, nato po drugem tunelu do RTR-BR-02','Ne gre – brez tunela med PE-jema ni poti','RTR-BR-01 → RTR-ISP → RTR-BR-02 po IPsec, ker sta oba konca šifrirana'],a:1},
 why:'RTR-ISP zasebnih omrežij ne pozna, zato je edina pot čez tunele: PE-01 → RTR-HQ → PE-02 (hub and spoke). EIGRP to pot nauči, ker sta tunela na RTR-HQ ločena vmesnika (split horizon je ne blokira).'},

{t:'CL ima tri nivoje',x:'Dostopna stikala (ASW) za računalnike, distribucijski L3 stikali (DSW) in robna usmerjevalnika (RTR-HQ). Na DSW-jih so SVI in HSRP: DSW-01 je aktiven za VLAN 110/120, DSW-02 za 130/140.',
 hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'PC v VLAN 110 pošlje paket strežniku v VLAN 130. Katera naprava paket prva usmeri (L3)?',o:['DSW-02, ker je aktiven za ciljni VLAN 130','DSW-01, ker je aktiven HSRP za izvorni VLAN 110','RTR-HQ-01, ker je prvi usmerjevalnik','Dostopno stikalo, na katerem je PC'],a:1},
 why:'PC pošlje paket svojemu privzetemu prehodu – navideznemu naslovu VLAN-a 110, ki ga ima aktivni DSW-01. Ta usmeri v VLAN 130 kar sam (ima SVI za vse VLAN-e), ne glede na to, kdo je aktiven za 130.'},

{t:'Dostopna stikala',x:'ASW-01 je povezan z ASW-02 in ASW-03, ti dve sta povezani med sabo, vsako pa ima en uplink na distribucijo.',
 hi:['ASW-01','ASW-02','ASW-03'],
 q:{k:'mc',q:'Uplink ASW-02 → distribucija odpove. Po kateri najkrajši poti pride ASW-01 do DSW-01?',o:['ASW-01 → ASW-02 → ASW-03 → DSW-02 → DSW-01','ASW-01 → ASW-03 → DSW-02 → DSW-01','ASW-01 → ASW-03 → ASW-02 → DSW-01','Ne pride, dokler STP ne odblokira povezave ASW-01–ASW-02'],a:1},
 why:'ASW-02 je bil edini neposredni uplink na DSW-01. Ostane pot ASW-03 → DSW-02 → Port-channel → DSW-01. STP (RSTP/MST) to preklopi v nekaj sekundah.'},

{t:'Dvojna povezava',x:'Med ASW-02 in ASW-03 sta dve vzporedni povezavi. Naloga 2024 zahteva LACP z oznako 10.',
 hi:['ASW-02','ASW-03'],
 q:{k:'mc',q:'Na ASW-02 je channel-group 10 mode active, na ASW-03 channel-group 10 mode on. Kaj se zgodi?',o:['Deluje – active in on sta združljiva','Port-channel se ne vzpostavi: on ne pošilja LACP paketov, active pa jih čaka','Deluje, a samo kot PAgP','Deluje, ker je mode on vedno združljiv z vsemi načini'],a:1},
 why:'Združljivo je active–active ali active–passive (LACP), desirable–desirable/auto (PAgP) in on–on (statično). Mešanica on z LACP/PAgP ne deluje.'},

{t:'Uplinki',x:'ASW-02 in ASW-03 imata vsak en uplink na distribucijo (vsak na drug DSW). Te povezave so trunki.',
 hi:['ASW-02','ASW-03','DSW-01','DSW-02'],
 q:{k:'click',q:'DSW-02 odpove. Klikni dostopno stikalo, ki izgubi svoj edini neposredni uplink.',a:['ASW-03']},
 why:'ASW-03 je priklopljen na DSW-02, ASW-02 na DSW-01. Naloga skoraj vedno zahteva: na trunku dovoli samo potrebne VLAN-e.'},

{t:'DSW-01 ↔ DSW-02',x:'Med distribucijskima stikaloma so štiri povezave, združene v en Port-channel (trunk). V PDF-ju sta obe stikali označeni »DSW-01« – desno je DSW-02.',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'Ena od štirih povezav v Port-channelu odpove. Kaj se zgodi?',o:['Port-channel pade, dokler ne popraviš povezave','Port-channel ostane gor s tremi povezavami, promet se razporedi po njih','STP blokira celoten Port-channel in preklopi na ASW pot','HSRP preklopi aktivno vlogo na DSW-02'],a:1},
 why:'Port-channel deluje, dokler je gor vsaj ena povezava. STP vidi en logičen vmesnik, zato ne preračunava, HSRP pa tega niti ne opazi.'},

{t:'Privzeti prehod',x:'Uporabniki so v VLAN-ih 110, 120, 130 in 140. Njihov prehod je navidezni naslov .1, ki si ga delita DSW-ja (HSRP).',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'DSW-01 ima za VLAN 110 prioriteto 150, DSW-02 privzeto 100, preempt ni nastavljen. DSW-01 se ponovno zažene. Kdo je aktiven, ko se vrne?',o:['DSW-01, ker ima višjo prioriteto','DSW-02 – brez preempt DSW-01 aktivne vloge ne prevzame nazaj','Oba, dokler se ne izvolita znova','DSW-01, ker ima nižji IP naslov'],a:1},
 why:'Višja prioriteta odloča le pri volitvah. Ko je DSW-02 že aktiven, ga DSW-01 izpodrine samo s standby … preempt – zato ga naloga 2024 izrecno zahteva.'},

{t:'STP root',x:'MST razdeli VLAN-e v dve instanci: 1 (VLAN 110, 120) in 2 (VLAN 130, 140). Root naj bo na istem stikalu kot aktivni HSRP.',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'DSW-02 je aktiven HSRP za VLAN 130 in 140. Kaj nastaviš na DSW-02?',o:['spanning-tree mst 1 root primary in spanning-tree mst 2 root secondary','spanning-tree mst 2 root primary in spanning-tree mst 1 root secondary','spanning-tree vlan 130,140 root primary','spanning-tree mst 0 root primary'],a:1},
 why:'Instanca 2 = VLAN 130/140, zato je DSW-02 root za mst 2 in rezerva za mst 1. Ukaz spanning-tree vlan … je za PVST, ne za MST.'},

{t:'Robna usmerjevalnika',x:'RTR-HQ-01 in RTR-HQ-02 povezujeta CL s ponudnikom. Vsak DSW je povezan z obema – povezave se križajo. Vse so L3 (/30).',
 hi:['DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Koliko ločenih /30 omrežij potrebuješ za povezave DSW ↔ RTR-HQ in RTR-HQ ↔ RTR-ISP skupaj?',o:['4','5','6','8'],a:2},
 why:'DSW ↔ RTR-HQ: 2 × 2 = 4, RTR-HQ ↔ RTR-ISP: 2. Skupaj 6. Na DSW so te povezave routed vrata (no switchport).'},

{t:'Meja protokolov',x:'Znotraj CL teče OSPF, čez tunele do poslovnih enot EIGRP. Na RTR-HQ sta še NAT in BGP do ponudnika. Redistribucija OSPF ↔ EIGRP je na obeh RTR-HQ.',
 hi:['RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Kaj MORAŠ podati, ko v EIGRP redistribuiraš OSPF poti?',o:['Ključno besedo subnets','Metriko (bandwidth delay reliability load MTU) ali default-metric','route-map z oznako (tag)','Nič – EIGRP metriko izračuna sam iz OSPF stroška'],a:1},
 why:'Brez začetne metrike EIGRP redistribuiranih poti (razen connected/static) ne oglaša. subnets je stara zahteva pri redistribuciji V OSPF. Tag z route-map prepreči zanke pri dveh točkah redistribucije – priporočeno, ni pa obvezno.'},

{t:'Ponudnik',x:'Modre povezave so WAN. Leta 2024 sta bila dva ponudnika (INET in MPLS), zdaj je en sam: RTR-ISP. Do PE vodijo GRE tuneli, zaščiteni z IPsec (IKEv2).',
 hi:['RTR-ISP','RTR-HQ-01','RTR-HQ-02','RTR-BR-01','RTR-BR-02'],
 q:{k:'mc',q:'Zakaj ne uporabiš samo IPsec (crypto map) brez GRE?',o:['Ker IPsec ne podpira IKEv2','Ker klasični IPsec ne prenaša multicasta, EIGRP pa sosede išče z 224.0.0.10','Ker IPsec ne deluje čez NAT','Ker brez GRE ne moreš nastaviti bandwidth'],a:1},
 why:'GRE zapakira multicast (EIGRP hello) v unicast, IPsec profil (tunnel protection) ga šifrira. Bandwidth bi šel nastaviti tudi na VTI, a VTI ni GRE.'},

{t:'PE-01',x:'Poslovna enota PE-01 ima usmerjevalnik RTR-BR-01 in za njim stikalo ASW-BR-01. RTR-BR-01 ima do stikala eno samo povezavo.',
 hi:['RTR-BR-01','ASW-BR-01'],
 q:{k:'mc',q:'RTR-BR-01 ima podvmesnik Gi0/0/1.100 z encapsulation dot1Q 100, vrata na ASW-BR-01 proti njemu pa so access VLAN 100. Pride PC v VLAN 100 do prehoda?',o:['Da, VLAN se ujema na obeh straneh','Ne – usmerjevalnik pričakuje označene okvirje, zato morajo biti vrata na stikalu trunk','Da, če je na stikalu ip routing','Ne – podvmesnik mora imeti isto številko kot fizična vrata'],a:1},
 why:'Access vrata pošiljajo neoznačene okvirje, podvmesnik z dot1Q 100 pa sprejme samo okvirje z oznako 100. Vrata na stikalu nastavi kot trunk (ali na usmerjevalniku dot1Q 100 native).'},

{t:'PE-02',x:'PE-02 ima samo usmerjevalnik. V PDF-ju je napačno označen »RTR-BR-01« – to je RTR-BR-02.',
 hi:['RTR-BR-02'],
 q:{k:'mc',q:'PE-02 nima stikala. Kako narediš, da RTR-HQ v EIGRP vidi LAN PE-02 (npr. 10.20.100.0/24)?',o:['Loopback z 10.20.100.1/24 in network ukaz v EIGRP','Fizični vmesnik brez kabla z naslovom in no shutdown','Statična pot do 10.20.100.0/24 na RTR-ISP','Null0 pot in redistribute static v EIGRP'],a:0},
 why:'Loopback je vedno gor, zato se omrežje oglašuje. Vmesnik brez kabla je down in ga EIGRP ne oglaša. Null0 bi delovalo, a ni LAN in naloga ga ne zahteva.'},

{t:'Dva tunela',x:'Vsaka poslovna enota ima tunel do RTR-HQ-01 in do RTR-HQ-02 – primarni (bandwidth 1024) in rezervni (512). Cilj tunela je javni naslov RTR-HQ.',
 hi:['RTR-BR-01','RTR-BR-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Tunel pride gor, nato EIGRP sosedstvo skače gor in dol, v dnevniku pa piše »temporarily disabled due to recursive routing«. Vzrok?',o:['Javno omrežje (cilj tunela) oglašuješ v EIGRP, zato se pot do cilja tunela uči čez sam tunel','Bandwidth na tunelih je različen (1024 / 512)','Manjka ip nat inside na tunelu','Hello in hold časovnika nista enaka na obeh straneh'],a:0},
 why:'V EIGRP oglašuj samo tunelska in LAN omrežja, nikoli javnih povezav do RTR-ISP. Različna časovnika EIGRP ne podre (sosed sprejme hold čas drugega), različen bandwidth pa je namenoma – določa primarni tunel.'},

{t:'2024 → 2027',x:'Naloga bo zelo podobna 2024. Naprave se ujemajo takole:',
 hi:[],
 tbl:[['2024','2027'],['SW-ACCESS-CB-01/02','ASW-01/02/03'],['SW-CORE-CB-01/02','DSW-01/02'],['R-INET / R-MPLS','RTR-HQ-01/02'],['ISP INET / MPLS','RTR-ISP'],['R-BR-CB-01','RTR-BR-01/02']],
 q:{k:'mc',q:'Koliko omrežnih naprav (brez računalnikov in strežnikov) ima modul A 2027?',o:['9','10','11','12'],a:2},
 why:'Zdaj poznaš vse naprave. Ukaze zanje vadiš v Igri s karticami.'}
];

/* Končni kviz: k='click' (klikni napravo) ali 'mc' */
window.TOPO_QUIZ=[
{k:'click',q:'DSW-01 odpove. Katero dostopno stikalo izgubi svoj edini neposredni uplink?',a:['ASW-02']},
{k:'click',q:'Katero dostopno stikalo pride do distribucije samo prek drugih dostopnih stikal?',a:['ASW-01']},
{k:'click',q:'Klikni napravo z največ fizičnimi povezavami.',a:['DSW-01','DSW-02']},
{k:'click',q:'DSW-02 je aktiven HSRP za VLAN 130/140. Klikni root za MST instanco 2.',a:['DSW-02']},
{k:'click',q:'Kje se na strani CL končajo GRE tuneli?',a:['RTR-HQ-01','RTR-HQ-02']},
{k:'click',q:'Kje nastaviš router-on-a-stick in DHCP za LAN poslovne enote?',a:['RTR-BR-01']},
{k:'click',q:'Klikni napravo, ki ne sme poznati nobenega zasebnega omrežja CL ali PE.',a:['RTR-ISP']},
{k:'click',q:'Kje v OSPF razširiš privzeto pot (default-information originate)?',a:['RTR-HQ-01','RTR-HQ-02']},
{k:'mc',q:'Koliko /30 omrežij potrebuješ za vse fizične L3 povezave (DSW↔RTR-HQ, RTR-HQ↔RTR-ISP, RTR-ISP↔RTR-BR)?',o:['6','7','8','10'],a:2},
{k:'mc',q:'Koliko GRE tunelov je v topologiji, če ima vsaka PE tunel do obeh RTR-HQ?',o:['2','3','4','6'],a:2},
{k:'mc',q:'Koliko Tunnel vmesnikov ima RTR-HQ-01?',o:['1','2','3','4'],a:1},
{k:'mc',q:'Koliko primarnih VTP v3 strežnikov za VLAN-e je lahko v domeni hkrati?',o:['En','Dva – po en na vsakem DSW','Vsak strežnik je primarni','Toliko, kolikor je MST instanc'],a:0},
{k:'mc',q:'Na DSW-01 so vse 4 povezave proti DSW-02 v channel-group 10 mode active, na DSW-02 pa le 3. Kaj pokaže show etherchannel summary na DSW-01?',o:['Vse 4 vrata (P)','Tri vrata (P), eno (I) ali (s) – brez LACP partnerja','Po10 (SD), vsa vrata (D)','Vse 4 vrata (H) – hot standby'],a:1},
{k:'mc',q:'HSRP verzija 2, skupina 110. Kateri MAC odgovori na ARP za navidezni naslov?',o:['0000.0c07.ac6e','0000.0c9f.f06e','0000.5e00.016e','MAC SVI vmesnika aktivnega DSW'],a:1},
{k:'mc',q:'Kateri vmesniki na RTR-HQ-01 so ip nat inside za uporabnike CL?',o:['Vmesnik proti RTR-ISP','Vmesnika proti DSW-01 in DSW-02','Loopback0','Tunnel vmesniki'],a:1},
{k:'mc',q:'Kakšen OSPF tip omrežja je smiseln na /30 povezavah DSW ↔ RTR-HQ?',o:['broadcast','point-to-point','non-broadcast','point-to-multipoint'],a:1},
{k:'mc',q:'eBGP med RTR-HQ-01 in RTR-ISP ostaja v stanju Active, ping med njima dela. Najverjetnejši vzrok?',o:['Napačen remote-as ali naslov soseda','Manjka network ukaz za LAN','Manjka redistribute ospf v BGP','Manjka ip nat outside'],a:0},
{k:'mc',q:'EIGRP sosedstvo čez tunel se ne vzpostavi, ping čez tunel dela. Kaj preveriš najprej?',o:['AS (pri imenovanem tudi AS v address-family) in passive-interface na tunelu','Bandwidth na tunelu','NAT na RTR-HQ','VTP domeno'],a:0},
{k:'mc',q:'Kaj je narobe v uradnem PDF-ju topologije?',o:['Manjka RTR-ISP','Dve napravi imata enako ime (DSW-01, RTR-BR-01)','ASW-01 nima povezav','PE-02 ima dve stikali'],a:1}
];
