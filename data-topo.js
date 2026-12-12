/* Vodena lekcija topologije modula A (PDF 20. 11. 2026) in končni kviz.
   Korak: {t:naslov, x:razlaga, hi:[naprave], q:{k:'click'|'mc', q, a, o}, why, tbl}
   click: a = seznam pravilnih naprav; mc: o = možnosti, a = indeks pravilne. */
window.LESSON=[
{t:'Tri lokacije',x:'Modul A ima centralno lokacijo (CL) in dve poslovni enoti (PE-01, PE-02). Povezuje jih ponudnik.',
 hi:['RTR-ISP'],
 q:{k:'click',q:'Klikni napravo, prek katere gre ves promet med lokacijami.',a:['RTR-ISP']},
 why:'RTR-ISP je »internet«. Lokacije med seboj nimajo neposrednih povezav – zato bodo potrebni tuneli.'},

{t:'CL ima tri nivoje',x:'Dostopna stikala (ASW) za računalnike, distribucijski L3 stikali (DSW) in robna usmerjevalnika (RTR-HQ).',
 hi:['ASW-01','ASW-02','ASW-03','DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Kateri nivo usmerja promet med VLAN-i v CL?',o:['ASW – dostopna stikala','DSW – distribucijski L3 stikali','RTR-HQ – robna usmerjevalnika'],a:1},
 why:'DSW sta L3 stikali (ikona s puščicami na vse strani). Na njiju so SVI vmesniki in HSRP – privzeti prehodi za uporabnike.'},

{t:'Dostopna stikala',x:'Na ASW-01, ASW-02 in ASW-03 se priklopijo računalniki. ASW-01 je povezan z ASW-02 in ASW-03.',
 hi:['ASW-01','ASW-02','ASW-03'],
 q:{k:'click',q:'Klikni dostopno stikalo, ki NI neposredno povezano z distribucijo.',a:['ASW-01']},
 why:'ASW-01 pride do DSW samo prek ASW-02 ali ASW-03. Trikotnik ASW-01–02–03 je zanka, zato STP blokira eno povezavo.'},

{t:'Dvojna povezava',x:'Med ASW-02 in ASW-03 sta dve vzporedni povezavi.',
 hi:['ASW-02','ASW-03'],
 q:{k:'mc',q:'Kaj narediš z dvema vzporednima povezavama?',o:['Eno ugasneš','Združiš ju v EtherChannel (LACP)','Obe nastaviš kot access'],a:1},
 why:'LACP (odprt standard) ju združi v en Port-channel. Brez tega bi STP eno povezavo blokiral.'},

{t:'Uplinki',x:'ASW-02 je priklopljen na DSW-01, ASW-03 pa na DSW-02. Te povezave so trunki.',
 hi:['ASW-02','ASW-03','DSW-01','DSW-02'],
 q:{k:'click',q:'Na katero stikalo je priklopljen ASW-03?',a:['DSW-02']},
 why:'Trunk prenaša vse uporabniške VLAN-e. Naloga skoraj vedno zahteva: dovoli samo potrebne VLAN-e.'},

{t:'DSW-01 ↔ DSW-02',x:'Med distribucijskima stikaloma so štiri povezave. V PDF-ju sta obe stikali označeni »DSW-01« – desno je DSW-02.',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'Kaj nastaviš na teh štirih povezavah?',o:['4 ločene L3 povezave','En EtherChannel v trunk načinu','Nič, so rezerva'],a:1},
 why:'Štiri povezave = en Port-channel (trunk). Po njem teče promet VLAN-ov med obema DSW in HSRP sporočila.'},

{t:'Privzeti prehod',x:'Uporabniki so v VLAN-ih 110, 120, 130 in 140. Njihov prehod je navidezni naslov .1, ki si ga delita DSW-ja.',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'Kaj se zgodi, ko DSW-01 odpove?',o:['Uporabniki ostanejo brez prehoda','DSW-02 prevzame naslov .1 (HSRP)','Promet gre prek ASW-01'],a:1},
 why:'HSRP: eno stikalo je aktivno, drugo čaka. Leta 2024: prvo stikalo aktivno za VLAN 110/120, drugo za 130/140.'},

{t:'STP root',x:'MST razdeli VLAN-e v dve instanci: 1 (VLAN 110, 120) in 2 (VLAN 130, 140).',
 hi:['DSW-01','DSW-02'],
 q:{k:'mc',q:'DSW-01 je aktiven HSRP za VLAN 110. Kdo naj bo root za instanco 1?',o:['DSW-01','DSW-02','ASW-01'],a:0},
 why:'Root in aktivni prehod na istem stikalu – promet ne hodi po nepotrebnem čez povezavo med DSW-jema.'},

{t:'Robna usmerjevalnika',x:'RTR-HQ-01 in RTR-HQ-02 povezujeta CL s ponudnikom. Vsak DSW je povezan z obema – povezave se križajo.',
 hi:['DSW-01','DSW-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Koliko L3 povezav je med DSW-jema in RTR-HQ?',o:['2','4','8'],a:1},
 why:'Štiri povezave /30, vsaka svoje omrežje. Na njih teče OSPF. Če pade en usmerjevalnik ali en DSW, pot še vedno obstaja.'},

{t:'Meja protokolov',x:'Znotraj CL teče OSPF, čez tunele do poslovnih enot EIGRP. Na RTR-HQ sta še NAT in BGP do ponudnika.',
 hi:['RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Kje narediš redistribucijo OSPF ↔ EIGRP?',o:['Na DSW-01 in DSW-02','Na RTR-HQ-01 in RTR-HQ-02','Na RTR-ISP'],a:1},
 why:'Redistribucija je vedno na meji dveh protokolov – tu sta to oba RTR-HQ.'},

{t:'Ponudnik',x:'Modre povezave so WAN. Leta 2024 sta bila dva ponudnika (INET in MPLS), zdaj je en sam: RTR-ISP.',
 hi:['RTR-ISP','RTR-HQ-01','RTR-HQ-02','RTR-BR-01','RTR-BR-02'],
 q:{k:'mc',q:'Kako varno povežeš PE s CL, da čez povezavo tečejo tudi usmerjevalni protokoli?',o:['S statičnim NAT','Z GRE tunelom, zaščitenim z IPsec','S trunkom čez ponudnika'],a:1},
 why:'GRE prenaša multicast (EIGRP), IPsec (IKEv2) ga šifrira. To je bil cel sklop naloge 2024.'},

{t:'PE-01',x:'Poslovna enota PE-01 ima usmerjevalnik RTR-BR-01 in za njim stikalo ASW-BR-01.',
 hi:['RTR-BR-01','ASW-BR-01'],
 q:{k:'mc',q:'Kako dobijo VLAN-i na PE-01 prehod, če ima RTR-BR-01 eno povezavo do stikala?',o:['Router-on-a-stick (podvmesniki)','HSRP','EtherChannel'],a:0},
 why:'Na RTR-BR-01 podvmesnik, npr. Gi0/0/1.100 z encapsulation dot1Q 100. Vrata na stikalu so trunk.'},

{t:'PE-02',x:'PE-02 ima samo usmerjevalnik. V PDF-ju je napačno označen »RTR-BR-01« – to je RTR-BR-02.',
 hi:['RTR-BR-02'],
 q:{k:'click',q:'Klikni usmerjevalnik poslovne enote brez stikala.',a:['RTR-BR-02']},
 why:'Brez stikala LAN simuliraš z vmesnikom Loopback (npr. 10.20.100.1/24) in ga oglašuješ v EIGRP.'},

{t:'Dva tunela',x:'Vsaka poslovna enota ima tunel do RTR-HQ-01 in do RTR-HQ-02 – če en odpove, ostane drugi.',
 hi:['RTR-BR-01','RTR-BR-02','RTR-HQ-01','RTR-HQ-02'],
 q:{k:'mc',q:'Kako v EIGRP določiš, kateri tunel je primarni?',o:['Z bandwidth na tunelu (1024 / 512)','Z IP naslovom','Z imenom naprave'],a:0},
 why:'EIGRP metrika upošteva bandwidth in delay. Leta 2024: primarni tunel 1024 Kb, rezervni 512 Kb.'},

{t:'2024 → 2027',x:'Naloga bo zelo podobna 2024. Naprave se ujemajo takole:',
 hi:[],
 tbl:[['2024','2027'],['SW-ACCESS-CB-01/02','ASW-01/02/03'],['SW-CORE-CB-01/02','DSW-01/02'],['R-INET / R-MPLS','RTR-HQ-01/02'],['ISP INET / MPLS','RTR-ISP'],['R-BR-CB-01','RTR-BR-01/02']],
 q:{k:'mc',q:'Kateri napravi iz 2024 ustreza DSW-01?',o:['SW-ACCESS-CB-01','SW-CORE-CB-01','R-DC-CB-01'],a:1},
 why:'Zdaj poznaš vse naprave. Ukaze zanje vadiš v Igri s karticami.'}
];

/* Končni kviz: k='click' (klikni napravo) ali 'mc' */
window.TOPO_QUIZ=[
{k:'click',q:'Na katero distribucijsko stikalo je priklopljen ASW-02?',a:['DSW-01']},
{k:'click',q:'Na katero distribucijsko stikalo je priklopljen ASW-03?',a:['DSW-02']},
{k:'click',q:'Katero dostopno stikalo NI neposredno povezano z distribucijo?',a:['ASW-01']},
{k:'click',q:'Klikni stikalo z EtherChannelom iz štirih povezav.',a:['DSW-01','DSW-02']},
{k:'click',q:'Klikni dostopno stikalo z dvojno povezavo.',a:['ASW-02','ASW-03']},
{k:'click',q:'Kateri usmerjevalnik povezuje vse tri lokacije?',a:['RTR-ISP']},
{k:'click',q:'Kateri usmerjevalnik ima za sabo stikalo ASW-BR-01?',a:['RTR-BR-01']},
{k:'click',q:'Klikni usmerjevalnik poslovne enote brez stikala.',a:['RTR-BR-02']},
{k:'click',q:'Klikni napravo, kjer bo redistribucija OSPF ↔ EIGRP.',a:['RTR-HQ-01','RTR-HQ-02']},
{k:'click',q:'Klikni napravo, ki bo privzeti prehod za VLAN 110.',a:['DSW-01','DSW-02']},
{k:'click',q:'Kje nastaviš router-on-a-stick?',a:['RTR-BR-01']},
{k:'click',q:'Kje bo NAT za internet iz CL?',a:['RTR-HQ-01','RTR-HQ-02']},
{k:'mc',q:'Koliko fizičnih povezav je med DSW-01 in DSW-02?',o:['2','3','4'],a:2},
{k:'mc',q:'Koliko fizičnih povezav je med ASW-02 in ASW-03?',o:['1','2','4'],a:1},
{k:'mc',q:'S koliko RTR-HQ usmerjevalniki je povezan DSW-02?',o:['Z enim','Z obema','Z nobenim'],a:1},
{k:'mc',q:'Kateri protokol teče med DSW in RTR-HQ?',o:['EIGRP','OSPF','BGP'],a:1},
{k:'mc',q:'Kateri protokol teče čez tunele do PE?',o:['EIGRP','RIP','STP'],a:0},
{k:'mc',q:'Kateri protokol uporabiš proti ponudniku RTR-ISP?',o:['OSPF','BGP','VTP'],a:1},
{k:'mc',q:'Kaj je narobe v uradnem PDF-ju topologije?',o:['Manjka RTR-ISP','Dve napravi imata enako ime (DSW-01, RTR-BR-01)','ASW-01 nima povezav'],a:1}
];
