/* Besedilo »na poli« ob vsakem točnem navodilu (zahteva uporabnika): kako bi isto stvar zapisala naloga na tekmovanju.
   Pola pove cilj, ne ukaza: algoritma in protokola ne imenuje, kadar ga moraš izbrati sam, naslove in imena pa ima v tabelah in na sliki.
   Vrstica: [@okolje ]vzorec ukaza :: besedilo. Velja prva, ki se ujema (od začetka ukaza, brez »do«). Okolje je del poziva v oklepaju in protokol (»config-router ospf«).
   $1 … = skupine vzorca. Besedilo »-« = pola tega ne zapiše (odpiranje načina, izhod), »=« = preverjanje. Nov ukaz potrebuje vrstico (test/pola.test.js). */
(function(){
const IOS=String.raw`
(configure terminal|conf t|end|exit.*|exit-.*)$ :: -
hostname :: Na vseh omrežnih napravah nastavite imena, kot narekuje tabela naprav.
no ip domain[- ]lookup :: Napačno vtipkan ukaz naj ne sproži iskanja v DNS.
enable secret :: Privilegirani način zaščitite z zgoščenim geslom.
no enable password :: V konfiguraciji ne sme biti gesel v berljivi obliki.
service password-encryption :: Vsa preostala gesla v konfiguraciji naj bodo šifrirana.
username \S+ privilege 15 secret :: Ustvarite lokalnega uporabnika s polnimi pravicami dostopa in zgoščenim geslom. Po prijavi naj bo takoj v privilegiranem načinu.
username \S+ privilege (\d+) secret :: Ustvarite uporabnika za podporo z omejenimi pravicami (raven $1) in zgoščenim geslom.
username .*common-criteria :: Ustvarite dodatnega uporabnika in mu dodelite lokalno politiko gesel. Geslo mora politiki ustrezati.
username :: Ustvarite lokalnega uporabnika z zgoščenim geslom.
ip domain[- ]name :: Omogočite zgolj in samo varen oddaljen dostop. Uporabite domeno iz tabele.
crypto key generate :: Omogočite zgolj in samo varen oddaljen dostop z dovolj dolgim ključem.
crypto key zeroize :: Obstoječi ključi na napravi niso ustrezni in jih je treba odstraniti.
ip ssh version :: Oddaljen dostop naj uporablja samo najnovejšo različico varnega protokola.
ip ssh time-out (\d+) :: Prijava, ki ni končana v $1 sekundah, naj se prekine.
ip ssh authentication-retries (\d+) :: Po $1 napačnih geslih naj se povezava prekine.
ip ssh source-interface :: Oddaljeni dostop z naprave naj ima vedno isti izvorni naslov.
line vty 0 4 :: Zahteva velja za prvih pet (5) navideznih terminalnih povezav.
line vty :: Zahteva velja za preostale navidezne terminalne povezave.
line con :: Zahteva velja za neposreden dostop prek konzole.
login local :: Preprečite prijavo brez lokalnega uporabniškega imena in gesla, tudi na konzoli.
transport input none :: Na vseh preostalih navideznih povezavah prepovejte vse protokole.
transport input :: Nešifriran oddaljeni dostop ne sme biti mogoč.
transport output :: Omejite, katere protokole sme uporabnik uporabiti za povezavo z naprave naprej.
exec-timeout (\d+) :: Neaktivna seja naj se samodejno prekine po $1 minutah.
logging synchronous :: Dnevniška sporočila na konzoli naj ne prekinjajo vnosa ukaza.
login block-for (\d+) attempts (\d+) within (\d+) :: Napravo zaščitite pred ugibanjem gesel: po $2 neuspelih prijavah v $3 sekundah naj se prijava blokira za $1 sekund.
login on-(failure|success) :: Uspešne in neuspešne prijave naj se zapišejo v dnevnik.
banner motd :: Pred prijavo naj se izpiše opozorilo, da je dostop dovoljen samo pooblaščenim.
copy running-config startup-config|write memory|wr$ :: Konfiguracija mora preživeti ponovni zagon naprave.
reload (in|cancel) :: -
aaa new-model :: Vklopite model AAA.
aaa authentication login default group :: Uporabniki naj se overijo na centralnem strežniku. Če ta ni dosegljiv, naj velja lokalna baza.
aaa authentication login :: Prijava naj privzeto uporablja lokalno bazo uporabnikov.
aaa authorization exec :: Uporabnik naj po prijavi dobi pravice, ki jih ima v lokalni bazi (dostop do ukazne vrstice).
aaa common-criteria :: Gesla morajo ustrezati lokalni politiki gesel iz navodil.
min-length (\d+) :: Najmanjša dolžina gesla je $1 znakov.
(upper|lower|special|numeric)-c :: Geslo mora vsebovati vsaj en velik, en mali in en poseben znak.
numeric-count :: Geslo mora vsebovati vsaj eno številko.
lifetime month (\d+) :: Življenjska doba gesla je $1 mesecev.
radius server|address ipv4 \S+ auth-port :: Za overjanje uporabite centralni strežnik iz tabele strežnikov.
key \S*[^\d\s]\S*$ :: Naprava in strežnik za overjanje naj si zaupata s skupnim ključem iz tabele.
privilege exec level (\d+) :: Uporabnik za podporo (raven $1) sme samo pregledovati nastavitve in preverjati dosegljivost.
clock timezone :: Nastavite pravilen časovni pas za Ljubljano z upoštevanjem samodejnega prehoda na poletni in zimski čas.
clock summer-time :: Nastavite pravilen časovni pas za Ljubljano z upoštevanjem samodejnega prehoda na poletni in zimski čas.
clock set :: Naprava naj ima točen čas.
service timestamps :: Pred dnevniške zapise tipa »log« in »debug« dodajte točen čas z natančnostjo na milisekundo, s časovnim pasom in letom.
logging buffered :: Povečajte velikost dnevniških zapisov v pomnilniku.
logging source-interface :: Dnevniški zapisi naj imajo vedno isti izvorni naslov, ne glede na pot.
logging (host )?\d :: Naprave naj dnevniške zapise pošiljajo na centralni strežnik.
logging trap (\S+) :: Pošiljajo naj se samo zapisi zahtevane stopnje in resnejši.
logging on :: Dnevniški zapisi naj bodo vklopljeni.
configure replace|write erase|erase startup|reload$|delete flash|delete \S*vlan :: -
default interface :: Vrata vrnite v tovarniško stanje.
(undebug|debug|terminal monitor|no debug) :: =
clear :: -
(show|ping|traceroute|test|verify|dir|more)\b :: =
interface \S+\.\d+ :: En fizični vmesnik naj usmerja več VLAN-ov.
interface range|interface \S*(Ethernet|Eth)\S*$ :: Zahteva velja za vmesnike iz tabele povezav.
interface loopback :: Na napravah, ki imajo v tabeli naveden naslov, nastavite logični vmesnik.
interface vlan :: Zagotovite usmerjanje med VLAN-i na stikalu (naslovi so v tabeli segmentov).
interface port-channel :: Zahtevo za združeno povezavo nastavite na logičnem vmesniku.
interface tunnel :: Lokacije povežite s tuneli po tabeli tunelov.
interface :: Zahteva velja za vmesnike iz tabele povezav.
@config-(if|subif)\S* description UPORABNIK :: Uporabniška vrata opišite, kot zahteva navodilo.
@config-(if|subif)\S* description :: Opis vmesnika naj bo ime sosednje naprave.
description :: Vnos opišite z imenom iz navodil.
no ip address :: Z vmesnika odstranite naslov, ki tja ne sodi.
ip address dhcp :: Vmesnik naj naslov dobi samodejno.
ip address :: Uredite povezljivost IP po tabeli naslovov.
no shutdown :: Vsi uporabljeni vmesniki naj bodo prižgani.
shutdown :: Vrata, ki niso v uporabi ali jih ravno združujete, naj bodo ugasnjena.
no ip redirects|no ip proxy-arp|no ip unreachables :: Vmesnik naj ne razkriva poti in ne odgovarja v imenu drugih naprav.
ntp master (\d+) :: Naprava naj bo vir točnega časa ravni STRATUM $1.
ntp master :: Naprava naj bo vir točnega časa za omrežje.
ntp source :: Za čas uporabite vmesnik Loopback0, tudi kot izvor paketov.
ntp peer :: Strežnika časa naj bosta v podvojeni postavitvi eden drugemu.
ntp server .*prefer :: Vse ostale naprave naj čas sinhronizirajo z obema strežnikoma, prednostno s prvim.
ntp server .*key :: Sinhronizacija časa naj bo zaščitena s ključem.
ntp server :: Naprave naj čas sinhronizirajo s strežnikom iz navodil.
ntp (authentic|trusted) :: Sinhronizacijo časa zaščitite, da naprava ne sprejme lažnega vira.
snmp-server (group|user|view) :: Omogočite nadzor naprave z najvarnejšo različico protokola: overjen in šifriran.
snmp-server location :: Naprava naj nadzornemu sistemu sporoča svojo lokacijo.
snmp-server community :: Nadzorni sistem sme napravo samo brati, in to le iz dovoljenega omrežja.
snmp-server host|snmp-server enable :: Naprava naj nadzorni sistem sama obvesti o dogodkih.
snmp-server :: Napravo vključite v nadzorni sistem.
no ip http :: Izklopite spletni vmesnik naprave.
lldp run :: Za odkrivanje sosedov vklopite nelastniški protokol.
no (cdp|lldp) :: Naprava naj proti ponudniku ne razkriva podatkov o sebi.
cdp :: Za odkrivanje sosedov vklopite lastniški protokol.
ip tftp source-interface :: Prenos datotek naj ima za izvor vmesnik Loopback0.
ip tftp blocksize :: Prenosi datotek naj bodo čim hitrejši.
ip ftp (username|password) :: Na strežnik z datotekami naj se naprava prijavi z danim uporabnikom in geslom.
ip ftp source-interface :: Prenos datotek naj ima za izvor vmesnik Loopback0.
ip ftp passive :: Prenos datotek mora delovati tudi skozi požarni zid: obe povezavi naj odpre naprava.
file prompt :: Samodejna kopija naj se izvede brez vprašanj.
path (boot)?flash: :: Varnostne kopije konfiguracije naj se shranjujejo lokalno na napravi, v imenu datoteke pa naj bosta ime naprave in časovni žig.
archive|path|write-memory|time-period :: Konfiguracija naj se samodejno arhivira: ob vsakem shranjevanju in, kjer je zahtevano, v rednih časovnih razmikih.
copy running-config t?ftp :: Trenutno konfiguracijo shranite na strežnik v datoteko z imenom naprave.
tftp-server :: Naprava naj novim napravam ponuja začetno konfiguracijo, dostop omejite.
copy t?ftp :: Konfiguracijo prenesite s strežnika.
copy :: Datoteko prenesite na zahtevano mesto.
no monitor session :: Odstranite obstoječe zrcaljenje prometa.
monitor session :: Omogočite analizo prometa uporabnika: promet njegovih vrat se kopira na vrata z analizatorjem.
flow |destination \d|source (Loopback|[A-Z]\S*\d)|transport udp|record netflow|exporter|ip flow :: O prometu, ki teče skozi usmerjevalnik, pošiljajte statistiko na nadzorni strežnik.
ip default-gateway :: Upravljavski naslov stikala naj bo dosegljiv tudi iz drugih omrežij.
no vlan :: Odstranite VLAN, ki ga v tabeli ni.
vlan \d :: Ustvarite VLAN-e z imeni po tabeli VLAN-ov.
@config-vlan name :: Ustvarite VLAN-e z imeni po tabeli VLAN-ov.
@config-mst (name|revision|instance) :: Vsa stikala naj bodo v isti regiji. VLAN-i so v instancah po tabeli.
name|revision|instance :: Vsa stikala naj bodo v isti regiji. VLAN-i so v instancah po tabeli.
switchport mode access|switchport access vlan :: Vrata za končne naprave dodelite VLAN-om po tabeli.
switchport voice :: Telefon in računalnik na istih vratih naj bosta v ločenih VLAN-ih.
switchport trunk encapsulation|switchport mode trunk :: Povezave med stikali nastavite tako, da prenašajo več VLAN-ov.
switchport trunk native vlan (\d+) :: Neoznačen promet na povezavah med stikali naj sodi v VLAN $1, ki ga uporabniki ne uporabljajo.
switchport trunk allowed :: Dovolite zgolj in samo nujno potrebne VLAN-e.
switchport nonegotiate|switchport mode dynamic :: Vrata naj se s sosedom ne pogajajo o načinu delovanja.
private-vlan|switchport mode private|switchport private :: Naprave v istem omrežju naj dosežejo prehod, med sabo pa ne.
vtp domain|vtp version|vtp password :: Seznam VLAN-ov naj se samodejno in zaščiteno razširja med stikali.
vtp mode transparent|vtp mode off :: Stikalo naj ne sprejema seznama VLAN-ov od drugih.
vtp mode server :: Eno distribucijsko stikalo naj bo vir za razširjanje VLAN-ov in nastavitev vpetega drevesa.
vtp mode client :: Ostala stikala naj seznam samo prejemajo.
vtp primary :: Samo eno stikalo sme spreminjati seznam VLAN-ov in nastavitev vpetega drevesa.
spanning-tree mode rapid :: Preprečite zanke s protokolom, ki po izpadu preklopi v nekaj sekundah in ima ločeno drevo za vsak VLAN.
spanning-tree mode mst :: Preprečite zanke s standardnim protokolom, ki več VLAN-ov združi v eno drevo.
spanning-tree mst configuration :: Vsa stikala naj bodo v isti regiji. VLAN-i so v instancah po tabeli.
spanning-tree (mst|vlan) \S+ (priority 4096|root primary) :: Stikalo iz navodil naj bo vedno vrh vpetega drevesa, promet VLAN-ov naj se porazdeli med obe distribucijski stikali.
spanning-tree (mst|vlan) \S+ (priority|root secondary) :: Drugo distribucijsko stikalo naj ob izpadu prevzame vlogo vrha drevesa.
spanning-tree guard loop|spanning-tree loopguard :: Vrata, ki nehajo prejemati sporočila vpetega drevesa, ne smejo začeti posredovati.
udld :: Zaznajte povezave, ki delujejo samo v eno smer.
no channel-group :: Vrata niso del združene povezave.
channel-group \d+ mode (active|passive) :: Vzporedne povezave združite v eno logično. Protokol naj bo nelastniški in naj zazna napačno povezane kable.
channel-group \d+ mode (desirable|auto) :: Vzporedne povezave združite v eno logično z lastniškim protokolom.
channel-group :: Vzporedne povezave združite v eno logično brez pogajanja.
port-channel load-balance :: Promet naj se po združeni povezavi porazdeli glede na izvor in cilj.
port-channel min-links (\d+) :: Združena povezava naj deluje samo, če so aktivne vsaj $1 fizične povezave.
lacp system-priority :: O tem, katera vrata so aktivna, naj odloča to stikalo.
lacp rate :: Izpad člana združene povezave naj se zazna v nekaj sekundah.
lacp :: Prednostno naj se uporabijo vrata iz navodil.
no ip routing :: Stikalo naj ne usmerja.
ip routing :: Stikalo naj usmerja promet med omrežji.
no switchport :: Vrata proti usmerjevalnikom naj bodo usmerjena, brez povezovalnih VLAN-ov.
encapsulation dot1q :: En fizični vmesnik naj usmerja več VLAN-ov, oznake naj ustrezajo tabeli.
switchport port-security maximum (\d+) :: Na uporabniških vratih omejite število naprav na $1.
switchport port-security mac-address :: Dovoljene naprave naj si stikalo zapomni samo, tudi po ponovnem zagonu.
switchport port-security violation restrict :: Ob kršitvi naj vrata ostanejo prižgana, kršitev pa naj se zapiše.
switchport port-security violation protect :: Ob kršitvi naj se promet zavrže brez zapisa.
switchport port-security violation :: Ob kršitvi naj se vrata ugasnejo.
switchport port-security :: Na uporabniških vratih omejite dostop po naslovih MAC.
storm-control action :: Ob preseženi meji naj stikalo dogodek sporoči.
storm-control (broadcast|multicast) level (\d+) :: Promet, namenjen vsem (broadcast) ali skupini (multicast), omejite na $2 % kapacitete vrat.
storm-control :: Omrežje zaščitite pred preplavljanjem.
load-interval (\d+) :: Obremenitev vrat naj se računa na $1 sekund.
switchport protected :: Uporabniki na istem stikalu ne smejo komunicirati neposredno med sabo.
switchport block :: Na uporabniška vrata naj ne gre promet za neznane naslove.
errdisable :: Vrata, ki jih ugasne zaščita, naj se po določenem času samodejno prižgejo.
template|source template :: Nastavitve uporabniških vrat določite na enem mestu, da veljajo za vsa vrata.
spanning-tree portfast bpduguard|spanning-tree bpduguard :: Vklopite zaščito pred priklopom stikala na uporabniška vrata.
spanning-tree portfast :: Uporabniška vrata naj takoj preidejo v posredovanje.
spanning-tree guard root :: Preprečite, da bi stikalo za temi vrati postalo vrh vpetega drevesa.
spanning-tree bpdufilter :: Na vratih naj se sporočila vpetega drevesa ne pošiljajo.
spanning-tree :: Uredite vpeto drevo, kot zahteva tabela.
ipv6 nd raguard|device-role :: Uporabniki ne smejo oglaševati lažnega prehoda IPv6.
(no )?ip dhcp snooping information :: Stikalo naj zahtevam ne dodaja podatkov o vratih (opcija 82).
ip dhcp snooping trust :: Zaupanja vredne so samo povezave do drugih stikal.
ip dhcp snooping limit rate (\d+) :: Na uporabniških vratih dovolite največ $1 zahtev za naslov na sekundo.
ip dhcp snooping :: Vklopite zaščito pred nepooblaščenimi strežniki DHCP.
ip arp inspection trust :: Zaupanja vredne so samo povezave do drugih stikal.
ip arp inspection validate :: Preverjajo naj se izvorni in ciljni MAC ter naslov IP.
ip arp inspection :: Preprečite, da bi se uporabnik predstavljal kot prehod (ponarejen ARP).
ip source binding :: Naprava s statičnim naslovom naj zaščito naslovov prestane kljub temu, da ne uporablja DHCP.
ip verify source :: Uporabnik sme pošiljati samo s svojega dodeljenega naslova.
ip verify unicast :: Zavrzite pakete, katerih izvorni naslov ne pride po pričakovani poti.
aaa authentication dot1x|dot1x|authentication (port-control|host-mode|order|priority|event|periodic) :: Dostop do omrežja dobi samo naprava, ki se overi na centralnem strežniku.
ip route static bfd :: Izpad naslednjega skoka statične poti naj se zazna v manj kot sekundi.
no ip route :: Odstranite pot, ki po načrtu ne obstaja.
ip route \S+ \S+ Null0 :: Javni bazen naj bo v usmerjevalni tabeli, da ga lahko oglašujete.
ip route 0\.0\.0\.0 0\.0\.0\.0 .*track :: Privzeta pot naj se umakne, ko ponudnik ni dosegljiv, čeprav je vmesnik prižgan.
ip route 0\.0\.0\.0 0\.0\.0\.0 \S+( \d+\.\S+)? \d+$ :: Rezervna privzeta pot naj se uporabi šele ob izpadu glavne.
ip route 0\.0\.0\.0 0\.0\.0\.0 :: Robni usmerjevalnik ima privzeto pot proti ponudniku.
ip route .* \d+$ :: Rezervna pot naj se uporabi šele ob izpadu glavne.
ip route :: Zagotovite dosegljivost vseh omrežij s slike brez usmerjevalnega protokola.
ip sla|icmp-echo|frequency|threshold|timeout \d :: Naprava naj neprekinjeno preverja, ali je ponudnik dosegljiv.
track \d+ ip sla :: Izid meritve naj vpliva na izbiro poti.
track :: Naprava naj spremlja stanje povezave proti robnemu usmerjevalniku.
no router :: Odstranite usmerjevalni protokol, ki ga po načrtu ne potrebujete.
router ospf|ipv6 router ospf :: Zagotovite izmenjavo poti s standardnim protokolom stanja povezav.
router eigrp|address-family ipv4 unicast auton :: Za dosegljivost poti med lokacijami naj skrbi protokol EIGRP, proces poimenujte po navodilih.
no address-family :: Odstranite proces z napačno številko.
router bgp :: Vzpostavite usmerjanje s ponudnikom. Številke AS so v tabeli.
router ospfv3|ospfv3 :: Zagotovite izmenjavo poti s standardnim protokolom stanja povezav tudi za IPv6.
(bgp |eigrp )?router-id :: Oznaka usmerjevalnika naj bo naslov vmesnika Loopback0.
no passive-interface :: Sosedstvo se lahko vzpostavi samo na povezavah med usmerjevalniki.
passive-interface \S*Eth :: Proti uporabnikom naj naprava ne vzpostavlja sosedstev.
passive-interface :: Na vseh ostalih in novih vmesnikih naj bo sosedstvo privzeto onemogočeno.
ip ospf \d+ area :: Vmesnike v proces vključite na samih vmesnikih. Območja so na sliki.
ip ospf network point-to-point :: Na povezavah med dvema napravama se ne sme voliti DR.
ip ospf network :: Vrsta omrežja naj ustreza povezavi iz tabele.
default-information originate :: Robni usmerjevalnik naj stikalom v jedru oglašuje pot v internet. Če sta robna usmerjevalnika dva, naj ima eden prednost.
auto-cost :: Hitrejša povezava mora imeti nižjo ceno tudi pri hitrostih nad 100 Mb/s.
ip ospf cost :: Promet naj gre prednostno po povezavi iz navodil, druga je rezerva.
bfd interval (\d+) min_rx \d+ multiplier (\d+) :: Izpad soseda naj se zazna v manj kot sekundi: pošiljanje in sprejem na $1 ms, večkratnik $2.
(ip ospf|ipv6 ospf) bfd|bfd :: Usmerjevalni protokol naj izpad soseda zazna v manj kot sekundi.
neighbor \S+ fall-over bfd :: Usmerjevalni protokol naj izpad soseda zazna v manj kot sekundi.
ip ospf hello-interval :: Izpad soseda naj se zazna v nekaj sekundah tudi tam, kjer hitrejši mehanizem ni podprt.
ip ospf dead-interval (\d+) :: Kjer hitrejši mehanizem ni podprt, naj sosedstvo ob izpadu razpade v $1 sekundah.
ip ospf priority 0 :: Naprava nikoli ne sme postati DR ali BDR.
ip ospf priority :: Naprava iz navodil naj bo vedno DR.
ip ospf (message-digest-key|authentication) :: Vzpostavitev sosedstev naj bo overjena. Uporabite najmočnejši algoritem, ki ga podpirata obe strani.
max-metric :: Po ponovnem zagonu naj usmerjevalnik prometa ne prevzame, dokler ne pozna vseh poti.
area \S+ range :: Druga območja naj omrežja tega območja vidijo kot eno združeno pot.
area \S+ stub no-summary|area \S+ nssa no-summary :: Usmerjevalniki v območju naj imajo čim manjšo tabelo: poleg lastnih poti samo privzeto.
area \S+ stub :: V območje naj ne prihajajo zunanje poti.
area \S+ nssa :: V območje naj ne prihajajo tuje zunanje poti, svoje pa sme uvoziti.
area \S+ default-cost :: Določite, kateri mejni usmerjevalnik ima prednost pri izhodu iz območja.
area \S+ authentication :: Vzpostavitev sosedstev naj bo overjena v celotnem območju.
redistribute static :: Statične poti naj poznajo tudi ostali usmerjevalniki.
redistribute connected :: Neposredno priključena omrežja naj poznajo tudi ostali usmerjevalniki.
redistribute :: Med usmerjevalnima protokoloma izvedite izmenjavo poti v obe smeri, da se vse lokacije vidijo.
key chain|key \d+$|key-string|cryptographic-algorithm|(accept|send)-lifetime :: Overjanje sosedstev naj uporablja nabor ključev in najmočnejši algoritem, ki ga podpirata obe strani.
ipv6 ospf :: Vmesnike vključite v usmerjanje IPv6 na samih vmesnikih.
@\S*dhcp\S* network :: Naprava naj deli naslove v omrežju iz tabele.
@bgp network :: Ponudniku oglašujte svoj javni bazen.
@eigrp network :: Oglašujte samo omrežja iz tabele, vedno z natančno nadomestno masko.
network \S+ mask :: Ponudniku oglašujte svoj javni bazen.
network \S+ \S+ area :: Oglašujte samo omrežja iz tabele, vedno z natančno nadomestno masko. Območja so na sliki.
network :: Oglašujte samo omrežja iz tabele, vedno z natančno nadomestno masko.
af-interface default :: Na vseh ostalih in novih vmesnikih naj bo sosedstvo privzeto onemogočeno.
af-interface :: Sosedstvo se lahko vzpostavi samo na povezavah med usmerjevalniki.
no (ip )?summary-address :: Odstranite napačno združeno pot.
(ip )?summary-address :: Poslovni enoti naj omrežja centrale vidita kot eno združeno pot z najboljšim ujemanjem.
authentication mode :: Vzpostavitev sosedstev naj bo overjena z najmočnejšim algoritmom.
(ip )?(hello-interval|hold-time)|ip (hello|hold) :: Izpad soseda naj se zazna v nekaj sekundah.
eigrp stub :: Poslovna enota ne sme postati pot med robnima usmerjevalnikoma.
topology base :: Zahteva velja za celoten usmerjevalni proces.
variance :: Promet naj se deli med poti z različno metriko.
default-metric :: Uvožene poti naj dobijo metriko iz navodil.
bandwidth percent (\d+) :: Razredu zagotovite vsaj $1 % pasovne širine.
bandwidth :: Primarno in rezervno pot določite s pasovno širino iz tabele.
delay :: Primarno in rezervno pot določite z zakasnitvijo.
no auto-summary :: Oglašujte natančna omrežja, brez samodejnega združevanja.
route-map \S+ deny|match tag|set tag :: Izmenjava poti v obe smeri ne sme povzročiti zanke: že uvožene poti se ne smejo vrniti.
set local-preference :: Odhodni promet naj gre prednostno prek prvega robnega usmerjevalnika.
set as-path :: Dohodni promet iz interneta naj gre prednostno prek prvega robnega usmerjevalnika. Ponudnik naj drugo pot vidi kot daljšo.
match ip address|set ip next-hop|ip policy|set interface|ip local policy :: Promet iz navodil naj gre po drugi poti, kot jo določa usmerjevalna tabela.
route-map :: Vplivajte na izbiro poti, kot zahtevajo navodila.
set metric :: Uvožene poti naj dobijo metriko iz navodil.
bgp log-neighbor :: Spremembe stanja sosedstev naj se zapišejo v dnevnik.
neighbor \S+ remote-as :: Vzpostavite sosedstvo z napravo iz tabele. Številke AS so v tabeli.
neighbor \S+ description :: Sosedu dodajte opis.
neighbor \S+ prefix-list|ip prefix-list :: Ponudniku smete oglaševati samo svoj javni bazen.
neighbor \S+ password :: Seja s ponudnikom naj bo overjena.
neighbor \S+ ttl-security :: Sejo sme vzpostaviti samo neposredno priključen sosed.
neighbor \S+ route-map \S+ in :: Odhodni promet naj gre prednostno prek prvega robnega usmerjevalnika.
neighbor \S+ route-map \S+ out :: Dohodni promet iz interneta naj gre prednostno prek prvega robnega usmerjevalnika.
neighbor \S+ update-source :: Notranja seja naj preživi izpad posamezne povezave.
neighbor \S+ next-hop-self :: Notranji sosed mora znati doseči poti, ki jih dobi od ponudnika.
neighbor \S+ ebgp-multihop :: Seja naj se vzpostavi, čeprav sosed ni neposredno priključen.
neighbor \S+ soft-reconf :: Prejete poti naj bo mogoče pregledati pred filtriranjem.
neighbor \S+ maximum-prefix :: Omejite število poti, ki jih sprejmete od soseda.
neighbor :: Seja s sosedom naj ustreza zahtevam iz tabele.
vrf definition|rd |address-family ipv4$|vrf forwarding|ip vrf :: Ločeno omrežje (npr. gostje ali kamere) naj ima povsem svojo usmerjevalno tabelo.
address-family :: Zahteva velja za družino naslovov iz navodil.
no ipv6 nd ra|ipv6 nd ra suppress :: Oglase usmerjevalnika naj pošilja samo prvo distribucijsko stikalo, drugo naj jih v celoti zaduši.
ipv6 nd (managed|other|prefix) :: Odjemalci IPv6 naj naslov in nastavitve dobijo od strežnika, ne samodejno.
ipv6 unicast-routing :: Omogočite usmerjanje IPv6.
ipv6 address|ipv6 enable :: Uredite povezljivost IPv6 po tabeli segmentov.
ipv6 route ::/0 :: Zagotovite privzeto pot tudi za IPv6.
ipv6 route :: Zagotovite dosegljivost omrežij IPv6.
ipv6 dhcp|address prefix :: Odjemalci IPv6 naj naslov dobijo od naprave, ki je njihov prehod.
ipv6 access-list|ipv6 traffic-filter|(permit|deny) ipv6|(\d+ |sequence \d+ )?(permit|deny) .*(::|ipv6) :: Omejitve med VLAN-i naj veljajo tudi za IPv6.
no standby :: Odstranite skupino, ki ne ustreza tabeli.
standby version :: Številke skupin naj bodo enake VLAN ID, tudi nad 255.
standby \d+ ipv6 :: Redundanten privzeti prehod zagotovite tudi za IPv6.
standby \d+ ip :: Privzeti prehod naj ostane dosegljiv ob izpadu enega stikala. Uporabite lastniški protokol, prehod je prvi prosti naslov segmenta.
standby \d+ priority (\d+) :: Vloga aktivnega prehoda naj bo med stikali razdeljena po tabeli.
standby \d+ preempt delay \D*(\d+) :: Po vrnitvi naj stikalo vlogo prevzame šele po $1 sekundah, ko usmerjanje že deluje.
standby \d+ preempt :: Po izpadu naj se aktivna vloga samodejno povrne.
standby \d+ authentication :: Komunikacijo med stikaloma, ki zagotavljata prehod, zaščitite s ključem.
standby \d+ track :: Aktivno stikalo naj vlogo preda, ko izgubi povezavo proti robnemu usmerjevalniku.
standby \d+ timers \S+ (\d+) :: Izpad aktivnega prehoda naj se zazna v $1 sekundah.
standby :: Privzeti prehod naj ostane dosegljiv ob izpadu enega stikala.
no vrrp \d+ preempt :: Po vrnitvi naj naprava vloge prehoda ne prevzame nazaj.
(vrrp \d+ authentication) :: Komunikacijo med napravama, ki zagotavljata prehod, zaščitite s ključem.
vrrp \d+ priority|priority \d :: Vloga aktivnega prehoda naj bo med napravama razdeljena po tabeli.
fhrp|vrrp|address \S+ primary :: Privzeti prehod naj ostane dosegljiv ob izpadu ene naprave. Protokol naj bo nelastniški.
no ip dhcp :: Odstranite nastavitev deljenja naslovov, ki ne ustreza tabeli.
ip dhcp excluded-address vrf :: Tudi v ločenem omrežju gostov naj se prvi naslovi ne delijo.
@dhcp vrf :: Naslove iz tega bazena naj dobijo samo gostje v svoji usmerjevalni tabeli.
ip dhcp excluded-address :: Prehod in strežniki imajo statične naslove, teh naprava ne sme deliti.
ip dhcp pool|default-router|dns-server|domain-name :: Naprava naj odjemalcem deli naslov, prehod, strežnike DNS in domeno po tabeli.
lease :: Najem naslova naj traja, kot je zapisano v tabeli.
option 150 :: IP-telefoni naj od strežnika DHCP dobijo naslov strežnika z nastavitvami.
option :: Odjemalci naj dobijo dodatno možnost iz navodil.
@dhcp (host|client-identifier|hardware-address) :: Naprava iz navodil naj vedno dobi isti naslov.
(host \d|client-identifier|hardware-address) :: Naprava iz navodil naj vedno dobi isti naslov.
ip helper-address :: Strežnik DHCP je v drugem omrežju. Prehod naj zahteve odjemalcev posreduje.
no ip nat :: Odstranite preslikavo, ki ne ustreza navodilom.
ip nat (inside|outside)$ :: Notranji naslovi naj do interneta dostopajo prek javnega naslova. Notranje in zunanje vmesnike določite s slike.
ip nat inside source list \S+ interface :: Vsi notranji naslovi naj do interneta dostopajo prek enega javnega naslova – naslova vmesnika proti ponudniku.
ip nat (pool|inside source list) :: Notranji naslovi naj do interneta dostopajo prek javnega bazena.
ip nat inside source static (tcp|udp) \S+ (\d+) :: Notranji strežnik naj bo iz interneta dosegljiv samo na vratih $2.
ip nat inside source static :: Notranji strežnik naj ima svoj javni naslov.
ip nat translation :: Zaščitite usmerjevalnik pred preveliko tabelo preslikav.
ip nat :: Notranji naslovi naj do interneta dostopajo prek javnega naslova.
zone |zone-pair|zone-member|class-map type inspect|policy-map type inspect|class type inspect|match protocol|inspect|drop|pass$|service-policy type inspect :: Notranji uporabniki smejo sami začeti dovoljene povezave v internet, od zunaj pa ne sme priti nič, kar ni odgovor.
class-map match-all|match access-group|police|service-policy input :: Prometu gostov omejite hitrost.
priority percent (\d+) :: Govor naj ima strogo prednost pred ostalim prometom, a največ $1 % povezave.
shape average (\d+)000000$ :: Odhodni promet naj ne preseže naročene hitrosti $1 Mb/s. Presežek naj počaka, ne zavrže.
class-map|match |policy-map|class |service-policy|fair-queue|priority|shape|set dscp|mls qos|trust :: Promet razvrstite v razrede: govor naj ima prednost pred ostalim prometom.
time-range|periodic|absolute|.*time-range \S+ :: Omejitev naj velja samo v časovnem obdobju iz navodil.
access-class :: Oddaljeni dostop sme biti mogoč samo iz omrežja za upravljanje.
ip access-group :: Omejitev uporabite tam, kjer promet vstopi v napravo ali jo zapusti, kot zahteva navodilo.
no (\d+|permit|deny) :: Odstranite vrstico, ki ne ustreza navodilom.
no (ip )?access-list :: Odstranite seznam, ki ne ustreza navodilom.
ip access-list :: Določite, kateri promet je dovoljen. Seznam poimenujte po navodilih.
(\d+ )?(access-list \d+ )?permit udp .*(bootp|67) :: Omejitev ne sme prekiniti pridobivanja naslovov.
(\d+ )?(access-list \d+ )?permit (tcp|udp) :: Dovolite samo storitev in omrežje iz navodil.
(\d+ )?(access-list \d+ )?permit (ip )?any( any)?$ :: Ves ostali promet naj deluje nemoteno.
(\d+ )?(access-list \d+ )?permit :: Pravilo naj velja samo za omrežja iz navodil.
(\d+ )?(access-list \d+ )?deny .*log :: Prepovejte dostop iz navodil, poskusi naj se zapišejo v dnevnik.
(\d+ )?(access-list \d+ )?deny :: Uporabniki ne smejo dostopati do omrežja ali storitve iz navodil.
no interface :: Odstranite vmesnik, ki ga v tabeli ni.
no tunnel :: Odstranite nastavitev tunela, ki ne ustreza tabeli.
tunnel source :: Izvor tunela je vmesnik z javnim naslovom. Če je naslov na VLAN-u in ne na fizičnih vratih, je izvor vmesnik tega VLAN-a.
tunnel destination :: Cilj tunela je javni naslov nasprotne strani.
tunnel mode gre multipoint :: Nove poslovne enote naj se priključijo brez sprememb v centrali.
tunnel mode ipsec :: Tunel naj prenaša samo šifriran promet IP.
tunnel mode :: Povezava mora prenašati unicast, multicast in broadcast promet.
tunnel protection :: Ves promet med lokacijami mora biti med prenosom čez internet šifriran in overjen.
tunnel :: Tunel uredite po tabeli tunelov.
keepalive :: Tunel naj zazna, da druga stran ni dosegljiva.
ip mtu|ip tcp adjust-mss :: Paketi se v tunelu zaradi dodatnih glav ne smejo razbijati na dele.
no crypto :: Odstranite zaščito, ki ne ustreza navodilom.
crypto ikev2 dpd|dpd :: Nedosegljiva nasprotna stran naj se zazna in seja vzpostavi na novo.
crypto ikev2 (proposal|policy)|proposal|encryption|integrity|prf|group \d :: Promet v tunelih zaščitite z novejšo različico protokola za izmenjavo ključev. Izberite najmočnejše šifriranje, integriteto in skupino, ki jih podpirata obe strani.
crypto ikev2 keyring|peer |pre-shared-key|address \d :: Strani se overita s skupnim ključem iz navodil.
crypto ikev2 profile|match identity|authentication (remote|local)|keyring :: Seja naj se vzpostavi samo z napravo, ki se overi s skupnim ključem.
crypto ipsec transform-set|esp :: Za sam promet izberite močno šifriranje in preverjanje pristnosti.
mode transport :: Zaščita tunela naj doda čim manj dodatnih glav.
mode tunnel :: Zaščita naj skrije tudi izvirne naslove.
crypto ipsec profile|set (transform-set|ikev2-profile|pfs|security) :: Zaščito uporabite na vseh tunelih med lokacijami.
crypto map|crypto isakmp|crypto :: Promet med lokacijami zaščitite, kot zahtevajo navodila.
ip nhrp :: Poslovne enote naj se v centrali prijavijo same in med sabo komunicirajo neposredno.
aaa authorization network :: Strežnik naj ob prijavi določi tudi, v katero omrežje uporabnik sodi.
aaa accounting dot1x :: Začetek in konec vsake prijave v omrežje naj se zapišeta na strežniku.
aaa group server radius|server name :: Strežniki za prijavo v omrežje naj bodo v svoji skupini.
aaa server radius dynamic-author|client \d\S* server-key :: Strežnik sme že prijavljeno napravo pozneje odklopiti ali prestaviti v drugo omrežje.
radius-server :: Kadar strežnik za prijavo ne odgovarja, naj ga stikalo nekaj časa ne sprašuje več.
ip radius source-interface :: Stikalo naj se strežniku za prijavo vedno javlja z istega naslova.
authentication timer reauthenticate (\d+) :: Prijavljena naprava naj se znova overi na $1 sekund.
authentication violation :: Neznana naprava na istih vratih naj dostopa ne dobi, vrata pa naj ostanejo prižgana.
mab$ :: Naprave, ki se ne znajo prijaviti (tiskalniki, kamere), naj stikalo prepozna po naslovu MAC.
event manager applet|event (track|syslog|timer) :: Na izbrani dogodek naj se naprava odzove sama, brez administratorja.
action \S+ syslog :: O dogodku naj naprava zapiše sporočilo v dnevnik.
action \S+ cli command "clear ip nat :: Ob izpadu ponudnika naj se stare preslikave naslovov same počistijo.
action \S+ cli command "write memory :: Konfiguracija naj se vsako noč shrani sama.
action \S+ cli :: Spremembe konfiguracije naj se zapišejo v datoteko na napravi.
parser view|commands exec include|secret \S+$ :: Operater naj ima svoj pogled: samo ukaze, ki jih potrebuje za nadzor.
control-plane$ :: Procesor naprave zaščitite pred prevelikim številom paketov, namenjenih njej sami.
monitor session|source interface|destination$|erspan-id|origin ip address|ip address \S+$ :: Kopijo prometa izbranih vrat pošljite na oddaljeno napravo za analizo.
distribute-list prefix :: Privzeta pot od soseda naj se v usmerjevalno tabelo ne zapiše.
enable algorithm-type :: Privilegirani način zaščitite z najmočnejšim zgoščevanjem gesla, ki ga naprava pozna.
security passwords min-length (\d+) :: Gesla na napravi naj imajo najmanj $1 znakov.
log config|logging enable|logging size|notify syslog|hidekeys :: Zabeleži naj se, kdo je kdaj spremenil konfiguracijo; gesel v zapisu ne sme biti.
logging console :: Na konzolo naj se izpisujejo samo najnujnejša sporočila.
logging count :: Naprava naj šteje, kolikokrat se je katero sporočilo ponovilo.
logging origin-id :: V vsakem zapisu na strežniku naj piše, katera naprava ga je poslala.
logging rate-limit :: Poplava enakih sporočil naj naprave ne obremeni; napake se morajo vseeno zapisati.
service sequence-numbers :: Dnevniški zapisi naj bodo oštevilčeni, da se vidi, če kateri manjka.
service tcp-keepalives :: Prekinjene oddaljene seje naj se zaprejo same.
if-state nhrp :: Tunel podružnice naj bo prižgan samo, kadar je centrala dosegljiva.
qos pre-classify :: Prednost govora naj velja tudi za promet, ki gre skozi šifriran tunel.
ip bgp-community :: Oznake poti naj bodo zapisane v berljivi obliki (AS:številka).
set community (\S+) :: Oglaševane poti proti ponudniku naj nosijo oznako $1.
ip dhcp ping :: Pred dodelitvijo naj strežnik preveri, ali je naslov že zaseden.
ip http|restconf|netconf-yang :: Napravo naj bo mogoče nastavljati tudi programsko, a samo šifrirano, z lokalnim uporabnikom in iz omrežja za upravljanje.
no service pad|no ip source-route|ip icmp rate-limit :: Izklopite stare funkcije, ki jih omrežje ne potrebuje in jih napadalec lahko zlorabi.
ip ssh (dh|server algorithm) :: Oddaljen dostop naj dovoli samo najmočnejše šifre in izmenjavo ključev.
ipv6 access-class :: Oddaljen dostop prek IPv6 dovolite samo iz omrežja za upravljanje.
ipv6 nd router-preference :: Računalniki naj za prehod izberejo ta usmerjevalnik, kadar jih je več.
ip multicast-routing|ip pim sparse-mode :: Prenos v živo naj gre samo tja, kjer ga kdo spremlja.
ip pim rp-address :: Vse naprave naj poznajo isto stičišče, kjer se najdejo pošiljatelji in prejemniki.
ip pim (bsr|rp)-candidate :: Stičišče za multicast naj naprave izvejo same, brez ročnega vpisa na vsaki.
ip pim dr-priority :: Na skupnem omrežju naj za prijave prejemnikov skrbi izbrana naprava.
ip pim query-interval :: Izpad soseda naj naprave za multicast opazijo hitreje.
ip pim ssm|ip igmp version 3 :: Prejemnik naj izbere tudi pošiljatelja, ne samo skupine.
ip igmp join-group (\S+) :: Za preizkus naj se naprava sama prijavi v skupino $1.
ip igmp access-group :: Uporabniki se smejo prijaviti samo v dovoljene skupine.
ip igmp query-interval :: Naprava naj pogosteje preverja, ali skupino še kdo spremlja.
ip nbar protocol-discovery|utilization :: Naprava naj meri, kateri programi zasedajo povezavo, in opozori na preobremenitev.
log-adjacency-changes :: Vsaka sprememba stanja soseda naj se podrobno zapiše v dnevnik.
maximum-paths (\d+) :: Promet naj se deli na največ $1 enako dobri poti.
maximum routes (\d+) (\d+) :: Ločeno omrežje sme imeti največ $1 poti, opozorilo naj se sproži pri $2 %.
no split-horizon :: Podružnice naj prek centrale izvejo tudi za omrežja drugih podružnic.
mac address-table aging-time (\d+) :: Neaktivne naprave naj stikalo pozabi po $1 sekundah.
mac address-table static (\S+) vlan (\d+) drop :: Naprava z naslovom MAC $1 v omrežju VLAN $2 ne sme komunicirati.
mac address-table notification :: Selitev naprave med vrati naj se zapiše v dnevnik.
ntp access-group :: Čas naj naprava usklajuje samo z dovoljenimi strežniki.
ntp logging|ntp update-calendar :: Spremembe usklajenosti časa naj se beležijo, točen čas pa naj prenese tudi strojna ura.
object \d+ :: Izpad naj se upošteva šele, ko ne odgovarja nobena od opazovanih meritev.
object-group|tcp eq|host \S+$ :: Strežnike in storitve združite v skupine, da bo pravil manj.
parameter-map type inspect|audit-trail|sessions maximum|tcp idle-time :: Število povezav skozi požarni zid omejite, vsako povezavo pa zabeležite.
queue-limit|random-detect :: Ob zasičenju naj se najprej zavržejo manj pomembni paketi.
tag (\S+)$ :: Meritev naj ima oznako $1, da jo v izpisu hitro prepoznaš.
tcp-connect (\S+) (\d+) :: Naprava naj redno preverja, ali storitev na $1 (vrata $2) odgovarja.
udp-jitter|tos \d+ :: Izmerite, ali je povezava dovolj dobra za govor (zakasnitev, nihanje, izgube).
timers throttle :: Ob izpadu naj se nove poti izračunajo hitreje, pri nestabilni povezavi pa naj naprava počaka.
ttl-security :: Sporočila usmerjevalnega protokola sprejmite samo od neposredno povezanih sosedov.
`;
const PS=String.raw`
(dcdiag|net share|net accounts|nslookup|Resolve-DnsName|repadmin /repl|gpresult|certutil -(verify|cainfo|getreg|ping|url)|pkiview|certlm|certmgr|Get-(?!ADComputer|LapsADPassword|GPO -Name)|hostname|netdom query|nltest|Test-NetConnection|w32tm /query|wbadmin get|ipconfig /all) :: =
(gpupdate|Restart-Service|Start-Service|Clear-Dns|ipconfig|repadmin /syncall) :: -
(Update-Laps|Set-Laps) :: Gesla lokalnih skrbnikov na računalnikih v domeni naj bodo različna, samodejno menjana in shranjena v imeniku.
Get-LapsADPassword :: Dokažite, da je geslo lokalnega skrbnika shranjeno v imeniku.
Test-ComputerSecureChannel :: Računalnik je izgubil zaupanje domene. Odpravite napako, ne da bi ga odstranili iz domene.
certutil -setreg :: Veljavnost izdanih certifikatov in seznama preklicanih naj ustreza tabeli PKI.
certutil -dspublish :: Vsi računalniki v domeni naj samodejno zaupajo korenskemu overitelju.
certutil -(installcert|resubmit)|certreq :: Podrejeni overitelj naj ima certifikat, ki ga izda korenski. Korenski ni povezan v omrežje.
certutil -crl :: Seznam preklicanih certifikatov naj bo dosegljiv na naslovu iz tabele.
Copy-Item|New-WebVirtual|Set-WebConfig|New-SmbShare -Name CRL|icacls|New-Item -Path C:\\CRL :: Seznam preklicanih certifikatov naj bo dosegljiv prek spleta, objavlja naj ga overitelj sam.
Rename-Computer :: Imena strežnikov nastavite po tabeli naprav.
New-NetIPAddress|Set-DnsClient :: Omrežne nastavitve strežnika uredite po tabeli naslovov.
Set-TimeZone :: Nastavite pravilen časovni pas za Ljubljano.
Limit-EventLog :: Varnostni dnevnik naj hrani več podatkov (velikost je v navodilih).
Set-NetFirewallRule|Enable-NetFirewallRule|Set-NetFirewallProfile :: Požarni zid naj ostane vklopljen, dovoljen naj bo samo potreben promet.
Install-WindowsFeature AD-|Install-ADDSForest :: Vzpostavite novo domeno z imenom iz navodil.
Add-Computer :: Strežnike in odjemalce vključite v domeno.
Install-ADDSDomainController :: Domena mora delovati tudi ob izpadu enega domenskega krmilnika.
Enable-ADOptional :: Izbrisane objekte v imeniku naj bo mogoče obnoviti.
New-ADOrganizationalUnit|"Administrators" :: Ustvarite strukturo organizacijskih enot s slike.
New-ADUser :: Ustvarite uporabnike po tabeli uporabnikov.
New-ADGroup|Add-ADGroupMember :: Ustvarite skupine in vanje dodajte uporabnike po tabeli.
Set-ADAccountPassword :: Skrbniški račun naj ima geslo iz navodil.
redircmp :: Novi računalniki naj se samodejno pojavijo v pravi organizacijski enoti.
Get-ADComputer :: Računalnike razporedite v organizacijske enote s slike.
Add-DnsServerPrimaryZone|Set-DnsServerPrimaryZone :: Imena in naslovi naj se razrešujejo v obe smeri. Zapise smejo spreminjati samo naprave iz domene.
Set-DnsServerZoneAging|Set-DnsServerScavenging :: Zastareli zapisi DNS naj se samodejno odstranijo.
Add-DnsServerResourceRecord :: Ustvarite zapise DNS po tabeli.
Add-DnsServerForwarder :: Imena, ki jih strežnik ne pozna, naj razrešuje prek zunanjega strežnika.
Install-WindowsFeature DHCP|Add-DhcpServerSecurity|Add-DhcpServerInDC|Add-DhcpServerv4Scope|Set-DhcpServerv4Option :: Odjemalci naj naslov, prehod, DNS in domeno dobijo samodejno po tabeli segmentov.
Set-DhcpServerv4DnsSetting|Set-DhcpServerDnsCredential :: Strežnik, ki deli naslove, naj zapise DNS odjemalcev ureja sam in jih po poteku najema izbriše.
Add-DhcpServerv4Failover :: Deljenje naslovov mora delovati tudi ob izpadu enega strežnika.
Set-ADDefaultDomainPassword :: Politika gesel domene naj ustreza zahtevam iz tabele.
New-GPO|New-GPLink|\(Get-GPO :: Nastavitve naj se na računalnike v domeni razširijo centralno.
Set-ItemProperty :: Omogočite oddaljeno namizje samo z overjanjem na ravni omrežja.
Install-WindowsFeature Windows-Server-Backup|wbadmin start :: Domenski krmilnik naj bo mogoče obnoviti iz varnostne kopije.
Install-WindowsFeature ADCS|Install-AdcsCertificationAuthority|Add-CATemplate :: Vzpostavite dvonivojsko infrastrukturo javnih ključev po tabeli PKI.
Install-WindowsFeature Web :: Seznam preklicanih certifikatov naj bo dosegljiv prek spleta.
New-FsrmAutoQuota|\$\w+ = New-FsrmQuotaThreshold|Set-FsrmQuotaTemplate :: Vsaka podmapa naj ima omejen prostor. Ko je poln, naj skrbnik dobi obvestilo.
New-FsrmFileScreen|\$\w+ = New-FsrmAction|Set-FsrmSetting :: Na strežniku naj ne bo mogoče shranjevati prepovedanih vrst datotek, skrbnik naj dobi obvestilo.
New-DfsnFolder|FS-Resource-Manager :: Uporabniki naj do deljenih map dostopajo prek imena domene, ne prek imena strežnika.
(New|Set|Add)-ADFineGrainedPasswordPolicy|Unlock-ADAccount :: Za skrbnike naj velja strožja politika gesel iz tabele, zaklenjen račun odklene samo skrbnik.
(New|Set)-ADReplicationS :: Lokacije v imeniku naj ustrezajo dejanskim lokacijam podjetja. Računalniki naj uporabljajo najbližji domenski krmilnik.
Add-DhcpServerv4Reservation :: Računalnik iz tabele naj dobi vedno isti naslov.
Test-AppLocker :: Uporabniki naj zaganjajo samo dovoljene programe. Izjeme so v tabeli.
New-SmbShare|New-Item :: Ustvarite deljeno mapo s pravicami iz tabele.
Install-WindowsFeature FS-DFS|New-DfsnRoot :: Uporabniki naj do deljenih map dostopajo prek imena domene, ne prek imena strežnika.
w32tm :: Vsi računalniki naj imajo točen čas iz istega vira.
`;
const SQL=String.raw`
(SHOW|SELECT) :: =
(USE|FLUSH) :: -
CREATE USER|GRANT :: Aplikacija naj do baze dostopa s svojim uporabnikom, ki ima samo potrebne pravice.
CREATE|INSERT :: Ustvarite bazo in tabelo z vsebino iz navodil.
SET GLOBAL :: Pripravite bazo za uvoz sheme aplikacije.
`;
const SH=String.raw`
(findmnt|apt-cache policy|apt policy|getent|nslookup|ss |lsblk|dig|curl|grep|ip (a|r|-br)|hostname -f|ping|id |realm (list|discover)|rsyslogd|sshd -t|named-check|nginx -t|squid -k|apachectl|testparm|journalctl|systemctl (status|is-active)|podman (ps|images|logs|network inspect|exec .*SELECT)|docker (ps|images|logs|network inspect)|nmcli con show|snmp(get|walk)|find |cat |ls |tail|logger|dnsmasq .*--test|ufw status|nft list ruleset$|openssl (x509|s_client)|mdadm --detail /dev|pvs|vgs|lvs|exportfs -v|showmount|smbclient|crontab -l|chronyc|df|free|timedatectl$|tftp |ssh ) :: =
(systemctl (--user )?(daemon-reload|restart|reload|reset-failed)|apt update|rndc|cd |ip neigh|mariadb( |$)|crontab -e) :: -
mkdir -p /mnt|mount -a|mount (-o loop|/dev/sr)|apt-cdrom :: Strežnik nima dostopa do interneta. Programe nameščajte s priloženih slik ISO.
apt install -y (tree|vim) :: Strežnik nima dostopa do interneta. Programe nameščajte s priloženih slik ISO.
apt install .*(rsyslog) :: Vzpostavite centralni strežnik za zbiranje dnevniških zapisov.
apt install .*(nftables|ufw)|nft|ufw|systemctl enable --now nftables :: Požarni zid naj prepušča samo promet, ki ga storitve potrebujejo, tudi po ponovnem zagonu.
apt install .*dnsmasq|systemctl enable --now dnsmasq :: Odjemalcem naj strežnik samodejno deli omrežne nastavitve po tabeli.
apt install .*(sssd|realmd)|realm|pam-auth :: V strežnik naj se prijavljajo domenski uporabniki, in to samo iz skupin iz navodil.
apt install .*apache2 mariadb :: Vzpostavite spletno stran, ki podatke bere iz baze.
systemctl enable --now apache2 :: Storitvi naj se zaženeta tudi po ponovnem zagonu strežnika.
apt install .*(podman|docker)|docker load|podman (load|tag) :: Aplikacijo zaženite v zabojniku iz priložene slike.
(podman|docker) network :: Zabojniki naj bodo v svojem omrežju z naslovi iz navodil.
(podman|docker) run :: Aplikacijo zaženite v zabojniku. Podatki morajo preživeti njegov izbris, vrata so v navodilih.
podman exec :: V bazo aplikacije uvozite priloženo shemo.
podman (generate|rm)|loginctl|export XDG|systemctl (--user )?enable .*(container|podman) :: Zabojnik naj se zažene samodejno ob zagonu strežnika, brez prijave uporabnika.
adduser|usermod|chown service|cp /mnt/3rd :: Storitev naj ne teče s skrbniškimi pravicami, uporabniki so v navodilih.
apt install .*snmp|systemctl enable --now snmpd :: Strežnik vključite v nadzorni sistem.
nmcli :: Omrežne nastavitve strežnika uredite po tabeli naslovov.
hostnamectl|echo ".*/etc/hosts :: Ime strežnika nastavite po tabeli naprav.
timedatectl set|systemctl enable --now chrony :: Strežnik naj ima pravilen časovni pas in točen čas.
ssh-keygen|ssh-copy-id :: Prijava na strežnik naj bo mogoča samo s ključem.
apt install .*bind9 :: Vzpostavite strežnik, ki razrešuje imena v obe smeri.
apt install .*mariadb|mariadb-secure :: Vzpostavite strežnik baze podatkov in odstranite nevarne privzete nastavitve.
mysqldump :: Naredite varnostno kopijo baze.
apt install .*zabbix :: Strežnik vključite v nadzorni sistem.
apt install .*squid :: Uporabniki naj do spleta dostopajo prek posrednika.
apt install .*nginx|ln -s /etc/nginx :: Notranja spletna aplikacija naj bo dosegljiva samo prek posredniškega strežnika.
apt install .*apache2|a2en|openssl req :: Spletna stran naj bo dosegljiva samo prek šifrirane povezave.
apt install .*(mdadm|lvm)|mdadm|update-initramfs :: Podatki morajo preživeti odpoved enega diska, polje naj se sestavi tudi po ponovnem zagonu.
lvextend :: Razdelek povečajte brez izgube podatkov in brez izklopa.
apt install .*haproxy|haproxy|cat /etc/ssl|chmod 600 :: Spletna stran naj bo dosegljiva samo šifrirano in prek posrednika, ki zahteve deli med strežnike.
update-ca|cp ca\.crt :: Odjemalci naj zaupajo overitelju podjetja.
apt install .*vsftpd|useradd -u|passwd ftp|chown 2001 :: Partnerji naj datoteke nalagajo prek FTP, shranijo pa naj se na drugem strežniku.
apt install .*openvpn|openvpn|\./easyrsa|make-cadir|cp pki|sysctl :: Zunanji sodelavci naj do omrežja podjetja dostopajo prek šifrirane povezave, vsak s svojim certifikatom.
pvcreate|vgcreate|lvcreate|mkfs|mkdir /data :: Prostor za podatke uredite tako, da ga bo mogoče pozneje povečati.
apt install .*nfs|exportfs|mount -t nfs :: Mapo delite med strežniki Linux, dostop dovolite samo lokalnemu omrežju.
apt install .*samba|smbpasswd :: Mapo delite tudi z računalniki Windows, dostop ima samo uporabnik iz navodil.
rsync :: Naredite varnostno kopijo na drugi strežnik.
apt install .*tftp|chown tftp|systemctl enable tftpd :: Omrežne naprave naj konfiguracijo shranjujejo na strežnik Linux.
systemctl enable :: Storitev naj se zažene tudi po ponovnem zagonu strežnika.
`;
const TXT=String.raw`
/dev/sr :: Slika ISO naj bo priklopljena tudi po ponovnem zagonu, zagon pa naj uspe tudi brez nje.
#? ?deb :: Strežnik nima dostopa do interneta. Programe nameščajte s priloženih slik ISO.
validate-except|match-clients|^view |acl notranji|include "|type stub|primaries|masters :: Strežnik naj notranjim odjemalcem razrešuje domeno podjetja, zunanjim pa samo javno domeno.
^(frontend|backend|balance|default_backend|server \S+ \d|bind \*|http-request) :: Spletna stran naj bo dosegljiva samo šifrirano in prek posrednika, ki zahteve deli med strežnike.
^(Listen|<VirtualHost|Require ip) :: Do spletnega strežnika naj dostopa samo posrednik.
^/srv/ftp|nfs defaults|_enable=|chroot|pasv_ :: Partnerji naj datoteke nalagajo prek FTP, shranijo pa naj se na drugem strežniku.
^(port|proto|dev|ca|cert|key|dh|tls-crypt|topology|server|push|keepalive) |ip_forward :: Zunanji sodelavci naj do omrežja podjetja dostopajo prek šifrirane povezave, vsak s svojim certifikatom.
^%(PROGRAMFILES|WINDIR)|^\*$|^Automatic$ :: Uporabniki naj zaganjajo samo dovoljene programe. Izjeme so v tabeli.
hosts: files|nameserver|search |auto |iface |address 192|gateway |192\.168\.50\.11 lin :: Omrežne nastavitve in ime strežnika uredite po tabeli naslovov.
module|input\(|\*\.\*|\$template|if \$fromhost|& stop :: Dnevniški zapisi vseh strežnikov naj se zbirajo na enem mestu, ločeno po strežnikih.
port=0|interface=|dhcp- :: Odjemalcem naj strežnik samodejno deli omrežne nastavitve po tabeli.
\[(Unit|Service|Install)\]|Description=|After=|Wants=|ExecStart=|Restart=|WantedBy= :: Storitev naj se zažene ob zagonu strežnika in po napaki znova.
\$(c|r) = :: Spletna stran naj prikaže podatke iz baze.
%lin_sudo :: Skrbniška skupina iz domene naj ima na strežniku polne pravice.
PermitRoot|PasswordAuth|PubkeyAuth|AllowGroups :: Oddaljeni dostop dovolite samo pooblaščeni skupini, skrbnik (root) se neposredno ne sme prijaviti.
agentaddress|com2sec|group readonly|view all|access readonly|includeAll|SNMP|Linux (servers|by)|creditbank$|161$|lin-node1$|Server(Active)?=|Hostname= :: Strežnik vključite v nadzorni sistem, ta ga sme samo brati.
zone "|type master|file "|directory |listen-on|\$TTL|@ IN|\S+ IN |\d{10} :: Strežnik naj razrešuje imena domene v obe smeri, zapisi so v tabeli DNS.
forwarders :: Imena, ki jih strežnik ne pozna, naj razrešuje prek zunanjega strežnika.
allow-query|recursion :: Poizvedbe naj sprejema samo iz lokalnega omrežja.
bind-address :: Baza naj bo dosegljiva tudi strežniku z aplikacijo.
acl |http_access|Acquire :: Uporabniki naj do spleta dostopajo prek posrednika, prepovedane strani so v navodilih.
proxy_|listen 80|server_name :: Notranja spletna aplikacija naj bo dosegljiva samo prek posredniškega strežnika.
/dev/vg :: Prostor za podatke naj bo priklopljen tudi po ponovnem zagonu.
/srv/nfs :: Mapo delite med strežniki Linux, dostop dovolite samo lokalnemu omrežju.
0 2 :: Varnostna kopija naj se vsako noč naredi sama.
path =|read only|valid users :: Mapo delite tudi z računalniki Windows, dostop ima samo uporabnik iz navodil.
TFTP_ :: Omrežne naprave naj konfiguracijo shranjujejo na strežnik Linux.
4194304 :: Varnostni dnevnik naj hrani več podatkov (velikost je v navodilih).
http|crl$|C:\\CRL|\\\\WIN :: Overitelj naj v certifikate zapiše naslov, na katerem je seznam preklicanih dosegljiv prek spleta.
CREDITBANK-|CN= :: Imena overiteljev in certifikatov so v tabeli PKI.
.* :: Vrednost je v besedilu ali tabeli naloge.
`;
const pr=T=>T.trim().split('\n').map(l=>{const k=l.indexOf(' :: ');let a=l.slice(0,k),o=null;if(a[0]==='@'){const j=a.indexOf(' ');o=new RegExp(a.slice(1,j),'i');a=a.slice(j+1)}return{re:new RegExp('^(?:'+a+')','i'),o,t:l.slice(k+4),v:l}});
const R={ios:pr(IOS),ps:pr(PS),sh:pr(SH),sql:pr(SQL),txt:pr(TXT)};
window.POLA={R,pr};
/* naPoli(ukaz, način, okolje) → {t: besedilo, k: ''|'nav'|'prev'} ali null */
const NAV='Pola tega ne zapiše, to narediš sam.',PREV='Pola tega ne zahteva posebej, delovanje moraš preveriti sam.';
window.naPoli=(c,m,o)=>{const L=R[m||'ios'];if(!L)return null;const a=c.trim().replace(m==='ios'||!m?/^do /:/^$/,'').replace(/\s+/g,' ');for(const r of L){if(r.o&&!r.o.test(o||''))continue;const x=r.re.exec(a);if(x)return r.t==='-'?{t:NAV,k:'nav',v:r.v}:r.t==='='?{t:PREV,k:'prev',v:r.v}:{t:r.t.replace(/\$(\d)/g,(_,i)=>x[i]||''),k:'',v:r.v}}return null};
})();
