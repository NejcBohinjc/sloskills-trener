/* Število naprav pri temi (izbira na kartici teme v Scenarijih, zahteva uporabnika): p.nap = {id teme: N} → temo nastaviš na natanko N napravah.
   Na ostalih napravah so naloge te teme že opravljene (out.pre), navodila pa povedo, kje jih nastaviš. Brez izbire (0 ali nič) scenarij ostane, kot je.
   SCEN_NAP(out, ids, p)   skrči teme (kliče SCEN_GEN pred dopolnitvami), out.nap = {tema: [naprave, na katerih je naloga]}
   SCEN_NAPST(out, ids)    {tema: število naprav z nalogami te teme}
   SCEN_NAPM(out, ids, nap) koliko naprav manjka ali je preveč (0 = točno po izbiri)
   SCEN_NAPP(sc, p, nap, samo27) pripravi načrt p, iz katerega lahko nastane topologija z dovolj napravami (p.sila = oblika izseka 2027)
   NAP_MAX                 največ naprav za temo: [na vseh topologijah, samo na topologiji 2027] */
(function(){
const u1=s=>[].concat(s[2])[0];
// naloge, ki so tema sama (po naslovu); stp in l2sec si delita zaščito vrat
const OSPF=/^(OSPF|ABR|BFD|Točka|Strošek|Zunanje poti|Pot do partnerja|Tip območja)/;
const TEMA={static:/^(Privzeta pot|Rezervna|Poti? )(?!.*IPv6)/,ospf:OSPF,ospfarea:OSPF,ospfstub:/^Tip območja/,eigrp:/^EIGRP/,bgp:/^BGP/,redist:/^Redistribucija|uvoz/,gre:/^Tunel/,ipsec:/^(IKEv2|IPsec)/,
  dhcp:/^(Bazen|Izključeni|DHCP( posredovanje)?( na |$))/,ipv6:/IPv6/,nat:/NAT|^PAT|^Notranji/,acl:/ACL/,vlan:/^(VLAN-i(?! in )|Trunk|Dostopna|Povezava)/,vtpmst:/VTP|MST/,etherchannel:/EtherChannel|Porazdelitev/,
  stp:/^(STP|Vrata proti|Zaščita vrat)/,l2sec:/snooping|ARP|Vrata uporabnikov|Vrata strežnika/,intervlan:/^(SVI|Router-on|Usmerjanje med|VLAN-i in usmerjanje)/,hsrp:/^HSRP/,mgmt:/^(NTP|Upravljanje|Odjemalec)/,tftp:/TFTP|^Kopija|^Prenos/};
// podporne naloge: ostanejo samo na napravah, kjer nastaviš temo, ki jih potrebuje; vse ostale (npr. naslovi) tam, kjer nastaviš karkoli
const PODP=[[/^Tunel/,['gre','ipsec','eigrp','redist','static']],[/^Usmerjanje med|^SVI/,['intervlan','hsrp']],[OSPF,['ospf','ospfarea','ospfstub','redist','gre','ipv6']],[/^EIGRP/,['eigrp','redist']],[/^Redistribucija/,['redist','eigrp','ospf','static']],
  [/^(Privzeta pot|Rezervna|Poti? )(?!.*IPv6)/,['static','nat','gre','ipsec','tftp','ospf','bgp']],[/^Upravljalski/,['mgmt','tftp']],[/^(VLAN-i|Trunk|Dostopna|Povezava|Vrata na)/,['vlan','intervlan','etherchannel','l2sec']]];
const jePrev=t=>/^Preveri/.test(t.title),temeOd=(t,ids)=>t.dop?(t.tem||[]).filter(x=>ids.includes(x)):ids.filter(x=>TEMA[x]&&TEMA[x].test(t.title)/* nove teme (data-nove.js) števila naprav nimajo */||x==='l2sec'&&!ids.includes('stp')&&/^Zaščita vrat/.test(t.title));
// OSPF in OSPF območja sta iste naloge, zato imata eno število
const uredi=(ids,nap)=>{const N={};ids.forEach(x=>{const n=+(nap||{})[x];if(n>0)N[x]=n});if(ids.includes('ospf')&&ids.includes('ospfarea')&&(N.ospf||N.ospfarea))N.ospf=N.ospfarea=Math.max(N.ospf||0,N.ospfarea||0);return N};
const naprT=(out,x,ids)=>[...new Set(out.tasks.filter(t=>!jePrev(t)&&!t.dop&&temeOd(t,ids).includes(x)).map(t=>t.dev))]; // dodatki (dop) so vedno na eni od teh naprav
window.SCEN_NAPST=(out,ids)=>Object.fromEntries(ids.map(x=>[x,naprT(out,x,ids).length]));
window.SCEN_NAPM=(out,ids,nap)=>{const N=uredi(ids,nap),S=window.SCEN_NAPST(out,ids);return Object.keys(N).reduce((q,x)=>q+Math.abs(S[x]-N[x]),0)};

/* ---------- navodila: točka → naloge, ki spadajo k njej ---------- */
const TOCKA=[['VTP',/VTP|MST/],['VRATA',/^Zaščita vrat|Vrata uporabnikov/],['L2SEC',/snooping|ARP|Vrata strežnika/],['EC',/EtherChannel|Porazdelitev/],['STP',/^STP|^Vrata proti/],['HSRP',/HSRP/],['IPV6',/IPv6/],['TFTP',TEMA.tftp],['DHCP',TEMA.dhcp],['SVI',/^(SVI|Router-on|Usmerjanje med|VLAN-i in usmerjanje|Vrata na|Upravljalski)/],['VLAN',/^(VLAN-i|Trunk|Dostopna|Povezava)/],
  ['EIGRP',/^EIGRP na/],['OSPF',/^OSPF na|^OSPF čez/],['RED',/^Redistribucija|uvoz/],['OSPF',OSPF],['BGP',/BGP/],['GRE',/^Tunel/],['IPSEC',/^IKEv2|^IPsec/],['NAT',TEMA.nat],['ACL',/ACL/],['UPR',TEMA.mgmt],['STAT',TEMA.static]];
const tocka=t=>(TOCKA.find(([,re])=>re.test(t.title))||[''])[0],in_=a=>a.length>1?a.slice(0,-1).join(', ')+' in '+a[a.length-1]:a[0]||'';
function navodila(hard,prej,potem,vseN){
  const D=(T,k,re)=>[...new Set(T.filter(t=>!jePrev(t)&&tocka(t)===k&&(!re||re.test(t.title))).map(t=>t.dev))],ime=new RegExp('(?<![\\w-])('+vseN.slice().sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.-]/g,'\\$&')).join('|')+')(?![\\w-])','g');
  // naprave na začetku stavka: »Na A in B nastavi …«, »A naj …«
  const zac=s=>{const m=/^(?:Na )?(.*)$/.exec(s.replace(/\*\*/g,''))[1],L=[];let r=m,x;while(x=vseN.slice().sort((a,b)=>b.length-a.length).find(d=>r.startsWith(d)&&!/^[\w-]/.test(r.slice(d.length)))){L.push(x);r=r.slice(x.length).replace(/^(, | in )/,'')}return L};
  // »Na A in B privzeto pot razširi …« → »Na B privzeto pot razširi …«, kadar je na A že nastavljeno
  const krajse=(s,B)=>{const L=s.startsWith('Na ')?zac(s):[],K=L.filter(d=>B.includes(d)),g=in_(L);return K.length&&K.length<L.length&&s.startsWith('Na '+g)?'Na '+in_(K)+s.slice(3+g.length):s};
  return hard.split('\n').map(v=>{let[k,u,...z]=v.split('|');const re=k==='STAT'&&/čez tunel/.test(u)?/^Pot (do (podružnice|centrale)|čez)|^Poti na/:null,A=D(prej,k,re),B=D(potem,k,re);
    if(!A.length||A.length===B.length)return v;if(!B.length)return null;
    if(zac(u).length&&!zac(u).some(d=>B.includes(d)))return null;u=krajse(u,B);const zu=zac(u);
    // »Na A nastavi …« velja samo za A, »A Tu1 poveži z B Tu1« pa za oba
    const Z=z.filter(s=>!zac(s).length||(/^Na /.test(s)?zac(s):s.match(ime)||[]).some(d=>B.includes(d))).map(s=>krajse(s,B)),cen=k==='STAT'&&/^V centrali/.test(u);if(cen&&!Z.some(s=>zac(s).length))return null;
    if(u==='+')return Z.length?[k,u,...Z].join('|'):null;
    const kje=zu.length>1&&k==='STAT'?B.filter(d=>zu.includes(d)):cen?B.filter(d=>Z.some(s=>zac(s).includes(d))):B;
    return[k,u,...(zu.length&&zu.every(d=>kje.includes(d))&&kje.every(d=>zu.includes(d))?[]:[`Nastavi samo na ${in_(kje)}, drugod je že nastavljeno.`]),...Z].join('|')}).filter(x=>x!==null).join('\n')}

/* ---------- skrčenje ---------- */
window.SCEN_NAP=(out,ids,p)=>{
  const N=uredi(ids,p.nap);if(!Object.keys(N).length)return out;const nap=out.nap={},sos={};out.topo.links.forEach(l=>{(sos[l.a]=sos[l.a]||[]).push(l.b);(sos[l.b]=sos[l.b]||[]).push(l.a)});
  Object.keys(N).forEach(x=>{if(x==='ospfarea'&&nap.ospf){nap.ospfarea=nap.ospf;return}
    const D=naprT(out,x,ids);if(D.length<=N[x]){nap[x]=D;return}
    // začne pri strežniku (DHCP, NTP), sicer pri napravi z več kot dvema ukazoma teme, nato sosednje naprave, da skupaj delujejo
    const dolga=D.filter(d=>out.tasks.filter(t=>t.dev===d&&!jePrev(t)&&temeOd(t,ids).includes(x)).reduce((q,t)=>q+t.steps.length,0)>2);
    const S=x==='dhcp'?D.filter(d=>out.tasks.some(t=>t.dev===d&&/^(DHCP na|Bazen|Izključeni)/.test(t.title))):x==='mgmt'?D.filter(d=>out.tasks.some(t=>t.dev===d&&t.steps.some(s=>/^ntp master/.test(u1(s))))):[],L=[p.pick(S.length?S:dolga.length?dolga:D)];
    while(L.length<N[x]){const O=D.filter(d=>!L.includes(d)),B=O.filter(d=>L.some(y=>(sos[y]||[]).includes(d)));L.push(p.pick(B.length?B:O))}nap[x]=D.filter(d=>L.includes(d))});
  return skrci(out,ids,nap,p)};
// naloge tem, ki jih na napravi ne nastaviš (nap[tema] = naprave, na katerih jo), postanejo že nastavljene; navodila povedo samo ostalo
function skrci(out,ids,nap,p){
  const prej=out.tasks.slice(),vseN=[...new Set(prej.map(t=>t.dev))],sme=(x,d)=>!nap[x]||nap[x].includes(d),T=[],PRE=[],glavna=new Set();
  prej.forEach(t=>{const L=temeOd(t,ids);if(!jePrev(t)&&L.some(x=>sme(x,t.dev)))glavna.add(t.dev)});
  prej.forEach(t=>{if(jePrev(t))return;const L=temeOd(t,ids),r=PODP.find(([re])=>re.test(t.title)),P=L.length||!r?[]:r[1].filter(x=>ids.includes(x)),ok=L.length?L.some(x=>sme(x,t.dev)):P.length?P.some(x=>!nap[x]||glavna.has(t.dev)&&nap[x].includes(t.dev)):glavna.has(t.dev);(ok?T:PRE).push(t)});
  if(!PRE.length)return out;
  // »Preveri« naprave, ki je ni več med nalogami, gre pri eni sami temi na drugo napravo, ki ta show pozna
  const ima=new Set(T.map(t=>t.dev)),tip=Object.fromEntries(out.topo.nodes.map(n=>[n.id,n.t])),V=prej.filter(jePrev),zas=new Set(V.filter(t=>ima.has(t.dev)).map(t=>t.dev));
  V.forEach(t=>{if(ima.has(t.dev))return T.push(t);const d=ids.length===1&&[...ima].find(x=>!zas.has(x)&&(tip[x]===tip[t.dev]||tip[x]!=='sw'||/^(vlan|vtpmst|etherchannel|stp)$/.test(ids[0])));if(!d)return;zas.add(d);const z=s=>s.split(t.dev).join(d);T.push({...t,dev:d,title:z(t.title),req:z(t.req),steps:t.steps.map(s=>[z(s[0]),...s.slice(1)])})});
  out.tasks=T;out.pre=[...(out.pre||[]),...PRE];if(out.hard)out.hard=navodila(out.hard,prej,T,vseN);return out}
/* Nova tema (data-nove.js) potrebuje delujoče omrežje: osn = teme osnove, ki jih uporabnik ni izbral – vse njihovo je že nastavljeno.
   Brez izbrane stare teme ostanejo samo naslovi (kadar jih nastavlja uporabnik); na napravah brez druge naloge jih na koncu odstrani SCEN_OSNK. */
window.SCEN_OSN=(out,stare,osn,p)=>{if(!osn.length)return out;if(stare.length)return skrci(out,[...stare,...osn],Object.fromEntries(osn.map(x=>[x,[]])),p);
  out.pre=[...(out.pre||[]),...out.tasks.filter(t=>t.title!=='Naslovi vmesnikov'&&!jePrev(t))];out.tasks=out.tasks.filter(t=>t.title==='Naslovi vmesnikov');out.hard='';return out};
window.SCEN_OSNK=out=>{const D=new Set(out.tasks.filter(t=>t.title!=='Naslovi vmesnikov').map(t=>t.dev));out.pre=[...out.pre||[],...out.tasks.filter(t=>!D.has(t.dev))];out.tasks=out.tasks.filter(t=>D.has(t.dev));return out};

/* Delitev dela (zahteva uporabnika 1. 1. 2027: on dela routing, kolega switching): p.loci = brez izbrane teme iz področja Switching so VLAN-i, dostopna vrata in trunki
   pri »Usmerjanje med VLAN-i« že nastavljeni. Brez p.dostop (kartica »Osnove in dostop«) ni niti dodatkov z gesli, SSH in VTY (LOCI_DOST; izjema je tema utrd). */
const L2=/^(switchport\b(?!$)|vlan \d|name |interface |no shutdown$)/,L2V=/^(switchport \w|vlan \d)/,PREV2=/^(end|exit|show |ping )/;
window.LOCI_DOST=new Set(['osn1','osn2','osn4','exectime','prijava','privileg','vtyacl','aclssh','v6vty']);
const brezSw=ids=>ids.includes('intervlan')&&!ids.some(x=>window.SCEN_PODR.find(y=>y[0]==='switching')[3].includes(x));
window.LOCI_DOP=(x,ids,p)=>!p.loci||!(window.LOCI_DOST.has(x.id)&&!p.dostop&&!ids.includes('utrd')||brezSw(ids)&&x.t.includes('vlan')&&x.t.every(t=>t==='intervlan'||!ids.includes(t)));
window.SCEN_LOCI=(out,ids)=>{if(!brezSw(ids))return out;const T=[],PRE=[];
  out.tasks.forEach(t=>{const C=t.steps.map(u1).filter(c=>!PREV2.test(c));if(jePrev(t)||!C.some(c=>L2V.test(c)))return T.push(t);if(C.every(c=>L2.test(c)))return PRE.push(t);
    // stikalo L3: VLAN-i so že nastavljeni, usmerjanje vklopi uporabnik
    const S=t.steps.filter(s=>!L2.test(u1(s)));if(!S.every(s=>u1(s)==='ip routing'))return T.push(t);PRE.push({...t,steps:t.steps.filter(s=>L2.test(u1(s)))});T.push({...t,title:'Usmerjanje med VLAN-i',req:`Na ${t.dev} vklopi IPv4 usmerjanje.`,steps:S})});
  if(!PRE.length)return out;const D=new Set(T.filter(t=>!jePrev(t)).map(t=>t.dev));out.tasks=T.filter(t=>D.has(t.dev));out.pre=[...out.pre||[],...PRE];
  out.hard=(out.hard||'').split('\n').filter(v=>!/^VLAN\|/.test(v)).map(v=>/^SVI\|(?!\+)/.test(v)?[...v.split('|').filter(z=>!/^VLAN-e ustvari|kot trunk/.test(z)),'VLAN-i, dostopna vrata in trunki na stikalih so že nastavljeni.'].join('|'):v).join('\n');return out};

/* ---------- topologija z dovolj napravami ---------- */
const NAR=new Map(),SILE=[];for(let i=0;i<32;i++)SILE.push({H2:!!(i&1),B2:!!(i&2),D2:!!(i&4),pet:!!(i&8),wan:!!(i&16)});
// za izbiro preizkusi, katere oblike dajo dovolj naprav: i = izmišljene, s = izseki 2027 brez posega, L = oblike izseka (najmanjše), naj = najboljši približek
function poskusi(sc,ids,N){
  const k=ids.join('+')+JSON.stringify(N);if(NAR.has(k))return NAR.get(k);const gen=o=>{const p=Object.assign(window.SCEN_P(Math.random,false),{brez:1,pravi:true,nap:N},o),x=window.SCEN_GEN(sc,p);return[window.SCEN_NAPM(x,ids,N),x.topo.nodes.length]};
  const kol=t27=>{let n=0;const kon=Date.now()+300;for(let q=0;q<150&&n<3&&(q<20||Date.now()<kon);q++)if(!gen({t27})[0])n++;return n}; // koliko poskusov uspe (dovolj so trije)
  let i=kol(false),s=kol(true),L=[];
  // pet stikal samo pri temah s stikali
  if(!s){const st=ids.some(x=>/^(vlan|vtpmst|etherchannel|stp|l2sec|mgmt|tftp)$/.test(x));L=SILE.filter(F=>st||!F.pet).flatMap(F=>[0,1].map(()=>[...gen({t27:true,sila:F}),F]));const m=Math.min(...L.map(x=>x[0]));L=L.filter(x=>x[0]===m);const n=Math.min(...L.map(x=>x[1]));L=L.filter(x=>x[1]<=n+1);L.m=m}
  const r={i,s,L};NAR.set(k,r);return r}
window.SCEN_NAPP=(sc,p,nap,samo27)=>{const ids=sc.id.split('+'),N=uredi(ids,nap);if(!Object.keys(N).length)return p;p.nap=N;const r=poskusi(sc,ids,N),sila=()=>{p.t27=true;p.sila=p.pick(r.L)[2];return p};
  if(p.t27&&r.s||!p.t27&&!samo27&&r.i)return p;if(r.L.length&&(p.t27||samo27||!r.i)&&(!r.L.m||samo27||!r.i))return sila();p.t27=!r.i||!!samo27;return p};
window.SCEN_NAPU=uredi;
window.NAP_MAX={static:[5,5],ospf:[4,4],ospfarea:[4,4],ospfstub:[3,3],eigrp:[4,4],redist:[2,2],bgp:[3,2],gre:[4,4],ipsec:[4,4],dhcp:[4,4],ipv6:[4,4],nat:[2,2],acl:[2,2],vlan:[5,5],vtpmst:[5,5],etherchannel:[4,4],stp:[5,5],l2sec:[3,3],intervlan:[2,2],hsrp:[2,2],mgmt:[9,9],tftp:[5,5]};
})();
