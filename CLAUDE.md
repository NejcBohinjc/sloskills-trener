# SloSkills trener

Statična učna stran za SloveniaSkills IKT 2027 (Cisco, Windows Server 2025, Debian 13). Brez odvisnosti.

## Zagon in testi

- `npm start` (ali `node server.js`) → http://127.0.0.1:8080 – strežnik posluša samo na 127.0.0.1.
- Brez Node.js: zaženi strežnik (`python3 -m http.server 8080 --bind 127.0.0.1`) in odpri `/test/brskalnik.html` – isti testi v brskalniku.
- `npm test` (ali `node test/odgovori.test.js`) – za vsak korak preveri, da je vsak odgovor sprejet in da noben začetek odgovora med tipkanjem ni rdeč. Kartice preveri s 60 naključnimi različicami, lekciji preveri odgovore, preveri še razlage in `?` (na vsaki besedi ponudi pravo nadaljevanje).

## Kje so vaje

- `data-cisco.js` (sled `net`, način `ios`), `data-win.js` (`win`, `ps`), `data-linux.js` (`lin`, `sh`) – vsaka doda sled v `window.TRACKS`.
- Vaja: `{id, title, dev, theory, ref, verify, steps}`; neobvezno `mode` prepiše način sledi.
- Vaja naslovov (`ADDR`, način `txt`) je v `app.js` pri topologiji.
- `data-topo.js` – vodena lekcija topologije (`LESSON`: razlaga, poudarjene naprave, vprašanje `click`/`mc`, razlaga odgovora) in kviz (`TOPO_QUIZ`). Vprašanja naj zahtevajo razmislek (posledica odpovedi, napačna nastavitev, štetje), vse možnosti `mc` naj bodo verjetne (pravi ukazi/pojmi, ne očitne neumnosti); razlaga pove, zakaj so napačne napačne. Razlaga koraka (`x`) ne izda odgovora. Možnosti se prikažejo v naključnem vrstnem redu.
- `data-igra.js` – igra s karticami (`CARDS`): `{id, tema, title, gen(p)}`, `gen` vrne `{dev, req, steps}` z naključnimi vrednostmi prek `p.pick`. `PLAN` je skupni plan naslovov, `TEME` seznam tem. Kartice so urejene v vrstnem redu gradnje omrežja.
- Postopki v karticah sledijo zapiskom reševanja naloge 2024 v Notionu (»Vaja 2024 - V šoli«): kjer je tam »Točna konfiguracija«, uporabi te ukaze in vrstni red (npr. `ip domain name`, `clock timezone CET 1`, `shutdown` pred `channel-group`, oznaka 10 za oba EtherChannela, MST regija samo na VTP primary). Kjer so le »Splošni ukazi«, so kartice določene po teh ukazih.
- Topologija modula A: `SloSkills-2026-Topologija.pdf` (mapa nad projektom) = `DEV`/`LINKS` v `app.js`. Zahteve kartic so po vzoru naloge 2024.
- `data-scen.js` – scenariji (zavihek »Scenariji«): `SCENS` = `{id, name, desc, gen(p)}`, `gen` vrne `{topo, tasks, note}`. `p = SCEN_P(rnd, addr)`; vsakič nova topologija (imena, vmesniki, naslovi, pri nekaterih temah tudi oblika: statične poti 3–5 usmerjevalnikov v vrsti/stopnicah/U, EIGRP trikotnik/vrsta/kvadrat, VLAN 2 ali 3 stikala). Scenarij vedno poženi prek `SCEN_GEN(sc,p)` – ta topologijo še naključno prezrcali levo-desno (`mirrorTopo`). Naključno izbiro oblike naredi šele za nekaj drugimi žrebi (prvi žreb semen v testih je skoraj linearen). Navodila (`req`) ne povedo naslovov – ti so na sliki (`topo`, risanje `scenSVG` v `app.js`). `?` in testi uporabljajo semena 1…`SCEN_SEEDS`.
- Packet Tracer (zavihek #pt, `viewPT` v `app.js`): naključna naloga za postavitev omrežja v Cisco Packet Tracerju iz 1–3 scenarijev izbranih kategorij (`PT_CATS`). Scenarij se požene s `p.pt=true` (samo vmesniki, ki jih imata ISR4331/2911 brez modulov), stran izpiše sliko, modele (`ptModel`), kable, zahteve (`req` nalog + varnost iz `SCEN_HARD`), ukaze za preverjanje in skrito rešitev. `PT_NOTE`/`PT_OFF` = teme, ki jih PT ne podpira v celoti.
- Izpit (težki način scenarijev): `gen` vrne še `hard` (kratek cilj z nujnimi vrednostmi, brez korakov). `SCEN_HARD(sc,out)` v `data-scen.js` za vsako napravo sestavi korake: ime + varnost (`secSteps`, podatki `HARD_DATA`) + vse naloge naprave. `Exam` v `app.js` je terminal brez korakov: `examModel` vsakemu ukazu določi kontekst (verigo načinov, npr. `router bgp 1>address-family ipv4`), `examInput` sprejme ukaz v trenutnem ali nadrejenem načinu (kot IOS), `exit`/`end`/`configure terminal` premikajo med načini, `EX_OK` so dovoljeni nezahtevani ukazi. Test vtipka vse naprave vseh scenarijev v dveh vrstnih redih blokov.
- Diagrami scenarijev: povezava ima `side` (±1, stran oznak vmesnikov) in `ms` (±1, stran oznake omrežja, privzeto nasproti vmesnikom). Po spremembi postavitve v aplikaciji zaženi `(await import('./test/diagrami.js')).preveri(30)` (prekrivanje oznak, oznaka čez ikono/črto, izven slike) – mora vrniti prazen seznam.
- `data-prip.js` – Priprava 2027 (`PRIP`, zavihek #priprava, poglavje #p-<id>): `{id, title, cilj, hi, deli:[{h, p, koda, pasti, preveri}], kviz:[[q, o, a, razlaga]], napake:[[q, izpis, o, a, razlaga]], dril:[id kartic]}`. V besedilu `[[ukaz]]` = koda, `**x**` = krepko, vrstice `- ` / `1. ` = seznam. Ukazi v `koda` naj imajo razlago v `data-razlage.js`. Kviz in napake: težka vprašanja (scenarij, posledica, napačna nastavitev), vse 4 možnosti verjetne, razlaga pove, zakaj so napačne napačne; možnosti se prikažejo premešane.
- Napredek priprave: `ssk-prip-del` = `{poglavje:{indeks dela:{d:1 predelano, f:1 ne gre mi, n:opomba}}}`, `ssk-prip` = `{poglavje:{kviz, kx (napačna vprašanja), nap, dril}}`. Enota poglavja = vsak del + kviz + odpravljanje napak + dril (`prepUnits`/`prepDone`).
- `data-t26.js` – sklop »Konfiguracija 2027«: celotna vzorčna konfiguracija vseh naprav topologije 2026 (sled `t26`), naslovi iz `PLAN26` v `data-igra.js`. Gradnik `B(dev)` iz ukazov naredi korake in plonk listek.
- `data-razlage.js` – razlage ukazov (gumb »Razlaga«): `ios`/`ps`/`sh` = ključi iz besed ukaza, vrednosti so `*` (npr. `standby * ip *`), uporabi se najdaljši ujemajoči začetek; `txt`/`sql` = seznam `[regex, razlaga]`. Nov ukaz v vajah potrebuje razlago (test to preveri).
- Tipka `?` v trenerju izpiše možnosti kot pravi IOS: `data-ios.js` (`IOSHELP[način][pot]`, IOS opisi v angleščini, pod `router`/`router-af` po protokolu – `routerHint`/`rHintOf`) združeno z ukazi iz vseh vaj, kartic in scenarijev (`options` v `app.js`). Pri nedokončani besedi samo besede (kot IOS). Test zahteva, da `?` na vsaki meji besed ponudi pravo nadaljevanje (`covers`: obseg `<a-b>`, A.B.C.D, WORD …). Puščica gor/dol in Ctrl+P/N: zgodovina ukazov (`CMDH`, `histKey`).
- Rdeča pika »ne znam« (`ndot`, ključi `card:<id>`, `scen:<id>` v `store 'nevem'`): na karticah, seznamu kartic, temah scenarijev; »Vadi označene« v igri.
- Trener se obnaša kot prava naprava: med tipkanjem ni barv ali namigov o pravilnosti; šele Enter obarva napačen ukaz rdeče (od napake naprej) in strese terminal. Tab dopolni samo enolično besedo med znanimi ukazi (`tabComplete`), razlaga razloži vtipkano (`explainTyped`), ne pravilnega odgovora.
- Ukaz šteje kot »brez napak« samo, če je pravilen v prvo in brez `?`, namiga ali rešitve.
- Kartice v igri tečejo v prostem načinu (`free:true`): koraki so skriti, velja samo navodilo kartice (`req`), ki mora zato vsebovati vse podatke za vse ukaze, podrobno kot v nalogi SloveniaSkills. Bloki vmesnikov (`interface …` + ukazi v njem, `ifRun`) se lahko rešijo v poljubnem vrstnem redu; vrstice istega ACL ostanejo po vrsti (`ordKey`). Ukazi v isti skupini (`stepGroups`: isti poziv, brez ukazov, ki odprejo ali zapustijo način) se vnesejo v poljubnem vrstnem redu. Namig najprej pove, kaj narediti (besedilo koraka), drugi pritisk da podrobnost.
- Navodila (naloge kartic in korakov) so vedno v velelniku: »Nastavi …«, »Ustvari …«, »Odpri …« – nikoli opisi kot »Domena skills.local.«.
- Sinhronizacija v oblak (Supabase, `SB` v `app.js`, brez zunanje knjižnice): prijava s povezavo po e-pošti (`/auth/v1/otp`, seja pride v `#access_token=…`), seja v `localStorage['sloskills-auth']` (ne `ssk-*`, zato se ne izvozi). Tabela `public.napredek(user_id, data jsonb, updated_at)` z RLS (vsak samo svoj zapis). `store.set` sproži sinhronizacijo po 2,5 s; `mergeData` združi napredek naprav (rezultati boljši, nastavitve lokalne). CSP `connect-src` dovoli samo ta projekt.
- Statistika (zavihek #statistika): vsak rešen ukaz v trenerju se zabeleži (`recordStat` v `pass`) pod temo iz `classify` (`TOPICS` + način: `network` pod `router ospf` je OSPF, `ip address` na tunelu GRE …) in pod ključem razlage. Preskočeni ukazi (Preskoči, Preskoči vse) se ne štejejo, prikazana rešitev šteje kot pomoč. Nov Cisco ukaz mora dobiti temo (test). »Vadi« zažene `runDrill` s karticami teme.
- `data-anim.js` – animacije »Kako deluje« (`ANIM`, zavihek #kako, stran #k-<id>, dialog `#how`; risanje `animSVG`/`animView` v `app.js`): `{id, short, title, desc, ch (poglavje Priprave), intro, topo:{w,h,nodes:[{id,t,x,y,sub,tb:[dx,dy]}],links:[[a,b,oznaka]]}, scenes, cmds:[{c,e,s}]}`. Scena: `{t, p, hi, pk:[['A>B>C', oznaka, hello|upd|data|ctl|bad, zamik]], tb:{naprava:[vrstice]}, st:{'A|B':stanje}, down:['A|B'], blk:[[naprava,sosed]]}`; vsak skok poti paketa mora biti povezava (test). `TOPIC_ANIM` v `app.js` poveže temo statistike z animacijo; gumb »Kako deluje?« v trenerju izbere animacijo s `howFor` (pri splošnem ukazu – naslov, SVI, podvmesnik – temo naslednjih ukazov v bloku, sicer prevladujočo temo naloge; `vrrp` loči od `hsrp`). Po spremembi postavitve preveri, da se oznake in tabele ne prekrivajo in ostanejo znotraj slike (`topo.w`/`h`).
- Napredek je v `localStorage` (ključi `ssk-*`, prek `store`). Vaje (`Trainer` s `key`) se shranjujejo sproti: `ssk-prog[key].cur` = opravljeni koraki napol rešene vaje, ob ponovnem odprtju `resume` nadaljuje tam (↺ začne znova, konec vaje `cur` izbriše). Gumb »Napredek« ga izvozi/uvozi kot base64 JSON (`progExport`/`progImport` v `app.js`); uvoz zamenja vse ključe `ssk-*`.
- Napol odigrana igra s karticami je v `localStorage['sloskills-igra']` (`gameSave`/`gameLoad`; ne `ssk-*`): kartice z izžrebanimi vrednostmi, trenutna kartica in stanje trenerja (`opts.cur`/`onSave`, tudi vrstni red blokov `G`/`PR`). Po osvežitvi se igra nadaljuje, rezultat ali »Končaj« jo izbriše.
- `data-ukazi.js` – dodatek k zbirki ukazov (zavihek #ukazi): `UKAZI=[{t, m, p, L:[[naloga, ukaz, poziv?, način?]]}]`, `t` = tema iz `TOPICS` ali id vaje. `cmdCat` v `app.js` zbirko sestavi iz vseh vaj, kartic in scenarijev (vsak vzorec ukaza enkrat, `do show` = `show`, vrstice datotek vse) in doda ta dodatek; nov ukaz v vaji se torej doda sam. Ukaz, ki je samo na plonk listku, v `verify`, Pripravi ali animaciji, dodaj sem (test to preveri). Nalogam brez konteksta `cmdCat` dopiše »Vrednosti: …«. Osvojeni ukazi so v `store 'ukazi'` (`{ključ:1|0}`), napol opravljena vaja v `localStorage['sloskills-ukazi']` (ne `ssk-*`), oznaka »ne znam« ima ključ `cmd:<ključ>`. Trener za zbirko: `opts.src`, `taskHtml`, `onStep`, `nostat`.
- `data-kratice.js` – polna imena kratic: `KRATICE=[[skupina,{KRATICA:[polno ime, slovenski pomen, 1?]}]]`; zadnja 1 = samo v zavihku #kratice, ne pod nalogami. `kratBox(besedilo, ukaz)` v `app.js` izpiše vrstico s polnimi imeni. V prostem načinu se kratice korakov ne izpišejo (izdale bi ukaz), samo tiste iz navodila kartice. Kratica v naslovu teme, kartice, scenarija ali animacije mora biti na seznamu (test).
- `tema.js` – svetla/temna tema: gumb `#tema` nastavi `data-theme` na `<html>`, izbira v `localStorage['sloskills-tema']` (ne `ssk-*`, zato se ne izvozi in ne sinhronizira), brez izbire velja sistem. Naloži se v glavi pred CSS. Barve vedno prek spremenljivk `light-dark()` v `index.html`; napis na `--slate`/`--bad` je `--on`.
- `app.js` – ujemanje ukazov (`compile`, `evaluate`), trener, lekcija topologije, igra s karticami, iskanje. `index.html` – CSS in ogrodje.

## Format koraka

`[poziv, naloga, odgovor ali [odgovori], namig, način]`

- poziv: npr. `DSW-01(config)#` ali `[DC01] PS C:\>`; pri `ios` poziv s `(config` doda tudi `do show …` različico.
- odgovor: niz ali seznam enakovrednih odgovorov (prvi se prikaže kot rešitev).
- namig in način sta neobvezna; način prepiše način vaje.

## Načini ujemanja

- `ios` – Cisco: brez velikih/malih črk, okrajšave ključnih besed (min. 2 znaka, `t` za terminal), okrajšave vmesnikov (`gi1/0/1`, `gi 1/0/1`), vrednosti za `hostname`, `description` ipd. natančno.
- `ps` – PowerShell: brez velikih/malih črk, parametri v poljubnem vrstnem redu, narekovaji in oklepaji so en žeton.
- `sh` – Linux: velike/male črke štejejo, možnosti v poljubnem vrstnem redu, `sudo` na začetku se ignorira.
- `txt` – vrstica v konfiguracijski datoteki: natančno, beseda za besedo.
- `sql` – brez velikih/malih črk, narekovaji se odstranijo, končni `;` neobvezen.

## Pravila

- Ukazov v vajah ne spreminjaj brez dovoljenja uporabnika.
- Po spremembi `app.js` ali vaj zaženi `npm test` (ali `test/brskalnik.html`).
- Ob spremembi JS datotek povečaj `?v=` v `index.html` (predpomnilnik brskalnika).
