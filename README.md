# SloSkills trener

Učna stran za SloveniaSkills IKT 2027 (modul A Cisco, modul B Windows Server 2025 in Debian 13).
Javno: https://nejcbohinjc.github.io/sloskills-trener/

Trener se obnaša kot prava naprava: med tipkanjem ni barv, šele Enter pokaže napačen ukaz (rdeče, tresenje).
Tab dopolni enolično besedo, `?` izpiše možnosti kot pravi IOS (`data-ios.js`, šteje kot pomoč), puščica gor/dol
(ali Ctrl+P/Ctrl+N) prikliče prejšnje ukaze, »Razlaga« razloži vtipkani ukaz. Kartice in scenarije lahko označiš z rdečo piko
(»tega ne znam«) in v igri vadiš samo označene. »↶ Nazaj« v vsakem terminalu vrne en ukaz nazaj: navodilo in stanje
sta spet taka kot pred njim.

## Zavihki

- **Topologija** – vodena lekcija topologije modula A 2027 po korakih in kviz.
- **Priprava 2027** – tečaj v 14 poglavjih (strategija, topologija in naslovi, osnove, VLAN/VTPv3, STP/MST, EtherChannel,
  L3/HSRP/IPv6, OSPF, rob – NAT/BGP, WAN – GRE/IPsec, EIGRP in redistribucija, poslovni enoti, varnost in upravljanje,
  odpravljanje napak). Vsako poglavje: razlaga po zahtevah naloge 2024, ukazi, pasti, preverjanje, kviz z razlagami,
  izpisi za odpravljanje napak in dril s karticami.
- **Konfiguracija 2027** – celotna vzorčna konfiguracija vseh 11 naprav topologije: osnove za vse naprave,
  nato vaja za vsako napravo s tabelo vmesnikov in plonk listkom (celotna konfiguracija).
- **Igra** – izbereš število kartic (privzeto 10) iz 162 v 19 temah (11 s pole 2024, med njimi OSPF, EIGRP in BGP, BFD, DHCP, in 8 dodatnih: NAT, QoS, DMVPN in VRF, požarni zid …),
  vsaka ena zahteva v slogu naloge 2024; koraki so skriti, ukazi v poljubnem vrstnem redu, vsak v svojem načinu.
- **Packet Tracer** – naključna naloga za postavitev omrežja v Packet Tracerju po kategorijah (usmerjanje, stikala, storitve, varnost, WAN, IPv6): slika, modeli, kabli, zahteve, preverjanje in rešitev; možnost tiskanja.
- **Scenariji** – 20 tem (statične poti, OSPF, OSPF z več območji, EIGRP, redistribucija OSPF ↔ EIGRP, BGP, VLAN, med-VLAN, EtherChannel, STP, VTP v3 in MST, HSRP, NAT, ACL, DHCP, GRE, IPsec čez GRE, varnost L2, upravljanje (NTP, syslog, AAA), IPv6).
  Vsaka druga »Nova topologija« je za vsako temo in kombinacijo izsek prave topologije SloSkills 2027 (oznaka »SloSkills 2027«; izbira »Samo topologija SloSkills 2027« velja za vse).
  Vsakič nova topologija z drugimi imeni, vmesniki in naslovi, vsaka tema ima več oblik omrežja (trikotnik, zvezda, obroč, dva ponudnika …); na koncu je rešitev po napravah.
  Izbereš lahko več tem hkrati (npr. BGP + GRE): dobiš eno omrežje, v katerem so teme povezane med seboj.
  Naslovi so v tabeli, na sliki so samo naprave, vrata in povezave (kot na tekmovanju; lahko izklopiš, v načinu Vodeno so naslovi tudi na sliki). Topologija, navodila in terminal so hkrati na zaslonu.
  **Vodeno**: za temo, ki je še ne poznaš – razlaga, nato ukaz za ukazom: kaj vpišeš, zakaj in od kod je vrednost; po vsakem koraku se izpiše, kaj se je v omrežju spremenilo. Na sliki je obkroženo, kje kateri protokol teče.
  **Izpit (težki način)**: navodila po točkah in črkah kot na tekmovalni poli ter topologija; vsako napravo nastaviš v celoti (ime, varnost – SSH, uporabnik,
  gesla –, naslovi, protokol) v poljubnem vrstnem redu, kot na pravi napravi (načini, exit/end, globalni ukazi iz podnačina).
  Sam izbereš, kaj je v nalogi (naslavljanje, ime in SSH …) in kaj vidiš med reševanjem (koliko ukazov manjka, ali je ukaz pravilen, namigi).
  **Ekstremno**: simulator topologije – prosto preklapljaš med napravami in vpisuješ ukaze, stran ne pove, kaj je prav in koliko jih manjka;
  po oddaji dobiš pregled po napravah (kaj je prav, kaj manjka, kaj je odveč). `show running-config` in `show ip interface brief` kažeta, kar si vpisal.
- **Kviz** – za učenje na telefonu: Cisco, Linux in Windows, zaprta in odprta vprašanja ter ukazi. Možnosti so ob vsaki ponovitvi drugačne, napačno odgovorjena se vrnejo.
- **Ukazi** – zbirka vseh ukazov (Cisco, Windows, Linux) z razlago: iskanje, filtri po temi, oznaka »ne znam« in osvojeni ukazi.
  Izbrani sklop vadiš vrstico po vrstico: na pamet (vidiš samo nalogo) ali s prepisovanjem. Napol opravljena vaja preživi osvežitev.
- **Topologija 2027** (Konfiguracija 2027 → Topologija) – celotno omrežje z vsemi naslovi; vklopiš plasti (VLAN, STP, HSRP, OSPF, EIGRP, BGP, NAT …)
  z razlago, kje in zakaj se uporabljajo, slediš poti paketa po korakih in prekineš povezavo ali napravo.
- **Beri izpise** (Show → Beri izpise) – 34 vrst izpisov `show`: klikni del izpisa za razlago, presodi, ali je izpis v redu, najdi vrstico in vzrok,
  preberi podatek ali ugotovi, kateri ukaz je bil vnesen med dvema izpisoma.
- **Ponastavi** – 47 primerov, ko je nekaj narobe nastavljeno ali se naprava drži starega stanja (`clear`, `reload`, `write erase`, `no …`):
  kaj ukaz naredi, kaj za hip pade, kako preveriš; vsak primer vadiš v terminalu, »Mešana vaja« pokaže samo opis težave.
- **Kako deluje** – 24 animiranih razlag (naslovi, statične poti, OSPF, OSPF key chain, BFD, EIGRP, redistribucija, BGP, VLAN, VTP, STP/MST,
  EtherChannel, med-VLAN, HSRP, VRRP, NAT, ACL, DHCP, DHCP snooping, GRE/IPsec, IPv6, varnost L2, NTP, SSH): po scenah se vidijo paketi,
  tabele naprav in stanja povezav, vsak ukaz je razložen in pokaže svojo sceno. Gumb »Kako deluje?« v vaji odpre
  animacijo teme trenutnega ukaza; povezave so tudi v Pripravi in Statistiki.
- **Kratice** – polna imena in pomen kratic (BFD, OSPF, HSRP …); izpišejo se tudi ob nalogah, razlagah in animacijah.
- **Dnevnik** – količina dela (ukazi in čas po dnevih, tednih in mesecih) in koledar: katere teme si delal kateri dan in kako ti je šlo, podrobnosti dneva, zaporedni dnevi ter tabela »Kaj moram ponoviti«
  z roki (slabše gre, prej je na vrsti), zadnjimi 14 dnevi in gumbom za vajo. Beleži se samodejno od 24. 12. 2026.
- **Ponovi** (na Statistiki) – zgrešeni ukazi in vprašanja kviza ter naloge, ki si jih rešil s pomočjo dokumentacije; ponovitev z enim klikom, pravilne se vrnejo čez 1, 3 in 7 dni.
- **Statistika** – kaj ti gre in kaj ne: močna točka je samo tema, ki jo nastaviš brez navodila za vsak korak (igra, izpit, ekstremno);
  teme od najšibkejše (delež v prvo, napake, pomoč, zadnjih 20 poskusov), seznam ukazov, ki jih sam še ne znaš,
  ukazi z največ napakami, gumb »Vadi« za dril s karticami teme in povezava na razlago v Pripravi.
- **Cisco vaje, Windows, Linux** – vaje po korakih z navodilom za vsak ukaz.
- **Iskanje** – po ukazih in nalogah.
- **Temni način** – gumb luna/sonce ob iskanju v meniju; brez izbire stran sledi nastavitvi sistema, izbira se shrani v brskalniku.
- **Prijava / račun** (gumb zgoraj desno) – ustvariš račun z e-pošto in geslom (ali se prijaviš s povezavo po e-pošti): napredek se samodejno shrani v oblak (Supabase) in naloži na vsakem računalniku.
  Brez prijave je napredek samo v brskalniku (gumb Napredek: ročni izvoz/uvoz).

## Zagon na 127.0.0.1

```
npm start
```
ali brez npm: `node server.js`, ali s Pythonom: `python3 -m http.server 8080 --bind 127.0.0.1`

Nato odpri http://127.0.0.1:8080

## Testi

- Z Node.js: `npm test` (vsi testi hkrati; posamezno `node test/odgovori.test.js`, `node test/mreza.test.js`, `node test/splet.test.js`, `node test/vodeno.test.js`, `node test/dopol.test.js`, `node test/pregled.test.js`, `node test/branje.test.js`, `node test/reset.test.js` in `node test/oblike.test.js`).
- Brez Node.js, v brskalniku: zaženi strežnik (zgoraj) in odpri http://127.0.0.1:8080/test/brskalnik.html –
  rezultat je na strani in v `window.TEST_RESULT`.
- Diagrami scenarijev (prekrivanje oznak, oznaka čez ikono ali črto, oznaka izven slike) – v odprti aplikaciji v konzoli:
  `(await import('./test/diagrami.js')).preveri(30)` vrne seznam težav (prazen = v redu);
  `(await import('./test/diagrami.js')).spleti(6)` pregleda še pare tem;
  `(await import('./test/diagrami.js')).pokazi('gre',[1,2,3])` nariše topologije za ogled.

Testi preverijo, da je vsak odgovor sprejet, da začetek pravilnega ukaza ni napačen, razlage, `?`, Tab,
poljuben vrstni red ukazov ter scenarije z več semeni.

## Datoteke

- `index.html` – izgled (CSS) in ogrodje; ob spremembi JS povečaj `?v=` pri skriptah.
- `tema.js` – svetla/temna tema (preklop in shranjena izbira).
- `app.js` – ujemanje ukazov, trener, topologija, igra, scenariji (risanje `scenSVG`), iskanje.
- `mreza.js` – izračun stanja omrežja iz vpisanih ukazov in izpisi `show`, `ping`, `traceroute`.
- `data-cisco.js`, `data-win.js`, `data-linux.js` – vaje; `data-t26.js` – Konfiguracija 2027;
  `data-igra.js` – kartice in plan naslovov; `data-scen.js` – scenariji, `data-mix.js` – več tem v eni topologiji, `data-2027.js` – scenariji na topologiji SloSkills 2027, `data-dopol.js` – dodatni ukazi tem v scenarijih, `data-vodeno.js` – razlage vodenega načina; `data-preveri.js` – naloga »Preveri« na koncu vaj; `data-topo.js` – lekcija topologije;
  `data-razlage.js` – razlage ukazov; `data-prip.js` – poglavja Priprave 2027; `data-anim.js` – animacije »Kako deluje«;
  `pregled.js` – Topologija 2027 z naslovi, plastmi in potjo paketa;
  `branje.js`, `data-branje.js`, `data-branje-leks.js` – učenje branja izpisov;
  `reset.js`, `data-reset.js` – ponastavitev in brisanje;
  `data-ukazi.js` – dodatni ukazi zbirke, ki jih ni v vajah; `data-kratice.js` – kratice.

Podrobnosti formata vaj in pravila so v `CLAUDE.md`.
Naslovi za modul A in domena `skills.local` so primeri (PDF topologije ne podaja naslovov).
