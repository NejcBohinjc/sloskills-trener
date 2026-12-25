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
function vlans(p,n){const ids=p.pickN([10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,200,210,220,300,310],n).sort((a,b)=>a-b),nm=p.pickN(VNAMES,n);return ids.map((id,i)=>({id,name:nm[i]}))}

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
  const[t,m]=p.pick([[300,3],[500,3],[250,4]]),v=`interval in min_rx ${t} ms, večkratnik ${m}`;
  return{hard:` Na povezavah med usmerjevalniki naj ${pr} izpad zazna z BFD (${v}).`,show:d=>[[R(d),'Prikaži sosede BFD.','show bfd neighbors']],
    T:L.map(([d,I])=>({dev:d,title:'BFD na '+d,req:`Na ${d} na ${I.length>1?'povezavah':'povezavi'} proti ${I.length>1?'sosednjim usmerjevalnikom':'sosednjemu usmerjevalniku'} (${I.map(SH).join(', ')}) vklopi BFD: ${v}. Uporabi ga za ${pr} na ${I.length>1?'teh vmesnikih':'tem vmesniku'}.`,
      steps:I.flatMap((i,k)=>[[R(d,k?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),`Nastavi BFD: ${t} ms, ${t} ms, večkratnik ${m}.`,`bfd interval ${t} min_rx ${t} multiplier ${m}`],[R(d,'if'),`Uporabi BFD za ${pr}.`,cmd]])}))}}

// gradniki za splet več tem (data-mix.js)
window.SCEN_LIB={R,n2ip,ip2n,Net,SH,lbl,names,vlans,RMOD,ifSteps,bfdDel};

// delitev tem na izbiri scenarijev: [id, ime, opis, teme]; vsaka tema je v natanko eni skupini (test)
window.SCEN_PODR=[['routing','Routing','usmerjevalniki',['static','ospf','ospfarea','ospfstub','eigrp','redist','bgp','gre','ipsec','nat','acl','dhcp','ipv6']],
 ['switching','Switching','stikala',['vlan','vtpmst','etherchannel','stp','l2sec']],
 ['oboje','Routing in switching','skupne teme',['intervlan','hsrp','mgmt']]];
window.SCENS=[

/* ---------- statično usmerjanje ---------- */
{id:'static',name:'Statične poti',desc:'Veriga 3–5 usmerjevalnikov (v vrsti, stopnice ali U), poti do oddaljenih LAN-ov in privzeta pot.',gen:p=>{
  const P=plan(p),N=p.pick([3,3,4,4,5]),rs=names(p,N,'R'),ports=rs.map(()=>rports(p));
  const L=rs.slice(1).map(()=>P.link()),la=P.lan(),lc=P.lan(),A=rs[0],C=rs[N-1],B=rs[N-2];
  // vmesniki: prvi in zadnji imata povezavo + LAN, vmesni levo + desno
  const lf=i=>ports[i][0],rt=i=>i===0?ports[0][0]:ports[i][1],lanIf=i=>ports[i][1];
  const ipL=k=>L[k].host(1),ipR=k=>L[k].host(2); // povezava k: rs[k] ima .host(1), rs[k+1] .host(2)
  const aL=gwOf(P,la),cL=gwOf(P,lc);
  const viaIf=p.int(0,2)===0,nh=(net,next,ifc)=>viaIf?`ip route ${net.addr} ${net.mask} ${ifc}`:`ip route ${net.addr} ${net.mask} ${next}`;
  const how=viaIf?'z izhodnim vmesnikom':'z naslovom naslednjega skoka';
  // oblika: g = [stolpec, vrstica] usmerjevalnikov, pa/pc = kje je PC-A/PC-C (b spodaj, l levo, r desno)
  const SHAPES={3:[{g:[[0,0],[1,0],[2,0]],pa:'b',pc:'b'},{g:[[0,0],[1,0],[1,1]],pa:'b',pc:'r'}],
    4:[{g:[[0,0],[1,0],[2,0],[3,0]],pa:'b',pc:'b'},{g:[[0,0],[1,0],[1,1],[2,1]],pa:'b',pc:'b'},{g:[[0,0],[0,1],[1,1],[1,0]],pa:'l',pc:'r'}],
    5:[{g:[[0,0],[1,0],[1,1],[2,1],[2,2]],pa:'b',pc:'r'},{g:[[0,0],[0,1],[1,1],[2,1],[2,0]],pa:'l',pc:'r'}]};
  const sh=p.pick(SHAPES[N]),line=sh.g.every(c=>c[1]===0),sx=line?(N===3?270:235):250,sy=170;
  const x0=110+(sh.pa==='l'?240:0),y0=line?150:110,mc=Math.max(...sh.g.map(c=>c[0])),mr=Math.max(...sh.g.map(c=>c[1]));
  const pos=sh.g.map(([c,r])=>({x:x0+c*sx,y:y0+r*sy})),pcAt=(i,w)=>w==='b'?{x:pos[i].x,y:pos[i].y+150}:{x:pos[i].x+(w==='l'?-240:240),y:pos[i].y};
  const pA=pcAt(0,sh.pa),pC=pcAt(N-1,sh.pc);
  const topo={w:x0+mc*sx+(sh.pc==='r'?240:0)+110,h:Math.max(pA.y,pC.y,...pos.map(q=>q.y))+80,nodes:[...rs.map((d,i)=>({id:d,t:'r',...pos[i]})),{id:'PC-A',t:'pc',...pA,sub:[pcOf(P,la)]},{id:'PC-C',t:'pc',...pC,sub:[pcOf(P,lc)]}],
    links:[...L.map((n,k)=>({a:rs[k],b:rs[k+1],la:lbl(rt(k),ipL(k)),lb:lbl(lf(k+1),ipR(k)),mid:n.cidr})),
      {a:A,b:'PC-A',la:lbl(lanIf(0),aL),mid:la.cidr},{a:C,b:'PC-C',la:lbl(lanIf(N-1),cL),mid:lc.cidr,side:sh.pc==='b'?-1:undefined}]};
  const T=[];
  if(p.addr)rs.forEach((d,i)=>T.push(addrTask(d,i===0?[[rt(0),ipL(0),L[0]],[lanIf(0),aL,la]]:i===N-1?[[lf(i),ipR(i-1),L[i-1]],[lanIf(i),cL,lc]]:[[lf(i),ipR(i-1),L[i-1]],[rt(i),ipL(i),L[i]]])));
  // poti: levo (LAN A in povezave pred sosedom) prek rs[i-1], desno (povezave za sosedom in LAN C) prek rs[i+1]
  const via=(i,dir)=>dir<0?{ip:ipL(i-1),ifc:lf(i),d:rs[i-1]}:{ip:ipR(i),ifc:rt(i),d:rs[i+1]};
  const rte=(i,net,dir)=>{const v=via(i,dir);return[R(rs[i],'c'),`Pot do ${net.cidr} prek ${viaIf?SH(v.ifc):v.d+' ('+v.ip+')'}.`,nh(net,v.ip,v.ifc)]};
  rs.slice(0,N-1).forEach((d,i)=>{const S=[];
    if(i>0){S.push(rte(i,la,-1));for(let k=0;k<i-1;k++)S.push(rte(i,L[k],-1))}
    for(let k=i+1;k<N-1;k++)S.push(rte(i,L[k],1));S.push(rte(i,lc,1));
    T.push({dev:d,title:'Poti na '+d,req:`${i===0&&!p.addr?NOADDR+' ':''}Na ${d} nastavi statične poti (${how}) do vseh omrežij, ki niso neposredno povezana.`,steps:S})});
  T.push({dev:C,title:'Privzeta pot na '+C,req:`${C} je krajni usmerjevalnik: nastavi mu samo privzeto pot proti ${B} (z naslovom naslednjega skoka).`,steps:[
    [R(C,'c'),`Privzeta pot prek ${ipL(N-2)}.`,`ip route 0.0.0.0 0.0.0.0 ${ipL(N-2)}`]]});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način, prikaži statične poti in preveri povezljivost do PC-C.`,steps:[
    [R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži statične poti.','show ip route static'],[R(A),`Pinguj PC-C (${pcOf(P,lc)}).`,`ping ${pcOf(P,lc)}`]]});
  return{topo,tasks:T,hard:`Zagotovi povezljivost med PC-A in PC-C s statičnimi potmi (${how}). ${C} je krajni usmerjevalnik – nastavi mu samo privzeto pot.`};
}},

/* ---------- OSPF ---------- */
{id:'ospf',name:'OSPF',desc:'Trikotnik usmerjevalnikov z Loopback0, LAN-i in izhodom v internet.',gen:p=>{
  const P=plan(p),[A,B,C]=names(p,3,'R'),pa=rports(p),pb=rports(p),pc=rports(p),ab=P.link(),ac=P.link(),bc=P.link(),isp=P.link(),lb=P.lan(),lc=P.lan();
  const pid=p.pick([1,1,10,100,7,55]),multi=p.int(0,1)===1,arB=multi?p.pick([1,10]):0,arC=multi?arB+1:0;
  const lo={[A]:P.lo(1),[B]:P.lo(2),[C]:P.lo(3)};
  // A: pa[0]→B, pa[1]→C, pa[2]→ISP; B: pb[0]→A, pb[1]→C, pb[2]→LAN; C: pc[0]→A, pc[1]→B, pc[2]→LAN
  const ip={a_b:ab.host(1),b_a:ab.host(2),a_c:ac.host(1),c_a:ac.host(2),b_c:bc.host(1),c_b:bc.host(2),a_i:isp.host(2),i_a:isp.host(1),bL:gwOf(P,lb),cL:gwOf(P,lc)};
  const topo={w:740,h:520,zones:[{x:20,y:20,w:700,h:330,label:'OSPF '+(multi?'area 0':'area 0 (vse)')}],nodes:[
    {id:A,t:'r',x:370,y:100,sub:['Lo0 '+lo[A]+'/32'],subPos:'t'},{id:B,t:'r',x:235,y:270,sub:['Lo0',lo[B]+'/32'],subPos:'l'},{id:C,t:'r',x:505,y:270,sub:['Lo0',lo[C]+'/32'],subPos:'r'},
    {id:'ISP',t:'cloud',x:640,y:100},{id:'PC-B',t:'pc',x:235,y:450,sub:[pcOf(P,lb)]},{id:'PC-C',t:'pc',x:505,y:450,sub:[pcOf(P,lc)]}],
   links:[{a:A,b:B,la:lbl(pa[0],ip.a_b),lb:lbl(pb[0],ip.b_a),mid:ab.cidr,ms:-1},{a:A,b:C,la:lbl(pa[1],ip.a_c),lb:lbl(pc[0],ip.c_a),mid:ac.cidr,side:-1,ms:1},
     {a:B,b:C,la:lbl(pb[1],ip.b_c),lb:lbl(pc[1],ip.c_b),mid:bc.cidr},{a:A,b:'ISP',la:lbl(pa[2],ip.a_i),lb:oct(ip.i_a),mid:isp.cidr,w:1,side:-1},
     {a:B,b:'PC-B',la:lbl(pb[2],ip.bL),mid:lb.cidr+(multi?' · area '+arB:''),side:-1},{a:C,b:'PC-C',la:lbl(pc[2],ip.cL),mid:lc.cidr+(multi?' · area '+arC:'')}]};
  const net=(d,n,ifip,ar)=>[R(d,'router'),`Oglašuj ${n.cidr} v area ${ar}.`,[`network ${n.addr} ${n.wild} area ${ar}`,`network ${ifip} 0.0.0.0 area ${ar}`]];
  const proc=d=>[[R(d,'c'),`Zaženi OSPF proces ${pid}.`,`router ospf ${pid}`],[R(d,'router'),`Nastavi router-id ${lo[d]}.`,`router-id ${lo[d]}`],[R(d,'router'),`Oglašuj Loopback0 (${lo[d]}/32) v area 0.`,`network ${lo[d]} 0.0.0.0 area 0`]];
  const T=[];
  if(p.addr)T.push(addrTask(A,[[pa[0],ip.a_b,ab],[pa[1],ip.a_c,ac],[pa[2],ip.a_i,isp],['Loopback0',lo[A],Net(ip2n(lo[A]),32)]]),
    addrTask(B,[[pb[0],ip.b_a,ab],[pb[1],ip.b_c,bc],[pb[2],ip.bL,lb],['Loopback0',lo[B],Net(ip2n(lo[B]),32)]]),
    addrTask(C,[[pc[0],ip.c_a,ac],[pc[1],ip.c_b,bc],[pc[2],ip.cL,lc],['Loopback0',lo[C],Net(ip2n(lo[C]),32)]]));
  const req=d=>`${p.addr?'':NOADDR+' '}Na ${d} zaženi OSPF proces ${pid}, router-id nastavi na naslov Loopback0 in z ukazi network (natančne nadomestne maske) oglašuj vsa omrežja ${d}-ja v pravilnem območju.`;
  T.push({dev:A,title:'OSPF na '+A,req:req(A)+' Povezave proti ISP ne oglašuj, namesto tega v OSPF razširi privzeto pot.',steps:[...proc(A),net(A,ab,ip.a_b,0),net(A,ac,ip.a_c,0),[R(A,'router'),'Razširi privzeto pot v OSPF.','default-information originate']]});
  T.push({dev:A,title:'Privzeta pot na '+A,req:`Na ${A} nastavi privzeto pot proti ISP.`,steps:[[R(A,'c'),`Privzeta pot prek ${ip.i_a}.`,`ip route 0.0.0.0 0.0.0.0 ${ip.i_a}`]]});
  T.push({dev:B,title:'OSPF na '+B,req:req(B)+' Vmesnik proti LAN naj ne pošilja OSPF paketov.',steps:[...proc(B),net(B,ab,ip.b_a,0),net(B,bc,ip.b_c,0),net(B,lb,ip.bL,arB),[R(B,'router'),`Nastavi ${SH(pb[2])} kot pasiven.`,`passive-interface ${pb[2]}`]]});
  T.push({dev:C,title:'OSPF na '+C,req:req(C)+' Vmesnik proti LAN naj ne pošilja OSPF paketov.',steps:[...proc(C),net(C,ac,ip.c_a,0),net(C,bc,ip.c_b,0),net(C,lc,ip.cL,arC),[R(C,'router'),`Nastavi ${SH(pc[2])} kot pasiven.`,`passive-interface ${pc[2]}`]]});
  const x=p.int(0,1);
  let hx;
  if(x===0){hx=`Povezavi ${B} proti ${A} in ${C} naj bosta točka-točka (brez volitev DR/BDR).`;T.push({dev:B,title:'Točka-točka',req:`Na ${B} nastavi povezavi proti ${A} in ${C} kot točka-točka (brez volitev DR/BDR).`,steps:[
    [R(B,'c'),`Odpri ${SH(pb[0])}.`,`interface ${pb[0]}`],[R(B,'if'),'Nastavi tip točka-točka.','ip ospf network point-to-point'],
    [R(B,'if'),`Odpri ${SH(pb[1])}.`,`interface ${pb[1]}`],[R(B,'if'),'Nastavi tip točka-točka.','ip ospf network point-to-point']]})}
  else{const c=p.pick([50,100,200]);hx=`Promet od ${A} do ${C} naj raje teče prek ${B} (strošek OSPF ${c} na povezavi ${A}–${C}).`;T.push({dev:A,title:'Strošek povezave',req:`Na ${A} nastavi strošek OSPF ${c} na povezavi proti ${C}, da promet do ${C} raje teče prek ${B}.`,steps:[
    [R(A,'c'),`Odpri ${SH(pa[1])}.`,`interface ${pa[1]}`],[R(A,'if'),`Nastavi strošek ${c}.`,`ip ospf cost ${c}`]]})}
  const bf=bfdDel(p,[[A,[pa[0],pa[1]]],[B,[pb[0],pb[1]]],[C,[pc[0],pc[1]]]]);T.push(...bf.T);
  T.push({dev:B,title:'Preveri',req:`Na ${B} se vrni v privilegirani način, prikaži OSPF sosede in OSPF poti${bf.hard?', nato še sosede BFD':''}.`,steps:[
    [R(B,'c'),'Vrni se v privilegirani način.','end'],[R(B),'Prikaži OSPF sosede.','show ip ospf neighbor'],[R(B),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(B)]});
  return{topo,tasks:T,hard:`Vzpostavi OSPF (proces ${pid}) med vsemi usmerjevalniki: vsa omrežja s slike v pravih območjih, router-id = Loopback0. ${A} ima privzeto pot proti ISP in jo razširi v OSPF; povezave proti ISP ne oglašuj. Na LAN-ih naj ne bo OSPF paketov. ${hx}${bf.hard}`};
}},

/* ---------- EIGRP ---------- */
{id:'eigrp',name:'EIGRP',desc:'Klasični ali imenovani EIGRP na trikotniku, vrsti ali kvadratu, nadomestne maske in pasivni LAN.',gen:p=>{
  // oblike: trikotnik, vrsta treh ali kvadrat štirih usmerjevalnikov; LAN na prvem in zadnjem
  const SH3=[{n:3,e:[[0,1],[1,2,-1,1],[0,2,-1]],xy:[[160,220,'l'],[320,100,'t'],[480,220,'r']],w:640,zh:300,pc:[[160,400],[480,400]]},
    {n:3,e:[[0,1],[1,2]],xy:[[140,150,'t'],[400,150,'t'],[660,150,'t']],w:800,zh:225,pc:[[140,390],[660,390]]},
    {n:4,e:[[0,1],[1,2],[2,3],[3,0]],xy:[[170,110,'l'],[490,110,'r'],[490,280,'r'],[170,280,'l']],w:680,zh:290,pc:[[170,450],[490,450]],lan:[3,2]}];
  const P=plan(p),sh=p.pick(SH3),rs=names(p,sh.n,'R'),pp=rs.map(()=>rports(p)),used=rs.map(()=>0),port=i=>pp[i][used[i]++];
  const as=p.pick([10,100,1,50,77,200]),named=(p.int(0,2)===0)===!!p.pt,nm=p.pick(['WAN','PODJETJE','SKILLS','CORE']);
  const lo=Object.fromEntries(rs.map((d,i)=>[d,P.lo(i+1)])),[iA,iC]=sh.lan||[0,sh.n-1],A=rs[iA],C=rs[iC],B=rs[1];
  const E=sh.e.map(([i,j,side,ms])=>{const n=P.link();return{i,j,n,pi:port(i),pj:port(j),ii:n.host(1),ij:n.host(2),side,ms}});
  const la=P.lan(),lc=P.lan(),aL=gwOf(P,la),cL=gwOf(P,lc),lan={[A]:port(iA),[C]:port(iC)};
  const lsub=(d,pos)=>pos==='t'?['Lo0 '+lo[d]+'/32']:['Lo0',lo[d]+'/32'];
  const topo={w:sh.w,h:Math.max(sh.pc[0][1],sh.pc[1][1])+70,zones:[{x:20,y:20,w:sh.w-40,h:sh.zh,label:'EIGRP AS '+as}],nodes:[
    ...rs.map((d,i)=>({id:d,t:'r',x:sh.xy[i][0],y:sh.xy[i][1],sub:lsub(d,sh.xy[i][2]),subPos:sh.xy[i][2]})),
    {id:'PC-A',t:'pc',x:sh.pc[0][0],y:sh.pc[0][1],sub:[pcOf(P,la)]},{id:'PC-C',t:'pc',x:sh.pc[1][0],y:sh.pc[1][1],sub:[pcOf(P,lc)]}],
   links:[...E.map(e=>({a:rs[e.i],b:rs[e.j],la:lbl(e.pi,e.ii),lb:lbl(e.pj,e.ij),mid:e.n.cidr,...(e.side?{side:e.side}:{}),...(e.ms?{ms:e.ms}:{})})),
     {a:A,b:'PC-A',la:lbl(lan[A],aL),mid:la.cidr},{a:C,b:'PC-C',la:lbl(lan[C],cL),mid:lc.cidr,side:-1}]};
  const T=[],ifs=Object.fromEntries(rs.map(d=>[d,[]])),nets=Object.fromEntries(rs.map(d=>[d,[]]));
  E.forEach(e=>{ifs[rs[e.i]].push([e.pi,e.ii,e.n]);ifs[rs[e.j]].push([e.pj,e.ij,e.n]);nets[rs[e.i]].push([e.n,e.ii]);nets[rs[e.j]].push([e.n,e.ij])});
  ifs[A].push([lan[A],aL,la]);ifs[C].push([lan[C],cL,lc]);nets[A].push([la,aL]);nets[C].push([lc,cL]);
  if(p.addr)rs.forEach(d=>T.push(addrTask(d,[...ifs[d],['Loopback0',lo[d],Net(ip2n(lo[d]),32)]])));
  rs.forEach(d=>{
    const m=named?'router-af':'router',S=[];
    if(named)S.push([R(d,'c'),`Zaženi EIGRP z imenom ${nm}.`,`router eigrp ${nm}`],[R(d,'router'),`Odpri address-family IPv4 z AS ${as}.`,`address-family ipv4 unicast autonomous-system ${as}`]);
    else S.push([R(d,'c'),`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`]);
    S.push([R(d,m),`Nastavi router-id ${lo[d]}.`,`eigrp router-id ${lo[d]}`]);
    if(!named)S.push([R(d,m),'Izklopi samodejno povzemanje.','no auto-summary']);
    nets[d].forEach(([n,ifip])=>S.push([R(d,m),`Oglašuj ${n.cidr}.`,[`network ${n.addr} ${n.wild}`,`network ${ifip} 0.0.0.0`]]));
    S.push([R(d,m),`Oglašuj Loopback0 ${lo[d]}/32.`,`network ${lo[d]} 0.0.0.0`]);
    if(lan[d]){if(named)S.push([R(d,m),`Odpri nastavitve ${SH(lan[d])}.`,`af-interface ${lan[d]}`],[R(d,'router-af-interface'),'Nastavi ga kot pasivnega.','passive-interface']);
      else S.push([R(d,m),`Nastavi ${SH(lan[d])} kot pasiven.`,`passive-interface ${lan[d]}`])}
    T.push({dev:d,title:'EIGRP na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} zaženi ${named?`imenovani EIGRP ${nm} z address-family IPv4 in AS ${as}`:`klasični EIGRP z AS ${as}`}, router-id nastavi na naslov Loopback0${named?'':', izklopi samodejno povzemanje'} in z nadomestnimi maskami oglašuj vsa omrežja ${d}-ja (tudi Loopback0).${lan[d]?' Proti LAN naj se ne vzpostavljajo sosedstva.':''}`,steps:S})});
  T.push({dev:B,title:'Preveri',req:`Na ${B} se vrni v privilegirani način, prikaži EIGRP sosede in EIGRP poti.`,steps:[
    [R(B,'c'),'Vrni se v privilegirani način.','end'],[R(B),'Prikaži EIGRP sosede.','show ip eigrp neighbors'],[R(B),'Prikaži EIGRP poti.','show ip route eigrp']]});
  return{topo,tasks:T,hard:`Vzpostavi ${named?`imenovani EIGRP ${nm} (AS ${as})`:`klasični EIGRP (AS ${as}) brez samodejnega povzemanja`} med vsemi usmerjevalniki: vsa omrežja s slike in Loopback0, router-id = Loopback0. Na LAN-ih naj ne bo EIGRP paketov.`};
}},

/* ---------- BGP ---------- */
// seja je vedno med robnim usmerjevalnikom in ponudnikom (javna povezava); oglaša se samo javni blok, zasebna omrežja nikoli (kot pri RTR-HQ-01/02)
{id:'bgp',name:'BGP',desc:'eBGP med robnim usmerjevalnikom in ponudnikom; oglašuje se samo javni blok podjetja.',gen:p=>{
  const P=plan(p),[A,B]=names(p,2,'R'),pa=rports(p),pb=rports(p),pi=rports(p),[pu,po]=p.shuffle(['203.0.113','198.51.100']);
  const w1=Net(ip2n(`${pu}.${4*p.int(0,30)}`),30),w2=Net(ip2n(`${pu}.${4*p.int(32,62)}`),30),b1=Net(ip2n(`${po}.${8*p.int(0,14)}`),29),b2=Net(ip2n(`${po}.${8*p.int(16,30)}`),29),la=P.lan(24),lb=P.lan(24);
  const asA=p.int(65001,65099),asB=asA+p.int(1,50),[asI,asJ]=p.pickN([64496,64500,64510,3356],2),lo={[A]:P.lo(1),[B]:P.lo(2),ISP:P.lo(9)},desc=p.int(0,1)===1;
  // par = dva robna usmerjevalnika istega podjetja (kot v topologiji 2027), dve = dve podjetji, dva = eno podjetje z dvema ponudnikoma
  const ob=p.pick(p.pt?['par','dve']:['par','par','dve','dva']),par=ob==='par',dva=ob==='dva',I1=dva?'ISP-1':'ISP',I2=dva?'ISP-2':'ISP',ti=p.pt?'r':'cloud',L32=Net(0,32),ls=d=>['Lo0 '+lo[d]+'/32'];
  const gA=gwOf(P,la),gB=par?(P.gwLast?n2ip(la.lastN-1):la.host(2)):gwOf(P,lb),pcA=pcOf(P,la);
  // robni usmerjevalniki: [ime, AS, javni blok, [[vmesnik, moj naslov, naslov ponudnika, omrežje, AS ponudnika, ponudnik]], [LAN vmesnik, naslov, omrežje]]
  const E=[[A,asA,b1,[[pa[0],w1.host(2),w1.host(1),w1,asI,I1],...(dva?[[pa[2],w2.host(2),w2.host(1),w2,asJ,I2]]:[])],[pa[1],gA,la]],...(dva?[]:[[B,par?asA:asB,par?b1:b2,[[pb[0],w2.host(2),w2.host(1),w2,asI,I1]],[pb[1],gB,par?la:lb]]])];
  const isp=(id,x,y,as,pos)=>({id,t:ti,x,y,sub:p.pt?['AS '+as,...ls('ISP')]:['AS '+as],subPos:pos}),wan=(d,k,e,o)=>({a:d,b:e[5],la:lbl(e[0],e[1]),lb:p.pt?lbl(pi[k],e[2]):oct(e[2]),mid:e[3].cidr,w:1,...o}),[e1,e2]=dva?E[0][3]:[E[0][3][0],E[1][3][0]];
  const topo=par?{w:780,h:490,zones:[{x:20,y:160,w:740,h:315,label:'AS '+asA}],nodes:[isp('ISP',390,60,asI,'r'),{id:A,t:'r',x:200,y:230,sub:ls(A),subPos:'l'},{id:B,t:'r',x:580,y:230,sub:ls(B),subPos:'r'},{id:'SW',t:'sw',x:390,y:340},{id:'PC',t:'pc',x:390,y:430,sub:[pcA],subPos:'r'}],
     links:[wan(A,0,e1),wan(B,1,e2),{a:A,b:'SW',la:lbl(pa[1],gA),mid:la.cidr},{a:B,b:'SW',la:lbl(pb[1],gB)},{a:'SW',b:'PC'}]}
   :dva?{w:720,h:460,zones:[{x:40,y:170,w:640,h:275,label:'AS '+asA}],nodes:[isp(I1,170,60,asI,'l'),isp(I2,550,60,asJ,'r'),{id:A,t:'r',x:360,y:235,sub:ls(A),subPos:'r'},{id:'PC',t:'pc',x:360,y:398,sub:[pcA],subPos:'r'}],
     links:[wan(A,0,e1),wan(A,0,e2),{a:A,b:'PC',la:lbl(pa[1],gA),mid:la.cidr}]}
   :{w:820,h:400,zones:[{x:20,y:40,w:230,h:340,label:'AS '+asA},{x:570,y:40,w:230,h:340,label:'AS '+asB}],nodes:[{id:A,t:'r',x:135,y:150,sub:ls(A),subPos:'t'},isp('ISP',410,150,asI,'t'),{id:B,t:'r',x:685,y:150,sub:ls(B),subPos:'t'},{id:'PC-A',t:'pc',x:135,y:320,sub:[pcA]},{id:'PC-B',t:'pc',x:685,y:320,sub:[pcOf(P,lb)]}],
     links:[wan(A,0,e1),{a:'ISP',b:B,la:p.pt?lbl(pi[1],e2[2]):oct(e2[2]),lb:lbl(e2[0],e2[1]),mid:w2.cidr,w:1},{a:A,b:'PC-A',la:lbl(pa[1],gA),mid:la.cidr},{a:B,b:'PC-B',la:lbl(pb[1],gB),mid:lb.cidr}]};
  topo.legend=[['BGP','Vrednost'],...(ob==='dve'?[[A,`AS ${asA}, javni blok ${b1.cidr}`],[B,`AS ${asB}, javni blok ${b2.cidr}`]]:[['AS podjetja',String(asA)],['Javni blok podjetja',b1.cidr]]),...(dva?[['ISP-1','AS '+asI],['ISP-2','AS '+asJ]]:[['AS ponudnika',String(asI)]])];
  const T=[];
  if(p.addr){E.forEach(([d,,,W,L])=>T.push(addrTask(d,[...W.map(e=>[e[0],e[1],e[3]]),L,['Loopback0',lo[d],L32]])));if(p.pt)T.push(addrTask('ISP',[[pi[0],e1[2],w1],[pi[1],e2[2],w2],['Loopback0',lo.ISP,L32]]))}
  E.forEach(([d,as,b,W],i)=>T.push({dev:d,title:'BGP na '+d,req:`${p.addr||i?'':NOADDR+' '}Na ${d} zaženi BGP v AS podjetja, router-id nastavi na Loopback0 in vzpostavi eBGP ${W.length>1?'seji z obema ponudnikoma':'sejo s ponudnikom'}${desc?` (opis soseda ${W.map(e=>e[5]).join(', ')})`:''}. Oglašuj samo javni blok iz tabele: da bo v usmerjevalni tabeli, najprej dodaj zanj pot v prazno (Null0). Zasebnih omrežij in Loopback0 ne oglašuj.`,steps:[
    [R(d,'c'),`Dodaj pot v prazno za javni blok ${b.cidr}.`,`ip route ${b.addr} ${b.mask} Null0`],[R(d,'c'),`Zaženi BGP v AS ${as}.`,`router bgp ${as}`],[R(d,'router'),`Nastavi router-id ${lo[d]}.`,`bgp router-id ${lo[d]}`],
    ...W.flatMap(e=>[[R(d,'router'),`Dodaj soseda ${e[2]} v AS ${e[4]}.`,`neighbor ${e[2]} remote-as ${e[4]}`],...(desc?[[R(d,'router'),`Opiši soseda ${e[2]} kot ${e[5]}.`,`neighbor ${e[2]} description ${e[5]}`]]:[])]),
    [R(d,'router'),`Oglašuj javni blok ${b.cidr}.`,`network ${b.addr} mask ${b.mask}`]]}));
  // ponudnik je že nastavljen; samo v Packet Tracerju ga mora postaviti uporabnik (sicer seje ni)
  if(p.pt)T.push({dev:'ISP',title:'BGP na ponudniku',req:'Na ISP zaženi BGP v AS ponudnika, router-id nastavi na Loopback0, vzpostavi eBGP seji z obema robnima usmerjevalnikoma in oglašuj Loopback0 (predstavlja internet).',steps:[[R('ISP','c'),`Zaženi BGP v AS ${asI}.`,`router bgp ${asI}`],[R('ISP','router'),`Nastavi router-id ${lo.ISP}.`,`bgp router-id ${lo.ISP}`],
    ...E.map(([,as,,W])=>[R('ISP','router'),`Dodaj soseda ${W[0][1]} v AS ${as}.`,`neighbor ${W[0][1]} remote-as ${as}`]),[R('ISP','router'),`Oglašuj ${lo.ISP}/32.`,`network ${lo.ISP} mask 255.255.255.255`]]});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način, prikaži povzetek BGP sosedov, tabelo BGP (v njej mora biti tvoj javni blok) in BGP poti v usmerjevalni tabeli.`,steps:[
    [R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži povzetek BGP.','show ip bgp summary'],[R(A),'Prikaži tabelo BGP.','show ip bgp'],[R(A),'Prikaži BGP poti.','show ip route bgp']]});
  return{topo,tasks:T,...(p.pt?{}:{note:dva?'Ponudnika sta že nastavljena in po BGP pošiljata privzeto pot.':'Ponudnik je že nastavljen in po BGP pošilja privzeto pot.',bgpNets:['0.0.0.0/0']}),
   hard:`Vzpostavi eBGP med ${dva?`${A} in obema ponudnikoma`:`robnima usmerjevalnikoma ${A} in ${B} ter ponudnikom`}${p.pt?'':' (že nastavljen'+(dva?'a':'')+')'}. AS in javni blok sta v tabeli, router-id = Loopback0. Oglašuj samo javni blok (pot v Null0), zasebnih omrežij in Loopback0 ne.${desc?` Soseda opiši z imenom ponudnika (${dva?'ISP-1, ISP-2':'ISP'}).`:''}`};
}},

/* ---------- VLAN in trunk ---------- */
{id:'vlan',name:'VLAN-i in trunk',desc:'Dve ali tri stikala (vrsta ali drevo z jedrom), računalniki v različnih VLAN-ih, trunk z native VLAN.',gen:p=>{
  const M=p.pick(SMOD),V=vlans(p,p.int(2,3)),nat=p.pick([99,199,999,1000].filter(x=>!V.some(v=>v.id===x))),three=p.int(0,1)===1,sw=names(p,three?3:2,'S');
  const ports=k=>p.pickN(Array.from({length:M.nAcc},(_,i)=>i+1),k).sort((a,b)=>a-b);
  const allowed=[...V.map(v=>v.id),nat].sort((a,b)=>a-b).join(',');
  // dostopna stikala: {d, P (vrata), vv (VLAN-i računalnikov), ups}; jedro v drevesu nima računalnikov
  let acc,core=null,topo;
  if(!three){const[S1,S2]=sw,up1=p.pick(M.up),up2=p.pick(M.up);
    acc=[{d:S1,P:ports(2),vv:p.pickN(V,2),ups:[up1]},{d:S2,P:ports(2),vv:p.pickN(V,2),ups:[up2]}];
    topo={w:640,h:420,nodes:[{id:S1,t:'sw',x:180,y:120},{id:S2,t:'sw',x:460,y:120}],links:[{a:S1,b:S2,la:SH(up1),lb:SH(up2),mid:'trunk · native '+nat}]};
  }else{const[C,S1,S2]=sw,[u1,u2]=p.shuffle(M.up);core={d:C,P:[],vv:[],ups:[u1,u2]};
    acc=[{d:S1,P:ports(2),vv:p.pickN(V,2),ups:[p.pick(M.up)]},{d:S2,P:ports(2),vv:p.pickN(V,2),ups:[p.pick(M.up)]}];
    topo={w:640,h:540,nodes:[{id:C,t:'sw',x:320,y:90},{id:S1,t:'sw',x:180,y:250},{id:S2,t:'sw',x:460,y:250}],
      links:[{a:C,b:S1,la:SH(u1),lb:SH(acc[0].ups[0]),mid:'trunk'},{a:C,b:S2,la:SH(u2),lb:SH(acc[1].ups[0]),mid:'trunk',side:1}]};}
  const y=three?450:330;
  acc.forEach((s,k)=>s.vv.forEach((v,i)=>{const id='PC'+(2*k+i+1);topo.nodes.push({id,t:'pc',x:[90,260,380,550][2*k+i],y,sub:['VLAN '+v.id]});topo.links.push({a:s.d,b:id,la:SH(M.acc(s.P[i]))})}));
  topo.legend=[['VLAN','Ime'],...V.map(v=>[String(v.id),v.name]),[String(nat),'NATIVE']];
  const T=[],all=core?[core,...acc]:acc;
  all.forEach(({d,P:P_,vv,ups})=>{
    T.push({dev:d,title:'VLAN-i na '+d,req:`Na ${d} ustvari vse VLAN-e iz tabele (tudi native) in jih poimenuj.`,steps:[...V,{id:nat,name:'NATIVE'}].flatMap((v,i)=>[
      [R(d,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(d,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])});
    if(P_.length)T.push({dev:d,title:'Dostopna vrata',req:`Na ${d} nastavi vrata proti računalnikom kot dostopna (access) v VLAN-u, ki je na sliki pri računalniku.`,steps:P_.flatMap((n,i)=>[
      [R(d,i?'if':'c'),`Odpri ${SH(M.acc(n))}.`,`interface ${M.acc(n)}`],[R(d,'if'),'Nastavi access način.','switchport mode access'],[R(d,'if'),`Dodeli vrata VLAN-u ${vv[i].id}.`,`switchport access vlan ${vv[i].id}`]])});
    T.push({dev:d,title:'Trunk',req:`Na ${d} nastavi ${ups.length>1?'povezave proti obema stikaloma':'povezavo proti drugemu stikalu'} kot trunk z native VLAN-om s slike in dovoli samo VLAN-e iz tabele.`,steps:ups.flatMap((up,i)=>[
      [R(d,i?'if':'c'),`Odpri ${SH(up)}.`,`interface ${up}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk'],
      [R(d,'if'),`Nastavi native VLAN ${nat}.`,`switchport trunk native vlan ${nat}`],[R(d,'if'),`Dovoli VLAN-e ${allowed}.`,`switchport trunk allowed vlan ${allowed}`]])});
  });
  const S1=acc[0].d;
  T.push({dev:S1,title:'Preveri',req:`Na ${S1} se vrni v privilegirani način in prikaži povzetek VLAN-ov ter trunk povezave.`,steps:[
    [R(S1,'c'),'Vrni se v privilegirani način.','end'],[R(S1),'Prikaži povzetek VLAN-ov.','show vlan brief'],[R(S1),'Prikaži trunk povezave.','show interfaces trunk']]});
  return{topo,tasks:T,hard:`Na ${three?'vseh treh':'obeh'} stikalih ustvari VLAN-e iz tabele, računalnike daj v VLAN-e s slike, ${three?`povezave od ${core.d} do dostopnih stikal pa naj bodo trunki`:'med stikaloma pa naredi trunk'} z native VLAN ${nat}, ki ${three?`prenašajo`:`prenaša`} samo VLAN-e iz tabele.`};
}},

/* ---------- usmerjanje med VLAN-i ---------- */
{id:'intervlan',name:'Usmerjanje med VLAN-i',desc:'Router-on-a-stick ali L3 stikalo s SVI vmesniki.',gen:p=>{
  const P=plan(p),roas=p.int(0,1)===0,[S]=names(p,1,'S'),[Rn]=roas?names(p,1,'R'):[p.pick(['DSW-1','L3-SW','DSW-'+p.pick(CITY)])],M=p.pick(SMOD),V=vlans(p,3);
  V.forEach(v=>{v.n=P.lan();v.gw=gwOf(P,v.n)});
  const rp=roas?rports(p)[0]:'GigabitEthernet1/0/1',up=p.pick(M.up),ports=p.pickN(Array.from({length:M.nAcc},(_,i)=>i+1),3).sort((a,b)=>a-b);
  const topo={w:640,h:470,nodes:[{id:Rn,t:roas?'r':'l3',x:320,y:80},{id:S,t:'sw',x:320,y:230},
    ...V.map((v,i)=>({id:'PC'+(i+1),t:'pc',x:110+i*210,y:400,sub:['VLAN '+v.id,v.n.cidr]}))],
   links:[{a:Rn,b:S,la:SH(rp)+(roas?' (podvmesniki)':''),lb:SH(up),mid:'trunk'},...V.map((v,i)=>({a:S,b:'PC'+(i+1),la:SH(M.acc(ports[i]))}))],
   legend:[['VLAN','Ime','Omrežje','Prehod'],...V.map(v=>[String(v.id),v.name,v.n.cidr,oct(v.gw)])]};
  const T=[];
  if(roas)T.push({dev:Rn,title:'Router-on-a-stick',req:`Na ${Rn} prižgi fizični vmesnik proti stikalu in za vsak VLAN ustvari podvmesnik (številka = VLAN ID) z oznako 802.1Q in naslovom prehoda iz tabele.`,steps:[
    [R(Rn,'c'),`Odpri ${SH(rp)}.`,`interface ${rp}`],[R(Rn,'if'),'Prižgi ga.','no shutdown'],
    ...V.flatMap(v=>[[R(Rn,v===V[0]?'if':'subif'),`Odpri podvmesnik .${v.id}.`,`interface ${rp}.${v.id}`],[R(Rn,'subif'),`Nastavi oznako 802.1Q za VLAN ${v.id}.`,`encapsulation dot1Q ${v.id}`],[R(Rn,'subif'),`Nastavi naslov ${v.gw}/${v.n.p}.`,`ip address ${v.gw} ${v.n.mask}`]])]});
  else{
    T.push({dev:Rn,title:'VLAN-i in usmerjanje',req:`Na ${Rn} vklopi IPv4 usmerjanje in ustvari VLAN-e iz tabele z imeni.`,steps:[[R(Rn,'c'),'Vklopi IPv4 usmerjanje.','ip routing'],
      ...V.flatMap((v,i)=>[[R(Rn,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(Rn,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])]});
    T.push({dev:Rn,title:'SVI vmesniki',req:`Na ${Rn} za vsak VLAN ustvari SVI z naslovom prehoda iz tabele in ga prižgi.`,steps:V.flatMap((v,i)=>[
      [R(Rn,i?'if':'c'),`Odpri SVI za VLAN ${v.id}.`,`interface Vlan${v.id}`],[R(Rn,'if'),`Nastavi naslov ${v.gw}/${v.n.p}.`,`ip address ${v.gw} ${v.n.mask}`],[R(Rn,'if'),'Prižgi.','no shutdown']])});
    T.push({dev:Rn,title:'Trunk proti stikalu',req:`Na ${Rn} nastavi vrata ${SH(rp)} proti ${S} kot trunk.`,steps:[[R(Rn,'c'),`Odpri ${SH(rp)}.`,`interface ${rp}`],[R(Rn,'if'),'Nastavi trunk način.','switchport mode trunk']]});
  }
  T.push({dev:S,title:'VLAN-i na '+S,req:`Na ${S} ustvari VLAN-e iz tabele z imeni.`,steps:V.flatMap((v,i)=>[[R(S,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(S,'vlan'),`Poimenuj ga ${v.name}.`,`name ${v.name}`]])});
  T.push({dev:S,title:'Vrata na '+S,req:`Na ${S} nastavi povezavo proti ${Rn} kot trunk, vrata proti računalnikom pa kot dostopna v pravih VLAN-ih.`,steps:[
    [R(S,'c'),`Odpri ${SH(up)}.`,`interface ${up}`],[R(S,'if'),'Nastavi trunk način.','switchport mode trunk'],
    ...V.flatMap((v,i)=>[[R(S,'if'),`Odpri ${SH(M.acc(ports[i]))}.`,`interface ${M.acc(ports[i])}`],[R(S,'if'),'Nastavi access način.','switchport mode access'],[R(S,'if'),`Dodeli vrata VLAN-u ${v.id}.`,`switchport access vlan ${v.id}`]])]});
  T.push({dev:Rn,title:'Preveri',req:`Na ${Rn} se vrni v privilegirani način in prikaži povzetek vmesnikov z naslovi.`,steps:[
    [R(Rn,'c'),'Vrni se v privilegirani način.','end'],[R(Rn),'Prikaži povzetek vmesnikov.','show ip interface brief']]});
  return{topo,tasks:T,hard:`Računalniki v VLAN-ih iz tabele naj se med sabo dosežejo. Usmerja ${Rn} (${roas?'router-on-a-stick, podvmesnik = VLAN ID':'L3 stikalo s SVI'}) s prehodi iz tabele. VLAN-i imajo imena iz tabele, računalniki so v pravih VLAN-ih.`};
}},

/* ---------- EtherChannel ---------- */
{id:'etherchannel',name:'EtherChannel',desc:'LACP, PAgP ali statično združevanje povezav in trunk na Port-channel.',gen:p=>{
  const[S1,S2]=names(p,2,'S'),M=p.pick(SMOD),n=p.int(2,4),grp=p.int(1,24),a1=p.int(1,M.nAcc-n),a2=p.int(1,M.nAcc-n);
  const proto=p.pick(['lacp','lacp2','pagp','on']),MODE={lacp:['active','passive'],lacp2:['active','active'],pagp:['desirable','auto'],on:['on','on']}[proto];
  const pname={lacp:'LACP',lacp2:'LACP',pagp:'PAgP',on:'brez protokola (statično)'}[proto];
  const r1=M.rng(a1,a1+n-1),r2=M.rng(a2,a2+n-1),lb=p.int(0,1)===1;
  const topo={w:640,h:300,nodes:[{id:S1,t:'sw',x:150,y:140},{id:S2,t:'sw',x:490,y:140}],
   links:[{a:S1,b:S2,n,la:SH(M.pre)+a1+'–'+(a1+n-1),lb:SH(M.pre)+a2+'–'+(a2+n-1),mid:'Po'+grp+' · trunk'}]};
  const req=(d,m)=>proto==='on'?`Na ${d} združi vse povezave proti drugemu stikalu v EtherChannel ${grp} brez protokola za pogajanje (statično).`
    :proto==='lacp2'?`Na ${d} združi vse povezave proti drugemu stikalu v EtherChannel ${grp} z LACP, obe strani naj pogajanje začneta.`
    :`Na ${d} združi vse povezave proti drugemu stikalu v EtherChannel ${grp} s protokolom ${pname}; ${m==='active'||m==='desirable'?'to stikalo naj pogajanje začne':'to stikalo naj na pogajanje samo odgovarja'}.`;
  const T=[];
  [[S1,r1,MODE[0]],[S2,r2,MODE[1]]].forEach(([d,r,m])=>{
    T.push({dev:d,title:'EtherChannel na '+d,req:req(d,m)+` Nato nastavi Port-channel${grp} kot trunk.`,steps:[
      [R(d,'c'),`Odpri ${SH(r)}.`,`interface range ${r}`],[R(d,'if-range'),`Dodaj v skupino ${grp}, način ${m}.`,`channel-group ${grp} mode ${m}`],
      [R(d,'if-range'),`Odpri Port-channel${grp}.`,`interface Port-channel${grp}`],[R(d,'if'),'Nastavi trunk način.','switchport mode trunk']]})});
  if(lb)T.push({dev:S1,title:'Porazdelitev prometa',req:`Na ${S1} nastavi porazdelitev prometa po EtherChannel povezavah glede na izvorni in ciljni IP naslov.`,steps:[[R(S1,'c'),'Nastavi porazdelitev src-dst-ip.','port-channel load-balance src-dst-ip']]});
  T.push({dev:S1,title:'Preveri',req:`Na ${S1} se vrni v privilegirani način in prikaži povzetek EtherChannel skupin.`,steps:[[R(S1,'c'),'Vrni se v privilegirani način.','end'],[R(S1),'Prikaži povzetek EtherChannel.','show etherchannel summary']]});
  return{topo,tasks:T,hard:`Združi povezave med stikaloma v EtherChannel ${grp} (${proto==='on'?'statično, brez protokola':proto==='lacp2'?'LACP, obe strani začneta pogajanje':pname+`, ${S1} začne pogajanje, ${S2} samo odgovarja`}) in ga nastavi kot trunk.${lb?` Na ${S1} porazdeli promet glede na izvorni in ciljni IP.`:''}`,note:'Protokol in način sta v navodilu naloge, vrata so na sliki.'};
}},

/* ---------- STP ---------- */
{id:'stp',name:'STP (Rapid PVST+)',desc:'Vrh drevesa po VLAN-ih, PortFast in BPDU Guard.',gen:p=>{
  const[S1,S2,S3]=names(p,3,'S'),M=p.pick(SMOD),V=vlans(p,2),sw=[S1,S2,S3],rt=p.pickN([0,1,2],2),pri=p.int(0,1)===1;
  const sub=i=>[rt[0]===i?`root VLAN ${V[0].id}`:'',rt[1]===i?`root VLAN ${V[1].id}`:''].filter(Boolean);
  const pc2=p.int(1,M.nAcc),pc3=p.int(1,M.nAcc),[u1,u2]=M.up;
  const topo={w:640,h:470,nodes:[{id:S1,t:'sw',x:320,y:90,sub:sub(0),subPos:'t'},{id:S2,t:'sw',x:180,y:270,sub:sub(1),subPos:'l'},{id:S3,t:'sw',x:460,y:270,sub:sub(2),subPos:'r'},
    {id:'PC1',t:'pc',x:180,y:410,sub:['VLAN '+V[0].id]},{id:'PC2',t:'pc',x:460,y:410,sub:['VLAN '+V[1].id]}],
   links:[{a:S1,b:S2,la:SH(u1),lb:SH(u1),mid:'trunk'},{a:S1,b:S3,la:SH(u2),lb:SH(u1),mid:'trunk',side:1},{a:S2,b:S3,la:SH(u2),lb:SH(u2),mid:'trunk'},
     {a:S2,b:'PC1',la:SH(M.acc(pc2))},{a:S3,b:'PC2',la:SH(M.acc(pc3))}],
   legend:[['VLAN','Ime','Vrh drevesa','Rezerva'],...V.map((v,k)=>[String(v.id),v.name,sw[rt[k]],sw[rt[1-k]]])]};
  // vrh za V[0] je rt[0], rezerva rt[1]; za V[1] obratno
  const T=[];
  sw.forEach((d,i)=>{const S=[[R(d,'c'),'Vklopi Rapid PVST+.','spanning-tree mode rapid-pvst']];
    V.forEach((v,k)=>{const role=rt[k]===i?'primary':rt[1-k]===i?'secondary':null;if(!role)return;
      S.push(pri?[R(d,'c'),`Nastavi prioriteto ${role==='primary'?4096:8192} za VLAN ${v.id}.`,`spanning-tree vlan ${v.id} priority ${role==='primary'?4096:8192}`]
        :[R(d,'c'),`Postani ${role==='primary'?'vrh':'rezervni vrh'} za VLAN ${v.id}.`,`spanning-tree vlan ${v.id} root ${role}`])});
    T.push({dev:d,title:'STP na '+d,req:`Na ${d} vklopi način Rapid PVST+.${S.length>1?` Nastavi ga kot vrh drevesa ali rezervni vrh za VLAN-e, kot kaže tabela${pri?' (vrh s prioriteto 4096, rezerva 8192)':' (ukaz root primary / secondary)'}.`:''}`,steps:S})});
  [[S2,M.acc(pc2)],[S3,M.acc(pc3)]].forEach(([d,i])=>T.push({dev:d,title:'Vrata proti računalniku',req:`Na ${d} na vratih proti računalniku vklopi PortFast in BPDU Guard.`,steps:[
    [R(d,'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],[R(d,'if'),'Vklopi BPDU Guard.','spanning-tree bpduguard enable']]}));
  T.push({dev:sw[rt[0]],title:'Preveri',req:`Na ${sw[rt[0]]} se vrni v privilegirani način in prikaži stanje STP za VLAN ${V[0].id}.`,steps:[[R(sw[rt[0]],'c'),'Vrni se v privilegirani način.','end'],[R(sw[rt[0]]),`Prikaži STP za VLAN ${V[0].id}.`,`show spanning-tree vlan ${V[0].id}`]]});
  return{topo,tasks:T,hard:`Na vseh stikalih vklopi Rapid PVST+ in nastavi vrh ter rezervni vrh po tabeli${pri?' (prioriteti 4096 in 8192)':' (root primary in secondary)'}. Vrata proti računalnikom naj takoj posredujejo in se zaščitijo pred BPDU.`};
}},

/* ---------- HSRP ---------- */
{id:'hsrp',name:'HSRP',desc:'Dva prehoda za en LAN: navidezni naslov, prioriteta, preempt.',gen:p=>{
  const P=plan(p),[A,B]=names(p,2,'R'),pa=rports(p),pb=rports(p),ln=P.lan(p.pick([24,24,25,26])),g=p.pick([1,10,20,100,p.int(2,250)]);
  const vipLast=P.gwLast,vip=vipLast?ln.last:ln.host(1),ipA=vipLast?n2ip(ln.lastN-1):ln.host(2),ipB=vipLast?n2ip(ln.lastN-2):ln.host(3);
  const prio=p.pick([110,120,150,200]),v2=p.int(0,1)===1,md5=p.int(0,2)===0,key=p.pick(['Skills@2027','HsrpKljuc1','Cisco123!']);
  const topo={w:640,h:440,nodes:[{id:A,t:'r',x:170,y:90,sub:['aktiven'],subPos:'t'},{id:B,t:'r',x:470,y:90,sub:['rezerva'],subPos:'t'},{id:'SW',t:'sw',x:320,y:240,sub:['VIP '+vip],subPos:'r'},{id:'PC',t:'pc',x:320,y:380,sub:[pcOf(P,ln)]}],
   links:[{a:A,b:'SW',la:lbl(pa[0],ipA)},{a:B,b:'SW',la:lbl(pb[0],ipB)},{a:'SW',b:'PC',mid:ln.cidr}],
   legend:[['HSRP','Vrednost'],['Skupina',String(g)],['Navidezni naslov',vip],['Verzija',v2?'2':'1 (privzeta)'],...(md5?[['MD5 ključ',key]]:[])]};
  const T=[];
  [[A,pa[0],ipA,true],[B,pb[0],ipB,false]].forEach(([d,i,ip,act])=>{const S=[[R(d,'c'),`Odpri ${SH(i)}.`,`interface ${i}`]];
    if(p.addr)S.push([R(d,'if'),`Nastavi naslov ${ip}/${ln.p}.`,`ip address ${ip} ${ln.mask}`],[R(d,'if'),'Prižgi vmesnik.','no shutdown']);
    if(v2)S.push([R(d,'if'),'Nastavi HSRP verzijo 2.','standby version 2']);
    S.push([R(d,'if'),`Nastavi navidezni naslov ${vip} za skupino ${g}.`,`standby ${g} ip ${vip}`]);
    if(act)S.push([R(d,'if'),`Nastavi prioriteto ${prio}.`,`standby ${g} priority ${prio}`]);
    S.push([R(d,'if'),'Vklopi vrnitev v vlogo aktivnega (preempt).',`standby ${g} preempt`]);
    if(md5)S.push([R(d,'if'),`Nastavi MD5 avtentikacijo s ključem ${key}.`,`standby ${g} authentication md5 key-string ${key}`]);
    T.push({dev:d,title:'HSRP na '+d,req:`${p.addr?`Na ${d} nastavi naslov vmesnika proti LAN s slike in ga prižgi. `:NOADDR+' '}Na ${d} nastavi HSRP po tabeli.${act?` ${d} naj bo aktiven s prioriteto ${prio}.`:' Prioriteta ostane privzeta.'} Oba naj po izpadu prevzameta svojo vlogo nazaj (preempt).`,steps:S})});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži povzetek HSRP.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži povzetek HSRP.','show standby brief']]});
  return{topo,tasks:T,hard:`Za LAN nastavi HSRP po tabeli: ${A} je aktiven s prioriteto ${prio}, oba po izpadu prevzameta svojo vlogo nazaj.`};
}},

/* ---------- NAT ---------- */
{id:'nat',name:'NAT in PAT',desc:'Notranji/zunanji vmesnik, PAT (vmesnik ali bazen) in statični NAT za strežnik.',gen:p=>{
  const P=plan(p),[E]=names(p,1,'R'),pe=rports(p),ln=P.lan(24),pubB=p.pick(['203.0.113','198.51.100']),wo=4*p.int(0,20),wan=Net(ip2n(`${pubB}.${wo}`),30);
  const pool=Net(ip2n(`${pubB==='203.0.113'?'198.51.100':'203.0.113'}.${8*p.int(2,30)}`),29),usePool=p.int(0,1)===1,named=p.int(0,1)===1;
  const acl=named?p.pick(['NAT-LAN','NOTRANJI','LAN']):String(p.pick([1,10,50,99])),pn=p.pick(['JAVNI','POOL1','BAZEN']);
  const ipE=wan.host(2),ipI=wan.host(1),gw=gwOf(P,ln),srv=ln.host(p.pick([20,50,100,200]));
  // javni naslov strežnika: zadnji uporabni iz bazena ali poseben naslov, ki ga ponudnik usmeri k nam
  const srvP=usePool?pool.last:n2ip(ip2n(`${pubB}.${wo}`)+128+p.int(1,100));
  // meja inside/outside gre skozi usmerjevalnik (oznake vmesnikov in omrežij so vsaka v svoji coni)
  const topo={w:680,h:420,zones:[{x:20,y:30,w:280,h:370,label:'inside'},{x:300,y:30,w:360,h:370,label:'outside'}],nodes:[{id:'SW',t:'sw',x:100,y:150},{id:E,t:'r',x:300,y:150},{id:'ISP',t:'cloud',x:590,y:150,sub:['internet']},
    {id:'PC',t:'pc',x:100,y:320,sub:[pcOf(P,ln)]},{id:'SRV',t:'srv',x:225,y:320,sub:[srv]}],
   links:[{a:E,b:'SW',la:lbl(pe[0],gw),mid:ln.cidr},{a:E,b:'ISP',la:lbl(pe[1],ipE),lb:oct(ipI),mid:wan.cidr,w:1},{a:'SW',b:'PC'},{a:'SW',b:'SRV'}],
   legend:[['NAT','Vrednost'],...(usePool?[['Javni bazen',`${pool.cidr} (za PAT vsi razen zadnjega)`]]:[]),['Javni naslov SRV',srvP]]};
  const T=[];
  if(p.addr)T.push(addrTask(E,[[pe[0],gw,ln],[pe[1],ipE,wan]]));
  T.push({dev:E,title:'Notranji in zunanji vmesnik',req:`${p.addr?'':NOADDR+' '}Na ${E} označi vmesnik proti LAN kot notranji (inside), vmesnik proti ponudniku pa kot zunanji (outside).`,steps:[
    [R(E,'c'),`Odpri ${SH(pe[0])}.`,`interface ${pe[0]}`],[R(E,'if'),'Označi ga kot notranjega.','ip nat inside'],
    [R(E,'if'),`Odpri ${SH(pe[1])}.`,`interface ${pe[1]}`],[R(E,'if'),'Označi ga kot zunanjega.','ip nat outside']]});
  const aclSteps=named?[[R(E,'c'),`Ustvari standardni ACL ${acl}.`,`ip access-list standard ${acl}`],[R(E,'std-nacl'),`Dovoli ${ln.cidr}.`,`permit ${ln.addr} ${ln.wild}`],[R(E,'std-nacl'),'Vrni se v globalni način.','exit']]
    :[[R(E,'c'),`ACL ${acl}: dovoli ${ln.cidr}.`,`access-list ${acl} permit ${ln.addr} ${ln.wild}`]];
  T.push({dev:E,title:'PAT',req:`Na ${E} nastavi PAT za ves LAN. Notranja omrežja določi s ${named?'standardnim imenovanim ACL '+acl:'standardnim ACL številka '+acl}. ${usePool?`Promet prevajaj v javni bazen ${pn} (naslovi iz tabele razen zadnjega, maska /29).`:`Promet prevajaj v naslov zunanjega vmesnika.`}`,steps:[...aclSteps,
    ...(usePool?[[R(E,'c'),`Ustvari bazen ${pn}: ${pool.host(1)} – ${n2ip(pool.lastN-1)}.`,`ip nat pool ${pn} ${pool.host(1)} ${n2ip(pool.lastN-1)} netmask ${pool.mask}`],
      [R(E,'c'),`PAT z bazenom ${pn}.`,`ip nat inside source list ${acl} pool ${pn} overload`]]
      :[[R(E,'c'),`PAT na naslov ${SH(pe[1])}.`,`ip nat inside source list ${acl} interface ${pe[1]} overload`]])]});
  T.push({dev:E,title:'Statični NAT in privzeta pot',req:`Na ${E} strežnik SRV objavi na javnem naslovu iz tabele (statični NAT) in nastavi privzeto pot proti ponudniku.`,steps:[
    [R(E,'c'),`Statični NAT ${srv} ↔ ${srvP}.`,`ip nat inside source static ${srv} ${srvP}`],[R(E,'c'),`Privzeta pot prek ${ipI}.`,`ip route 0.0.0.0 0.0.0.0 ${ipI}`]]});
  T.push({dev:E,title:'Preveri',req:`Na ${E} se vrni v privilegirani način in prikaži NAT prevode.`,steps:[[R(E,'c'),'Vrni se v privilegirani način.','end'],[R(E),'Prikaži NAT prevode.','show ip nat translations']]});
  return{topo,tasks:T,hard:`LAN naj dostopa do interneta s PAT (${usePool?`javni bazen ${pn}: naslovi iz tabele razen zadnjega`:'naslov zunanjega vmesnika'}); notranje omrežje določi ${named?'standardni imenovani ACL '+acl:'standardni ACL '+acl}. SRV objavi na javnem naslovu s statičnim NAT. Nastavi privzeto pot proti ponudniku.`};
}},

/* ---------- ACL ---------- */
{id:'acl',name:'ACL',desc:'Standardni in razširjeni ACL: kaj blokirati, kje ga postaviti.',gen:p=>{
  const P=plan(p),[Rn]=names(p,1,'R'),pr=rports(p),V=vlans(p,2),l1=P.lan(),l2=P.lan(),ls=P.lan(p.pick([24,26,27,28])),srv=ls.host(Math.min(p.pick([10,20,5]),ls.size-3));
  const g1=gwOf(P,l1),g2=gwOf(P,l2),gs=gwOf(P,ls),num=p.int(1,99),ext=p.pick(['BLOK-SRV','SRV-ZASCITA','FILTER-'+V[1].name.toUpperCase()]);
  const svc=p.pick([['SSH',22,['22']],['HTTP',80,['80','www']],['Telnet',23,['23','telnet']]]),src=p.int(0,1),[sn,sNet,sIf]=src?[V[1].name,l2,pr[1]]:[V[0].name,l1,pr[0]],[bn,bNet]=src?[V[0].name,l1]:[V[1].name,l2];
  const topo={w:680,h:420,nodes:[{id:Rn,t:'r',x:340,y:150},{id:'PC1',t:'pc',x:80,y:150,sub:[V[0].name,pcOf(P,l1)]},{id:'PC2',t:'pc',x:340,y:350,sub:[V[1].name,pcOf(P,l2)]},{id:'SRV',t:'srv',x:600,y:150,sub:[srv]}],
   links:[{a:Rn,b:'PC1',la:lbl(pr[0],g1),mid:l1.cidr},{a:Rn,b:'PC2',la:lbl(pr[1],g2),mid:l2.cidr},{a:Rn,b:'SRV',la:lbl(pr[2],gs),mid:ls.cidr}]};
  const T=[];
  if(p.addr)T.push(addrTask(Rn,[[pr[0],g1,l1],[pr[1],g2,l2],[pr[2],gs,ls]]));
  T.push({dev:Rn,title:'Standardni ACL',req:`${p.addr?'':NOADDR+' '}Omrežju ${bn} prepreči ves dostop do omrežja strežnikov, ves ostali promet dovoli. Uporabi standardni ACL številka ${num} in ga postavi čim bližje cilju.`,steps:[
    [R(Rn,'c'),`ACL ${num}: prepovej ${bNet.cidr}.`,`access-list ${num} deny ${bNet.addr} ${bNet.wild}`],[R(Rn,'c'),`ACL ${num}: dovoli vse ostalo.`,`access-list ${num} permit any`],
    [R(Rn,'c'),`Odpri ${SH(pr[2])} (proti strežnikom).`,`interface ${pr[2]}`],[R(Rn,'if'),'Uporabi ACL za odhodni promet.',`ip access-group ${num} out`]]});
  T.push({dev:Rn,title:'Razširjeni ACL',req:`Omrežju ${sn} prepreči dostop do strežnika SRV prek ${svc[0]} (tcp ${svc[1]}), ves ostali IP promet dovoli. Uporabi razširjen imenovan ACL ${ext} in ga postavi čim bližje izvoru.`,steps:[
    [R(Rn,'c'),`Ustvari razširjen ACL ${ext}.`,`ip access-list extended ${ext}`],
    [R(Rn,'ext-nacl'),`Prepovej tcp iz ${sNet.cidr} do ${srv} na vratih ${svc[1]}.`,svc[2].map(x=>`deny tcp ${sNet.addr} ${sNet.wild} host ${srv} eq ${x}`)],
    [R(Rn,'ext-nacl'),'Dovoli ves ostali IP promet.','permit ip any any'],
    [R(Rn,'ext-nacl'),`Odpri ${SH(sIf)} (proti ${sn}).`,`interface ${sIf}`],[R(Rn,'if'),'Uporabi ACL za dohodni promet.',`ip access-group ${ext} in`]]});
  T.push({dev:Rn,title:'Preveri',req:`Na ${Rn} se vrni v privilegirani način in prikaži vse ACL-e s števci zadetkov.`,steps:[[R(Rn,'c'),'Vrni se v privilegirani način.','end'],[R(Rn),'Prikaži ACL-e.','show access-lists']]});
  return{topo,tasks:T,hard:`${bn} nima dostopa do omrežja strežnikov (standardni ACL ${num}, čim bližje cilju). ${sn} ne sme do SRV prek ${svc[0]} (razširjen imenovan ACL ${ext}, čim bližje izvoru). Ves ostali promet je dovoljen.`,note:'Vrstni red vrstic v ACL šteje – najprej prepovej, nato dovoli.'};
}},

/* ---------- DHCP ---------- */
{id:'dhcp',name:'DHCP',desc:'DHCP strežnik na usmerjevalniku za dva LAN-a in posredovanje (relay).',gen:p=>{
  const P=plan(p),[A,B]=names(p,2,'R'),pa=rports(p),pb=rports(p),ab=P.link(),l1=P.lan(),l2=P.lan(),dns=p.pick(['8.8.8.8','1.1.1.1',l1.host(p.int(2,9))]);
  // pri /28 bi 20 izključenih naslovov zajelo cel bazen, zato jih je tam 5
  const ex0=p.pick([5,10,20]),ex=ex0>14&&Math.min(l1.size,l2.size)<32?5:ex0,dom=p.pick(['skills.local','podjetje.si','lab.local']),pool1=p.pick(['LAN1','PISARNA','UPORABNIKI']),pool2=p.pick(['LAN2','PODRUZNICA','GOSTI']);
  const g1=gwOf(P,l1),g2=gwOf(P,l2),ipA=ab.host(1),ipB=ab.host(2);
  const exr=n=>[n.host(1),n.host(ex)];
  const topo={w:640,h:420,nodes:[{id:A,t:'r',x:200,y:120,sub:['DHCP strežnik'],subPos:'t'},{id:B,t:'r',x:440,y:120,sub:['relay'],subPos:'t'},{id:'PC1',t:'pc',x:200,y:330,sub:['DHCP']},{id:'PC2',t:'pc',x:440,y:330,sub:['DHCP']}],
   links:[{a:A,b:B,la:lbl(pa[0],ipA),lb:lbl(pb[0],ipB),mid:ab.cidr},{a:A,b:'PC1',la:lbl(pa[1],g1),mid:l1.cidr},{a:B,b:'PC2',la:lbl(pb[1],g2),mid:l2.cidr}],
   legend:[['DHCP','Vrednost'],['DNS strežnik',dns],['Domena',dom],['Bazena',`${pool1} (levi LAN), ${pool2} (desni LAN)`],['Izključi',`prvih ${ex} naslovov v vsakem LAN-u`]]};
  const T=[],[e1a,e1b]=exr(l1),[e2a,e2b]=exr(l2);
  if(p.addr)T.push(addrTask(A,[[pa[0],ipA,ab],[pa[1],g1,l1]]),addrTask(B,[[pb[0],ipB,ab],[pb[1],g2,l2]]));
  const pool=(nm,n,g)=>[[R(A,'c'),`Ustvari bazen ${nm}.`,`ip dhcp pool ${nm}`],[R(A,'!dhcp-config'),`Nastavi omrežje ${n.cidr}.`,`network ${n.addr} ${n.mask}`],
    [R(A,'!dhcp-config'),`Nastavi privzeti prehod ${g}.`,`default-router ${g}`],[R(A,'!dhcp-config'),`Nastavi DNS ${dns}.`,`dns-server ${dns}`],[R(A,'!dhcp-config'),`Nastavi domeno ${dom}.`,`domain-name ${dom}`]];
  T.push({dev:A,title:'Izključeni naslovi',req:`${p.addr?'':NOADDR+' '}Na ${A} iz deljenja izključi prvih ${ex} naslovov obeh LAN-ov.`,steps:[
    [R(A,'c'),`Izključi ${e1a} – ${e1b}.`,`ip dhcp excluded-address ${e1a} ${e1b}`],[R(A,'c'),`Izključi ${e2a} – ${e2b}.`,`ip dhcp excluded-address ${e2a} ${e2b}`]]});
  T.push({dev:A,title:'Bazen '+pool1,req:`Na ${A} ustvari bazen ${pool1} za LAN za ${A} s prehodom, DNS strežnikom in domeno iz tabele.`,steps:pool(pool1,l1,g1)});
  T.push({dev:A,title:'Bazen '+pool2,req:`Na ${A} ustvari bazen ${pool2} za LAN za ${B} s prehodom, DNS strežnikom in domeno iz tabele.`,steps:pool(pool2,l2,g2)});
  T.push({dev:B,title:'DHCP posredovanje',req:`Na ${B} nastavi posredovanje DHCP zahtev iz LAN-a na DHCP strežnik ${A} (naslov na povezavi med usmerjevalnikoma).`,steps:[
    [R(B,'c'),`Odpri ${SH(pb[1])}.`,`interface ${pb[1]}`],[R(B,'if'),`Posreduj na ${ipA}.`,`ip helper-address ${ipA}`]]});
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži dodeljene naslove.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži dodeljene naslove.','show ip dhcp binding']]});
  return{topo,tasks:T,hard:`${A} je DHCP strežnik za oba LAN-a: bazena ${pool1} (LAN ${A}) in ${pool2} (LAN ${B}), prvih ${ex} naslovov vsakega LAN-a izključi, odjemalci dobijo prehod, DNS ${dns} in domeno ${dom}. ${B} posreduje zahteve iz svojega LAN-a.`,note:'Usmerjanje med usmerjevalnikoma je že nastavljeno.'};
}},

/* ---------- GRE ---------- */
{id:'gre',name:'GRE tunel',desc:'Tunel med centralo in podružnico prek ponudnika ter pot čez tunel.',gen:p=>{
  const P=plan(p),[H,Bn]=names(p,2,'R'),ph=rports(p),pb=rports(p),pubB=p.pick(['203.0.113','198.51.100']),wh=Net(ip2n(`${pubB}.${4*p.int(0,30)}`),30),wb=Net(ip2n(`${pubB}.${4*p.int(32,62)}`),30);
  const tn=Net(ip2n(`172.${p.int(16,31)}.${p.int(0,255)}.${4*p.int(0,63)}`),30),tu='Tunnel'+p.int(0,9),lh=P.lan(),lb=P.lan(),ospf=p.int(0,1)===1;
  const ip={h:wh.host(2),ih:wh.host(1),b:wb.host(2),ib:wb.host(1),th:tn.host(1),tb:tn.host(2),hL:gwOf(P,lh),bL:gwOf(P,lb)};
  const topo={w:840,h:420,nodes:[{id:H,t:'r',x:275,y:120},{id:Bn,t:'r',x:565,y:120},{id:'PC-H',t:'pc',x:62,y:120,sub:[pcOf(P,lh)]},{id:'PC-B',t:'pc',x:778,y:120,sub:[pcOf(P,lb)]},{id:'ISP',t:'r',x:420,y:320}],
   links:[{a:H,b:Bn,la:lbl(tu,ip.th),lb:lbl(tu,ip.tb),mid:tn.cidr+' (GRE)',dash:1},{a:H,b:'ISP',la:lbl(ph[0],ip.h),lb:oct(ip.ih),mid:wh.cidr,w:1},{a:Bn,b:'ISP',la:lbl(pb[0],ip.b),lb:oct(ip.ib),mid:wb.cidr,w:1},
     {a:H,b:'PC-H',la:lbl(ph[1],ip.hL),mid:lh.cidr},{a:Bn,b:'PC-B',la:lbl(pb[1],ip.bL),mid:lb.cidr}]};
  const T=[];
  if(p.addr)T.push(addrTask(H,[[ph[0],ip.h,wh],[ph[1],ip.hL,lh]]),addrTask(Bn,[[pb[0],ip.b,wb],[pb[1],ip.bL,lb]]));
  [[H,ph,ip.ih,ip.th,ip.b,ip.tb,lb,lh,ip.hL],[Bn,pb,ip.ib,ip.tb,ip.h,ip.th,lh,lb,ip.bL]].forEach(([d,pp,isp,mine,dst,other,far,near,nearIp])=>{
    T.push({dev:d,title:'Tunel na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} nastavi privzeto pot proti ponudniku in ustvari ${tu} z naslovom s slike. Izvor tunela je vmesnik proti ponudniku, cilj javni naslov druge strani.`,steps:[
      [R(d,'c'),`Privzeta pot prek ${isp}.`,`ip route 0.0.0.0 0.0.0.0 ${isp}`],[R(d,'c'),`Odpri ${tu}.`,`interface ${tu}`],[R(d,'if'),`Nastavi naslov ${mine}/30.`,`ip address ${mine} 255.255.255.252`],
      [R(d,'if'),`Izvor tunela ${SH(pp[0])}.`,`tunnel source ${pp[0]}`],[R(d,'if'),`Cilj tunela ${dst}.`,`tunnel destination ${dst}`]]});
    T.push(ospf?{dev:d,title:'OSPF čez tunel',req:`Na ${d} zaženi OSPF 1 in oglašuj omrežje tunela ter LAN v area 0 (network z nadomestno masko). Javnega omrežja ne oglašuj.`,steps:[
      [R(d,'c'),'Zaženi OSPF proces 1.','router ospf 1'],[R(d,'router'),`Oglašuj ${tn.cidr}.`,[`network ${tn.addr} ${tn.wild} area 0`,`network ${mine} 0.0.0.0 area 0`]],[R(d,'router'),`Oglašuj ${near.cidr}.`,[`network ${near.addr} ${near.wild} area 0`,`network ${nearIp} 0.0.0.0 area 0`]]]}
      :{dev:d,title:'Pot čez tunel',req:`Na ${d} nastavi statično pot do LAN-a na drugi strani prek tunela (naslov naslednjega skoka je druga stran tunela).`,steps:[
      [R(d,'c'),`Pot do ${far.cidr} prek ${other}.`,`ip route ${far.addr} ${far.mask} ${other}`]]})});
  T.push({dev:H,title:'Preveri',req:`Na ${H} se vrni v privilegirani način, prikaži povzetek vmesnikov in pinguj drugo stran tunela.`,steps:[[R(H,'c'),'Vrni se v privilegirani način.','end'],[R(H),'Prikaži povzetek vmesnikov.','show ip interface brief'],[R(H),`Pinguj ${ip.tb}.`,`ping ${ip.tb}`]]});
  return{topo,tasks:T,hard:`Poveži ${H} in ${Bn} z ${tu} prek ponudnika (privzeta pot proti ponudniku, izvor tunela je vmesnik proti ponudniku). LAN-a naj se dosežeta čez tunel ${ospf?'z OSPF 1 v area 0 – javnega omrežja ne oglašuj':'s statičnima potema'}.`};
}},

/* ---------- IPv6 ---------- */
{id:'ipv6',name:'IPv6',desc:'Naslovi /64, statične poti ali OSPFv3 na treh usmerjevalnikih.',gen:p=>{
  const[A,B,C]=names(p,3,'R'),pa=rports(p),pb=rports(p),pc=rports(p),s=p.pick(['1','a','10','acad','cafe','f00d',String(p.int(2,99))]);
  const pf=y=>`2001:db8:${s}:${y}::`,ab=pf(p.pick(['12','1','ab'])),bc=pf(p.pick(['23','2','bc'])),la=pf(p.pick(['a','10','100'])),lc=pf(p.pick(['c','30','300'])),ospf=p.int(0,1)===1,rid={[A]:'1.1.1.1',[B]:'2.2.2.2',[C]:'3.3.3.3'};
  const topo={w:800,h:380,nodes:[{id:A,t:'r',x:130,y:150,sub:ospf?['RID '+rid[A]]:[],subPos:'t'},{id:B,t:'r',x:400,y:150,sub:ospf?['RID '+rid[B]]:[],subPos:'t'},{id:C,t:'r',x:670,y:150,sub:ospf?['RID '+rid[C]]:[],subPos:'t'},{id:'PC-A',t:'pc',x:130,y:300,sub:['SLAAC']},{id:'PC-C',t:'pc',x:670,y:300,sub:['SLAAC']}],
   links:[{a:A,b:B,la:SH(pa[0])+' ::1',lb:SH(pb[0])+' ::2',mid:ab+'/64'},{a:B,b:C,la:SH(pb[1])+' ::1',lb:SH(pc[0])+' ::2',mid:bc+'/64'},{a:A,b:'PC-A',la:SH(pa[1])+' ::1',mid:la+'/64'},{a:C,b:'PC-C',la:SH(pc[1])+' ::1',mid:lc+'/64',side:-1}]};
  const T=[];
  const ifs={[A]:[[pa[0],ab+'1'],[pa[1],la+'1']],[B]:[[pb[0],ab+'2'],[pb[1],bc+'1']],[C]:[[pc[0],bc+'2'],[pc[1],lc+'1']]};
  [A,B,C].forEach(d=>{const S=[[R(d,'c'),'Vklopi IPv6 usmerjanje.','ipv6 unicast-routing']];
    if(ospf)S.push([R(d,'c'),'Zaženi OSPFv3 proces 1.','ipv6 router ospf 1'],[R(d,'rtr'),`Nastavi router-id ${rid[d]}.`,`router-id ${rid[d]}`]);
    ifs[d].forEach(([i,a],k)=>{S.push([R(d,k?'if':ospf?'rtr':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),`Nastavi ${a}/64.`,`ipv6 address ${a}/64`],[R(d,'if'),'Prižgi vmesnik.','no shutdown']);
      if(ospf)S.push([R(d,'if'),'Vključi vmesnik v OSPFv3 1, area 0.','ipv6 ospf 1 area 0'])});
    T.push({dev:d,title:'IPv6 na '+d,req:`Na ${d} vklopi IPv6 usmerjanje${ospf?`, zaženi OSPFv3 proces 1 z router-id s slike`:''} in nastavi IPv6 naslove s slike (skrajšan zapis) na obeh vmesnikih ter ju prižgi.${ospf?' Oba vmesnika vključi v OSPFv3 area 0.':''}`,steps:S})});
  if(!ospf){
    T.push({dev:A,title:'Poti na '+A,req:`Na ${A} nastavi IPv6 statični poti do obeh omrežij, ki nista neposredno povezani (naslov naslednjega skoka).`,steps:[
      [R(A,'c'),`Pot do ${bc}/64 prek ${ab}2.`,`ipv6 route ${bc}/64 ${ab}2`],[R(A,'c'),`Pot do ${lc}/64 prek ${ab}2.`,`ipv6 route ${lc}/64 ${ab}2`]]});
    T.push({dev:B,title:'Poti na '+B,req:`Na ${B} nastavi IPv6 statični poti do obeh LAN-ov.`,steps:[[R(B,'c'),`Pot do ${la}/64 prek ${ab}1.`,`ipv6 route ${la}/64 ${ab}1`],[R(B,'c'),`Pot do ${lc}/64 prek ${bc}2.`,`ipv6 route ${lc}/64 ${bc}2`]]});
    T.push({dev:C,title:'Privzeta pot na '+C,req:`Na ${C} nastavi samo IPv6 privzeto pot proti ${B}.`,steps:[[R(C,'c'),`Privzeta pot prek ${bc}1.`,`ipv6 route ::/0 ${bc}1`]]});
  }
  const bf=ospf?bfdDel(p,[[A,[pa[0]]],[B,[pb[0],pb[1]]],[C,[pc[0]]]],'ipv6 ospf bfd','OSPFv3'):null;if(bf)T.push(...bf.T);
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži IPv6 vmesnike ter IPv6 usmerjevalno tabelo${bf&&bf.hard?', nato še sosede BFD':''}.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži IPv6 vmesnike.','show ipv6 interface brief'],[R(A),'Prikaži IPv6 poti.','show ipv6 route'],...(bf?bf.show(A):[])]});
  return{topo,tasks:T,hard:`Na vseh treh usmerjevalnikih vklopi IPv6 in nastavi naslove s slike${ospf?'. Usmerjaj z OSPFv3 (proces 1, router-id s slike, area 0)':`. Usmerjaj s statičnimi potmi, ${C} naj ima samo privzeto pot`}.${bf?bf.hard:''}`,note:'IPv6 naslove piši v skrajšani obliki z malimi črkami, kot na sliki.'};
}},

/* ---------- redistribucija ---------- */
{id:'redist',name:'Redistribucija OSPF ↔ EIGRP',desc:'Usmerjevalnik na meji dveh domen prenaša poti v obe smeri.',gen:p=>{
  const P=plan(p),[A,B,C]=names(p,3,'R'),pa=rports(p),pb=rports(p),pc=rports(p),ab=P.link(),bc=P.link(),la=P.lan(),lc=P.lan();
  const pid=p.pick([1,10,100]),as=p.pick([10,100,200]),met=p.pick(['10000 100 255 1 1500','100000 10 255 1 1500']);
  const ip={a:ab.host(1),b1:ab.host(2),b2:bc.host(1),c:bc.host(2),aL:gwOf(P,la),cL:gwOf(P,lc)};
  const topo={w:800,h:400,zones:[{x:20,y:30,w:390,h:350,label:`OSPF ${pid} · area 0`},{x:410,y:30,w:370,h:350,label:`EIGRP AS ${as}`}],nodes:[
    {id:A,t:'r',x:130,y:150},{id:B,t:'r',x:410,y:150,sub:['ASBR'],subPos:'t'},{id:C,t:'r',x:670,y:150},{id:'PC-A',t:'pc',x:130,y:320,sub:[pcOf(P,la)]},{id:'PC-C',t:'pc',x:670,y:320,sub:[pcOf(P,lc)]}],
   links:[{a:A,b:B,la:lbl(pa[0],ip.a),lb:lbl(pb[0],ip.b1),mid:ab.cidr},{a:B,b:C,la:lbl(pb[1],ip.b2),lb:lbl(pc[0],ip.c),mid:bc.cidr},
     {a:A,b:'PC-A',la:lbl(pa[1],ip.aL),mid:la.cidr},{a:C,b:'PC-C',la:lbl(pc[1],ip.cL),mid:lc.cidr,side:-1}]};
  const T=[],nw=(n,i,ar)=>ar===undefined?[`network ${n.addr} ${n.wild}`,`network ${i} 0.0.0.0`]:[`network ${n.addr} ${n.wild} area ${ar}`,`network ${i} 0.0.0.0 area ${ar}`];
  if(p.addr)T.push(addrTask(A,[[pa[0],ip.a,ab],[pa[1],ip.aL,la]]),addrTask(B,[[pb[0],ip.b1,ab],[pb[1],ip.b2,bc]]),addrTask(C,[[pc[0],ip.c,bc],[pc[1],ip.cL,lc]]));
  T.push({dev:A,title:'OSPF na '+A,req:`${p.addr?'':NOADDR+' '}Na ${A} zaženi OSPF ${pid} in z nadomestnimi maskami oglašuj obe omrežji v area 0. Proti LAN naj ne gredo OSPF paketi.`,steps:[
    [R(A,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],[R(A,'router'),`Oglašuj ${ab.cidr}.`,nw(ab,ip.a,0)],[R(A,'router'),`Oglašuj ${la.cidr}.`,nw(la,ip.aL,0)],[R(A,'router'),`${SH(pa[1])} naj bo pasiven.`,`passive-interface ${pa[1]}`]]});
  T.push({dev:C,title:'EIGRP na '+C,req:`Na ${C} zaženi klasični EIGRP AS ${as} brez samodejnega povzemanja in z nadomestnimi maskami oglašuj obe omrežji. Proti LAN naj ne gredo EIGRP paketi.`,steps:[
    [R(C,'c'),`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`],[R(C,'router'),'Izklopi samodejno povzemanje.','no auto-summary'],[R(C,'router'),`Oglašuj ${bc.cidr}.`,nw(bc,ip.c)],[R(C,'router'),`Oglašuj ${lc.cidr}.`,nw(lc,ip.cL)],[R(C,'router'),`${SH(pc[1])} naj bo pasiven.`,`passive-interface ${pc[1]}`]]});
  T.push({dev:B,title:'OSPF in uvoz EIGRP',req:`Na ${B} zaženi OSPF ${pid}, oglašuj povezavo proti ${A} v area 0 in v OSPF uvozi vse poti EIGRP AS ${as} skupaj s podomrežji.`,steps:[
    [R(B,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],[R(B,'router'),`Oglašuj ${ab.cidr}.`,nw(ab,ip.b1,0)],[R(B,'router'),`Uvozi EIGRP ${as} s podomrežji.`,`redistribute eigrp ${as} subnets`]]});
  T.push({dev:B,title:'EIGRP in uvoz OSPF',req:`Na ${B} zaženi EIGRP AS ${as} brez samodejnega povzemanja, oglašuj povezavo proti ${C} in v EIGRP uvozi poti OSPF ${pid} z metriko ${met} (pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU).`,steps:[
    [R(B,'c'),`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`],[R(B,'router'),'Izklopi samodejno povzemanje.','no auto-summary'],[R(B,'router'),`Oglašuj ${bc.cidr}.`,nw(bc,ip.b2)],[R(B,'router'),`Uvozi OSPF ${pid} z metriko ${met}.`,`redistribute ospf ${pid} metric ${met}`]]});
  const bf=bfdDel(p,[[A,[pa[0]]],[B,[pb[0]]]]);T.push(...bf.T);
  T.push({dev:A,title:'Preveri',req:`Na ${A} se vrni v privilegirani način in prikaži OSPF poti (uvožene so označene z E2)${bf.hard?', nato še sosede BFD':''}.`,steps:[[R(A,'c'),'Vrni se v privilegirani način.','end'],[R(A),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(A)]});
  return{topo,tasks:T,hard:`${A} je v OSPF ${pid} (area 0), ${C} v klasičnem EIGRP AS ${as} brez samodejnega povzemanja; LAN-i naj bodo pasivni. ${B} je na meji: izvedi redistribucijo v obe smeri (OSPF s podomrežji, EIGRP z metriko ${met}).${bf.hard.replace('povezavah med usmerjevalniki',`povezavi ${A}–${B}`)}`};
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
    topo={w:900,h:560,zones:[z(20,20,860,300,'area '+a1),z(20,320,860,220,'area 0')],nodes:[r(A,450,130,'r'),pc('PC-A',190,130),r(B,250,330,'l'),r(D,650,330,'r'),cl('ISP',250,480),pc('PC-D',650,480)]};}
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
    T.push({dev:d,title:'OSPF na '+d,req:`${prvi&&!p.addr?NOADDR+' ':''}Na ${d} zaženi OSPF proces ${pid} z router-id Loopback0 in ${na?'neposredno na vmesnikih (ip ospf) vključi':'z ukazi network (natančne nadomestne maske) oglašuj'} Loopback0${M.includes(d)?' (area 0)':''} in vsa omrežja ${d}-ja v ${na?'območja':'območjih'} s slike${rt[d].I.length>I.length?'; povezave proti oblaku ne oglašuj':''}.${L.length?' Proti računalnikom naj ne gredo OSPF paketi.':''}`,steps:S});prvi=false});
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
  return{topo,tasks:T,hard:`OSPF ${pid}: router-id = Loopback0, omrežja in Loopback0 v območjih s slike (Loopback0 na ABR v area 0)${na?', vklopljen na vmesnikih, ne z ukazom network':''}, LAN-i pasivni. ${J} ima proti ISP privzeto pot in pot do zunanjega omrežja iz tabele ter obe razširi v OSPF. Območje ${a1} ${KAJ[k1]}.${ob===2?` Območje ${a2} ${KAJ[k2]}.`:''}${ob===1?` ${B} in ${D} sta ABR: privzeta pot v območje ${a1} ima na ${B} strošek ${dc1}, na ${D} ${dc2}.`:''}${Object.keys(nx).map(d=>` ${d} ima statično pot do omrežja partnerja in jo uvozi v OSPF.`).join('')}${bf.hard}`};
}},
{id:'ospfarea',name:'OSPF z več območji',desc:'ABR med area 0 in area 1, povzemanje dveh LAN-ov, po izbiri stub.',gen:p=>{
  const P=plan(p),[A,B,C]=names(p,3,'R'),pa=rports(p),pb=rports(p),pc=rports(p),ab=P.link(),bc=P.link(),lc=P.lan(),ar=p.pick([1,10,20]),pid=p.pick([1,10]),stub=p.int(0,1)===1;
  const t=2*p.int(5,120),pref=p.pick(['192.168','10.'+p.int(1,250),'172.'+p.int(16,31)]),l1=Net(ip2n(`${pref}.${t}.0`),24),l2=Net(l1.base+256,24),sm=Net(l1.base,23);
  const ip={a:ab.host(1),b1:ab.host(2),b2:bc.host(1),c:bc.host(2),a1:l1.host(1),a2:l2.host(1),cL:gwOf(P,lc)};
  const topo={w:820,h:420,zones:[{x:20,y:30,w:410,h:370,label:`area ${ar}${stub?' (stub)':''}`},{x:430,y:30,w:370,h:370,label:'area 0'}],nodes:[
    {id:A,t:'r',x:200,y:150},{id:B,t:'r',x:430,y:150,sub:['ABR'],subPos:'t'},{id:C,t:'r',x:690,y:150},
    {id:'PC1',t:'pc',x:90,y:330,sub:[l1.host(10)]},{id:'PC2',t:'pc',x:310,y:330,sub:[l2.host(10)]},{id:'PC3',t:'pc',x:690,y:330,sub:[pcOf(P,lc)]}],
   links:[{a:A,b:B,la:lbl(pa[0],ip.a),lb:lbl(pb[0],ip.b1),mid:ab.cidr},{a:B,b:C,la:lbl(pb[1],ip.b2),lb:lbl(pc[0],ip.c),mid:bc.cidr},
     {a:A,b:'PC1',la:lbl(pa[1],ip.a1),mid:l1.cidr,ms:-1},{a:A,b:'PC2',la:lbl(pa[2],ip.a2),mid:l2.cidr,side:-1,ms:1},{a:C,b:'PC3',la:lbl(pc[1],ip.cL),mid:lc.cidr,side:-1}]};
  const nw=(n,i,a)=>[`network ${n.addr} ${n.wild} area ${a}`,`network ${i} 0.0.0.0 area ${a}`],T=[];
  if(p.addr)T.push(addrTask(A,[[pa[0],ip.a,ab],[pa[1],ip.a1,l1],[pa[2],ip.a2,l2]]),addrTask(B,[[pb[0],ip.b1,ab],[pb[1],ip.b2,bc]]),addrTask(C,[[pc[0],ip.c,bc],[pc[1],ip.cL,lc]]));
  const st=d=>stub?[[R(d,'router'),`Območje ${ar} nastavi kot stub.`,`area ${ar} stub`]]:[];
  T.push({dev:A,title:'OSPF na '+A,req:`${p.addr?'':NOADDR+' '}Na ${A} zaženi OSPF ${pid} in vsa tri omrežja oglašuj v območju s slike (nadomestne maske). LAN vmesnika naj bosta pasivna.${stub?` Območje ${ar} je stub.`:''}`,steps:[
    [R(A,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],[R(A,'router'),`Oglašuj ${ab.cidr} v area ${ar}.`,nw(ab,ip.a,ar)],[R(A,'router'),`Oglašuj ${l1.cidr} v area ${ar}.`,nw(l1,ip.a1,ar)],[R(A,'router'),`Oglašuj ${l2.cidr} v area ${ar}.`,nw(l2,ip.a2,ar)],
    [R(A,'router'),`${SH(pa[1])} naj bo pasiven.`,`passive-interface ${pa[1]}`],[R(A,'router'),`${SH(pa[2])} naj bo pasiven.`,`passive-interface ${pa[2]}`],...st(A)]});
  T.push({dev:B,title:'ABR '+B,req:`Na ${B} zaženi OSPF ${pid}, oglašuj obe povezavi v pravih območjih in LAN-a za ${A} v area 0 oglašuj kot en sam povzetek (najmanjši, ki pokrije oba).${stub?` Območje ${ar} je stub.`:''}`,steps:[
    [R(B,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],[R(B,'router'),`Oglašuj ${ab.cidr} v area ${ar}.`,nw(ab,ip.b1,ar)],[R(B,'router'),`Oglašuj ${bc.cidr} v area 0.`,nw(bc,ip.b2,0)],
    [R(B,'router'),`Povzetek ${sm.cidr} za area ${ar}.`,`area ${ar} range ${sm.addr} ${sm.mask}`],...st(B)]});
  T.push({dev:C,title:'OSPF na '+C,req:`Na ${C} zaženi OSPF ${pid} in oglašuj obe omrežji v area 0. LAN vmesnik naj bo pasiven.`,steps:[
    [R(C,'c'),`Zaženi OSPF ${pid}.`,`router ospf ${pid}`],[R(C,'router'),`Oglašuj ${bc.cidr}.`,nw(bc,ip.c,0)],[R(C,'router'),`Oglašuj ${lc.cidr}.`,nw(lc,ip.cL,0)],[R(C,'router'),`${SH(pc[1])} naj bo pasiven.`,`passive-interface ${pc[1]}`]]});
  const bf=bfdDel(p,[[A,[pa[0]]],[B,[pb[0],pb[1]]],[C,[pc[0]]]]);T.push(...bf.T);
  T.push({dev:C,title:'Preveri',req:`Na ${C} se vrni v privilegirani način in prikaži OSPF poti (povzetek je oznaka O IA)${bf.hard?', nato še sosede BFD':''}.`,steps:[[R(C,'c'),'Vrni se v privilegirani način.','end'],[R(C),'Prikaži OSPF poti.','show ip route ospf'],...bf.show(C)]});
  return{topo,tasks:T,hard:`OSPF ${pid}: omrežja v območjih s slike, LAN-i pasivni. ${B} je ABR in LAN-a za ${A} v area 0 oglaša kot en povzetek.${stub?` Območje ${ar} je stub.`:''}${bf.hard}`};
}},

/* ---------- IPsec čez GRE ---------- */
{id:'ipsec',name:'IPsec (IKEv2) čez GRE',desc:'GRE tunel zaščiten z IKEv2 in IPsec profilom, pot čez tunel.',gen:p=>{
  const P=plan(p),[H,Bn]=names(p,2,'R'),ph=rports(p),pb=rports(p),pubB=p.pick(['203.0.113','198.51.100']),wh=Net(ip2n(`${pubB}.${4*p.int(0,30)}`),30),wb=Net(ip2n(`${pubB}.${4*p.int(32,62)}`),30);
  const tn=Net(ip2n(`172.${p.int(16,31)}.${p.int(0,255)}.${4*p.int(0,63)}`),30),tu='Tunnel'+p.int(0,9),lh=P.lan(),lb=P.lan(),key=p.pick(['Skills@2027','VpnKljuc!27','Tunel#2027']);
  const pr=p.pick(['PROP','IKE-PROP']),pol=p.pick(['POL','IKE-POL']),kr=p.pick(['KR','IKE-KR']),pf=p.pick(['PROF','IKE-PROF']),ts=p.pick(['TS','TSET']),ip2=p.pick(['IPSEC','IPSEC-PROF']);
  const ip={h:wh.host(2),ih:wh.host(1),b:wb.host(2),ib:wb.host(1),th:tn.host(1),tb:tn.host(2),hL:gwOf(P,lh),bL:gwOf(P,lb)};
  const topo={w:840,h:420,nodes:[{id:H,t:'r',x:275,y:120},{id:Bn,t:'r',x:565,y:120},{id:'PC-H',t:'pc',x:62,y:120,sub:[pcOf(P,lh)]},{id:'PC-B',t:'pc',x:778,y:120,sub:[pcOf(P,lb)]},{id:'ISP',t:'r',x:420,y:320}],
   links:[{a:H,b:Bn,la:lbl(tu,ip.th),lb:lbl(tu,ip.tb),mid:tn.cidr+' (GRE/IPsec)',dash:1},{a:H,b:'ISP',la:lbl(ph[0],ip.h),lb:oct(ip.ih),mid:wh.cidr,w:1},{a:Bn,b:'ISP',la:lbl(pb[0],ip.b),lb:oct(ip.ib),mid:wb.cidr,w:1},
     {a:H,b:'PC-H',la:lbl(ph[1],ip.hL),mid:lh.cidr},{a:Bn,b:'PC-B',la:lbl(pb[1],ip.bL),mid:lb.cidr}],
   legend:[['IPsec','Vrednost'],['IKEv2 proposal',`${pr}: aes-cbc-256, sha256, DH 14`],['Politika / keyring / profil',`${pol} / ${kr} / ${pf}`],['Transform-set',`${ts}: esp-aes 256, esp-sha-hmac`],['IPsec profil',ip2],['Skupni ključ',key]]};
  const T=[];
  if(p.addr)T.push(addrTask(H,[[ph[0],ip.h,wh],[ph[1],ip.hL,lh]]),addrTask(Bn,[[pb[0],ip.b,wb],[pb[1],ip.bL,lb]]));
  [[H,ph,ip.ih,ip.th,ip.b,ip.tb,lb],[Bn,pb,ip.ib,ip.tb,ip.h,ip.th,lh]].forEach(([d,pp,isp,mine,dst,other,far])=>{
    T.push({dev:d,title:'Tunel na '+d,req:`${p.addr?'':NOADDR+' '}Na ${d} nastavi privzeto pot proti ponudniku, ustvari ${tu} z naslovom s slike (izvor = vmesnik proti ponudniku, cilj = javni naslov druge strani) in nastavi statično pot do LAN-a druge strani čez tunel.`,steps:[
      [R(d,'c'),`Privzeta pot prek ${isp}.`,`ip route 0.0.0.0 0.0.0.0 ${isp}`],[R(d,'c'),`Odpri ${tu}.`,`interface ${tu}`],[R(d,'if'),`Nastavi naslov ${mine}/30.`,`ip address ${mine} 255.255.255.252`],
      [R(d,'if'),`Izvor tunela ${SH(pp[0])}.`,`tunnel source ${pp[0]}`],[R(d,'if'),`Cilj tunela ${dst}.`,`tunnel destination ${dst}`],[R(d,'if'),`Pot do ${far.cidr} prek ${other}.`,`ip route ${far.addr} ${far.mask} ${other}`]]});
    T.push({dev:d,title:'IKEv2 na '+d,req:`Na ${d} ustvari IKEv2 proposal, politiko, keyring in profil po tabeli. Keyring ima peer z javnim naslovom druge strani in skupnim ključem; profil ujema ta naslov (maska /32) in obe strani overja s PSK.`,steps:[
      [R(d,'c'),`Ustvari proposal ${pr}.`,`crypto ikev2 proposal ${pr}`],[R(d,'ikev2-proposal'),'Šifriranje aes-cbc-256.','encryption aes-cbc-256'],[R(d,'ikev2-proposal'),'Integriteta sha256.','integrity sha256'],[R(d,'ikev2-proposal'),'DH skupina 14.','group 14'],
      [R(d,'ikev2-proposal'),`Ustvari politiko ${pol}.`,`crypto ikev2 policy ${pol}`],[R(d,'ikev2-policy'),`Uporabi proposal ${pr}.`,`proposal ${pr}`],
      [R(d,'ikev2-policy'),`Ustvari keyring ${kr}.`,`crypto ikev2 keyring ${kr}`],[R(d,'ikev2-keyring'),'Dodaj peer DRUGI.','peer DRUGI'],[R(d,'ikev2-keyring-peer'),`Naslov ${dst}.`,`address ${dst}`],[R(d,'ikev2-keyring-peer'),`Ključ ${key}.`,`pre-shared-key ${key}`],
      [R(d,'ikev2-keyring-peer'),`Ustvari profil ${pf}.`,`crypto ikev2 profile ${pf}`],[R(d,'ikev2-profile'),`Ujemaj ${dst}/32.`,`match identity remote address ${dst} 255.255.255.255`],
      [R(d,'ikev2-profile'),'Oddaljena stran s PSK.','authentication remote pre-share'],[R(d,'ikev2-profile'),'Lokalna stran s PSK.','authentication local pre-share'],[R(d,'ikev2-profile'),`Keyring ${kr}.`,`keyring local ${kr}`]]});
    T.push({dev:d,title:'IPsec na '+d,req:`Na ${d} ustvari transform-set in IPsec profil po tabeli (z IKEv2 profilom) in z njim zaščiti ${tu}.`,steps:[
      [R(d,'c'),`Ustvari transform-set ${ts}.`,`crypto ipsec transform-set ${ts} esp-aes 256 esp-sha-hmac`],[R(d,'cfg-crypto-trans'),`Ustvari IPsec profil ${ip2}.`,`crypto ipsec profile ${ip2}`],
      [R(d,'!ipsec-profile'),`Uporabi transform-set ${ts}.`,`set transform-set ${ts}`],[R(d,'!ipsec-profile'),`Uporabi IKEv2 profil ${pf}.`,`set ikev2-profile ${pf}`],
      [R(d,'!ipsec-profile'),`Odpri ${tu}.`,`interface ${tu}`],[R(d,'if'),`Zaščiti tunel s profilom ${ip2}.`,`tunnel protection ipsec profile ${ip2}`]]})});
  T.push({dev:H,title:'Preveri',req:`Na ${H} se vrni v privilegirani način in prikaži IKEv2 varnostne povezave.`,steps:[[R(H,'c'),'Vrni se v privilegirani način.','end'],[R(H),'Prikaži IKEv2 SA.','show crypto ikev2 sa']]});
  return{topo,tasks:T,hard:`Poveži ${H} in ${Bn} z ${tu} prek ponudnika in ga zaščiti z IKEv2/IPsec po tabeli (peer = javni naslov druge strani, PSK). LAN-a naj se dosežeta s statičnima potema čez tunel.`};
}},

/* ---------- varnost L2 ---------- */
{id:'l2sec',name:'Varnost L2',desc:'Port security, DHCP snooping in DAI na dostopnem stikalu.',gen:p=>{
  const P=plan(p),[S]=names(p,1,'S'),[Rn]=names(p,1,'R'),M=p.pick(SMOD),v=p.pick([10,20,30,100,110]),ln=P.lan(24),a=p.int(2,M.nAcc-3),up=p.pick(M.up),rp=rports(p)[0];
  const max=p.pick([1,2,3]),vio=p.pick(['shutdown','restrict','protect']),rng=M.rng(a,a+2);
  const topo={w:740,h:420,nodes:[{id:Rn,t:'r',x:110,y:190,sub:['DHCP strežnik'],subPos:'t'},{id:S,t:'sw',x:400,y:190},
    {id:'PC1',t:'pc',x:200,y:360},{id:'PC2',t:'pc',x:400,y:360},{id:'PC3',t:'pc',x:640,y:300}],
   links:[{a:Rn,b:S,la:lbl(rp,gwOf(P,ln)),lb:SH(up),mid:'zaupanja vreden'},...[0,1,2].map(i=>({a:S,b:'PC'+(i+1),la:SH(M.acc(a+i)),side:i===1?-1:undefined}))],
   legend:[['Varnost','Vrednost'],['Uporabniški VLAN',`${v} (${ln.cidr})`],['Port security',`največ ${max} MAC, sticky, ob kršitvi ${vio}`],['Zaupanja vreden','samo uplink proti '+Rn]]};
  const T=[];
  T.push({dev:S,title:'Vrata uporabnikov',req:`Na ${S} nastavi vrata proti računalnikom kot access v VLAN ${v} s PortFast in BPDU Guard. Vklopi port security po tabeli (sticky).`,steps:[
    [R(S,'c'),`Odpri ${SH(rng)}.`,`interface range ${rng}`],[R(S,'if-range'),'Nastavi access način.','switchport mode access'],[R(S,'if-range'),`VLAN ${v}.`,`switchport access vlan ${v}`],
    [R(S,'if-range'),'Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']],[R(S,'if-range'),'Vklopi BPDU Guard.','spanning-tree bpduguard enable'],
    [R(S,'if-range'),'Vklopi port security.','switchport port-security'],[R(S,'if-range'),`Največ ${max} MAC.`,`switchport port-security maximum ${max}`],
    [R(S,'if-range'),'Naučene MAC zapiši (sticky).','switchport port-security mac-address sticky'],[R(S,'if-range'),`Ob kršitvi ${vio}.`,`switchport port-security violation ${vio}`]]});
  T.push({dev:S,title:'DHCP snooping',req:`Na ${S} vklopi DHCP snooping za VLAN ${v}, ne vstavljaj opcije 82 in kot zaupanja vreden nastavi samo uplink proti ${Rn}.`,steps:[
    [R(S,'c'),'Vklopi DHCP snooping.','ip dhcp snooping'],[R(S,'c'),`Za VLAN ${v}.`,`ip dhcp snooping vlan ${v}`],[R(S,'c'),'Brez opcije 82.','no ip dhcp snooping information option'],
    [R(S,'c'),`Odpri ${SH(up)}.`,`interface ${up}`],[R(S,'if'),'Zaupanja vreden za DHCP.','ip dhcp snooping trust']]});
  T.push({dev:S,title:'Dynamic ARP Inspection',req:`Na ${S} vklopi DAI za VLAN ${v} (preverja ARP po tabeli DHCP snooping) in uplink proti ${Rn} nastavi kot zaupanja vreden.`,steps:[
    [R(S,'c'),`DAI za VLAN ${v}.`,`ip arp inspection vlan ${v}`],[R(S,'c'),`Odpri ${SH(up)}.`,`interface ${up}`],[R(S,'if'),'Zaupanja vreden za ARP.','ip arp inspection trust']]});
  T.push({dev:S,title:'Preveri',req:`Na ${S} se vrni v privilegirani način in prikaži stanje DHCP snooping ter port security.`,steps:[[R(S,'c'),'Vrni se v privilegirani način.','end'],[R(S),'Prikaži DHCP snooping.','show ip dhcp snooping'],[R(S),'Prikaži port security.','show port-security']]});
  return{topo,tasks:T,hard:`Zavaruj ${S}: uporabniška vrata v VLAN ${v} s PortFast, BPDU Guard in port security po tabeli; DHCP snooping (brez opcije 82) in DAI za VLAN ${v}, zaupaj samo uplinku proti ${Rn}.`};
}},

/* ---------- upravljanje ---------- */
{id:'mgmt',name:'Upravljanje: NTP, syslog, AAA',desc:'NTP strežnik in odjemalci, centralni syslog, AAA z lokalno bazo.',gen:p=>{
  const P=plan(p),[R1,R2]=names(p,2,'R'),[S]=names(p,1,'S'),p1=rports(p),p2=rports(p),lk=P.link(),ln=P.lan(24),st=p.pick([2,3,4]),lv=p.pick(['informational','warnings','notifications']);
  const gw=ln.host(1),sw=ln.host(p.pick([2,5,10])),srv=ln.host(p.pick([50,100,200])),r2=lk.host(2),r1=lk.host(1),up=p.pick(SMOD[1].up);
  const topo={w:720,h:420,nodes:[{id:R1,t:'r',x:340,y:100,sub:[`NTP stratum ${st}`],subPos:'t'},{id:R2,t:'r',x:600,y:100},{id:S,t:'sw',x:340,y:270,sub:['VLAN 1 '+oct(sw)],subPos:'r'},{id:'SRV',t:'srv',x:120,y:270,sub:['syslog',srv]}],
   links:[{a:R1,b:R2,la:lbl(p1[0],r1),lb:lbl(p2[0],r2),mid:lk.cidr},{a:R1,b:S,la:lbl(p1[1],gw),lb:SH(up),mid:ln.cidr},{a:S,b:'SRV'}],
   legend:[['Upravljanje','Vrednost'],['NTP strežnik',`${R1}, stratum ${st}`],['Syslog',`${srv}, stopnja ${lv}`],['AAA','prijava in EXEC z lokalno bazo']]};
  const aaa=d=>[[R(d,'c'),'Vklopi AAA.','aaa new-model'],[R(d,'c'),'Prijava z lokalno bazo.','aaa authentication login default local'],[R(d,'c'),'EXEC z lokalno bazo.','aaa authorization exec default local']];
  const log=d=>[[R(d,'c'),`Syslog ${srv}.`,`logging host ${srv}`],[R(d,'c'),`Stopnja ${lv}.`,`logging trap ${lv}`]];
  const T=[];
  if(p.addr)T.push(addrTask(R1,[[p1[0],r1,lk],[p1[1],gw,ln]]),addrTask(R2,[[p2[0],r2,lk]]));
  T.push({dev:R1,title:'NTP strežnik',req:`${p.addr?'':NOADDR+' '}Na ${R1} nastavi NTP strežnik s stratumom iz tabele, pošiljaj syslog po tabeli in vklopi AAA z lokalno bazo za prijavo in EXEC.`,steps:[[R(R1,'c'),`NTP strežnik stratum ${st}.`,`ntp master ${st}`],...log(R1),...aaa(R1)]});
  T.push({dev:R2,title:'Odjemalec '+R2,req:`Na ${R2} sinhroniziraj čas z ${R1} (naslov na skupni povezavi), pošiljaj syslog po tabeli in vklopi AAA z lokalno bazo. Privzeta pot naj gre proti ${R1}.`,steps:[
    [R(R2,'c'),`Privzeta pot prek ${r1}.`,`ip route 0.0.0.0 0.0.0.0 ${r1}`],[R(R2,'c'),`NTP strežnik ${r1}.`,`ntp server ${r1}`],...log(R2),...aaa(R2)]});
  T.push({dev:S,title:'Upravljanje '+S,req:`Na ${S} nastavi upravljalski naslov na VLAN 1 s slike in privzeti prehod ${R1}. Sinhroniziraj čas z ${R1}, pošiljaj syslog in vklopi AAA z lokalno bazo.`,steps:[
    [R(S,'c'),'Odpri VLAN 1.','interface Vlan1'],[R(S,'if'),`Naslov ${sw}/24.`,`ip address ${sw} 255.255.255.0`],[R(S,'if'),'Prižgi.','no shutdown'],
    [R(S,'if'),`Privzeti prehod ${gw}.`,`ip default-gateway ${gw}`],[R(S,'c'),`NTP strežnik ${gw}.`,`ntp server ${gw}`],...log(S),...aaa(S)]});
  T.push({dev:S,title:'Preveri',req:`Na ${S} se vrni v privilegirani način in prikaži stanje NTP.`,steps:[[R(S,'c'),'Vrni se v privilegirani način.','end'],[R(S),'Prikaži stanje NTP.','show ntp status']]});
  return{topo,tasks:T,hard:`${R1} je NTP strežnik (stratum ${st}), ${R2} in ${S} se sinhronizirata z njim. Vse naprave pošiljajo syslog na ${srv} (stopnja ${lv}) in uporabljajo AAA z lokalno bazo. ${S} ima upravljalski naslov na VLAN 1 in privzeti prehod ${R1}, ${R2} privzeto pot proti ${R1}.`};
}},

/* ---------- VTP v3 in MST ---------- */
{id:'vtpmst',name:'VTP v3 in MST',desc:'Primarni VTP strežnik razdeli VLAN-e in MST regijo, vrh drevesa po instancah.',gen:p=>{
  const[D1,D2]=p.pick([['DSW-1','DSW-2'],['D1','D2'],['DSW-'+p.pick(CITY),'DSW-B']]),[A1]=names(p,1,'S'),V=vlans(p,4),dom=p.pick(['skills','podjetje','lab']),pw=p.pick(['vtp@123','Skills!27','Vtp2027']),reg=p.pick(['REGIJA1','skills','MST-A']),rev=p.int(1,9);
  const i1=V.slice(0,2),i2=V.slice(2),M=SMOD[1],u=M.up,pc=p.int(1,10);
  const topo={w:680,h:460,nodes:[{id:D1,t:'sw',x:170,y:110,sub:['VTP primary','root inst. 1'],subPos:'l'},{id:D2,t:'sw',x:510,y:110,sub:['client','root inst. 2'],subPos:'r'},{id:A1,t:'sw',x:340,y:290,sub:['client'],subPos:'r'},{id:'PC',t:'pc',x:110,y:290}],
   links:[{a:D1,b:D2,la:SH(u[0]),lb:SH(u[0]),mid:'trunk'},{a:D1,b:A1,la:SH(u[1]),lb:SH(u[0]),mid:'trunk',side:1},{a:D2,b:A1,la:SH(u[1]),lb:SH(u[1]),mid:'trunk'},{a:A1,b:'PC',la:SH(M.acc(pc))}],
   legend:[['VTP / MST','Vrednost'],['VTP domena / geslo',`${dom} / ${pw}`],['VLAN-i',V.map(v=>v.id+' '+v.name).join(', ')],['MST regija',`${reg}, revizija ${rev}`],['Instanca 1',i1.map(v=>v.id).join(', ')],['Instanca 2',i2.map(v=>v.id).join(', ')]]};
  const vtp=(d,m)=>[[R(d,'c'),`VTP domena ${dom}.`,`vtp domain ${dom}`],[R(d,'c'),'VTP verzija 3.','vtp version 3'],[R(d,'c'),`VTP geslo ${pw}.`,`vtp password ${pw}`],
    [R(d,'c'),`Način ${m} za VLAN-e.`,`vtp mode ${m}`],[R(d,'c'),`Način ${m} za MST.`,`vtp mode ${m} mst`],[R(d,'c'),'Vklopi MST.','spanning-tree mode mst']];
  const trunk=(d,ii)=>ii.flatMap((i,k)=>[[R(d,k?'if':'c'),`Odpri ${SH(i)}.`,`interface ${i}`],[R(d,'if'),'Trunk.','switchport mode trunk']]);
  const T=[];
  T.push({dev:D1,title:'VTP strežnik '+D1,req:`Na ${D1} nastavi VTP verzije 3 po tabeli kot strežnik za VLAN-e in MST, vklopi MST in obe povezavi nastavi kot trunk. Nato ga v privilegiranem načinu postavi za primarni strežnik za VLAN-e in MST.`,steps:[
    ...vtp(D1,'server'),...trunk(D1,[u[0],u[1]]),[R(D1,'if'),'Vrni se v privilegirani način.','end'],[R(D1),'Primarni za VLAN-e.',['vtp primary vlan','vtp primary']],[R(D1),'Primarni za MST.','vtp primary mst']]});
  T.push({dev:D1,title:'VLAN-i in MST regija',req:`Na ${D1} ustvari VLAN-e iz tabele z imeni in nastavi MST regijo (ime, revizija, instanci) po tabeli. ${D1} naj bo vrh za instanco 1 (4096) in rezerva za instanco 2 (8192).`,steps:[
    [R(D1),'Vstopi v globalni nastavitveni način.','configure terminal'],...V.flatMap((v,i)=>[[R(D1,i?'vlan':'c'),`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`],[R(D1,'vlan'),`Ime ${v.name}.`,`name ${v.name}`]]),
    [R(D1,'vlan'),'Vstopi v MST nastavitve.','spanning-tree mst configuration'],[R(D1,'mst'),`Regija ${reg}.`,`name ${reg}`],[R(D1,'mst'),`Revizija ${rev}.`,`revision ${rev}`],
    [R(D1,'mst'),`Instanca 1: ${i1.map(v=>v.id).join(', ')}.`,`instance 1 vlan ${i1.map(v=>v.id).join(',')}`],[R(D1,'mst'),`Instanca 2: ${i2.map(v=>v.id).join(', ')}.`,`instance 2 vlan ${i2.map(v=>v.id).join(',')}`],
    [R(D1,'mst'),'Zapusti MST nastavitve.','exit'],[R(D1,'c'),'Instanca 1: prioriteta 4096.','spanning-tree mst 1 priority 4096'],[R(D1,'c'),'Instanca 2: prioriteta 8192.','spanning-tree mst 2 priority 8192']]});
  T.push({dev:D2,title:'VTP odjemalec '+D2,req:`Na ${D2} nastavi VTP verzije 3 po tabeli kot odjemalec za VLAN-e in MST, vklopi MST in obe povezavi nastavi kot trunk. ${D2} naj bo vrh za instanco 2 (4096) in rezerva za instanco 1 (8192).`,steps:[
    ...vtp(D2,'client'),[R(D2,'c'),'Instanca 2: prioriteta 4096.','spanning-tree mst 2 priority 4096'],[R(D2,'c'),'Instanca 1: prioriteta 8192.','spanning-tree mst 1 priority 8192'],...trunk(D2,[u[0],u[1]])]});
  T.push({dev:A1,title:'VTP odjemalec '+A1,req:`Na ${A1} nastavi VTP verzije 3 po tabeli kot odjemalec za VLAN-e in MST, vklopi MST, obe povezavi nastavi kot trunk, vrata proti računalniku pa kot access v VLAN ${V[0].id}.`,steps:[
    ...vtp(A1,'client'),...trunk(A1,[u[0],u[1]]),[R(A1,'if'),`Odpri ${SH(M.acc(pc))}.`,`interface ${M.acc(pc)}`],[R(A1,'if'),'Access način.','switchport mode access'],[R(A1,'if'),`VLAN ${V[0].id}.`,`switchport access vlan ${V[0].id}`]]});
  T.push({dev:A1,title:'Preveri',req:`Na ${A1} se vrni v privilegirani način in prikaži stanje VTP ter MST.`,steps:[[R(A1,'c'),'Vrni se v privilegirani način.','end'],[R(A1),'Prikaži stanje VTP.','show vtp status'],[R(A1),'Prikaži MST.','show spanning-tree mst']]});
  return{topo,tasks:T,hard:`VTP v3 po tabeli: ${D1} je primarni strežnik za VLAN-e in MST (ustvari VLAN-e in MST regijo), ${D2} in ${A1} sta odjemalca. Vse povezave med stikali so trunk. ${D1} je vrh instance 1, ${D2} instance 2 (rezerva 8192). PC je v VLAN ${V[0].id}.`};
}}

];
/* ---------- naključna postavitev: zrcaljenje levo-desno ---------- */
// oznake ostanejo na isti strani povezave kot v izvirniku (scenSVG: side/ms se pri nevodoravni povezavi obrneta)
function mirrorTopo(T){const N=Object.fromEntries(T.nodes.map(n=>[n.id,n]));
  T.links.forEach(L=>{const A=N[L.a],B=N[L.b],dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
    const side=L.side||(ux>0.2&&uy>0.3?-1:1),ms=L.ms||side,hor=Math.abs(uy)<0.01;L.side=hor?side:-side;L.ms=hor?ms:-ms});
  T.nodes.forEach(n=>{n.x=T.w-n.x;if(n.subPos==='l')n.subPos='r';else if(n.subPos==='r')n.subPos='l'});
  (T.zones||[]).forEach(z=>{z.x=T.w-z.x-z.w});T.mirror=true;return T}
// SCEN_GEN(sc, p): scenarij z vsakič drugačno postavitvijo (oblika v gen, tu še zrcaljenje)
// p.t27: izsek prave topologije SloSkills 2027 (data-2027.js), brez zrcaljenja
// nato ga data-dopol.js dopolni z ukazi, ki jih generator sam ne zahteva (v Packet Tracerju ne)
window.SCEN_GEN=(sc,p)=>{const ids=sc.id.split('+');let o;if(p.t27)o=window.SCEN_27(ids,p);else{o=sc.gen(p);if(p.rnd()<0.5)mirrorTopo(o.topo)}return p.pt||!window.SCEN_DOP?o:window.SCEN_DOP(o,ids,p)};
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
/* ---------- izpit (težki način): samo cilj, celotna konfiguracija vsake naprave ---------- */
// SCEN_HARD(sc, out) -> {goal, sec, data, devs:[{dev, t, steps}]}; koraki = ime + varnost + vse naloge naprave (brez preverjanja)
const HARD_DATA=[['Domena','skills.local'],['Lokalni uporabnik','netadmin (privilegij 15)'],['Geslo uporabnika in enable','SuperGeslo@2027']];
function secSteps(d){const c=R(d,'c');return[
  [c,`Nastavi ime ${d}.`,`hostname ${d}`],
  [c,'Nastavi domeno skills.local.',['ip domain name skills.local','ip domain-name skills.local']],
  [c,'Zaščiti privilegirani način z zgoščenim geslom.','enable secret SuperGeslo@2027'],
  [c,'Šifriraj gesla v konfiguraciji.','service password-encryption'],
  [c,'Ustvari lokalnega uporabnika netadmin s privilegijem 15.','username netadmin privilege 15 secret SuperGeslo@2027'],
  [c,'Ustvari RSA ključ 2048 za SSH.',['crypto key generate rsa modulus 2048','crypto key generate rsa general-keys modulus 2048']],
  [c,'Dovoli samo SSH verzijo 2.','ip ssh version 2'],
  [c,'Odpri VTY linije.',['line vty 0 4','line vty 0 15']],
  [R(d,'line'),'Prijava z lokalnim uporabnikom.','login local'],
  [R(d,'line'),'Dovoli samo SSH.','transport input ssh'],
  [R(d,'line'),'Odpri konzolo.','line console 0'],
  [R(d,'line'),'Prijava z lokalnim uporabnikom.','login local']]}
window.SCEN_HARD=(sc,out)=>{
  const types={};out.topo.nodes.forEach(n=>types[n.id]=n.t);
  const order=[...new Set(out.tasks.map(t=>t.dev))];
  return{goal:out.hard||sc.desc,
    sec:'Vse naprave poimenuj kot na sliki in jih zavaruj: dostop samo prek SSH v2 z lokalnim uporabnikom (tudi konzola), zaščiten privilegirani način, šifrirana gesla.',
    data:HARD_DATA,
    devs:order.map(d=>({dev:d,t:types[d]||'r',steps:[...secSteps(d),...out.tasks.filter(t=>t.dev===d).flatMap(t=>t.steps)]}))};
};
})();
