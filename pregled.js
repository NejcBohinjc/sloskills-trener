/* Topologija 2027 z vsemi naslovi (Konfiguracija 2027 → »Topologija«, #t26-topologija): slika, plasti protokolov, podatki naprave in pot paketa.
   Nič ni prepisano na roko: naprave, vrata, naslovi in stanje so iz mr27 (mreza.js), torej iz ukazov v data-t26.js in plana PLAN26; območja protokolov da mrObmocja,
   pot paketa mrPaket. Ročno je določeno samo, kje na sliki naprava stoji (KJE), in besedilo razlag (PLASTI).
   Odpoved povezave ali naprave = isto omrežje brez teh povezav (mrezaBrez). window.PREGLED = {view(main, o), …}; o = {glava: gumbi načina, DEV: vloge naprav}.
   Test: test/pregled.test.js (vsi naslovi so na sliki, oznake se ne prekrivajo, poti med vsemi pari, odpovedi). */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NET='8.8.8.8',IS='RTR-ISP';
const nast=L=>L.length>1?L.slice(0,-1).join(', ')+' in '+L[L.length-1]:L[0]||'';
const vlO=i=>/^Vlan/.test(i.n)?+i.n.slice(4):i.tag||null;

/* ---------- omrežje ---------- */
let OSN=null;const osnova=()=>{if(!OSN){OSN=mr27('',[]);OSN.najem()}return OSN};
// odpoved: 'A|B' = vse povezave med napravama, 'A' = cela naprava
const ODP=new Map();
function mrezaBrez(x){if(!x)return osnova();if(ODP.has(x))return ODP.get(x);const[a,b]=x.split('|'),n=osnova().net,N=mrOmrezje({...n,povezave:n.povezave.filter(p=>b?!((p[0]===a&&p[2]===b)||(p[0]===b&&p[2]===a)):p[0]!==a&&p[2]!==a)});N.najem();if(ODP.size>40)ODP.clear();ODP.set(x,N);return N}
const kIp=(N,id)=>{const K=N.K[id];return K?((K.ip||[])[0]||[])[1]||K.lease||null:null};
const hsrp=(N,i)=>N.fh.filter(f=>f.i===i);

/* ---------- topologija za risanje: povezave iz omrežja, tuneli iz konfiguracije ---------- */
function topo(){
  const N=osnova(),L=[],G={};
  N.net.povezave.forEach(([a,x,b,y])=>{const k=a+'|'+b;if(G[k]){G[k].x.push(x);G[k].y.push(y);return}G[k]={a,b,x:[x],y:[y]};L.push(G[k])});
  const kr=X=>{const z=mrKr(mrIf(X[0]));return X.length>1?z+'–'+X[X.length-1].split('/').pop():z},ifc=(d,x)=>N.D[d]&&N.I(d,mrIf(x));
  L.forEach(l=>{l.n=l.x.length;const i=ifc(l.a,l.x[0]),j=ifc(l.b,l.y[0]);l.la=i?kr(l.x):'';l.lb=j?kr(l.y):'';l.ia=i&&i.ip||'';l.ib=j&&j.ip||'';
    if(l.b===IS){const s=N.K[IS].ip.find(z=>mrV(z[1],i.ip,i.l));l.ib=s?s[1]:'';l.w=1}
    if(i&&i.ip)l.mid=mrNet(i.ip,i.l)+'/'+i.l;else if(l.n>1)l.mid=mrKr(N.D[l.a].ifs.get('gigabitethernet'+mrIf(l.x[0]).replace(/^\D+/,'')).cg?'Port-channel'+i.cg:'')});
  const T=[];Object.keys(N.D).forEach(d=>mrIfs(N.D[d],i=>/^Tunnel/.test(i.n)).forEach(i=>N.seg(d,i).forEach(s=>{if(d<s.d&&s.d>d||!T.some(t=>t.a===s.d&&t.b===d&&t.y[0]===i.n))if(!T.some(t=>(t.a===d&&t.x[0]===i.n)||(t.b===d&&t.y[0]===i.n)))T.push({a:d,b:s.d,x:[i.n],y:[s.i.n],n:1,la:mrKr(i.n),lb:mrKr(s.i.n),ia:i.ip,ib:s.i.ip,mid:mrNet(i.ip,i.l)+'/'+i.l,tu:1})})));
  // centrala je vedno stran a
  T.forEach(t=>{if(/^RTR-BR/.test(t.a))[t.a,t.b,t.x,t.y,t.la,t.lb,t.ia,t.ib]=[t.b,t.a,t.y,t.x,t.lb,t.la,t.ib,t.ia]});
  const id=[...Object.keys(N.D),...Object.keys(N.K)],nodes=id.map(d=>({id:d,t:N.D[d]?(N.D[d].t==='l3'?'l3':N.D[d].t):N.K[d].t==='isp'?'cloud':'pc'}));
  return{nodes,links:L.concat(T)}}
let TOP=null;const TT=()=>TOP||(TOP=topo());
// območja vseh protokolov (iz ukazov vseh naprav)
let OBM=null;function obm(){if(OBM)return OBM;const N=osnova(),T=TT(),K={};Object.keys(N.D).forEach(d=>{K[d]=N.D[d].L.map(e=>({...e,x:e.x||[]}))});
  const tab=T.nodes.map(n=>({dev:n.id,rows:N.D[n.id]?mrIfs(N.D[n.id],i=>i.ip).map(i=>[i.n,i.ip+'/'+i.l,'']):T.links.filter(l=>l.b===n.id&&l.ib).map(l=>['–',l.ib+'/30',l.a+' '])}));
  return OBM=mrObmocja({nodes:T.nodes,links:T.links.map(l=>({a:l.a,b:l.b,la:l.la,lb:l.lb}))},tab,K)}

/* ---------- plasti ---------- */
const D_=(N,f)=>Object.keys(N.D).filter(d=>f(N.D[d]));
const mstI=(N,d)=>{const S=N.D[d].stp;return S.mode==='mst'?Object.keys(S.mst.inst):[]};
const mstV=(N,i)=>{const d=D_(N,x=>x.stp.mode==='mst')[0];return(N.D[d].stp.mst.inst[i]||[]).filter(v=>v>1)};
const blok=(N,i)=>Object.entries(N.stp(i,true)).flatMap(([d,s])=>s.L.filter(l=>l.s==='BLK'&&l.e).map(l=>({d,p:l.p.n,e:l.e})));
const aktVl=(N,d,st)=>N.fh.filter(f=>f.d===d&&(st?f.st===0:f.st!==0)).map(f=>f.g);
const nat=(N,d)=>N.D[d].natp[0];
/* id, ime, p = območja iz mrObmocja, kje + zakaj (N → besedilo), vr = vrstice ob napravi (N, naprava) */
const PLASTI=[
{id:'vlan',ime:'VLAN in trunk',p:['trunk','access'],
 kje:()=>'Med stikali in od stikala podružnice do njenega usmerjevalnika je **trunk**: po enem kablu tečejo vsi VLAN-i, vsak okvir ima oznako 802.1Q. Vrata proti računalnikom so **access**: spadajo v en sam VLAN in oznake nimajo.',
 zakaj:()=>'Uporabniki, gosti, upravljanje in alarm so ločena omrežja, čeprav so na istih stikalih. Iz enega VLAN-a v drugega pride promet samo prek prehoda na DSW. Native VLAN 999 je prazen, da neoznačen okvir ne pride v pravo omrežje.',
 vr:(N,d)=>{const V=[...N.D[d].ifs.values()].filter(i=>i.tr&&!i.cg);return N.D[d].sw&&V.length?[`trunk: ${V.length}×`]:[]}},
{id:'po',ime:'EtherChannel',p:['po'],
 kje:()=>'Povsod, kjer sta stikali povezani z več vzporednimi kabli: DSW-01 – DSW-02 (4 kabli) in ASW-02 – ASW-03 (2 kabla).',
 zakaj:()=>'Brez združitve bi STP pustil delovati en sam kabel, ostale bi zaprl. Združeni so za STP **ena povezava** (Port-channel10): promet se razdeli med vse, in če en kabel odpove, ostali delajo naprej.',
 vr:(N,d)=>[...N.D[d].ifs.values()].filter(i=>/^Port/.test(i.n)&&i.cl.length).map(i=>`${mrKr(i.n)} = ${i.cl.length}× LACP`)},
{id:'stp',ime:'STP (MST)',p:['stp'],blok:1,
 kje:N=>`Med stikali centrale, ker povezave tvorijo zanke. ${mstI(N,'DSW-01').map(i=>`Instanca ${i} (VLAN ${nast(mstV(N,i))}): vrh je **${N.stp(i,true)['DSW-01'].root}**, zaprta vrata: ${blok(N,i).map(b=>b.d+' '+mrKr(b.p)).join(', ')||'nobena'}.`).join(' ')}`,
 zakaj:()=>'Vrh drevesa je vedno na distribuciji, ker gre tja ves promet. Vsaka instanca ima svoj vrh, zato delata obe polovici omrežja: VLAN-i imajo vrh na istem stikalu, na katerem je njihov HSRP aktiven. Križec na sliki je zaprta pot (rezerva), ki se odpre ob odpovedi.',
 vr:(N,d)=>mstI(N,d).flatMap(i=>{const s=N.stp(i,true)[d],r=s.root===d;return r||/^DSW/.test(d)?[`MST${i}: ${r?'vrh':'rezerva'} (${N.D[d].stp.pri['m'+i]})`]:[]})},
{id:'vtp',ime:'VTP',p:['vtp'],
 kje:N=>`Med stikali centrale, po trunk povezavah. Strežnik je **${D_(N,x=>x.vtp.prim||x.vtp.primm).join(', ')}** (primary), ostala stikala centrale so odjemalci. ASW-BR-01 v podružnici ne sodeluje.`,
 zakaj:()=>'VLAN-e in regijo MST ustvariš samo enkrat, na strežniku. Odjemalci jih dobijo sami, zato so povsod enaki.',
 vr:(N,d)=>N.D[d].sw&&N.D[d].vtp.dom?[N.D[d].vtp.prim?'VTP primary':'VTP odjemalec']:[]},
{id:'hsrp',ime:'HSRP',p:['hsrp'],
 kje:N=>`Na DSW-01 in DSW-02, ker sta oba prehod za iste VLAN-e. ${['DSW-01','DSW-02'].map(d=>`${d} je aktiven za ${nast(aktVl(N,d,1).map(String))||'nobenega'}`).join(', ')}.`,
 zakaj:()=>'Računalnik pozna samo en prehod. HSRP mu da **navidezni naslov .1**, za katerim stoji tisto stikalo, ki je trenutno aktivno. Če odpade, navidezni naslov v nekaj sekundah prevzame drugo, računalnik pa ne opazi ničesar.',
 vr:(N,d)=>{const A=aktVl(N,d,1),B=aktVl(N,d,0);return A.length+B.length?[A.length?`HSRP aktiven: ${A.join(', ')}`:'',B.length?`HSRP rezerva: ${B.join(', ')}`:''].filter(Boolean):[]}},
{id:'ospf',ime:'OSPF in BFD',p:['ospf'],
 kje:()=>'Na štirih usmerjenih povezavah med DSW in RTR-HQ, vse v **area 0**. VLAN-i in Loopback0 se oglašajo, vendar so pasivni: proti računalnikom OSPF ne išče sosedov. Proti ponudniku in v tunelih ga ni.',
 zakaj:()=>'Znotraj centrale vsaka naprava sama izve za vsa omrežja in ob odpovedi najde drugo pot. Vsak DSW ima dve enako dobri poti, ena čez vsak HQ. **BFD** na istih povezavah opazi izpad soseda v manj kot sekundi, OSPF bi sam čakal do 40 sekund.',
 vr:(N,d)=>{const n=(N.ospf.nb[d]||[]).length,x=N.ospf.i[d]&&N.ospf.i[d][0];return x?[`OSPF ${x.pid}, area ${x.a}, sosedov: ${n}`]:[]}},
{id:'eigrp',ime:'EIGRP',p:['eigrp'],tu:1,
 kje:N=>`Samo v štirih tunelih med centralo in podružnicama (WAN, AS ${N.D['RTR-HQ-01'].eigrp[0].as}). V podružnicah oglaša še njihov LAN, tam je pasiven.`,
 zakaj:N=>{const b=N.D['RTR-BR-01'].ifs;return`Podružnici tako izvesta za centralo, centrala pa zanju. Pot izbere po pasovni širini: Tunnel1 proti RTR-HQ-01 ima ${b.get('tunnel1').bw}, Tunnel2 proti RTR-HQ-02 ${b.get('tunnel2').bw}, zato je prvi glavni in drugi rezerva. Centrala pošlje samo **povzetek** 10.1.0.0/18 namesto vsakega VLAN-a posebej.`},
 vr:(N,d)=>{const E=N.D[d].eigrp[0];if(!E)return[];const s=Object.values(E.sum)[0];return[`EIGRP AS ${E.as}, sosedov: ${(N.eigrp.nb[d]||[]).length}`,...(s?[`povzetek ${s[0][0]}/${s[0][1]}`]:mrIfs(N.D[d],i=>/^Tunnel/.test(i.n)&&i.bw).map(i=>`${mrKr(i.n)}: bandwidth ${i.bw}`))]}},
{id:'redist',ime:'Redistribucija',p:['redist'],
 kje:()=>'Na RTR-HQ-01 in RTR-HQ-02: samo ta dva govorita oba protokola, OSPF proti stikalom in EIGRP proti podružnicama.',
 zakaj:()=>'OSPF in EIGRP se med seboj ne razumeta. Brez prenosa poti DSW ne bi vedel za podružnice, podružnici pa ne za omrežja v centrali.',
 vr:(N,d)=>{const O=Object.values(N.D[d].ospf)[0],E=N.D[d].eigrp[0];return O&&E&&O.red.length?['EIGRP → OSPF (E2)','OSPF → EIGRP (EX)']:[]}},
{id:'gre',ime:'GRE in IPsec',p:['gre'],tu:1,
 kje:()=>'Štirje tuneli: vsak HQ do vsake podružnice. Na sliki so narisani kot neposredna povezava, v resnici pa gre vsak paket **čez ponudnika**, med javnima naslovoma na Gi0/1/0.',
 zakaj:()=>'Ponudnik zasebnih naslovov 10.x ne pozna. **GRE** paket zavije v novo glavo z javnima naslovoma, zato ga ponudnik zna dostaviti in po tunelu lahko teče EIGRP. **IPsec** ga še zašifrira, da ga na poti nihče ne prebere.',
 vr:(N,d)=>mrIfs(N.D[d],i=>/^Tunnel/.test(i.n)).map(i=>`${mrKr(i.n)} → ${i.dst}`).concat(N.D[d].cry.ips.size?['IPsec: IKEv2, ključ PSK']:[])},
{id:'bgp',ime:'BGP',p:['bgp'],
 kje:N=>`Samo med robnima usmerjevalnikoma centrale (AS ${N.D['RTR-HQ-01'].bgp.as}) in ponudnikom (AS ${Object.values(N.net.bgp)[0].as}). V lokalnem omrežju ga ni.`,
 zakaj:N=>{const b=N.D['RTR-HQ-01'].bgp.nets[0];return`BGP povezuje **različna podjetja** (različni AS). Ponudniku povemo samo za svoj javni blok ${b[0]}/${b[1]}, da ga internet najde. Oglašata ga oba HQ, zato blok ostane dosegljiv, če en odpade. Zasebnih naslovov 10.x v BGP nikoli ne oglašujemo.`},
 vr:(N,d)=>N.D[d].bgp?[`BGP AS ${N.D[d].bgp.as}`,...N.D[d].bgp.nets.map(b=>`oglaša ${b[0]}/${b[1]}`)]:[]},
{id:'static',ime:'Privzeta pot',p:['static'],
 kje:()=>'Na vseh štirih robnih usmerjevalnikih kaže na ponudnika. Oba HQ jo z default-information originate razširita še v OSPF, zato jo imata tudi DSW-01 in DSW-02.',
 zakaj:()=>'Celotnega interneta ne more nihče vpisati v tabelo. Privzeta pot 0.0.0.0/0 pomeni: česar ne poznaš, pošlji ponudniku. Podružnici po njej najdeta tudi drugi konec tunela.',
 vr:(N,d)=>{const s=N.D[d].st.find(x=>x.l===0),r=(N.R[d]||[]).find(x=>x.l===0);return s?[`0.0.0.0/0 → ${s.nh}`]:r?[`0.0.0.0/0 iz OSPF (${r.c})`]:[]}},
{id:'nat',ime:'NAT',p:['nat'],
 kje:N=>`Na RTR-HQ-01 in RTR-HQ-02, na meji z internetom: Gi0/0/0 in Gi0/0/1 sta notranja (inside), Gi0/1/0 je zunanji (outside).${D_(N,x=>/^RTR-BR/.test(x.id)&&x.natp.length).length?'':' V podružnicah NAT v tej konfiguraciji ni, zato njihovi računalniki v internet ne pridejo.'}`,
 zakaj:()=>'Naslov 10.x v internetu ne velja, odgovor nanj se ne bi vrnil. PAT ga zamenja z javnim naslovom vmesnika Gi0/1/0 in si po številki vrat zapomni, komu odgovor pripada. Promet v tunele se ne prevaja.',
 vr:(N,d)=>nat(N,d)?[`PAT 10.0.0.0/8 → ${N.I(d,mrIf(nat(N,d).cilj)).ip}`]:[]},
{id:'dhcp',ime:'DHCP',p:['dhcp','relay','trust'],
 kje:N=>{const h=(N.I('DSW-01','Vlan110')||{}).help||[];return`V podružnici PE-01 naslove deli **RTR-BR-01** sam. V centrali DSW zahteve iz VLAN 110 in 120 posreduje strežnikoma ${nast(h)} (na tej sliki ju ni, sta strežnika modula B). Vrata med stikali so označena kot zaupanja vredna (DHCP snooping).`},
 zakaj:()=>'Zahteva DHCP je broadcast in čez usmerjevalnik ne gre, zato jo mora prehod posredovati (ip helper-address). DHCP snooping odgovore dovoli samo z vrat proti pravemu strežniku: tuj strežnik na uporabniških vratih ne more deliti napačnih naslovov.',
 vr:(N,d)=>{const D=N.D[d],P=[...D.dpool.values()],h=[...new Set([...D.ifs.values()].flatMap(i=>i.help||[]))];return P.map(p=>`DHCP ${p.ime}: ${p.net}/${p.l}`).concat(h.map(x=>`helper ${x}`),D.snoop.on?['DHCP snooping']:[])}},
{id:'ntp',ime:'NTP',p:['ntps','ntpc'],
 kje:N=>`Točen čas delita ${nast(D_(N,x=>x.ntpm))} (stratum ${N.D['RTR-HQ-01'].ntpm}), vsak s svojega Loopback0. Vse ostale naprave so odjemalci, prednost ima RTR-HQ-01.`,
 zakaj:()=>'Če ure niso enake, se zapisi v dnevnikih z različnih naprav ne ujemajo in potrdila ne veljajo. Naslov Loopback0 je dosegljiv po vsaki poti, zato čas deluje tudi, ko ena povezava odpade.',
 vr:(N,d)=>N.D[d].ntpm?[`NTP strežnik, stratum ${N.D[d].ntpm}`]:N.D[d].ntp.length?['NTP odjemalec']:[]},
{id:'psec',ime:'Zaščita vrat',p:['psec','rob'],
 kje:()=>'Samo na vratih proti računalnikom (Gi1/0/10–13), nikoli na povezavah med napravami.',
 zakaj:()=>'Tam lahko kdorkoli priklopi karkoli. Port security omeji, koliko naprav je na vratih, BPDU Guard vrata zapre, če nekdo priklopi stikalo, PortFast pa računalniku takoj odpre omrežje.',
 vr:(N,d)=>{const P=[...N.D[d].ifs.values()].filter(i=>i.ps&&i.ps.on);return P.length?[`port security: ${P.length} vrata`]:[]}}];
const PL=id=>PLASTI.find(p=>p.id===id);

/* ---------- slika ---------- */
const W=1100,XL=335,XR=765,XC=550,CW=7.25,VH=15; // širina znaka in višina vrstice kartice
// vrsta (od zgoraj navzdol), x, stran kartice: l = levo, r = desno (g = zamaknjena navzgor, d = navzdol, da ostane ob povezavah prostor), d = desno spodaj, z = zgoraj desno, b = pod napravo, t = nad njo; četrto število je premik navzdol
const KJE={'ASW-01':[0,XL,'z'],'PC-MGMT':[0,170,'l'],'ASW-02':[1,XL,'z'],'PC-110':[1,170,'l',-36],'PC-120':[1,170,'l',34],'ASW-03':[1,XR,'z'],'PC-110B':[1,930,'r',34],'DSW-01':[2,XL,'lg'],'DSW-02':[2,XR,'rg'],
 'RTR-HQ-01':[3,XL,'ld'],'RTR-HQ-02':[3,XR,'rd'],'RTR-ISP':[4,XC,'b'],'RTR-BR-01':[5,XL,'d'],'RTR-BR-02':[5,XR,'rd'],'ASW-BR-01':[5,200,'t'],'PC-PE':[5,90,'b',92],'PC-PE2':[5,275,'b',92]};
// vrstice kartice naprave: [besedilo, plast|null]
function kartica(N,d,S){
  const R=[];
  if(N.K[d]){if(d===IS){if(S.ip&&S.tu)TT().links.filter(l=>l.w).forEach(l=>R.push([`${l.a.replace('RTR-','')} ${l.ib}/30`,null]));R.push(['AS '+Object.values(N.net.bgp)[0].as,null,'as']);return R}
    if(S.ip){const a=kIp(N,d);R.push([a||'brez naslova',null])}
    const v=pcVlan(N,d);if(v)R.push([`VLAN ${v}${N.K[d].dhcp?' · DHCP':''}`,null]);return R}
  const D=N.D[d];
  const wan=S.tu&&TT().links.find(l=>l.w&&l.a===d); // ob vklopljenih tunelih so naslovi proti ponudniku v karticah, sicer ob povezavi
  if(S.ip)mrIfs(D,i=>i.ip&&(!/^(Gig|Fast|Ten)[^.]*$/.test(i.n)||(wan&&mrIf(wan.x[0])===i.n))).sort((a,b)=>/^Loop/.test(b.n)-/^Loop/.test(a.n)).forEach(i=>{const t=/^Tunnel/.test(i.n)&&TT().links.find(l=>l.tu&&((l.a===d&&l.x[0]===i.n)||(l.b===d&&l.y[0]===i.n)));
    R.push([`${mrKr(i.n)} ${i.ip}/${i.l}${t?' → '+(t.a===d?t.b:t.a).replace('RTR-',''):i.tag?' V'+i.tag:wan&&mrIf(wan.x[0])===i.n?' → ISP':''}`,null])});
  if(S.ip6)mrIfs(D,i=>i.v6.length).forEach(i=>i.v6.forEach(([a,l])=>R.push([`${mrKr(i.n)} ${a.toLowerCase()}/${l}`,null])));
  if(!S.brezVr)S.pl.forEach(p=>PL(p).vr(N,d).forEach(t=>R.push([t,p])));
  return R}
function pcVlan(N,d){const K=N.K[d];if(!K||!K.p.length)return null;const q=N.peer(d,K.p[0]),i=q&&N.I(q[0],q[1]);return i?i.acc||1:null}
// okvir oznake: x, y = levo zgoraj
const as=(x,y,t)=>{const w=t.length*8.7+14;return`<rect class="asp" x="${(x-w/2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="21" rx="6"/><text class="ast" text-anchor="middle" x="${x.toFixed(1)}" y="${(y+15.5).toFixed(1)}">${esc(t)}</text>`};
const oki=(x,y,w,h)=>({x,y,w,h}),prek=(a,b,m=0)=>{const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)+m;if(w<=0)return 0;const h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)+m;return h>0?w*h:0};
// ali daljica p–q seka okvir (m = rob okoli njega)
const seka=(p,q,b,m=0)=>{const x1=b.x-m,x2=b.x+b.w+m,y1=b.y-m,y2=b.y+b.h+m,ax=p[0],ay=p[1],bx=q[0],by=q[1];if((ax<x1&&bx<x1)||(ax>x2&&bx>x2)||(ay<y1&&by<y1)||(ay>y2&&by>y2))return false;
  const dx=bx-ax,dy=by-ay,f=(x,y)=>dx*(y-ay)-dy*(x-ax),a=f(x1,y1),c=f(x2,y1),d=f(x1,y2),e=f(x2,y2);return!((a>0&&c>0&&d>0&&e>0)||(a<0&&c<0&&d<0&&e<0))};
/* razporedi(N,S) → {H, P: naprava → {x,y,k: kartica {x,y,w,h,L}}, C: povezave s točkami, O: oznake povezav, zone}; S = {ip, ip6, pl:[plasti], tu: pokaži tunele} */
function razporedi(N,S){
  const T=TT(),P={},K={};T.nodes.forEach(n=>{const L=kartica(N,n.id,S);K[n.id]={L,h:VH*(L.length+1)+8+(L.some(l=>l[2])?9:0),w:Math.max(n.id.length*8.2,...L.map(l=>l[0].length*(l[2]?8.4:CW)))+16}});
  // koliko prostora vrsta potrebuje nad sredino in pod njo; razmik zadošča za kartice in za oznake povezav
  const vr=(r,g)=>Math.max(30,...Object.keys(KJE).filter(d=>KJE[d][0]===r).map(d=>{const[,,s,y=0]=KJE[d],h=K[d].h;return(/^[lr]/.test(s)?(s[1]?(s[1]==='g')===!!g?h-24:24:h/2):s==='z'?(g?h+6:0):s==='t'?(g?h+26:0):g?0:h+(s==='d'?4:26))+(g?-y:y)})),go=r=>vr(r,1),dl=r=>vr(r,0);
  // kartica ASW-02 mora ostati pod poševno povezavo ASW-01 – ASW-03
  const pod=(K['ASW-02'].h+8)/(1-Math.min(.6,(34+K['ASW-02'].w)/(XR-XL))),tabV=S.tab?vlanTab(N).length*VH+10:0;
  const Y=[go(0)+30];Y[1]=Y[0]+Math.max(118,pod);Y[2]=Y[1]+Math.max(tabV?tabV+76:150,dl(1)+go(2)+20);Y[3]=Y[2]+Math.max(190,dl(2)+go(3)+24);Y[4]=Y[3]+(S.tu?166:122);Y[5]=Math.max(Y[4]+dl(4)+go(5)+34,Y[3]+dl(3)+go(5)+52);
  T.nodes.forEach(n=>{const[r,x,s,dy]=KJE[n.id],y=Y[r]+(dy||0),k=K[n.id],o=n.t==='pc'?24:32;Object.assign(k,s==='t'?{x:x-k.w/2,y:y-k.h-26}:/^[lr]/.test(s)?{x:s[0]==='l'?x-o-k.w:x+o,y:s[1]==='g'?y+24-k.h:s[1]==='d'?y-24:y-k.h/2}:s==='z'?{x:x+30,y:y-k.h-6}:s==='d'?{x:x+40,y:y+4}:{x:x-k.w/2,y:y+(n.t==='pc'?20:26)});P[n.id]={x,y,t:n.t,k}});
  const H=Math.max(...Object.values(P).map(p=>Math.max(p.y+40,p.k.y+p.k.h)))+14;
  // črte: tuneli do nasprotne podružnice gredo v loku mimo ponudnika
  const C=T.links.map((l,q)=>{const A=P[l.a],B=P[l.b];if(!l.tu||A.x===B.x)return{q,l,p:[[A.x,A.y],[B.x,B.y]]};const cy=2*(Y[4]-84)-(A.y+B.y)/2,p=[];for(let i=0;i<=14;i++){const t=i/14;p.push([(1-t)**2*A.x+2*t*(1-t)*XC+t*t*B.x,(1-t)**2*A.y+2*t*(1-t)*cy+t*t*B.y])}return{q,l,p}});
  const zone=[{x:6,y:6,w:W-12,h:Y[3]+dl(3)+4,as:'AS '+N.D['RTR-HQ-01'].bgp.as,ime:'CL – centralna lokacija',ime2:S.ip?`javni blok ${N.D['RTR-HQ-01'].bgp.nets.map(b=>b[0]+'/'+b[1]).join(', ')}`:''}];
  const yb=Y[5]-Math.max(go(5),40)-26;zone.push({x:6,y:yb,w:P['RTR-BR-01'].k.x+P['RTR-BR-01'].k.w+4,h:H-yb-5,ime:'PE-01'},{x:XR-60,y:yb,w:W-6-XR+60,h:H-yb-5,ime:'PE-02',d:1});
  const ovira=[],O=[];Object.values(P).forEach(p=>{const s=p.t==='pc'?17:24;ovira.push(oki(p.x-s,p.y-s,2*s,2*s),p.k)});
  zone.forEach(z=>{ovira.push(oki(z.x,z.y-1,z.w,2),oki(z.x,z.y+z.h-1,z.w,2),oki(z.x+z.w-1,z.y,2,z.h),oki(z.x,z.y,2,z.h));ovira.push(z.as?oki(W-240,z.y,234,70):oki(z.d?z.x+z.w-72:z.x+8,z.y+4,64,20))});
  let tab=null;if(S.tab){const L=vlanTab(N),w=Math.max(...L.map(l=>l.length))*CW+18,h=L.length*VH+10;tab={L,...oki(XC-w/2,(Y[1]+Y[2])/2-h/2+8,w,h)};ovira.push(tab)}
  const vid=C.filter(c=>!c.l.tu||S.tu),seg=vid.flatMap(c=>c.p.slice(1).map((b,i)=>[c.p[i],b,c.q]));
  // točka na razdalji d od začetka črte
  const naC=(p,d)=>{for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=l||i===p.length-1){const t=l?d/l:0;return[p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t,(p[i][0]-p[i-1][0])/(l||1),(p[i][1]-p[i-1][1])/(l||1)]}d-=l}},dol=p=>p.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);
  // plasti na povezavah in napravah: širina pasu odmakne oznake; zaprta vrata STP so križec tik ob napravi
  const OB=obm(),pas=S.pl.map(p=>{const X=OB.filter(o=>PL(p).p.includes(o.p));return{p,l:[...new Set(X.flatMap(o=>o.L))],n:[...new Set(X.flatMap(o=>o.N))]}}),sir=q=>pas.filter(x=>x.l.includes(q)).length;
  const blk=!S.pl.includes('stp')?[]:mstI(N,'DSW-01').flatMap(i=>blok(N,i).map(b=>{const po=/^Port/.test(b.p),c=C.find(({l})=>!l.tu&&((l.a===b.d&&l.b===b.e)||(l.b===b.d&&l.a===b.e))&&(!po||l.n>1));if(!c)return null;const A=P[b.d],Z=P[b.e],t=44/Math.hypot(Z.x-A.x,Z.y-A.y);return{...b,i,x:A.x+(Z.x-A.x)*t,y:A.y+(Z.y-A.y)*t}}).filter(Boolean));
  blk.forEach(b=>ovira.push(oki(b.x-11,b.y-11,22,22)));
  vid.forEach(({l,q,p})=>{const len=dol(p),n=(l.n-1)*3.5+sir(q)*3.5,dod=(L,kon,c)=>{L=L.filter(Boolean);if(!L.length)return;const w=Math.max(...L.map(t=>t.length))*CW+6,h=L.length*14+3,R=[],nz=p.slice().reverse(),sre=kon===null;
      for(let d=sre?len*.2:26;d<=(sre?len*.8:len*.6);d+=8){const[x,y,ux,uy]=naC(kon?nz:p,d);[1,-1].forEach(z=>[3,11,20].forEach((o,oi)=>{const m=(Math.abs(uy)*w+Math.abs(ux)*h)/2+n+o,b=oki(x-uy*z*m-w/2,y+ux*z*m-h/2,w,h);R.push({b,c:(sre?Math.abs(d-len/2)*.4:d*.8)+oi*9})}))}
      R.forEach(r=>{for(const o of ovira){const a=prek(r.b,o,3);if(a)r.c+=300+a*4}const V=new Set();for(const s of seg)if(seka(s[0],s[1],r.b,5)){if(V.has(s[2]))continue;if(seka(s[0],s[1],r.b)){V.add(s[2]);r.c+=300}else if(s[2]!==q)r.c+=40}r.c+=(r.b.x<4||r.b.y<4||r.b.x+r.b.w>W-4||r.b.y+r.b.h>H-4?4000:0)});R.sort((a,b)=>a.c-b.c);O.push({L,c,q,R,i:0})};
    if(l.tu){dod([l.mid],null,'pgn');return}
    if(!(l.w&&S.tu&&S.ip)){dod([l.la,S.ip&&l.ia],false,'pgv');dod([l.lb,S.ip&&l.ib],true,'pgv')}if((S.ip&&!(l.w&&S.tu))||l.n>1)dod([l.n>1?`${l.mid} (${l.n}×)`:/\d/.test(l.mid||'')?l.mid:''],null,'pgn')});
  // kandidati so urejeni po ceni: ko je že osnovna cena previsoka, boljšega ni več
  for(let k=0;k<8;k++)O.forEach(o=>{let m=1/0,z=0;for(let i=0;i<o.R.length&&o.R[i].c<m;i++){let c=o.R[i].c;for(const u of O)if(u!==o){const a=prek(o.R[i].b,u.R[u.i].b,3);if(a)c+=250+a*4;if(c>=m)break}if(c<m){m=c;z=i}}o.i=z});
  return{H,P,C:vid,O:O.map(o=>({L:o.L,c:o.c,q:o.q,...o.R[o.i].b})),tab,zone,blk,pas}}
// VLAN-i centrale: ime, omrežje, navidezni prehod in kdo je aktiven
function vlanTab(N){const d='DSW-01';return['VLAN            prehod (HSRP)  aktiven',...mrIfs(N.D[d],i=>/^Vlan/.test(i.n)&&i.ip).map(i=>{const v=vlO(i),f=hsrp(N,i)[0],a=N.fh.find(x=>f&&x.g===f.g&&x.st===0);return`${v} ${(N.D[d].vlan.get(v)||'').padEnd(11)} ${(f?f.G.ip:i.ip).padEnd(14)} ${a?a.d:'nobeden'}`})]}
// barve plasti: vsaka vklopljena dobi najmanj uporabljeno od šestih
const barve=L=>Object.fromEntries(L.map((p,i)=>[p,i%6+1]));
// izrez slike (S.samo = naprave, ki ostanejo): iste lege kot na celi sliki, samo povezave med njimi, okvirja lokacij se skrčita; vrne [x, y, širina, višina]
const LOK=d=>KJE[d][0]<4?0:/^RTR-ISP$/.test(d)?-1:d==='RTR-BR-02'?2:1;
function izrezi(R,samo){
  R.P=Object.fromEntries(Object.entries(R.P).filter(([d])=>samo.has(d)));R.C=R.C.filter(c=>samo.has(c.l.a)&&samo.has(c.l.b));const Q=new Set(R.C.map(c=>c.q));R.O=R.O.filter(o=>Q.has(o.q));R.tab=null;
  R.pas.forEach(x=>{x.n=x.n.filter(d=>samo.has(d))});R.blk=R.blk.filter(b=>samo.has(b.d)&&samo.has(b.e));
  const obs=B=>{const x=Math.min(...B.map(b=>b.x)),y=Math.min(...B.map(b=>b.y));return oki(x,y,Math.max(...B.map(b=>b.x+b.w))-x,Math.max(...B.map(b=>b.y+b.h))-y)},ok=d=>{const p=R.P[d];return[oki(p.x-32,p.y-32,64,64),p.k]},L=Object.keys(R.P);
  const ob=i=>obs(L.filter(d=>LOK(d)===i).flatMap(ok).concat(R.O.filter(o=>{const l=R.C.find(c=>c.q===o.q).l;return LOK(l.a)===i&&LOK(l.b)===i})));
  R.zone=R.zone.map((z,i)=>{if(!L.some(d=>LOK(d)===i))return null;const b=ob(i),v=L.some(d=>KJE[d][0]===0),h=L.some(d=>KJE[d][0]===3),x=i===2?z.x:Math.min(b.x-12,b.x+b.w-268),x2=i===1?z.x+z.w:b.x+b.w+12,y=i||v?z.y:b.y-76,y2=!i&&h?z.y+z.h:b.y+b.h+12;return{...z,x,y,w:x2-x,h:y2-y,xr:x2-12}}).filter(Boolean);
  const v=obs([...L.flatMap(ok),...R.O,...R.zone,...R.C.flatMap(c=>c.p.map(([x,y])=>oki(x,y,0,0)))]);return[v.x-6,v.y-6,v.w+12,v.h+12]}
function risi(N,S){
  const R=razporedi(N,S),VB=S.samo?izrezi(R,S.samo):[0,0,W,Math.ceil(R.H)],B=barve(S.pl),d=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');let s=`<svg viewBox="${VB.map(x=>+x.toFixed(1)).join(' ')}" class="pgsvg" role="${S.tih?'img':'group'}" aria-label="Topologija 2027 z naslovi">`;
  R.zone.forEach(z=>{const c=z.as,d=c||z.d;s+=`<rect class="loc" x="${z.x}" y="${z.y.toFixed(1)}" width="${z.w.toFixed(1)}" height="${z.h.toFixed(1)}" rx="10"/><text class="pgz" x="${d?z.xr||W-20:z.x+12}" y="${(z.y+20).toFixed(1)}" text-anchor="${d?'end':'start'}">${esc(z.ime)}</text>${z.ime2?`<text class="pgz2" text-anchor="end" x="${z.xr||W-20}" y="${z.y+38}">${esc(z.ime2)}</text>`:''}${c?as(z.xr?z.xr-42:W-52,z.y+(z.ime2?46:28),c):''}`});
  // plasti: barvni pas pod povezavo oziroma krog okoli naprave; več plasti na istem mestu = širši pasovi
  const st={};let bg=[];R.pas.forEach(({p,l,n})=>{l.forEach(q=>{const c=R.C.find(c=>c.q===q);if(!c)return;const k=st['l'+q]=(st['l'+q]||0)+1;bg.push([k,`<path class="pgp" style="--c:var(--ob${B[p]})" d="${d(c.p)}" stroke-width="${7+k*7+(c.l.n-1)*5}"/>`])});
    n.forEach(x=>{const k=st['n'+x]=(st['n'+x]||0)+1;bg.push([k,`<circle class="pgk" style="--c:var(--ob${B[p]})" cx="${R.P[x].x}" cy="${R.P[x].y}" r="${26+k*5}"/>`])})});
  s+=bg.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('')+'<g class="pgpot"></g>';
  R.C.forEach(({l,p,q})=>{const k=l.a+'|'+l.b,dn=S.odp&&(S.odp===k||S.odp===l.a||S.odp===l.b),v=Math.abs(p[0][0]-p[p.length-1][0])<Math.abs(p[0][1]-p[p.length-1][1]);
    if(l.tu){const ziv=N.seg(l.a,N.I(l.a,l.x[0])).length>0;s+=`<path class="pgt${ziv?'':' dn'}" d="${d(p)}"/>`;return}
    s+=`<g class="pgl${dn?' dn':''}${l.w?' w':''}" data-l="${k}">`;for(let i=0;i<l.n;i++){const o=(i-(l.n-1)/2)*5;s+=`<path d="${d(p.map(z=>[z[0]+(v?o:0),z[1]+(v?0:o)]))}"/>`}s+=`<path class="pgh" d="${d(p)}"/>`;
    if(dn){const x=(p[0][0]+p[1][0])/2,y=(p[0][1]+p[1][1])/2;s+=`<path class="pgx" d="M${x-9} ${y-9}l18 18M${x+9} ${y-9}l-18 18"/>`}s+='</g>'});
  R.O.forEach(o=>{s+=`<text class="${o.c}" data-q="${o.q}" x="${(o.x+o.w/2).toFixed(1)}">${o.L.map((t,i)=>`<tspan x="${(o.x+o.w/2).toFixed(1)}" y="${(o.y+12+i*14).toFixed(1)}"${i?' class="ip"':''}>${esc(t)}</tspan>`).join('')}</text>`});
  if(R.tab)s+=`<g class="pgtab"><rect x="${R.tab.x.toFixed(1)}" y="${R.tab.y.toFixed(1)}" width="${R.tab.w.toFixed(1)}" height="${R.tab.h}" rx="6"/>${R.tab.L.map((t,i)=>`<text x="${(R.tab.x+9).toFixed(1)}" y="${(R.tab.y+17+i*VH).toFixed(1)}"${i?'':' class="gl"'}>${esc(t)}</text>`).join('')}</g>`;
  Object.entries(R.P).forEach(([id,p])=>{const k=p.k,sr=KJE[id][2]==='b',tx=sr?k.x+k.w/2:k.x+8,an=sr?' text-anchor="middle"':'',dn=S.odp===id;
    s+=`<g class="pgd${dn?' dn':''}${S.izb===id?' izb':''}" data-d="${id}"${S.tih?'':` tabindex="0" role="button" aria-label="${esc(id)}"`}><g transform="translate(${p.x},${p.y.toFixed(1)})">${icon2(p.t)}</g><rect class="pgkar" x="${k.x.toFixed(1)}" y="${k.y.toFixed(1)}" width="${k.w.toFixed(1)}" height="${k.h}" rx="6"/><text class="pgi" x="${tx.toFixed(1)}" y="${(k.y+15).toFixed(1)}"${an}>${esc(id)}</text>${k.L.map(([t,pl,c],i)=>c?as(k.x+k.w/2,k.y+22+i*VH,t):`<text class="pgr${pl?' pl':''}"${pl?` style="--c:var(--ob${B[pl]})"`:''} x="${tx.toFixed(1)}" y="${(k.y+15+(i+1)*VH).toFixed(1)}"${an}>${esc(t)}</text>`).join('')}${dn?`<path class="pgx" d="M${p.x-16} ${(p.y-16).toFixed(1)}l32 32M${p.x+16} ${(p.y-16).toFixed(1)}l-32 32"/>`:''}</g>`});
  R.blk.forEach(b=>{s+=`<g class="pgb" style="--c:var(--ob${B.stp})" transform="translate(${b.x.toFixed(1)},${b.y.toFixed(1)})"><circle r="10"/><path d="M-7 7L7 -7"/><text y="4">${b.i}</text><title>${esc(b.d)} ${esc(mrKr(b.p))}: zaprto za instanco ${b.i}</title></g>`});
  return{svg:s+'<g class="pgpk"></g></svg>',R}}

/* ---------- pot paketa ---------- */
const VIR=()=>{const N=osnova();return[...Object.values(N.K).filter(k=>k.t==='pc').map(k=>({id:k.id,ime:k.id,d:k.id})),...D_(N,x=>x.t==='r'&&x.ifs.has('loopback1')).map(d=>({id:d+'#Loopback1',ime:'LAN PE-02 (Loopback1 na '+d+')',d}))]};
const CILJ=()=>[{id:NET,ime:'Internet ('+NET+')',d:IS},...VIR(),...D_(osnova(),x=>x.t!=='sw').map(d=>({id:d+'#Loopback0',ime:d+' (Loopback0)',d,g:1})),...D_(osnova(),x=>x.t==='sw'&&x.ifs.get('vlan130')&&x.ifs.get('vlan130').ip).map(d=>({id:d+'#Vlan130',ime:d+' (VLAN 130)',d,g:1}))];
const naslov=(N,id)=>id===NET?NET:id.includes('#')?(N.I(...id.split('#'))||{}).ip||null:kIp(N,id);
// stanje vrat za VLAN (STP)
function odprto(N,e,p,v){const D=N.D[e],m=D.stp.mode==='mst',i=m?Object.keys(D.stp.mst.inst).find(k=>D.stp.mst.inst[k].includes(v))||'0':v,k=(m?'m':'v')+i;N.stK=N.stK||{};const S=N.stK[k]=N.stK[k]||N.stp(i,m),x=S[e]&&S[e].L.find(l=>l.p===p);return!x||x.s==='FWD'}
// pot okvira znotraj VLAN-a od naprave do naprave: zaporedje [naprava, vhodna vrata, izhodna vrata]
function pot2(N,a,b,v){
  const zac=N.D[a]?N.D[a].sw?[[a,null]]:mrIfs(N.D[a],i=>i.tag===v).map(i=>N.peer(a,i.n.replace(/\.\d+$/,''))).filter(Boolean):N.K[a].p.map(p=>N.peer(a,p)).filter(Boolean),V=new Set(),Q=zac.filter(z=>z[1]===null||(N.I(z[0],z[1])||{}).up).map(z=>[[z[0],z[1],null]]);
  while(Q.length){const p=Q.shift(),[e]=p[p.length-1];if(e===b)return p;if(V.has(e)||!N.D[e]||!N.D[e].sw)continue;V.add(e);
    for(const i of N.D[e].ifs.values()){if(!N.swp(e,i)||!i.up||i.cg||(i.tr?!N.dov(i,v):(i.acc||1)!==v)||!odprto(N,e,i,v))continue;const q=N.sos(e,i);if(!q||V.has(q[0]))continue;const j=N.D[q[0]]&&N.I(q[0],q[1]);if(j&&N.D[q[0]].sw&&!odprto(N,q[0],j,v))continue;
      const n=p.slice(0,-1).concat([[e,p[p.length-1][1],i.n]]);if(q[0]===b)return n.concat([[b,q[1],null]]);if(j)Q.push(n.concat([[q[0],q[1],null]]))}}
  return null}
const KOD={C:'omrežje je neposredno priključeno',S:'statična pot',O:'pot iz OSPF','O IA':'pot OSPF iz drugega območja','O E2':'zunanja pot v OSPF (O E2): HQ jo je uvozil iz EIGRP','O*E2':'privzeta pot, ki jo po OSPF pošilja HQ','D':'pot iz EIGRP','D EX':'zunanja pot v EIGRP (D EX): HQ jo je uvozil iz OSPF',B:'pot iz BGP'};
/* sled(N, vir, cilj) → {ok, K:[koraki], src, dst}; korak = {d: naprava, od:[naprave, čez katere je paket prišel do sem], t: naslov, p: razlaga, g:[[polje, vrednost]]} */
function sled(N,vir,cilj){
  const src=naslov(N,vir),dst=naslov(N,cilj),vd=vir.split('#')[0],cd=cilj===NET?IS:cilj.split('#')[0],K=[],rez=(ok,z)=>({ok,K,src,dst,zakaj:z}),gl=(s,d,v,z)=>[...(v?[['VLAN',String(v)]]:[]),...(z?[['zunanja glava',z.join(' → ')]]:[]),[z?'notranja glava':'vir → cilj',`${s} → ${d}`]];
  const dod=(d,od,t,p,g,x)=>K.push({d,od,t,p,g,...x});
  if(!src){dod(vd,[],'Ni naslova',N.K[vd]&&N.K[vd].dhcp?'Računalnik naslova ni dobil, ker strežnik DHCP ni dosegljiv. Brez naslova ne more pošiljati.':'Naprava nima naslova.',[],{x:1});return rez(false,'brez naslova')}
  if(!dst){dod(vd,[],'Cilj nima naslova','Cilj naslova ni dobil (strežnik DHCP ni dosegljiv), zato mu ni mogoče poslati ničesar.',[],{x:1});return rez(false,'cilj brez naslova')}
  if(src===dst){dod(vd,[],'Isti naslov','Izberi dva različna konca.',[]);return rez(true)}
  // stikala na poti znotraj VLAN-a
  const stik=(P,v,s,d,z)=>{let od=z;P.forEach(([e,vh,izh])=>{if(izh===null||!N.D[e].sw){od=od.concat(e);return}const i=N.I(e,izh),a=vh&&N.I(e,vh);dod(e,od.concat(e),'Stikalo pošlje okvir naprej',`Po naslovu MAC pozna vrata ${mrKr(izh)}. ${i.tr?a&&a.tr?`Okvir ostane označen z VLAN ${v}.`:`Ker so to vrata trunk, doda oznako VLAN ${v}.`:`To so vrata access za VLAN ${v}, zato okvir odda brez oznake.`}${/^Port/.test(izh)?' Kabel v EtherChannelu izbere glede na naslova.':''}`,gl(s,d,i.tr?v:null));od=[e]});return od};
  let e=vd,vh=null,od=[],L3=[];
  if(N.K[vd]){
    const v=pcVlan(N,vd),I=Object.keys(N.D).flatMap(d=>mrIfs(N.D[d],i=>i.ip&&vlO(i)&&mrV(i.ip,src,i.l)).map(i=>({d,i}))),m=I[0]?I[0].i.l:24;
    if(mrV(src,dst,m)){const P=pot2(N,vd,cd,v);dod(vd,[],'Cilj je v istem omrežju',`Oba sta v ${mrNet(src,m)}/${m}, zato prehoda ne potrebuje. Z ARP vpraša za naslov MAC cilja in mu okvir pošlje neposredno.`,gl(src,dst));
      if(!P){dod(vd,[vd],'Ni poti','Stikala do cilja nimajo delujoče povezave.',[],{x:1});return rez(false,'L2')}const z=stik(P,v,src,dst,[vd]);dod(cd,z,'Paket je na cilju',`Naslov ${dst} je njegov. Odgovor gre po isti poti nazaj.`,gl(src,dst),{ok:1});return rez(true)}
    const f=I[0]&&hsrp(N,I[0].i)[0],gw=f?f.G.ip:I[0]&&I[0].i.ip,o=gw&&(N.vip(gw)||N.last(gw)),P=o&&pot2(N,vd,o.d,v);
    dod(vd,[],'Pošlje na privzeti prehod',`Cilj ${dst} ni v njegovem omrežju${I[0]?` ${mrNet(src,m)}/${m}`:''}. Okvir zato pošlje prehodu ${gw||'–'}${f?', navideznemu naslovu HSRP':''}.`,gl(src,dst));
    if(!P){dod(vd,[vd],'Prehod se ne oglasi',o?'Do prehoda ni delujoče poti čez stikala.':'Naslova prehoda trenutno nima nobena naprava.',[],{x:1});return rez(false,'prehod')}
    od=stik(P,v,src,dst,[vd]);e=o.d;vh=o.i.n;
    if(f)L3.push(`Za VLAN ${v} je aktiven v HSRP, zato okvir za ${gw} sprejme ${e}.`)}
  const R=mrPaket(N,e,src,dst,'icmp');let s=src;
  for(let k=0;k<16;k++){
    const D=N.D[e],moj=N.last(dst)||N.vip(dst),pre=L3.splice(0).join(' ');
    if(moj&&moj.d===e){dod(e,od,'Paket je na cilju',`${pre?pre+' ':''}${dst} je naslov te naprave (${mrKr(moj.i.n)}). Odgovori pošiljatelju.`,gl(s,dst),{ok:1});break}
    const r=N.pot(e,dst)||(D.gw&&!D.rout?{c:'S',net:'0.0.0.0',l:0,nh:[{via:D.gw}]}:null),nas=R.H[k];
    if(!r){dod(e,od,'Ni poti do cilja',`${pre?pre+' ':''}V usmerjevalni tabeli ni ničesar, kar bi se ujemalo z ${dst}, tudi privzete poti ni. Paket zavrže.`,gl(s,dst),{x:1});break}
    let h=r.nh[0],via=h.via,izh=h.i;for(let z=0;z<4&&!izh;z++){const q=N.pot(e,via);if(!q)break;if(q.c==='C')izh=q.nh[0].i;else{via=q.nh[0].via||via;izh=q.nh[0].i}}
    const X=izh&&N.I(e,izh),opis=`V tabeli najde ${r.l?`${r.net}/${r.l}: ${KOD[r.c]||r.c}`:`0.0.0.0/0: ${r.c==='S'?'statična privzeta pot':KOD[r.c]||r.c}`}`,cez=[...new Set(r.nh.map(q=>(N.last(q.via)||{}).d).filter(Boolean))],vec=cez.length>1?` Enako dobri sta poti čez ${nast(cez)}: promet se deli med obe, na sliki je prva.`:'';
    if(!X||nas===undefined){dod(e,od,'Paket se tu izgubi',`${pre?pre+' ':''}${opis}. ${/^Null/.test(izh||'')?'Pot kaže na Null0, zato paket zavrže.':'Naslednje naprave na tej poti ni mogoče doseči.'}`,gl(s,dst),{x:1});break}
    const kam=N.last(nas)||N.vip(nas),pc=!kam&&Object.keys(N.K).find(x=>(N.K[x].ip||[]).some(y=>y[1]===nas)||N.K[x].lease===nas),nx=kam?kam.d:pc;
    if(/^Tunnel/.test(X.n)){const a=N.izv(e,X),b=X.dst,Z=mrPaket(N,e,a,b,'gre');dod(e,od,'Usmeri v tunel',`${pre?pre+' ':''}${opis}. Izhod je ${mrKr(X.n)} proti ${nx}.${vec} Paket zavije v **GRE** z novo glavo (${a} → ${b})${X.prot?' in vse skupaj zašifrira z **IPsec**':''}.`,gl(s,dst),{tu:1});
      if(Z.H.length>1)dod(IS,[e,IS],'Ponudnik vidi samo zunanjo glavo',`Usmeri po javnem naslovu ${b}. Notranjih naslovov ${X.prot?'zaradi šifriranja ne vidi':'ne potrebuje'}.`,gl(s,dst,null,[a,b]),{tu:1});
      L3.push(`Paket ${X.prot?'odšifrira in ':''}vzame iz GRE.`);od=[Z.H.length>1?IS:e,nx];e=nx;vh=kam.i.n;continue}
    const ns=X.nat==='outside'?mrNat(N,e,s,vh):null,natT=ns&&ns!==s?` **NAT**: vir ${s} zamenja z javnim ${ns}.`:'';if(ns)s=ns;
    const kb=via&&!pc?`, naslednja naprava ${via}`:'';
    dod(e,od,natT?'Usmeri in prevede naslov':'Usmeri po tabeli',`${pre?pre+' ':''}${opis}. Izhod je ${mrKr(X.n)}${kb}.${vec}${natT}`,gl(s,dst,vlO(X)));
    if(nx===IS){const net=R.net&&nas!==dst,ok=R.ok;
      if(dst===NET||nas===dst||net){dod(IS,[e,IS],ok?'Paket je v internetu':'Odgovor se ne vrne',ok?`Ponudnik ga pošlje do ${dst}. Odgovor se vrne na javni naslov ${s}${s!==src?', kjer ga NAT vrne na '+src:''}.`:`Vir ${s} je zaseben. Internet do njega nima poti, zato se odgovor izgubi. Na tem usmerjevalniku ni NAT-a.`,gl(s,dst),ok?{ok:1}:{x:1});return rez(ok,ok?'':'zasebni vir')}
      // cilj je za ponudnikom na drugi naši napravi
      const n2=R.H[k+1],o2=n2&&(N.last(n2)||N.vip(n2));if(!o2){dod(IS,[e,IS],'Ponudnik te poti ne pozna',`Naslov ${dst} je zaseben, ponudnik ga ne pozna in paket zavrže.`,gl(s,dst),{x:1});return rez(false,'ponudnik')}
      dod(IS,[e,IS],'Ponudnik usmeri naprej',`Naslov ${dst} pozna in pošlje paket k ${o2.d}.`,gl(s,dst));od=[IS,o2.d];e=o2.d;vh=o2.i.n;R.H.splice(k,1);continue}
    const v=vlO(X);if(v){const P=pot2(N,e,nx,v);if(!P){dod(e,[e],'Ni poti čez stikala','Stikala do cilja nimajo delujoče povezave.',[],{x:1});break}
      if(D.sw){P[0][1]=null;const[z,...ost]=P;od=ost.length>1?stik(ost,v,s,dst,[e]):[e,nx];if(z&&ost.length<=1)od=[e,nx]}else od=stik(P,v,s,dst,[e])}
    else od=[e,nx];
    if(pc){dod(pc,od,'Paket je na cilju','Računalnik odgovori: tudi zanj je pošiljatelj v drugem omrežju, zato odgovor pošlje svojemu prehodu.',gl(s,dst),{ok:1});break}
    e=nx;vh=kam.i.n}
  const ok=R.ok&&!K.some(x=>x.x),naz=ok&&mrDoseg(N,N.K[vd]?(N.vip((R.gw||''))||{}).d||(K.find(x=>N.D[x.d]&&(!N.D[x.d].sw||N.D[x.d].rout))||{}).d:vd,src,dst).ok;
  if(ok&&!naz){const z=K[K.length-1];z.ok=0;z.x=1;z.t='Paket pride, odgovor pa ne';z.p='Cilj paket dobi, nazaj do pošiljatelja pa ni delujoče poti.';return rez(false,'odgovor')}
  return rez(ok)}
// kaj se ob odpovedi spremeni v omrežju (primerjava s stanjem brez napake)
function spremembe(x){
  const A=osnova(),B=mrezaBrez(x),R=[],mrt=x.includes('|')?null:x,g=N=>Object.fromEntries(N.fh.filter(f=>f.st===0).map(f=>[f.g,f.d])),a=g(A),b=g(B),M={};
  Object.keys(a).forEach(v=>{if(a[v]!==b[v])(M[b[v]||'']=M[b[v]||'']||[]).push(v)});Object.entries(M).forEach(([d,V])=>R.push(`**HSRP**: prehod za VLAN ${nast(V)} ${d?`prevzame ${d}`:'ni več dosegljiv'}.`));
  if(!mrt||N_(A,mrt))['1','2'].forEach(i=>{const p=A.stp(i,true),q=B.stp(i,true),s=Object.keys(p).filter(d=>d!==mrt&&/^(ASW-0|DSW)/.test(d)),t=[...new Set(s.map(d=>q[d].root))],pr=p[s[0]].root;if(t.length===1&&t[0]!==pr)R.push(`**STP**: vrh instance ${i} postane ${t[0]}.`);
    const od=s.flatMap(d=>p[d].L.filter(l=>l.s==='BLK').filter(l=>{const z=q[d].L.find(y=>y.p.n===l.p.n);return z&&z.s==='FWD'&&z.e}).map(l=>d+' '+mrKr(l.p.n)));if(od.length)R.push(`**STP**: za instanco ${i} se odpre rezervna pot (${od.join(', ')}).`)});
  [['OSPF','ospf'],['EIGRP','eigrp']].forEach(([ime,k])=>{const pr=N=>new Set(Object.keys(N.D).flatMap(d=>(N[k].nb[d]||[]).map(n=>[d,n.d].sort().join(' – ')))),q=pr(B),z=[...pr(A)].filter(y=>!q.has(y));if(z.length)R.push(`**${ime}**: izgubljeno sosedstvo ${z.join(', ')}.`)});
  const sj=N=>Object.keys(N.D).filter(d=>N.bgp.s[d].some(s=>s.st==='E')),s2=sj(B),z=sj(A).filter(d=>!s2.includes(d));if(z.length)R.push(`**BGP**: seja s ponudnikom na ${nast(z)} pade.`);
  const pd=N=>Object.fromEntries(D_(N,y=>/^RTR-HQ/.test(y.id)).map(d=>[d,N.pot(d,NET)])),p2=pd(B);Object.keys(p2).forEach(d=>{if(d!==mrt&&(!p2[d]||p2[d].c[0]==='O'))R.push(`**Privzeta pot**: ${d} jo ${p2[d]?'zdaj dobi po OSPF od drugega HQ':'izgubi'}.`)});
  // kdo je naslednji na poti: DSW v internet, podružnici v centralo
  const cez=(N,d,c)=>{const r=N.pot(d,c);return r?[...new Set(r.nh.map(q=>(N.last(q.via)||{}).d).filter(Boolean))]:[]};
  [['DSW-01',NET,'v internet'],['DSW-02',NET,'v internet'],['RTR-BR-01','10.1.10.0','v centralo'],['RTR-BR-02','10.1.10.0','v centralo']].forEach(([d,c,ime])=>{if(d===mrt)return;const p=cez(A,d,c),q=cez(B,d,c);if(p.join()!==q.join()&&q.length)R.push(`**Pot ${ime}**: ${d} pošilja promet ${q.includes(IS)?'ponudniku, ker poti čez tunel nima več':'čez '+nast(q)}.`)});
  const dos=(N,k)=>{const v=pcVlan(N,k),a=kIp(osnova(),k),g=a&&Object.keys(N.D).some(d=>mrIfs(N.D[d],i=>i.ip&&vlO(i)&&mrV(i.ip,a,i.l)).length&&pot2(N,k,d,v));return!!g},brez=Object.values(A.K).filter(k=>k.t==='pc'&&dos(A,k.id)&&!dos(B,k.id)).map(k=>k.id);
  if(brez.length)R.push(`**Brez prehoda** ${brez.length>1?'ostanejo':'ostane'} ${nast(brez)}: druge poti do omrežja ${brez.length>1?'nimajo':'nima'}.`);
  return R.length?R:['Promet teče po istih poteh kot prej: ta povezava je bila samo rezerva.']}
const N_=(N,d)=>!!N.D[d];

/* ---------- pogled ---------- */
const krep=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const S={ip:true,ip6:false,tab:true,pl:['ospf'],nac:'plasti',izb:null,odp:'',vir:'PC-110',cilj:'PC-PE',k:0,cel:false};
function view(main,o){
  o=o||{};const mir=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;let G=null,Z=null,tok=0,ura=null;const DEV=o.DEV||{};
  main.innerHTML=`<section class="band prg"><div class="pggl">${o.glava||''}<h1>Topologija 2027</h1><button type="button" class="ghost" data-a="cel">⛶ Celozaslonsko</button>${o.izvoz||''}</div><div class="pgm"><div class="pgs" tabindex="-1"></div><aside class="pgd2"></aside></div></section>`;
  const sek=main.querySelector('.prg'),sl=main.querySelector('.pgs'),pan=main.querySelector('.pgd2');
  const N=()=>mrezaBrez(S.nac==='pot'?S.odp:'');
  const slika=()=>{const M=N(),pot=S.nac==='pot';Z=pot?sled(M,S.vir,S.cilj):null;G=risi(M,{...S,pl:pot?[]:S.pl,odp:pot?S.odp:'',tab:S.tab,tu:!pot&&S.pl.some(p=>PL(p).tu)});sl.innerHTML=G.svg;sl.classList.toggle('potn',pot);if(pot)potSlika()};
  const T=id=>G.R.P[id];
  // črta skozi naprave koraka
  const crta=L=>L.map(d=>[T(d).x,T(d).y]);
  function potSlika(){const g=sl.querySelector('.pgpot');S.k=Math.max(0,Math.min(Z.K.length-1,S.k));g.innerHTML=Z.K.map((x,i)=>x.od.length>1?`<path class="${i<=S.k?'pre':''}${x.x&&i===Z.K.length-1?' x':''}${x.tu||(Z.K[i-1]&&Z.K[i-1].tu)?' tu':''}" d="M${crta(x.od).map(p=>p.join(' ')).join('L')}"/>`:'').join('');
    sl.querySelectorAll('.pgd').forEach(d=>{const i=Z.K.map(x=>x.d).lastIndexOf(d.dataset.d);d.classList.toggle('na',!S.izb&&Z.K[S.k].d===d.dataset.d);d.classList.toggle('bl',i<0&&!Z.K.some(x=>x.od.includes(d.dataset.d)))})}
  function paket(anim){const my=++tok,g=sl.querySelector('.pgpk'),x=Z.K[S.k],L=x.od.length>1?crta(x.od):[[T(x.d).x,T(x.d).y]],zad=L[L.length-1],tu=Z.K[S.k-1]&&Z.K[S.k-1].tu;
    g.innerHTML=`<g class="pgc${x.x?' x':x.ok?' ok':''}">${tu?'<rect x="-15" y="-12" width="30" height="24" rx="6"/>':''}<circle r="8"/></g>`;const c=g.firstChild,na=(a,b)=>c.setAttribute('transform',`translate(${a.toFixed(1)},${b.toFixed(1)})`);
    if(!anim||mir()||L.length<2){na(...zad);return}const d=L.slice(1).map((b,i)=>Math.hypot(b[0]-L[i][0],b[1]-L[i][1])),sk=d.reduce((a,b)=>a+b,0),t0=performance.now(),cas=Math.min(1600,450+sk*2);
    const f=t=>{if(my!==tok||!c.isConnected)return;let u=Math.min(1,(t-t0)/cas)*sk,i=0;while(i<d.length-1&&u>d[i]){u-=d[i];i++}const q=d[i]?u/d[i]:1;na(L[i][0]+(L[i+1][0]-L[i][0])*q,L[i][1]+(L[i+1][1]-L[i][1])*q);if(t-t0<cas)requestAnimationFrame(f)};na(...L[0]);requestAnimationFrame(f)}
  const gumbi=()=>`<div class="seg" role="group" aria-label="Kaj pokažem"><button type="button" class="${S.nac==='plasti'?'on':''}" data-n="plasti">Plasti</button><button type="button" class="${S.nac==='pot'?'on':''}" data-n="pot">Pot paketa</button></div>`;
  function plastiHtml(){const B=barve(S.pl);
    return`${gumbi()}<div class="pgch" role="group" aria-label="Prikaz"><button type="button" class="chip${S.ip?' on':''}" data-v="ip" aria-pressed="${S.ip}">Naslovi IP</button><button type="button" class="chip${S.ip6?' on':''}" data-v="ip6" aria-pressed="${S.ip6}">IPv6</button><button type="button" class="chip${S.tab?' on':''}" data-v="tab" aria-pressed="${S.tab}">Tabela VLAN</button></div>
     <p class="pgna">Kje se kaj uporablja <button type="button" class="ghost" data-a="brez"${S.pl.length?'':' disabled'}>Počisti</button></p>
     <div class="pgch" role="group" aria-label="Plasti">${PLASTI.map(p=>`<button type="button" class="chip${S.pl.includes(p.id)?' on':''}" data-p="${p.id}" aria-pressed="${S.pl.includes(p.id)}"${B[p.id]?` style="--c:var(--ob${B[p.id]})"`:''}>${esc(p.ime)}</button>`).join('')}</div>
     ${S.pl.length?S.pl.slice().reverse().map(id=>{const p=PL(id),M=osnova();return`<article class="pgo" style="--c:var(--ob${B[id]})"><h2>${esc(p.ime)}</h2><p><b>Kje:</b> ${krep(p.kje(M))}</p><p><b>Zakaj:</b> ${krep(p.zakaj(M))}</p></article>`}).join(''):'<p class="note">Izberi eno ali več plasti. Na sliki se obarva, kje tečejo, tu pa piše, zakaj ravno tam.</p>'}
     <p class="note">Klikni napravo za vse njene vmesnike in naslove.</p>`}
  function napravaHtml(){const d=S.izb,M=N(),D=M.D[d],Kk=M.K[d],glava=`<p class="pgna"><button type="button" class="ghost" data-a="nazaj">← Nazaj</button></p><h2>${esc(d)}</h2>`,Lk=TT().links.filter(l=>!l.tu&&(l.a===d||l.b===d)),tabela=R=>`<div class="scroll"><table class="mini pgtb"><thead><tr><th>Vmesnik</th><th>Naslov</th><th>Povezano z</th></tr></thead><tbody>${R.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if(Kk&&d===IS)return`${glava}<p>${esc((DEV[d]||{}).role||'')}</p>${tabela(Lk.map(l=>[`do ${esc(l.a)}`,l.ib+'/30',`${esc(l.a)} ${l.la}<br>${l.ia}`]))}<p class="note">AS ${Object.values(M.net.bgp)[0].as}. Pozna javne naslove in blok, ki ga centrala oglaša po BGP. Zasebnih naslovov ne pozna.</p>`;
    if(Kk){const v=pcVlan(M,d),q=M.peer(d,Kk.p[0]),a=kIp(M,d),I=Object.keys(M.D).flatMap(e=>mrIfs(M.D[e],i=>i.ip&&vlO(i)&&a&&mrV(i.ip,a,i.l)).map(i=>({e,i})))[0],f=I&&hsrp(M,I.i)[0];
      return`${glava}<p>Računalnik v VLAN ${v} (${esc(M.D[q[0]].vlan.get(v)||'')}).</p><table class="mini pgtb"><tbody><tr><th>Naslov</th><td>${a||'–'}${I?'/'+I.i.l:''}${Kk.dhcp?' (DHCP)':''}</td></tr><tr><th>Prehod</th><td>${I?(f?f.G.ip+' (HSRP)':I.i.ip+' ('+esc(I.e)+')'):'–'}</td></tr><tr><th>Priključen na</th><td>${esc(q[0])} ${mrKr(q[1])}</td></tr></tbody></table><p class="lnav wrap"><button type="button" class="btn" data-a="od">Pokaži pot paketa od tu</button></p>`}
    // vzporedni kabli (EtherChannel) so v eni vrstici
    const vr=mrIfs(D,i=>i.ip||i.v6.length||Lk.some(l=>mrIf((l.a===d?l.x:l.y)[0])===i.n)).map(i=>{const l=Lk.find(l=>(l.a===d?l.x:l.y).some(x=>mrIf(x)===i.n)),ti=TT().links.find(t=>t.tu&&((t.a===d&&t.x[0]===i.n)||(t.b===d&&t.y[0]===i.n))),o2=l&&(l.a===d?l.b:l.a),z=l&&(l.a===d?l.y[l.x.findIndex(x=>mrIf(x)===i.n)]:l.x[l.y.findIndex(x=>mrIf(x)===i.n)]),h=hsrp(M,i);
      return[l&&l.n>1?(l.a===d?l.la:l.lb):mrKr(i.n),[i.ip?i.ip+'/'+i.l:'',...i.v6.map(([a,l])=>a.toLowerCase()+'/'+l),...h.map(f=>`HSRP ${f.G.ip}<br>${f.st===0?'aktiven':'rezerva'}`)].filter(Boolean).join('<br>')||(i.cg?(l&&l.n>1?'člani Po':'član Po')+i.cg:i.tr?'trunk':i.acc?'VLAN '+i.acc:'–'),
        l?`${esc(o2)}${z&&M.D[o2]?' '+(l.n>1?(l.a===d?l.lb:l.la):mrKr(mrIf(z))):''}`:ti?`${esc(ti.a===d?ti.b:ti.a)} (tunel)`:/^Port/.test(i.n)?`${i.pp?esc(i.pp[0]):'–'} (${i.cl.length}×)`:/^Loop/.test(i.n)?(i.n==='Loopback0'?'router-id':'LAN podružnice'):/^Vlan/.test(i.n)?esc(D.vlan.get(vlO(i))||''):i.tag?'VLAN '+i.tag:'–']});
    const pr=PLASTI.filter(p=>p.vr(M,d).length||obm().some(z=>p.p.includes(z.p)&&(z.N.includes(d)||z.L.some(i=>[TT().links[i].a,TT().links[i].b].includes(d))))),lab=((window.TRACKS||[]).find(t=>t.id==='t26')||{labs:[]}).labs.find(l=>l.dev.includes(d));
    return`${glava}<p>${esc((DEV[d]||{}).role||'')}</p>${tabela(vr)}<h3>Kaj na njej teče</h3><ul class="pgpr">${pr.map(p=>`<li><button type="button" class="chip" data-pp="${p.id}">${esc(p.ime)}</button> <span>${p.vr(M,d).map(esc).join(' · ')}</span></li>`).join('')}</ul>${lab?`<p class="lnav wrap"><a class="btn sec" href="#${lab.id}">Nastavi ${esc(d)}</a></p>`:''}`}
  function potHtml(){const V=VIR(),C=CILJ(),op=(L,x)=>[[L.filter(c=>!c.g),'Računalniki in omrežja'],[L.filter(c=>c.g),'Naprave']].filter(([z])=>z.length).map(([z,t])=>`<optgroup label="${t}">${z.map(c=>`<option value="${c.id}"${c.id===x?' selected':''}>${esc(c.ime)}</option>`).join('')}</optgroup>`).join(''),pv=TT().links.filter(l=>!l.tu),nap=Object.keys(osnova().D).concat(IS);
    return`${gumbi()}<div class="pgf"><label>Od <select data-s="vir">${op(V,S.vir)}</select></label><button type="button" class="ghost" data-a="obrni" title="Zamenjaj smer" aria-label="Zamenjaj smer"${V.some(v=>v.id===S.cilj)?'':' disabled'}>⇅</button><label>Do <select data-s="cilj">${op(C,S.cilj)}</select></label>
     <label>Kaj odpove <select data-s="odp"><option value="">nič, vse deluje</option><optgroup label="Povezava">${pv.map(l=>`<option value="${l.a}|${l.b}"${S.odp===l.a+'|'+l.b?' selected':''}>${esc(l.a)} – ${esc(l.b)}${l.n>1?` (vsi ${l.n} kabli)`:''}</option>`).join('')}</optgroup><optgroup label="Naprava">${nap.map(d=>`<option value="${d}"${S.odp===d?' selected':''}>${esc(d)}</option>`).join('')}</optgroup></select></label></div>
     <p class="note">Povezavo lahko prekineš tudi s klikom na sliki.</p>
     ${S.odp?`<article class="pgo bad"><h2>Kaj se spremeni</h2><ul>${spremembe(S.odp).map(x=>`<li>${krep(x)}</li>`).join('')}</ul></article>`:''}
     <p class="pgiz ${Z.ok?'ok':'x'}">${Z.ok?'✓ Paket pride na cilj in odgovor nazaj.':'✗ Povezava ne deluje.'}</p>
     <p class="lnav wrap pgg"><button type="button" class="ghost" data-a="prej">← Nazaj</button><button type="button" class="btn" data-a="nasl">Naprej →</button><button type="button" class="ghost" data-a="sam" aria-pressed="false">▶ Predvajaj</button></p>
     <ol class="pgk2">${Z.K.map((x,i)=>`<li data-k="${i}" class="${x.x?'x':x.ok?'ok':''}" tabindex="0"><b>${esc(x.d)}</b> <span>${esc(x.t)}</span><div><p>${krep(x.p)}</p>${x.g.length?`<dl>${x.g.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:''}</div></li>`).join('')}</ol>`}
  // ozek zaslon: slika je v okencu nad koraki, pomakne se k trenutni napravi
  const sredi=d=>{const k=sl.querySelector('svg').getBoundingClientRect().width/W,p=T(d);if(sl.scrollWidth>sl.clientWidth+4||sl.scrollHeight>sl.clientHeight+4)sl.scrollTo({left:p.x*k-sl.clientWidth/2,top:p.y*k-sl.clientHeight/2})},ozek=()=>matchMedia('(max-width:1100px)').matches;
  function korak(k,anim){S.k=Math.max(0,Math.min(Z.K.length-1,k));potSlika();paket(anim);sredi(Z.K[S.k].d);pan.querySelectorAll('[data-k]').forEach((li,i)=>{const on=i===S.k;li.classList.toggle('on',on);if(on)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');if(on&&pan.scrollHeight>pan.clientHeight+4){const a=li.getBoundingClientRect(),b=pan.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)pan.scrollTop+=a.top-b.top-b.height/3}});
    const g=pan.querySelector('[data-a="prej"]'),n=pan.querySelector('[data-a="nasl"]');if(g)g.disabled=!S.k;if(n)n.disabled=S.k===Z.K.length-1}
  const stoj=()=>{clearInterval(ura);ura=null;const b=pan.querySelector('[data-a="sam"]');if(b){b.textContent='▶ Predvajaj';b.setAttribute('aria-pressed','false')}};
  function vse(p){stoj();slika();const y=p?pan.scrollTop:0;pan.innerHTML=S.izb?napravaHtml():S.nac==='pot'?potHtml():plastiHtml();pan.scrollTop=y;if(S.nac==='pot')korak(S.k,false)}
  const fok=q=>{const e=pan.querySelector(q);if(e)e.focus({preventScroll:true})};
  main.addEventListener('click',e=>{const b=e.target.closest('button,[data-d],[data-l],[data-k]');if(!b||!main.contains(b))return;const D=b.dataset;
    if(D.n){S.nac=D.n;S.izb=null;S.k=0;vse();fok(`[data-n="${D.n}"]`);return}
    if(D.v){S[D.v]=!S[D.v];vse(1);fok(`[data-v="${D.v}"]`);return}
    if(D.p){S.pl=S.pl.includes(D.p)?S.pl.filter(x=>x!==D.p):S.pl.concat(D.p);vse(1);fok(`[data-p="${D.p}"]`);return}
    if(D.pp){S.nac='plasti';S.izb=null;S.pl=[D.pp];vse();fok(`[data-p="${D.pp}"]`);return}
    if(D.d){S.izb=S.izb===D.d?null:D.d;vse();fok('[data-a="nazaj"]');if(S.izb&&ozek())pan.scrollIntoView({block:'start'});return}
    if(D.l){if(S.nac!=='pot'||S.izb)return;S.odp=S.odp===D.l?'':D.l;S.k=0;vse(1);return}
    if(D.k){stoj();korak(+D.k,true);return}
    const a=D.a;if(a==='cel'){S.cel=!sek.classList.contains('cel');sek.classList.toggle('cel',S.cel);b.textContent=S.cel?'✕ Zapri':'⛶ Celozaslonsko'}
    if(a==='brez'){S.pl=[];vse();fok('[data-p]')}
    if(a==='nazaj'){const d=S.izb;S.izb=null;vse();const g=sl.querySelector(`[data-d="${d}"]`);if(g)g.focus({preventScroll:true});if(ozek())sek.scrollIntoView({block:'start'})}
    if(a==='od'){S.vir=S.izb;if(S.cilj===S.vir)S.cilj=NET;S.izb=null;S.nac='pot';S.k=0;vse()}
    if(a==='obrni'){[S.vir,S.cilj]=[S.cilj,S.vir];S.k=0;vse(1);fok('[data-a="obrni"]')}
    if(a==='prej'){stoj();korak(S.k-1,false)}if(a==='nasl'){stoj();korak(S.k+1,true)}
    if(a==='sam'){if(ura){stoj();return}if(S.k===Z.K.length-1)korak(0,false);b.textContent='⏸ Ustavi';b.setAttribute('aria-pressed','true');ura=setInterval(()=>{if(!main.isConnected||S.k>=Z.K.length-1){stoj();return}korak(S.k+1,true)},2600)}});
  main.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const b=e.target.closest('g[data-d],li[data-k]');if(b){e.preventDefault();b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}});
  const esk=e=>{if(!sek.isConnected){document.removeEventListener('keydown',esk);return}if(e.key==='Escape'&&sek.classList.contains('cel'))main.querySelector('[data-a="cel"]').click()};document.addEventListener('keydown',esk);
  main.addEventListener('change',e=>{const s=e.target.closest('[data-s]');if(!s)return;S[s.dataset.s]=s.value;if(S.vir===S.cilj)S.cilj=S.vir===NET?'PC-110':NET;S.k=0;vse(1);fok(`[data-s="${s.dataset.s}"]`)});
  S.izb=TT().nodes.some(n=>n.id===o.izb)?o.izb:null;S.cel=false;vse()}
/* ---------- slika ob kartici (igra) ---------- */
// protokol kartice iz njenih ukazov: na sliki je obarvano, kje teče. Vrednosti iz konfiguracije ob napravah ni (brezVr), izdale bi odgovor.
const KPL=[['redist',/^redistribute /],['bgp',/\bbgp\b/],['ospf',/\bospf\b|\bbfd\b/],['eigrp',/\beigrp\b/],['hsrp',/^standby |show standby/],['gre',/tunnel|crypto (ikev2|ipsec)/i],['nat',/\bip nat\b/],['dhcp',/\bdhcp\b|helper-address/],['ntp',/\bntp\b/],['po',/channel-group|port-channel|etherchannel/i],['stp',/spanning-tree (mst|mode|vlan)|show spanning-tree/],['vtp',/\bvtp\b/],['psec',/port-security/],['vlan',/switchport (trunk|access|mode)|^vlan \d/]];
const KSL=new Map(); // izrisane slike: enakih je veliko, izris traja desetinko sekunde
function karticaPl(U,dev){const p=KPL.find(([,r])=>U.some(u=>r.test(u)));return p&&obm().some(o=>PL(p[0]).p.includes(o.p)&&(o.N.includes(dev)||o.L.some(i=>[TT().links[i].a,TT().links[i].b].includes(dev))))?PL(p[0]):null}
// dev = naprava kartice (rdeča), U = njeni ukazi, cela = vsa topologija namesto naprave s sosedami
function kartSlika(dev,U,cela){const p=karticaPl(U,dev),tu=!!(p&&p.tu)||U.some(u=>/tunnel/i.test(u)),samo=new Set([dev]);TT().links.forEach(l=>{if((!l.tu||tu)&&(l.a===dev||l.b===dev))samo.add(l.a).add(l.b)});
  const kl=[dev,p&&p.id,tu,!!cela].join();if(!KSL.has(kl))KSL.set(kl,risi(osnova(),{ip:true,ip6:false,tab:!!cela,pl:p?[p.id]:[],odp:'',tu,izb:dev,brezVr:1,tih:1,samo:cela?null:samo}).svg);
  return{svg:KSL.get(kl),plast:p&&p.ime,tu}}

// topologija za izvoz v Packet Tracer: prazno = samo imena, kabli in računalniki, sicer s celo konfiguracijo
function izvoz(prazno){const N=osnova(),P=razporedi(N,{ip:true,ip6:false,tab:false,pl:[],odp:''}).P,n=N.net,nas=(v,ip)=>v.replace(/^Gi(?=\d)/,'G')+(ip?' .'+ip.split('.').pop():'');
  return{ime:'topologija-2027'+(prazno?'-prazna':''),T:{nodes:TT().nodes.map(d=>({id:d.id,t:d.t,x:P[d.id].x,y:P[d.id].y,sub:[]})),links:TT().links.map(l=>({a:l.a,b:l.b,la:nas(l.la,l.ia),lb:nas(l.lb,l.ib),n:l.n,mid:l.mid||'',dash:!!l.tu}))},
    X:{N:{...n,naprave:prazno?[]:n.naprave},K:Object.fromEntries(n.naprave.map(d=>[d.id,d.L])),prazno,naslov:'Topologija 2027'+(prazno?' (brez konfiguracije)':'')}}}
window.PREGLED={izvoz,kartSlika,view,risi,razporedi,sled,mrezaBrez,osnova,spremembe,topo:TT,obm,PLASTI,VIR,CILJ,naslov};
})();
