/* Kaj bi napačen ukaz povzročil na pravi napravi (zahteva uporabnika: videti hoče posledico, ne samo »napačen ukaz«).
   UCINEK.oceni(vtipkano, poziv, protokol, pravilen ukaz|null) → {k:'da' (naprava sprejme) | 'ne' (zavrne) | '?' (odziv ni zanesljivo znan, posledica je), t: besedilo} | null (ne vemo zagotovo – nič ne trdimo).
   Ali naprava ukaz sprejme, povejo seznami IOS (data-ios.js, prek iosKanon v app.js). Posledico pove prvo pravilo R, ki vrne besedilo;
   brez pravila velja splošno: druga vrednost istega ukaza ali drug veljaven ukaz (razlaga iz data-razlage.js).
   Besedilo ne sme vsebovati celega pravilnega ukaza (pravilo o namigih) – test/ucinek.test.js. */
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=a=>a.split('.').reduce((q,x)=>q*256+ +x,0),jeIp=a=>/^\d+\.\d+\.\d+\.\d+$/.test(a||'')&&a.split('.').every(x=>+x<256),ip=x=>[24,16,8,0].map(s=>Math.floor(x/2**s)%256).join('.');
const MSK=new Map([...Array(33).keys()].map(b=>[ip(2**32-2**(32-b)),b])),jeM=m=>MSK.has(m),jeW=w=>jeIp(w)&&MSK.has(ip(2**32-1-n(w))),obr=w=>ip(2**32-1-n(w)); // maska podomrežja, wildcard
const omr=(a,m)=>{const v=2**(32-MSK.get(m));return Math.floor(n(a)/v)*v},pre=(a,m)=>`${ip(omr(a,m))}/${MSK.get(m)}`,zas=a=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a),raz=a=>+a.split('.')[0]<128?'255.0.0.0':+a.split('.')[0]<192?'255.255.0.0':'255.255.255.0';
const sez=s=>new Set(String(s||'').split(',').flatMap(x=>{const[a,b]=x.split('-').map(Number);return Array.from({length:Math.min(4094,(b||a)-a+1)},(_,i)=>a+i)})),manj=(a,b)=>[...a].filter(x=>!b.has(x)).join(', ');
const SOS='sosedstvo se ne vzpostavi',ne=t=>({z:t});
// ali omrežje z wildcardom zajame zahtevano: 1 = enako, 2 = širše, 0 = ne zajame
const zajem=(a,w,A,W)=>{if(!jeW(w)||!jeW(W))return-1;const m=obr(w),M=obr(W);if(pre(a,m)===pre(A,M))return 1;return MSK.get(m)<MSK.get(M)&&omr(A,m)===omr(a,m)?2:0};
/* [način (ospf, bgp, eigrp, if …), vzorec polnega ukaza, (m = vtipkano, w = pravilno po istem vzorcu ali null, X = {c, w, raw, wr}) → besedilo | ne(besedilo) | null] */
const R=[
// sporočilo ob prijavi: prvi znak besedila je ločilo, dokler se ne ponovi, je vse del sporočila
[/./,/^banner (motd|login|exec|incoming) (.+)$/,(m,w,X)=>{if(!w)return null;const b=(/^\s*\S+\s+\S+\s+(.+)$/.exec(X.raw.replace(/ banner (motd|login|exec|incoming) .*$/i,''))||[])[1]||'',z=b[0],i=b.indexOf(z,1);
  if(m[1]!==w[1])return{motd:'Izpisal bi se kot sporočilo dneva, pred vsem drugim.',login:'To je sporočilo tik pred vnosom uporabniškega imena, ne sporočilo dneva.',exec:'To sporočilo se izpiše šele po prijavi, zato nepooblaščenih ne opozori vnaprej.',incoming:'To sporočilo je za povratne povezave na linije, pri navadni prijavi ga ne vidiš.'}[m[1]];
  if(i<0)return/[\p{L}\d]/u.test(z)?`Manjka ločilo, zato naprava zanj vzame prvo črko »${z}«. Čaka, da jo znova vpišeš, in vsi naslednji ukazi postanejo del sporočila.`:`Manjka ločilo na koncu: naprava čaka na »${z}« in vse, kar vpišeš do takrat, postane del sporočila, ne ukaz.`;
  if(/[\p{L}\d]/u.test(z))return`Naprava bi za ločilo vzela prvo črko »${z}«, zato bi bilo sporočilo odrezano.`;
  const v=b.slice(1,i).trim(),V=(/^banner \S+ (.)(.*)\1$/i.exec(X.wr||'')||[])[2]||'';if(v===V)return z!=='#'?'Sporočilo bi bilo enako, ker je ločilo lahko kateri koli znak. Naloga pa zahteva drugo ločilo.':null;return`Ob prijavi bi se izpisalo »${v}«, naloga pa hoče drugo besedilo.`}],
// usmerjanje: ID, zagon procesa
[/bgp/,/^router-id/,()=>ne('V BGP samega router-id ni: manjka beseda, ki pove protokol. ID bi ostal tak, kot ga je naprava izbrala sama. V tej obliki velja ukaz samo pod OSPF.')],
[/eigrp/,/^router-id/,()=>ne('V EIGRP samega router-id ni: manjka beseda, ki pove protokol. ID bi ostal tak, kot ga je naprava izbrala sama. V tej obliki velja ukaz samo pod OSPF.')],
[/ospf/,/^(bgp|eigrp) router-id/,m=>ne(`To je oblika za ${m[1].toUpperCase()}, v OSPF je ni. ID bi ostal tak, kot ga je naprava izbrala sama.`)],
[/ospf/,/^router-id (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`ID usmerjevalnika bi bil ${m[1]}. Če ga ima že druga naprava, OSPF med njima ne dela pravilno (duplicate router-id); popravek velja šele po clear ip ospf process.`],
[/bgp/,/^bgp router-id (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`BGP bi imel ID ${m[1]}, seja pa bi se zaradi spremembe ponastavila. Če ima sosed enak ID, se seja ne vzpostavi.`],
[/eigrp/,/^eigrp router-id (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`EIGRP bi imel ID ${m[1]}. Če ga ima še kdo, naprava njegovih zunanjih poti ne sprejme.`],
[/./,/^router ospf (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`Zagnal bi drug, ločen proces OSPF ${m[1]}. Kar nastaviš v njem, ne velja za zahtevani proces; na napravi bi tekla dva.`],
[/./,/^router bgp (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`Naprava bi bila v AS ${m[1]}. Sosed pričakuje drug AS, zato seja ostane v Idle ali Active. BGP teče samo enkrat: napačnega moraš najprej odstraniti, prej pravega ne sprejme.`],
[/./,/^router eigrp (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&(/^\d+$/.test(m[1])&&!/^\d+$/.test(w[1])?`Zagnal bi klasični EIGRP v AS ${m[1]}. Naloga zahteva imenovani način, ukazov address-family v klasičnem ni.`:`Zagnal bi ločen EIGRP »${m[1]}«; zahtevani ostane nenastavljen.`)],
// OSPF
[/ospf/,/^network (\S+) (\S+) area (\S+)$/,(m,w)=>{if(jeM(m[2])&&!jeW(m[2]))return'To je maska podomrežja, OSPF tu pričakuje obratno (wildcard). Vmesnik ne bi prišel v OSPF in '+SOS+'.';if(!w)return null;
  if(m[3]!==w[3])return`Vmesnik bi bil v območju ${m[3]}, sosed pa v drugem. Naprava javi mismatched area ID in ${SOS}.`;const z=zajem(m[1],m[2],w[1],w[2]);return z===0?`Ukaz zajame ${pre(m[1],obr(m[2]))}, zahtevanega omrežja pa ne: njegov vmesnik ne pride v OSPF in ${SOS}.`:z===2?`Zajel bi vse v ${pre(m[1],obr(m[2]))}: v OSPF bi prišli tudi vmesniki, ki jih naloga ne zahteva, in njihova omrežja bi se oglašala.`:null}],
[/ospf/,/^network (\S+)( mask)?( \S+)?$/,(m,w,X)=>/ area /.test(X.w)&&ne('Brez območja OSPF ukaza ne sprejme (% Incomplete command). Vmesnik ne bi bil v OSPF.')],
[/^if$/,/^ip ospf (\d+) area (\S+)$/,(m,w)=>!w?null:m[1]!==w[1]?`Vmesnik bi prišel v drug proces OSPF (${m[1]}), ki je ločen od zahtevanega: sosed prek njega ne bi dobil tvojih poti.`:m[2]!==w[2]&&`Vmesnik bi bil v območju ${m[2]}, sosed pa v drugem. Naprava javi mismatched area ID in ${SOS}.`],
[/ospf/,/^area (\S+) (stub|nssa)( no-summary)?/,(m,w)=>!w?null:m[1]!==w[1]?`Spremenil bi območje ${m[1]} namesto zahtevanega. V njem bi sosedstva padla, ker se vrsta območja ne ujema več.`:m[2]!==w[2]?`Vrsta območja (${m[2]}) se mora ujemati na vseh napravah v njem. S sosedi se ne bi, zato bi sosedstva padla.`:m[3]&&!w[3]?'Območje bi dobilo samo privzeto pot: izginile bi tudi poti drugih območij (O IA).':!m[3]&&w[3]?'Poti drugih območij (O IA) bi še vedno prihajale v območje, naloga pa hoče samo privzeto.':null],
[/ospf/,/^area (\S+) range (\S+) (\S+)$/,(m,w)=>w&&(m[1]!==w[1]?`Povzemal bi poti območja ${m[1]}. Povzetek se naredi v območju, iz katerega poti prihajajo, sicer se ne zgodi nič.`:`Povzel bi drugo omrežje (${m[2]} ${m[3]}): podrobne poti bi še vedno šle v sosednja območja ali pa bi povzetek zajel preveč.`)],
[/ospf/,/^auto-cost reference-bandwidth (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&'Ta naprava bi strošek računala drugače kot ostale, zato bi promet lahko šel po napačni povezavi. Vrednost mora biti povsod enaka.'],
[/^if$/,/^ip ospf (hello|dead)-interval (\d+)$/,(m,w)=>w&&m[2]!==w[2]&&'Časa hello in dead se morata ujemati na obeh straneh. S sosedom se ne bi, zato bi sosedstvo padlo.'],
[/^if$/,/^ip ospf cost (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`Strošek vmesnika bi bil ${m[1]}: OSPF bi lahko izbral drugo pot, kot jo zahteva naloga.`],
[/^if$/,/^ip ospf priority (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&(m[1]==='0'?'S prioriteto 0 naprava nikoli ne postane DR ali BDR.':'Na volitvah DR bi lahko zmagala druga naprava kot v nalogi (najvišja prioriteta zmaga).')],
[/^if$/,/^ip ospf network (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`Tip omrežja bi bil ${m[1]}. Če se s sosedom razlikuje, se lahko ne ujemajo časi hello ali pa poti ne pridejo v tabelo.`],
[/^if$/,/^ip ospf authentication( \S+)?/,(m,w)=>w&&(m[1]||'')!==(w[1]||'')&&'Način overjanja se s sosedom ne bi ujemal, zato bi sosedstvo padlo.'],
[/^if$/,/^ip ospf message-digest-key (\d+) md5 (\S+)$/,(m,w)=>w&&(m[1]!==w[1]?`Ključ bi imel številko ${m[1]}. Številka in geslo se morata ujemati s sosedom, sicer sosedstvo pade.`:'Geslo se s sosedom ne bi ujemalo, zato bi sosedstvo padlo.')],
[/ospf/,/^default-information originate( always)?/,(m,w,X)=>w&&/ always/.test(X.w)&&!m[1]&&'Privzeto pot bi oglaševal samo, dokler jo ima sam v usmerjevalni tabeli.'],
[/ospf/,/^redistribute (\S+)/,(m,w,X)=>w&&m[1]===w[1]&&/ subnets/.test(X.w)&&!/ subnets/.test(X.c)?'Brez dodatka za podomrežja starejši IOS v OSPF prenese samo razredna omrežja (npr. 10.0.0.0/8), podomrežja izpusti.':null],
[/eigrp|router-af-topology/,/^redistribute (ospf|bgp)( \d+)?$/,(m,w,X)=>w&&/ metric /.test(X.w)&&'Brez metrike jih EIGRP ne oglasi (metrika je neskončna), razen če je nastavljen default-metric.'],
[/ospf|bgp|eigrp|router-af-topology/,/^redistribute (\S+)/,(m,w)=>w&&m[1]!==w[1]&&`Prenesel bi poti iz drugega vira (${m[1]}), zahtevane pa bi ostale nevidne sosedom.`],
// pasivni vmesniki
[/ospf|eigrp|bgp/,/^passive-interface default$/,(m,w,X)=>!/^passive-interface default/.test(X.w)&&'Pasivni postanejo vsi vmesniki: hello se ne pošilja nikjer in vsa sosedstva padejo, dokler posameznih ne izvzameš.'],
[/ospf|eigrp/,/^passive-interface (\S+)$/,(m,w,X)=>/^no passive-interface/.test(X.w)?`Ravno obratno: na ${m[1]} se hello ne bi pošiljal in sosedstvo tam ne bi delovalo.`:w&&m[1]!==w[1]&&`Pasiven bi postal ${m[1]}. Če je tam sosed, sosedstvo pade; zahtevani vmesnik pa bi hello pošiljal naprej.`],
[/ospf|eigrp/,/^no passive-interface default$/,()=>'Hello bi se pošiljal na vseh vmesnikih, tudi proti odjemalcem.'],
[/ospf|eigrp/,/^no passive-interface (\S+)$/,(m,w,X)=>/^passive-interface/.test(X.w)?`Ravno obratno: ${m[1]} bi hello pošiljal, tudi proti odjemalcem.`:w&&m[1]!==w[1]&&`Hello bi pošiljal ${m[1]}, zahtevani vmesnik pa bi ostal pasiven in tam ne bi bilo sosedstva.`],
[/router-af-interface/,/^passive-interface$/,(m,w,X)=>/^no passive/.test(X.w)&&'Ravno obratno: vmesnik ne pošilja hello, zato na njem ni sosedstva EIGRP.'],
[/router-af-interface/,/^no passive-interface$/,(m,w,X)=>/^passive/.test(X.w)&&'Ravno obratno: vmesnik bi hello pošiljal, tudi tam, kjer ni sosedov.'],
[/ospf|eigrp/,/^shutdown$/,(m,w,X)=>X.w!=='shutdown'&&'Tu ne ugasne vmesnika, ampak cel usmerjevalni proces: vsa njegova sosedstva padejo in poti izginejo.'],
// BGP
[/bgp/,/^neighbor (\S+) remote-as (\d+)$/,(m,w)=>!w?null:m[1]!==w[1]?`Nastavil bi soseda ${m[1]}, ki ga na tej povezavi ni: seja ostane v Idle ali Active, pravi sosed pa ni nastavljen.`:m[2]!==w[2]&&`Sosed se predstavi z drugim AS kot ${m[2]}, zato naprava sejo zavrne (bad AS number). V show ip bgp summary ostane Idle ali Active.`],
[/bgp/,/^neighbor (\S+) (?!remote-as)(\S+)/,(m,w,X)=>{if(!w||!jeIp(m[1]))return null;if(m[1]!==w[1])return`Naslov ${m[1]} ni ta sosed. Če zanj še ni remote-as, naprava ukaz zavrne; če je, bi nastavitev dobil napačen sosed.`;
  const s=/ (in|out)$/.exec(X.c),S=/ (in|out)$/.exec(X.w);if(m[2]===w[2]&&s&&S&&s[1]!==S[1])return s[1]==='in'?'Napačna smer: filtriral bi poti, ki jih od soseda prejmeš, ne tistih, ki jih oglašuješ.':'Napačna smer: filtriral bi poti, ki jih oglašuješ, ne tistih, ki jih prejmeš.';
  if(m[2]==='update-source'&&w[2]===m[2])return'Seja bi se odpirala z naslova drugega vmesnika. Sosed pričakuje drug naslov, zato je ne sprejme.';if(m[2]==='password'&&w[2]===m[2])return'Geslo se s sosedom ne bi ujemalo: seja TCP se ne odpre (v dnevniku MD5 digest).';
  if(/^(prefix-list|route-map)$/.test(m[2])&&w[2]===m[2])return'Skliceval bi se na drugo ime. Če takega seznama ni, prefix-list spusti vse, route-map pa ne spusti ničesar.';return null}],
[/bgp/,/^network (\S+)( mask (\S+))?$/,(m,w)=>{const M=m[3]||raz(m[1]);if(!jeIp(m[1])||!jeM(M))return null;if(m[3]&&omr(m[1],M)!==n(m[1]))return ne(`Naslov ${m[1]} z masko /${MSK.get(M)} ni omrežje, zato ga BGP zavrne. Oglasil ne bi ničesar.`);if(w){const W=w[3]||raz(w[1]);if(m[1]===w[1]&&!m[3]&&M!==W)return`Brez maske BGP vzame razredno: /${MSK.get(M)}. Takega omrežja v usmerjevalni tabeli ni, zato ne oglasi ničesar.`;
   if(m[1]===w[1]&&M!==W)return`Oglasil bi /${MSK.get(M)}, v usmerjevalni tabeli pa je omrežje z drugo masko. Maski se morata ujemati, sicer BGP ne oglasi ničesar.`;if(zas(m[1])&&!zas(w[1]))return`${m[1]} je zasebno omrežje. Ponudniku ga ne smeš oglašati, javni blok pa bi ostal neoglašen.`}
  return w&&m[1]!==w[1]?`Oglaševal bi ${m[1]}/${MSK.get(M)}, zahtevano omrežje pa za ponudnika ne bi obstajalo.`:null}],
[/bgp/,/^network (\d\S*) (\d\S*)/,()=>ne('BGP wildcarda ne pozna, naprava ukaz zavrne. Omrežje se ne bi oglaševalo.')],
[/bgp/,/^network \S+.* area /,()=>ne('Območja so del OSPF, BGP jih ne pozna. Omrežje se ne bi oglaševalo.')],
[/ospf|eigrp/,/^neighbor \S+ remote-as/,()=>ne('Sosede s številko AS pozna samo BGP. Tu se ne bi nastavilo nič.')],
// EIGRP
[/eigrp/,/^network (\S+) (\S+)$/,(m,w)=>{if(!w)return null;const W=jeM(m[2])&&!jeW(m[2])?obr(m[2]):m[2],z=zajem(m[1],W,w[1],w[2]);return z===0?`Ukaz zahtevanega omrežja ne zajame: njegov vmesnik ne pride v EIGRP in ${SOS}.`:z===2?'Zajel bi tudi druge vmesnike: tudi na njih bi EIGRP pošiljal hello in oglaševal njihova omrežja.':null}],
[/eigrp/,/^network (\S+)$/,(m,w,X)=>/^network \S+ \S+/.test(X.w)&&jeIp(m[1])&&!/^0\./.test(m[1])&&`Brez wildcarda EIGRP vzame celo razredno omrežje (/${MSK.get(raz(m[1]))}): vključil bi vse vmesnike v njem.`],
[/eigrp/,/^network \S+ \S+ area /,()=>ne('Območja so del OSPF, EIGRP jih ne pozna. Vmesnik ne bi prišel v EIGRP.')],
[/eigrp/,/^address-family ipv4 unicast autonomous-system (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`EIGRP bi tekel v AS ${m[1]}. Številka se mora ujemati s sosedi, sicer se sosedstvo ne vzpostavi.`],
[/router-af-interface/,/^(hello-interval|hold-time) (\d+)$/,(m,w)=>w&&m[2]!==w[2]&&'Spremenil bi čas zaznave izpada. Če je hold-time krajši od hello, sosedstvo ves čas pada in se vrača.'],
[/router-af-interface|^if$/,/summary-address/,(m,w,X)=>/summary-address/.test(X.w)&&'Oglaševal bi drug povzetek: podrobne poti zahtevanega omrežja bi še vedno šle k sosedom ali pa bi povzetek zajel preveč.'],
[/router-af-interface/,/^authentication mode (\S+)/,(m,w)=>w&&'Overjanje se s sosedom ne bi ujemalo (velike in male črke štejejo), zato bi sosedstvo padlo.'],
[/router-af$|router-af:eigrp/,/^af-interface (\S+)/,(m,w)=>w&&m[1]!==w[1]&&`Naslednji ukazi bi veljali za ${m[1]}, ne za zahtevani vmesnik.`],
// statične poti
[/./,/^ip route (\S+) (\S+) (\S+)( \d+)?/,(m,w)=>{if(jeW(m[2])&&!jeM(m[2]))return ne('To je obratna maska. Statična pot pričakuje masko podomrežja, naprava ukaz zavrne.');if(!jeM(m[2]))return null;if(omr(m[1],m[2])!==n(m[1]))return ne(`Naslov ${m[1]} z masko /${MSK.get(m[2])} ni omrežje (% Inconsistent address and mask). Poti ne bi bilo.`);if(!w)return null;
  if(m[1]!==w[1]||m[2]!==w[2])return`Pot bi veljala za ${pre(m[1],m[2])}${m[1]==='0.0.0.0'&&m[2]==='0.0.0.0'?' (privzeta pot, torej za ves promet)':''}, za zahtevani cilj pa poti ne bi bilo.`;if(m[3]!==w[3])return`Promet bi šel na ${m[3]}. Če tam poti naprej ni, se promet izgubi; če je, gre na napačno stran.`;
  if((m[4]||'')!==(w[4]||''))return!m[4]?'Brez razdalje ima pot administrativno razdaljo 1: rezervna pot bi takoj izrinila glavno.':!w[4]?`Z razdaljo ${m[4].trim()} je pot samo rezerva: v tabelo pride šele, ko ni boljše.`:'Z drugo administrativno razdaljo bi lahko zmagala napačna pot.';return null}],
[/./,/^ip default-gateway (\S+)$/,(m,w)=>w&&`Stikalo bi odgovore v druga omrežja pošiljalo na ${m[1]}: iz drugih omrežij ne bi bilo dosegljivo.`],
// vmesniki: naslov, vklop
[/^if$/,/^ip address (\S+) (\S+)( secondary)?$/,(m,w)=>{if(!jeIp(m[1])||!jeIp(m[2]))return null;if(!jeM(m[2]))return ne(`${jeW(m[2])?'To je obratna maska (wildcard)':'To ni veljavna maska'}. Vmesnik pričakuje masko podomrežja, naprava ukaz zavrne in vmesnik ostane brez naslova.`);const b=MSK.get(m[2]),o=omr(m[1],m[2]);
  if(b<31&&(n(m[1])===o||n(m[1])===o+2**(32-b)-1))return ne(`${m[1]} je pri /${b} ${n(m[1])===o?'naslov omrežja':'oddajni naslov (broadcast)'}. Naprava javi Bad mask in ga ne nastavi.`);if(!w||!jeM(w[2]))return null;
  if(m[1]===w[1]&&m[2]!==w[2])return`Maska bi bila /${b}: vmesnik bi mislil, da je povezano omrežje ${pre(m[1],m[2])}. Sosed ima drugo masko, zato npr. OSPF na povezavi ne deluje.`;
  if(m[1]!==w[1]&&b===32)return`Naslov bi bil ${m[1]}: kdor pričakuje zahtevanega (seje, router-id, nadzor), te naprave na njem ne najde.`;
  if(m[1]!==w[1])return pre(m[1],w[2])===pre(w[1],w[2])?`Naslov je v pravem omrežju, a ni zahtevani: lahko je že od soseda (podvojen naslov), pa tudi sosedje in prehodi kažejo na drugega.`:`Vmesnik bi bil v omrežju ${pre(m[1],m[2])}, sosed pa v drugem: niti ping do njega ne bi šel.`;return m[3]?'Naslov bi bil samo dodaten, glavni pa bi ostal star.':null}],
[/^if$/,/^shutdown$/,(m,w,X)=>X.w!=='shutdown'&&'Vmesnik bi ugasnil (administratively down): promet in vsa sosedstva na njem padejo.'],
[/^if$/,/^no shutdown$/,(m,w,X)=>X.w==='shutdown'&&'Vmesnik bi prižgal, naloga pa hoče, da je ugasnjen.'],
[/^if$/,/^no ip address/,()=>'Vmesniku bi odstranil naslov IP: povezava in vsa sosedstva na njem padejo.'],
[/./,/^interface (?!range )\S*\d\s*[-,]/,()=>ne('Obsega vmesnikov naprava v tej obliki ne sprejme, manjka beseda za več vmesnikov hkrati. Nastavil ne bi nobenega.')],
[/./,/^interface (range )?(.+)$/,(m,w)=>w&&m[2]!==w[2]&&/[\d\s]$/.test(m[2])&&(/^(loopback|tunnel|vlan|port-channel)/i.test(m[2])?`Odprl bi ${m[2]} (če ga ni, ga naprava ustvari). Naslednji ukazi bi nastavljali njega, zahtevani vmesnik pa bi ostal, kot je.`:`Odprl bi ${m[2]}. Naslednji ukazi bi spremenili ta vmesnik – lahko prekineš delujočo povezavo – zahtevani pa bi ostal, kot je.`)],
// VLAN, trunk, EtherChannel
[/^if$/,/^switchport mode (\S+)/,(m,w)=>!w||m[1]===w[1]?null:m[1]==='access'?'Vrata bi bila samo v enem VLAN-u: promet vseh drugih VLAN-ov prek te povezave se ustavi.':m[1]==='trunk'?'Vrata bi postala trunk: naprava na njih bi videla promet vseh VLAN-ov in bi lahko pošiljala v katerega koli.':`Način ${m[1]} se o trunku pogaja z drugo stranjo: izid ni zanesljiv in vrata lahko postanejo trunk, čeprav nočeš.`],
[/^if$/,/^switchport access vlan (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`Naprava na teh vratih bi bila v VLAN-u ${m[1]}: dobila bi naslov iz drugega omrežja. Če VLAN-a ${m[1]} ni, ga stikalo ustvari.`],
[/^if$/,/^switchport voice vlan (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`Telefon bi označeval promet z VLAN-om ${m[1]}, ki ni govorni: ne dobi pravega naslova.`],
[/^if$/,/^switchport trunk allowed vlan (add |remove |except )?(\S+)$/,(m,w)=>{if(!w)return null;const a=(m[1]||'').trim(),A=(w[1]||'').trim();if(!a&&A==='add')return`Prepisal bi cel seznam: na trunku ostane samo VLAN ${m[2]}, vsi drugi odpadejo.`;if(a==='remove'&&A!=='remove')return`VLAN ${m[2]} bi s trunka odstranil, njegov promet bi se ustavil.`;if(!/^[\d,-]+$/.test(m[2]+w[2]))return null;
  const x=manj(sez(w[2]),sez(m[2])),y=manj(sez(m[2]),sez(w[2]));return[x?`Prek trunka ne bi šel promet VLAN-ov ${x}.`:'',y?`Spustil bi tudi VLAN ${y}, ki ga naloga ne dovoli.`:'',a==='add'&&!A&&!x?'Dodal bi jih k obstoječim, kar je bilo dovoljeno prej, bi ostalo.':''].filter(Boolean).join(' ')||null}],
[/^if$/,/^switchport trunk native vlan (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&'Druga stran ima drug native VLAN: stikali javljata native VLAN mismatch, promet brez oznake pa pride v napačen VLAN.'],
[/^if$/,/^no switchport$/,(m,w,X)=>/^switchport/.test(X.w)&&'Vrata bi postala usmerjena (L3): izgubila bi vse nastavitve VLAN-ov.'],
[/^if$/,/^switchport$/,(m,w,X)=>/^no switchport/.test(X.w)&&'Vrata bi bila L2: naslova IP nanje ne moreš nastaviti.'],
[/^if$/,/^channel-group (\d+) mode (\S+)$/,(m,w)=>{if(!w)return null;if(m[1]!==w[1])return`Vrata bi šla v Port-channel ${m[1]}, zahtevani kanal pa bi bil brez njih.`;if(m[2]===w[2])return null;const L=x=>/active|passive/.test(x)?'LACP':/desirable|auto/.test(x)?'PAgP':'';
  return L(m[2])!==L(w[2])?`${m[2]==='on'?'Način on ne uporablja nobenega protokola':`Način ${m[2]} uporablja ${L(m[2])}`}. Druga stran govori drugače, zato se kanal ne združi (v show etherchannel summary vrata niso P).`:`Način ${m[2]} se vede drugače: če je tudi druga stran ${/passive|auto/.test(m[2])?m[2]+', pogajanja ne začne nihče in kanala ni.':'nastavljena, kanal nastane, a naloga hoče drugega.'}`}],
[/^config$/,/^vlan ([\d,-]+)$/,(m,w)=>w&&m[1]!==w[1]&&`Ustvaril bi VLAN ${m[1]}. Zahtevanega ne bi bilo: vrata v njem so neaktivna, njegov SVI pa je down.`],
[/^config$/,/^no vlan (\S+)$/,m=>`Izbrisal bi VLAN ${m[1]}: vsa vrata v njem ostanejo brez povezave.`],
[/^config$/,/^vtp mode (\S+)/,(m,w)=>w&&m[1]!==w[1]&&({server:'Kot server lahko stikalo z višjo revizijo prepiše VLAN-e na vseh stikalih v domeni.',client:'Kot client stikalo VLAN-ov ne more ustvarjati, dobi jih samo od serverja.',transparent:'V načinu transparent stikalo VLAN-ov od serverja ne prevzame.',off:'VTP bi bil izklopljen: stikalo VLAN-ov ne dobi in sporočil ne posreduje.'}[m[1]]||null)],
[/^config$/,/^vtp domain (\S+)$/,(m,w)=>w&&'Stikalo bi bilo v drugi domeni VTP (velike in male črke štejejo): VLAN-ov od serverja ne bi dobilo.'],
[/^config$/,/^vtp password (\S+)/,(m,w)=>w&&'Geslo VTP se ne bi ujemalo (velike in male črke štejejo): stikalo sporočila serverja zavrne.'],
[/^config$/,/^vtp version (\d)$/,(m,w)=>w&&m[1]!==w[1]&&`Različica ${m[1]} nima vsega, kar zahteva naloga (v3: primary server, MST, skrito geslo).`],
// STP
[/^config$/,/^spanning-tree (mst|vlan) (\S+) priority (\d+)$/,(m,w)=>{if(+m[3]%4096||+m[3]>61440)return ne('Prioriteta mora biti večkratnik 4096 (največ 61440). Naprava ukaz zavrne in prioriteta ostane 32768.');if(!w)return null;if(m[2]!==w[2])return`Prioriteta bi veljala za ${m[1]==='mst'?'instanco':'VLAN'} ${m[2]}, za zahtevane pa bi ostala privzeta.`;return+m[3]>+w[3]?'Prioriteta je višja od zahtevane: root lahko postane drugo stikalo (zmaga najnižja).':+m[3]<+w[3]?'Prioriteta je nižja od zahtevane: to stikalo bi pri izbiri roota imelo prednost, ki je naloga ne predvideva (zmaga najnižja).':null}],
[/^config$/,/^spanning-tree vlan (\S+) root (primary|secondary)$/,(m,w)=>!w?null:m[2]!==w[2]?(m[2]==='primary'?'Stikalo bi postalo root, moralo pa bi biti samo rezerva.':'Stikalo bi bilo samo rezerva, root bi postalo drugo.'):m[1]!==w[1]?`Veljalo bi za VLAN ${m[1]}, za zahtevane pa bi root izbralo naključje (najnižji MAC).`:null],
[/^config$/,/^spanning-tree mode (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`Stikalo bi teklo v načinu ${m[1]}. Nastavitve drugega načina ne veljajo, sosednja stikala pa bi drevo računala drugače.`],
[/^mst$/,/^instance (\d+) vlan (\S+)$/,(m,w)=>w&&'Preslikava VLAN-ov v instance mora biti na vseh stikalih enaka. S to bi bilo stikalo v svoji regiji MST in promet bi šel po drugi poti.'],
[/^mst$/,/^(name|revision) (\S+)$/,(m,w)=>w&&'Ime in revizija se morata ujemati (velike in male črke štejejo). Stikalo bi bilo v svoji regiji MST.'],
[/^if$/,/^spanning-tree bpdufilter enable$/,(m,w,X)=>/bpduguard/.test(X.w)&&'Filter BPDU samo utiša: vrat ob priklopu stikala ne ugasne, zato lahko nastane zanka.'],
// HSRP, VRRP
[/^if$/,/^standby (ip|priority|preempt|track|authentication|timers)\b/,(m,w,X)=>/^standby \d/.test(X.w)&&'Brez številke skupine velja ukaz za skupino 0. Tvoja skupina bi ostala nespremenjena.'],
[/^if$/,/^(standby|vrrp) (\d+) (\S+)(?: (.+))?$/,(m,w)=>{if(!w||m[1]!==w[1])return null;if(m[2]!==w[2])return`Veljalo bi za skupino ${m[2]}. Druga naprava je v zahtevani skupini, zato se ne vidita in Active (Master) postaneta obe.`;if(m[3]!==w[3])return null;
  if(m[3]==='ip'&&!m[4])return'Brez naslova se ga naprava skuša naučiti od druge. Če ga ne nastavi nobena, navideznega prehoda ni.';if(m[3]==='ip'&&m[4]!==w[4])return`Navidezni prehod bi bil ${m[4]}. Odjemalci imajo za prehod drug naslov, zato ob izpadu ostanejo brez povezave; druga naprava javi razliko v navideznem naslovu.`;
  if(m[3]==='priority'){const a=parseInt(m[4]),b=parseInt(w[4]);return a<b?`S prioriteto ${a} bi aktivna lahko postala druga naprava (zmaga višja, privzeto 100).`:a>b?`S prioriteto ${a} bi ta naprava pri izbiri aktivne imela prednost, ki je naloga ne predvideva (zmaga višja).`:null}
  if(m[3]==='track')return'Prioriteta se ob izpadu ne bi zmanjšala prav: promet bi še naprej šel na napravo brez povezave navzven.';if(m[3]==='timers')return'Drugačni časi pomenijo počasnejši ali preobčutljiv preklop.';if(m[3]==='authentication')return'Ključ se z drugo napravo ne bi ujemal: ne slišita se in Active postaneta obe.';return null}],
[/^if$/,/^standby version (\d)$/,(m,w)=>w&&m[1]!==w[1]&&'Različici HSRP se med seboj ne razumeta: Active bi postali obe napravi.'],
// NAT, ACL
[/^if$/,/^ip nat (inside|outside)$/,(m,w)=>w&&m[1]!==w[1]&&'Strani sta zamenjani: naprava naslovov ne prevede in zasebni naslovi gredo na internet, odgovora pa ni.'],
[/^config$/,/^ip nat inside source list (\S+) (interface|pool) (\S+)( overload)?/,(m,w)=>!w?null:m[2]==='pool'&&w[4]&&!m[4]?'Brez deljenja naslova vsak računalnik zasede svoj javni naslov. Ko se bazen porabi, ostali ne pridejo na internet.':m[1]!==w[1]?`Prevajal bi naslove s seznama ${m[1]}. Če ga ni ali zajame drugo, se zahtevani ne prevedejo.`:m[3]!==w[3]||m[2]!==w[2]?'Prevajal bi v drug javni naslov, kot je zahtevan; odgovori lahko ne pridejo nazaj.':null],
[/^config$/,/^ip nat inside source static (\S+) (\S+)$/,(m,w)=>w&&(m[1]===w[2]&&m[2]===w[1]?'Notranji in javni naslov sta zamenjana: strežnik od zunaj ne bi bil dosegljiv.':'Preslikal bi drug par naslovov: strežnik od zunaj ne bi bil dosegljiv.')],
[/nacl|ipv6-acl|^config$/,/^(access-list \d+ |\d+ )?(permit|deny) (.+)$/,(m,w,X)=>{if(!w)return null;const wm=/\b(\d+\.\d+\.\d+\.\d+) (255\.\d+\.\d+\.\d+)\b/.exec(m[3]);if(wm&&jeM(wm[2])&&!jeW(wm[2]))return'To je maska podomrežja, ACL pričakuje obratno (wildcard). Pravilo bi zajelo povsem druge naslove, zahtevanega omrežja pa ne.';
  if(m[2]!==w[2]&&m[3]===w[3])return m[2]==='permit'?'Ravno obratno: ta promet bi spustil.':'Ravno obratno: ta promet bi blokiral.';if(/nacl/.test(X.p)&&/^\d+\.\d+\.\d+\.\d+$/.test(m[3])&&/^\d+\.\d+\.\d+\.\d+ \d/.test(w[3]))return`Brez obratne maske velja samo za en naslov, ${m[3]}. Ostali naslovi iz omrežja ostanejo zunaj pravila.`;
  const N=q=>q.replace(/(\d+\.\d+\.\d+\.\d+) (\d+\.\d+\.\d+\.\d+)/g,(z,a,b)=>jeW(b)?`${ip(omr(a,obr(b)))} ${b}`:z),L=q=>q.replace(/ log(-input)?$/,'');
  if(m[3]===w[3]&&m[1]!==w[1])return !m[1]?'Vrstica bi šla na konec seznama. ACL se bere od zgoraj navzdol, zato jo lahko prehiti prejšnja vrstica.':/^access-list/.test(m[1])?`Vrstica bi šla v drug seznam (${m[1].trim().split(' ').pop()}), zahtevani pa ostane brez nje.`:'Vrstica bi bila na drugem mestu. ACL se bere od zgoraj navzdol, zato vrstni red odloča, katera obvelja.';
  if(m[2]===w[2]&&/ipv6/.test(X.p)&&m[3].replace(/^ipv6 /,'')===w[3].replace(/^ipv6 /,''))return null;
  if(m[3]!==w[3]&&N(m[3])===N(w[3]))return'Naslov ni začetek omrežja. Naprava ga sama zaokroži, zato bi pravilo delovalo enako, v konfiguraciji pa bi pisalo drugače, kot si vtipkal.';
  if(m[3]!==w[3]&&L(m[3])===L(w[3]))return/ log/.test(m[3])?'Pravilo bi delovalo, a bi vsak zadetek še zapisal v dnevnik.':'Pravilo bi delovalo, zadetki pa se ne bi zapisali v dnevnik.';
  if(/^\d+\.\d+\.\d+\.\d+$/.test(m[3])&&/^0\./.test(m[3]))return null;
  if(m[3]!==w[3])return`Pravilo bi zajelo drug promet (${m[2]} ${m[3]}). Kar ne ustreza nobeni vrstici, ACL na koncu zavrže.`;return null}],
[/^if$/,/^ip access-group (\S+) (in|out)$/,(m,w)=>!w?null:m[1]!==w[1]?`Na vmesniku bi veljal seznam ${m[1]}. Če ga ni, naprava spusti ves promet.`:m[2]!==w[2]&&(m[2]==='out'?'Pregledoval bi promet, ki vmesnik zapušča, ne tistega, ki prihaja od odjemalcev.':'Pregledoval bi promet, ki na vmesnik prihaja, ne tistega, ki ga zapušča.')],
// DHCP in storitve
[/^if$/,/^ip helper-address (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&`Zahteve DHCP bi šle na ${m[1]}. Če tam ni strežnika, odjemalci ostanejo brez naslova (169.254.x.x).`],
[/^config$/,/^ip dhcp excluded-address (\S+)( \S+)?$/,(m,w)=>w&&'Strežnik bi lahko dodelil naslov, ki ga že uporablja prehod ali strežnik: podvojen naslov v omrežju.'],
[/^dhcp-config$/,/^network (\S+) (\S+)$/,(m,w)=>w&&(!jeM(m[2])?{z:`${jeW(m[2])?'To je obratna maska':'To ni veljavna maska'}, DHCP pričakuje masko podomrežja. Bazen pravih naslovov ne bi delil.`,k:'?'}:'Bazen bi delil naslove drugega omrežja: odjemalci v zahtevanem jih ne bi dobili.')],
[/^dhcp-config$/,/^default-router (\S+)/,(m,w)=>w&&m[1]!==w[1]&&`Odjemalci bi za prehod dobili ${m[1]}: v svojem omrežju bi delali, ven pa ne.`],
[/^dhcp-config$/,/^dns-server (.+)$/,(m,w)=>w&&'Odjemalci bi dobili napačen DNS: ping na naslov dela, imena (in domena) pa ne.'],
[/^config$/,/^ntp server (\d\S+)/,(m,w)=>w&&m[1]!==w[1]&&`Uro bi iskal na ${m[1]}. Če tam ni strežnika NTP, ostane neusklajena (unsynchronized), certifikati in dnevniki pa imajo napačen čas.`],
[/^config$/,/^logging host (\S+)/,(m,w)=>w&&m[1]!==w[1]&&`Dnevniki bi šli na ${m[1]}, strežnik jih ne bi dobil.`],
[/^config$/,/^hostname (\S+)$/,(m,w,X)=>w&&`Naprava bi se imenovala ${m[1]}. Ime uporabljajo ključ SSH, nadzor in ocenjevalci.`],
[/^config$/,/^ip domain[ -]name (\S+)$/,(m,w)=>w&&'Domena je del imena ključa SSH; imena bi se iskala v napačni domeni.'],
// dostop
[/^config$/,/^username (\S+)(.*?) (secret|password)( .+)?$/,(m,w)=>{if(!w)return null;if(m[1]!==w[1])return`Ustvaril bi uporabnika ${m[1]}, zahtevanega pa ne bi bilo.`;if(m[3]==='password'&&w[3]==='secret')return'Geslo bi bilo v konfiguraciji zapisano berljivo (ali šibko, tip 7), ne kot zgoščena vrednost.';const p=/privilege (\d+)/.exec(m[2]),q=/privilege (\d+)/.exec(w[2]);
  return q&&!p?'Uporabnik bi imel raven 1: po prijavi ne bi mogel v privilegirani način brez dodatnega gesla.':q&&p&&p[1]!==q[1]?`Uporabnik bi imel raven ${p[1]}: ${+p[1]<+q[1]?'premalo pravic za konfiguracijo.':'več pravic, kot jih sme imeti.'}`:'Geslo bi bilo drugačno (velike in male črke štejejo): s pravim se ne bi mogel prijaviti.'}],
[/^config$/,/^enable password/,(m,w,X)=>/^enable secret/.test(X.w)&&'Geslo bi bilo v konfiguraciji berljivo. Če obstaja še enable secret, velja ta, password se ne uporabi.'],
[/^config$/,/^enable secret/,(m,w)=>w&&'Geslo bi bilo drugačno (velike in male črke štejejo): z zahtevanim ne bi prišel v privilegirani način.'],
[/^config$/,/^ip ssh version 1$/,()=>'SSH 1 je ranljiv, sodobni odjemalci ga zavrnejo.'],
[/^config$/,/^crypto key generate rsa.* modulus (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&(+m[1]<768?'Ključ je prekratek: SSH 2 z njim ne deluje (potrebuje vsaj 768 bitov).':`Ključ bi imel ${m[1]} bitov namesto zahtevanih.`)],
[/^config$/,/^line (vty|console) (\d+)( \d+)?$/,(m,w)=>w&&(m[1]!==w[1]?(m[1]==='vty'?'Nastavljal bi oddaljeni dostop namesto konzole.':'Nastavljal bi konzolo namesto oddaljenega dostopa: ta ostane nezaščiten.'):'Nastavitev bi veljala za druge linije. Preostale ohranijo stare nastavitve in lahko ostanejo odprte.')],
[/^line$/,/^login$/,(m,w,X)=>/^login \S/.test(X.w)&&'Naprava bi spraševala samo po geslu linije, ne po uporabniku. Če gesla linije ni, oddaljeno prijavo zavrne (Password required, but none set).'],
[/^line$/,/^no login$/,()=>'Na linijo bi se lahko priklopil kdor koli, brez gesla.'],
[/^line$/,/^transport input (.+)$/,(m,w)=>!w||m[1]===w[1]?null:/telnet|all/.test(m[1])?'Dovolil bi Telnet: uporabniško ime in geslo gresta po omrežju nešifrirana.':m[1]==='none'?'Na te linije se po omrežju ne bi mogel prijaviti nihče.':'Dovolil bi oddaljeni dostop na linijah, ki naj bi bile zaprte.'],
[/^line$/,/^exec-timeout (\d+)( \d+)?$/,(m,w)=>!w?null:+m[1]===0&&!+(m[2]||0)?'Seja se nikoli ne bi zaprla: odprta konzola ostane prijavljena.':`Seja bi se zaprla po ${m[1]} min${+(m[2]||0)?` ${m[2].trim()} s`:''} brez tipkanja (prva številka so minute, druga sekunde).`],
[/^line$/,/^access-class (\S+) (in|out)$/,(m,w)=>w&&(m[1]!==w[1]?`Veljal bi seznam ${m[1]}. Če ga ni, se lahko prijavi kdor koli.`:'Napačna smer: omejil bi prijave s te naprave drugam, ne prijav nanjo.')],
// tuneli, IPsec
[/^if$/,/^tunnel (source|destination) (\S+)$/,(m,w)=>w&&m[1]===w[1]&&m[2]!==w[2]&&(m[1]==='source'?'Tunel bi se začel na drugem vmesniku. Druga stran paketov s tega naslova ne pričakuje, zato ne gre nič skozi.':`Tunel bi kazal na ${m[2]}, kjer druge strani ni. GRE lahko vseeno kaže up/up, ping skozi pa ne gre.`)],
[/^if$/,/^tunnel mode (.+)$/,(m,w)=>w&&m[1]!==w[1]&&'Način se mora ujemati na obeh straneh, sicer druga stran paketov ne razume in tunel ne prenaša prometa.'],
[/^if$/,/^tunnel protection/,(m,w)=>'Tunel bi uporabil drug profil. Če profila ni, tunel ostane down.'],
[/^if$/,/^encapsulation dot1q (\d+)( native)?$/i,(m,w)=>w&&(m[1]!==w[1]?`Podvmesnik bi sprejemal VLAN ${m[1]}: naprave v zahtevanem VLAN-u ostanejo brez prehoda.`:'Promet bi bil brez oznake (native): stikalo ga da v drug VLAN.')],
[/ikev2/,/^(encryption|integrity|group|prf) (.+)$/,(m,w)=>w&&m[1]===w[1]&&'Predlog se mora ujemati z drugo stranjo, sicer se IKEv2 ne dogovori (NO_PROPOSAL_CHOSEN) in tunela ni.'],
[/ikev2/,/^pre-shared-key/,(m,w)=>w&&'Ključ se z drugo stranjo ne bi ujemal (velike in male črke štejejo): overjanje pade in tunela ni.'],
[/ikev2/,/^address (\S+)/,(m,w)=>w&&'Ključ bi veljal za drug naslov: za pravo drugo stran ga naprava ne najde in tunela ni.'],
[/./,/^crypto ipsec transform-set (\S+) (.+)$/,(m,w)=>w&&(m[2]!==w[2]?'Šifriranje se z drugo stranjo ne bi ujemalo: IPsec se ne dogovori in tunel ne prenaša prometa.':'Ime je drugačno: profil, ki se sklicuje na zahtevano, ga ne najde.')],
[/ipsec-profile/,/^set (\S+) (\S+)$/,(m,w)=>w&&m[1]===w[1]&&`Profil bi kazal na »${m[2]}«. Če tega ni, naprava ukaz zavrne ali pa se tunel ne vzpostavi.`],
[/^if$/,/^ip mtu (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&'Če se MTU s sosedom ne ujema, OSPF obstane v ExStart; prevelik MTU v tunelu pomeni drobljenje paketov.'],
[/^if$/,/^bfd interval (\d+) min_rx (\d+) multiplier (\d+)$/,(m,w)=>w&&m[2]*m[3]!==w[2]*w[3]&&`Izpad bi zaznal po približno ${m[2]*m[3]} ms namesto po zahtevanem času; prekratek čas povzroča lažne izpade.`],
// ključi, sledenje
[/^keychain-key$/,/^key-string (\S+)$/,(m,w)=>w&&'Geslo se s sosedom ne bi ujemalo (velike in male črke štejejo): sosedstvo pade.'],
[/^keychain$/,/^key (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&`Številka ključa (${m[1]}) se pošilja v paketu in se mora ujemati s sosedom, sicer sosedstvo pade.`],
[/^keychain-key$/,/^cryptographic-algorithm (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&'Algoritem se mora ujemati s sosedom, sicer sosedstvo pade.'],
[/^config$/,/^key chain (\S+)$/,(m,w)=>w&&'Ime je drugačno: vmesnik, ki se sklicuje na zahtevano verigo, ostane brez ključa in sosedstvo pade.'],
// varnost vrat
[/^if$/,/^switchport port-security maximum (\d+)$/,(m,w)=>w&&m[1]!==w[1]&&(+m[1]<+w[1]?`Že ${+m[1]+1}. naprava na vratih bi sprožila kršitev.`:`Dovoljenih naprav na vratih bi bilo več (${m[1]}), kot jih hoče naloga.`)],
[/^if$/,/^switchport port-security violation (\S+)$/,(m,w)=>w&&m[1]!==w[1]&&({shutdown:'Ob kršitvi bi se vrata ugasnila (err-disabled) in ostala ugasnjena.',restrict:'Ob kršitvi bi promet zavrgel in kršitev zapisal, vrata pa bi ostala prižgana.',protect:'Ob kršitvi bi promet zavrgel brez sledu: kršitve ne bi videl nihče.'}[m[1]]||null)],
[/^if$/,/^(ip dhcp snooping|ip arp inspection) trust$/,(m,w,X)=>!/ trust$/.test(X.w)&&'Vrata bi bila zaupanja vredna: tuj strežnik DHCP ali lažni ARP bi šel skozi brez pregleda.'],
];
const IMENA={exec:'v privilegirani način (#)',config:'v globalni konfiguracijski način',if:'na vmesnik',line:'pod line',vlan:'v način vlan',mst:'pod spanning-tree mst configuration','router:ospf':'pod OSPF','router:bgp':'pod BGP','router:eigrp':'pod klasični EIGRP','router:eigrpn':'pod imenovani EIGRP','router-af:eigrpn':'v address-family EIGRP','router-af:bgp':'v address-family BGP','router-af-interface':'v af-interface (EIGRP)','router-af-topology':'v topology base (EIGRP)','std-nacl':'v standardni ACL','ext-nacl':'v razširjeni ACL','dhcp-config':'v bazen DHCP',keychain:'pod key chain','keychain-key':'pod key (v key chain)'};
// najboljše ujemanje s seznami IOS: trenutni način, nato nadrejeni; {c: poln ukaz, v: 3 cel | 2 nedokončan | 1 konec ni popisan, g: iz globalnega načina}
const veriga=ctx=>ctx==='exec'||ctx==='config'?[ctx]:ctx==='template'?[ctx,'if','config']:ctx==='ikev2-keyring-peer'?[ctx,'ikev2-keyring','config']:[ctx,'config']; // kot iosChain v app.js (const od tam ni viden)
function beri(raw,ctx,hint){let b=null;veriga(ctx).forEach((c,i)=>iosTrees(c,hint).forEach(T=>{const r=iosKanon(T,raw);if(r&&(!b||r.v>b.v))b={c:r.txt,v:r.v,g:i>0&&c==='config'}}));return b}
const nac=(ctx,hint)=>/^router(-af)?$/.test(ctx)&&hint?ctx+':'+hint:ctx,mala=s=>s.toLowerCase().replace(/\s+/g,' ').trim().replace(/^ip domain-name/,'ip domain name');
// imena v besedilu tako, kot jih je uporabnik vtipkal (velike črke)
const vel=(t,raw)=>raw.split(' ').filter(x=>/[A-Z]/.test(x)&&x.length>2).reduce((q,x)=>q.replace(/[^\s»«,:()]+/g,(y,i)=>{const z=y.replace(/\.$/,'');return z===x.toLowerCase()&&(/[\d@_-]/.test(z)||x.length>5||/(»|seznama? |uporabnika |imenovala |Odprl bi )$/.test(q.slice(0,i)))?x+y.slice(z.length):y}),t);
const ve=x=>!!x&&(x.v===3||x.v===1&&x.z===undefined); // znan do zadnje besede (z = od tod naprej seznam ne pozna)
function pravilo(p,c,w,raw,wr){for(const[P,re,f]of R){if(!P.test(p))continue;const m=re.exec(c);if(!m)continue;const t=f(m,re.exec(w),{c,w,raw,wr,p});if(t)return t.z?{k:t.k||'ne',t:vel(t.z,raw)}:{k:'da',t:vel(t,raw)}}return null}
// ista oblika ukaza (ključne besede enake), druga vrednost: vrne [vtipkana, zahtevana]
function razlika(c,w){const A=c.split(' '),B=w.split(' ');if(A.length!==B.length||A[0]!==B[0])return null;const D=A.map((x,i)=>[x,B[i]]).filter(([x,y])=>x!==y);return D.length===1?D[0]:null}
function oceni(raw,poziv,hint,prav){
  raw=raw.trim().replace(/\s+/g,' ');if(!raw)return null;const ctx=ctxOf(poziv,'ios');if(/^(do )?(show|ping|traceroute)\b/i.test(raw)||ctx==='exec'&&/^conf/i.test(raw))return null;
  if(ctx==='exec'){const e=beri(raw,'exec',null),g=e?null:beri(raw,'config',null)||beri(raw,'if',null);return ve(g)?{k:'ne',t:'V privilegiranem načinu (#) se ne nastavlja nič, naprava ukaz zavrne. Najprej odpri konfiguracijski način.'}:null}
  const p=nac(ctx,hint),b=beri(raw,ctx,hint),wb=prav&&(beri(prav,ctx,hint)||{c:prav}),w=wb?mala(wb.c):'';
  const c=mala(b?b.c:raw);if(b&&w&&c===w&&b.c===wb.c)return null; // pravilen ukaz
  const r=pravilo(b&&b.g?'config':p,c,w,raw+(b?' '+b.c:''),prav||'');if(r&&(b||r.k==='ne'))return b&&b.v===2&&r.k==='da'?null:r;
  // pravi način, samo del ukaza manjka ali je napačen: ne pošiljaj ga v drug način
  const skor=()=>{const A=c.split(' '),B=w.split(' '),q=A.filter(x=>B.includes(x)).length;return q>=2&&q>=A.length-1||A.length<B.length&&q===A.length};
  if(!b&&w&&skor())return{k:'ne',t:'Način je pravi, take oblike ukaza pa naprava ne pozna (% Invalid input detected): en del manjka ali je napačen. Nastavilo se ne bi nič.'};
  if(!b){ // v tem načinu ga ni; kje bi ga naprava sprejela
    const D=Object.keys(window.IOSHELP).filter(k=>IMENA[k]&&k!==p&&k!=='exec'&&k!=='config').map(k=>[k,iosKanon(window.IOSHELP[k],raw)]).filter(([,x])=>ve(x)||x&&x.z>1).map(([k])=>k),T=D.filter(k=>k.split(':')[0]===p.split(':')[0]).concat(D)[0];
    return T?{k:'ne',t:`V tem načinu tega ukaza ni (% Invalid input detected), zato se ne bi nastavilo nič. Spada ${IMENA[T]}.`}:null}
  if(b.v===2)return{k:'ne',t:'Ukaz ni cel (% Incomplete command), zato se ne bi nastavilo nič.'};  if(!ve(b))return w==='no '+c?{k:'da',t:'Ravno obratno: vklopil bi, kar naloga hoče izklopljeno.'}:null;
  if(w&&c===w)return prav&&mala(prav)===c&&raw!==prav.trim()?{k:'da',t:'Sprejel bi ga, a velike in male črke štejejo: vrednost ne bi bila enaka zahtevani.'}:null;
  const z=b.g&&ctx!=='config'?'Ukaz je globalni: naprava bi zapustila trenutni način. ':'';
  if(w==='no '+c)return{k:'da',t:z+'Ravno obratno: vklopil bi, kar naloga hoče izklopljeno.'};if(c==='no '+w||/^no /.test(c)&&w.startsWith(c.slice(3)+' '))return{k:'da',t:z+'Ravno obratno: nastavitev bi odstranil.'};
  const D=w&&razlika(c,w);if(D)return{k:'da',t:`${z}Nastavil bi »${raw.split(' ').find(x=>mala(x)===D[0])||D[0]}« namesto zahtevane vrednosti, naprava pa tega ne javi kot napako.`};
  const e=explain(c,'ios'),f=w&&explain(w,'ios');
  if(e&&f&&c.split(' ')[0]===w.split(' ')[0]&&(e.k===f.k||w.startsWith(c+' '))){const A=c.split(' '),B=w.split(' '),od=A.filter(x=>!B.includes(x)),mj=B.some(x=>!A.includes(x));
    return{k:'da',t:z+(od.length?`Ukaz je pravi, vrednosti pa ne (»${vel(od.join(' '),raw)}«); naprava tega ne javi kot napako.`:mj?'Ukaz bi veljal, a ne v celoti: del, ki ga zahteva naloga, manjka in naprava tega ne pove.':'Vrednosti so v napačnem vrstnem redu ali ponovljene; naprava tega ne javi kot napako.')}}
  return e?{k:'da',t:`${z}${w?'Naredil bi nekaj drugega':'Kaj naredi'}: ${e.t}`}:null}
// za prikaz pod sporočilom o napaki; '' = nič zanesljivega
const html=x=>x?`<span class="uc"><b>${{da:'Naprava bi ga sprejela.',ne:'Naprava bi ga zavrnila.'}[x.k]||'Posledica:'}</b> ${esc(x.t)}</span>`:'';
// ukaz, ki bi ga naprava v tem načinu sprejela v celoti: {c: poln ukaz, g: iz globalnega načina} ali null (za Odvec v app.js)
const sprejet=(raw,poziv,hint)=>{const c=ctxOf(poziv,'ios');if(c==='exec')return null;const b=beri(raw.trim().replace(/\s+/g,' '),nac(c,null),hint);return ve(b)?b:null};
const polno=(raw,poziv,hint)=>(beri(raw.trim().replace(/\s+/g,' '),ctxOf(poziv,'ios'),hint)||{c:raw.trim().replace(/\s+/g,' ')});
window.UCINEK={sprejet,polno,oceni,html,pravila:R.length};
})();
