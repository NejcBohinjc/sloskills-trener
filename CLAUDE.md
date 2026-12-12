# SloSkills trener

Statična učna stran za SloveniaSkills IKT 2027 (Cisco, Windows Server 2025, Debian 13). Brez odvisnosti.

## Zagon in testi

- `npm start` (ali `node server.js`) → http://127.0.0.1:8080 – strežnik posluša samo na 127.0.0.1.
- `npm test` (ali `node test/odgovori.test.js`) – za vsak korak preveri, da je vsak odgovor sprejet in da noben začetek odgovora med tipkanjem ni rdeč.

## Kje so vaje

- `data-cisco.js` (sled `net`, način `ios`), `data-win.js` (`win`, `ps`), `data-linux.js` (`lin`, `sh`) – vsaka doda sled v `window.TRACKS`.
- Vaja: `{id, title, dev, theory, ref, verify, steps}`; neobvezno `mode` prepiše način sledi.
- Vaja naslovov (`ADDR`, način `txt`) je v `app.js` pri topologiji.
- `app.js` – ujemanje ukazov (`compile`, `evaluate`), trener, topologija, kviz, izziv, iskanje. `index.html` – CSS in ogrodje.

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
