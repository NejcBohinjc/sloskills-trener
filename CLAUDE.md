# SloSkills trener

Statična učna stran za SloveniaSkills IKT 2027 (Cisco, Windows Server 2025, Debian 13). Brez odvisnosti.

## Zagon in testi

- `npm start` (ali `node server.js`) → http://127.0.0.1:8080 – strežnik posluša samo na 127.0.0.1.
- `npm test` (ali `node test/odgovori.test.js`) – za vsak korak preveri, da je vsak odgovor sprejet in da noben začetek odgovora med tipkanjem ni rdeč. Kartice preveri s 60 naključnimi različicami, lekciji preveri odgovore, preveri še razlage in `?` (na vsaki besedi ponudi pravo nadaljevanje).

## Kje so vaje

- `data-cisco.js` (sled `net`, način `ios`), `data-win.js` (`win`, `ps`), `data-linux.js` (`lin`, `sh`) – vsaka doda sled v `window.TRACKS`.
- Vaja: `{id, title, dev, theory, ref, verify, steps}`; neobvezno `mode` prepiše način sledi.
- Vaja naslovov (`ADDR`, način `txt`) je v `app.js` pri topologiji.
- `data-topo.js` – vodena lekcija topologije (`LESSON`: razlaga, poudarjene naprave, vprašanje `click`/`mc`, razlaga odgovora) in kviz (`TOPO_QUIZ`).
- `data-igra.js` – igra s karticami (`CARDS`): `{id, tema, title, gen(p)}`, `gen` vrne `{dev, req, steps}` z naključnimi vrednostmi prek `p.pick`. `PLAN` je skupni plan naslovov, `TEME` seznam tem. Kartice so urejene v vrstnem redu gradnje omrežja.
- Postopki v karticah sledijo zapiskom reševanja naloge 2024 v Notionu (»Vaja 2024 - V šoli«): kjer je tam »Točna konfiguracija«, uporabi te ukaze in vrstni red (npr. `ip domain name`, `clock timezone CET 1`, `shutdown` pred `channel-group`, oznaka 10 za oba EtherChannela, MST regija samo na VTP primary). Kjer so le »Splošni ukazi«, so kartice določene po teh ukazih.
- Topologija modula A: `SloSkills-2026-Topologija.pdf` (mapa nad projektom) = `DEV`/`LINKS` v `app.js`. Zahteve kartic so po vzoru naloge 2024.
- `data-razlage.js` – razlage ukazov (gumb »Razlaga«): `ios`/`ps`/`sh` = ključi iz besed ukaza, vrednosti so `*` (npr. `standby * ip *`), uporabi se najdaljši ujemajoči začetek; `txt`/`sql` = seznam `[regex, razlaga]`. Nov ukaz v vajah potrebuje razlago (test to preveri).
- Tipka `?` v trenerju izpiše možna nadaljevanja kot IOS (`options` v `app.js`), zbrana iz vseh vaj in kartic istega načina (config, if, router …).
- Trener se obnaša kot prava naprava: med tipkanjem ni barv ali namigov o pravilnosti; šele Enter obarva napačen ukaz rdeče (od napake naprej) in strese terminal. Tab dopolni samo enolično besedo med znanimi ukazi (`tabComplete`), razlaga razloži vtipkano (`explainTyped`), ne pravilnega odgovora.
- Ukaz šteje kot »brez napak« samo, če je pravilen v prvo in brez `?`, namiga ali rešitve.
- Kartice v igri tečejo v prostem načinu (`free:true`): koraki so skriti, velja samo navodilo kartice (`req`), ki mora zato vsebovati vse podatke za vse ukaze, podrobno kot v nalogi SloveniaSkills. Ukazi v isti skupini (`stepGroups`: isti poziv, brez ukazov, ki odprejo ali zapustijo način) se vnesejo v poljubnem vrstnem redu. Namig najprej pove, kaj narediti (besedilo koraka), drugi pritisk da podrobnost.
- Navodila (naloge kartic in korakov) so vedno v velelniku: »Nastavi …«, »Ustvari …«, »Odpri …« – nikoli opisi kot »Domena skills.local.«.
- Napredek je v `localStorage` (ključi `ssk-*`, prek `store`). Gumb »Napredek« ga izvozi/uvozi kot base64 JSON (`progExport`/`progImport` v `app.js`); uvoz zamenja vse ključe `ssk-*`.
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
- Po spremembi `app.js` ali vaj zaženi `npm test`.
