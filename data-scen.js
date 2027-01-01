/* Scenariji: vaja ene teme na vsakič novi, naključni topologiji.
   Scenarij: {id, name, desc, gen(p)} -> {topo, tasks, note}
   p = window.SCEN_P(rnd, addr): pick, int, shuffle, pickN; p.addr = vključi naloge naslavljanja vmesnikov.
   topo: {w, h, nodes:[{id, t:'r'|'l3'|'sw'|'pc'|'srv'|'cloud', x, y, sub:[vrstice]}], links:[{a, b, la, lb, mid, n, w, dash, side, ms}], zones, legend:[[glava], [vrstica] …]}
   side (±1) obrne stran oznak vmesnikov, ms (±1) stran oznake omrežja (privzeto nasproti vmesnikom).
   task: {dev, title, req, steps}; korak: [poziv, naloga, odgovor ali [odgovori], namig].
   Navodila (req) ne povedo naslovov – te razbereš s slike ali iz tabele naslovov (TOPO_TAB, privzeto). Namig (besedilo koraka) pove natančno vrednost. */
(function(){
const R=(d,m)=>d+(!m?'#':m[0]==='!'?'('+m.slice(1)+')#':'('+(m==='c'?'config':'config-'+m)+')#');

/* ---------- naslovi ---------- */
const n2ip=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255].join('.');
const ip2n=s=>s.split('.').reduce((a,b)=>a*256+(+b),0);
const MASK=p=>n2ip(p===0?0:(0xffffffff<<(32-p))>>>0);
const WILD=p=>n2ip(p===32?0:(0xffffffff>>>p));
// omrežje: host(i) = i-ti naslov, last = zadnji uporaben
const Net=(base,p)=>({base,p,addr:n2ip(base),mask:MASK(p),wild:WILD(p),cidr:n2ip(base)+'/'+p,host:i=>n2ip(base+i),hostN:i=>base+i,size:2**(32-p),last:n2ip(base+2**(32-p)-2),lastN:base+2**(32-p)-2});
const oct=ip=>'.'+ip.split('.')[3];
const SH=i=>i.replace(/^GigabitEthernet/,'G').replace(/^FastEthernet/,'Fa').replace(/^Loopback/,'Lo').replace(/^Tunnel/,'Tu').replace(/^Port-channel/,'Po').replace(/^Vlan/,'VLAN ');

window.SCEN_P=(rnd,addr)=>{const P={rnd,addr:addr!==false,
  int:(a,b)=>a+Math.floor(rnd()*(b-a+1)),
  pick:a=>a[Math.floor(rnd()*a.length)],
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  pickN:(a,n)=>P.shuffle(a).slice(0,n)};return P};

// načrt naslovov: povezave in LAN-i iz različnih blokov, vsak scenarij drugačen
function plan(p){
  const fam=p.shuffle(['10','172','192']),X=p.int(0,254),Y=p.int(16,31),used=new Set();
  const pre=f=>f==='10'?'10.'+X:f==='172'?'172.'+Y:'192.168';
  const third=()=>{let t;do t=p.int(1,250);while(used.has(t));used.add(t);return t};
  const seq=p.int(0,1),lt=third();let lk=p.int(0,40);
  const lo=p.int(0,2),loX=p.int(1,250);
  return{
    link:()=>seq?Net(ip2n(`${pre(fam[0])}.${lt}.0`)+4*(lk++),30):Net(ip2n(`${pre(fam[0])}.${third()}.${4*p.int(0,63)}`),30),
    lan:pr=>{pr=pr||p.pick([24,24,24,25,26,27,28]);const sz=2**(32-pr),off=pr>24?sz*p.int(0,256/sz-1):0;return Net(ip2n(`${pre(fam[1])}.${third()}.0`)+off,pr)},
    // dva zaporedna LAN-a /24, ki ju pokrije en povzetek /23 (blok, ki ga povezave in ostali LAN-i ne uporabljajo)
    par:()=>{let t;do t=2*p.int(1,124);while(used.has(t)||used.has(t+1));used.add(t);used.add(t+1);const n=Net(ip2n(`${pre(fam[2])}.${t}.0`),24);return[n,Net(n.base+256,24)]},
    lo:i=>lo===0?`${i}.${i}.${i}.${i}`:lo===1?`10.255.${loX}.${i}`:`192.0.2.${i}`,
    gwLast:p.int(0,3)===0, // prehod je zadnji uporaben naslov namesto prvega
  };
}
const gwOf=(P,n)=>P.gwLast?n.last:n.host(1);
const pcOf=(P,n)=>P.gwLast?n.host(1):n.host(Math.min(10,n.size-3));

/* ---------- imena in vmesniki ---------- */
const CITY=['LJ','MB','CE','KP','NM','KR','NG','MS','PO','VE','PT','SG','JE','TR'];
function names(p,n,kind){const st=p.int(0,2),c=p.pickN(CITY,n);
  if(st===0)return c.map((_,i)=>(kind==='R'?'R':'S')+(i+1));
  if(st===1)return c.map(x=>(kind==='R'?'R-':'SW-')+x);
  return c.map(x=>(kind==='R'?'RTR-':'ASW-')+x);}
const RMOD=[['GigabitEthernet0/0/0','GigabitEthernet0/0/1','GigabitEthernet0/0/2'],['GigabitEthernet0/0','GigabitEthernet0/1','GigabitEthernet0/2'],['GigabitEthernet0/0/0','GigabitEthernet0/0/1','GigabitEthernet0/1/0','GigabitEthernet0/1/1']];
// p.pt (Packet Tracer): samo modela z vmesniki, ki jih PT ima brez modulov (ISR4331 G0/0/0–2, 2911 G0/0–2)
const rports=p=>p.shuffle(p.pick(p.pt?RMOD.slice(0,2):RMOD));
// stikalo: dostopna vrata in uplinki
const SMOD=[{acc:n=>'FastEthernet0/'+n,nAcc:24,up:['GigabitEthernet0/1','GigabitEthernet0/2'],rng:(a,b)=>`FastEthernet0/${a}-${b}`,pre:'FastEthernet0/'},
            {acc:n=>'GigabitEthernet1/0/'+n,nAcc:20,up:['GigabitEthernet1/0/23','GigabitEthernet1/0/24'],rng:(a,b)=>`GigabitEthernet1/0/${a}-${b}`,pre:'GigabitEthernet1/0/'}];
const VNAMES=['Prodaja','Racunovodstvo','Razvoj','Gosti','Uprava','IT','Proizvodnja','Marketing','Kadrovska','Skladisce'];
// L3/dostopno stikalo z več kot dvema povezavama navzgor
const UP4=[23,24,21,22].map(n=>'GigabitEthernet1/0/'+n);
function vlans(p,n){const ids=p.pickN([10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,200,210,220,300,310],n).sort((a,b)=>a-b),nm=p.pickN(VNAMES,n);return ids.map((id,i)=>({id,name:nm[i]}))}

// usmerjan EtherChannel (tema etherchannel): vrata morajo biti usmerjana, še preden gredo v skupino, naslov IP ima Port-channel
function ecL3(p){
  const P=plan(p),pis=window.SCEN_LIB.pis,D=p.int(0,1)?['DSW-1','DSW-2']:p.pickN(CITY,2).map(c=>'DSW-'+c),n=p.int(2,4),g=p.int(1,21),lk=P.link(),X=[p.int(1,9),p.int(10,18)],pas=p.int(0,1)===1,M=['active',pas?'passive':'active'],rg=i=>`GigabitEthernet1/0/${X[i]}-${X[i]+n-1}`,T=[],lb=i=>`G1/0/${X[i]}–${X[i]+n-1}`;
  const topo={w:680,h:300,razp:1,nodes:D.map((d,i)=>({id:d,t:'l3',x:i?520:160,y:140})),links:[{a:D[0],b:D[1],n,la:lb(0),lb:lb(1),mid:'Po'+g+' · usmerjan'}],legend:[['Podatki','Vrednost'],['Omrežje na Port-channel'+g,lk.cidr],...D.map((d,i)=>[`Naslov ${d}`,lk.host(i+1)])],tab:D.map((d,i)=>({dev:d,rows:[['Po'+g,lk.host(i+1)+'/30',D[1-i]]]}))};
  D.forEach((d,i)=>T.push({dev:d,title:'EtherChannel na '+d,req:`Na ${d} združi vse povezave proti ${D[1-i]} v EtherChannel ${g} z LACP; ${pas?i?'to stikalo naj na pogajanje samo odgovarja':'to stikalo naj pogajanje začne':'obe strani naj pogajanje začneta'}. Povezava ne prenaša VLAN-ov, ampak je usmerjana: skupina naj ima naslov IP iz tabele.`,
    steps:pis(d).o('if-range',`Odpri ${SH(rg(i))}.`,'interface range '+rg(i)).s('Spremeni vrata v usmerjana.','no switchport').s(`Dodaj v skupino ${g}, način ${M[i]}.`,`channel-group ${g} mode ${M[i]}`).if('Port-channel'+g).s(`Nastavi naslov ${lk.host(i+1)}/30.`,`ip address ${lk.host(i+1)} ${lk.mask}`).L}));
  T.push({dev:D[0],title:'Preveri',req:`Na ${D[0]} se vrni v privilegirani način, prikaži povzetek EtherChannel skupin in pinguj ${D[1]}.`,steps:[[R(D[0],'c'),'Vrni se v privilegirani način.','end'],[R(D[0]),'Prikaži povzetek EtherChannel.','show etherchannel summary'],[R(D[0]),`Pinguj ${lk.host(2)}.`,'ping '+lk.host(2)]]});
  return{topo,tasks:T,hard:NVD('EC',`Vzporedne povezave med ${D[0]} in ${D[1]} združi v eno usmerjano (**EtherChannel ${g}**)`,`Uporabi LACP, ${pas?`${D[0]} naj pogajanje začne, ${D[1]} samo odgovarja`:'pogajanje naj začneta obe strani'}.`,'Povezava ne prenaša VLAN-ov: skupina ima naslov IP iz tabele.'),note:'Vrata so na sliki, naslova skupine v tabeli.'}}

/* ---------- navodila za Izpit in Ekstremno, zapisana kot na poli 2024 ---------- */
// out.hard = vrstice »KLJUČ|uvod|zahteva|zahteva …« (NVD); KLJUČ določa razdelek (NAV_R), **x** = poudarek.
// »KLJUČ|+|zahteva« doda zahtevo k točki z istim ključem (dodatki v data-dopol.js). V prikaz jih sestavi window.NAVODILA.
const NVD=(k,...z)=>[k,...z.filter(Boolean)].join('|'),NVV=(...L)=>L.filter(Boolean).join('\n');
/* ---------- skupni gradniki nalog ---------- */
// naslovi vmesnikov: [[vmesnik, ip, Net]]; Loopback ne potrebuje no shutdown
function ifSteps(dev,ifs,first){
  const S=[];ifs.forEach(([i,ip,n],k)=>{
    S.push([R(dev,k||first?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`]);
    S.push([R(dev,'if'),`Nastavi naslov ${ip}/${n.p}.`,`ip address ${ip} ${n.mask}`]);
    if(!/^Loopback/.test(i))S.push([R(dev,'if'),'Prižgi vmesnik.','no shutdown'])});
  return S;
}
const addrTask=(dev,ifs)=>({dev,title:'Naslovi vmesnikov',req:`Na ${dev} nastavi IP naslove na vmesnikih ${ifs.map(x=>SH(x[0])).join(', ')}, kot kaže slika, in prižgi fizične vmesnike.`,steps:ifSteps(dev,ifs)});
const lbl=(i,ip)=>SH(i)+(ip?' '+oct(ip):'');
const NOADDR='Naslovi vmesnikov so že nastavljeni.';
// BFD povsod, kjer je OSPF: L = [[naprava, [vmesniki proti usmerjevalnikom]]]; Packet Tracer BFD ne podpira
function bfdDel(p,L,cmd='ip ospf bfd',pr='OSPF'){
  if(p.pt)return{T:[],hard:'',show:()=>[]};
  const[t,m]=p.pick([[300,3],[500,3],[250,4]]),v=`pošiljanje in sprejem vsakih ${t} ms, večkratnik ${m}`;
  return{hard:`Na povezavah med usmerjevalniki naj ${pr} izpad zazna z BFD (${v}).`,show:d=>[[R(d),'Prikaži sosede BFD.','show bfd neighbors']],
    T:L.map(([d,I])=>({dev:d,title:'BFD na '+d,req:`Na ${d} na ${I.length>1?'povezavah':'povezavi'} proti ${I.length>1?'sosednjim usmerjevalnikom':'sosednjemu usmerjevalniku'} (${I.map(SH).join(', ')}) vklopi BFD: ${v}. Uporabi ga za ${pr} na ${I.length>1?'teh vmesnikih':'tem vmesniku'}.`,
      steps:I.flatMap((i,k)=>[[R(d,k?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),`Nastavi BFD: ${t} ms, ${t} ms, večkratnik ${m}.`,`bfd interval ${t} min_rx ${t} multiplier ${m}`],[R(d,'if'),`Uporabi BFD za ${pr}.`,cmd]])}))}}

/* ---------- oblika omrežja: iz grafa usmerjevalnikov naredi naprave, povezave, vmesnike in naslove ----------
   O = {w, h, r:[[x, y, stran vrstic]], e:[[i, j]], lan:[[i, x, y]], isp:[[i, x, y]], seg:[x, y, [i …]], u}
   r = usmerjevalniki, e = povezave med njimi, lan = PC na usmerjevalniku i, isp = ponudnik, seg = skupno stikalo več usmerjevalnikov, u = kako pogosto se oblika izžreba (privzeto 2).
   Oblika mora biti omrežje, kakršno obstaja (centrala in podružnice, obroč, dvojno vezana podružnica …), in naj spremeni razmislek: kje je privzeta pot, kateri vmesnik je pasiven, katere poti manjkajo.
   Oznake povezav postavi razpOznake v app.js (topo.razp). Test raznolikosti: test/oblike.test.js. */
const stopnja=(O,i)=>O.e.filter(e=>e[0]===i||e[1]===i).length+[...(O.lan||[]),...(O.isp||[])].filter(x=>x[0]===i).length+(O.seg&&O.seg[2].includes(i)?1:0);
// v Packet Tracerju ima usmerjevalnik tri vmesnike brez modulov
const oblika=(p,L)=>p.pick(L.filter(O=>!p.pt||O.r.every((_,i)=>stopnja(O,i)<4)).flatMap(O=>Array(O.u||2).fill(O)));
const OZ=ip=>ip.includes(':')?' ::'+ip.split('::')[1]:' '+oct(ip);
function omr(p,P,O,imena){
  const rs=imena||names(p,O.r.length,'R'),pp=rs.map((_,i)=>stopnja(O,i)>3?p.shuffle(RMOD[2]):rports(p)),k=rs.map(()=>0),D=rs.map((d,i)=>({d,i,ifs:[]})),links=[];
  const nodes=rs.map((d,i)=>({id:d,t:'r',x:O.r[i][0],y:O.r[i][1],sub:[],subPos:O.r[i][2]||'t'}));
  // vmesnik: {i, ip, n: omrežje, k: 'r' | 'lan' | 'isp', so: [sosedje], gw: {sosed: njegov naslov}}
  const vm=(i,ip,n,vr)=>{const f={i:pp[i][k[i]++],ip,n,k:vr,so:[],gw:{}};D[i].ifs.push(f);return f},sosed=(f,j,g)=>{f.so.push(j);f.gw[j]=g.ip};
  const E=O.e.map(([i,j])=>{const n=P.link(),a=vm(i,n.host(1),n,'r'),b=vm(j,n.host(2),n,'r');sosed(a,j,b);sosed(b,i,a);links.push({a:rs[i],b:rs[j],la:SH(a.i)+OZ(a.ip),lb:SH(b.i)+OZ(b.ip),mid:n.cidr});return{i,j,n,a,b}});
  let seg=null;if(O.seg){const[x,y,S]=O.seg,n=P.lan(p.pick([28,29])),F=S.map((i,q)=>vm(i,n.host(q+1),n,'r'));F.forEach((f,q)=>F.forEach((g,z)=>{if(z!==q)sosed(f,S[z],g)}));nodes.push({id:'SW',t:'sw',x,y});
    S.forEach((i,q)=>links.push({a:rs[i],b:'SW',la:SH(F[q].i)+OZ(F[q].ip),...(q?{}:{mid:n.cidr})}));seg={n,S,F}}
  const isp=(O.isp||[]).map(([i,x,y],q)=>{const n=P.link(),f=vm(i,n.host(2),n,'isp'),id=O.isp.length>1?'ISP-'+(q+1):'ISP';nodes.push({id,t:'cloud',x,y});links.push({a:rs[i],b:id,la:SH(f.i)+OZ(f.ip),lb:oct(n.host(1)),mid:n.cidr,w:1});return{i,f,n,id,ip:n.host(1)}});
  const lan=(O.lan||[]).map(([i,x,y],q)=>{const n=P.lan(),f=vm(i,P.v6?n.host(1):gwOf(P,n),n,'lan'),id='PC-'+'ABCDE'[q],ip=P.v6?'SLAAC':pcOf(P,n),L={a:rs[i],b:id,la:SH(f.i)+OZ(f.ip),mid:n.cidr};nodes.push({id,t:'pc',x,y,sub:[ip]});links.push(L);return{i,f,n,id,ip,L}});
  // prvi skok od usmerjevalnika i do vseh drugih (najmanj skokov): {j: {f: vmesnik, ip: naslov soseda, j: sosed, r: razdalja}}
  const skoki=i=>{const S={},Q=[];D[i].ifs.forEach(f=>f.so.forEach(j=>{if(!S[j]){S[j]={f,ip:f.gw[j],j,r:1};Q.push(j)}}));while(Q.length){const v=Q.shift();D[v].ifs.forEach(f=>f.so.forEach(j=>{if(j!==i&&!S[j]){S[j]={...S[v],r:S[v].r+1};Q.push(j)}}))}return S};
  const nets=[...lan.map(l=>({n:l.n,o:[l.i],l})),...E.map(e=>({n:e.n,o:[e.i,e.j]})),...(seg?[{n:seg.n,o:seg.S}]:[])];
  const G={O,rs,D,E,lan,isp,seg,skoki,nets,sos:i=>[...new Set(D[i].ifs.flatMap(f=>f.so))],
    // omrežja, ki se jih usmerjevalnik i ne dotika: [{n, h: prvi skok}]
    daljna:i=>{const S=skoki(i);return nets.filter(x=>!x.o.includes(i)).map(x=>({...x,h:x.o.map(j=>S[j]).sort((a,b)=>a.r-b.r)[0]}))},
    topo:x=>({w:O.w,h:O.h,razp:1,nodes,links,...x}),nodes,links};
  return G}
// okvir okoli danih naprav (območje, AS)
const okvir=(N,label,d=62)=>{const x0=Math.min(...N.map(n=>n.x-(n.subPos==='l'&&n.sub.length?155:d))),x1=Math.max(...N.map(n=>n.x+(n.subPos==='r'&&n.sub.length?155:d))),y0=Math.min(...N.map(n=>n.y))-80,y1=Math.max(...N.map(n=>n.y+(n.subPos==='b'?66:52)));return{x:Math.max(8,x0),y:Math.max(8,y0),w:x1-Math.max(8,x0),h:y1-Math.max(8,y0),label}};
// najbližji usmerjevalnik z največ sosedi je dober za preverjanje
const sredi=G=>G.D.map(x=>x.i).sort((a,b)=>G.sos(b).length-G.sos(a).length||(a===1?-1:b===1?1:a-b))[0];
const inn=(a,b='in')=>a.length>1?a.slice(0,-1).join(', ')+' '+b+' '+a[a.length-1]:a[0]||'';
const adrIf=(G,i)=>G.D[i].ifs.map(f=>[f.i,f.ip,f.n]);
/* pogoste razporeditve usmerjevalnikov (koordinate); teme jim dodajo LAN-e in ponudnika */
const GR={
  tri:{w:760,h:510,r:[[380,110,'t'],[225,285,'l'],[535,285,'r']],e:[[0,1],[0,2],[1,2]]},
  vrsta:{w:860,h:370,r:[[150,130,'t'],[430,130,'t'],[710,130,'t']],e:[[0,1],[1,2]]},
  zvezda:{w:860,h:540,r:[[430,110,'t'],[150,310,'l'],[430,310,'r'],[710,310,'r']],e:[[0,1],[0,2],[0,3]]},
  kvadrat:{w:780,h:520,r:[[250,115,'t'],[560,115,'t'],[560,295,'r'],[250,295,'l']],e:[[0,1],[1,2],[2,3],[3,0]]},
  segment:{w:860,h:470,r:[[430,105,'t'],[150,250,'t'],[710,250,'t']],e:[],seg:[430,250,[0,1,2]]},
  // dve centrali (0, 1): podružnica 2 je vezana na obe, podružnica 3 samo na drugo
  dveC:{w:800,h:520,r:[[250,115,'t'],[570,115,'t'],[250,295,'l'],[570,295,'r']],e:[[0,1],[0,2],[1,2],[1,3]]}};
// poti v verigi: povezave prej, statične poti in privzeta pot za IPv4 ali IPv6; def = usmerjevalniki brez ponudnika, ki imajo samo privzeto pot
function poti(G,i,def){const isp=G.isp[0],S=G.skoki(i),pr=isp?(isp.i===i?{ip:isp.ip,f:isp.f,d:isp.id}:{...S[isp.i],d:G.rs[S[isp.i].j]}):def.includes(i)?{...S[G.sos(i)[0]],d:G.rs[G.sos(i)[0]]}:null;
  return{pr,L:G.daljna(i).filter(x=>!pr||pr.j!==x.h.j)}}

/* ---------- lokacije, povezane s tuneli prek ponudnika (GRE, IPsec) ---------- */
/* centrala H (0) in ena ali dve podružnici; L = lokacije: {d, wan:{i, ip, gw, n}, lan:[{i, ip, n, pc}], cilj: omrežja lokacije}, X = tuneli [{n, tu, k: podružnica, ip:[H, podružnica]}]
   not = notranji usmerjevalnik za centralo: {d, f, g (vmesnika skupne povezave), n, lan} */
function vpn(p,P,opis){
  // lan: s = računalnik in strežnik za stikalom, 2 = dva LAN-a, n = LAN je za notranjim usmerjevalnikom
  const S=[{w:860,h:430,r:[[285,120],[575,120]],isp:[[430,330]],pc:[[[72,120]],[[788,120]]],u:4},
    {w:880,h:560,r:[[440,120],[170,310],[710,310]],isp:[[440,350]],pc:[[[790,95]],[[170,480]],[[710,480]]],u:3},
    {w:860,h:430,r:[[285,120],[575,120]],isp:[[285,330],[575,330]],pc:[[[72,120]],[[788,120]]],nept:1,u:3},
    {w:940,h:430,r:[[370,120],[655,120]],isp:[[512,330]],sw:[190,120],pc:[[[90,290],[270,290]],[[868,120]]]},
    {w:860,h:430,r:[[285,170],[575,170]],isp:[[430,355]],pc:[[[72,80],[72,280]],[[788,170]]],u:3},
    {w:940,h:430,r:[[370,120],[655,120]],isp:[[512,330]],not:[120,120],pc:[[[120,290]],[[868,120]]],u:3}];
  const O=p.pick(S.filter(o=>!p.pt||!o.nept).flatMap(o=>Array(o.u||2).fill(o))),n=O.r.length,rs=names(p,n+(O.not?1:0),'R'),pubB=p.pick(['203.0.113','198.51.100']),t0=p.int(0,9-n),tb=`172.${p.int(16,31)}.${p.int(0,255)}`,t4=p.int(0,60),dvaI=O.isp.length>1,nodes=[],links=[];
  const pc=(id,[x,y],ip,t='pc')=>nodes.push({id,t,x,y,sub:[ip]}),ime=(i,q,m)=>'PC-'+(i?n>2?'B'+i:'B':'H')+(m>1?q+1:'');
  const L=O.r.map(([x,y],i)=>{const pp=rports(p),w=Net(ip2n(`${pubB}.${4*p.int(20*i,20*i+19)}`),30);nodes.push({id:rs[i],t:'r',x,y});return{d:rs[i],pp,wan:{i:pp[0],ip:w.host(2),gw:w.host(1),n:w,isp:dvaI?'ISP-'+(i+1):'ISP'},lan:[]}});
  const X=L.slice(1).map((b,q)=>{const t=Net(ip2n(`${tb}.${4*(t4+q)}`),30);return{n:t,tu:'Tunnel'+(t0+q),k:q+1,ip:[t.host(1),t.host(2)]}});
  X.forEach(x=>links.push({a:rs[0],b:rs[x.k],la:lbl(x.tu,x.ip[0]),lb:lbl(x.tu,x.ip[1]),mid:`${x.n.cidr} (${opis})`,dash:1}));
  O.isp.forEach(([x,y],q)=>nodes.push({id:dvaI?'ISP-'+(q+1):'ISP',t:dvaI?'cloud':'r',x,y}));L.forEach(l=>links.push({a:l.d,b:l.wan.isp,la:lbl(l.wan.i,l.wan.ip),lb:oct(l.wan.gw),mid:l.wan.n.cidr,w:1}));if(dvaI)links.push({a:'ISP-1',b:'ISP-2',mid:'internet',w:1});
  let not=null;
  L.forEach((l,i)=>{const Q=O.pc[i],lan=(d,f)=>{const m=P.lan();return{i:f,ip:gwOf(P,m),n:m,d}};
    if(!i&&O.not){const pc_=rports(p),k=P.link(),d=rs[n];nodes.push({id:d,t:'r',x:O.not[0],y:O.not[1]});links.push({a:l.d,b:d,la:lbl(l.pp[1],k.host(1)),lb:lbl(pc_[0],k.host(2)),mid:k.cidr});const m=lan(d,pc_[1]);not={d,f:l.pp[1],fip:k.host(1),g:pc_[0],gip:k.host(2),n:k,lan:m};pc('PC-H',Q[0],pcOf(P,m.n));links.push({a:d,b:'PC-H',la:lbl(m.i,m.ip),mid:m.n.cidr});l.cilj=[m.n];return}
    if(!i&&O.sw){const m=lan(l.d,l.pp[1]);l.lan.push(m);nodes.push({id:'SW',t:'sw',x:O.sw[0],y:O.sw[1]});links.push({a:l.d,b:'SW',la:lbl(m.i,m.ip),mid:m.n.cidr});pc('PC-H',Q[0],pcOf(P,m.n));pc('SRV-H',Q[1],P.gwLast?m.n.host(2):n2ip(m.n.lastN),'srv');links.push({a:'SW',b:'PC-H'},{a:'SW',b:'SRV-H'})}
    else Q.forEach((xy,q)=>{const m=lan(l.d,l.pp[1+q]),id=ime(i,q,Q.length);l.lan.push(m);pc(id,xy,pcOf(P,m.n));links.push({a:l.d,b:id,la:lbl(m.i,m.ip),mid:m.n.cidr})});
    l.cilj=l.lan.map(m=>m.n)});
  const addr=L.map((l,i)=>addrTask(l.d,[[l.wan.i,l.wan.ip,l.wan.n],...l.lan.map(m=>[m.i,m.ip,m.n]),...(!i&&not?[[not.f,not.fip,not.n]]:[])]));if(not)addr.push(addrTask(not.d,[[not.g,not.gip,not.n],[not.lan.i,not.lan.ip,not.lan.n]]));
  // tuneli lokacije i: {tu, moj, drugi (naslov v tunelu), cilj (javni naslov druge strani), d, za: omrežja, ki so za tunelom}
  const tun=i=>X.filter(x=>!i||x.k===i).map(x=>{const s=i?0:x.k;return{tu:x.tu,n:x.n,moj:x.ip[i?1:0],drugi:x.ip[i?0:1],cilj:L[s].wan.ip,d:L[s].d,za:i?L.filter((_,j)=>j!==i).flatMap(l=>l.cilj):L[s].cilj}});
  // notranji usmerjevalnik: privzeta pot proti centrali, centrala pa mora poznati njegov LAN
  const notT=not?[{dev:not.d,title:'Privzeta pot na '+not.d,req:`${not.d} je za centralo ${rs[0]}: nastavi mu samo privzeto pot proti ${rs[0]}.`,steps:[[R(not.d,'c'),`Privzeta pot prek ${not.fip}.`,`ip route 0.0.0.0 0.0.0.0 ${not.fip}`]]},
    {dev:rs[0],title:'Poti na '+rs[0],req:`LAN centrale je za usmerjevalnikom ${not.d}: na ${rs[0]} nastavi statično pot do njega (naslov naslednjega skoka).`,steps:[[R(rs[0],'c'),`Pot do ${not.lan.n.cidr} prek ${not.d} (${not.gip}).`,`ip route ${not.lan.n.addr} ${not.lan.n.mask} ${not.gip}`]]}]:[];
  return{L,X,tun,not,notT,addr,H:rs[0],vec:n>2,pod:rs.slice(1,n),topo:{w:O.w,h:O.h,razp:1,nodes,links}}}

// gradniki za splet več tem (data-mix.js)
// naloge TFTP, skupne vsem trem generatorjem: kopija konfiguracije (arhiv in takoj), naprava kot strežnik, prenos z nje
const tftpN=p=>{const n=p.pick([60,720,1440]),a=p.pick([10,20,30]),f=p.pick(['zacetna.cfg','osnova.cfg','stikala.cfg']),pis=window.SCEN_LIB.pis;return{n,a,f,
  // i = vmesnik, ki je izvor prometa; ip, ime = strežnik na sliki
  kop:(d,i,ip,ime)=>({dev:d,title:'Kopija konfiguracije na '+d,req:`Na ${d} za izvor prometa TFTP določi ${SH(i)}. Konfiguracijo samodejno arhiviraj na strežnik ${ime} v datoteko z imenom naprave: ob vsakem shranjevanju in vsakih ${n} minut. Nato jo takoj kopiraj še v datoteko ${d}.cfg na istem strežniku.`,
    steps:pis(d).s(`Izvor prometa TFTP je ${SH(i)}.`,'ip tftp source-interface '+i).o('archive','Odpri nastavitve arhiva.','archive').s(`Shranjuj na ${ime}, ime datoteke je ime naprave.`,`path tftp://${ip}/$h`).s('Arhiviraj ob vsakem shranjevanju.','write-memory').s(`Arhiviraj vsakih ${n} minut.`,'time-period '+n).x(`Kopiraj konfiguracijo v ${d}.cfg.`,`copy running-config tftp://${ip}/${d}.cfg`).L}),
  // N = omrežje, ki sme do datoteke; kdo = kako mu rečejo navodila
  srv:(d,N,kdo)=>({dev:d,title:'Strežnik TFTP na '+d,req:`Na ${d} prek TFTP ponudi datoteko ${f} iz pomnilnika bootflash. Dostop s standardnim ACL ${a} dovoli samo ${kdo}.`,
    steps:pis(d).s(`V ACL ${a} dovoli omrežje.`,`access-list ${a} permit ${N.addr} ${N.wild}`).s(`Ponudi datoteko ${f} prek TFTP, dostop omeji z ACL ${a}.`,[`tftp-server bootflash:${f} ${a}`,`tftp-server flash:${f} ${a}`]).L}),
  pre:(d,ip,s)=>({dev:d,title:'Prenos datoteke na '+d,req:`Na ${d} prenesi datoteko ${f} s strežnika TFTP na ${s} v pomnilnik flash. Vir in cilj podaj v enem ukazu.`,steps:pis(d).x(`Prenesi ${f} z naprave ${s}.`,[`copy tftp://${ip}/${f} flash:`,`copy tftp://${ip}/${f} flash:${f}`,`copy tftp://${ip}/${f} bootflash:`,`copy tftp://${ip}/${f} bootflash:${f}`]).L}),
  hard:(ime,L,d,kdo,c)=>NVD('TFTP','Konfiguracije naprav varno shranjuj na strežnik **TFTP**',`Strežnik je ${ime}. Nanj samodejno arhiviraj konfiguracijo ${inn(L.map(x=>`${x[0]} (izvor ${SH(x[1])})`))}.`,`Arhiviraj v datoteko z imenom naprave, ob vsakem shranjevanju in vsakih ${n} minut.`,'Kopiraj vsako od teh konfiguracij takoj še v datoteko z imenom naprave in končnico cfg.',`${d} naj prek TFTP ponuja datoteko ${f} iz bootflash; s standardnim ACL ${a} jo dovoli samo ${kdo}.`,c&&`Datoteko ${f} prenesi z ${d} v flash na ${c}.`)}};

window.SCEN_LIB={tftpN,NVD,NVV,R,n2ip,ip2n,Net,SH,lbl,names,vlans,RMOD,ifSteps,bfdDel,okvir,inn};

// delitev tem na izbiri scenarijev: [id, ime, opis, teme]; vsaka tema je v natanko eni skupini (test)
window.SCEN_PODR=[['routing','Routing','usmerjevalniki',['static','ospf','ospfarea','ospfstub','eigrp','redist','bgp','gre','ipsec','nat','acl','dhcp','ipv6']],
 ['switching','Switching','stikala',['vlan','vtpmst','etherchannel','stp','l2sec']],
 ['oboje','Routing in switching','skupne teme',['intervlan','hsrp','mgmt','tftp']]];
window.SCENS=[

/* ---------- statično usmerjanje ---------- */
{id:'static',name:'Statične poti',desc:'Veriga, centrala s podružnicami, trikotnik z rezervno potjo ali izhod v internet: poti do oddaljenih omrežij in privzeta pot.',gen:p=>{
  // def = krajni usmerjevalniki (samo privzeta pot), rez = [a, c, b]: pot od a do LAN-a za c ima rezervo prek b
  const S=[{...GR.vrsta,lan:[[0,150,290],[2,710,290]],def:[2],u:3},
    {w:850,h:520,r:[[150,100],[430,100],[430,280],[710,280]],e:[[0,1],[1,2],[2,3]],lan:[[0,150,260],[3,710,440]],def:[3],u:3},
    {w:930,h:350,r:[[120,100],[370,100],[370,270],[640,270],[640,100]],e:[[0,1],[1,2],[2,3],[3,4]],lan:[[0,120,260],[4,850,100]],def:[4]},
    {...GR.zvezda,lan:[[1,150,460],[2,430,460],[3,710,460]],def:[1,2,3],u:3},
    {...GR.tri,lan:[[0,100,110],[1,225,440],[2,535,440]],def:[],rez:[0,2,1],u:3},
    {...GR.vrsta,h:420,r:[[430,190,'t'],[150,190,'t'],[710,190,'t']],e:[[0,1],[0,2]],lan:[[1,150,345],[2,710,345]],isp:[[0,430,50]],def:[],u:3},
    {w:960,h:370,r:[[320,130],[590,130],[850,130]],e:[[0,1],[1,2]],lan:[[1,590,290],[2,850,290]],isp:[[0,90,130]],def:[]},
    {...GR.segment,lan:[[0,710,90],[1,150,400],[2,710,400]],def:[]}];
  const P=plan(p),viaIf0=p.int(0,2)===0,ad=p.pick([5,10,50,200]),O=oblika(p,S),G=omr(p,P,O),rs=G.rs,viaIf=viaIf0&&!O.seg,isp=G.isp[0];
  const how=viaIf?'z izhodnim vmesnikom':'z naslovom naslednjega skoka',pot=(d,n,h,a)=>[R(d,'c'),`${a?'Rezervna pot':'Pot'} do ${n.cidr} prek ${viaIf?SH(h.f.i):rs[h.j]+' ('+h.ip+')'}${a?`, razdalja ${a}`:''}.`,`ip route ${n.addr} ${n.mask} ${viaIf?h.f.i:h.ip}${a?' '+a:''}`];
  const T=[],kr=[];if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,adrIf(G,i))));
  let prva=!p.addr;const uv=()=>{const x=prva?NOADDR+' ':'';prva=false;return x};
  rs.forEach((d,i)=>{const{pr,L}=poti(G,i,O.def);if(pr&&!L.length)kr.push(d);
    if(L.length)T.push({dev:d,title:'Poti na '+d,req:`${uv()}Na ${d} nastavi statične poti (${how}) do vseh ${pr?`omrežij, do katerih ne vodi privzeta pot proti ${pr.d}`:'omrežij, ki niso neposredno povezana'}.`,steps:L.map(x=>pot(d,x.n,x.h))});
    if(pr)T.push({dev:d,title:'Privzeta pot na '+d,req:`${uv()}${L.length||pr.d==='ISP'?`Na ${d} nastavi privzeto pot proti ${pr.d}`:`${d} je krajni usmerjevalnik: nastavi mu samo privzeto pot proti ${pr.d}`} (z naslovom naslednjega skoka).`,steps:[[R(d,'c'),`Privzeta pot prek ${pr.ip}.`,`ip route 0.0.0.0 0.0.0.0 ${pr.ip}`]]})});
  let hr='';if(O.rez){const[a,c,b]=O.rez,l=G.lan.find(x=>x.i===c),h=G.skoki(a)[b];hr=`Če pade povezava ${rs[a]}–${rs[c]}, naj ${rs[a]} do LAN-a za ${rs[c]} uporabi rezervno pot prek ${rs[b]} (administrativna razdalja ${ad}).`;
    T.push({dev:rs[a],title:'Rezervna pot na '+rs[a],req:`Na ${rs[a]} dodaj še rezervno pot do LAN-a za ${rs[c]} (${l.id}) prek ${rs[b]}, ${how}. Administrativna razdalja naj bo ${ad}, da se uporabi šele, ko glavna pot izgine.`,steps:[pot(rs[a],l.n,h,ad)]})}
  const A=rs[G.lan[0].i],cilj=G.lan[G.lan.length-1];
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način, prikaži statične poti in preveri povezljivost do ${cilj.id}.`,steps:[
    [R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži statične poti.','show ip route static'],[R(A),`Pinguj ${cilj.id} (${cilj.ip}).`,`ping ${cilj.ip}`]]});
  return{topo:G.topo(),tasks:T,hard:NVD('STAT',`Zagotovi povezljivost med ${inn(G.lan.map(l=>l.id))} s **statičnimi potmi**`,`Poti nastavi ${how}.`,isp&&`Izhod v internet je na ${rs[isp.i]}: ves neznan promet pošlji s privzetimi potmi proti ISP.`,isp?'Ostalih poti nastavi le toliko, kolikor je treba.':kr.length&&`Na ${inn(kr)} nastavi samo privzeto pot (${kr.length>1?'krajni usmerjevalniki':'krajni usmerjevalnik'}).`,hr)};
}},

/* ---------- OSPF ---------- */
{id:'ospf',name:'OSPF',desc:'Trikotnik, centrala s podružnicami, obroč, skupno stikalo ali dve centrali: Loopback0, LAN-i in izhod v internet.',gen:p=>{
  // usmerjevalnik 0 ima izhod v internet; str = [a, c, b]: promet od a do c naj gre raje prek b
  const S=[{...GR.tri,h:590,r:[[380,195,'r'],[225,370,'l'],[535,370,'r']],lan:[[1,225,520],[2,535,520]],isp:[[0,380,50]],str:[0,2,1],u:3},
    {...GR.vrsta,w:940,r:[[320,130,'t'],[580,130,'t'],[840,130,'t']],lan:[[1,580,290],[2,840,290]],isp:[[0,90,130]],u:3},
    {...GR.vrsta,h:420,r:[[430,200,'b'],[150,200,'t'],[710,200,'t']],e:[[0,1],[0,2]],lan:[[1,150,350],[2,710,350]],isp:[[0,430,50]],u:3},
    {...GR.zvezda,h:610,r:[[430,195,'r'],[150,390,'l'],[430,390,'r'],[710,390,'r']],lan:[[1,150,540],[2,430,540],[3,710,540]],isp:[[0,430,50]]},
    {...GR.kvadrat,w:870,r:[[340,115,'t'],[650,115,'t'],[650,295,'r'],[340,295,'l']],lan:[[2,650,450],[3,340,450]],isp:[[0,85,115]],str:[0,3,1]},
    {...GR.segment,h:550,r:[[430,195,'r'],[150,335,'t'],[710,335,'t']],seg:[430,335,[0,1,2]],lan:[[1,150,485],[2,710,485]],isp:[[0,430,50]],u:3},
    {...GR.dveC,w:890,r:[[340,115,'t'],[660,115,'t'],[340,295,'l'],[660,295,'r']],lan:[[2,340,450],[3,660,450]],isp:[[0,85,115]],str:[0,2,1]}];
  const P=plan(p),pid=p.pick([1,1,10,100,7,55]),multi=p.int(0,1)===1,ar1=p.pick([1,10]),G=omr(p,P,oblika(p,S)),rs=G.rs,O=G.O;
  const lo=rs.map((_,i)=>P.lo(i+1)),ar=l=>multi?ar1+G.lan.indexOf(l):0,A=rs[0],isp=G.isp[0],oz=G.nodes.slice(0,rs.length);
  oz.forEach((n,i)=>{n.sub=/[tb]/.test(n.subPos)?['Lo0 '+lo[i]+'/32']:['Lo0',lo[i]+'/32']});if(multi)G.lan.forEach(l=>{l.L.mid+=' · area '+ar(l)});
  const topo=G.topo({zones:[okvir(oz,'OSPF '+(multi?'area 0':'area 0 (vse)'))]});
  const net=(d,n,ifip,a)=>[R(d,'router'),`Oglašuj ${n.cidr} v area ${a}.`,[`network ${n.addr} ${n.wild} area ${a}`,`network ${ifip} 0.0.0.0 area ${a}`]];
  const T=[];if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,[...adrIf(G,i),['Loopback0',lo[i],Net(ip2n(lo[i]),32)]])));
  rs.forEach((d,i)=>{const F=G.D[i].ifs,L=G.lan.filter(l=>l.i===i);
    T.push({dev:d,title:'OSPF na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} zaženi OSPF proces ${pid}, router-id nastavi na naslov Loopback0 in z natančnimi nadomestnimi maskami oglašuj vsa omrežja ${d}-ja v pravilnem območju.${i===isp.i?' Povezave proti ISP ne oglašuj, namesto tega v OSPF razširi privzeto pot.':''}${L.length?' Vmesnik proti LAN naj ne pošilja OSPF paketov.':''}`,steps:[
      [R(d,'c'),`Zaženi OSPF proces ${pid}.`,`router ospf ${pid}`],[R(d,'router'),`Nastavi router-id ${lo[i]}.`,`router-id ${lo[i]}`],[R(d,'router'),`Oglašuj Loopback0 (${lo[i]}/32) v area 0.`,`network ${lo[i]} 0.0.0.0 area 0`],
      ...F.filter(f=>f.k==='r').map(f=>net(d,f.n,f.ip,0)),...L.map(l=>net(d,l.n,l.f.ip,ar(l))),...L.map(l=>[R(d,'router'),`Nastavi ${SH(l.f.i)} kot pasiven.`,`passive-interface ${l.f.i}`]),...(i===isp.i?[[R(d,'router'),'Razširi privzeto pot v OSPF.','default-information originate']]:[])]});
    if(i===isp.i)T.push({dev:d,title:'Privzeta pot na '+d,req:`Na ${d} nastavi privzeto pot proti ISP.`,steps:[[R(d,'c'),`Privzeta pot prek ${isp.ip}.`,`ip route 0.0.0.0 0.0.0.0 ${isp.ip}`]]})});
  // točka-točka mora biti na obeh straneh povezave; strošek ima smisel samo tam, kjer je še druga pot
  const x=p.int(0,1),B=rs[sredi(G)];let hx='';
  if(O.str&&x){const[a,c,b]=O.str,f=G.D[a].ifs.find(y=>y.so.includes(c)),v=p.pick([50,100,200]);hx=`Promet od ${rs[a]} do ${rs[c]} naj raje teče prek ${rs[b]} (strošek OSPF ${v} na povezavi ${rs[a]}–${rs[c]}).`;
    T.push({dev:rs[a],title:'Strošek povezave',req:`Na ${rs[a]} nastavi strošek OSPF ${v} na povezavi proti ${rs[c]}, da promet do ${rs[c]} raje teče prek ${rs[b]}.`,steps:[[R(rs[a],'c'),`Odpri ${SH(f.i)}.`,`interface ${f.i}`],[R(rs[a],'if'),`Nastavi strošek ${v}.`,`ip ospf cost ${v}`]]})}
  else if(G.E.length){const e=p.pick(G.E);hx=`Povezava ${rs[e.i]}–${rs[e.j]} naj bo točka-točka (brez volitev DR/BDR).`;
    [[e.i,e.a,e.j],[e.j,e.b,e.i]].forEach(([i,f,j])=>T.push({dev:rs[i],title:'Točka-točka',req:`Na ${rs[i]} nastavi povezavo proti ${rs[j]} kot točka-točka (brez volitev DR/BDR).`,steps:[[R(rs[i],'c'),`Odpri ${SH(f.i)}.`,`interface ${f.i}`],[R(rs[i],'if'),'Nastavi tip točka-točka.','ip ospf network point-to-point']]}))}
  const bf=bfdDel(p,rs.map((d,i)=>[d,G.D[i].ifs.filter(f=>f.k==='r').map(f=>f.i)]));T.push(...bf.T);
  T.push({dev:B,title:'Preveri',req:`Na ${B} se vrni v privilegirani način, prikaži OSPF sosede in OSPF poti${bf.hard?', nato še sosede BFD':''}.`,steps:[
    [R(B,'c'),'Vrni se v privilegirani način.','end'],[R(B),'Prikaži OSPF sosede.','show ip ospf neighbor'],[R(B),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(B)]});
  return{topo,tasks:T,hard:NVD('OSPF',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **OSPF** med ${inn(rs)}`,`Uporabi proces ${pid}, router-id naj bo Loopback0.`,'Oglašuj vsa omrežja s slike, vsako v območju, ki je na sliki.',`Na ${A} nastavi privzeto pot proti ISP in jo razširi v OSPF. Povezave proti ISP ne oglašuj.`,'Prepreči pošiljanje paketov OSPF v LAN-e.',hx,bf.hard)};
}},

/* ---------- EIGRP ---------- */
{id:'eigrp',name:'EIGRP',desc:'Klasični ali imenovani EIGRP na trikotniku, vrsti, obroču, zvezdi ali z dvema centralama, nadomestne maske in pasivni LAN.',gen:p=>{
  const S=[{...GR.tri,h:450,r:[[380,110,'t'],[225,285,'l'],[535,285,'r']],lan:[[1,225,425],[2,535,425]],h:500,u:3},
    {...GR.vrsta,lan:[[0,150,290],[2,710,290]],u:3},
    {...GR.kvadrat,lan:[[2,560,450],[3,250,450]]},
    {...GR.zvezda,lan:[[1,150,460],[2,430,460],[3,710,460]]},
    {...GR.segment,lan:[[0,710,90],[1,150,400],[2,710,400]],u:3},
    {...GR.dveC,lan:[[2,250,450],[3,570,450]]}];
  const P=plan(p),as=p.pick([10,100,1,50,77,200]),named=(p.int(0,2)===0)===!!p.pt,nm=p.pick(['WAN','PODJETJE','SKILLS','CORE']),G=omr(p,P,oblika(p,S)),rs=G.rs,lo=rs.map((_,i)=>P.lo(i+1)),oz=G.nodes.slice(0,rs.length);
  oz.forEach((n,i)=>{n.sub=n.subPos==='t'?['Lo0 '+lo[i]+'/32']:['Lo0',lo[i]+'/32']});
  const topo=G.topo({zones:[okvir(oz,'EIGRP AS '+as)]}),T=[];
  if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,[...adrIf(G,i),['Loopback0',lo[i],Net(ip2n(lo[i]),32)]])));
  rs.forEach((d,i)=>{const m=named?'router-af':'router',Z=[],lan=G.lan.filter(l=>l.i===i);
    if(named)Z.push([R(d,'c'),`Zaženi EIGRP z imenom ${nm}.`,`router eigrp ${nm}`],[R(d,'router'),`Odpri address-family IPv4 z AS ${as}.`,`address-family ipv4 unicast autonomous-system ${as}`]);
    else Z.push([R(d,'c'),`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`]);
    Z.push([R(d,m),`Nastavi router-id ${lo[i]}.`,`eigrp router-id ${lo[i]}`]);
    if(!named)Z.push([R(d,m),'Izklopi samodejno povzemanje.','no auto-summary']);
    G.D[i].ifs.forEach(f=>Z.push([R(d,m),`Oglašuj ${f.n.cidr}.`,[`network ${f.n.addr} ${f.n.wild}`,`network ${f.ip} 0.0.0.0`]]));
    Z.push([R(d,m),`Oglašuj Loopback0 ${lo[i]}/32.`,`network ${lo[i]} 0.0.0.0`]);
    lan.forEach(l=>{if(named)Z.push([R(d,m),`Odpri nastavitve ${SH(l.f.i)}.`,`af-interface ${l.f.i}`],[R(d,'router-af-interface'),'Nastavi ga kot pasivnega.','passive-interface']);
      else Z.push([R(d,m),`Nastavi ${SH(l.f.i)} kot pasiven.`,`passive-interface ${l.f.i}`])});
    T.push({dev:d,title:'EIGRP na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} zaženi ${named?`imenovani EIGRP ${nm} za IPv4 in AS ${as}`:`klasični EIGRP z AS ${as}`}, router-id nastavi na naslov Loopback0${named?'':', izklopi samodejno povzemanje'} in z nadomestnimi maskami oglašuj vsa omrežja ${d}-ja (tudi Loopback0).${lan.length?' Proti LAN naj se ne vzpostavljajo sosedstva.':''}`,steps:Z})});
  const B=rs[sredi(G)];
  T.push({dev:B,title:'Preveri',req:`Na ${B} se vrni v privilegirani način, prikaži EIGRP sosede in EIGRP poti.`,steps:[
    [R(B,'c'),'Vrni se v privilegirani način.','end'],[R(B),'Prikaži EIGRP sosede.','show ip eigrp neighbors'],[R(B),'Prikaži EIGRP poti.','show ip route eigrp']]});
  return{topo,tasks:T,hard:NVD('EIGRP',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **EIGRP** med ${inn(rs)}`,named?`Uporabi imenovani način: proces ${nm}, AS ${as}.`:`Uporabi klasični način: AS ${as}, brez samodejnega povzemanja.`,'Router-id naj bo Loopback0.','Oglašuj vsa omrežja s slike in Loopback0.','Prepreči pošiljanje paketov EIGRP v LAN-e.')};
}},

/* ---------- BGP ---------- */
// seja je vedno med robnim usmerjevalnikom in ponudnikom (javna povezava); oglaša se samo javni blok, zasebna omrežja nikoli (kot pri RTR-HQ-01/02)
{id:'bgp',name:'BGP',desc:'eBGP med robnim usmerjevalnikom in ponudnikom (eden ali dva ponudnika, eno ali več podjetij); oglašuje se samo javni blok podjetja.',gen:p=>{
  // rob = [x, y, stran vrstic, podjetje, [ponudniki]]; d = polovična širina okvirjev; pc = [x, y] na robnem usmerjevalniku; sw = skupen LAN obeh robnih usmerjevalnikov
  const S=[{w:800,h:490,isp:[[400,60,'r']],rob:[[210,230,'l',0,[0]],[590,230,'r',0,[0]]],sw:[400,340],pc:[[-1,400,430]],u:3}, // eno podjetje, dva usmerjevalnika, isti ponudnik (kot v topologiji 2027)
    {w:820,h:420,isp:[[410,150,'t']],rob:[[135,150,'t',0,[0]],[685,150,'t',1,[0]]],pc:[[0,135,320],[1,685,320]],u:3}, // dve podjetji
    {w:720,h:460,isp:[[265,60,'l'],[455,60,'r']],rob:[[360,235,'r',0,[0,1]]],pc:[[0,360,398]],d:[155],nept:1,u:3}, // en usmerjevalnik, dva ponudnika
    {w:800,h:490,isp:[[210,60,'l'],[590,60,'r']],rob:[[210,230,'l',0,[0]],[590,230,'r',0,[1]]],sw:[400,340],pc:[[-1,400,430]],nept:1,u:3}, // vsak usmerjevalnik ima svojega ponudnika
    {w:760,h:430,isp:[[380,60,'r']],rob:[[380,220,'r',0,[0]]],pc:[[0,170,330],[0,590,330]]}, // en usmerjevalnik z dvema LAN-oma
    {w:980,h:470,isp:[[490,60,'r']],rob:[[175,225,'l',0,[0]],[490,225,'l',1,[0]],[805,225,'r',2,[0]]],pc:[[0,175,385],[1,490,385],[2,805,385]],d:[62,112,62]}, // tri podjetja pri istem ponudniku
    {w:900,h:460,isp:[[265,60,'l'],[520,60,'r']],rob:[[340,235,'l',0,[0,1]],[720,235,'r',1,[1]]],pc:[[0,340,395],[1,720,395]],d:[185,62],nept:1}]; // podjetje z dvema ponudnikoma in drugo z enim
  const P=plan(p),[pu,po]=p.shuffle(['203.0.113','198.51.100']),as0=p.int(65001,65099),asI=p.pickN([64496,64500,64510,3356],2),desc=p.int(0,1)===1,O=p.pick(S.filter(o=>!p.pt||!o.nept).flatMap(o=>Array(o.u||2).fill(o)));
  const rs=names(p,O.rob.length,'R'),pp=rs.map(()=>rports(p)),pi=rports(p),A=rs[0],dvaI=O.isp.length>1,I=O.isp.map((_,q)=>dvaI?'ISP-'+(q+1):'ISP'),np=Math.max(...O.rob.map(r=>r[3]))+1,vecP=np>1,L32=Net(0,32);
  const as=Array.from({length:np},(_,q)=>as0+100*q+(q?p.int(1,50):0)),blok=as.map((_,q)=>Net(ip2n(`${po}.${8*p.int(10*q,10*q+9)}`),29)),lo=Object.fromEntries([...rs.map((d,i)=>[d,P.lo(i+1)]),['ISP',P.lo(9)]]),ls=d=>['Lo0 '+lo[d]+'/32'],k=rs.map(()=>0);
  const nodes=[...O.isp.map(([x,y,s],q)=>({id:I[q],t:p.pt?'r':'cloud',x,y,sub:p.pt?['AS '+asI[q],...ls('ISP')]:['AS '+asI[q]],subPos:s})),...rs.map((d,i)=>({id:d,t:'r',x:O.rob[i][0],y:O.rob[i][1],sub:ls(d),subPos:O.rob[i][2]}))],links=[];
  // W = seje: [vmesnik, moj naslov, naslov ponudnika, omrežje, AS ponudnika, ponudnik]
  let w=0;const E=rs.map((d,i)=>({d,i,f:O.rob[i][3],lan:[],W:O.rob[i][4].map(q=>{const n=Net(ip2n(`${pu}.${4*p.int(20*w,20*w+19)}`),30),f=pp[i][k[i]++],e=[f,n.host(2),n.host(1),n,asI[q],I[q],w];links.push({a:d,b:I[q],la:lbl(f,e[1]),lb:p.pt?lbl(pi[w],e[2]):oct(e[2]),mid:n.cidr,w:1});w++;return e})}));
  if(O.sw){const n=P.lan(24),g=P.gwLast?[n.last,n2ip(n.lastN-1)]:[n.host(1),n.host(2)],[,x,y]=O.pc[0];nodes.push({id:'SW',t:'sw',x:O.sw[0],y:O.sw[1]},{id:'PC',t:'pc',x,y,sub:[pcOf(P,n)],subPos:'r'});
    E.forEach((e,i)=>{const f=pp[i][k[i]++];e.lan.push([f,g[i],n]);links.push({a:e.d,b:'SW',la:lbl(f,g[i]),...(i?{}:{mid:n.cidr})})});links.push({a:'SW',b:'PC'})}
  else O.pc.forEach(([i,x,y],q)=>{const n=P.lan(24),f=pp[i][k[i]++],id=O.pc.length>1?'PC-'+'ABC'[q]:'PC';E[i].lan.push([f,gwOf(P,n),n]);nodes.push({id,t:'pc',x,y,sub:[pcOf(P,n)],subPos:O.pc.length>1?'b':'r'});links.push({a:rs[i],b:id,la:lbl(f,gwOf(P,n)),mid:n.cidr})});
  const zones=as.map((a,q)=>{const D=rs.filter((_,i)=>O.rob[i][3]===q);return okvir(nodes.filter(n=>D.includes(n.id)||/^(pc|sw)$/.test(n.t)&&links.some(l=>l.b===n.id&&(D.includes(l.a)||l.a==='SW'))),'AS '+a,(O.d||[])[q])}); // značka AS mora imeti prostor ob povezavi do ponudnika
  const topo={w:O.w,h:O.h,razp:1,zones,nodes,links,legend:[['BGP','Vrednost'],...(vecP?rs.map((d,i)=>[d,`AS ${as[O.rob[i][3]]}, javni blok ${blok[O.rob[i][3]].cidr}`]):[['AS podjetja',String(as[0])],['Javni blok podjetja',blok[0].cidr]]),...(dvaI?I.map((d,q)=>[d,'AS '+asI[q]]):[['AS ponudnika',String(asI[0])]])]};
  const T=[];
  if(p.addr){E.forEach(e=>T.push(addrTask(e.d,[...e.W.map(x=>[x[0],x[1],x[3]]),...e.lan,['Loopback0',lo[e.d],L32]])));if(p.pt)T.push(addrTask('ISP',[...E.flatMap(e=>e.W.map(x=>[pi[x[6]],x[2],x[3]])),['Loopback0',lo.ISP,L32]]))}
  E.forEach(({d,f,W},i)=>{const b=blok[f];T.push({dev:d,title:'BGP na '+d,req:`${p.addr||i?'':NOADDR+' '}Na ${d} zaženi BGP v AS podjetja, router-id nastavi na Loopback0 in vzpostavi eBGP ${W.length>1?'seji z obema ponudnikoma':'sejo s ponudnikom'+(dvaI?' '+W[0][5]:'')}${desc?` (opis soseda ${W.map(e=>e[5]).join(', ')})`:''}. Oglašuj samo javni blok iz tabele: da bo v usmerjevalni tabeli, najprej dodaj zanj pot v prazno (Null0). Zasebnih omrežij in Loopback0 ne oglašuj.`,steps:[
    [R(d,'c'),`Dodaj pot v prazno za javni blok ${b.cidr}.`,`ip route ${b.addr} ${b.mask} Null0`],[R(d,'c'),`Zaženi BGP v AS ${as[f]}.`,`router bgp ${as[f]}`],[R(d,'router'),`Nastavi router-id ${lo[d]}.`,`bgp router-id ${lo[d]}`],
    ...W.flatMap(e=>[[R(d,'router'),`Dodaj soseda ${e[2]} v AS ${e[4]}.`,`neighbor ${e[2]} remote-as ${e[4]}`],...(desc?[[R(d,'router'),`Opiši soseda ${e[2]} kot ${e[5]}.`,`neighbor ${e[2]} description ${e[5]}`]]:[])]),
    [R(d,'router'),`Oglašuj javni blok ${b.cidr}.`,`network ${b.addr} mask ${b.mask}`]]})});
  // ponudnik je že nastavljen; samo v Packet Tracerju ga mora postaviti uporabnik (sicer seje ni)
  if(p.pt)T.push({dev:'ISP',title:'BGP na ponudniku',req:`Na ISP zaženi BGP v AS ponudnika, router-id nastavi na Loopback0, vzpostavi eBGP ${E.length>1?'seje z vsemi robnimi usmerjevalniki':'sejo z robnim usmerjevalnikom'} in oglašuj Loopback0 (predstavlja internet).`,steps:[[R('ISP','c'),`Zaženi BGP v AS ${asI[0]}.`,`router bgp ${asI[0]}`],[R('ISP','router'),`Nastavi router-id ${lo.ISP}.`,`bgp router-id ${lo.ISP}`],
    ...E.map(e=>[R('ISP','router'),`Dodaj soseda ${e.W[0][1]} v AS ${as[e.f]}.`,`neighbor ${e.W[0][1]} remote-as ${as[e.f]}`]),[R('ISP','router'),`Oglašuj ${lo.ISP}/32.`,`network ${lo.ISP} mask 255.255.255.255`]]});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način, prikaži povzetek BGP sosedov, tabelo BGP in BGP poti v usmerjevalni tabeli.`,steps:[
    [R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži povzetek BGP.','show ip bgp summary'],[R(A),'Prikaži tabelo BGP.','show ip bgp'],[R(A),'Prikaži BGP poti.','show ip route bgp']]});
  const kdo=E.map(e=>`${e.d} – ${inn(e.W.map(x=>x[5]))}`).join(', ');
  return{topo,tasks:T,...(p.pt?{}:{note:dvaI?'Ponudnika sta že nastavljena in po BGP pošiljata privzeto pot.':'Ponudnik je že nastavljen in po BGP pošilja privzeto pot.',bgpNets:['0.0.0.0/0']}),
   hard:NVD('BGP',`Zagotovi sosedstvo **eBGP** ${dvaI?`do ponudnikov (${kdo})`:`med ${rs.length>1?`robnimi usmerjevalniki ${inn(rs)}`:'robnim usmerjevalnikom '+A} in ponudnikom`}`,p.pt?'':dvaI?'Ponudnika sta že nastavljena.':'Ponudnik je že nastavljen.','Številke AS in javni blok vzemi iz tabele, router-id naj bo Loopback0.','Oglašuj samo javni blok (pot v Null0), zasebnih omrežij in Loopback0 ne.',desc&&`Soseda opiši z imenom ponudnika (${I.join(', ')}).`)};
}},

/* ---------- VLAN in trunk ---------- */
{id:'vlan',name:'VLAN-i in trunk',desc:'Dve, tri ali štiri stikala (vrsta, drevo z jedrom ali zvezda), računalniki v različnih VLAN-ih, trunk z native VLAN.',gen:p=>{
  // s = stikala [x, y, [x računalnikov]], e = trunki med njimi
  const S=[{w:640,h:420,y:330,s:[[180,120,[90,260]],[460,120,[380,550]]],e:[[0,1]]},
    {w:640,h:540,y:450,s:[[320,90,[]],[180,250,[90,260]],[460,250,[380,550]]],e:[[0,1],[0,2]]},
    {w:820,h:420,y:330,s:[[150,120,[70,230]],[410,120,[410]],[670,120,[590,750]]],e:[[0,1],[1,2]]}, // srednje stikalo prenaša promet drugih
    {w:860,h:540,y:450,s:[[430,90,[]],[150,250,[70,230]],[430,250,[430]],[710,250,[630,790]]],e:[[0,1],[0,2],[0,3]]},
    {w:760,h:420,y:330,s:[[190,120,[70,190,310]],[560,120,[450,560,670]]],e:[[0,1]]}];
  const V=vlans(p,p.int(2,3)),nat=p.pick([99,199,999,1000].filter(x=>!V.some(v=>v.id===x))),O=p.pick(S),M=O.s.length>3?SMOD[1]:p.pick(SMOD),sw=names(p,O.s.length,'S'),dv=O.s.length>2;
  const ports=k=>p.pickN(Array.from({length:M.nAcc},(_,i)=>i+1),k).sort((a,b)=>a-b),allowed=[...V.map(v=>v.id),nat].sort((a,b)=>a-b).join(','),up=sw.map((_,i)=>p.shuffle(O.s.length>3&&!i?UP4:M.up)),k=sw.map(()=>0);
  const all=sw.map((d,i)=>{const n=O.s[i][2].length;return{d,P:ports(n),vv:Array.from({length:n},()=>0).map((_,q)=>q),ups:[],sos:[]}});
  all.forEach(s=>{const z=[];while(z.length<s.P.length)z.push(...p.shuffle(V));s.vv=z.slice(0,s.P.length)});
  const nodes=sw.map((d,i)=>({id:d,t:'sw',x:O.s[i][0],y:O.s[i][1]})),links=O.e.map(([i,j])=>{const a=up[i][k[i]++],b=up[j][k[j]++];all[i].ups.push(a);all[j].ups.push(b);all[i].sos.push(sw[j]);all[j].sos.push(sw[i]);return{a:sw[i],b:sw[j],la:SH(a),lb:SH(b),mid:O.e.length>1?'trunk':'trunk · native '+nat}});
  let q=0;all.forEach((s,i)=>s.vv.forEach((v,z)=>{const id='PC'+(++q);nodes.push({id,t:'pc',x:O.s[i][2][z],y:O.y,sub:['VLAN '+v.id]});links.push({a:s.d,b:id,la:SH(M.acc(s.P[z]))})}));
  const topo={w:O.w,h:O.h,razp:1,nodes,links,legend:[['VLAN','Ime'],...V.map(v=>[String(v.id),v.name]),[String(nat),'NATIVE']]},T=[];
  all.forEach(({d,P:P_,vv,ups,sos})=>{
    T.push({dev:d,title:'VLAN-i na '+d,req:`Na ${d} ustvari vse VLAN-e iz tabele (tudi native) in jih poimenuj.`,steps:[...V,{id:nat,name:'NATIVE'}].flatMap((v,i)=>[
      [R(d,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(d,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])});
    if(P_.length)T.push({dev:d,title:'Dostopna vrata',req:`Na ${d} nastavi vrata proti ${P_.length>1?'računalnikom':'računalniku'} kot dostopna v VLAN-u, ki je na sliki pri računalniku.`,steps:P_.flatMap((n,i)=>[
      [R(d,i?'if':'c'),`Odpri ${SH(M.acc(n))}.`,`interface ${M.acc(n)}`],[R(d,'if'),'Nastavi vrata kot dostopna.','switchport mode access'],[R(d,'if'),`Dodeli vrata VLAN-u ${vv[i].id}.`,`switchport access vlan ${vv[i].id}`]])});
    T.push({dev:d,title:'Trunk',req:`Na ${d} nastavi ${ups.length>1?`povezave proti ${inn(sos)}`:`povezavo proti ${sos[0]}`} kot trunk z native VLAN-om s slike in dovoli samo VLAN-e iz tabele.`,steps:ups.flatMap((u,i)=>[
      [R(d,i?'if':'c'),`Odpri ${SH(u)}.`,`interface ${u}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk'],
      [R(d,'if'),`Nastavi native VLAN ${nat}.`,`switchport trunk native vlan ${nat}`],[R(d,'if'),`Dovoli VLAN-e ${allowed}.`,`switchport trunk allowed vlan ${allowed}`]])});
  });
  const S1=all.find(s=>s.P.length).d;
  T.push({dev:S1,title:'Preveri',req:`Na ${S1} se vrni v privilegirani način in prikaži povzetek VLAN-ov ter trunk povezave.`,steps:[
    [R(S1,'c'),'Vrni se v privilegirani način.','end'],[R(S1),'Prikaži povzetek VLAN-ov.','show vlan brief'],[R(S1),'Prikaži trunk povezave.','show interfaces trunk']]});
  return{topo,tasks:T,hard:NVD('VLAN',`Na ${dv?'vseh':'obeh'} stikalih nastavi **VLAN-e** in povezave med njimi`,'Ustvari VLAN-e iz tabele z imeni.','Vrata proti računalnikom nastavi kot dostopna v VLAN-u s slike.',`${dv?'Vse povezave med stikali':'Povezavo med stikaloma'} nastavi kot trunk z native VLAN-om ${nat}.`,'Na trunk povezavah dovoli samo VLAN-e iz tabele.')};
}},

/* ---------- usmerjanje med VLAN-i ---------- */
{id:'intervlan',name:'Usmerjanje med VLAN-i',desc:'Router-on-a-stick ali L3 stikalo s SVI vmesniki. VLAN-i, dostopna vrata in trunki so že nastavljeni, razen če izbereš še temo iz področja Switching.',gen:p=>{
  // roas + dve stikali: verižno za usmerjevalnikom; L3 + dve stikali: vsako na svojem trunku
  const P=plan(p),roas=p.int(0,1)===0,dve=p.int(0,1)===1,SS=names(p,2,'S').slice(0,dve?2:1),[Rn]=roas?names(p,1,'R'):[p.pick(['DSW-1','L3-SW','DSW-'+p.pick(CITY)])],M=p.pick(SMOD),V=vlans(p,3),S=SS[0];
  V.forEach(v=>{v.n=P.lan();v.gw=gwOf(P,v.n)});
  const rp=roas?[rports(p)[0]]:['GigabitEthernet1/0/1','GigabitEthernet1/0/2'].slice(0,SS.length),up=SS.map(()=>p.shuffle(M.up)),ver=dve&&roas;
  // računalniki: v prvem stikalu VLAN 1 in 2, v drugem 3 in še enkrat 1 (isti VLAN na dveh stikalih)
  const PC=dve?[[0,0],[0,1],[1,2],[1,0]]:[[0,0],[0,1],[0,2]],ports=SS.map(()=>p.pickN(Array.from({length:M.nAcc},(_,i)=>i+1),4).sort((a,b)=>a-b)),k=SS.map(()=>0),pc=PC.map(([s,v],i)=>({s,v:V[v],i:M.acc(ports[s][k[s]++]),id:'PC'+(i+1)}));
  const xs=dve?[200,620]:[320],ys=dve?240:230,xp=dve?[100,300,520,720]:[110,320,530],topo={w:dve?820:640,h:dve?490:470,razp:1,nodes:[{id:Rn,t:roas?'r':'l3',x:ver?200:dve?410:320,y:80},...SS.map((d,i)=>({id:d,t:'sw',x:xs[i],y:ys})),
    ...pc.map((c,i)=>({id:c.id,t:'pc',x:xp[i],y:dve?410:400,sub:['VLAN '+c.v.id,c.v.n.cidr]}))],
   links:[{a:Rn,b:S,la:SH(rp[0])+(roas?' (podvmesniki)':''),lb:SH(up[0][0]),mid:'trunk'},...(dve?[ver?{a:SS[0],b:SS[1],la:SH(up[0][1]),lb:SH(up[1][0]),mid:'trunk'}:{a:Rn,b:SS[1],la:SH(rp[1]),lb:SH(up[1][0]),mid:'trunk'}]:[]),...pc.map(c=>({a:SS[c.s],b:c.id,la:SH(c.i)}))],
   legend:[['VLAN','Ime','Omrežje','Prehod'],...V.map(v=>[String(v.id),v.name,v.n.cidr,oct(v.gw)])]};
  const T=[];
  if(roas)T.push({dev:Rn,title:'Router-on-a-stick',req:`Na ${Rn} prižgi fizični vmesnik proti stikalu in za vsak VLAN ustvari podvmesnik (številka = VLAN ID) z oznako 802.1Q in naslovom prehoda iz tabele.`,steps:[
    [R(Rn,'c'),`Odpri ${SH(rp[0])}.`,`interface ${rp[0]}`],[R(Rn,'if'),'Prižgi ga.','no shutdown'],
    ...V.flatMap(v=>[[R(Rn,v===V[0]?'if':'subif'),`Odpri podvmesnik .${v.id}.`,`interface ${rp[0]}.${v.id}`],[R(Rn,'subif'),`Nastavi oznako 802.1Q za VLAN ${v.id}.`,`encapsulation dot1Q ${v.id}`],[R(Rn,'subif'),`Nastavi naslov ${v.gw}/${v.n.p}.`,`ip address ${v.gw} ${v.n.mask}`]])]});
  else{
    T.push({dev:Rn,title:'VLAN-i in usmerjanje',req:`Na ${Rn} vklopi IPv4 usmerjanje in ustvari VLAN-e iz tabele z imeni.`,steps:[[R(Rn,'c'),'Vklopi IPv4 usmerjanje.','ip routing'],
      ...V.flatMap((v,i)=>[[R(Rn,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(Rn,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])]});
    T.push({dev:Rn,title:'SVI vmesniki',req:`Na ${Rn} za vsak VLAN ustvari SVI z naslovom prehoda iz tabele in ga prižgi.`,steps:V.flatMap((v,i)=>[
      [R(Rn,i?'if':'c'),`Odpri SVI za VLAN ${v.id}.`,`interface Vlan${v.id}`],[R(Rn,'if'),`Nastavi naslov ${v.gw}/${v.n.p}.`,`ip address ${v.gw} ${v.n.mask}`],[R(Rn,'if'),'Prižgi.','no shutdown']])});
    T.push({dev:Rn,title:'Trunk proti stikalu',req:`Na ${Rn} nastavi vrata ${rp.map((x,i)=>`${SH(x)} proti ${SS[i]}`).join(' in ')} kot trunk.`,steps:rp.flatMap((x,i)=>[[R(Rn,i?'if':'c'),`Odpri ${SH(x)}.`,`interface ${x}`],[R(Rn,'if'),'Nastavi trunk način.','switchport mode trunk']])});
  }
  SS.forEach((d,s)=>{const tr=ver&&!s?[[up[0][0],Rn],[up[0][1],SS[1]]]:[[up[s][0],ver?SS[0]:Rn]],C=pc.filter(c=>c.s===s);
    T.push({dev:d,title:'VLAN-i na '+d,req:`Na ${d} ustvari VLAN-e iz tabele z imeni.`,steps:V.flatMap((v,i)=>[[R(d,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(d,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])});
    T.push({dev:d,title:'Vrata na '+d,req:`Na ${d} nastavi ${tr.length>1?'povezavi':'povezavo'} proti ${inn(tr.map(x=>x[1]))} kot trunk, vrata proti računalnikom pa kot dostopna v pravih VLAN-ih.`,steps:[
      ...tr.flatMap(([i],q)=>[[R(d,q?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk']]),
      ...C.flatMap(c=>[[R(d,'if'),`Odpri ${SH(c.i)}.`,`interface ${c.i}`],[R(d,'if'),'Nastavi vrata kot dostopna.','switchport mode access'],[R(d,'if'),`Dodeli vrata VLAN-u ${c.v.id}.`,`switchport access vlan ${c.v.id}`]])]})});
  T.push({dev:Rn,title:'Preveri',req:`Na ${Rn} se vrni v privilegirani način in prikaži povzetek vmesnikov z naslovi.`,steps:[
    [R(Rn,'c'),'Vrni se v privilegirani način.','end'],[R(Rn),'Prikaži povzetek vmesnikov.','show ip interface brief']]});
  return{topo,tasks:T,hard:NVD('SVI','Med računalniki v različnih **VLAN-ih** zagotovi usmerjanje',`Usmerja naj ${Rn} (${roas?'router-on-a-stick, številka podvmesnika = VLAN ID':'stikalo L3 s SVI'}).`,'Privzete prehode vzemi iz tabele.','VLAN-e ustvari z imeni iz tabele, računalnike daj v VLAN-e s slike.',dve&&'Povezave med napravami nastavi kot trunk.')};
}},

/* ---------- EtherChannel ---------- */
// past: EtherChannel med stikaloma L3 brez VLAN-ov; vrata morajo biti usmerjana, naslov pa ima skupina
{id:'etherchannel',name:'EtherChannel',desc:'LACP, PAgP ali statično združevanje povezav med dvema ali več stikali in trunk na Port-channel.',gen:p=>{
  if(p.int(0,3)===0)return ecL3(p);
  // e = EtherChannel, t = navaden trunk (ena povezava)
  const O=[{w:640,h:300,s:[[150,140],[490,140]],e:[[0,1]]},{w:880,h:300,s:[[440,140],[120,140],[760,140]],e:[[0,1],[0,2]]},{w:700,h:430,s:[[350,90],[140,320],[560,320]],e:[[0,1],[0,2],[1,2]]},{w:700,h:430,s:[[140,110],[560,110],[350,320]],e:[[0,1]],t:[[0,2],[1,2]]}];
  const S0=names(p,3,'S'),M=p.pick(SMOD),n0=p.int(2,4),grp=p.int(1,21),proto=p.pick(['lacp','lacp2','pagp','on']),lb=p.int(0,1)===1,o=O[p.pick([0,0,1,1,2,3,3])],n=o.e.length>1?Math.min(n0,3):n0,sw=S0.slice(0,o.s.length);
  const MODE={lacp:['active','passive'],lacp2:['active','active'],pagp:['desirable','auto'],on:['on','on']}[proto],pname={lacp:'LACP',lacp2:'LACP',pagp:'PAgP',on:'brez protokola (statično)'}[proto];
  // vrata: vsaka skupina svoj obseg, da se ne prekrivajo
  const od=sw.map(()=>p.int(1,Math.floor((M.nAcc-2*n)/2))),kr=(i,q)=>od[i]+q*(n+p.int(0,1)),D=sw.map((d,i)=>({d,i,K:[],t:[]})),links=[];
  o.e.forEach(([a,b],q)=>{const g=grp+q,x=kr(a,D[a].K.length),y=kr(b,D[b].K.length);D[a].K.push({g,s:sw[b],m:MODE[0],r:M.rng(x,x+n-1)});D[b].K.push({g,s:sw[a],m:MODE[1],r:M.rng(y,y+n-1)});links.push({a:sw[a],b:sw[b],n,la:SH(M.pre)+x+'–'+(x+n-1),lb:SH(M.pre)+y+'–'+(y+n-1),mid:'Po'+g+' · trunk'})});
  (o.t||[]).forEach(([a,b])=>{const x=M.up[D[a].t.length],y=M.up[D[b].t.length];D[a].t.push([x,sw[b]]);D[b].t.push([y,sw[a]]);links.push({a:sw[a],b:sw[b],la:SH(x),lb:SH(y),mid:'trunk'})});
  const topo={w:o.w,h:o.h,razp:1,nodes:sw.map((d,i)=>({id:d,t:'sw',x:o.s[i][0],y:o.s[i][1]})),links},T=[],vec=o.e.length>1;
  const vl=m=>proto==='on'?'brez protokola za pogajanje (statično)':proto==='lacp2'?'z LACP, obe strani naj pogajanje začneta':`s protokolom ${pname}; ${m==='active'||m==='desirable'?'to stikalo naj pogajanje začne':'to stikalo naj na pogajanje samo odgovarja'}`;
  D.forEach(({d,K})=>{if(!K.length)return;
    T.push({dev:d,title:'EtherChannel na '+d,req:K.map(k=>`Na ${d} združi vse povezave proti ${k.s} v EtherChannel ${k.g} ${vl(k.m)}.`).join(' ')+` Nato nastavi ${K.map(k=>'Port-channel'+k.g).join(' in ')} kot trunk.`,steps:K.flatMap((k,q)=>[
      [R(d,q?'if':'c'),`Odpri ${SH(k.r)}.`,`interface range ${k.r}`],[R(d,'if-range'),`Dodaj v skupino ${k.g}, način ${k.m}.`,`channel-group ${k.g} mode ${k.m}`],
      [R(d,'if-range'),`Odpri Port-channel${k.g}.`,`interface Port-channel${k.g}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk']])})});
  D.forEach(({d,t})=>{if(t.length)T.push({dev:d,title:'Trunk',req:`Na ${d} nastavi ${t.length>1?'povezavi':'povezavo'} proti ${inn(t.map(x=>x[1]))} (${t.length>1?'vsaka je ena sama':'ena sama'}, brez združevanja) kot trunk.`,steps:t.flatMap(([i],q)=>[[R(d,q?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk']])})});
  const S1=sw[0];
  if(lb)T.push({dev:S1,title:'Porazdelitev prometa',req:`Na ${S1} nastavi porazdelitev prometa po EtherChannel povezavah glede na izvorni in ciljni IP naslov.`,steps:[[R(S1,'c'),'Nastavi porazdelitev po izvornem in ciljnem naslovu IP.','port-channel load-balance src-dst-ip']]});
  T.push({dev:S1,title:'Preveri',req:`Na ${S1} se vrni v privilegirani način in prikaži povzetek EtherChannel skupin.`,steps:[[R(S1,'c'),'Vrni se v privilegirani način.','end'],[R(S1),'Prikaži povzetek EtherChannel.','show etherchannel summary']]});
  const kdo=o.e.map(([a,b],q)=>`${vec||o.t?`${sw[a]}–${sw[b]}: `:''}EtherChannel ${grp+q}${proto==='lacp'||proto==='pagp'?`, ${sw[a]} začne pogajanje, ${sw[b]} samo odgovarja`:''}`).join('; ');
  return{topo,tasks:T,hard:NVD('EC',`Vzporedne povezave med ${vec?'stikali':'stikaloma'} združi v eno logično (${kdo})`,proto==='on'?'Združi jih statično, brez protokola.':`Uporabi protokol ${pname}${proto==='lacp2'?', pogajanje naj začneta obe strani':''}.`,`Vsak Port-channel${o.t?' in navadni povezavi proti '+sw[2]:''} nastavi kot trunk.`,lb&&`Na ${S1} porazdeli promet glede na izvorni in ciljni naslov IP.`),note:'Protokol in način sta v navodilu naloge, vrata so na sliki.'};
}},

/* ---------- STP ---------- */
{id:'stp',name:'STP (Rapid PVST+)',desc:'Trikotnik, obroč štirih stikal ali dve jedrni in dve dostopni stikali: vrh drevesa po VLAN-ih, PortFast in BPDU Guard.',gen:p=>{
  // rt = stikala, ki so lahko vrh; pc = [stikalo, x, y]
  const S=[{w:660,h:470,s:[[330,90,'t'],[190,270,'l'],[470,270,'r']],e:[[0,1],[0,2],[1,2]],pc:[[1,190,410],[2,470,410]]},
    {w:760,h:500,s:[[220,110,'l'],[540,110,'r'],[540,290,'r'],[220,290,'l']],e:[[0,1],[1,2],[2,3],[3,0]],pc:[[2,540,430],[3,220,430]]},
    {w:760,h:500,s:[[220,110,'l'],[540,110,'r'],[220,290,'l'],[540,290,'r']],e:[[0,1],[0,2],[0,3],[1,2],[1,3]],pc:[[2,220,430],[3,540,430]],rt:[0,1]}, // jedro in dostop: vrh je vedno v jedru
    {w:860,h:470,s:[[250,90,'t'],[130,270,'l'],[390,270,'b'],[670,270,'t']],e:[[0,1],[0,2],[1,2],[2,3]],pc:[[1,130,410],[3,670,410]],rt:[0,1,2]}]; // za trikotnikom visi še eno stikalo
  const O0=names(p,4,'S'),V=vlans(p,2),pri=p.int(0,1)===1,O=p.pick(S),M=O.e.length>4?SMOD[1]:p.pick(SMOD),sw=O0.slice(0,O.s.length),rt=p.pickN(O.rt||sw.map((_,i)=>i),2);
  const sub=i=>[rt[0]===i?`root VLAN ${V[0].id}`:'',rt[1]===i?`root VLAN ${V[1].id}`:''].filter(Boolean),st=i=>O.e.filter(e=>e.includes(i)).length,k=sw.map(()=>0),up=i=>st(i)>2?(M===SMOD[1]?UP4:[...M.up,M.acc(M.nAcc)])[k[i]++]:M.up[k[i]++];
  const topo={w:O.w,h:O.h,razp:1,nodes:[...sw.map((d,i)=>({id:d,t:'sw',x:O.s[i][0],y:O.s[i][1],sub:sub(i),subPos:O.s[i][2]})),...O.pc.map(([,x,y],q)=>({id:'PC'+(q+1),t:'pc',x,y,sub:['VLAN '+V[q].id]}))],
   links:O.e.map(([a,b])=>({a:sw[a],b:sw[b],la:SH(up(a)),lb:SH(up(b)),mid:'trunk'})),
   legend:[['VLAN','Ime','Vrh drevesa','Rezerva'],...V.map((v,q)=>[String(v.id),v.name,sw[rt[q]],sw[rt[1-q]]])]};
  const pcs=O.pc.map(([i],q)=>{const f=M.acc(p.int(1,M.nAcc-1));topo.links.push({a:sw[i],b:'PC'+(q+1),la:SH(f)});return[sw[i],f]});
  // vrh za V[0] je rt[0], rezerva rt[1]; za V[1] obratno
  const T=[];
  sw.forEach((d,i)=>{const S=[[R(d,'c'),'Vklopi Rapid PVST+.','spanning-tree mode rapid-pvst']];
    V.forEach((v,k)=>{const role=rt[k]===i?'primary':rt[1-k]===i?'secondary':null;if(!role)return;
      S.push(pri?[R(d,'c'),`Nastavi prioriteto ${role==='primary'?4096:8192} za VLAN ${v.id}.`,`spanning-tree vlan ${v.id} priority ${role==='primary'?4096:8192}`]
        :[R(d,'c'),`Postani ${role==='primary'?'vrh':'rezervni vrh'} za VLAN ${v.id}.`,`spanning-tree vlan ${v.id} root ${role}`])});
    T.push({dev:d,title:'STP na '+d,req:`Na ${d} vklopi način Rapid PVST+.${S.length>1?` Nastavi ga kot vrh drevesa ali rezervni vrh za VLAN-e, kot kaže tabela${pri?' (vrh s prioriteto 4096, rezerva 8192)':' (prioriteto naj izračuna stikalo samo)'}.`:''}`,steps:S})});
  pcs.forEach(([d,i])=>T.push({dev:d,title:'Vrata proti računalniku',req:`Na ${d} na vratih proti računalniku vklopi PortFast in BPDU Guard.`,steps:[
    [R(d,'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],[R(d,'if'),'Vklopi BPDU Guard.','spanning-tree bpduguard enable']]}));
  T.push({dev:sw[rt[0]],title:'Preveri',req:`Na ${sw[rt[0]]} se vrni v privilegirani način in prikaži stanje STP za VLAN ${V[0].id}.`,steps:[[R(sw[rt[0]],'c'),'Vrni se v privilegirani način.','end'],[R(sw[rt[0]]),`Prikaži STP za VLAN ${V[0].id}.`,`show spanning-tree vlan ${V[0].id}`]]});
  return{topo,tasks:T,hard:NVD('STP','Na vseh stikalih vklopi protokol **Rapid PVST+**',`Vrh vpetega drevesa in rezervni vrh nastavi po tabeli${pri?' (prioriteti 4096 in 8192)':' (prioriteto naj izračuna stikalo samo)'}.`,'Vrata proti računalnikom naj takoj začnejo posredovati.','Ista vrata zaščiti pred priklopom stikala.')};
}},

/* ---------- HSRP ---------- */
{id:'hsrp',name:'HSRP',desc:'Dva prehoda za en LAN (eno ali dve stikali, z izhodom k ponudniku ali brez): navidezni naslov, prioriteta, preempt.',gen:p=>{
  const P=plan(p),[A,B]=names(p,2,'R'),pa=rports(p),pb=rports(p),ln=P.lan(p.pick([24,24,25,26])),g=p.pick([1,10,20,100,p.int(2,250)]);
  const vipLast=P.gwLast,vip=vipLast?ln.last:ln.host(1),ipA=vipLast?n2ip(ln.lastN-1):ln.host(2),ipB=vipLast?n2ip(ln.lastN-2):ln.host(3);
  const prio=p.pick([110,120,150,200]),v2=p.int(0,1)===1,md5=p.int(0,2)===0,key='Skills@2027';
  // g = število ponudnikov nad prehodoma, s = stikali v LAN-u, k = računalniki
  const O=p.pick([{g:0,s:1,k:1},{g:0,s:2,k:2},{g:1,s:1,k:1},{g:1,s:1,k:2},{g:1,s:2,k:2},{g:2,s:1,k:1},{g:2,s:2,k:2}]),y0=O.g?90:0,xa=200,xb=560;
  const SW=O.s>1?['SW-1','SW-2']:['SW'],sx=O.s>1?[xa,xb]:[380],px=O.k>1?O.s>1?[xa,xb]:[270,490]:[380],nodes=[{id:A,t:'r',x:xa,y:100+y0,sub:['aktiven'],subPos:O.g?'l':'t'},{id:B,t:'r',x:xb,y:100+y0,sub:['rezerva'],subPos:O.g?'r':'t'},...SW.map((d,i)=>({id:d,t:'sw',x:sx[i],y:250+y0,...(i?{}:{sub:['VIP '+vip],subPos:O.s>1?'l':'r'})}))],
    links=[{a:A,b:SW[0],la:lbl(pa[0],ipA)},{a:B,b:SW[O.s-1],la:lbl(pb[0],ipB)}];
  if(O.s>1)links.push({a:'SW-1',b:'SW-2'});
  px.forEach((x,i)=>{const srv=i&&O.s===1,id=srv?'SRV':O.k>1&&!(O.s===1)?'PC-'+(i+1):'PC';nodes.push({id,t:srv?'srv':'pc',x,y:390+y0,sub:[srv?ln.host(20):i?ln.host(11):pcOf(P,ln)]});links.push({a:SW[O.s>1?i:0],b:id,...(i?{}:{mid:ln.cidr})})});
  if(O.g){const I=O.g>1?['ISP-1','ISP-2']:['ISP','ISP'];(O.g>1?[xa,xb]:[380]).forEach((x,i)=>nodes.push({id:I[i],t:'cloud',x,y:60}));[[A,pa[1]],[B,pb[1]]].forEach(([d,f],i)=>{const n=P.link();links.push({a:d,b:I[i],la:lbl(f,n.host(2)),lb:oct(n.host(1)),mid:n.cidr,w:1})})}
  const topo={w:760,h:460+y0,razp:1,nodes,links,legend:[['HSRP','Vrednost'],['Skupina',String(g)],['Navidezni naslov',vip],['Verzija',v2?'2':'1 (privzeta)'],...(md5?[['MD5 ključ',key]]:[])]};
  const T=[];
  [[A,pa[0],ipA,true],[B,pb[0],ipB,false]].forEach(([d,i,ip,act])=>{const S=[[R(d,'c'),`Odpri ${SH(i)}.`,`interface ${i}`]];
    if(p.addr)S.push([R(d,'if'),`Nastavi naslov ${ip}/${ln.p}.`,`ip address ${ip} ${ln.mask}`],[R(d,'if'),'Prižgi vmesnik.','no shutdown']);
    if(v2)S.push([R(d,'if'),'Nastavi HSRP verzijo 2.','standby version 2']);
    S.push([R(d,'if'),`Nastavi navidezni naslov ${vip} za skupino ${g}.`,`standby ${g} ip ${vip}`]);
    if(act)S.push([R(d,'if'),`Nastavi prioriteto ${prio}.`,`standby ${g} priority ${prio}`]);
    S.push([R(d,'if'),'Vklopi vrnitev v vlogo aktivnega.',`standby ${g} preempt`]);
    if(md5)S.push([R(d,'if'),`Nastavi MD5 avtentikacijo s ključem ${key}.`,`standby ${g} authentication md5 key-string ${key}`]);
    T.push({dev:d,title:'HSRP na '+d,req:`${p.addr?`Na ${d} nastavi naslov vmesnika proti LAN s slike in ga prižgi. `:NOADDR+' '}Na ${d} nastavi HSRP po tabeli.${act?` ${d} naj bo aktiven s prioriteto ${prio}.`:' Prioriteta ostane privzeta.'} Oba naj po izpadu prevzameta svojo vlogo nazaj.`,steps:S})});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži povzetek HSRP.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži povzetek HSRP.','show standby brief']]});
  return{topo,tasks:T,...(O.g?{note:`${O.g>1?'Povezavi proti ponudnikoma':'Povezavi proti ponudniku'} sta že nastavljeni.`}:{}),hard:NVD('HSRP','Za LAN zagotovi navidezni privzeti prehod s protokolom **HSRP**','Skupino, navidezni naslov in verzijo vzemi iz tabele.',`Aktiven naj bo ${A} s prioriteto ${prio}.`,'Po izpadu naj vsaka naprava prevzame svojo vlogo nazaj.')};
}},

/* ---------- NAT ---------- */
{id:'nat',name:'NAT in PAT',desc:'Notranji/zunanji vmesnik, PAT (vmesnik ali bazen) in statični NAT za strežnik; en ali dva LAN-a, DMZ ali notranji usmerjevalnik.',gen:p=>{
  // en = LAN s strežnikom za stikalom, dmz = strežnik v svojem omrežju, dva = dva LAN-a, not = LAN je za notranjim usmerjevalnikom, vlan = past: uporabniki in strežnik so v VLAN-ih na podvmesnikih
  const P=plan(p),O=p.pick(['en','dmz','dva','not','vlan','vlan']),VL=O==='vlan'?vlans(p,2):[],[E,N]=names(p,2,'R'),pe=rports(p),pn_=rports(p),pubB=p.pick(['203.0.113','198.51.100']),wo=4*p.int(0,20),wan=Net(ip2n(`${pubB}.${wo}`),30);
  const pool=Net(ip2n(`${pubB==='203.0.113'?'198.51.100':'203.0.113'}.${8*p.int(2,30)}`),29),usePool=p.int(0,1)===1,named=p.int(0,1)===1;
  const acl=named?p.pick(['NAT-LAN','NOTRANJI','LAN']):String(p.pick([1,10,50,99])),pn=p.pick(['JAVNI','POOL1','BAZEN']);
  const ln=P.lan(24),l2=P.lan(24),lk=P.link(),ipE=wan.host(2),ipI=wan.host(1),gw=gwOf(P,ln),gw2=gwOf(P,l2),sn=O==='en'?ln:l2,srv=sn.host(p.pick([20,50,100,200]));
  // javni naslov strežnika: zadnji uporabni iz bazena ali poseben naslov, ki ga ponudnik usmeri k nam
  const srvP=usePool?pool.last:n2ip(ip2n(`${pubB}.${wo}`)+128+p.int(1,100)),sw=O==='en'||O==='dva';
  // notranji vmesniki roba in omrežja, ki jih PAT prevaja
  const uz=O==='en'?ln:l2,gz=O==='en'?gw:gw2,IN=O==='vlan'?[[pe[0]+'.'+VL[0].id,gw,ln],[pe[0]+'.'+VL[1].id,gw2,l2]]:O==='en'?[[pe[0],gw,ln]]:O==='not'?[[pe[0],lk.host(1),lk],[pe[2],gw2,l2]]:[[pe[0],gw,ln],[pe[2],gw2,l2]],LANS=O==='dva'?[ln,l2]:[ln];
  // meja inside/outside gre skozi usmerjevalnik (oznake vmesnikov in omrežij so vsaka v svoji coni)
  const xe=O==='not'?500:O==='en'?350:380,w=xe+390,pc=pcOf(P,ln),nodes=[{id:E,t:'r',x:xe,y:150},{id:'ISP',t:'cloud',x:w-90,y:150,sub:['internet']}],links=[{a:E,b:'ISP',la:lbl(pe[1],ipE),lb:oct(ipI),mid:wan.cidr,w:1}],pcN=(id,x,y,ip,t)=>nodes.push({id,t:t||'pc',x,y,sub:[ip]});
  if(O==='en'){nodes.push({id:'SW',t:'sw',x:120,y:150});pcN('PC',120,320,pc);pcN('SRV',260,320,srv,'srv');links.push({a:E,b:'SW',la:lbl(pe[0],gw),mid:ln.cidr},{a:'SW',b:'PC'},{a:'SW',b:'SRV'})}
  if(O==='dmz'){pcN('PC',100,150,pc);pcN('SRV',240,340,srv,'srv');links.push({a:E,b:'PC',la:lbl(pe[0],gw),mid:ln.cidr},{a:E,b:'SRV',la:lbl(pe[2],gw2),mid:l2.cidr})}
  if(O==='dva'){nodes.push({id:'SW',t:'sw',x:190,y:270});pcN('PC-1',100,120,pc);pcN('PC-2',90,390,P.gwLast?l2.host(2):l2.host(11));pcN('SRV',290,390,srv,'srv');links.push({a:E,b:'PC-1',la:lbl(pe[0],gw),mid:ln.cidr},{a:E,b:'SW',la:lbl(pe[2],gw2),mid:l2.cidr},{a:'SW',b:'PC-2'},{a:'SW',b:'SRV'})}
  if(O==='not'){nodes.push({id:N,t:'r',x:230,y:150});pcN('PC',230,320,pc);pcN('SRV',400,340,srv,'srv');links.push({a:N,b:E,la:lbl(pn_[0],lk.host(2)),lb:lbl(pe[0],lk.host(1)),mid:lk.cidr},{a:N,b:'PC',la:lbl(pn_[1],gw),mid:ln.cidr},{a:E,b:'SRV',la:lbl(pe[2],gw2),mid:l2.cidr})}
  if(O==='vlan'){nodes.push({id:'SW',t:'sw',x:170,y:150});pcN('PC',90,320,pc);pcN('SRV',260,320,srv,'srv');nodes.slice(-2).forEach((n,i)=>{n.sub.push('VLAN '+VL[i].id)});links.push({a:E,b:'SW',la:SH(pe[0])+' (podvmesnika)',lb:'G1/0/24',mid:'trunk'},{a:'SW',b:'PC',la:'G1/0/5'},{a:'SW',b:'SRV',la:'G1/0/6'})}
  const h=O==='dva'?470:420,topo={w,h,razp:1,zones:[{x:20,y:30,w:xe-20,h:h-50,label:'inside'},{x:xe,y:30,w:w-20-xe,h:h-50,label:'outside'}],nodes,links,
   legend:[['NAT','Vrednost'],...(usePool?[['Javni bazen',`${pool.cidr} (za PAT vsi razen zadnjega)`]]:[]),['Javni naslov SRV',srvP]]};
  if(O==='vlan'){topo.legends=[topo.legend];topo.legend=[['VLAN','Ime','Omrežje','Prehod'],...VL.map((v,i)=>[String(v.id),v.name,[ln,l2][i].cidr,[gw,gw2][i]])]}
  const T=[],pre=[],vecI=IN.length>1,kaj=O==='dva'?'oba LAN-a':O==='not'?`LAN za ${N}`:O==='dmz'?'LAN z računalnikom':O==='vlan'?`VLAN ${VL[0].id} z računalnikom`:'ves LAN',proti=O==='vlan'?'obema VLAN-oma':O==='not'?`${N} in strežniku`:O==='dmz'?'LAN in strežniku':'LAN-oma';
  if(O==='vlan'){const pis=window.SCEN_LIB.pis,o=pis(E).if(pe[0]).s('Prižgi fizični vmesnik.','no shutdown'),q=pis('SW');IN.forEach(([i,ip,n],k)=>o.if(i).s(`Nastavi oznako 802.1Q za VLAN ${VL[k].id}.`,'encapsulation dot1Q '+VL[k].id).s(`Nastavi naslov ${ip}/${n.p}.`,`ip address ${ip} ${n.mask}`));
    (p.addr?T:pre).push({dev:E,title:'Podvmesnika',req:`Na ${E} nastavi prehoda za VLAN ${VL[0].id} in ${VL[1].id} iz tabele (številka podvmesnika = VLAN ID).`,steps:o.L});
    VL.forEach(v=>q.o('vlan',`Ustvari VLAN ${v.id}.`,'vlan '+v.id).s(`Poimenuj ga ${v.name}.`,'name '+v.name));q.if('GigabitEthernet1/0/24').s('Nastavi trunk način.','switchport mode trunk');VL.forEach((v,i)=>q.if('GigabitEthernet1/0/'+(5+i)).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${v.id}.`,'switchport access vlan '+v.id));pre.push({dev:'SW',title:'Stikalo',req:'',steps:q.L})}
  if(p.addr){T.push(addrTask(E,[...(O==='vlan'?[]:IN),[pe[1],ipE,wan]]));if(O==='not')T.push(addrTask(N,[[pn_[0],lk.host(2),lk],[pn_[1],gw,ln]]))}
  T.push({dev:E,title:'Notranji in zunanji vmesnik',req:`${p.addr?'':NOADDR+' '}Na ${E} označi ${vecI?`vmesnika proti ${proti} kot notranja`:'vmesnik proti LAN kot notranji'}, vmesnik proti ponudniku pa kot zunanji.`,steps:[
    ...IN.flatMap(([i],q)=>[[R(E,q?O==='vlan'?'subif':'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(E,O==='vlan'?'subif':'if'),'Označi ga kot notranjega.','ip nat inside']]),
    [R(E,O==='vlan'?'subif':'if'),`Odpri ${SH(pe[1])}.`,`interface ${pe[1]}`],[R(E,'if'),'Označi ga kot zunanjega.','ip nat outside']]});
  const aclSteps=named?[[R(E,'c'),`Ustvari standardni ACL ${acl}.`,`ip access-list standard ${acl}`],...LANS.map(n=>[R(E,'std-nacl'),`Dovoli ${n.cidr}.`,`permit ${n.addr} ${n.wild}`]),[R(E,'std-nacl'),'Vrni se v globalni način.','exit']]
    :LANS.map(n=>[R(E,'c'),`ACL ${acl}: dovoli ${n.cidr}.`,`access-list ${acl} permit ${n.addr} ${n.wild}`]);
  T.push({dev:E,title:'PAT',req:`Na ${E} nastavi PAT za ${kaj}. Notranja omrežja določi s ${named?'standardnim imenovanim ACL '+acl:'standardnim ACL številka '+acl}. ${usePool?`Promet prevajaj v javni bazen ${pn} (naslovi iz tabele razen zadnjega, maska /29).`:`Promet prevajaj v naslov zunanjega vmesnika.`}`,steps:[...aclSteps,
    ...(usePool?[[R(E,'c'),`Ustvari bazen ${pn}: ${pool.host(1)} – ${n2ip(pool.lastN-1)}.`,`ip nat pool ${pn} ${pool.host(1)} ${n2ip(pool.lastN-1)} netmask ${pool.mask}`],
      [R(E,'c'),`PAT z bazenom ${pn}.`,`ip nat inside source list ${acl} pool ${pn} overload`]]
      :[[R(E,'c'),`PAT na naslov ${SH(pe[1])}.`,`ip nat inside source list ${acl} interface ${pe[1]} overload`]])]});
  T.push({dev:E,title:'Statični NAT in privzeta pot',req:`Na ${E} strežnik SRV objavi na javnem naslovu iz tabele (statični NAT) in nastavi privzeto pot proti ponudniku.`,steps:[
    [R(E,'c'),`Statični NAT ${srv} ↔ ${srvP}.`,`ip nat inside source static ${srv} ${srvP}`],[R(E,'c'),`Privzeta pot prek ${ipI}.`,`ip route 0.0.0.0 0.0.0.0 ${ipI}`]]});
  if(O==='not')T.push({dev:E,title:'Poti na '+E,req:`LAN je za usmerjevalnikom ${N}: na ${E} nastavi statično pot do njega (naslov naslednjega skoka), sicer se odgovori iz interneta ne vrnejo.`,steps:[[R(E,'c'),`Pot do ${ln.cidr} prek ${N} (${lk.host(2)}).`,`ip route ${ln.addr} ${ln.mask} ${lk.host(2)}`]]},
    {dev:N,title:'Privzeta pot na '+N,req:`Na ${N} nastavi samo privzeto pot proti ${E}.`,steps:[[R(N,'c'),`Privzeta pot prek ${lk.host(1)}.`,`ip route 0.0.0.0 0.0.0.0 ${lk.host(1)}`]]});
  T.push({dev:E,title:'Preveri',req:`Na ${E} se vrni v privilegirani način in prikaži NAT prevode.`,steps:[[R(E,'c'),'Vrni se v privilegirani način.','end'],[R(E),'Prikaži NAT prevode.','show ip nat translations']]});
  return{topo,tasks:T,...(pre.length?{pre,note:`Stikalo SW ${p.addr?'je že nastavljeno':`in podvmesnika na ${E} so že nastavljeni`}.`}:{}),hard:NVD('NAT',`${O==='vlan'?`Uporabnikom v VLAN-u ${VL[0].id}`:O==='dva'?'Obema LAN-oma':O==='not'?`LAN-u za ${N}`:'LAN-u'} omogoči dostop do interneta s **PAT** na ${E}`,`Notranj${O==='dva'?'i omrežji':'e omrežje'} določi s ${named?'standardnim imenovanim ACL '+acl:'standardnim ACL '+acl}.`,usePool?`Prevajaj v javni bazen ${pn}: naslovi iz tabele razen zadnjega.`:'Prevajaj v naslov zunanjega vmesnika.','SRV objavi na javnem naslovu s statičnim NAT.',`Na ${E} nastavi privzeto pot proti ponudniku.`,O==='vlan'&&p.addr&&`${E} naj bo prehod za oba VLAN-a (številka podvmesnika = VLAN ID).`,O==='not'&&`Na ${N} nastavi samo privzeto pot proti ${E}, na ${E} pa pot do LAN-a za ${N}.`)};
}},

/* ---------- ACL ---------- */
{id:'acl',name:'ACL',desc:'Standardni in razširjeni ACL na enem ali dveh usmerjevalnikih: kaj blokirati, na kateri napravi in vmesniku.',gen:p=>{
  // R = usmerjevalniki; n = [omrežje 1, omrežje 2, strežniki, (gosti)]: [usmerjevalnik, x, y]; sw = stikalo pred strežnikoma
  const S=[{w:740,h:420,r:[[370,150]],n:[[0,90,150],[0,370,340],[0,650,150]]},
    {w:860,h:430,r:[[300,150],[580,150]],n:[[0,90,150],[0,300,340],[1,790,150]]}, // strežnik je za drugim usmerjevalnikom
    {w:860,h:430,r:[[300,150],[580,150]],n:[[0,90,150],[1,580,340],[1,790,150]]}, // vsako omrežje na svojem
    {w:860,h:430,r:[[370,150]],n:[[0,90,150],[0,370,340],[0,600,150]],sw:1},
    {w:740,h:470,r:[[370,230]],n:[[0,90,120],[0,370,400],[0,650,230],[0,90,340]],nept:1}];
  const P=plan(p),O=p.pick(S.filter(o=>!p.pt||!o.nept)),rs=names(p,2,'R').slice(0,O.r.length),pp=rs.map(()=>O.n.length>3?p.shuffle(RMOD[2]):rports(p)),V=vlans(p,2),l1=P.lan(),l2=P.lan(),ls=P.lan(p.pick([24,26,27,28])),srv=ls.host(Math.min(p.pick([10,20,5]),ls.size-3)),l4=P.lan(),lk=P.link();
  const k=rs.map(()=>0),vm=i=>pp[i][k[i]++],F=O.n.map(([i],q)=>{const n=[l1,l2,ls,l4][q];return{r:i,d:rs[i],i:vm(i),ip:gwOf(P,n),n}}),num=p.int(1,99),ext=p.pick(['BLOK-SRV','SRV-ZASCITA','FILTER-'+V[1].name.toUpperCase()]);
  const svc=p.pick([['SSH',22,['22']],['HTTP',80,['80','www']],['Telnet',23,['23','telnet']]]),src=p.int(0,1),sF=F[src],sn=V[src].name,bF=F[1-src],bn=V[1-src].name,cF=F[2];
  const nodes=[...rs.map((d,i)=>({id:d,t:'r',x:O.r[i][0],y:O.r[i][1]}))],links=[],ime=[[V[0].name,pcOf(P,l1)],[V[1].name,pcOf(P,l2)],[srv],['Obiskovalci',pcOf(P,l4)]],lkI=rs.length>1?[vm(0),vm(1)]:null;
  if(lkI)links.push({a:rs[0],b:rs[1],la:lbl(lkI[0],lk.host(1)),lb:lbl(lkI[1],lk.host(2)),mid:lk.cidr});
  F.forEach((f,q)=>{const[,x,y]=O.n[q],id=['PC1','PC2','SRV','PC3'][q],to=q===2&&O.sw?'SW':id;links.push({a:f.d,b:to,la:lbl(f.i,f.ip),mid:f.n.cidr});
    if(to==='SW'){nodes.push({id:'SW',t:'sw',x,y},{id:'SRV',t:'srv',x:x+170,y:y-60,sub:[srv]},{id:'SRV-2',t:'srv',x:x+170,y:y+110,sub:[P.gwLast?ls.host(2):n2ip(ls.lastN)]});links.push({a:'SW',b:'SRV'},{a:'SW',b:'SRV-2'})}else nodes.push({id,t:q===2?'srv':'pc',x,y,sub:ime[q]})});
  const topo={w:O.w,h:O.h,razp:1,nodes,links},T=[],C=cF.d,I=sF.d;
  if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,[...F.filter(f=>f.r===i).map(f=>[f.i,f.ip,f.n]),...(lkI?[[lkI[i],lk.host(i+1),lk]]:[])])));
  T.push({dev:C,title:'Standardni ACL',req:`${p.addr?'':NOADDR+' '}Omrežju ${bn} prepreči ves dostop do omrežja strežnikov, ves ostali promet dovoli. Uporabi standardni ACL številka ${num} in ga postavi čim bližje cilju${lkI?` (na ${C})`:''}.`,steps:[
    [R(C,'c'),`ACL ${num}: prepovej ${bF.n.cidr}.`,`access-list ${num} deny ${bF.n.addr} ${bF.n.wild}`],[R(C,'c'),`ACL ${num}: dovoli vse ostalo.`,`access-list ${num} permit any`],
    [R(C,'c'),`Odpri ${SH(cF.i)} (proti strežnikom).`,`interface ${cF.i}`],[R(C,'if'),'Uporabi ACL za odhodni promet.',`ip access-group ${num} out`]]});
  T.push({dev:I,title:'Razširjeni ACL',req:`Omrežju ${sn} prepreči dostop do strežnika SRV prek ${svc[0]} (tcp ${svc[1]}), ves ostali IP promet dovoli. Uporabi razširjen imenovan ACL ${ext} in ga postavi čim bližje izvoru${lkI?` (na ${I})`:''}.`,steps:[
    [R(I,'c'),`Ustvari razširjen ACL ${ext}.`,`ip access-list extended ${ext}`],
    [R(I,'ext-nacl'),`Prepovej tcp iz ${sF.n.cidr} do ${srv} na vratih ${svc[1]}.`,svc[2].map(x=>`deny tcp ${sF.n.addr} ${sF.n.wild} host ${srv} eq ${x}`)],
    [R(I,'ext-nacl'),'Dovoli ves ostali IP promet.','permit ip any any'],
    [R(I,'ext-nacl'),`Odpri ${SH(sF.i)} (proti ${sn}).`,`interface ${sF.i}`],[R(I,'if'),'Uporabi ACL za dohodni promet.',`ip access-group ${ext} in`]]});
  [...new Set([C,I])].forEach(d=>T.push({dev:d,title:'Preveri',req:`Na ${d} se vrni v privilegirani način in prikaži vse ACL-e s števci zadetkov.`,steps:[[R(d,'c'),'Vrni se v privilegirani način.','end'],[R(d),'Prikaži ACL-e.','show access-lists']]}));
  return{topo,tasks:T,hard:NVD('ACL','Omeji promet s seznami za nadzor dostopa (**ACL**)',`${bn} naj nima dostopa do omrežja strežnikov: standardni ACL ${num}, čim bližje cilju.`,`${sn} naj nima dostopa do SRV prek ${svc[0]}: razširjen imenovan ACL ${ext}, čim bližje izvoru.`,'Ves ostali promet dovoli.'),note:(lkI?'Usmerjanje med usmerjevalnikoma je že nastavljeno. ':'')+'Vrstni red vrstic v ACL šteje – najprej prepovej, nato dovoli.'};
}},

/* ---------- DHCP ---------- */
{id:'dhcp',name:'DHCP',desc:'DHCP strežnik na usmerjevalniku za dva ali tri LAN-e, neposredno in prek posredovanja (relay).',gen:p=>{
  // l = LAN-i: [usmerjevalnik, x, y]; usmerjevalnik 0 je strežnik DHCP, ostali posredujejo
  const P=plan(p),O=p.pick([{w:640,h:420,r:[[190,120],[460,120]],e:[[0,1]],l:[[0,190,330],[1,460,330]]},
    {w:860,h:420,r:[[430,120],[150,120],[710,120]],e:[[0,1],[0,2]],l:[[1,150,330],[2,710,330]]}, // LAN-a sta samo za posrednikoma
    {w:760,h:430,r:[[200,130],[480,130]],e:[[0,1]],l:[[0,200,340],[1,390,340],[1,650,300]]}, // posrednik z dvema LAN-oma
    {w:720,h:420,r:[[360,110]],e:[],l:[[0,130,310],[0,360,330],[0,590,310]]}, // vsi LAN-i neposredno na strežniku
    {w:640,h:420,r:[[320,110]],e:[],l:[[0,190,320],[0,450,320]]},
    // pasti: prehod odjemalcev ni navaden vmesnik, strežnik pa poti nazaj še ne pozna. l3 = SVI in usmerjana vrata stikala L3, sub = podvmesnika
    ...[1,2].flatMap(()=>[{w:760,h:430,r:[[200,120],[500,120]],e:[[0,1]],l:[[1,380,340],[1,640,340]],past:'l3'},{w:760,h:520,r:[[180,110],[500,110]],e:[[0,1]],l:[[1,380,430],[1,640,430]],past:'sub'}])]);
  const rs=names(p,3,'R').slice(0,O.r.length),A=rs[0],pp=rs.map(()=>rports(p)),l3=O.past==='l3',V=O.past?vlans(p,2):[],W=O.past?p.pickN(Array.from({length:20},(_,i)=>i+2),2).map(i=>'GigabitEthernet1/0/'+i):[];if(l3){rs[1]=p.pick(['DSW-1','L3-SW','DSW-'+p.pick(CITY)]);pp[1]=['GigabitEthernet1/0/1']}
  const k=rs.map(()=>0),vm=i=>pp[i][k[i]++],E=O.e.map(([i,j])=>{const n=P.link();return{i,j,n,a:vm(i),b:vm(j)}}),pod=O.past==='sub'?vm(1):'',im=[p.pick(['LAN1','PISARNA','UPORABNIKI']),p.pick(['LAN2','PODRUZNICA','GOSTI']),p.pick(['LAN3','SKLADISCE','UPRAVA'])];
  const L=O.l.map(([i,x,y],q)=>{const n=P.lan();return{r:i,d:rs[i],x,y,n,f:!O.past?vm(i):l3?q?W[1]:'Vlan'+V[0].id:pod+'.'+V[q].id,g:gwOf(P,n),bz:im[q]}}),dns=p.pick(['8.8.8.8','1.1.1.1',L[0].n.host(p.int(2,9))]);
  // pri /28 bi 20 izključenih naslovov zajelo cel bazen, zato jih je tam 5
  const ex0=p.pick([5,10,20]),ex=ex0>14&&Math.min(...L.map(l=>l.n.size))<32?5:ex0,dom=p.pick(['skills.local','podjetje.si','lab.local']),kje=l=>rs.length>1?(L.filter(z=>z.r===l.r).length>1?`${SH(l.f)} na ${l.d}`:l.d):SH(l.f);
  const topo={w:O.w,h:O.h,razp:1,nodes:[...rs.map((d,i)=>({id:d,t:i&&l3?'l3':'r',x:O.r[i][0],y:O.r[i][1],sub:[i?O.past?'prehod':'relay':'DHCP strežnik'],subPos:'t'})),...(pod?[{id:'SW',t:'sw',x:500,y:280}]:[]),...L.map((l,q)=>({id:'PC'+(q+1),t:'pc',x:l.x,y:l.y,sub:['DHCP',...(pod||l3&&!q?['VLAN '+V[q].id]:[])]}))],
   links:[...E.map(e=>({a:rs[e.i],b:rs[e.j],la:lbl(e.a,e.n.host(1)),lb:lbl(e.b,e.n.host(2)),mid:e.n.cidr})),...(pod?[{a:rs[1],b:'SW',la:SH(pod)+' (podvmesnika)',lb:'G1/0/24',mid:'trunk'}]:[]),...L.map((l,q)=>pod||l3&&!q?{a:pod?'SW':l.d,b:'PC'+(q+1),la:SH(W[q])}:{a:l.d,b:'PC'+(q+1),la:lbl(l.f,l.g),mid:l.n.cidr})],
   legend:[['DHCP','Vrednost'],['DNS strežnik',dns],['Domena',dom],['Bazeni',L.map((l,q)=>`${l.bz} (LAN s PC${q+1})`).join(', ')],['Izključi',`prvih ${ex} naslovov v vsakem LAN-u`]]};
  const T=[],pre=[];
  if(O.past){const pis=window.SCEN_LIB.pis,B=rs[1],e=E[0],o=pis(B),vl=V.slice(0,l3?1:2),q=pis(l3?B:'SW'),nasl=(l,t)=>o.s(`Nastavi naslov ${l.g}/${l.n.p}.`,`ip address ${l.g} ${l.n.mask}`);topo.legends=[topo.legend];topo.legend=[['VLAN','Ime','Omrežje','Prehod'],...vl.map((v,i)=>[String(v.id),v.name,L[i].n.cidr,L[i].g])];
    vl.forEach(v=>q.o('vlan',`Ustvari VLAN ${v.id}.`,'vlan '+v.id).s(`Poimenuj ga ${v.name}.`,'name '+v.name));if(pod)q.if('GigabitEthernet1/0/24').s('Nastavi trunk način.','switchport mode trunk');vl.forEach((v,i)=>q.if(W[i]).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${v.id}.`,'switchport access vlan '+v.id));pre.push({dev:l3?B:'SW',title:'VLAN-i',req:'',steps:q.L});
    if(l3)o.s('Vklopi IPv4 usmerjanje.','ip routing');
    if(p.addr){T.push(addrTask(A,[[e.a,e.n.host(1),e.n]]));o.if(e.b);if(l3)o.s('Spremeni ga v usmerjana vrata.','no switchport');o.s(`Nastavi naslov ${e.n.host(2)}/30.`,`ip address ${e.n.host(2)} ${e.n.mask}`).s('Prižgi vmesnik.','no shutdown')}
    if(l3){nasl(L[0],o.if(L[0].f)).s('Prižgi vmesnik.','no shutdown');if(p.addr){o.if(L[1].f).s('Spremeni ga v usmerjana vrata.','no switchport');nasl(L[1]).s('Prižgi vmesnik.','no shutdown')}}
    else{o.if(pod).s('Prižgi fizični vmesnik.','no shutdown');L.forEach((l,i)=>{o.if(l.f).s(`Nastavi oznako 802.1Q za VLAN ${V[i].id}.`,'encapsulation dot1Q '+V[i].id);nasl(l)})}
    T.push({dev:B,title:(l3&&!p.addr?'Prehod na ':'Prehoda na ')+B,req:`${p.addr?'':NOADDR.replace('vmesnikov','povezave med '+A+' in '+B+(l3?' ter vrat proti PC2':''))+' '}Na ${B} ${l3?p.addr?`vklopi usmerjanje in nastavi prehoda: PC1 je v VLAN-u ${V[0].id}, PC2 je na svojih vratih brez VLAN-a`:`vklopi usmerjanje in nastavi prehod za VLAN ${V[0].id}, v katerem je PC1`:`nastavi prehoda za VLAN ${V[0].id} in ${V[1].id} (številka podvmesnika = VLAN ID)`}.${p.addr?` Nastavi tudi povezavo proti ${A}.`:''}`,steps:o.L},
      {dev:A,title:'Poti na '+A,req:`Na ${A} nastavi statični poti do obeh LAN-ov za ${B} (naslov naslednjega skoka).`,steps:L.map(l=>[R(A,'c'),`Pot do ${l.n.cidr} prek ${B} (${e.n.host(2)}).`,`ip route ${l.n.addr} ${l.n.mask} ${e.n.host(2)}`])})}
  else if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,[...E.filter(e=>e.i===i||e.j===i).map(e=>[e.i===i?e.a:e.b,e.n.host(e.i===i?1:2),e.n]),...L.filter(l=>l.r===i).map(l=>[l.f,l.g,l.n])])));
  T.push({dev:A,title:'Izključeni naslovi',req:`${p.addr||O.past?'':NOADDR+' '}Na ${A} iz deljenja izključi prvih ${ex} naslovov ${L.length>2?'vseh':'obeh'} LAN-ov.`,steps:L.map(({n})=>[R(A,'c'),`Izključi ${n.host(1)} – ${n.host(ex)}.`,`ip dhcp excluded-address ${n.host(1)} ${n.host(ex)}`])});
  L.forEach((l,q)=>T.push({dev:A,title:'Bazen '+l.bz,req:`Na ${A} ustvari bazen ${l.bz} za LAN s PC${q+1} (${rs.length>1?'za ':''}${kje(l)}) s prehodom, DNS strežnikom in domeno iz tabele.`,steps:[[R(A,'c'),`Ustvari bazen ${l.bz}.`,`ip dhcp pool ${l.bz}`],[R(A,'!dhcp-config'),`Nastavi omrežje ${l.n.cidr}.`,`network ${l.n.addr} ${l.n.mask}`],
    [R(A,'!dhcp-config'),`Nastavi privzeti prehod ${l.g}.`,`default-router ${l.g}`],[R(A,'!dhcp-config'),`Nastavi DNS ${dns}.`,`dns-server ${dns}`],[R(A,'!dhcp-config'),`Nastavi domeno ${dom}.`,`domain-name ${dom}`]]}));
  E.forEach(e=>{const d=rs[e.j],X=L.filter(l=>l.r===e.j),ip=e.n.host(1);T.push({dev:d,title:'DHCP posredovanje',req:O.past?`Strežnik ${A} je v drugem omrežju. Na ${d} poskrbi, da zahteve DHCP računalnikov PC1 in PC2 pridejo do njega (njegov naslov na povezavi med ${A} in ${d}).`:`Na ${d} nastavi posredovanje DHCP zahtev iz ${X.length>1?'obeh LAN-ov':'LAN-a'} na DHCP strežnik ${A} (njegov naslov na povezavi med ${A} in ${d}).`,steps:X.flatMap((l,q)=>[
    [R(d,q?'if':'c'),`Odpri ${SH(l.f)}.`,`interface ${l.f}`],[R(d,/\.\d+$/.test(l.f)?'subif':'if'),`Posreduj na ${ip}.`,`ip helper-address ${ip}`]])})});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži dodeljene naslove.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži dodeljene naslove.','show ip dhcp binding']]});
  return{topo,tasks:T,...(O.past?{pre}:{}),hard:NVD('DHCP',`Na ${A} nastavi strežnik **DHCP** za ${L.length>2?'vse tri LAN-e':'oba LAN-a'}`,O.past&&(l3?p.addr?`${rs[1]} naj bo prehod in usmerja: PC1 je v VLAN-u ${V[0].id}, PC2 na svojih vratih brez VLAN-a.`:`${rs[1]} naj usmerja in bo prehod za VLAN ${V[0].id} (PC1).`:`${rs[1]} naj bo prehod za oba VLAN-a (številka podvmesnika = VLAN ID).`),`Ustvari bazene ${L.map((l,q)=>`${l.bz} (LAN s PC${q+1})`).join(', ')}.`,`Prvih ${ex} naslovov vsakega LAN-a izključi.`,`Odjemalci naj dobijo prehod, DNS ${dns} in domeno ${dom}.`,rs.length>1&&(O.past?`Strežnik je v drugem omrežju: poskrbi, da zahteve pridejo do njega, odgovori pa nazaj (${A} naj ima do obeh LAN-ov statični poti).`:`Na ${inn(rs.slice(1))} zahteve iz ${rs.length>2||L.filter(l=>l.r).length>1?'priključenih LAN-ov':'priključenega LAN-a'} posreduj strežniku.`)),...(O.past?{note:l3?`VLAN ${V[0].id} in vrata proti PC1 so na ${rs[1]} že nastavljeni.${p.addr?'':` Vrata proti PC2 so že usmerjana.`}`:'Stikalo SW je že nastavljeno.'}:rs.length>1?{note:`Usmerjanje med usmerjevalnik${rs.length>2?'i':'oma'} je že nastavljeno.`}:{})};
}},

/* ---------- GRE ---------- */
{id:'gre',name:'GRE tunel',desc:'Tuneli med centralo in eno ali dvema podružnicama prek ponudnika ter poti čez tunel.',gen:p=>{
  const P=plan(p),ospf=p.int(0,1)===1,V=vpn(p,P,'GRE'),{L,H,not,vec}=V,T=p.addr?[...V.addr]:[],mn=(a,b,c)=>c?b:a;
  L.forEach((l,i)=>{const d=l.d,Z=V.tun(i),w=l.wan;
    T.push({dev:d,title:'Tunel na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} nastavi privzeto pot proti ponudniku in ustvari ${Z.map(t=>t.tu+(Z.length>1?` proti ${t.d}`:'')).join(' in ')} z naslovom s slike. Izvor tunela je vmesnik proti ponudniku, cilj javni naslov druge strani.`,steps:[
      [R(d,'c'),`Privzeta pot prek ${w.gw}.`,`ip route 0.0.0.0 0.0.0.0 ${w.gw}`],...Z.flatMap((t,q)=>[[R(d,q?'if':'c'),`Odpri ${t.tu}.`,`interface ${t.tu}`],[R(d,'if'),`Nastavi naslov ${t.moj}/30.`,`ip address ${t.moj} 255.255.255.252`],
      [R(d,'if'),`Izvor tunela ${SH(w.i)}.`,`tunnel source ${w.i}`],[R(d,'if'),`Cilj tunela ${t.cilj}.`,`tunnel destination ${t.cilj}`]])]});
    const net=(n,ip)=>[R(d,'router'),`Oglašuj ${n.cidr}.`,[`network ${n.addr} ${n.wild} area 0`,`network ${ip} 0.0.0.0 area 0`]],za=Z.flatMap(t=>t.za.map(n=>({n,t})));
    T.push(ospf?{dev:d,title:'OSPF čez tunel',req:`Na ${d} zaženi OSPF 1 in oglašuj ${mn('omrežje tunela','omrežji obeh tunelov',Z.length>1)} ter ${!i&&not?`povezavo proti ${not.d}`:mn('LAN','oba LAN-a',l.lan.length>1)} v area 0 (z nadomestno masko). Javnega omrežja ne oglašuj.`,steps:[
      [R(d,'c'),'Zaženi OSPF proces 1.','router ospf 1'],...Z.map(t=>net(t.n,t.moj)),...l.lan.map(m=>net(m.n,m.ip)),...(!i&&not?[net(not.n,not.fip)]:[])]}
      :{dev:d,title:'Pot čez tunel',req:`Na ${d} nastavi ${mn('statično pot','statične poti',za.length>1)} do ${za.length>1?'vseh oddaljenih LAN-ov':'LAN-a na drugi strani'} prek ${mn('tunela','ustreznega tunela',Z.length>1)} (naslov naslednjega skoka je druga stran tunela).`,steps:za.map(({n,t})=>[R(d,'c'),`Pot do ${n.cidr} prek ${t.drugi}.`,`ip route ${n.addr} ${n.mask} ${t.drugi}`])})});
  let bf={hard:'',T:[]};
  if(not&&!ospf)T.push(...V.notT);
  if(not&&ospf){const d=not.d,f=(n,ip)=>[R(d,'router'),`Oglašuj ${n.cidr}.`,[`network ${n.addr} ${n.wild} area 0`,`network ${ip} 0.0.0.0 area 0`]];bf=bfdDel(p,[[H,[not.f]],[d,[not.g]]]);
    T.push({dev:d,title:'OSPF na '+d,req:`${d} je za centralo ${H}: zaženi OSPF 1 in v area 0 oglašuj povezavo proti ${H} in LAN (z nadomestno masko). Vmesnik proti LAN naj ne pošilja OSPF paketov.`,steps:[[R(d,'c'),'Zaženi OSPF proces 1.','router ospf 1'],f(not.n,not.gip),f(not.lan.n,not.lan.ip),[R(d,'router'),`Nastavi ${SH(not.lan.i)} kot pasiven.`,`passive-interface ${not.lan.i}`]]},...bf.T)}
  const t1=V.tun(0)[0];
  T.push({dev:H,title:'Preveri',req:`Na ${H} se vrni v privilegirani način, prikaži povzetek vmesnikov in pinguj drugo stran tunela${vec?` proti ${t1.d}`:''}.`,steps:[[R(H,'c'),'Vrni se v privilegirani način.','end'],[R(H),'Prikaži povzetek vmesnikov.','show ip interface brief'],[R(H),`Pinguj ${t1.drugi}.`,`ping ${t1.drugi}`]]});
  return{topo:V.topo,tasks:T,hard:NVV(NVD('GRE',`Poveži ${vec?`centralo ${H} s podružnicama ${inn(V.pod)}`:`${H} in ${V.pod[0]}`} s ${vec?'tuneloma':'tunelom'} **GRE** prek ponudnika`,vec?`Uporabi ${V.X.map(x=>`${x.tu} proti ${L[x.k].d}`).join(' in ')}.`:`Uporabi ${V.X[0].tu}.`,'Izvor tunela naj bo vmesnik proti ponudniku, cilj javni naslov druge strani.','Na vseh koncih nastavi privzeto pot proti ponudniku.'),ospf?NVD('OSPF',`Čez tunel${vec?'a':''} zagotovi izmenjavo usmerjevalnih poti s protokolom **OSPF**`,'Uporabi proces 1 in area 0.',`Oglašuj LAN-e in omrežj${vec?'i tunelov':'e tunela'}, javnega omrežja ne.`,not&&`LAN centrale je za ${not.d}, zato naj bo tudi ta v OSPF.`,bf.hard.replace('povezavah med usmerjevalniki',`povezavi ${H}–${not?not.d:''}`)):NVD('STAT',`LAN-i naj se dosežejo čez tunel${vec?'a':''} s **statičnimi potmi**`,vec&&'Podružnici naj se med sabo dosežeta prek centrale.',not&&`LAN centrale je za ${not.d}: na ${not.d} nastavi samo privzeto pot proti ${H}, na ${H} pa pot do tega LAN-a.`))};
}},

/* ---------- IPv6 ---------- */
{id:'ipv6',name:'IPv6',desc:'Naslovi /64, statične poti ali OSPFv3 na vrsti, trikotniku, zvezdi ali obroču usmerjevalnikov.',gen:p=>{
  const s=p.pick(['1','a','10','acad','cafe','f00d',String(p.int(2,99))]),ospf=p.int(0,1)===1,ID=p.shuffle(['1','2','3','12','23','34','ab','bc','cd']),LD=p.shuffle(['a','b','c','10','20','30','100','200','300']);
  const S=[{...GR.vrsta,lan:[[0,150,290],[2,710,290]],def:[2],u:3},
    {...GR.tri,lan:[[1,225,440],[2,535,440]],def:[],u:3},
    {...GR.zvezda,lan:[[1,150,460],[2,430,460],[3,710,460]],def:[1,2,3]},
    {...GR.kvadrat,lan:[[2,560,450],[3,250,450]],def:[]},
    {w:1000,h:370,r:[[350,130,'t'],[650,130,'t']],e:[[0,1]],lan:[[0,90,130],[0,350,290],[1,910,130]],def:[1]}];
  const N6=y=>{const a=`2001:db8:${s}:${y}::`;return{cidr:a+'/64',host:i=>a+i}},P={v6:1,link:()=>N6(ID.pop()),lan:()=>N6(LD.pop())},O=oblika(p,S),G=omr(p,P,O),rs=G.rs,rid=i=>[i+1,i+1,i+1,i+1].join('.');
  if(ospf)G.nodes.slice(0,rs.length).forEach((n,i)=>{n.sub=['RID '+rid(i)]});
  const topo=G.topo(),T=[];
  rs.forEach((d,i)=>{const F=G.D[i].ifs,Z=[[R(d,'c'),'Vklopi IPv6 usmerjanje.','ipv6 unicast-routing']];
    if(ospf)Z.push([R(d,'c'),'Zaženi OSPFv3 proces 1.','ipv6 router ospf 1'],[R(d,'rtr'),`Nastavi router-id ${rid(i)}.`,`router-id ${rid(i)}`]);
    F.forEach((f,k)=>{Z.push([R(d,k?'if':ospf?'rtr':'c'),`Odpri ${SH(f.i)}.`,`interface ${f.i}`],[R(d,'if'),`Nastavi ${f.ip}/64.`,`ipv6 address ${f.ip}/64`],[R(d,'if'),'Prižgi vmesnik.','no shutdown']);
      if(ospf)Z.push([R(d,'if'),'Vključi vmesnik v OSPFv3 1, area 0.','ipv6 ospf 1 area 0'])});
    T.push({dev:d,title:'IPv6 na '+d,req:`Na ${d} vklopi IPv6 usmerjanje${ospf?`, zaženi OSPFv3 proces 1 z router-id s slike`:''} in nastavi IPv6 naslove s slike (skrajšan zapis) na vmesnikih ${F.map(f=>SH(f.i)).join(', ')} ter jih prižgi.${ospf?' Vse te vmesnike vključi v OSPFv3 area 0.':''}`,steps:Z})});
  const kr=[];if(!ospf)rs.forEach((d,i)=>{const{pr,L}=poti(G,i,O.def);
    if(L.length)T.push({dev:d,title:'Poti na '+d,req:`Na ${d} nastavi IPv6 statične poti do vseh omrežij, ki niso neposredno povezana (naslov naslednjega skoka).`,steps:L.map(x=>[R(d,'c'),`Pot do ${x.n.cidr} prek ${x.h.ip}.`,`ipv6 route ${x.n.cidr} ${x.h.ip}`])});
    if(pr){kr.push(d);T.push({dev:d,title:'Privzeta pot na '+d,req:`Na ${d} nastavi samo IPv6 privzeto pot proti ${pr.d}.`,steps:[[R(d,'c'),`Privzeta pot prek ${pr.ip}.`,`ipv6 route ::/0 ${pr.ip}`]]})}});
  const bf=ospf?bfdDel(p,rs.map((d,i)=>[d,G.D[i].ifs.filter(f=>f.k==='r').map(f=>f.i)]),'ipv6 ospf bfd','OSPFv3'):null;if(bf)T.push(...bf.T);const A=rs[0];
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži IPv6 vmesnike ter IPv6 usmerjevalno tabelo${bf&&bf.hard?', nato še sosede BFD':''}.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži IPv6 vmesnike.','show ipv6 interface brief'],[R(A),'Prikaži IPv6 poti.','show ipv6 route'],...(bf?bf.show(A):[])]});
  return{topo,tasks:T,hard:NVD('IPV6','Na vseh usmerjevalnikih vklopi **IPv6**','Vmesnikom nastavi naslove s slike.',ospf?'Usmerjaj z OSPFv3: proces 1, router-id s slike, area 0.':'Usmerjaj s statičnimi potmi.',!ospf&&kr.length&&`Na ${inn(kr)} nastavi samo privzeto pot.`,bf&&bf.hard),note:'IPv6 naslove piši v skrajšani obliki z malimi črkami, kot na sliki.'};
}},

/* ---------- redistribucija ---------- */
{id:'redist',name:'Redistribucija OSPF ↔ EIGRP',desc:'Usmerjevalnik na meji dveh domen prenaša poti v obe smeri; v vsaki domeni je en ali več usmerjevalnikov.',gen:p=>{
  // m = mejni usmerjevalnik; L = usmerjevalniki leve domene; mejni LAN (če ga ima) spada v levo domeno
  const S=[{w:860,h:380,r:[[150,140],[430,140],[710,140]],e:[[0,1],[1,2]],lan:[[0,150,300],[2,710,300]],m:1,L:[0],u:3},
    {w:960,h:380,r:[[110,140],[360,140],[610,140],[860,140]],e:[[0,1],[1,2],[2,3]],lan:[[0,110,300],[3,860,300]],m:2,L:[0,1]},
    {w:900,h:440,r:[[250,120],[250,320],[520,220],[780,220]],e:[[0,2],[1,2],[2,3]],lan:[[0,70,120],[1,70,320],[3,780,370]],m:2,L:[0,1]},
    {w:900,h:440,r:[[250,120],[250,320],[520,220],[780,220]],e:[[0,1],[0,2],[1,2],[2,3]],lan:[[1,70,320],[3,780,370]],m:2,L:[0,1]},
    {w:900,h:400,r:[[150,140],[470,140],[750,140]],e:[[0,1],[1,2]],lan:[[0,150,310],[1,330,310],[2,750,310]],m:1,L:[0],u:3}];
  const P=plan(p),pid=p.pick([1,10,100]),as=p.pick([10,100,200]),met=p.pick(['10000 100 255 1 1500','100000 10 255 1 1500']),levo=p.int(0,1)===0?'o':'e',desno=levo==='o'?'e':'o',O=oblika(p,S),G=omr(p,P,O),rs=G.rs,m=O.m,B=rs[m],bx=O.r[m][0];
  const dom=i=>i===m?null:O.L.includes(i)?levo:desno,ime=x=>x==='o'?`OSPF ${pid} · area 0`:`EIGRP AS ${as}`,vm=(i,x)=>G.D[i].ifs.filter(f=>f.k==='r'?dom(i===m?f.so[0]:i)===x:(i===m?levo:dom(i))===x);
  G.nodes.find(n=>n.id===B).sub=['ASBR'];
  const topo=G.topo({zones:[{x:20,y:30,w:bx-20,h:O.h-50,label:ime(levo)},{x:bx,y:30,w:O.w-20-bx,h:O.h-50,label:ime(desno)}]});
  const nw=(d,f,o)=>[R(d,'router'),`Oglašuj ${f.n.cidr}.`,[`network ${f.n.addr} ${f.n.wild}`,`network ${f.ip} 0.0.0.0`].map(c=>c+(o?' area 0':''))],pas=(d,F)=>F.filter(f=>f.k==='lan').map(f=>[R(d,'router'),`${SH(f.i)} naj bo pasiven.`,`passive-interface ${f.i}`]);
  const os=(d,F,...x)=>[[R(d,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],...F.map(f=>nw(d,f,1)),...pas(d,F),...x],ei=(d,F,...x)=>[[R(d,'c'),`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`],[R(d,'router'),'Izklopi samodejno povzemanje.','no auto-summary'],...F.map(f=>nw(d,f)),...pas(d,F),...x];
  const T=[],sos=x=>inn(vm(m,x).filter(f=>f.k==='r').map(f=>rs[f.so[0]])),ml=x=>vm(m,x).some(f=>f.k==='lan')?` ter svoj LAN (tja naj ne gredo ${x==='o'?'OSPF':'EIGRP'} paketi)`:'',en=x=>vm(m,x).filter(f=>f.k==='r').length>1?'povezavi':'povezavo';let prva=!p.addr;const uv=()=>{const x=prva?NOADDR+' ':'';prva=false;return x};
  if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,adrIf(G,i))));
  ['o','e'].forEach(x=>rs.forEach((d,i)=>{if(dom(i)!==x)return;const F=vm(i,x),l=F.some(f=>f.k==='lan');
    T.push(x==='o'?{dev:d,title:'OSPF na '+d,req:`${uv()}Na ${d} zaženi OSPF ${pid} in z nadomestnimi maskami oglašuj vsa njegova omrežja v area 0.${l?' Proti LAN naj ne gredo OSPF paketi.':''}`,steps:os(d,F)}
      :{dev:d,title:'EIGRP na '+d,req:`Na ${d} zaženi klasični EIGRP AS ${as} brez samodejnega povzemanja in z nadomestnimi maskami oglašuj vsa njegova omrežja.${l?' Proti LAN naj ne gredo EIGRP paketi.':''}`,steps:ei(d,F)})}));
  T.push({dev:B,title:'OSPF in uvoz EIGRP',req:`Na ${B} zaženi OSPF ${pid}, oglašuj ${en('o')} proti ${sos('o')}${ml('o')} v area 0 in v OSPF uvozi vse poti EIGRP AS ${as} skupaj s podomrežji.`,steps:os(B,vm(m,'o'),[R(B,'router'),`Uvozi EIGRP ${as} s podomrežji.`,`redistribute eigrp ${as} subnets`])});
  T.push({dev:B,title:'EIGRP in uvoz OSPF',req:`Na ${B} zaženi EIGRP AS ${as} brez samodejnega povzemanja, oglašuj ${en('e')} proti ${sos('e')}${ml('e')} in v EIGRP uvozi poti OSPF ${pid} z metriko ${met} (pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU).`,steps:ei(B,vm(m,'e'),[R(B,'router'),`Uvozi OSPF ${pid} z metriko ${met}.`,`redistribute ospf ${pid} metric ${met}`])});
  const bf=bfdDel(p,rs.map((d,i)=>[d,vm(i,'o').filter(f=>f.k==='r').map(f=>f.i)]).filter(x=>x[1].length)),A=rs.find((_,i)=>dom(i)==='o'),vO=rs.filter((_,i)=>dom(i)==='o'),vE=rs.filter((_,i)=>dom(i)==='e');T.push(...bf.T);
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži OSPF poti${bf.hard?', nato še sosede BFD':''}.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(A)]});
  return{topo,tasks:T,hard:NVV(NVD('OSPF',`Na ${inn([...vO,B])} nastavi **OSPF**`,`Uporabi proces ${pid} in area 0, LAN-i naj bodo pasivni.`,bf.hard.replace('povezavah med usmerjevalniki','povezavah v delu z OSPF')),NVD('EIGRP',`Na ${inn([...vE,B])} nastavi klasični **EIGRP**`,`Uporabi AS ${as} brez samodejnega povzemanja, LAN-i naj bodo pasivni.`),NVD('RED',`Na ${B}, ki je na meji, izvedi **redistribucijo** v obe smeri`,O.lan.some(l=>l[0]===m)&&`LAN za ${B} je v ${levo==='o'?'OSPF':'EIGRP'}.`,'Poti EIGRP uvozi v OSPF s podomrežji.',`Poti OSPF uvozi v EIGRP z metriko ${met}.`))};
}},

/* ---------- OSPF več območij ---------- */
{id:'ospfstub',name:'OSPF stub območja',desc:'Stub, totally stubby in NSSA: katere poti smejo v območje. Eno ali dve območji, en ali dva ABR.',gen:p=>{
  // oblike: 0 en ABR, 1 dva ABR (default-cost), 2 dve območji različnega tipa, 3 veriga dveh usmerjevalnikov v območju, 4 dva usmerjevalnika za istim ABR
  const P=plan(p),nm=names(p,5,'R'),pid=p.pick([1,1,10,100]),na=p.int(0,1)===1,ob=p.pick([0,1,2,3,4]),a1=p.pick([1,10,20,51]),a2=a1+p.pick([1,10]);
  const k1=ob===1?p.pick(['stub','tot']):p.pick(['stub','tot','nssa','tnssa']),k2=/nssa/.test(k1)?p.pick(['stub','tot']):p.pick(['nssa','tnssa']);
  const [A,B,C,D]=nm,rt={},pr=d=>(rt[d]=rt[d]||{P:rports(p),k:0,I:[]}).P[rt[d].k++],NS={},LO0={};
  const dev=ob===0?[A,B,C]:ob===1?[A,B,D]:[A,B,C,D];dev.forEach((d,i)=>{pr(d);rt[d].k=0;LO0[d]=P.lo(i+1)});
  const lk=[],lan=[],T=[];
  const veza=(x,y,ar,o)=>{const n=P.link(),i=pr(x),j=pr(y);rt[x].I.push([i,n.host(1),n,ar,1,y]);rt[y].I.push([j,n.host(2),n,ar,1,x]);lk.push({a:x,b:y,la:lbl(i,n.host(1)),lb:lbl(j,n.host(2)),mid:n.cidr,...o});return[i,j]};
  const uporab=(x,ar,pc,o)=>{const n=P.lan(),i=pr(x),g=gwOf(P,n);rt[x].I.push([i,g,n,ar,0]);lk.push({a:x,b:pc,la:lbl(i,g),mid:n.cidr,...o});lan.push([pc,pcOf(P,n)])};
  const zunaj=(x,cl,o)=>{const n=P.link(),i=pr(x);rt[x].I.push([i,n.host(2),n,null,0]);lk.push({a:x,b:cl,la:lbl(i,n.host(2)),lb:oct(n.host(1)),mid:n.cidr,w:1,...o});return n.host(1)};
  // naprave: X = [usmerjevalniki v območju 1], M = [ABR], J = usmerjevalnik z izhodom v internet
  const X=ob===3||ob===4?[A,D]:[A],M=ob===1?[B,D]:[B],J=ob===1?B:C,Y=ob===2?[D]:[];let isp,topo;
  const z=(x,y,w,h,label)=>({x,y,w,h,label}),r=(id,x,y,subPos)=>({id,t:'r',x,y,sub:['Lo0',LO0[id]+'/32'],subPos}),pc=(id,x,y,sp)=>({id,t:'pc',x,y,get sub(){return[(lan.find(l=>l[0]===id)||[])[1]]},subPos:sp}),cl=(id,x,y,sp)=>({id,t:'cloud',x,y,subPos:sp});
  const par1=/nssa/.test(k1),par2=ob===2&&/nssa/.test(k2),PA=ob===3||ob===4?D:A;let nx={};
  if(ob===0){veza(A,B,a1);veza(B,C,0);isp=zunaj(C,'ISP');uporab(A,a1,'PC-A',{ms:-1});uporab(C,0,'PC-C',{side:-1});if(par1)nx[A]=zunaj(A,'PARTNER',{side:-1,ms:1});
    topo={w:900,h:430,zones:[z(20,30,440,380,'area '+a1),z(460,30,420,380,'area 0')],nodes:[r(A,190,150,'t'),r(B,460,150,'t'),r(C,710,150,'t'),pc('PC-A',par1?100:190,330),...(par1?[cl('PARTNER',320,330)]:[]),pc('PC-C',620,330),cl('ISP',810,330)]}}
  else if(ob===1){veza(A,B,a1,{ms:-1});veza(A,D,a1,{side:-1,ms:1});veza(B,D,0);uporab(A,a1,'PC-A');isp=zunaj(B,'ISP',{side:-1});uporab(D,0,'PC-D',{side:-1});
    topo={w:900,h:560,zones:[z(20,20,860,276,'area '+a1),z(20,296,860,244,'area 0')],nodes:[r(A,450,130,'r'),pc('PC-A',190,130),r(B,250,330,'l'),r(D,650,330,'r'),cl('ISP',250,480),pc('PC-D',650,480)]};}
  else if(ob===2){veza(A,B,a1);veza(D,B,a2,{side:-1});veza(B,C,0,{side:-1});uporab(A,a1,'PC-A',{ms:-1});uporab(D,a2,'PC-D',{side:-1});isp=zunaj(C,'ISP');if(par1)nx[A]=zunaj(A,'PARTNER',{side:-1,ms:1});if(par2)nx[D]=zunaj(D,'PARTNER',{ms:-1});
    topo={w:960,h:580,zones:[z(20,30,420,340,'area '+a1),z(520,30,420,340,'area '+a2),z(300,370,360,190,'area 0')],nodes:[r(A,200,130,'t'),r(B,480,330,'t'),r(D,760,130,'t'),pc('PC-A',par1?100:200,310),...(par1?[cl('PARTNER',330,310)]:[]),pc('PC-D',par2?860:760,310),...(par2?[cl('PARTNER',630,310)]:[]),r(C,480,500,'b'),cl('ISP',760,500)]}}
  else if(ob===3){veza(D,A,a1);veza(A,B,a1);veza(B,C,0);uporab(D,a1,'PC-D',{ms:-1});if(par1)nx[D]=zunaj(D,'PARTNER',{side:-1,ms:1});isp=zunaj(C,'ISP',{side:-1});uporab(A,a1,'PC-A',{side:-1});
    topo={w:1040,h:430,zones:[z(20,30,640,380,'area '+a1),z(660,30,360,380,'area 0')],nodes:[r(D,170,150,'t'),r(A,430,150,'t'),r(B,660,150,'t'),r(C,890,150,'t'),pc('PC-D',par1?90:170,330),...(par1?[cl('PARTNER',290,330)]:[]),pc('PC-A',430,330),cl('ISP',890,330)]}}
  else{veza(A,B,a1);veza(D,B,a1,{side:-1});veza(B,C,0);uporab(A,a1,'PC-A',{ms:-1});uporab(D,a1,'PC-D',{side:-1});isp=zunaj(C,'ISP');if(par1)nx[D]=zunaj(D,'PARTNER',{ms:-1});
    topo={w:1000,h:620,zones:[z(20,20,520,580,'area '+a1),z(540,20,440,580,'area 0')],nodes:[r(A,320,120,'t'),r(D,320,470,'b'),r(B,540,295,'t'),r(C,820,295,'t'),pc('PC-A',95,120),pc('PC-D',95,par1?550:470),...(par1?[cl('PARTNER',95,370)]:[]),cl('ISP',820,480)]}}
  topo.links=lk;topo.razp=1;topo.nodes=topo.nodes.map(n=>({...n}));
  const zn=p.pick(['198.18.'+2*p.int(1,40)+'.0','172.31.'+p.int(1,200)+'.0']),pn=p.pick(['192.168.','10.200.'])+p.int(201,250)+'.0',Zn=Net(ip2n(zn),24),Pn=Net(ip2n(pn),24);
  const KAJ={stub:'ne dobi zunanjih poti, poti iz drugih območij pa ostanejo',tot:'od drugod dobi samo privzeto pot',nssa:'ne dobi tujih zunanjih poti, svoje (do partnerja) pa sme uvoziti; ABR mu pošlje privzeto pot',tnssa:'od drugod dobi samo privzeto pot, svoje zunanje poti (do partnerja) pa sme uvoziti'},IMEK={stub:'stub',tot:'totally stubby',nssa:'NSSA',tnssa:'totally NSSA'};
  topo.legend=[['Območje','Zahteva'],[`area ${a1}`,KAJ[k1]],...(ob===2?[[`area ${a2}`,KAJ[k2]]]:[])];topo.legends=[[['Podatki','Vrednost'],['Zunanje omrežje za ISP',Zn.cidr],...(par1||par2?[['Omrežje partnerja',Pn.cidr]]:[])]];
  if(p.addr)dev.forEach(d=>T.push(addrTask(d,[...rt[d].I.map(x=>x.slice(0,3)),['Loopback0',LO0[d],Net(ip2n(LO0[d]),32)]])));
  const obm=d=>X.includes(d)?a1:Y.includes(d)?a2:0;let prvi=true;
  dev.forEach(d=>{const I=rt[d].I.filter(x=>x[3]!==null),L=I.filter(x=>!x[4]),lo=obm(d),S=[[R(d,'c'),`Zaženi OSPF proces ${pid}.`,`router ospf ${pid}`],[R(d,'router'),`Nastavi router-id ${LO0[d]}.`,`router-id ${LO0[d]}`]];
    if(!na){S.push([R(d,'router'),`Oglašuj Loopback0 (${LO0[d]}/32) v area ${lo}.`,`network ${LO0[d]} 0.0.0.0 area ${lo}`]);I.forEach(([,ip,n,ar])=>S.push([R(d,'router'),`Oglašuj ${n.cidr} v area ${ar}.`,[`network ${n.addr} ${n.wild} area ${ar}`,`network ${ip} 0.0.0.0 area ${ar}`]]))}
    L.forEach(x=>S.push([R(d,'router'),`${SH(x[0])} naj bo pasiven.`,`passive-interface ${x[0]}`]));
    if(na)[...I,['Loopback0',,,lo]].forEach(x=>S.push([R(d,/router/.test(S[S.length-1][0])?'router':'if'),`Odpri ${SH(x[0])}.`,`interface ${x[0]}`],[R(d,'if'),`Vključi ga v OSPF ${pid}, area ${x[3]}.`,`ip ospf ${pid} area ${x[3]}`]));
    T.push({dev:d,title:'OSPF na '+d,req:`${prvi&&!p.addr?NOADDR+' ':''}Na ${d} zaženi OSPF proces ${pid} z router-id Loopback0 in ${na?'neposredno na vmesnikih vključi':'z natančnimi nadomestnimi maskami oglašuj'} Loopback0${M.includes(d)?' (area 0)':''} in vsa omrežja ${d}-ja v ${na?'območja':'območjih'} s slike${rt[d].I.length>I.length?'; povezave proti oblaku ne oglašuj':''}.${L.length?' Proti računalnikom naj ne gredo OSPF paketi.':''}`,steps:S});prvi=false});
  T.push({dev:J,title:'Zunanje poti na '+J,req:`Na ${J} nastavi privzeto pot in pot do zunanjega omrežja iz tabele, obe proti ISP. V OSPF razširi privzeto pot in uvozi statične poti skupaj s podomrežji.`,steps:[[R(J,'c'),`Privzeta pot prek ${isp}.`,`ip route 0.0.0.0 0.0.0.0 ${isp}`],[R(J,'c'),`Pot do ${Zn.cidr} prek ${isp}.`,`ip route ${Zn.addr} ${Zn.mask} ${isp}`],[R(J,'c'),`Odpri OSPF ${pid}.`,`router ospf ${pid}`],[R(J,'router'),'Razširi privzeto pot.','default-information originate'],[R(J,'router'),'Uvozi statične poti s podomrežji.','redistribute static subnets']]});
  // tip območja: na ABR in na vseh usmerjevalnikih v območju
  const [dc1,dc2]=p.pick([[10,100],[5,50],[10,200]]),tip=(ar,k,N,Q)=>{const gl=/nssa/.test(k)?'nssa':'stub',rep={stub:'',tot:' no-summary',nssa:' default-information-originate',tnssa:' no-summary'}[k];
    N.forEach((d,i)=>{const S=[[R(d,'c'),`Odpri OSPF ${pid}.`,`router ospf ${pid}`],[R(d,'router'),`Območje ${ar} nastavi kot ${IMEK[k]}${rep?` (${k==='nssa'?'s privzeto potjo':'brez povzetkov drugih območij'})`:''}.`,`area ${ar} ${gl}${rep}`]];
      if(N.length>1)S.push([R(d,'router'),`Privzeta pot v območje ${ar} naj ima strošek ${i?dc2:dc1}.`,`area ${ar} default-cost ${i?dc2:dc1}`]);
      T.push({dev:d,title:`Tip območja ${ar} na ${d}`,req:`${d} je ABR. Nastavi mu tip območja ${ar}: ${KAJ[k]}.${N.length>1?` Privzeta pot, ki jo pošlje v območje, naj ima strošek ${i?dc2:dc1}.`:''}`,steps:S})});
    Q.forEach(d=>T.push({dev:d,title:`Tip območja ${ar} na ${d}`,req:`Na ${d} nastavi isti tip območja ${ar} kot na ABR, sicer sosedstvo pade.`,steps:[[R(d,'c'),`Odpri OSPF ${pid}.`,`router ospf ${pid}`],[R(d,'router'),`Območje ${ar} nastavi kot ${gl==='stub'?'stub':'NSSA'}.`,`area ${ar} ${gl}`]]}))};
  tip(a1,k1,M,X);if(ob===2)tip(a2,k2,M,Y);
  const uv=d=>T.push({dev:d,title:'Pot do partnerja na '+d,req:`Na ${d} nastavi statično pot do omrežja partnerja iz tabele in jo uvozi v OSPF skupaj s podomrežji.`,steps:[[R(d,'c'),`Pot do ${Pn.cidr} prek ${nx[d]}.`,`ip route ${Pn.addr} ${Pn.mask} ${nx[d]}`],[R(d,'c'),`Odpri OSPF ${pid}.`,`router ospf ${pid}`],[R(d,'router'),'Uvozi statične poti s podomrežji.','redistribute static subnets']]});
  Object.keys(nx).forEach(uv);
  const bf=bfdDel(p,dev.map(d=>[d,rt[d].I.filter(x=>x[4]).map(x=>x[0])]));T.push(...bf.T);
  T.push({dev:A,title:'Preveri poti v območju',req:`Na ${A} se vrni v privilegirani način in prikaži OSPF poti: katerih v območju ${a1} ni več in od kod je privzeta pot?${bf.hard?' Nato preveri še sosede BFD.':''}`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(A)]},
    {dev:B,title:'Preveri tip območja',req:`Na ${B} se vrni v privilegirani način in prikaži podatke procesa OSPF: pri vsakem območju piše njegov tip.`,steps:[[R(B,'c'),'Vrni se v privilegirani način.','end'],[R(B),'Prikaži proces OSPF.','show ip ospf']]});
  return{topo,tasks:T,hard:NVD('OSPF',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **OSPF** med ${inn(dev)}`,`Uporabi proces ${pid}, router-id naj bo Loopback0.`,na&&'Vklopi ga na vmesnikih.','Omrežja in Loopback0 daj v območja s slike, Loopback0 na ABR v area 0. LAN-i naj bodo pasivni.',`Na ${J} nastavi privzeto pot proti ISP in pot do zunanjega omrežja iz tabele ter obe razširi v OSPF.`,`Območje ${a1} ${KAJ[k1]}.`,ob===2&&`Območje ${a2} ${KAJ[k2]}.`,ob===1&&`${B} in ${D} sta ABR: privzeta pot v območje ${a1} naj ima na ${B} strošek ${dc1}, na ${D} ${dc2}.`,...Object.keys(nx).map(d=>`Na ${d} nastavi statično pot do omrežja partnerja in jo uvozi v OSPF.`),bf.hard)};
}},
{id:'ospfarea',name:'OSPF z več območji',desc:'Eno ali dve območji ob area 0, en ali dva ABR: povzemanje dveh LAN-ov, po izbiri stub.',gen:p=>{
  // X = {usmerjevalnik: območje 1 ali 2} (ostali so v area 0), M = ABR, S = {območje: [LAN-a, ki ju ABR povzame]}, z = okvirji [območje, x, y, w, h], v = kje preveriš poti
  const L=[{w:820,h:420,r:[[200,150],[430,150],[690,150]],e:[[0,1],[1,2]],lan:[[0,90,330],[0,310,330],[2,690,330]],X:{0:1},M:[1],S:{1:[0,1]},z:[[1,20,30,410,370],[0,430,30,370,370]],v:2,u:3},
    {w:900,h:560,r:[[450,130,'r'],[250,330,'l'],[650,330,'r']],e:[[0,1],[0,2],[1,2]],lan:[[0,190,75],[0,190,205],[2,650,480]],X:{0:1},M:[1,2],S:{1:[0,1]},z:[[1,20,20,860,276],[0,20,296,860,244]],v:1,u:3},
    {w:1040,h:420,r:[[170,150],[400,150],[640,150],[870,150]],e:[[0,1],[1,2],[2,3]],lan:[[0,90,330],[0,270,330],[3,780,330],[3,950,330]],X:{0:1,3:2},M:[1,2],S:{1:[0,1],2:[2,3]},z:[[1,20,30,380,370],[0,400,30,240,370],[2,640,30,380,370]],v:3},
    {w:960,h:580,r:[[200,130],[480,330],[760,130],[480,500,'b']],e:[[0,1],[2,1],[1,3]],lan:[[0,100,310],[0,310,310],[2,760,310],[3,760,500]],X:{0:1,2:2},M:[1],S:{1:[0,1]},z:[[1,20,30,420,340],[2,520,30,420,340],[0,300,370,640,190]],v:3},
    {w:1040,h:420,r:[[170,150],[430,150],[660,150],[890,150]],e:[[0,1],[1,2],[2,3]],lan:[[0,90,330],[0,270,330],[3,890,330]],X:{0:1,1:1},M:[2],S:{1:[0,1]},z:[[1,20,30,640,370],[0,660,30,360,370]],v:3},
    {w:1000,h:600,r:[[320,120],[320,470,'b'],[540,295],[820,295]],e:[[0,2],[1,2],[2,3]],lan:[[0,95,120],[1,95,470],[3,820,480]],X:{0:1,1:1},M:[2],S:{1:[0,1]},z:[[1,20,20,520,560],[0,540,20,440,560]],v:3},
    {w:820,h:420,r:[[200,150],[430,150]],e:[[0,1]],lan:[[0,90,330],[0,310,330],[1,680,150]],X:{0:1},M:[1],S:{1:[0,1]},z:[[1,20,30,410,370],[0,430,30,370,370]],v:0}];
  const P=plan(p),O=oblika(p,L),F=O.lan.map(()=>P.lan()),pid=p.pick([1,10]),a1=p.pick([1,10,20]),A=[0,a1,a1+p.pick([1,10])],sm={};let q=0;
  Object.entries(O.S).forEach(([k,[i,j]])=>{[F[i],F[j]]=P.par();sm[k]=Net(F[i].base,23)});
  const G=omr(p,{...P,lan:()=>F[q++]},O),rs=G.rs,st=p.int(0,1)?p.pick([...new Set(Object.values(O.X))]):0;
  // območje povezave: tisto, v katerem je usmerjevalnik, ki ni ABR; med dvema ABR je area 0
  const na=(i,f)=>f.k==='lan'?O.X[i]||0:O.X[i]||O.X[f.so[0]]||0,abr=k=>O.M.filter(i=>G.D[i].ifs.some(f=>na(i,f)===k)),za=k=>inn([...new Set(O.S[k].map(q=>rs[O.lan[q][0]]))]);
  O.M.forEach(i=>{G.nodes[i].sub=['ABR']});
  const topo=G.topo({zones:O.z.map(([k,x,y,w,h])=>({x,y,w,h,label:`area ${A[k]}${k&&k===st?' (stub)':''}`}))}),T=[];
  if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,adrIf(G,i))));
  rs.forEach((d,i)=>{const I=G.D[i].ifs,l=I.filter(f=>f.k==='lan'),m=O.M.includes(i),K=Object.keys(O.S).map(Number).filter(k=>m&&abr(k).includes(i)),vS=st&&(O.X[i]===st||m&&abr(st).includes(i));
    T.push({dev:d,title:(m?'ABR ':'OSPF na ')+d,req:`${i||p.addr?'':NOADDR+' '}Na ${d} zaženi OSPF ${pid} in z nadomestnimi maskami oglašuj vsa njegova omrežja v ${m?'pravih območjih':'območju'} s slike.${l.length?l.length>1?' LAN vmesnika naj bosta pasivna.':' LAN vmesnik naj bo pasiven.':''}${K.map(k=>` LAN-a za ${za(k)} v area 0 oglašuj kot en sam povzetek (najmanjši, ki pokrije oba).`).join('')}${vS?` Območje ${A[st]} je stub.`:''}`,steps:[
      [R(d,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],...I.map(f=>[R(d,'router'),`Oglašuj ${f.n.cidr} v area ${A[na(i,f)]}.`,[`network ${f.n.addr} ${f.n.wild} area ${A[na(i,f)]}`,`network ${f.ip} 0.0.0.0 area ${A[na(i,f)]}`]]),
      ...l.map(f=>[R(d,'router'),`${SH(f.i)} naj bo pasiven.`,`passive-interface ${f.i}`]),...K.map(k=>[R(d,'router'),`Povzetek ${sm[k].cidr} za area ${A[k]}.`,`area ${A[k]} range ${sm[k].addr} ${sm[k].mask}`]),
      ...(vS?[[R(d,'router'),`Območje ${A[st]} nastavi kot stub.`,`area ${A[st]} stub`]]:[])]})});
  const bf=bfdDel(p,rs.map((d,i)=>[d,G.D[i].ifs.filter(f=>f.k==='r').map(f=>f.i)])),V=rs[O.v];T.push(...bf.T);
  T.push({dev:V,title:'Preveri',req:`Na ${V} se vrni v privilegirani način in prikaži OSPF poti (${O.M.includes(O.v)?'povzetek kaže na Null0, da ne nastane zanka':O.X[O.v]?'poti iz drugih območij imajo oznako O IA':'povzetek je oznaka O IA'})${bf.hard?', nato še sosede BFD':''}.`,steps:[[R(V,'c'),'Vrni se v privilegirani način.','end'],[R(V),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(V)]});
  return{topo,tasks:T,hard:NVD('OSPF',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **OSPF** med ${inn(rs)}`,`Uporabi proces ${pid}. Omrežja daj v območja s slike, LAN-i naj bodo pasivni.`,...Object.keys(O.S).map(k=>`Na ${inn(abr(+k).map(i=>rs[i]))} (ABR) LAN-a za ${za(k)} v area 0 oglašuj kot en povzetek.`),st&&`Območje ${A[st]} je stub.`,bf.hard)};
}},

/* ---------- IPsec čez GRE ---------- */
{id:'ipsec',name:'IPsec (IKEv2) čez GRE',desc:'GRE tuneli med centralo in eno ali dvema podružnicama, zaščiteni z IKEv2 in IPsec profilom, poti čez tunel.',gen:p=>{
  const P=plan(p),key='Skills@2027',pr=p.pick(['PROP','IKE-PROP']),pol=p.pick(['POL','IKE-POL']),kr=p.pick(['KR','IKE-KR']),pf=p.pick(['PROF','IKE-PROF']),ts=p.pick(['TS','TSET']),ip2=p.pick(['IPSEC','IPSEC-PROF']);
  const V=vpn(p,P,'GRE/IPsec'),{L,H,not,vec}=V,T=p.addr?[...V.addr]:[],topo={...V.topo,legend:[['IPsec','Vrednost'],['IKEv2 proposal',`${pr}: aes-cbc-256, sha256, DH 14`],['Politika / keyring / profil',`${pol} / ${kr} / ${pf}`],['Transform-set',`${ts}: esp-aes 256, esp-sha-hmac`],['IPsec profil',ip2],['Skupni ključ',key]]};
  L.forEach((l,i)=>{const d=l.d,Z=V.tun(i),w=l.wan,dv=Z.length>1,za=Z.flatMap(t=>t.za.map(n=>({n,t}))),peer=t=>dv?t.d:'DRUGI';
    T.push({dev:d,title:'Tunel na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} nastavi privzeto pot proti ponudniku, ustvari ${Z.map(t=>t.tu+(dv?` proti ${t.d}`:'')).join(' in ')} z naslovom s slike (izvor = vmesnik proti ponudniku, cilj = javni naslov druge strani) in nastavi ${za.length>1?'statične poti do vseh oddaljenih LAN-ov':'statično pot do LAN-a druge strani'} čez tunel.`,steps:[
      [R(d,'c'),`Privzeta pot prek ${w.gw}.`,`ip route 0.0.0.0 0.0.0.0 ${w.gw}`],...Z.flatMap((t,q)=>[[R(d,q?'if':'c'),`Odpri ${t.tu}.`,`interface ${t.tu}`],[R(d,'if'),`Nastavi naslov ${t.moj}/30.`,`ip address ${t.moj} 255.255.255.252`],
      [R(d,'if'),`Izvor tunela ${SH(w.i)}.`,`tunnel source ${w.i}`],[R(d,'if'),`Cilj tunela ${t.cilj}.`,`tunnel destination ${t.cilj}`]]),...za.map(({n,t},q)=>[R(d,q?'c':'if'),`Pot do ${n.cidr} prek ${t.drugi}.`,`ip route ${n.addr} ${n.mask} ${t.drugi}`])]});
    T.push({dev:d,title:'IKEv2 na '+d,req:`Na ${d} ustvari IKEv2 proposal, politiko, keyring in profil po tabeli. ${dv?'Keyring ima za vsako podružnico svoj peer (ime = ime njenega usmerjevalnika) z njenim javnim naslovom in skupnim ključem; profil ujema oba naslova (maska /32)':'Keyring ima peer DRUGI z javnim naslovom druge strani in skupnim ključem; profil ujema ta naslov (maska /32)'} in obe strani overja s PSK.`,steps:[
      [R(d,'c'),`Ustvari proposal ${pr}.`,`crypto ikev2 proposal ${pr}`],[R(d,'ikev2-proposal'),'Šifriranje aes-cbc-256.','encryption aes-cbc-256'],[R(d,'ikev2-proposal'),'Integriteta sha256.','integrity sha256'],[R(d,'ikev2-proposal'),'DH skupina 14.','group 14'],
      [R(d,'ikev2-proposal'),`Ustvari politiko ${pol}.`,`crypto ikev2 policy ${pol}`],[R(d,'ikev2-policy'),`Uporabi proposal ${pr}.`,`proposal ${pr}`],
      [R(d,'ikev2-policy'),`Ustvari keyring ${kr}.`,`crypto ikev2 keyring ${kr}`],...Z.flatMap((t,q)=>[[R(d,q?'ikev2-keyring-peer':'ikev2-keyring'),`Dodaj peer ${peer(t)}.`,`peer ${peer(t)}`],[R(d,'ikev2-keyring-peer'),`Naslov ${t.cilj}.`,`address ${t.cilj}`],[R(d,'ikev2-keyring-peer'),`Ključ ${key}.`,`pre-shared-key ${key}`]]),
      [R(d,'ikev2-keyring-peer'),`Ustvari profil ${pf}.`,`crypto ikev2 profile ${pf}`],...Z.map(t=>[R(d,'ikev2-profile'),`Ujemaj ${t.cilj}/32.`,`match identity remote address ${t.cilj} 255.255.255.255`]),
      [R(d,'ikev2-profile'),'Oddaljena stran s PSK.','authentication remote pre-share'],[R(d,'ikev2-profile'),'Lokalna stran s PSK.','authentication local pre-share'],[R(d,'ikev2-profile'),`Keyring ${kr}.`,`keyring local ${kr}`]]});
    T.push({dev:d,title:'IPsec na '+d,req:`Na ${d} ustvari transform-set in IPsec profil po tabeli (z IKEv2 profilom) in z njim zaščiti ${Z.map(t=>t.tu).join(' in ')}.`,steps:[
      [R(d,'c'),`Ustvari transform-set ${ts}.`,`crypto ipsec transform-set ${ts} esp-aes 256 esp-sha-hmac`],[R(d,'cfg-crypto-trans'),`Ustvari IPsec profil ${ip2}.`,`crypto ipsec profile ${ip2}`],
      [R(d,'!ipsec-profile'),`Uporabi transform-set ${ts}.`,`set transform-set ${ts}`],[R(d,'!ipsec-profile'),`Uporabi IKEv2 profil ${pf}.`,`set ikev2-profile ${pf}`],
      ...Z.flatMap((t,q)=>[[R(d,q?'if':'!ipsec-profile'),`Odpri ${t.tu}.`,`interface ${t.tu}`],[R(d,'if'),`Zaščiti tunel s profilom ${ip2}.`,`tunnel protection ipsec profile ${ip2}`]])]})});
  T.push(...V.notT);
  T.push({dev:H,title:'Preveri',req:`Na ${H} se vrni v privilegirani način in prikaži IKEv2 varnostne povezave.`,steps:[[R(H,'c'),'Vrni se v privilegirani način.','end'],[R(H),'Prikaži IKEv2 SA.','show crypto ikev2 sa']]});
  return{topo,tasks:T,hard:NVV(NVD('GRE',`Poveži ${vec?`centralo ${H} s podružnicama ${inn(V.pod)}`:`${H} in ${V.pod[0]}`} s ${vec?'tuneloma':'tunelom'} **GRE** prek ponudnika`,vec?`Uporabi ${V.X.map(x=>`${x.tu} proti ${L[x.k].d}`).join(' in ')}.`:`Uporabi ${V.X[0].tu}.`,'Izvor tunela naj bo vmesnik proti ponudniku, cilj javni naslov druge strani.','Na vseh koncih nastavi privzeto pot proti ponudniku.'),NVD('IPSEC',`Promet v tunel${vec?'ih':'u'} zaščiti s tehnologijo **IKEv2/IPsec**`,'Algoritme, imena in skupni ključ (PSK) vzemi iz tabele.',`Peer je javni naslov druge strani${vec?', na centrali poimenovan po usmerjevalniku':''}.`),NVD('STAT',`LAN-i naj se dosežejo čez tunel${vec?'a':''} s **statičnimi potmi**`,not&&`LAN centrale je za ${not.d}: na ${not.d} nastavi samo privzeto pot proti ${H}, na ${H} pa pot do tega LAN-a.`))};
}},

/* ---------- varnost L2 ---------- */
{id:'l2sec',name:'Varnost L2',desc:'Port security, DHCP snooping in DAI na dostopnih stikalih: komu zaupati, je odvisno od tega, kje je strežnik DHCP.',gen:p=>{
  // r = DHCP je usmerjevalnik, l3 = DHCP je L3 stikalo, srv = DHCP je ločen strežnik (usmerjevalnik je samo prehod), dve = drugo stikalo za prvim
  const P=plan(p),SS=names(p,2,'S'),[R0]=names(p,1,'R'),M=p.pick(SMOD),v=p.pick([10,20,30,100,110]),ln=P.lan(24),a=p.int(2,M.nAcc-4),u1=p.shuffle(M.up),u2=p.pick(M.up),rp=rports(p)[0],O=p.pick(p.pt?['r','l3','dve']:['r','l3','srv','dve']);
  const max=p.pick([1,2,3]),vio=p.pick(['shutdown','restrict','protect']),l3=O==='l3',Rn=l3?p.pick(['DSW-1','DSW-01','L3-SW']):R0,S=SS[0],np=O==='srv'?2:O==='dve'?4:3,gw=gwOf(P,ln),srv=P.gwLast?ln.host(2):n2ip(ln.lastN);
  const dhcp=O==='srv'?'SRV':Rn,yR=190,nodes=[{id:Rn,t:l3?'l3':'r',x:110,y:yR,sub:O==='srv'?[]:l3?['DHCP strežnik',`VLAN ${v} ${oct(gw)}`]:['DHCP strežnik'],subPos:'t'},{id:S,t:'sw',x:400,y:yR}],links=[{a:Rn,b:S,la:l3?'G1/0/1':lbl(rp,gw),lb:SH(u1[0]),mid:O==='srv'?'':'zaupanja vreden'}];
  if(O==='srv'){nodes.push({id:'SRV',t:'srv',x:690,y:yR-60,sub:['DHCP strežnik',srv],subPos:'b'});links.push({a:S,b:'SRV',la:SH(u1[1])})}
  // D = stikala: {d, vrata računalnikov, zaupanja vredna vrata za DHCP in ARP, trunki}
  const D=[{d:S,rng:M.rng(a,a+(O==='dve'?1:np-1)),dt:[O==='srv'?u1[1]:u1[0]],at:O==='srv'?[u1[0],u1[1]]:[u1[0]],tr:O==='dve'?[u1[1]]:[],do:O==='srv'?`${Rn} in SRV`:Rn}];
  if(O==='dve'){nodes.push({id:SS[1],t:'sw',x:690,y:yR});links.push({a:S,b:SS[1],la:SH(u1[1]),lb:SH(u2),mid:'trunk'});D.push({d:SS[1],rng:M.rng(a+1,a+2),dt:[u2],at:[u2],tr:[u2],do:S})}
  const xp=O==='dve'?[320,480,620,780]:O==='srv'?[300,500]:[220,400,580];xp.forEach((x,i)=>{const s=O==='dve'&&i>1?1:0;nodes.push({id:'PC'+(i+1),t:'pc',x,y:360});links.push({a:SS[s],b:'PC'+(i+1),la:SH(M.acc(a+(s?1+i-2:i)))})});
  const topo={w:O==='dve'?870:800,h:420,razp:1,nodes,links,legend:[['Varnost','Vrednost'],['Uporabniški VLAN',`${v} (${ln.cidr})`],['Port security',`največ ${max} MAC, sticky, ob kršitvi ${vio}`],['DHCP strežnik',dhcp]]},T=[],dv=O==='dve';
  D.forEach(({d,rng,dt,at,tr,do:kam})=>{
    if(tr.length)T.push({dev:d,title:'Trunk',req:`Na ${d} nastavi povezavo proti ${d===S?SS[1]:S} kot trunk.`,steps:[[R(d,'c'),`Odpri ${SH(tr[0])}.`,`interface ${tr[0]}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk']]});
    T.push({dev:d,title:dv?'Vrata uporabnikov na '+d:'Vrata uporabnikov',req:`Na ${d} nastavi vrata proti računalnikom kot access v VLAN ${v} s PortFast in BPDU Guard. Vklopi port security po tabeli.`,steps:[
      [R(d,'c'),`Odpri ${SH(rng)}.`,`interface range ${rng}`],[R(d,'if-range'),'Nastavi vrata kot dostopna.','switchport mode access'],[R(d,'if-range'),`VLAN ${v}.`,`switchport access vlan ${v}`],
      [R(d,'if-range'),'Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],[R(d,'if-range'),'Vklopi BPDU Guard.','spanning-tree bpduguard enable'],
      [R(d,'if-range'),'Vklopi port security.','switchport port-security'],[R(d,'if-range'),`Največ ${max} MAC.`,`switchport port-security maximum ${max}`],
      [R(d,'if-range'),'Naučene MAC zapiši.','switchport port-security mac-address sticky'],[R(d,'if-range'),{restrict:'Ob kršitvi promet zavrzi in zapiši v dnevnik.',protect:'Ob kršitvi promet samo zavrzi, brez zapisa.',shutdown:'Ob kršitvi vrata ugasni.'}[vio],`switchport port-security violation ${vio}`]]});
    T.push({dev:d,title:'DHCP snooping',req:`Na ${d} vklopi DHCP snooping za VLAN ${v}, ne vstavljaj opcije 82 in kot zaupanja vredna nastavi samo vrata, za katerimi je strežnik DHCP (${O==='srv'?'SRV':'proti '+kam}).`,steps:[
      [R(d,'c'),'Vklopi DHCP snooping.','ip dhcp snooping'],[R(d,'c'),`Za VLAN ${v}.`,`ip dhcp snooping vlan ${v}`],[R(d,'c'),'Brez opcije 82.','no ip dhcp snooping information option'],
      ...dt.flatMap(i=>[[R(d,'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Zaupanja vreden za DHCP.','ip dhcp snooping trust']])]});
    T.push({dev:d,title:'Dynamic ARP Inspection',req:`Na ${d} vklopi DAI za VLAN ${v} (preverja ARP po tabeli DHCP snooping) in ${at.length>1?`vrata proti ${kam}, ki imata stalna naslova in ju v tej tabeli ni,`:`vrata proti ${kam}`} nastavi kot zaupanja vredna.`,steps:[
      [R(d,'c'),`DAI za VLAN ${v}.`,`ip arp inspection vlan ${v}`],...at.flatMap((i,q)=>[[R(d,q?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Zaupanja vreden za ARP.','ip arp inspection trust']])]})});
  T.push({dev:S,title:'Preveri',req:`Na ${S} se vrni v privilegirani način in prikaži stanje DHCP snooping ter port security.`,steps:[[R(S,'c'),'Vrni se v privilegirani način.','end'],[R(S),'Prikaži DHCP snooping.','show ip dhcp snooping'],[R(S),'Prikaži port security.','show port-security']]});
  return{topo,tasks:T,hard:NVV(NVD('VRATA',`Zaščiti uporabniška vrata na ${dv?inn(SS):S}`,`Vrata daj v VLAN ${v}.`,'Vklopi PortFast in BPDU Guard.','Vklopi port security po tabeli.'),NVD('L2SEC',`Na ${dv?inn(SS):S} vklopi **DHCP snooping** in **DAI**`,dv&&'Povezavo med stikaloma nastavi kot trunk.',`Zaščiti VLAN ${v}, brez opcije 82.`,`Za DHCP zaupaj samo vratom, za katerimi je strežnik DHCP (${dhcp}).`,O==='srv'?`Za ARP zaupaj samo vratom proti ${Rn} in SRV.`:'Za ARP zaupaj istim vratom.'))};
}},

/* ---------- upravljanje ---------- */
{id:'mgmt',name:'Upravljanje: NTP, syslog, AAA',desc:'NTP strežnik in odjemalci (usmerjevalniki, stikala), centralni syslog, AAA z lokalno bazo.',gen:p=>{
  // c = odjemalci usmerjevalniki, s = stikala (drugo je za prvim)
  const P=plan(p),RR=names(p,3,'R'),SS=names(p,2,'S'),p1=rports(p),lv=p.pick(['informational','warnings','notifications']),st=p.pick([2,3,4]),[nc,ns]=p.pick([[1,1],[1,1],[2,1],[0,2],[1,2]]);
  const R1=RR[0],ln=P.lan(24),gw=ln.host(1),srv=ln.host(p.pick([50,100,200])),sws=p.pickN([2,5,10,11],2).map(x=>ln.host(x)),U=p.shuffle(SMOD[1].up),C=RR.slice(1,1+nc).map((d,i)=>({d,n:P.link(),a:p1[1+i],b:rports(p)[0]}));
  const xs=ns>1?200:0,topo={w:760+xs,h:430,razp:1,nodes:[{id:R1,t:'r',x:360,y:110,sub:[`NTP stratum ${st}`],subPos:'t'},...C.map((c,i)=>({id:c.d,t:'r',x:i?100:640,y:110})),...SS.slice(0,ns).map((d,i)=>({id:d,t:'sw',x:360+i*330,y:300,sub:['VLAN 1 '+oct(sws[i])],subPos:i?'r':'b'})),{id:'SRV',t:'srv',x:110,y:300,sub:['syslog',srv]}],
   links:[...C.map(c=>({a:R1,b:c.d,la:lbl(c.a,c.n.host(1)),lb:lbl(c.b,c.n.host(2)),mid:c.n.cidr})),{a:R1,b:SS[0],la:lbl(p1[0],gw),lb:SH(U[0]),mid:ln.cidr},...(ns>1?[{a:SS[0],b:SS[1],la:SH(U[1]),lb:SH(U[0])}]:[]),{a:SS[0],b:'SRV'}],
   legend:[['Upravljanje','Vrednost'],['NTP strežnik',`${R1}, stratum ${st}`],['Syslog',`${srv}, stopnja ${lv}`],['AAA','prijava in EXEC z lokalno bazo']]};
  const aaa=d=>[[R(d,'c'),'Vklopi AAA.','aaa new-model'],[R(d,'c'),'Prijava z lokalno bazo.','aaa authentication login default local'],[R(d,'c'),'EXEC z lokalno bazo.','aaa authorization exec default local']];
  const log=d=>[[R(d,'c'),`Syslog ${srv}.`,`logging host ${srv}`],[R(d,'c'),`Stopnja ${lv}.`,`logging trap ${lv}`]];
  const T=[],ZS=SS.slice(0,ns),zad=ZS[ns-1];
  if(p.addr)T.push(addrTask(R1,[...C.map(c=>[c.a,c.n.host(1),c.n]),[p1[0],gw,ln]]),...C.map(c=>addrTask(c.d,[[c.b,c.n.host(2),c.n]])));
  T.push({dev:R1,title:'NTP strežnik',req:`${p.addr?'':NOADDR+' '}Na ${R1} nastavi NTP strežnik s stratumom iz tabele, pošiljaj syslog po tabeli in vklopi AAA z lokalno bazo za prijavo in EXEC.`,steps:[[R(R1,'c'),`NTP strežnik stratum ${st}.`,`ntp master ${st}`],...log(R1),...aaa(R1)]});
  C.forEach(({d,n})=>{const r1=n.host(1);T.push({dev:d,title:'Odjemalec '+d,req:`Na ${d} sinhroniziraj čas z ${R1} (naslov na skupni povezavi), pošiljaj syslog po tabeli in vklopi AAA z lokalno bazo. Privzeta pot naj gre proti ${R1}.`,steps:[
    [R(d,'c'),`Privzeta pot prek ${r1}.`,`ip route 0.0.0.0 0.0.0.0 ${r1}`],[R(d,'c'),`NTP strežnik ${r1}.`,`ntp server ${r1}`],...log(d),...aaa(d)]})});
  ZS.forEach((d,i)=>T.push({dev:d,title:'Upravljanje '+d,req:`Na ${d} nastavi upravljalski naslov na VLAN 1 s slike in privzeti prehod ${R1}. Sinhroniziraj čas z ${R1}, pošiljaj syslog in vklopi AAA z lokalno bazo.`,steps:[
    [R(d,'c'),'Odpri VLAN 1.','interface Vlan1'],[R(d,'if'),`Naslov ${sws[i]}/24.`,`ip address ${sws[i]} 255.255.255.0`],[R(d,'if'),'Prižgi.','no shutdown'],
    [R(d,'if'),`Privzeti prehod ${gw}.`,`ip default-gateway ${gw}`],[R(d,'c'),`NTP strežnik ${gw}.`,`ntp server ${gw}`],...log(d),...aaa(d)]}));
  T.push({dev:zad,title:'Preveri',req:`Na ${zad} se vrni v privilegirani način in prikaži stanje NTP.`,steps:[[R(zad,'c'),'Vrni se v privilegirani način.','end'],[R(zad),'Prikaži stanje NTP.','show ntp status']]});
  const od=[...C.map(c=>c.d),...ZS];
  return{topo,tasks:T,hard:NVD('UPR','Zagotovi enotno upravljanje naprav',`Strežnik **NTP** naj bo ${R1} (stratum ${st}), z njim sinhroniziraj ${inn(od)}.`,`Vse naprave naj pošiljajo **syslog** na ${srv} (stopnja ${lv}).`,'Na vseh napravah vklopi **AAA** z lokalno bazo.',`Na ${inn(ZS)} nastavi upravljalski naslov na VLAN 1 in privzeti prehod ${R1}.`,C.length&&`Na ${inn(C.map(c=>c.d))} nastavi privzeto pot proti ${R1}.`)};
}},

/* ---------- TFTP ---------- */
{id:'tftp',name:'TFTP: varnostne kopije',desc:'Konfiguracije usmerjevalnikov in stikal na strežnik TFTP (samodejno in ročno), usmerjevalnik kot strežnik TFTP za nove naprave.',gen:p=>{
  // c = usmerjevalniki za R1, s = stikala (drugo je za prvim); strežnik je v LAN-u za R1
  const P=plan(p),TF=tftpN(p),RR=names(p,3,'R'),SS=names(p,2,'S'),p1=rports(p),[nc,ns]=p.pick([[1,1],[2,1],[0,2],[1,2],[2,2]]);
  const R1=RR[0],ln=P.lan(24),gw=ln.host(1),srv=ln.host(p.pick([50,100,200])),sws=p.pickN([2,5,10,11],2).map(x=>ln.host(x)),U=p.shuffle(SMOD[1].up),C=RR.slice(1,1+nc).map((d,i)=>({d,n:P.link(),a:p1[1+i],b:rports(p)[0],lo:P.lo(i+2)})),L32=ip=>Net(ip2n(ip),32);
  const ZS=SS.slice(0,ns),zad=ZS[ns-1],topo={w:760+(ns>1?200:0),h:430,razp:1,nodes:[{id:R1,t:'r',x:360,y:110,sub:['ponuja '+TF.f],subPos:'t'},...C.map((c,i)=>({id:c.d,t:'r',x:i?100:640,y:110,sub:['Lo0',c.lo+'/32'],subPos:'t'})),...ZS.map((d,i)=>({id:d,t:'sw',x:360+i*330,y:300,sub:['VLAN 1 '+oct(sws[i])],subPos:i?'r':'b'})),{id:'SRV',t:'srv',x:110,y:300,sub:['TFTP',srv]}],
   links:[...C.map(c=>({a:R1,b:c.d,la:lbl(c.a,c.n.host(1)),lb:lbl(c.b,c.n.host(2)),mid:c.n.cidr})),{a:R1,b:SS[0],la:lbl(p1[0],gw),lb:SH(U[0]),mid:ln.cidr},...(ns>1?[{a:SS[0],b:SS[1],la:SH(U[1]),lb:SH(U[0])}]:[]),{a:SS[0],b:'SRV'}],
   legend:[['TFTP','Vrednost'],['Strežnik za kopije','SRV'],['Samodejna kopija',`ob shranjevanju in vsakih ${TF.n} minut`],['Datoteka na '+R1,`bootflash:${TF.f}, ACL ${TF.a}`]]};
  const T=[],kdo='omrežju, v katerem je SRV',KO=[[R1,p1[0]],...C.map(c=>[c.d,'Loopback0']),...ZS.map(d=>[d,'Vlan1'])];
  if(p.addr)T.push(addrTask(R1,[...C.map(c=>[c.a,c.n.host(1),c.n]),[p1[0],gw,ln]]),...C.map(c=>addrTask(c.d,[[c.b,c.n.host(2),c.n],['Loopback0',c.lo,L32(c.lo)]])));
  if(nc)T.push({dev:R1,title:'Poti do Loopback0',req:`${p.addr?'':NOADDR+' '}Na ${R1} nastavi statično pot do Loopback0 naprav${nc>1?'':'e'} ${inn(C.map(c=>c.d))} (naslov naslednjega skoka), da strežnik lahko odgovori.`,steps:C.map(c=>[R(R1,'c'),`Pot do ${c.lo}/32 prek ${c.n.host(2)}.`,`ip route ${c.lo} 255.255.255.255 ${c.n.host(2)}`])});
  C.forEach(c=>T.push({dev:c.d,title:'Privzeta pot na '+c.d,req:`Na ${c.d} nastavi privzeto pot proti ${R1}.`,steps:[[R(c.d,'c'),`Privzeta pot prek ${c.n.host(1)}.`,`ip route 0.0.0.0 0.0.0.0 ${c.n.host(1)}`]]}));
  ZS.forEach((d,i)=>T.push({dev:d,title:'Upravljalski naslov '+d,req:`Na ${d} nastavi upravljalski naslov na VLAN 1 s slike in privzeti prehod ${R1}.`,steps:[[R(d,'c'),'Odpri VLAN 1.','interface Vlan1'],[R(d,'if'),`Naslov ${sws[i]}/24.`,`ip address ${sws[i]} 255.255.255.0`],[R(d,'if'),'Prižgi.','no shutdown'],[R(d,'if'),`Privzeti prehod ${gw}.`,`ip default-gateway ${gw}`]],obm:{ime:'upravljanje',L:[],N:[d]}}));
  T.push(...KO.map(([d,i])=>TF.kop(d,i,srv,'SRV')),TF.srv(R1,ln,kdo),TF.pre(zad,gw,R1));
  T.push({dev:R1,title:'Preveri strežnik',req:`Na ${R1} se vrni v privilegirani način in prikaži vrstice tekoče konfiguracije z besedo »tftp«.`,steps:[[R(R1,'c'),'Vrni se v privilegirani način.','end'],[R(R1),'Prikaži nastavitve TFTP.','show running-config | include tftp']]},
    {dev:zad,title:'Preveri kopije',req:`Na ${zad} prikaži del tekoče konfiguracije, ki se začne z »archive«, in stanje arhiva.`,steps:[[R(zad),'Prikaži nastavitve arhiva.','show running-config | section archive'],[R(zad),'Prikaži stanje arhiva.','show archive']]});
  return{topo,tasks:T,hard:NVV(NVD('STAT','Zagotovi, da vse naprave dosežejo strežnik SRV',C.length&&`Na ${inn(C.map(c=>c.d))} nastavi privzeto pot proti ${R1}, na ${R1} pa statično pot do Loopback0 ${C.length>1?'teh naprav':'te naprave'}.`,`Na ${inn(ZS)} nastavi upravljalski naslov na VLAN 1 in privzeti prehod ${R1}.`),TF.hard('SRV',KO,R1,kdo,zad))};
}},

/* ---------- VTP v3 in MST ---------- */
{id:'vtpmst',name:'VTP v3 in MST',desc:'Primarni VTP strežnik razdeli VLAN-e in MST regijo, vrh drevesa po instancah; eno ali dve dostopni stikali.',gen:p=>{
  // stikali 0 in 1 sta jedro; pc = [stikalo, x, y]
  const S=[{w:700,h:460,s:[[190,110,'l'],[510,110,'r'],[350,300,'r']],e:[[0,1],[0,2],[1,2]],pc:[[2,120,300]]},
    {w:760,h:500,s:[[220,110,'l'],[540,110,'r'],[220,290,'l'],[540,290,'r']],e:[[0,1],[0,2],[0,3],[1,2],[1,3]],pc:[[2,220,430],[3,540,430]]}, // obe dostopni stikali na obe jedrni
    {w:760,h:500,s:[[220,110,'l'],[540,110,'r'],[220,290,'l'],[540,290,'r']],e:[[0,1],[0,2],[1,3],[2,3]],pc:[[2,220,430],[3,540,430]]}, // obroč
    {w:860,h:480,s:[[190,110,'l'],[510,110,'r'],[350,290,'b'],[680,290,'t']],e:[[0,1],[0,2],[1,2],[2,3]],pc:[[2,120,290],[3,680,410]]}]; // drugo dostopno stikalo je za prvim
  const[D1,D2]=p.pick([['DSW-1','DSW-2'],['D1','D2'],['DSW-'+p.pick(CITY),'DSW-B']]),AA=names(p,2,'S'),V=vlans(p,4),dom=p.pick(['skills','podjetje','lab']),pw=p.pick(['Skills@2027','skills@123']),reg=p.pick(['REGIJA1','skills','MST-A']),rev=p.int(1,9),O=p.pick(S);
  const i1=V.slice(0,2),i2=V.slice(2),M=SMOD[1],A=AA.slice(0,O.s.length-2),sw=[D1,D2,...A],k=sw.map(()=>0),I=sw.map(()=>[]),links=O.e.map(([a,b])=>{const x=UP4[k[a]++],y=UP4[k[b]++];I[a].push(x);I[b].push(y);return{a:sw[a],b:sw[b],la:SH(x),lb:SH(y),mid:'trunk'}});
  const pc=O.pc.map(([s,x,y],q)=>({s,x,y,id:O.pc.length>1?'PC'+(q+1):'PC',f:M.acc(p.int(1,10)),v:q?i2[0]:i1[0]}));
  const topo={w:O.w,h:O.h,razp:1,nodes:[...sw.map((d,i)=>({id:d,t:'sw',x:O.s[i][0],y:O.s[i][1],sub:i?i>1?['client']:['client','root inst. 2']:['VTP primary','root inst. 1'],subPos:O.s[i][2]})),...pc.map(c=>({id:c.id,t:'pc',x:c.x,y:c.y,sub:['VLAN '+c.v.id]}))],links:[...links,...pc.map(c=>({a:sw[c.s],b:c.id,la:SH(c.f)}))],
   legend:[['VTP / MST','Vrednost'],['VTP domena / geslo',`${dom} / ${pw}`],['VLAN-i',V.map(v=>v.id+' '+v.name).join(', ')],['MST regija',`${reg}, revizija ${rev}`],['Instanca 1',i1.map(v=>v.id).join(', ')],['Instanca 2',i2.map(v=>v.id).join(', ')]]};
  const vtp=(d,m)=>[[R(d,'c'),`VTP domena ${dom}.`,`vtp domain ${dom}`],[R(d,'c'),'VTP verzija 3.','vtp version 3'],[R(d,'c'),`VTP geslo ${pw}.`,`vtp password ${pw}`],
    [R(d,'c'),`Način ${m} za VLAN-e.`,`vtp mode ${m}`],[R(d,'c'),`Način ${m} za MST.`,`vtp mode ${m} mst`],[R(d,'c'),'Vklopi MST.','spanning-tree mode mst']];
  const trunk=(d,ii)=>ii.flatMap((i,k)=>[[R(d,k?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Trunk.','switchport mode trunk']]),pov=i=>I[i].length>1?`${I[i].length>2?'vse':'obe'} povezav${I[i].length>2?'e':'i'} proti stikalom nastavi`:'povezavo proti stikalu nastavi';
  const T=[];
  T.push({dev:D1,title:'VTP strežnik '+D1,req:`Na ${D1} nastavi VTP verzije 3 po tabeli kot strežnik za VLAN-e in MST, vklopi MST in ${pov(0)} kot trunk. Nato ga v privilegiranem načinu postavi za primarni strežnik za VLAN-e in MST.`,steps:[
    ...vtp(D1,'server'),...trunk(D1,I[0]),[R(D1,'if'),'Vrni se v privilegirani način.','end'],[R(D1),'Primarni za VLAN-e.',['vtp primary vlan','vtp primary']],[R(D1),'Primarni za MST.','vtp primary mst']]});
  T.push({dev:D1,title:'VLAN-i in MST regija',req:`Na ${D1} ustvari VLAN-e iz tabele z imeni in nastavi MST regijo (ime, revizija, instanci) po tabeli. ${D1} naj bo vrh za instanco 1 (4096) in rezerva za instanco 2 (8192).`,steps:[
    [R(D1),'Vstopi v globalni nastavitveni način.','configure terminal'],...V.flatMap((v,i)=>[[R(D1,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(D1,'vlan'),`Ime ${v.name}.`,`name ${v.name}`]]),
    [R(D1,'vlan'),'Vstopi v MST nastavitve.','spanning-tree mst configuration'],[R(D1,'mst'),`Regija ${reg}.`,`name ${reg}`],[R(D1,'mst'),`Revizija ${rev}.`,`revision ${rev}`],
    [R(D1,'mst'),`Instanca 1: ${i1.map(v=>v.id).join(', ')}.`,`instance 1 vlan ${i1.map(v=>v.id).join(',')}`],[R(D1,'mst'),`Instanca 2: ${i2.map(v=>v.id).join(', ')}.`,`instance 2 vlan ${i2.map(v=>v.id).join(',')}`],
    [R(D1,'mst'),'Zapusti MST nastavitve.','exit'],[R(D1,'c'),'Instanca 1: prioriteta 4096.','spanning-tree mst 1 priority 4096'],[R(D1,'c'),'Instanca 2: prioriteta 8192.','spanning-tree mst 2 priority 8192']]});
  T.push({dev:D2,title:'VTP odjemalec '+D2,req:`Na ${D2} nastavi VTP verzije 3 po tabeli kot odjemalec za VLAN-e in MST, vklopi MST in ${pov(1)} kot trunk. ${D2} naj bo vrh za instanco 2 (4096) in rezerva za instanco 1 (8192).`,steps:[
    ...vtp(D2,'client'),[R(D2,'c'),'Instanca 2: prioriteta 4096.','spanning-tree mst 2 priority 4096'],[R(D2,'c'),'Instanca 1: prioriteta 8192.','spanning-tree mst 1 priority 8192'],...trunk(D2,I[1])]});
  A.forEach((d,q)=>{const i=q+2,c=pc.find(x=>x.s===i);T.push({dev:d,title:'VTP odjemalec '+d,req:`Na ${d} nastavi VTP verzije 3 po tabeli kot odjemalec za VLAN-e in MST, vklopi MST, ${pov(i)} kot trunk, vrata proti računalniku pa kot access v VLAN ${c.v.id}.`,steps:[
    ...vtp(d,'client'),...trunk(d,I[i]),[R(d,'if'),`Odpri ${SH(c.f)}.`,`interface ${c.f}`],[R(d,'if'),'Nastavi vrata kot dostopna.','switchport mode access'],[R(d,'if'),`VLAN ${c.v.id}.`,`switchport access vlan ${c.v.id}`]]})});
  const Z=A[A.length-1];
  T.push({dev:Z,title:'Preveri',req:`Na ${Z} se vrni v privilegirani način in prikaži stanje VTP ter MST.`,steps:[[R(Z,'c'),'Vrni se v privilegirani način.','end'],[R(Z),'Prikaži stanje VTP.','show vtp status'],[R(Z),'Prikaži MST.','show spanning-tree mst']]});
  return{topo,tasks:T,hard:NVV(NVD('VTP','Na vseh stikalih vklopi protokol **VTP** verzije 3 in **MST**','Domeno, geslo, VLAN-e in regijo MST vzemi iz tabele.',`${D1} naj bo primarni strežnik za VLAN-e in MST: na njem ustvari VLAN-e in regijo.`,`${inn([D2,...A])} naj ${A.length>1?'bodo odjemalci':'bosta odjemalca'}.`,`Vrh instance 1 naj bo ${D1}, vrh instance 2 ${D2}, drugi je rezerva (8192).`),NVD('VLAN','Poveži stikala in računalnike','Vse povezave med stikali nastavi kot trunk.',...pc.map(c=>`${c.id} daj v VLAN ${c.v.id}.`)))};
}}


];
/* ---------- naključna postavitev: zrcaljenje levo-desno ---------- */
// oznake ostanejo na isti strani povezave kot v izvirniku (scenSVG: side/ms se pri nevodoravni povezavi obrneta)
function mirrorTopo(T){const N=Object.fromEntries(T.nodes.map(n=>[n.id,n]));
  T.links.forEach(L=>{const A=N[L.a],B=N[L.b],dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
    const side=L.side||(ux>0.2&&uy>0.3?-1:1),ms=L.ms||side,hor=Math.abs(uy)<0.01;L.side=hor?side:-side;L.ms=hor?ms:-ms});
  T.nodes.forEach(n=>{n.x=T.w-n.x;if(n.subPos==='l')n.subPos='r';else if(n.subPos==='r')n.subPos='l'});
  (T.zones||[]).forEach(z=>{z.x=T.w-z.x-z.w});T.mirror=true;return T}
// navpična povezava ob robu slike, ob kateri proti sredini teče še druga: oznaka vmesnika gre na zunanjo stran (razpOznake v app.js), zato mora biti tam prostor zanjo
function sirRob(T){const N=Object.fromEntries(T.nodes.map(n=>[n.id,n]));let l=0,d=0;
  const V=T.links.flatMap(L=>[[L.a,L.b,L.la],[L.b,L.a,L.lb]]).map(([a,b,t])=>{const x=N[b].x-N[a].x,y=N[b].y-N[a].y,q=Math.hypot(x,y)||1;return{a,x:x/q,y:y/q,t:t||''}});
  V.forEach(v=>{if(!v.t||Math.abs(v.y)<.85)return;const n=N[v.a],p=v.t.length*7.5+14,z=k=>V.some(u=>u!==v&&u.a===v.a&&u.x*k>.15&&u.x*v.x+u.y*v.y>.1);if(z(-1))d=Math.max(d,n.x+p-T.w);if(z(1))l=Math.max(l,p-n.x)});
  l=Math.ceil(l);d=Math.ceil(d);if(!l&&!d)return T;const x0=Math.min(...T.nodes.map(n=>n.x)),x1=Math.max(...T.nodes.map(n=>n.x));
  (T.zones||[]).forEach(z=>{const L=z.x<=x0,D=z.x+z.w>=x1;if(L)z.w+=l;else z.x+=l;if(D)z.w+=d});T.nodes.forEach(n=>{n.x+=l});T.w+=l+d;return T}
// SCEN_GEN(sc, p): scenarij z vsakič drugačno postavitvijo (oblika v gen, tu še zrcaljenje)
// p.t27: izsek prave topologije SloSkills 2027 (data-2027.js), brez zrcaljenja
// nato ga data-dopol.js dopolni z ukazi, ki jih generator sam ne zahteva (v Packet Tracerju ne)
// navodilo ne pove, da se je treba vrniti v privilegirani način (zahteva uporabnika: to je samoumevno)
const brezPriv=o=>{o.tasks.forEach(t=>{t.req=t.req.replace(/ se vrni v privilegirani način(\. Prikaži|,| in) /,(_,x)=>x[0]==='.'?' prikaži ':' ')});return o};
// konfiguracija mora biti shranjena na vsaki napravi, ki jo nastaviš (zahteva uporabnika): ukaz doda zadnji nalogi s konfiguracijo na napravi
const SHRC=/^(write( memory)?|copy running-config startup-config)$/,jeKfg=s=>!/^(do )?(show|ping|traceroute|end|exit|conf|copy running-config startup)\b|^write( memory)?$/.test([].concat(s[2])[0]);
window.SHR_REQ=' Na koncu shrani konfiguracijo.';
const shrKorak=d=>[d+'#','Shrani konfiguracijo.',['write memory','copy running-config startup-config','write']];
window.SCEN_SHR=o=>{const Z={};o.tasks.forEach(t=>{if(t.steps.some(jeKfg))Z[t.dev]=t});Object.values(Z).forEach(t=>{t.steps=[...t.steps,shrKorak(t.dev)];t.req=t.req.replace(/([^.!?:])$/,'$1.')+window.SHR_REQ});return o};
// nove teme (data-nove.js) dobijo osnovo iz starih tem (NOVA_OSN), njihove naloge doda SCEN_DOP
window.SCEN_GEN=(sc,p)=>{const ids=sc.id.split('+'),nove=window.NOVE?ids.filter(x=>window.NOVE[x]):[],stare=ids.filter(x=>!nove.includes(x)),osn=nove.length?window.NOVA_OSN(stare,nove,p):[],baza=[...stare,...osn];let o;if(p.t27)o=window.SCEN_27(baza,p);else{o=(nove.length?nove.length+stare.length===1&&window.NOVE[nove[0]].gen||window.SCEN_MIX(baza).gen:sc.gen)(p);if(p.rnd()<0.5)mirrorTopo(o.topo)}sirRob(o.topo);if(!p.addr)o.nn=1;if(nove.length)window.SCEN_OSN(o,stare,osn,p);if(p.nap&&window.SCEN_NAP)window.SCEN_NAP(o,stare,p);if(p.loci)window.SCEN_LOCI(o,ids);o=brezPriv(p.pt||p.brez&&typeof p.ospfkey!=='string'&&!nove.length||!window.SCEN_DOP?o:window.SCEN_DOP(o,ids,p));if(nove.length)window.SCEN_OSNK(o);if(p.t27&&!p.pt&&!p.pravi)o=window.NASLOVI_27(o,p);window.VRSTNI.naloge(o.tasks);o.baza=baza;return window.SCEN_SHR(o)}; // ukazi in naloge v vrstnem redu iz Kako deluje
/* ---------- naslovi v tabeli namesto na sliki (kot na tekmovanju) ---------- */
// TOPO_TAB(topo) -> {topo: slika brez naslovov IP, tab: [{dev, rows:[[vmesnik, naslov, povezano z]]}]}
// oznaka vmesnika »G0/1 .5« + omrežje povezave → 10.0.0.5/30; Loopback0, RID in naslovi računalnikov so v node.sub
const CIDR=/^((?:\d+\.){3})\d+\/(\d+)|^([0-9a-f:]+::)\/(\d+)/,HOST=/(^| )(\.\d+|::[0-9a-f]+)$/;
window.TOPO_TAB=T0=>{
  const T=JSON.parse(JSON.stringify(T0)),N=Object.fromEntries(T.nodes.map(n=>[n.id,n])),R={},add=(d,i,ip,to)=>{(R[d]=R[d]||[]).push([i,ip,to||''])};
  // omrežje povezave; če ga ni na njej, ga ima druga povezava istega segmenta (prek stikala) ali tabela scenarija
  const net=L=>{const seen=new Set([L]),Q=[L];while(Q.length){const x=Q.shift(),m=CIDR.exec(x.mid||x.mid0||'');if(m)return m;
      [x.a,x.b].forEach(d=>{if(N[d].t==='sw')T.links.forEach(y=>{if((y.a===d||y.b===d)&&!seen.has(y)){seen.add(y);Q.push(y)}})})}
    const t=(T.legend||[]).flat().join(' ').match(/((?:\d+\.){3})\d+\/(\d+)/);return t?[t[0],t[1],t[2]]:null};
  const full=(m,h)=>!m?h:m[1]?m[1]+h.slice(1)+'/'+m[2]:m[3]+h.slice(2)+'/'+m[4],ifc=l=>String(l||'').replace(HOST,'').trim();
  T.links.forEach(L=>{L.mid0=L.mid});
  T.links.forEach(L=>{const m=net(L);[['a','la','b','lb'],['b','lb','a','la']].forEach(([d,l,o,ol])=>{const h=HOST.exec(L[l]||'');if(h)add(L[d],ifc(L[l])||'–',full(m,h[2]),(L[o]+' '+ifc(L[ol])).trim())})});
  T.nodes.forEach(n=>{const L=T.links.filter(l=>l.a===n.id||l.b===n.id),m=L.length?net(L[0]):null,S=[],to=L.length?(L[0].a===n.id?L[0].b+' '+ifc(L[0].lb):L[0].a+' '+ifc(L[0].la)).trim():'';let lo=false;
    (n.sub||[]).forEach((x,k)=>{let y;
      if(x==='Lo0'&&/^[\d.]+\/32$/.test(n.sub[k+1]||'')){lo=true;return}
      if(lo){lo=false;add(n.id,'Lo0',x);return}
      if(y=/^Lo0 ([\d.]+\/32)$/.exec(x))return add(n.id,'Lo0',y[1]);
      if(y=/^RID ([\d.]+)$/.exec(x))return add(n.id,'router-id',y[1]);
      if(/^(\d+\.){3}\d+$/.test(x))return add(n.id,'–',x+(m?'/'+m[2]:''),to);
      if(y=/^(VLAN \d+) (\.\d+)$/.exec(x)){add(n.id,y[1],full(m,y[2]),to);S.push(y[1]);return}
      if(/^VIP |^(\d+\.){3}\d+\/\d+$/.test(x))return; // je v tabeli scenarija
      S.push(x)});n.sub=S});
  T.links.forEach(L=>{L.la=ifc(L.la)||undefined;L.lb=ifc(L.lb)||undefined;delete L.mid0;if(L.mid)L.mid=L.mid.replace(CIDR,'').replace(/^ (· )?/,'').replace(/^\((.*)\)$/,'$1')||undefined});
  (T.tab||[]).forEach(d=>d.rows.forEach(r=>add(d.dev,...r))); // naslovi, ki jih na sliki ni (SVI, Loopback1, IPv6)
  return{topo:T,tab:T.nodes.filter(n=>R[n.id]).map(n=>({dev:n.id,rows:R[n.id]}))}};
// navodila, ki naslove iščejo na sliki, naj jih iščejo v tabeli (imena, vrata, VLAN-i in območja so še vedno na sliki)
window.TAB_TXT=t=>String(t||'').replace(/kot kaže slika/g,'po tabeli naslovov').replace(/(naslov[^.;:]{0,60}?) s slike/g,'$1 iz tabele').replace(/router-id s slike/g,'router-id iz tabele').replace(/vsa omrežja s slike/g,'vsa omrežja iz tabele').replace(/(z malimi črkami), kot na sliki/g,'$1, kot v tabeli');
/* ---------- izpit (težki način): samo navodila, celotna konfiguracija vsake naprave ---------- */
// SCEN_HARD(sc, out, {osn}) -> {goal, sec, data, osn, nasl, devs:[{dev, t, steps, nal, pre}]}; nal = naslov naloge za vsak korak (za vrstni red namigov); koraki = ime + varnost (osn) + vse naloge naprave (brez preverjanja).
// osn:false = ime, SSH, gesla in sporočilo dneva so že nastavljeni (pre = njihovi koraki, da jih show pokaže)
const HARD_DATA=[['Domena','skills.local'],['Lokalni uporabnik','netadmin (privilegij 15)'],['Geslo uporabnika in enable','Skills@2027'],['Sporočilo dneva','Samo za pooblascene']];
const HARD_OSN=['Vsako napravo poimenuj tako, kot je na sliki.','Omogoči samo varen oddaljen dostop prek SSH različice 2 (ključ RSA 2048 bitov). Domena je [[skills.local]].','Prijava prek SSH in konzole naj bo mogoča samo z lokalnim uporabnikom [[netadmin]] s polnimi pravicami (privilegij 15), prek SSH samo na prvih pet navideznih terminalnih povezav. Na ostalih (5–15) prepovej vse protokole.','Zaščiti privilegirani način in šifriraj vsa gesla. Geslo uporabnika in privilegiranega načina je [[Skills@2027]].','Pred prijavo naj se izpiše sporočilo dneva »Samo za pooblascene« (ločilo naj bo #).'];
// razdelki so taki kot na poli 2024 (sklop A): [naslov, ključi točk po vrsti]
const NAV_R=[['Osnovne nastavitve in upravljanje',['OSN']],['Osnovna povezljivost omrežnih naprav',['VTP','VLAN','EC','STP']],['Osnovna IP-povezljivost',['NASL','SVI','HSRP','IPV6','DHCP']],['Napredna IP-povezljivost in usmerjanje',['STAT','OSPF','EIGRP','BGP','RED','PBR','VRF','SLA','MCAST']],['Zagotavljanje varne povezljivosti med lokacijami',['GRE','IPSEC','DMVPN']],['Varnost in upravljanje',['VRATA','L2SEC','NAT','ACL','UPR','TFTP','FTP','NAC','ZBF','QOS','UTRD','NADZ','DOD','SHR']]];
const NAV_IME={VTP:'VTP',VLAN:'povezav in vrat na stikalih',EC:'EtherChannel',STP:'STP',SVI:'usmerjanja med VLAN-i',HSRP:'HSRP',IPV6:'IPv6',DHCP:'DHCP',STAT:'statičnih poti',OSPF:'OSPF',EIGRP:'EIGRP',BGP:'BGP',RED:'redistribucije',GRE:'tunelov',IPSEC:'IPsec',VRATA:'uporabniških vrat',L2SEC:'zaščite L2',NAT:'NAT',ACL:'ACL',UPR:'upravljanja',TFTP:'TFTP',FTP:'FTP',VRF:'VRF',SLA:'IP SLA in sledenja',MCAST:'multicasta',DMVPN:'DMVPN',NAC:'802.1X',ZBF:'požarnega zidu',QOS:'QoS',UTRD:'utrjevanja naprav',NADZ:'nadzora'};
/* NAVODILA(H) → [{h: naslov razdelka, k: ključi, L: [{u: besedilo točke, z: [zahteve], k: ključ, r: uvod, kot je zapisan}]}]; razdelki brez točk odpadejo.
   Besedilo naloge, shranjene pred to obliko (Ekstremno v localStorage), se razdeli po stavkih. */
window.NAVODILA=H=>{
  const T=[],konec=(u,z)=>z.length?u.replace(/[.:]$/,'')+' po teh zahtevah:':u.replace(/([^.:!])$/,'$1.');
  String(H.goal||'').split('\n').filter(Boolean).forEach(v=>{const m=/^([A-Z0-9]+)\|(.*)$/.exec(v);
    if(!m){const n=/^([^.:]{2,40}): (.+)$/.exec(v),D=(n?n[2]:v).split(/(?<=\.) (?=[A-ZČŠŽ])/);T.push(n?{k:'STARO',u:`**${n[1]}**`,z:D.map(x=>x[0].toUpperCase()+x.slice(1))}:{k:'STARO',u:D[0],z:D.slice(1)});return}
    const[u,...z]=m[2].split('|');let t=T.filter(x=>x.k===m[1]).pop();if(u!=='+'){if(t&&t.d){t.u=u;t.z.unshift(...z);delete t.d}else T.push({k:m[1],u,z});return}if(!t)T.push(t={k:m[1],u:`Dopolni nastavitve ${NAV_IME[m[1]]||'naprav'}`,z:[],d:1});t.z.push(...z)});
  if(H.shr)T.push({k:'SHR',u:H.shr,z:[]});if(H.nasl)T.unshift({k:'NASL',...H.nasl});(H.osn||[]).slice().reverse().forEach(u=>T.unshift({k:'OSN',u,z:[]}));
  return[...NAV_R,['Zahteve',['STARO']]].map(([h,K])=>({h,k:K,L:K.flatMap(k=>T.filter(t=>t.k===k)).map(t=>({u:konec(t.u,t.z),z:t.z,k:t.k,r:t.u}))})).filter(r=>r.L.length)};
function secSteps(d){const c=R(d,'c');return window.VRSTNI.uredi([
  [c,`Nastavi ime ${d}.`,`hostname ${d}`],
  [c,'Nastavi domeno skills.local.',['ip domain name skills.local','ip domain-name skills.local']],
  [c,'Zaščiti privilegirani način z zgoščenim geslom.','enable secret Skills@2027'],
  [c,'Šifriraj gesla v konfiguraciji.','service password-encryption'],
  [c,'Ustvari lokalnega uporabnika netadmin s privilegijem 15.','username netadmin privilege 15 secret Skills@2027'],
  [c,'Nastavi sporočilo dneva »Samo za pooblascene« z ločilom #.',['banner motd #Samo za pooblascene#','banner motd # Samo za pooblascene #']],
  [c,'Ustvari RSA ključ 2048 za SSH.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048']],
  [c,'Dovoli samo SSH verzijo 2.','ip ssh version 2'],
  [c,'Odpri prvih pet VTY linij (0–4).',['line vty 0 4','line vty 0 15']],
  [R(d,'line'),'Prijava z lokalnim uporabnikom.','login local'],
  [R(d,'line'),'Dovoli samo SSH.','transport input ssh'],
  [R(d,'line'),'Odpri ostale VTY linije (5–15).',['line vty 5 15','line vty 5 14']],
  [R(d,'line'),'Na teh linijah prepovej vse protokole.','transport input none'],
  [R(d,'line'),'Odpri konzolo.','line console 0'],
  [R(d,'line'),'Prijava z lokalnim uporabnikom.','login local']])}
// točka o naslovih: kdo jih nastavi in kaj je pri tem posebnega (Loopback0, usmerjana vrata, podvmesnik); brez nje so naslovi že nastavljeni
function naslTocka(out){const D=[],lo=[],us=[],pod=[],en=(L,d)=>{if(!L.includes(d))L.push(d)};
  out.tasks.forEach(t=>{const nas=t.title==='Naslovi vmesnikov';let i='';t.steps.forEach(s=>{const c=[].concat(s[2])[0],m=/^interface (\S+)$/.exec(c);if(m)i=m[1];if(/^ip address \d/.test(c)&&(nas||/^(Gig|Fast|Ten)[^.]*$/.test(i))){en(D,t.dev);if(i==='Loopback0')en(lo,t.dev)}if(nas&&c==='no switchport')en(us,t.dev);if(nas&&/^encapsulation dot1Q/.test(c))pod.push(`Na ${t.dev} za VLAN ${c.split(' ')[2]} uporabi podvmesnik z oznako 802.1Q.`)})});
  return D.length?{u:`Na ${inn(D)} nastavi naslove vmesnikov${lo.length===D.length?' in Loopback0':''} s slike ter vmesnike vklopi`,z:[lo.length&&lo.length<D.length?`Na ${inn(lo)} nastavi tudi Loopback0.`:'',us.length?`Na ${inn(us)} povezave proti usmerjevalnikom nastavi kot usmerjana vrata (L3).`:'',...pod].filter(Boolean)}:null}
/* Velikost topologije (zahteva uporabnika: ekstremno na preprosti topologiji, okoli 3 naprave in 10 ukazov na napravo): nov(i) vrne nov načrt p.
   preprosta = brez dodatkov teme, med osnutki najbližji 3 napravam po 10 ukazov (težje teme jih imajo nekaj več); zahtevna = z vsemi dodatnimi ukazi teme, največji osnutek */
const velSt=(sc,o)=>window.SCEN_HARD(sc,o,{osn:false}).devs.map(d=>d.steps.filter(jeKfg).length);
window.SCEN_VEL=(sc,vel,nov,cas=300)=>{const kon=Date.now()+cas,pre=vel==='preprosta',K=[];let ne=0; // ne = naprav manjka ali je preveč pri najboljšem do zdaj (izbrano število naprav, data-napr.js)
  for(let i=0;(i<(pre?60:14)||ne&&i<150)&&(i<4||Date.now()<kon);i++){const p=nov(i);if(pre)p.brez=1;else p.dod={...p.dod,vsi:true};const o=window.SCEN_GEN(sc,p),L=velSt(sc,o),t=pre?Math.abs(L.length-3)*4+L.reduce((q,x)=>q+Math.abs(x-10),0)/L.length:-L.reduce((q,x)=>q+x,0),r=(p.nap?window.SCEN_NAPM(o,sc.id.split('+'),p.nap):0)+(o.keyM||0)/2;ne=i?Math.min(ne,r):r;K.push([t+1000*r,o])}
  const m=Math.min(...K.map(x=>x[0])),D=K.filter(x=>x[0]<=m+(pre?2.5:Math.abs(m)*.12)),o=D[Math.floor(Math.random()*D.length)][1];o.vel=vel;return o}; // med skoraj enako dobrimi naključna, da se topologije ne ponavljajo
window.SCEN_HARD=(sc,out,o={})=>{
  const types={},osn=o.osn!==false;out.topo.nodes.forEach(n=>types[n.id]=n.t);
  const order=[...new Set(out.tasks.map(t=>t.dev))],nal=d=>out.tasks.filter(t=>t.dev===d).map(t=>({t,S:t.steps.filter(s=>!SHRC.test([].concat(s[2])[0]))}));
  return{goal:out.hard||sc.desc,shr:'Na vsaki napravi, ki jo nastaviš, shrani konfiguracijo, da ostane tudi po ponovnem zagonu',osn:osn?HARD_OSN:[],nasl:naslTocka(out),
    sec:'Vse naprave poimenuj kot na sliki in jih zavaruj: dostop samo prek SSH v2 z lokalnim uporabnikom na VTY 0–4 (tudi konzola), VTY 5–15 zaprte, zaščiten privilegirani način, šifrirana gesla, sporočilo dneva (ločilo #).',
    data:HARD_DATA,
    devs:order.map(d=>({dev:d,t:types[d]||'r',...(osn?{}:{pre:secSteps(d)}),steps:[...(osn?secSteps(d):[]),...nal(d).flatMap(x=>x.S),shrKorak(d)],
      nal:[...(osn?secSteps(d).map(()=>'Osnove'):[]),...nal(d).flatMap(x=>x.S.map(()=>x.t.title)),'Shranjevanje']}))
      .filter(d=>d.steps.some(jeKfg))};
};
})();
