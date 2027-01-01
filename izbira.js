/* Izbira algoritmov in protokolov (zahteva uporabnika po testni poli 2027-2: navodila ne povedo točnih algoritmov, izbereš sam, boljša izbira = več točk).
   Velja v Ekstremno, Cel config in Izpitu brez sprotnega preverjanja. Koraki naloge ostanejo enaki (referenčna rešitev), spremenijo se samo navodila in ocena:
   - IZBIRA.skrij(out)  iz navodil in tabel odstrani imena algoritmov (enkrat, ob nastanku naloge)
   - IZBIRA.nad(a, c)   ali vtipkani ukaz c izpolni zahtevo a z drugim algoritmom
   - IZBIRA.odpre(a, c) isto za ukaz, ki odpre način (crypto ipsec transform-set)
   - IZBIRA.dovoli(M, c) ukaz ni odveč, ker spada k drugi veljavni izbiri
   - IZBIRA.oceni([{dev, steps, E}]) → {vrste: [{ime, kje, ti, t, zakaj, boljse}], t, max}; E = [{x: način, c: ukaz}] (simOstane)
   Točke 0–5 so po priporočilih Cisca za šifriranje (AES-GCM, daljši hash, skupine ECP), ocenjevalec na tekmovanju ima lahko svojo lestvico. */
(()=>{
const u=s=>[].concat(s[2])[0].trim();
// [točke, zakaj]
const ENC=v=>/^aes-gcm-256/.test(v)?[5,'šifrira in hkrati preverja celovitost']:/^aes-(gcm-128|cbc-256)/.test(v)?[4,/gcm/.test(v)?'GCM, a krajši ključ':'močan ključ, starejši način CBC']:/^aes-cbc-/.test(v)?[3,'krajši ključ']:[1,'zastarel algoritem'];
const HASH=v=>/^sha(512|384)/.test(v)?[5,'dolg prstni odtis']:/^sha256/.test(v)?[4,'dovolj varen']:/^sha1/.test(v)?[2,'SHA-1 je zastarel']:[1,'MD5 je zlomljen'];
const DH=v=>{const n=+v.split(/\s+/)[0];return n===20||n===21?[5,'močna eliptična krivulja']:n===19||n===16?[4,n===19?'eliptična krivulja, 256 bitov':'4096 bitov']:n===14||n===15||n===24?[3,'najmanj, kar je danes še sprejemljivo']:[1,'prekratek ključ']};
const TS=v=>{const g=/esp-gcm(?: (\d+))?/.exec(v),a=/esp-aes(?: (\d+))?/.exec(v),h=/esp-(sha\d*|md5)-hmac/.exec(v),b=x=>+(x&&x[1]||128);if(g)return b(g)===256?[5,'šifrira in hkrati preverja celovitost']:[4,'GCM, a krajši ključ'];if(!a)return[1,'zastarel ali brez šifriranja'];if(!h)return[1,'podatki niso zaščiteni pred spreminjanjem'];
  if(h[1]==='md5')return[1,'MD5 je zlomljen'];return h[1]==='sha'?[b(a)===256?3:2,'SHA-1 je zastarel']:b(a)===256?[4,'varno, starejši način CBC']:[3,'krajši ključ']};
// vrsta: ime, z = zahteva v nalogi, d = ukazi, ki jo izpolnijo, o = ocena izbire, naj = najboljša izbira, e = na vseh napravah mora biti enako
const V=[
 {id:'enc',ime:'IKEv2, šifriranje',z:/^encryption \S/i,d:/^encryption (\S.*)$/i,o:ENC,naj:'encryption aes-gcm-256',e:1},
 {id:'int',ime:'IKEv2, celovitost',z:/^integrity \S/i,d:/^(?:integrity|prf) (\S.*)$/i,o:HASH,naj:'integrity sha512 (pri GCM prf sha512)',e:1},
 {id:'dh',ime:'IKEv2, skupina DH',z:/^group \d/i,d:/^group (\d.*)$/i,o:DH,naj:'group 21',e:1},
 {id:'ts',ime:'IPsec, zaščita podatkov',z:/^crypto ipsec transform-set (\S+) /i,d:/^crypto ipsec transform-set \S+ (.+)$/i,o:TS,naj:'esp-gcm 256',e:1},
 {id:'ospf',ime:'OSPF, overjanje',z:/^ip ospf (authentication key-chain|message-digest-key) /i,d:/^(?:ip ospf (message-digest-key \d+ md5) .*|(cryptographic-algorithm \S+))$/i,o:v=>/md5/.test(v)?[1,'MD5 je zlomljen']:/512|384/.test(v)?[5,'najdaljši prstni odtis']:/256/.test(v)?[4,'dovolj varen']:[2,'SHA-1 je zastarel'],naj:'key chain in hmac-sha-512',e:1},
 {id:'eigrp',ime:'EIGRP, overjanje',z:/^authentication mode hmac-sha-256 /i,d:/^authentication mode (md5|hmac-sha-256)( .*)?$/i,o:v=>/^hmac/.test(v)?[5,'najboljše, kar EIGRP pozna']:[1,'MD5 je zlomljen'],naj:'hmac-sha-256',e:1},
 {id:'snmp',ime:'SNMPv3, uporabnik',z:/^snmp-server user \S+ \S+ v3 auth /i,d:/^snmp-server user \S+ \S+ v3 (auth .*)$/i,o:v=>{const h=/^auth md5/.test(v),k=/ priv (des|3des|aes (\d+))/.exec(v);return!k?[0,'brez šifriranja']:h?[1,'MD5 je zlomljen']:!k[2]?[1,'DES je zastarel']:+k[2]===256?[5,'najmočnejši ključ']:+k[2]===192?[4,'močan ključ']:[3,'krajši ključ']},naj:'auth sha … priv aes 256'},
 {id:'ec',ime:'EtherChannel, protokol',z:/^channel-group \d+ mode /i,d:/^channel-group \d+ mode (\S+)$/i,o:v=>v==='active'||v==='passive'?[5,'LACP je standard in povezavo sproti preverja']:v==='desirable'||v==='auto'?[3,'PAgP dela samo med napravami Cisco']:[1,'brez protokola napake v kablih ne opazi'],naj:'mode active (LACP)',e:1,
   druz:v=>/active|passive/.test(v)?'LACP':/desirable|auto/.test(v)?'PAgP':'statično'},
 {id:'rsa',ime:'SSH, dolžina ključa',z:/^crypto key generate rsa/i,d:/^crypto key generate rsa .*modulus (\d+)$/i,o:v=>+v>=4096?[5,'najdaljši ključ']:+v>=3072?[4,'močan ključ']:+v>=2048?[3,'najmanj, kar je danes še sprejemljivo']:[0,'prekratek ključ'],naj:'modulus 4096'}];
const vr=a=>V.find(x=>x.z.test(a)),low=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const OSPF_M=/^ip ospf (authentication( message-digest| key-chain \S+)?|message-digest-key \d+ md5 \S+)$/i;
// okl = način overjanja OSPF je uporabnik izbral na kartici: prost je samo algoritem v obesku
function nad(a,c,okl){
  if(okl&&OSPF_M.test(a))return false;
  if(/^ip ospf authentication message-digest$/i.test(a)||/^ip ospf (authentication key-chain|message-digest-key) /i.test(a)){
    if(/^ip ospf authentication key-chain \S+$/i.test(c))return true;
    return/message-digest$/i.test(a)?/^ip ospf authentication message-digest$/i.test(c):/^ip ospf message-digest-key \d+ md5 \S+$/i.test(c)&&(!/message-digest-key/i.test(a)||c.split(/\s+/).pop()===a.split(/\s+/).pop())}
  if(/^cryptographic-algorithm /i.test(a))return/^cryptographic-algorithm (hmac-sha-(1|256|384|512)|md5)$/i.test(c);
  const v=vr(a);if(!v||!v.d.test(c))return false;const A=a.split(/\s+/),C=c.split(/\s+/);
  if(v.id==='ts')return low(A[3])===low(C[3]);if(v.id==='ec')return A[1]===C[1]&&/^(active|passive|desirable|auto|on)$/i.test(C[3]);
  if(v.id==='rsa')return v.o(v.d.exec(c)[1])[0]>0;if(v.id==='eigrp')return/md5$/i.test(c)||C[3]===A[3];
  // geslo in ime uporabnika SNMP sta v tabeli, prosta sta samo algoritma
  if(v.id==='snmp'){const G=s=>/user (\S+) (\S+) v3 auth \S+ (\S+) priv (?:aes \d+|3des|des) (\S+)$/i.exec(s),x=G(a),y=G(c);return!!x&&!!y&&[1,2,3,4].every(i=>x[i]===y[i])}
  return true}
const odpre=(a,c)=>/^crypto ipsec transform-set /i.test(a)&&nad(a,c);
/* Obesek s ključem OSPF in ključ MD5 sta dve poti do istega cilja: ukazi poti, ki je v referenčni rešitvi ni, niso odveč,
   zahteve poti, ki je uporabnik ni izbral, pa so izpolnjene (manjka(a, E)). */
const zahteva=(M,id)=>M.items.some(it=>{const v=vr(u(it.s));return v&&v.id===id});
function dovoli(M,e){const c=e.c,g=[...e.x,c].join('>');
  if(M.izb!==2&&zahteva(M,'ospf')&&(OSPF_M.test(c)||/(^|>)key chain /i.test(g)||/^area \S+ authentication message-digest$/i.test(c)))return true;
  if(zahteva(M,'eigrp')&&(/(^|>)key chain /i.test(g)||/^authentication key-chain /i.test(c)))return true;
  return zahteva(M,'enc')&&/^prf \S/i.test(c)}
function manjka(it,E,okl){const a=u(it.s),ob=!okl&&(/^key chain /i.test(it.ctx||'')||/^key chain /i.test(a));
  if(ob)return E.some(e=>/^ip ospf message-digest-key \d+ md5 \S+$/i.test(e.c))&&!E.some(e=>/^ip ospf authentication key-chain /i.test(e.c));
  // AES-GCM celovitost že vsebuje: namesto integrity potrebuje prf
  return false}
const Z=[[/OSPF med usmerjevalniki overi (?:s key chain|z MD5) [^.|\n]*?, vrednost ključa je v tabeli\./g,'OSPF med usmerjevalniki overi. Način in algoritem izberi sam, številka ključa je 1, vrednost je v tabeli.'],
    [/EIGRP overi s HMAC-SHA-256 \(ključ iz tabele\)/g,'EIGRP overi (ključ iz tabele), algoritem izberi sam'],
    [/uporabnik snmpadmin s SHA in AES 128, geslo/g,'uporabnik snmpadmin, algoritma za overjanje in šifriranje izberi sam, obakrat geslo'],
    [/Uporabi protokol (?:LACP|PAgP)[^.|\n]*\./g,'Protokol za združevanje izberi sam.'],[/Zdru[žz]i ju statično, brez protokola\.|Združi jih statično, brez protokola\./g,'Protokol za združevanje izberi sam.'],[/, \S+ začne pogajanje, \S+ samo odgovarja/g,''],
    [/Algoritme, imena in skupni ključ \(PSK\) vzemi iz tabele\./g,'Imena in skupni ključ (PSK) vzemi iz tabele. Algoritme izberi sam: varnejši prinesejo več točk, na obeh straneh morajo biti enaki.'],[/\(ključ RSA 2048 bitov\)/g,'(dolžino ključa RSA izberi sam)']],
  txt=(t,okl)=>Z.slice(okl?1:0).reduce((s,[a,b])=>s.replace(a,b),okl?t.replace(/\(ključ 1, HMAC-SHA-512\)/g,'(ključ 1, algoritem izberi sam)'):t);
function skrij(out){
  if(out.izb)return out;out.izb=1;
  out.hard=txt(out.hard||'',out.okl);if(out.note)out.note=out.note.replace(/Protokol in način sta v navodilu naloge, vrata so na sliki\./,'Vrata so na sliki.');
  [out.topo.legend,...(out.topo.legends||[])].filter(Boolean).forEach(L=>L.forEach(r=>{const v=r[1];if(typeof v!=='string')return;
    if(/^IKEv2 proposal$/i.test(r[0]))r[1]=v.replace(/:.*$/,': šifriranje, celovitost in skupino DH izberi sam');else if(/^Transform-set$/i.test(r[0]))r[1]=v.replace(/:.*$/,': algoritme izberi sam');else if(r[0]==='Overjanje OSPF')r[1]=out.okl?'key chain OSPF, ključ 1, algoritem izberi sam':'ključ 1, način in algoritem izberi sam'}));
  return out}
const V_OKL={z:/^cryptographic-algorithm /i,d:/^cryptographic-algorithm (\S+)$/i,ime:'OSPF, algoritem v key chain',naj:'hmac-sha-512'};
function oceni(D,okl){
  const R=[];V.map(v=>okl&&v.id==='ospf'?{...v,...V_OKL}:v).forEach(v=>{const N=D.filter(d=>d.steps.some(s=>v.z.test(u(s))));if(!N.length)return;
    const I=N.map(d=>{const L=d.E.filter(e=>v.d.test(e.c)).map(e=>{const m=v.d.exec(e.c);return low(m.slice(1).find(Boolean)||'')}),gcm=v.id==='int'&&d.E.some(e=>/^encryption aes-gcm/i.test(e.c)),prf=d.E.some(e=>/^prf /i.test(e.c));
        let o=L.length?L.map(v.o).sort((a,b)=>a[0]-b[0])[0]:[0,'ni nastavljeno'];if(gcm&&!prf)o=[0,'AES-GCM potrebuje prf, sicer predlog ni popoln'];return{dev:d.dev,L:[...new Set(L)],o}}),
      naj=I.slice().sort((a,b)=>a.o[0]-b.o[0])[0],druz=v.druz||(x=>x),K=new Set(I.map(i=>i.L.map(druz).sort().join()));
    const br=I.filter(i=>!i.L.length);let t=naj.o[0],z=br.length&&naj.o[0]===0&&!naj.L.length?(br.length===I.length?'ni nastavljeno':'ni nastavljeno na '+br.map(i=>i.dev).join(', ')):naj.o[1];if(v.e&&K.size>1&&t){t=Math.min(t,1);z='napravi nista nastavljeni enako, zato se ne dogovorita'}
    if(v.id==='ec'&&t&&I.every(i=>i.L.every(x=>x==='passive'||x==='auto'))){t=0;z='obe strani samo čakata, združitev se ne vzpostavi'}
    R.push({ime:v.ime,kje:N.map(d=>d.dev),ti:[...new Set(I.flatMap(i=>i.L))],t,zakaj:z,boljse:t<5?v.naj:''})});
  return{vrste:R,t:R.reduce((q,x)=>q+x.t,0),max:5*R.length}}
window.IZBIRA={V,nad,odpre,dovoli,manjka,txt,skrij,oceni,ima:out=>out.tasks.some(t=>t.steps.some(s=>vr(u(s))))};
})();
