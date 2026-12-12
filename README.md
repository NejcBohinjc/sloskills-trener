# SloSkills trener

Učna stran za SloveniaSkills IKT 2027: interaktivna topologija (modul A in B) in trener ukazov,
ki med tipkanjem obarva besede zeleno (pravilno) ali rdeče (napačno).

## Zagon na 127.0.0.1

```
npm start
```
ali brez npm: `node server.js`, ali s Pythonom: `python -m http.server 8080 --bind 127.0.0.1`

Nato odpri http://127.0.0.1:8080

Testi odgovorov: `npm test`

## Datoteke

- `index.html` – izgled (CSS) in ogrodje strani
- `app.js` – trener (preverjanje ukazov, barvanje), topologija, kviz, mešani izziv, iskanje
- `data-cisco.js`, `data-win.js`, `data-linux.js` – vaje

## Dodajanje vaj

Vsaka vaja ima `steps`. Korak je: `[poziv, naloga, odgovor ali [odgovori], namig, način]`.
Načini: `ios` (Cisco, okrajšave dovoljene), `ps` (PowerShell, brez velikih/malih črk, parametri v poljubnem vrstnem redu),
`sh` (Linux ukazi, možnosti v poljubnem vrstnem redu), `txt` (vrstica v konfiguracijski datoteki, natančno), `sql`.

Naslovi za modul A, domena `skills.local` in nekatere vloge Linux strežnikov so primeri (PDF topologije 2026 jih ne podaja).
