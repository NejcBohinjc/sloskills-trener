/* Scenariji iz več tem hkrati: SCEN_MIX([id teme, …]) -> scenarij {id:'bgp+gre', ids, name, desc, gen(p)}.
   gen sestavi eno topologijo po vzoru tekmovalne, v kateri se izbrane teme povežejo:
   centrala: robni usmerjevalnik E1, za njim notranji usmerjevalnik(a) ali stikala (jedro D1/D2, dostopno A1), LAN-i ali VLAN-i;
   podružnica: E2 z enim LAN-om; med njima ponudnik (ISP) ali zakupljena povezava.
   Oblika se menja (v…): drugi LAN, dve jedri z ločenima LAN-oma (raz), notranji usmerjevalnik, dva ponudnika (dvaI), HSRP v dveh LAN-ih,
   drugo jedrno stikalo, drugo dostopno stikalo na jedru (A2) ali za prvim (ver).
   Kar tema potrebuje, da omrežje deluje (naslovi, privzeta pot, redistribucija med OSPF in EIGRP …), se doda samo.
   Naloge so v vrstnem redu gradnje omrežja. Pomožne funkcije so iz data-scen.js (SCEN_LIB). */
(function(){
const {NVD,R,n2ip,ip2n,Net,SH,lbl,names,vlans,RMOD,ifSteps,bfdDel}=window.SCEN_LIB;
const IME={static:'Statične poti',ospf:'OSPF',ospfarea:'OSPF območja',ospfstub:'OSPF stub',eigrp:'EIGRP',redist:'Redistribucija',bgp:'BGP',gre:'GRE',ipsec:'IPsec',nat:'NAT',acl:'ACL',dhcp:'DHCP',ipv6:'IPv6',
  vlan:'VLAN',intervlan:'Usmerjanje med VLAN-i',vtpmst:'VTP in MST',etherchannel:'EtherChannel',stp:'STP',l2sec:'Varnost L2',hsrp:'HSRP',mgmt:'NTP, syslog, AAA',tftp:'TFTP'};
const oct=ip=>'.'+ip.split('.')[3],in_=(a,b)=>a.length>1?a.slice(0,-1).join(', ')+' '+(b||'in')+' '+a[a.length-1]:a[0]||'';

// zapisovalec korakov: sam vodi poziv. o = ukaz, ki odpre način, s = ukaz v načinu, g = globalni ukaz (iz podnačina najprej exit)
function pis(d){let m='c';const L=[],o={L,
  o:(n,t,a)=>{L.push([R(d,m),t,a]);m=n;return o},s:(t,a)=>{L.push([R(d,m),t,a]);return o},
  g:(t,a)=>{if(m!=='c'){L.push([R(d,m),'Vrni se v globalni način.','exit']);m='c'}L.push([R(d,'c'),t,a]);return o},
  x:(t,a)=>{if(m){L.push([R(d,m),'Vrni se v privilegirani način.','end']);m=''}L.push([R(d),t,a]);return o},
  conf:()=>{L.push([R(d),'Vstopi v globalni nastavitveni način.','configure terminal']);m='c';return o},exec:()=>{m='';return o},
  nac:n=>{m=n;return o},if:(i,t)=>o.o('if',t||`Odpri ${SH(i)}.`,'interface '+i)};return o}
window.SCEN_LIB.pis=pis; // tudi za data-2027.js

function splet(ids,p){
  p.shuffle([1,2,3,4]); // prvi žrebi semen so skoraj linearni: oblike se izžrebajo šele potem
  const v2lan=p.int(0,2)===0,vJedri=p.int(0,2)===0,vNot=p.int(0,3)===0,vIsp=p.int(0,2)===0,vNet=p.int(0,1)===1,vD2=p.int(0,1)===1,vA2=p.pick(['','','jedro','veriga']),mal=ids.length<6; // zelo velikih spletov ne povečuj
  const h=x=>ids.includes(x),any=(...a)=>a.some(h);
  /* ---------- kaj topologija potrebuje ---------- */
  const L2=any('vlan','intervlan','vtpmst','etherchannel','stp','l2sec'),rt=any('static','ospf','ospfarea','ospfstub','eigrp','redist','bgp','gre','ipsec','nat','ipv6'),edge=rt||!L2;
  const tun=any('gre','ipsec'),stb=h('ospfstub'),ospf=stb||any('ospf','ospfarea','redist'),eig=any('eigrp','redist'),bgp=h('bgp'),nat=h('nat'),hsrp=h('hsrp'),v6=h('ipv6'),acl=h('acl'),mg=h('mgmt'),tf=h('tftp');
  const l3=L2&&(edge||any('intervlan','hsrp','acl','dhcp','mgmt','tftp')),dhcp=h('dhcp')||(h('l2sec')&&l3);
  const e2=tun||eig,isp=bgp||tun||nat||stb||h('static')||h('ospf')||(!L2&&hsrp&&vNet),e2i=bgp||tun,dir=e2&&eig&&!tun,dvaI=e2&&e2i&&vIsp; // dir = zakupljena povezava med lokacijama
  const core=L2?(l3?'sw':''):(hsrp||ospf||h('static')||(v6&&!tun&&!dir)||((vNot||(!e2&&vD2))&&mal&&isp&&!eig))?'r':'',raz=core==='r'&&!hsrp&&!h('ospfarea')&&vJedri&&mal,nc=core?(hsrp||raz?2:1):0,routed=edge&&!!core;
  const d2=L2&&(hsrp||any('etherchannel','stp','vtpmst')||(vD2&&mal)),srv=acl||mg||nat||tf;
  const wan=!e2?'':eig?'eigrp':ospf?'ospf':'static',pub=bgp, // BGP oglaša samo javni blok: pri tunelu je na Loopback1 (izvor tunela), sicer je v tabeli s potjo v Null0
   named=eig&&!ospf&&!(routed||(isp&&!e2i))&&p.int(0,1)===1;
  const gl=!dhcp&&p.int(0,3)===0,extDhcp=h('l2sec')&&!l3;
  /* ---------- imena, naslovi, vmesniki ---------- */
  const rn=names(p,4,'R'),E1=rn[0],E2=rn[1],[D1,D2,A1]=p.pick([['DSW-1','DSW-2','ASW-1'],['D1','D2','A1'],['DSW-01','DSW-02','ASW-01']]),A2=L2&&mal&&vA2?A1.replace(/1$/,'2'):'',ver=vA2==='veriga',AS=[A1,...(A2?[A2]:[])],C=core==='sw'?[D1,D2].slice(0,nc):core?[rn[2],rn[3]].slice(0,nc):[];
  const fam=p.shuffle(['10','172','192']),X=p.int(1,254),Y=p.int(16,31),pre=f=>f==='10'?'10.'+X:f==='172'?'172.'+Y:'192.168';
  const lt=p.int(1,250);let lk=p.int(0,30);const link=()=>Net(ip2n(`${pre(fam[0])}.${lt}.0`)+4*(lk++),30);
  const pr=p.pick([24,24,25,26]),hb=ip2n(`${pre(fam[1])}.${4*p.int(1,45)}.0`),lan=i=>Net(hb+i*2**(32-pr),pr),lb=Net(ip2n(`${pre(fam[1])}.${p.int(200,250)}.0`),p.pick([24,24,25,26])),tn=Net(ip2n(`${pre(fam[2])}.${p.int(1,250)}.${4*p.int(0,63)}`),30);
  const lx=p.int(1,250),loS=p.int(0,1),lo=i=>loS?`10.255.${lx}.${i}`:`192.0.2.${i}`,LO={[E1]:lo(1),[E2]:lo(2),[C[0]]:lo(3),[C[1]]:lo(4)},L32=ip=>Net(ip2n(ip),32);
  const [pb1,pb2]=p.shuffle(['203.0.113','198.51.100']),w1=Net(ip2n(`${pb1}.${4*p.int(0,30)}`),30),w2=Net(ip2n(`${pb1}.${4*p.int(32,62)}`),30),b1=Net(ip2n(`${pb2}.${8*p.int(0,14)}`),29),b2=Net(ip2n(`${pb2}.${8*p.int(16,30)}`),29);
  // prehodi: gw = naslov, ki ga imajo računalniki; rg(n, k) = pravi naslov prehoda k (pri HSRP je gw navidezni)
  const gw=n=>gl?n.last:n.host(1),rg=(n,k)=>!hsrp?gw(n):gl?n2ip(n.lastN-1-k):n.host(2+k),pc=n=>gl?n.host(11):n.host(20),sv=n=>n.host(5);
  // VLAN-i: prvi je za strežnik, če ga topologija ima
  const mst=h('vtpmst'),V=L2?vlans(p,l3?3:mst?4:p.int(2,3)):[],nv=h('vlan')?p.pick([99,199,999].filter(x=>!V.some(v=>v.id===x))):0;V.forEach((v,i)=>{v.n=lan(i)});
  if(srv&&l3)V[0].name='Strezniki';const U=srv&&l3?V.slice(1):V,pol=Math.ceil(V.length/2),prvi=i=>mst?i<pol:i%2===0; // prvi(i): VLAN i ima vrh STP in aktivni HSRP na D1
  const two=!L2&&(raz||(h('ospfarea')&&!hsrp)||(acl&&!e2)||v2lan),HL=L2?(l3?V.map(v=>v.n):[]):two?[lan(0),lan(1)]:[lan(0)],bits=HL.length>2?2:HL.length>1?1:0,sum=Net(hb,pr-bits),range=h('ospfarea')&&HL.length>1;
  const srvN=l3?V[0].n:HL[0],srvIp=srv&&srvN?sv(srvN):'';
  const G=core?C:edge?[E1]:[]; // naprave, ki so prehod LAN-ov centrale
  const need=(isp?1:0)+(dir?1:0)+(routed?nc:HL.length),pe=p.shuffle(need>3?RMOD[2]:p.pick(RMOD)),q2=p.shuffle(p.pick(RMOD)),qc=C.map(()=>p.shuffle(p.pick(RMOD)));let ie=0,i2=0;
  const eI=isp?pe[ie++]:'',eD=dir?pe[ie++]:'',eC=routed?C.map(()=>pe[ie++]):[],eL=routed||L2?[]:HL.map(()=>pe[ie++]);
  const fI=e2i?q2[i2++]:'',fD=dir?q2[i2++]:'',fL=e2?q2[i2++]:'';
  const G10=n=>'GigabitEthernet1/0/'+n,up=G10(p.int(1,3)),dA=G10(p.int(5,8)),po0=p.pick([13,21,23]),dd=h('etherchannel')?[po0,po0+1]:[po0],grp=p.pick([1,5,10,12]),ac=p.int(2,12),aU=[G10(23),G10(24)],aV=G10(21),dB=G10(p.int(15,19)),ac2=p.int(2,12),dhP=G10(10);
  const cU=C.map((_,k)=>core==='sw'?up:qc[k][0]),cL=k=>core==='sw'?V.map(v=>'Vlan'+v.id):HL.map((_,i)=>qc[k][raz?1:1+i]),
   hl=k=>HL.map((_,i)=>i).filter(i=>!raz||i===k); // LAN-i, ki jih streže jedro k (raz: vsako svojega)
  const cn=C.map(()=>link()),dn=link(),tu='Tunnel'+p.int(0,9),tS=pub&&tun?'Loopback1':'';
  const ip1=w1.host(2),is1=w1.host(1),ip2=w2.host(2),is2=w2.host(1),t1=tun?tn.host(1):dn.host(1),t2=tun?tn.host(2):dn.host(2),wn=tun?tn:dn,wI1=tun?tu:eD,wI2=tun?tu:fD,d1s=pub?b1.host(1):ip1,d2s=pub?b2.host(1):ip2;
  const usesLo=d=>(ospf&&(d===E1||C.includes(d)||(d===E2&&wan==='ospf')))||(bgp&&(d===E1||d===E2))||(eig&&(d===E1||d===E2)),lanOf=d=>d===E2?[[fL,gw(lb),lb]]:[];
  const pid=p.pick([1,10,100]),as=p.pick([10,100,200]),asA=p.int(65001,65050),asB=asA+p.int(1,40),[asI,asJ]=p.pickN([64496,64500,3356],2),ar0=h('ospfarea')?p.pick([1,10]):0,ar2=h('ospfarea')?ar0+1:stb&&wan==='ospf'?p.pick([10,20,51]):0,met=p.pick(['10000 100 255 1 1500','100000 10 255 1 1500']);
  // stub območje: podružnica za tunelom, brez nje pa vsa centrala za E1 (cA = območje povezav centrale); E1 je ABR
  const cA=stb&&wan!=='ospf'?ar0||p.pick([1,10,51]):0,ar=cA||ar0,sA=stb?cA||ar2:0,sT=!!cA&&p.int(0,1)===1; // podružnica ima svojo privzeto pot k ponudniku: brez poti O IA centrale ne bi našla, zato nikoli totally stubby
  const e2n=e2?E2:'';
  /* ---------- naloge ---------- */
  const T=[],PRE=[],H=[],P2=[],tab={},row=(d,...r)=>{(tab[d]=tab[d]||[]).push(r)},add=(dev,title,req,o)=>{if(o.L.length)T.push({dev,title,req,steps:o.L})},adr=t=>(p.addr?T:PRE).push(t),par=(a,b)=>P2.push([a,b]);
  const sws=L2?[D1,...(d2?[D2]:[]),...AS]:[],
   // trunki stikala (brez EtherChannela): [vrata, sosed]
   gor=d=>d===A2&&ver?[[aU[0],A1]]:[[aU[0],D1],...(d2?[[aU[1],D2]]:[])],trk=d=>AS.includes(d)?[...gor(d),...(d===A1&&A2&&ver?[[aV,A2]]:[])]:[...(d2&&!h('etherchannel')?[[G10(dd[0]),d===D1?D2:D1]]:[]),[dA,A1],...(A2&&!ver?[[dB,A2]]:[])],
   allow=[...V.map(v=>v.id),nv].filter(Boolean).sort((a,b)=>a-b).join(',');
  const vl=a=>a.map(v=>v.id).join(', ');
  // 1) stikala
  if(L2){
    const trunk=(o,i,t)=>{o.if(i,t).s('Nastavi trunk način.','switchport mode trunk');if(nv)o.s(`Nastavi native VLAN ${nv}.`,`switchport trunk native vlan ${nv}`).s(`Dovoli VLAN-e ${allow}.`,`switchport trunk allowed vlan ${allow}`);return o};
    const VS=[...V,...(nv?[{id:nv,name:'NATIVE'}]:[])],vlani=o=>{VS.forEach(v=>o.o('vlan',`Ustvari VLAN ${v.id}.`,`vlan ${v.id}`).s(`Poimenuj ga ${v.name}.`,`name ${v.name}`));return o};
    const M={dom:p.pick(['skills','podjetje','lab']),pw:p.pick(['vtp@123','Skills!27','Vtp2027']),reg:p.pick(['REGIJA1','skills','MST-A']),rev:p.int(1,9)},i1=V.slice(0,pol),i2v=V.slice(pol);
    if(mst){sws.forEach(d=>{const m=d===D1?'server':'client',o=pis(d);
        o.s(`VTP domena ${M.dom}.`,`vtp domain ${M.dom}`).s('VTP verzija 3.','vtp version 3').s(`VTP geslo ${M.pw}.`,`vtp password ${M.pw}`).s(`Način ${m} za VLAN-e.`,`vtp mode ${m}`).s(`Način ${m} za MST.`,`vtp mode ${m} mst`).s('Vklopi MST.','spanning-tree mode mst');
        if(d===D1)o.x('Postani primarni za VLAN-e.',['vtp primary vlan','vtp primary']).x('Postani primarni za MST.','vtp primary mst');
        add(d,'VTP na '+d,`Na ${d} nastavi VTP verzije 3 po tabeli kot ${m==='server'?'strežnik':'odjemalec'} za VLAN-e in MST ter vklopi MST.${d===D1?' Nato ga v privilegiranem načinu postavi za primarni strežnik za VLAN-e in MST.':''}`,o)});
      const o=vlani(pis(D1).exec().conf());o.o('mst','Vstopi v MST nastavitve.','spanning-tree mst configuration').s(`Regija ${M.reg}.`,`name ${M.reg}`).s(`Revizija ${M.rev}.`,`revision ${M.rev}`)
        .s(`Instanca 1: ${vl(i1)}.`,`instance 1 vlan ${i1.map(v=>v.id).join(',')}`).s(`Instanca 2: ${vl(i2v)}.`,`instance 2 vlan ${i2v.map(v=>v.id).join(',')}`).g('Instanca 1: prioriteta 4096.','spanning-tree mst 1 priority 4096').g('Instanca 2: prioriteta 8192.','spanning-tree mst 2 priority 8192');
      add(D1,'VLAN-i in MST regija',`Na ${D1} ustvari VLAN-e iz tabele z imeni in nastavi MST regijo (ime, revizija, instanci) po tabeli. ${D1} naj bo vrh za instanco 1 (4096) in rezerva za instanco 2 (8192).`,o);
      add(D2,'Vrh MST na '+D2,`Na ${D2} nastavi vrh za instanco 2 (4096) in rezervo za instanco 1 (8192).`,pis(D2).s('Instanca 2: prioriteta 4096.','spanning-tree mst 2 priority 4096').s('Instanca 1: prioriteta 8192.','spanning-tree mst 1 priority 8192'));
      par('VTP domena / geslo',`${M.dom} / ${M.pw}`);par('MST regija',`${M.reg}, revizija ${M.rev}`);par('Instanca 1 / 2',`${vl(i1)} / ${vl(i2v)}`);
      H.push(NVD('VTP','Na vseh stikalih vklopi protokol **VTP** verzije 3 in **MST**','Domeno, geslo in regijo MST vzemi iz tabele.',`${D1} naj bo primarni strežnik za VLAN-e in MST, ostala stikala naj bodo odjemalci.`,`Vrh instance 1 naj bo ${D1}, vrh instance 2 ${D2} (prioriteta 4096, rezerva 8192).`))}
    else sws.forEach(d=>add(d,'VLAN-i na '+d,`Na ${d} ustvari vse VLAN-e iz tabele in jih poimenuj.`,vlani(pis(d))));
    H.push(NVD('VLAN','Nastavi **VLAN-e** in povezave med stikali',`VLAN-e iz tabele z imeni ustvari ${mst?`samo na ${D1}`:'na vseh stikalih'}.`,`Povezave med stikali nastavi kot trunk${nv?` z native VLAN-om ${nv}`:''}.`,nv&&'Na trunk povezavah dovoli samo VLAN-e iz tabele.',`Naprave na ${in_(AS)} daj v VLAN-e s slike.`));
    if(h('etherchannel')){const [m1,m2,ime]=p.pick([['active','passive','LACP'],['active','active','LACP'],['desirable','auto','PAgP'],['on','on','']]);
      [[D1,m1],[D2,m2]].forEach(([d,m])=>{const r=G10(dd[0])+'-'+dd[1],o=pis(d);o.o('if-range',`Odpri ${SH(r)}.`,'interface range '+r).s(`Dodaj v skupino ${grp}, način ${m}.`,`channel-group ${grp} mode ${m}`);trunk(o,'Port-channel'+grp,`Odpri Port-channel${grp}.`);
        add(d,'EtherChannel na '+d,`Na ${d} združi obe povezavi proti ${d===D1?D2:D1} v EtherChannel ${grp} ${ime?`s protokolom ${ime}; ${m==='active'||m==='desirable'?'to stikalo naj pogajanje začne':'to stikalo naj na pogajanje samo odgovarja'}`:'brez protokola za pogajanje (statično)'}. Port-channel${grp} nastavi kot trunk${nv?' z native VLAN-om in VLAN-i iz tabele':''}.`,o)});
      H.push(NVD('EC',`Povezavi ${D1}–${D2} združi v eno logično (**EtherChannel**)`,`Številka skupine naj bo ${grp}.`,ime?`Uporabi protokol ${ime}: ${D1} naj pogajanje začne, ${D2} ${m2==='active'?'prav tako':'naj samo odgovarja'}.`:'Združi ju statično, brez protokola.','Port-channel nastavi kot trunk.'))}
    sws.forEach(d=>{const I=trk(d),o=pis(d);I.forEach(([i])=>trunk(o,i));
      add(d,'Trunk na '+d,`Na ${d} nastavi ${I.length>2?'povezave':I.length>1?'povezavi':'povezavo'} proti ${in_(I.map(x=>x[1]))} (${I.map(x=>SH(x[0])).join(', ')}) kot trunk${nv?` z native VLAN-om iz tabele in dovoli samo VLAN-e iz tabele`:''}.`,o)});
    if(h('stp')&&!mst){const pri=p.int(0,1)===1;sws.forEach(d=>{const o=pis(d).s('Vklopi Rapid PVST+.','spanning-tree mode rapid-pvst');if(!AS.includes(d))V.forEach((v,i)=>{const g=prvi(i)===(d===D1);o.s(pri?`Prioriteta ${g?4096:8192} za VLAN ${v.id}.`:`Postani ${g?'vrh':'rezervni vrh'} za VLAN ${v.id}.`,pri?`spanning-tree vlan ${v.id} priority ${g?4096:8192}`:`spanning-tree vlan ${v.id} root ${g?'primary':'secondary'}`)});
        add(d,'STP na '+d,`Na ${d} vklopi način Rapid PVST+.${AS.includes(d)?'':` Nastavi ga kot vrh drevesa ali rezervni vrh za VLAN-e, kot kaže tabela${pri?' (vrh 4096, rezerva 8192)':' (prioriteto naj izračuna stikalo samo)'}.`}`,o)});
      H.push(NVD('STP','Na vseh stikalih vklopi protokol **Rapid PVST+**',`Vrh vpetega drevesa nastavi po tabeli, drugo stikalo naj bo rezerva${pri?' (prioriteti 4096 in 8192)':' (prioriteto naj izračuna stikalo samo)'}.`))}
    // dostopna vrata: [naprava, VLAN]
    const acc=[...U.slice(0,2).map((v,i)=>['PC'+(i+1),v]),...(srv&&l3?[['SRV',V[0]]]:[])],o=pis(A1);acc.forEach(([,v],i)=>o.if(G10(ac+i)).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${v.id}.`,`switchport access vlan ${v.id}`));
    add(A1,'Dostopna vrata',`Na ${A1} nastavi vrata proti računalnikom${srv&&l3?' in strežniku':''} kot dostopna v VLAN-u s slike.`,o);
    if(A2)add(A2,'Dostopna vrata',`Na ${A2} nastavi vrata proti računalniku kot dostopna v VLAN-u s slike.`,pis(A2).if(G10(ac2)).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${U[0].id}.`,`switchport access vlan ${U[0].id}`));
    if(extDhcp)add(D1,'Vrata strežnika DHCP',`Na ${D1} nastavi vrata proti strežniku DHCP kot dostopna v VLAN-u ${U[0].id}.`,pis(D1).if(dhP).s('Nastavi vrata kot dostopna.','switchport mode access').s(`Dodeli vrata VLAN-u ${U[0].id}.`,`switchport access vlan ${U[0].id}`));
    if(any('stp','l2sec')){const max=p.pick([1,2,3]),vio=p.pick(['shutdown','restrict','protect']);let t='PortFast in BPDU Guard';if(h('l2sec')){t='PortFast, BPDU Guard in port security po tabeli';par('Port security',`največ ${max} MAC, sticky, ob kršitvi ${vio}`)}
      AS.forEach(d=>{const r=d===A1?G10(ac)+'-'+(ac+acc.length-1):G10(ac2),q=pis(d);(d===A1?q.o('if-range',`Odpri ${SH(r)}.`,'interface range '+r):q.if(r)).s('Vklopi PortFast.',['spanning-tree portfast','spanning-tree portfast edge']).s('Vklopi BPDU Guard.','spanning-tree bpduguard enable');
        if(h('l2sec'))q.s('Vklopi port security.','switchport port-security').s(`Največ ${max} MAC.`,`switchport port-security maximum ${max}`).s('Naučene MAC zapiši.','switchport port-security mac-address sticky').s({restrict:'Ob kršitvi promet zavrzi in zapiši v dnevnik.',protect:'Ob kršitvi promet samo zavrzi, brez zapisa.',shutdown:'Ob kršitvi vrata ugasni.'}[vio],`switchport port-security violation ${vio}`);
        add(d,'Zaščita vrat',`Na ${d} na vseh vratih proti končnim napravam (${SH(r)}) vklopi ${t}.`,q)});H.push(NVD('VRATA',`Zaščiti vrata proti končnim napravam na ${in_(AS)}`,`Vklopi ${t}.`))}
    if(h('l2sec')){const S=(extDhcp?U.slice(0,1):U.slice(0,2)).map(v=>v.id).join(',');
      AS.forEach(d=>{const q=pis(d).s('Vklopi DHCP snooping.','ip dhcp snooping').s(`Za VLAN ${S}.`,`ip dhcp snooping vlan ${S}`).s('Brez opcije 82.','no ip dhcp snooping information option').s(`DAI za VLAN ${S}.`,`ip arp inspection vlan ${S}`);
        gor(d).forEach(([i])=>q.if(i).s('Zaupanja vreden za DHCP.','ip dhcp snooping trust').s('Zaupanja vreden za ARP.','ip arp inspection trust'));
        add(d,'DHCP snooping in DAI',`Na ${d} za VLAN ${S.replace(',',' in ')} vklopi DHCP snooping (brez opcije 82) in Dynamic ARP Inspection. ${d===A2&&ver?`Zaupanja vredna je samo povezava proti ${A1} (proti jedru)`:`Zaupanja vredne so samo povezave proti jedru${A2&&ver?`, povezava proti ${A2} ne`:''}`}.`,q)});H.push(NVD('L2SEC',`Na ${in_(AS)} vklopi **DHCP snooping** in **DAI**`,`Zaščiti VLAN ${S.replace(',',' in ')}, brez opcije 82.`,'Zaupaj samo povezavam proti jedru.'))}
  }
  // 2) naslovi
  const L0=d=>usesLo(d)?[['Loopback0',LO[d],L32(LO[d])]]:[],nas=(d,ifs)=>{if(ifs.length)adr({dev:d,title:'Naslovi vmesnikov',req:`Na ${d} nastavi IP naslove na vmesnikih ${ifs.map(x=>SH(x[0])).join(', ')}, kot kaže slika, in prižgi fizične vmesnike.`,steps:ifSteps(d,ifs)})};
  if(edge)nas(E1,[...(isp?[[eI,ip1,w1]]:[]),...(dir?[[eD,t1,dn]]:[]),...eC.map((i,k)=>[i,cn[k].host(1),cn[k]]),...eL.map((i,k)=>[i,gw(HL[k]),HL[k]]),...L0(E1),...(tS?[['Loopback1',b1.host(1),b1]]:[])]);
  if(e2)nas(E2,[...(e2i?[[fI,ip2,w2]]:[]),...(dir?[[fD,t2,dn]]:[]),[fL,gw(lb),lb],...L0(E2),...(tS?[['Loopback1',b2.host(1),b2]]:[])]);
  if(tS){row(E1,'Lo1',b1.host(1)+'/29','javni blok');if(e2)row(E2,'Lo1',b2.host(1)+'/29','javni blok')}
  C.forEach((d,k)=>{
    if(core==='r')return nas(d,[...(routed?[[cU[k],cn[k].host(2),cn[k]]]:[]),...hl(k).map(i=>[cL(k)[i],rg(HL[i],k),HL[i]]),...L0(d)]);
    const o=pis(d).s('Vklopi IPv4 usmerjanje.','ip routing');V.forEach(v=>{o.if('Vlan'+v.id,`Odpri SVI za VLAN ${v.id}.`).s(`Nastavi naslov ${rg(v.n,k)}/${pr}.`,`ip address ${rg(v.n,k)} ${v.n.mask}`).s('Prižgi.','no shutdown');row(d,'VLAN '+v.id,`${rg(v.n,k)}/${pr}`,'SVI')});
    add(d,'Usmerjanje med VLAN-i na '+d,`Na ${d} vklopi IPv4 usmerjanje in za vsak VLAN ustvari SVI z naslovom iz tabele naslovov ter ga prižgi.`,o);
    if(routed){const q=pis(d).if(up).s('Spremeni ga v usmerjana vrata.','no switchport').s(`Nastavi naslov ${cn[k].host(2)}/30.`,`ip address ${cn[k].host(2)} ${cn[k].mask}`).s('Prižgi vmesnik.','no shutdown');if(usesLo(d))q.if('Loopback0').s(`Nastavi naslov ${LO[d]}/32.`,`ip address ${LO[d]} 255.255.255.255`);
      adr({dev:d,title:'Povezava proti '+E1,req:`Na ${d} vrata ${SH(up)} proti ${E1} spremeni v usmerjana (L3) in jim nastavi naslov s slike.${usesLo(d)?' Nastavi tudi Loopback0.':''}`,steps:q.L})}});
  if(core==='sw')H.push(NVD('SVI',`Na ${in_(C)} zagotovi usmerjanje med **VLAN-i**`,'Za vsak VLAN ustvari SVI z naslovom iz tabele.',routed&&`${C.length>1?'Povezavi':'Povezavo'} proti ${E1} nastavi kot usmerjana vrata (L3).`));
  // upravljalski naslovi stikal, ki ne usmerjajo
  const mgSw=(mg||tf)&&L2?sws.filter(d=>!C.includes(d)):[],mv=V[0];
  mgSw.forEach((d,i)=>{const a=mv.n.host(6+i);row(d,'VLAN '+mv.id,`${a}/${pr}`,'upravljanje');add(d,'Upravljalski naslov '+d,`Na ${d} nastavi upravljalski naslov na SVI za VLAN ${mv.id} iz tabele naslovov in privzeti prehod tega VLAN-a.`,pis(d).if('Vlan'+mv.id,`Odpri SVI za VLAN ${mv.id}.`).s(`Naslov ${a}/${pr}.`,`ip address ${a} ${mv.n.mask}`).s('Prižgi.','no shutdown').g(`Privzeti prehod ${gw(mv.n)}.`,`ip default-gateway ${gw(mv.n)}`))});
  // 3) HSRP
  const vip=[];
  if(hsrp){const pri=p.pick([110,120,150]),v2=core==='sw'||p.int(0,1)===1,g0=p.pick([1,10,20]),seg=core==='sw'?V.map((v,i)=>[v.id,v.n,i]):HL.map((n,i)=>[g0+i,n,i]),dv=core==='r'&&two;
    C.forEach((d,k)=>{const o=pis(d);seg.forEach(([g,n,i])=>{const ii=core==='sw'?'Vlan'+g:cL(k)[i],a=prvi(i)===(k===0);o.if(ii);if(v2)o.s('Nastavi HSRP verzijo 2.','standby version 2');o.s(`Navidezni naslov ${gw(n)} za skupino ${g}.`,`standby ${g} ip ${gw(n)}`);if(a)o.s(`Prioriteta ${pri}.`,`standby ${g} priority ${pri}`);o.s('Po izpadu naj spet prevzame vlogo aktivnega.',`standby ${g} preempt`)});
      add(d,'HSRP na '+d,`Na ${d} nastavi HSRP${v2?' verzije 2':''} po tabeli${core==='sw'?' (skupina = številka VLAN-a)':''}. ${core==='sw'?`Za VLAN-e, pri katerih je ${d} aktiven, nastavi prioriteto ${pri}.`:dv?`${d} naj bo aktiven v skupini ${g0+k} (prioriteta ${pri}), v drugi skupini prioriteta ostane privzeta.`:k?'Prioriteta ostane privzeta.':`${d} naj bo aktiven s prioriteto ${pri}.`} Po izpadu naj prevzame svojo vlogo nazaj.`,o)});
    if(core==='r')seg.forEach(([g,n,i])=>par(dv?`HSRP za ${n.cidr}`:'HSRP',`skupina ${g}, navidezni naslov ${gw(n)}, ${C[prvi(i)?0:1]} aktiven`));
    H.push(NVD('HSRP',`Na ${in_(C)} zagotovi navidezni privzeti prehod s protokolom **HSRP**${v2?' verzije 2':''}`,`${core==='sw'?'Navidezne naslove in aktivno napravo':'Skupino, navidezni naslov in aktivno napravo'} vzemi iz tabele.`,core==='sw'&&'Številka skupine naj bo enaka številki VLAN-a.',`Aktivna naprava naj ima prioriteto ${pri}.`,'Po izpadu naj vsaka naprava prevzame svojo vlogo nazaj.'))}
  // 4) poti
  const akt=i=>raz?i:nc<2||prvi(i)?0:1,vsi=()=>{const S=[];HL.forEach((n,i)=>{const a=akt(i);S.push([n,cn[a].host(2),'']);if(nc>1&&!raz)S.push([n,cn[1-a].host(2),' 10'])});return S};
  if(isp&&!bgp){add(E1,'Privzeta pot na '+E1,`Na ${E1} nastavi privzeto pot proti ponudniku.`,pis(E1).s(`Privzeta pot prek ${is1}.`,`ip route 0.0.0.0 0.0.0.0 ${is1}`));if(e2i)add(E2,'Privzeta pot na '+E2,`Na ${E2} nastavi privzeto pot proti ponudniku.`,pis(E2).s(`Privzeta pot prek ${is2}.`,`ip route 0.0.0.0 0.0.0.0 ${is2}`));H.push(NVD('STAT',`Na ${e2i?`${E1} in ${E2}`:E1} nastavi **privzeto pot** proti ponudniku`))}
  if(bgp&&h('static')){add(E1,'Rezervna privzeta pot',`Na ${E1} nastavi rezervno (plavajočo) statično privzeto pot proti ponudniku z administrativno razdaljo 250. Uporabi se šele, če privzeta pot iz BGP izgine.`,pis(E1).s(`Rezervna privzeta pot prek ${is1}, AD 250.`,`ip route 0.0.0.0 0.0.0.0 ${is1} 250`));H.push(NVD('STAT',`Na ${E1} nastavi rezervno (plavajočo) **statično privzeto pot** proti ponudniku`,'Uporabi naj se šele, če privzeta pot iz BGP izgine (administrativna razdalja 250).'))}
  if(routed&&!ospf){C.forEach((d,k)=>add(d,'Privzeta pot na '+d,`Na ${d} nastavi privzeto pot proti ${E1}.`,pis(d).s(`Privzeta pot prek ${cn[k].host(1)}.`,`ip route 0.0.0.0 0.0.0.0 ${cn[k].host(1)}`)));
    const o=pis(E1);vsi().forEach(([n,nh,a])=>o.s(`${a?'Rezervna pot':'Pot'} do ${n.cidr} prek ${nh}${a?', AD 10':''}.`,`ip route ${n.addr} ${n.mask} ${nh}${a}`));
    add(E1,'Poti do centrale',`Na ${E1} nastavi statične poti do ${HL.length>1?'vseh omrežij':'LAN-a'} centrale prek ${raz?'usmerjevalnika, na katerem je posamezno omrežje':nc>1?`aktivnega prehoda HSRP, rezervno pot prek drugega pa z administrativno razdaljo 10`:C[0]}.`,o);
    H.push(NVD('STAT','V centrali nastavi **statične poti**',`Na ${in_(C)} nastavi privzeto pot proti ${E1}.`,`Na ${E1} nastavi pot do vsakega omrežja centrale${nc>1&&!raz?' prek aktivnega prehoda HSRP':''}.`,nc>1&&!raz&&'Dodaj rezervne poti prek drugega prehoda (administrativna razdalja 10).'))}
  // 5) OSPF
  const nw=(o,n,i,a)=>o.s(`Oglašuj ${n.cidr} v area ${a}.`,[`network ${n.addr} ${n.wild} area ${a}`,`network ${i} 0.0.0.0 area ${a}`]),l0=(o,d,a)=>o.s(`Oglašuj Loopback0 (${LO[d]}/32) v area ${a}.`,`network ${LO[d]} 0.0.0.0 area ${a}`),bf=ospf?bfdDel(p,[[E1,eC],...C.map((d,k)=>[d,[cU[k]]])]):null;
  if(ospf){const za=(d)=>pis(d).o('router',`Zaženi OSPF proces ${pid}.`,`router ospf ${pid}`).s(`Nastavi router-id ${LO[d]}.`,`router-id ${LO[d]}`),aT=ar2;
    const o=l0(za(E1),E1,0);eC.forEach((_,k)=>nw(o,cn[k],cn[k].host(1),cA));if(wan==='ospf')nw(o,tn,t1,aT);if(isp)o.s('Razširi privzeto pot v OSPF.','default-information originate');if(cA&&range)o.s(`Povzetek ${sum.cidr} za area ${cA}.`,`area ${cA} range ${sum.addr} ${sum.mask}`);
    add(E1,'OSPF na '+E1,`Na ${E1} zaženi OSPF proces ${pid} z router-id Loopback0 in z natančnimi nadomestnimi maskami oglašuj Loopback0 ${cA?'v area 0, ':'in '}${nc>1?'povezavi':'povezavo'} proti ${in_(C)} ${cA?`pa v area ${cA}`:'v area 0'}${wan==='ospf'?`, omrežje tunela pa v area ${aT}`:''}.${isp?' Javnih omrežij ne oglašuj, v OSPF razširi privzeto pot.':''}${cA&&range?` Omrežja uporabnikov iz area ${cA} v area 0 oglašuj kot en sam povzetek (najmanjši, ki pokrije vsa).`:''}`,o);
    C.forEach((d,k)=>{const q=nw(l0(za(d),d,cA),cn[k],cn[k].host(2),cA);hl(k).forEach(i=>nw(q,HL[i],rg(HL[i],k),ar));hl(k).forEach(i=>q.s(`${SH(cL(k)[i])} naj bo pasiven.`,`passive-interface ${cL(k)[i]}`));if(range&&!cA)q.s(`Povzetek ${sum.cidr} za area ${ar}.`,`area ${ar} range ${sum.addr} ${sum.mask}`);
      add(d,'OSPF na '+d,`Na ${d} zaženi OSPF proces ${pid} z router-id Loopback0. ${cA?`Loopback0, povezavo proti ${E1} in ${hl(k).length>1?'omrežja uporabnikov':'LAN'} oglašuj v area ${cA}`:`Loopback0 in povezavo proti ${E1} oglašuj v area 0, ${hl(k).length>1?'omrežja uporabnikov':'LAN'} pa v area ${ar}`} (natančne nadomestne maske). Proti uporabnikom naj ne gredo OSPF paketi.${range&&!cA?` Omrežja iz area ${ar} oglašuj kot en sam povzetek (najmanjši, ki pokrije vsa).`:''}`,q)});
    if(wan==='ospf'){const q=l0(za(E2),E2,aT);nw(q,tn,t2,aT);nw(q,lb,gw(lb),aT);q.s(`${SH(fL)} naj bo pasiven.`,`passive-interface ${fL}`);add(E2,'OSPF na '+E2,`Na ${E2} zaženi OSPF proces ${pid} z router-id Loopback0 in v area ${aT} oglašuj Loopback0, omrežje tunela in LAN. Proti LAN naj ne gredo OSPF paketi, javnih omrežij ne oglašuj.`,q)}
    if(stb){const S=cA?C:[E2],zel=sT?'od drugod dobi samo privzeto pot':'ne dobi zunanjih poti, poti iz drugih območij pa ostanejo';
      add(E1,`Tip območja ${sA} na ${E1}`,`${E1} je ABR. Nastavi mu tip območja ${sA}: ${zel}.`,pis(E1).o('router',`Odpri OSPF ${pid}.`,`router ospf ${pid}`).s(`Območje ${sA} nastavi kot ${sT?'totally stubby (brez povzetkov drugih območij)':'stub'}.`,`area ${sA} stub${sT?' no-summary':''}`));
      S.forEach(d=>add(d,`Tip območja ${sA} na ${d}`,`Na ${d} nastavi isti tip območja ${sA} kot na ABR, sicer sosedstvo pade.`,pis(d).o('router',`Odpri OSPF ${pid}.`,`router ospf ${pid}`).s(`Območje ${sA} nastavi kot stub.`,`area ${sA} stub`)));bf.stb=`Območje ${sA} ${zel} (ABR je ${E1}).`}
    if(h('ospf')&&p.int(0,1)){const f=(d,I,t)=>{const o=pis(d);I.forEach(i=>o.if(i).s('Nastavi tip točka-točka.','ip ospf network point-to-point'));add(d,'Točka-točka na '+d,`Na ${d} nastavi ${t} kot OSPF točka-točka (brez volitev DR/BDR).`,o)};f(E1,eC,`${nc>1?'povezavi':'povezavo'} proti ${in_(C)}`);C.forEach((d,k)=>f(d,[cU[k]],`povezavo proti ${E1}`));bf.p2p=`${nc>1?'Povezavi':'Povezava'} ${E1}–${C.join('/')} ${nc>1?'naj bosta':'naj bo'} točka-točka.`}
    T.push(...bf.T);
    H.push(NVD('OSPF',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **OSPF** med ${in_([E1,...C,...(wan==='ospf'?[E2]:[])])}`,`Uporabi proces ${pid}, router-id naj bo Loopback0.`,cA?`Loopback0 na ${E1} daj v area 0, vse v centrali za njim (povezave, Loopback0, ${core==='sw'?'VLAN-i':'LAN'}) pa v area ${cA}.`:`Povezave centrale in Loopback0 daj v area 0, ${core==='sw'?'VLAN-e':'LAN'} centrale pa v area ${ar}.`,wan==='ospf'&&`Tunel in podružnico daj v area ${aT}.`,'Proti uporabnikom ne pošiljaj paketov OSPF.',range&&`Na ${cA?E1:in_(C)} omrežja uporabnikov iz area ${ar} oglašuj kot en povzetek.`,bf.stb,isp&&`Na ${E1} privzeto pot razširi v OSPF.`,bf.p2p,bf.hard))}
  // 6) BGP
  if(bgp){[[E1,asA,is1,b1,asI],...(e2?[[E2,asB,is2,b2,dvaI?asJ:asI]]:[])].forEach(([d,a,n,x,aI])=>{const o=pis(d);if(!tS)o.s(`Dodaj pot v prazno za javni blok ${x.cidr}.`,`ip route ${x.addr} ${x.mask} Null0`);o.o('router',`Zaženi BGP v AS ${a}.`,`router bgp ${a}`).s(`Nastavi router-id ${LO[d]}.`,`bgp router-id ${LO[d]}`).s(`Dodaj soseda ${n} v AS ${aI}.`,`neighbor ${n} remote-as ${aI}`);o.s(`Oglašuj javni blok ${x.cidr}.`,`network ${x.addr} mask ${x.mask}`);
      add(d,'BGP na '+d,`Na ${d} zaženi BGP v AS ${a}, router-id nastavi na Loopback0 in vzpostavi eBGP sejo s ponudnikom (AS ${aI}). Oglašuj samo javni blok ${tS?'(Loopback1)':'iz tabele: da bo v usmerjevalni tabeli, najprej dodaj zanj pot v prazno (Null0)'}. Zasebnih omrežij ne oglašuj.`,o)});
    par('AS',`${E1} ${asA}${e2?`, ${E2} ${asB}`:''}, ${dvaI?`ISP-1 ${asI}, ISP-2 ${asJ}`:`ISP ${asI}`}`);H.push(NVD('BGP',`Zagotovi sosedstvo **eBGP** med ${E1}${e2?` in ${E2}`:''} ter ${dvaI?'ponudnikoma':'ponudnikom'}`,`${E1} je v AS ${asA}${e2?`, ${E2} v AS ${asB}`:''}, ${dvaI?`ponudnika sta v AS ${asI} in ${asJ}`:`ponudnik je v AS ${asI}`}.`,dvaI?'Ponudnika sta že nastavljena in pošiljata privzeto pot.':'Ponudnik je že nastavljen in pošilja privzeto pot.','Router-id naj bo Loopback0.',`Oglašuj samo javni blok ${tS?'(Loopback1)':'iz tabele (pot v Null0)'}, zasebnih omrežij ne.`));if(!tS)par('Javni blok',e2?`${E1} ${b1.cidr}, ${E2} ${b2.cidr}`:b1.cidr)}
  // 7) tunel, IPsec
  if(tun){[[E1,t1,tS||eI,d2s],[E2,t2,tS||fI,d1s]].forEach(([d,m,s,z])=>add(d,'Tunel na '+d,`Na ${d} ustvari ${tu} z naslovom s slike. Izvor tunela je ${pub?'Loopback1 (javni blok, ki ga oglaša BGP)':'vmesnik proti ponudniku'}, cilj pa ${pub?'Loopback1':'javni naslov'} druge strani.`,pis(d).if(tu).s(`Nastavi naslov ${m}/30.`,`ip address ${m} ${tn.mask}`).s(`Izvor tunela ${SH(s)}.`,`tunnel source ${s}`).s(`Cilj tunela ${z}.`,`tunnel destination ${z}`)));
    H.push(NVD('GRE',`Med ${E1} in ${E2} vzpostavi tunel **GRE** (${tu})`,`Izvor in cilj naj bosta ${pub?'naslova Loopback1 (dosegljiva prek BGP)':'javna naslova proti ponudniku'}.`));
    if(h('ipsec')){const N={pr:p.pick(['PROP','IKE-PROP']),pol:p.pick(['POL','IKE-POL']),kr:p.pick(['KR','IKE-KR']),pf:p.pick(['PROF','IKE-PROF']),ts:p.pick(['TS','TSET']),ip:p.pick(['IPSEC','IPSEC-PROF']),key:p.pick(['Skills@2027','VpnKljuc!27','Tunel#2027'])};
      [[E1,d2s],[E2,d1s]].forEach(([d,z])=>{add(d,'IKEv2 na '+d,`Na ${d} ustvari IKEv2 proposal, politiko, keyring in profil po tabeli. Keyring ima peer DRUGI z naslovom, ki je cilj tunela, in skupnim ključem; profil ujema ta naslov (maska /32) in obe strani overja s PSK.`,pis(d)
          .o('ikev2-proposal',`Ustvari proposal ${N.pr}.`,`crypto ikev2 proposal ${N.pr}`).s('Šifriranje aes-cbc-256.','encryption aes-cbc-256').s('Integriteta sha256.','integrity sha256').s('DH skupina 14.','group 14')
          .o('ikev2-policy',`Ustvari politiko ${N.pol}.`,`crypto ikev2 policy ${N.pol}`).s(`Uporabi proposal ${N.pr}.`,`proposal ${N.pr}`)
          .o('ikev2-keyring',`Ustvari keyring ${N.kr}.`,`crypto ikev2 keyring ${N.kr}`).o('ikev2-keyring-peer','Dodaj peer DRUGI.','peer DRUGI').s(`Naslov ${z}.`,`address ${z}`).s(`Ključ ${N.key}.`,`pre-shared-key ${N.key}`)
          .o('ikev2-profile',`Ustvari profil ${N.pf}.`,`crypto ikev2 profile ${N.pf}`).s(`Ujemaj ${z}/32.`,`match identity remote address ${z} 255.255.255.255`).s('Oddaljena stran s PSK.','authentication remote pre-share').s('Lokalna stran s PSK.','authentication local pre-share').s(`Keyring ${N.kr}.`,`keyring local ${N.kr}`));
        add(d,'IPsec na '+d,`Na ${d} ustvari transform-set in IPsec profil po tabeli (z IKEv2 profilom) in z njim zaščiti ${tu}.`,pis(d).o('cfg-crypto-trans',`Ustvari transform-set ${N.ts}.`,`crypto ipsec transform-set ${N.ts} esp-aes 256 esp-sha-hmac`).o('!ipsec-profile',`Ustvari IPsec profil ${N.ip}.`,`crypto ipsec profile ${N.ip}`).s(`Uporabi transform-set ${N.ts}.`,`set transform-set ${N.ts}`).s(`Uporabi IKEv2 profil ${N.pf}.`,`set ikev2-profile ${N.pf}`).if(tu).s(`Zaščiti tunel s profilom ${N.ip}.`,`tunnel protection ipsec profile ${N.ip}`))});
      par('IKEv2 proposal',`${N.pr}: aes-cbc-256, sha256, DH 14`);par('Politika / keyring / profil',`${N.pol} / ${N.kr} / ${N.pf}`);par('Transform-set',`${N.ts}: esp-aes 256, esp-sha-hmac`);par('IPsec profil, ključ',`${N.ip}, ${N.key}`);
      H.push(NVD('IPSEC',`Promet v tunelu ${tu} zaščiti s tehnologijo **IKEv2/IPsec**`,'Algoritme, imena in skupni ključ (PSK) vzemi iz tabele.','Peer DRUGI je cilj tunela.'))}}
  if(wan==='static'){const o=pis(E2);HL.forEach(n=>o.s(`Pot do ${n.cidr} prek ${t1}.`,`ip route ${n.addr} ${n.mask} ${t1}`));add(E1,'Pot do podružnice',`Na ${E1} nastavi statično pot do LAN-a podružnice čez tunel (naslednji skok je druga stran tunela).`,pis(E1).s(`Pot do ${lb.cidr} prek ${t2}.`,`ip route ${lb.addr} ${lb.mask} ${t2}`));add(E2,'Pot do centrale',`Na ${E2} nastavi statično pot do ${HL.length>1?'vsakega omrežja':'LAN-a'} centrale čez tunel.`,o);H.push(NVD('STAT','Med lokacijama nastavi **statične poti** čez tunel do vseh omrežij LAN'))}
  // 8) EIGRP in redistribucija
  if(eig){const nm=p.pick(['WAN','PODJETJE','SKILLS']),rs=(routed&&!ospf)||(isp&&!e2i);
    [[E1,[[wn,t1],...(core||L2?[]:HL.map(n=>[n,gw(n)]))],eL[0]],[E2,[[wn,t2],[lb,gw(lb)]],fL]].forEach(([d,N,pas])=>{const o=pis(d);if(named)o.o('router',`Zaženi EIGRP z imenom ${nm}.`,`router eigrp ${nm}`).o('router-af',`Odpri address-family IPv4 z AS ${as}.`,`address-family ipv4 unicast autonomous-system ${as}`);else o.o('router',`Zaženi EIGRP AS ${as}.`,`router eigrp ${as}`);
      o.s(`Nastavi router-id ${LO[d]}.`,`eigrp router-id ${LO[d]}`);if(!named)o.s('Izklopi samodejno povzemanje.','no auto-summary');N.forEach(([n,i])=>o.s(`Oglašuj ${n.cidr}.`,[`network ${n.addr} ${n.wild}`,`network ${i} 0.0.0.0`]));o.s(`Oglašuj Loopback0 ${LO[d]}/32.`,`network ${LO[d]} 0.0.0.0`);
      if(pas){if(named)o.o('router-af-interface',`Odpri nastavitve ${SH(pas)}.`,`af-interface ${pas}`).s('Nastavi ga kot pasivnega.','passive-interface');else o.s(`${SH(pas)} naj bo pasiven.`,`passive-interface ${pas}`)}
      add(d,'EIGRP na '+d,`Na ${d} zaženi ${named?`imenovani EIGRP ${nm} za IPv4 in AS ${as}`:`klasični EIGRP z AS ${as} brez samodejnega povzemanja`}, router-id = Loopback0. Z nadomestnimi maskami oglašuj ${tun?'omrežje tunela':`povezavo ${E1}–${E2}`}${pas?', LAN':''} in Loopback0.${pas?' Proti LAN naj ne gredo EIGRP paketi.':''}${tun?' Javnih omrežij ne oglašuj.':''}`,o)});
    if(ospf||rs){const o=pis(E1).o('router',`Odpri EIGRP AS ${as}.`,`router eigrp ${as}`);if(ospf)o.s(`Uvozi OSPF ${pid} z metriko ${met}.`,`redistribute ospf ${pid} metric ${met}`);if(rs)o.s(`Uvozi statične poti z metriko ${met}.`,`redistribute static metric ${met}`);if(ospf)o.o('router',`Odpri OSPF ${pid}.`,`router ospf ${pid}`).s(`Uvozi EIGRP ${as} s podomrežji.`,`redistribute eigrp ${as} subnets`);
      const kaj=in_([ospf?`poti OSPF ${pid}`:'',rs?'statične poti':''].filter(Boolean));add(E1,'Redistribucija na '+E1,`Na ${E1} v EIGRP uvozi ${kaj} z metriko ${met} (pasovna širina, zakasnitev, zanesljivost, obremenitev, MTU)${ospf?`, v OSPF pa vse poti EIGRP ${as} skupaj s podomrežji`:''}.`,o);
      H.push(NVD('RED',`Na ${E1} izvedi **redistribucijo**`,`V EIGRP uvozi ${kaj} (metrika ${met}).`,ospf&&`V OSPF uvozi EIGRP ${as} s podomrežji.`))}
    H.push(NVD('EIGRP',`Zagotovi izmenjavo usmerjevalnih poti s protokolom **EIGRP** med ${E1} in ${E2} ${tun?'čez tunel':'na zakupljeni povezavi'}`,named?`Uporabi imenovani način: proces ${nm}, AS ${as}.`:`Uporabi klasični način: AS ${as}, brez samodejnega povzemanja.`,'Router-id naj bo Loopback0.',`Oglašuj tudi Loopback0${core?'':', LAN'} in LAN podružnice, LAN-i naj bodo pasivni.`))}
  // 9) IPv6 (dvojni sklad): povezave centrale, prvi LAN, povezava med lokacijama in LAN podružnice
  if(v6){const s6=p.pick(['1','a','10','acad','cafe',String(p.int(2,99))]),pf=y=>`2001:db8:${s6}:${y}::`,q=k=>pf('1'+(k+1)),la6=pf('a'),lb6=pf('b'),wf=pf('f'),W=tun||dir,o3=ospf&&!eig&&(!W||wan==='ospf'),I={},ad=(d,i,a)=>{(I[d]=I[d]||[]).push([i,a]);row(d,SH(i),a+'/64','IPv6')},u0=l3?V.indexOf(U[0]):0;
    if(routed)C.forEach((d,k)=>{ad(E1,eC[k],q(k)+'1');ad(d,cU[k],q(k)+'2')});if(core)C.forEach((d,k)=>{if(!raz||!k)ad(d,cL(k)[u0],la6+(k+1))});else if(eL.length)ad(E1,eL[0],la6+'1');if(W){ad(E1,wI1,wf+'1');ad(E2,wI2,wf+'2');ad(E2,fL,lb6+'1')}
    Object.keys(I).forEach(d=>{const o=pis(d).s('Vklopi IPv6 usmerjanje.','ipv6 unicast-routing');if(o3)o.o('rtr',`Zaženi OSPFv3 proces ${pid}.`,`ipv6 router ospf ${pid}`).s(`Nastavi router-id ${LO[d]}.`,`router-id ${LO[d]}`);
      I[d].forEach(([i,a])=>{o.if(i).s(`Nastavi ${a}/64.`,`ipv6 address ${a}/64`);if(o3){o.s(`Vključi vmesnik v OSPFv3 ${pid}, area 0.`,`ipv6 ospf ${pid} area 0`);if((d===E1&&eC.includes(i))||(C.includes(d)&&cU.includes(i)&&i===cU[C.indexOf(d)]))o.s('Uporabi BFD za OSPFv3.','ipv6 ospf bfd')}});
      add(d,'IPv6 na '+d,`Na ${d} vklopi IPv6 usmerjanje in nastavi naslove IPv6 iz tabele naslovov (skrajšan zapis).${o3?` Zaženi OSPFv3 proces ${pid} z router-id Loopback0, vse te vmesnike vključi v area 0 in na povezavah znotraj centrale uporabi BFD.`:''}`,o)});
    if(!o3){const o=pis(E1);if(core)C.forEach((_,k)=>{if(!raz||!k)o.s(`Pot do ${la6}/64 prek ${q(k)}2.`,`ipv6 route ${la6}/64 ${q(k)}2`)});if(W)o.s(`Pot do ${lb6}/64 prek ${wf}2.`,`ipv6 route ${lb6}/64 ${wf}2`);
      add(E1,'Poti IPv6 na '+E1,`Na ${E1} nastavi statične poti IPv6 do ${in_([core?'omrežja IPv6 uporabnikov centrale'+(nc>1&&!raz?' (prek obeh prehodov)':''):'',W?'LAN-a podružnice':''].filter(Boolean))} (naslov naslednjega skoka).`,o);
      if(routed)C.forEach((d,k)=>add(d,'Privzeta pot IPv6 na '+d,`Na ${d} nastavi privzeto pot IPv6 proti ${E1}.`,pis(d).s(`Privzeta pot prek ${q(k)}1.`,`ipv6 route ::/0 ${q(k)}1`)));if(W)add(E2,'Privzeta pot IPv6 na '+E2,`Na ${E2} nastavi privzeto pot IPv6 proti ${E1}.`,pis(E2).s(`Privzeta pot prek ${wf}1.`,`ipv6 route ::/0 ${wf}1`))}
    H.push(NVD('IPV6','Vklopi **IPv6** in nastavi naslove iz tabele',o3?`Usmerjaj z OSPFv3: proces ${pid}, router-id = Loopback0, area 0, na povezavah centrale BFD.`:`Usmerjaj s statičnimi potmi: na ${E1} do omrežij IPv6, na ostalih napravah privzeta pot proti ${E1}.`))}
  // 10) DHCP
  const dN=l3?U.slice(0,2).map(v=>[v.name.toUpperCase(),v.n,V.indexOf(v)]):HL.map((n,i)=>['LAN'+(i+1),n,i]),rel=dhcp&&routed,dS=routed||!core?E1:C[0];
  if(dhcp){const dns=p.pick(['8.8.8.8','9.9.9.9']),dom=p.pick(['skills.local','podjetje.si','lab.local']),o=pis(dS),ime=dN.length>1?in_(dN.map(x=>x[0])):dN[0][0];dN.forEach(([,n])=>o.s(`Izključi ${n.host(1)} – ${n.host(10)}.`,`ip dhcp excluded-address ${n.host(1)} ${n.host(10)}`));
    dN.forEach(([nm,n])=>o.o('!dhcp-config',`Ustvari bazen ${nm}.`,`ip dhcp pool ${nm}`).s(`Omrežje ${n.cidr}.`,`network ${n.addr} ${n.mask}`).s(`Privzeti prehod ${gw(n)}.`,`default-router ${gw(n)}`).s(`DNS ${dns}.`,`dns-server ${dns}`).s(`Domena ${dom}.`,`domain-name ${dom}`));
    add(dS,'DHCP na '+dS,`Na ${dS} ustvari ${dN.length>1?'bazena':'bazen'} ${ime} (${dN.map(([nm,n])=>l3?`${nm} za VLAN ${V.find(v=>v.n===n).id}`:`${nm} za LAN centrale${dN.length>1?' '+nm.slice(3):''}`).join(', ')}) s prehodom${hsrp?' (navidezni naslov HSRP)':''}, DNS strežnikom in domeno iz tabele. Izključi prvih 10 naslovov vsakega omrežja.`,o);
    if(rel)C.forEach((d,k)=>{const q=pis(d);dN.filter(x=>!raz||x[2]===k).forEach(([, ,i])=>q.if(cL(k)[i]).s(`Posreduj na ${cn[k].host(1)}.`,`ip helper-address ${cn[k].host(1)}`));add(d,'DHCP posredovanje na '+d,`Na ${d} zahteve DHCP uporabnikov posreduj strežniku ${E1} (naslov na skupni povezavi).`,q)});
    par('DHCP',`DNS ${dns}, domena ${dom}`);H.push(NVD('DHCP',`Na ${dS} nastavi strežnik **DHCP** za računalnike`,`Ustvari ${dN.length>1?'bazena':'bazen'} ${ime}, DNS in domeno vzemi iz tabele.`,'Prvih 10 naslovov vsakega omrežja izključi.',rel&&`Na ${in_(C)} zahteve posreduj na ${E1}.`))}
  // 11) NAT
  if(nat){const nm=p.pick(['NAT-LAN','NOTRANJI']),bz=p.pick(['JAVNI','BAZEN']),sp=pub?b1.host(6):`${pb2}.${p.int(130,250)}`,o=pis(E1),I=[...eC,...eL,...(dir&&!e2i?[eD]:[])],Z=[...HL,...(dir&&!e2i?[lb]:[])];
    I.forEach(i=>o.if(i).s('Označi ga kot notranjega.','ip nat inside'));o.if(eI).s('Označi ga kot zunanjega.','ip nat outside');
    add(E1,'Notranji in zunanji vmesniki',`Na ${E1} označi vmesnik proti ponudniku kot zunanji, ${I.length>1?'vmesnike':'vmesnik'} ${I.map(SH).join(', ')} pa kot ${I.length>1?'notranje':'notranji'}.`,o);
    const q=pis(E1).o('std-nacl',`Ustvari standardni ACL ${nm}.`,`ip access-list standard ${nm}`);Z.forEach(n=>q.s(`Dovoli ${n.cidr}.`,`permit ${n.addr} ${n.wild}`));
    if(pub)q.g(`Ustvari bazen ${bz}: ${b1.host(2)} – ${b1.host(5)}.`,`ip nat pool ${bz} ${b1.host(2)} ${b1.host(5)} netmask ${b1.mask}`).g(`PAT z bazenom ${bz}.`,`ip nat inside source list ${nm} pool ${bz} overload`);else q.g(`PAT na naslov ${SH(eI)}.`,`ip nat inside source list ${nm} interface ${eI} overload`);
    q.g(`Statični NAT ${srvIp} ↔ ${sp}.`,`ip nat inside source static ${srvIp} ${sp}`);
    add(E1,'PAT in statični NAT',`Na ${E1} s standardnim imenovanim ACL ${nm} dovoli ${Z.length>1?'vsa notranja omrežja':'LAN centrale'} in ${pub?`promet prevajaj v bazen ${bz} (naslovi iz tabele, maska /29, PAT)`:'promet prevajaj v naslov zunanjega vmesnika (PAT)'}. Strežnik SRV objavi na javnem naslovu iz tabele (statični NAT).`,q);
    if(pub)par('Bazen NAT',`${b1.host(2)} – ${b1.host(5)}`);par('Javni naslov SRV',sp);H.push(NVD('NAT',`${Z.length>1?'Notranjim omrežjem':'LAN-u centrale'} omogoči dostop do interneta s **PAT** na ${E1}`,`${Z.length>1?'Notranja omrežja':'LAN'} določi s standardnim ACL ${nm}.`,`Prevajaj v ${pub?`bazen ${bz} iz javnega bloka, ki ga oglaša BGP`:'naslov zunanjega vmesnika'}.`,'SRV objavi na javnem naslovu iz tabele (statični NAT).'))}
  // 12) ACL na vhodu omrežja, iz katerega pride promet
  if(acl){const ext=p.pick(['FILTER','BLOK-SRV','ZASCITA']),svc=p.pick([['SSH',22,['22']],['HTTP',80,['80','www']],['Telnet',23,['23','telnet']]]),src=e2?lb:l3?U[1].n:HL[1],na=e2?[[E2,fL]]:l3?C.map(d=>[d,'Vlan'+U[1].id]):raz?[[C[1],cL(1)[1]]]:core?C.map((d,k)=>[d,cL(k)[1]]):[[E1,eL[1]]],od=e2?'LAN-u podružnice':l3?`VLAN-u ${U[1].id}`:'omrežju računalnika PC2';
    na.forEach(([d,i])=>add(d,'ACL na '+d,`Na ${d} ${od} prepreči dostop do strežnika SRV prek ${svc[0]} (tcp ${svc[1]}), ves ostali IP promet dovoli. Uporabi razširjen imenovan ACL ${ext} in ga postavi čim bližje izvoru.`,pis(d).o('ext-nacl',`Ustvari razširjen ACL ${ext}.`,`ip access-list extended ${ext}`)
      .s(`Prepovej tcp iz ${src.cidr} do ${srvIp} na vratih ${svc[1]}.`,svc[2].map(x=>`deny tcp ${src.addr} ${src.wild} host ${srvIp} eq ${x}`)).s('Dovoli ves ostali IP promet.','permit ip any any').if(i).s('Uporabi ACL za dohodni promet.',`ip access-group ${ext} in`)));
    H.push(NVD('ACL','Omeji promet s seznamom za nadzor dostopa (**ACL**)',`${od[0].toUpperCase()+od.slice(1)} prepreči dostop do SRV prek ${svc[0]} (tcp ${svc[1]}), ves ostali promet dovoli.`,`Uporabi razširjen ACL ${ext} čim bližje izvoru${na.length>1?', na obeh prehodih':''}.`))}
  // 13) upravljanje
  const mM=edge?E1:C[0],devs=[...(edge?[E1]:[]),...C,...(e2?[E2]:[]),...sws.filter(d=>!C.includes(d))];
  const nt=d=>d===E2?t1:edge?(C.includes(d)?cn[C.indexOf(d)].host(1):routed?cn[0].host(1):''):rg(V[0].n,0);
  if(mg){const st=p.pick([2,3,4]),lv=p.pick(['informational','warnings','notifications']);
    devs.forEach(d=>add(d,'Upravljanje '+d,`Na ${d} ${d===mM?`nastavi NTP strežnik s stratumom iz tabele`:`sinhroniziraj čas z ${mM}${d===E2?` (naslov na ${tun?'tunelu':'skupni povezavi'})`:C.includes(d)&&edge?' (naslov na skupni povezavi)':edge?` (naslov na povezavi proti ${C[0]})`:` (SVI v VLAN-u ${V[0].id})`}`}, pošiljaj syslog na SRV po tabeli in vklopi AAA z lokalno bazo za prijavo in EXEC.`,
      (d===mM?pis(d).s(`NTP strežnik stratum ${st}.`,`ntp master ${st}`):pis(d).s(`NTP strežnik ${nt(d)}.`,`ntp server ${nt(d)}`)).s(`Syslog ${srvIp}.`,`logging host ${srvIp}`).s(`Stopnja ${lv}.`,`logging trap ${lv}`).s('Vklopi AAA.','aaa new-model').s('Prijava z lokalno bazo.','aaa authentication login default local').s('EXEC z lokalno bazo.','aaa authorization exec default local')));
    par('NTP strežnik',`${mM}, stratum ${st}`);par('Syslog',`SRV, stopnja ${lv}`);H.push(NVD('UPR','Zagotovi enotno upravljanje naprav',`Strežnik **NTP** naj bo ${mM} (stratum ${st}), ostale naprave sinhroniziraj z njim.`,`Vse naprave naj pošiljajo **syslog** na SRV (stopnja ${lv}).`,'Na vseh napravah vklopi **AAA** z lokalno bazo.',mgSw.length&&`Na ${in_(mgSw)} nastavi upravljalski naslov v VLAN-u ${mv.id}.`))}
  // 13b) TFTP: kopije na SRV (pri veliko temah samo prvi dve napravi), datoteko ponuja mM
  let tfK=[];
  if(tf){const TF=window.SCEN_LIB.tftpN(p),vm=d=>d===E1?usesLo(d)?'Loopback0':eC[0]||eL[0]:d===E2?fL:C.includes(d)?core==='sw'?'Vlan'+V[0].id:cL(C.indexOf(d))[hl(C.indexOf(d))[0]]:'Vlan'+mv.id,kl=mgSw[mgSw.length-1]||(mM!==C[0]&&C[0])||'',kdo=L2?`omrežju VLAN-a ${V[0].id}`:'omrežju, v katerem je SRV';
    tfK=(ids.length>2?devs.slice(0,2):devs).map(d=>[d,vm(d)]);tfK.forEach(([d,i])=>T.push(TF.kop(d,i,srvIp,'SRV')));T.push(TF.srv(mM,srvN,kdo));if(kl)T.push(TF.pre(kl,nt(kl),mM));
    par('Strežnik TFTP','SRV');par('Datoteka na '+mM,`bootflash:${TF.f}, ACL ${TF.a}`);H.push(...(mgSw.length&&!mg?[NVD('SVI','+',`Na ${in_(mgSw)} nastavi upravljalski naslov v VLAN-u ${mv.id}.`)]:[]),TF.hard('SRV',tfK,mM,kdo,kl))}
  // 14) preverjanje
  const S={},vid=(d,t,c)=>{(S[d]=S[d]||[]).push([t,c])};
  if(L2){if(h('vtpmst')){vid(A1,'stanje VTP','show vtp status');vid(A1,'MST','show spanning-tree mst')}else vid(A1,'povzetek VLAN-ov','show vlan brief');vid(A1,'trunk povezave','show interfaces trunk');if(h('etherchannel'))vid(D1,'povzetek EtherChannel','show etherchannel summary');if(h('stp')&&!mst)vid(D1,'vrh STP','show spanning-tree root');if(h('l2sec')){vid(A1,'DHCP snooping','show ip dhcp snooping');vid(A1,'port security','show port-security')}}
  if(hsrp)vid(C[0],'povzetek HSRP','show standby brief');
  if(ospf){vid(E1,'sosede OSPF','show ip ospf neighbor');vid(E1,'sosede BFD','show bfd neighbors')}if(stb)vid(cA?C[0]:E2,'poti OSPF','show ip route ospf');if(bgp)vid(E1,'povzetek BGP','show ip bgp summary');if(eig)vid(E1,'sosede EIGRP','show ip eigrp neighbors');if(h('ipsec'))vid(E1,'IKEv2 SA','show crypto ikev2 sa');
  if(e2)vid(E2,'usmerjevalno tabelo','show ip route');else if(routed||rt)vid(E1,'usmerjevalno tabelo','show ip route');if(v6)vid(e2&&(tun||dir)?E2:C[0]||E1,'poti IPv6','show ipv6 route');if(dhcp)vid(dS,'najete naslove DHCP','show ip dhcp binding');if(nat)vid(E1,'prevode NAT','show ip nat translations');if(acl)vid(e2?E2:l3||core?C[0]:E1,'ACL','show access-lists');if(mg)vid(devs.find(d=>d!==mM)||mM,'stanje NTP','show ntp status');if(tf)vid(tfK[tfK.length-1][0],'nastavitve arhiva (del konfiguracije, ki se začne z »archive«)','show running-config | section archive');
  devs.filter(d=>S[d]).forEach(d=>{const o=pis(d);S[d].forEach(([t,c])=>o.x(`Prikaži ${t}.`,c));add(d,'Preveri na '+d,`Na ${d} se vrni v privilegirani način in prikaži: ${S[d].map(x=>x[0]).join(', ')}.`,o)});
  /* ---------- slika ---------- */
  const top=isp&&e2,x1=300,x2=640,yE=top?200:90,yC=(edge?yE:-60)+(routed?160:0)||90,yc=edge?(routed?yE+160:yE):90,W=e2||(isp&&!e2)?800:600,N=[],K=[];
  const nd=(id,t,x,y,sub,pos)=>N.push({id,t,x,y,...(sub&&sub.length?{sub}:{}),...(pos?{subPos:pos}:{})}),ln=(a,b,o)=>K.push({a,b,...o}),ls=d=>usesLo(d)?['Lo0',LO[d]+'/32']:[],host=n=>dhcp&&dN.some(x=>x[1]===n)?'DHCP':pc(n);
  if(edge)nd(E1,'r',x1,yE,[...(bgp?['AS '+asA]:[]),...ls(E1)],'l');
  if(e2){nd(E2,'r',x2,yE,[...(bgp?['AS '+asB]:[]),...ls(E2)],'r');nd('PC-B','pc',x2,yE+150,[pc(lb)]);ln(E2,'PC-B',{la:lbl(fL,gw(lb)),mid:lb.cidr})}
  if(isp){if(!e2){nd('ISP','cloud',x2,yE,bgp?['AS '+asI]:[]);ln(E1,'ISP',{la:lbl(eI,ip1),lb:oct(is1),mid:w1.cidr,w:1})}
    else if(e2i){const i1=dvaI?'ISP-1':'ISP',i2=dvaI?'ISP-2':'ISP',aS=a=>bgp?['AS '+a]:[];if(dvaI){nd(i1,'cloud',x1,60,aS(asI),'l');nd(i2,'cloud',x2,60,aS(asJ),'r');ln(i1,i2,{mid:'internet',w:1})}else nd('ISP','cloud',(x1+x2)/2,60,aS(asI),'r');
      ln(E1,i1,{la:lbl(eI,ip1),lb:oct(is1),mid:w1.cidr,w:1});ln(E2,i2,{la:lbl(fI,ip2),lb:oct(is2),mid:w2.cidr,w:1})}
    else{nd('ISP','cloud',x1,60);ln(E1,'ISP',{la:lbl(eI,ip1),lb:oct(is1),mid:w1.cidr,w:1})}}
  if(tun)ln(E1,E2,{la:lbl(tu,t1),lb:lbl(tu,t2),mid:`${tn.cidr} (${h('ipsec')?'GRE/IPsec':'GRE'})`,dash:1});if(dir)ln(E1,E2,{la:lbl(eD,t1),lb:lbl(fD,t2),mid:dn.cidr});
  const xc=nc>1||d2?[x1-120,x1+120]:[x1];
  if(core)C.forEach((d,k)=>{nd(d,core==='sw'?'l3':'r',xc[k],yc,ls(d),k?'r':'l');if(routed)ln(E1,d,{la:lbl(eC[k],cn[k].host(1)),lb:lbl(cU[k],cn[k].host(2)),mid:cn[k].cidr,...(nc>1?(k?{side:-1,ms:1}:{ms:-1}):{})})});
  let yl=yc;
  if(L2){
    if(!core)nd(D1,'sw',xc[0],yc);if(d2&&!C.includes(D2))nd(D2,'sw',xc[1],yc);yl=yc+160;const xa=A2&&!ver?x1-130:x1,xb=ver?x1+260:x1+150;nd(A1,'sw',xa,yl);
    if(d2)ln(D1,D2,{...(dd.length>1?{n:2,la:SH(G10(dd[0]))+'–'+dd[1],lb:SH(G10(dd[0]))+'–'+dd[1],mid:`Po${grp}`}:{la:SH(G10(dd[0])),lb:SH(G10(dd[0])),mid:'trunk'})});
    ln(D1,A1,{la:SH(dA),lb:SH(aU[0]),mid:'trunk',...(d2?{side:1,ms:-1}:{})});if(d2)ln(D2,A1,{la:SH(dA),lb:SH(aU[1]),mid:'trunk'});
    if(A2){nd(A2,'sw',xb,yl);if(ver)ln(A1,A2,{la:SH(aV),lb:SH(aU[0]),mid:'trunk'});else{ln(D1,A2,{la:SH(dB),lb:SH(aU[0]),mid:'trunk'});if(d2)ln(D2,A2,{la:SH(dB),lb:SH(aU[1]),mid:'trunk'})}
      nd('PC3','pc',xb,yl+140,['VLAN '+U[0].id,...(l3?[dhcp&&dN.some(x=>x[1]===U[0].n)?'DHCP':U[0].n.host(gl?12:21)]:[])]);ln(A2,'PC3',{la:SH(G10(ac2))})}
    if(extDhcp){nd('DHCP','srv',xc[0]-(d2?130:170),yc+(d2?70:0),['VLAN '+U[0].id]);ln(D1,'DHCP',{la:SH(dhP)})}
    const A=[...U.slice(0,2).map((v,i)=>['PC'+(i+1),'pc',v]),...(srv&&l3?[['SRV','srv',V[0]]]:[])];A.forEach(([id,t,v],i)=>{nd(id,t,xa+(i-(A.length-1)/2)*(A2?120:A.length===3?215:160),yl+140,['VLAN '+v.id,...(l3?[t==='srv'?srvIp:host(v.n)]:[])]);ln(A1,id,{la:SH(G10(ac+i)),...(A.length===3&&i===1?{side:-1}:{})})})}
  else{ // LAN-i centrale; navadno stikalo SW samo, kjer je na istem LAN-u več naprav
    const sw=srv||hsrp,yh=yc+150,xs=two?(nc>1?xc:[x1-110,x1+110]):[x1],lastnik=i=>raz?[C[i]]:core?C:[E1],pi=(k,i)=>core?cL(k)[i]:eL[i];
    HL.forEach((n,i)=>{const id=two?'PC'+(i+1):'PC-A',W0=lastnik(i),kk=d=>core?C.indexOf(d):0,S=hsrp&&two?'SW-'+(i+1):'SW',s1=srv&&!i;
      if(hsrp||s1){nd(S,'sw',xs[i],yh);W0.forEach((d,q)=>ln(d,S,{la:lbl(pi(kk(d),i),rg(n,kk(d))),...(q===0?{mid:n.cidr}:{})}));nd(id,'pc',s1?xs[i]-(two?90:80):xs[i],yh+130,[host(n)]);ln(S,id,{});if(s1){nd('SRV','srv',xs[i]+(two?60:80),yh+130,[srvIp]);ln(S,'SRV',{})}}
      else{nd(id,'pc',xs[i],yh,[host(n)]);ln(W0[0],id,{la:lbl(pi(kk(W0[0]),i),rg(n,0)),mid:n.cidr})}})}
  const hh=Math.max(...N.map(n=>n.y))+75,topo={w:Math.max(W,...N.map(n=>n.x+90)),h:hh,razp:1,nodes:N,links:K};
  // tabele: VLAN-i (z omrežji) in podatki; naslovi, ki jih na sliki ni, v topo.tab
  const VT=V.length?[['VLAN','Ime',...(l3?['Omrežje',hsrp?'Navidezni prehod':'Prehod']:[]),...(h('stp')&&!mst?['Vrh STP']:[]),...(hsrp?['HSRP aktiven']:[])],...V.map((v,i)=>[String(v.id),v.name,...(l3?[v.n.cidr,gw(v.n)]:[]),...(h('stp')&&!mst?[prvi(i)?D1:D2]:[]),...(hsrp?[prvi(i)?D1:D2]:[])]),...(nv?[[String(nv),'NATIVE',...(l3?['–','–']:[]),...(h('stp')&&!mst?['–']:[]),...(hsrp?['–']:[])]]:[])]:null,PT=P2.length?[['Podatki','Vrednost'],...P2]:null;
  if(VT)topo.legend=VT;if(PT){if(VT)topo.legends=[PT];else topo.legend=PT}
  if(Object.keys(tab).length)topo.tab=Object.entries(tab).map(([dev,rows])=>({dev,rows}));
  const note=[p.addr?'':'Naslovi vmesnikov so že nastavljeni.',bgp?dvaI?'Ponudnika sta že nastavljena in po BGP pošiljata privzeto pot.':'Ponudnik je že nastavljen in po BGP pošilja privzeto pot.':'',v6?'Naslove IPv6 piši v skrajšani obliki z malimi črkami.':''].filter(Boolean).join(' ');
  return{topo,tasks:T,hard:H.join('\n'),...(note?{note}:{}),...(bgp?{bgpNets:['0.0.0.0/0']}:{}),...(PRE.length?{pre:PRE}:{}),...(eig&&HL.length>1&&!range?{pov:{d:E1,n:sum}}:{})}} // pov: povzetek centrale, ki ga E1 pošilja sosedom EIGRP (data-dopol.js)

window.SCEN_MIX=L=>{const S=window.SCENS,ids=S.filter(s=>L.includes(s.id)).map(s=>s.id);if(ids.length<2)return S.find(s=>s.id===ids[0]);
  return{id:ids.join('+'),ids,name:ids.map(i=>IME[i]).join(' + '),desc:'Ena topologija, v kateri se izbrane teme povežejo.',gen:p=>splet(ids,p)}};
// scenarij po id-ju; »bgp+gre« je splet tem
window.SCEN_ID=id=>{const L=String(id||'').split('+'),S=window.SCENS;return L.every(x=>S.some(s=>s.id===x))?window.SCEN_MIX(L):undefined};
window.SCEN_IME=IME;
})();
