/* Navodila naloge kot besedilo (.txt), ki se prenese zraven topologije za Packet Tracer (.pkt). Rešitve (ukazov) v datoteki ni.
   NAVTXT.glava(H, out) → uvodni stavki naloge (tudi za navodila na zaslonu, app.js navHtml)
   NAVTXT.scen(sc, out, osn, X, {ime, prazno, gostje}) naloga scenarija; NAVTXT.kopija(sc, out, osn, {prazno, gostje}) → {txt, html} za odložišče (gumb »Kopiraj navodilo«); NAVTXT.nal27(X, {ime}) naloga 2027; NAVTXT.slika(naslov, uvod, T, X, {ime, koraki}) samo omrežje
   X = nastavitve izvoza po PKT.iz: X.vrata (vrata, ki so v PT drugačna), X.izpusceno (česa PT ne podpira). NAVTXT.dat(besedilo) → vsebina datoteke (UTF-8 z BOM in CRLF za Beležnico) */
(function(){
let SIR=92; // širina vrstice v datoteki; pri kopiranju vrstic ne prelamlja
const rim=['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv'],crka=i=>(i>25?String.fromCharCode(96+Math.floor(i/26)):'')+String.fromCharCode(97+i%26);
const cist=t=>String(t==null?'':t).replace(/\[\[(.+?)\]\]/g,'$1').replace(/\*\*(.+?)\*\*/g,'$1');
// odstavek z oznako spredaj, prelomljen na širino SIR
function odst(t,oz='',zam=0){const p=' '.repeat(zam),n=' '.repeat(zam+oz.length),L=[];let v=p+oz,prazna=true;cist(t).split(/\s+/).filter(Boolean).forEach(b=>{if(!prazna&&v.length+1+b.length>SIR){L.push(v);v=n;prazna=true}v+=(prazna?'':' ')+b;prazna=false});return L.concat(v.trimEnd())}
function tabela(R,zam=0){const S=R[0].map((_,i)=>Math.max(...R.map(r=>cist(r[i]).length))),v=r=>' '.repeat(zam)+r.map((c,i)=>cist(c).padEnd(S[i])).join('   ').trimEnd();return[v(R[0]),' '.repeat(zam)+S.map(n=>'-'.repeat(n)).join('   '),...R.slice(1).map(v)]}
const nas=t=>['',t.toUpperCase(),'='.repeat(t.length)],naprSt=n=>n===1?'napravo':n===2?'napravi':n<5?'naprave':'naprav';
const glava=(H,out)=>{const D=H.devs.map(d=>d.dev),n=out.nn&&window.TOPO_TAB(out.topo).tab.some(t=>D.includes(t.dev)&&t.rows.some(x=>/^(G|Te|Fa|Lo)[\d/]+$/.test(x[0])&&/^\d+\./.test(x[1])));
  return`**Nastavi ${D.length} ${naprSt(D.length)}:** ${D.join(', ')}.${out.topo.nodes.some(q=>/^(r|l3|sw|cloud)$/.test(q.t)&&!D.includes(q.id))?' Ostale naprave na sliki so že nastavljene.':''}${n?' Naslovi IPv4 fizičnih vmesnikov in Loopback0 so že nastavljeni.':''}${H.osn.length?'':' Imena, SSH, gesla in sporočilo dneva so že nastavljeni.'}`};
// naslovi po napravah; naprave z enim naslovom brez imena vmesnika (računalniki, ponudnik) so skupaj
function naslTab(T){const tab=window.TOPO_TAB(T).tab;if(!tab.length)return null;const en=d=>d.rows.every(r=>r[0]==='–'),A=tab.filter(d=>!en(d)),B=tab.filter(en);
  return[['Naprava','Vmesnik','Naslov','Povezan z'],...A.flatMap(d=>d.rows.map((r,i)=>[i?'':d.dev,...r])),...B.flatMap(d=>d.rows.map(r=>[d.dev,...r]))]}
const naslovi=T=>{const N=naslTab(T);return N?[...nas('Naslovi'),...tabela(N)]:[]};
const tabele=T=>[T.legend,...(T.legends||[])].filter(Boolean).flatMap(L=>['',...tabela(L)]);
function razlike(X,op=[]){const L=[...op,...(X&&X.vrata||[]).map(t=>t+'.'),...(X&&X.dod||[]),X&&X.izpusceno&&X.izpusceno.length?'Packet Tracer ne podpira: '+X.izpusceno.join(', ')+'. Tega v datoteki ni in v njem ne moreš vaditi.':''].filter(Boolean);return L.length?[...nas('Packet Tracer'),...L.flatMap(t=>odst(t,'- '))]:[]}
const zacetek=(n,ime)=>[n,'='.repeat(n.length),...(ime?['Topologija: '+ime]:[]),''];
const PT={tftp:'Packet Tracer nima ukazov archive, ip tftp in tftp-server – v PT na strežniku vklopi storitev TFTP in konfiguracijo kopiraj z ukazom copy running-config tftp: (naslov in ime vpišeš, ko vpraša).',
  ftp:'Packet Tracer nima ukazov archive, ip ftp source-interface in EEM – v PT na strežniku vklopi storitev FTP z uporabnikom kopije, na napravi vpiši ip ftp username in ip ftp password ter konfiguracijo kopiraj z ukazom copy running-config ftp: (naslov in ime vpišeš, ko vpraša).',
  ipsec:'Packet Tracer ne podpira IKEv2 – v PT nastavi GRE tunel in poti, IPsec del preskoči (ali uporabi IKEv1: crypto isakmp).',
  vtpmst:'Packet Tracer ne podpira VTP v3 in MST – uporabi vtp version 2 in spanning-tree mode rapid-pvst z vlan … priority.',
  l2sec:'Dynamic ARP Inspection v Packet Tracerju morda ni na voljo – preskoči ga, če ukaz ne obstaja.',
  eigrp:'Packet Tracer nima imenovanega EIGRP (router eigrp IME) – če naloga zahteva imenovanega, uporabi klasični router eigrp AS.',
  vrf:'Packet Tracer ne podpira VRF (vrf definition).',qos:'Packet Tracer politike QoS ne uporabi na vmesniku (service-policy), zato učinka ne vidiš.',zbf:'Packet Tracer podpira samo del požarnega zidu po območjih.',dmvpn:'Packet Tracer ne podpira DMVPN – v njem nastavi navadne tunele GRE od točke do točke.',sla:'Packet Tracer ne podpira IP SLA, track in EEM.',mcast:'Packet Tracer ne podpira usmerjanja multicasta (PIM).',
  utrd:'Packet Tracer pozna samo del ukazov za utrjevanje. Brez CoPP, gesel tipa 9 in izbire algoritmov SSH.',nadzor:'Packet Tracer ne podpira SNMPv3, EEM, NETCONF in RESTCONF.',nac:'Packet Tracer pozna samo osnovni 802.1X, brez MAB in VLAN-a za goste.'};
const uvod=(H,out,o)=>o.prazno?`**Nastavi ${H.devs.length} ${naprSt(H.devs.length)}:** ${H.devs.map(d=>d.dev).join(', ')}. Naprave v datoteki so brez nastavitev, zato najprej vsem vmesnikom nastavi naslove iz tabele in jih vklopi.${o.gostje?' Računalniki naslove že imajo.':' Računalnikom in strežnikom nastavi naslov, masko in privzeti prehod (kjer piše DHCP ali SLAAC, naj naslov dobijo sami).'}`:glava(H,out);
const PRIJAVA='Prijava v naprave: uporabnik netadmin, geslo Skills@2027 (tudi za enable).';
// zahteve naloge; pri prosti izbiri algoritmov so osnovna navodila enaka kot na zaslonu (izbira.js)
function nalH(sc,out,osn){const H=window.SCEN_HARD(sc,out,{osn});if(out.izb&&typeof IZBIRA!=='undefined')H.osn=H.osn.map(t=>IZBIRA.txt(t));return H}
function scen(sc,out,osn,X,o={}){
  const H=nalH(sc,out,osn),tx=t=>window.TAB_TXT(t),L=zacetek('Naloga: '+sc.name,o.ime);
  const G=uvod(H,out,o);
  L.push(...odst(tx(G)));
  // prijava v naprave, ki so že zaščitene
  if(!o.prazno&&!H.osn.length)L.push(...odst(PRIJAVA));
  window.NAVODILA(H).filter(r=>!(o.prazno&&r.k[0]==='NASL'&&!r.L.length)).forEach((r,i)=>{L.push('',`${i+1}. ${r.h}${r.k[0]==='OSN'?' (vse naprave, ki jih nastavljaš)':''}`);r.L.forEach((t,j)=>{L.push(...odst(tx(t.u),crka(j)+'. ',3));t.z.forEach((z,k)=>L.push(...odst(tx(z),(rim[k]||k+1)+'. ',6)))})});
  L.push(...naslovi(out.topo),...tabele(out.topo));if(out.note)L.push('',...odst(tx(out.note)));
  if(!o.kopija)L.push(...razlike(X,sc.id.split('+').map(k=>PT[k]).filter(Boolean)));return L.join('\n')}
// celotno navodilo za odložišče: {txt, html}; vsebina je v obeh enaka
function kopija(sc,out,osn,o={}){const S=SIR;let txt;SIR=Infinity;try{txt=scen(sc,out,osn,null,{...o,kopija:true})}finally{SIR=S}
  const H=nalH(sc,out,osn),e=t=>String(t==null?'':t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),b=t=>e(String(t==null?'':t).replace(/\[\[(.+?)\]\]/g,'$1')).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'),tx=t=>b(window.TAB_TXT(t)),
   tab=R=>`<table><thead><tr>${R[0].map(c=>`<th>${b(c)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map(r=>`<tr>${r.map(c=>`<td>${b(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,N=naslTab(out.topo);
  return{txt,html:`<h2>${e('Naloga: '+sc.name)}</h2><p>${tx(uvod(H,out,o))}</p>${!o.prazno&&!H.osn.length?`<p>${e(PRIJAVA)}</p>`:''}${window.NAVODILA(H).filter(r=>!(o.prazno&&r.k[0]==='NASL'&&!r.L.length)).map((r,i)=>`<h3>${i+1}. ${e(r.h)}${r.k[0]==='OSN'?' (vse naprave, ki jih nastavljaš)':''}</h3><ol type="a">${r.L.map(t=>`<li>${tx(t.u)}${t.z.length?`<ol type="i">${t.z.map(z=>`<li>${tx(z)}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol>`).join('')}${N?`<h3>Naslovi</h3>${tab(N)}`:''}${[out.topo.legend,...(out.topo.legends||[])].filter(Boolean).map(tab).join('<br>')}${out.note?`<p>${tx(out.note)}</p>`:''}`}}
function nal27(X,o={}){const N=window.NALOGA,L=zacetek('Naloga 2027 (vadbeno besedilo, ni uradna naloga)',o.ime);
  L.push(...odst(X.prazno?'Naprave imajo v datoteki samo imena in kable, računalniki pa tudi naslove. Vse ostalo nastavi po navodilih. Ponudnik (RTR-ISP) mora za BGP delovati, zato ga nastavi sam ali pa uporabi datoteko »nastavljena«.':'Naprave v datoteki so že nastavljene po vzorčni rešitvi, razen tega, česar Packet Tracer ne podpira (seznam na koncu). Navodila povedo, kaj konfiguracija dela; za vajo od začetka prenesi datoteko »prazna«.'));
  N.SKLOPI.forEach(s=>{L.push('',`${s.n}. ${s.h}`);if(s.p)L.push(...odst(s.p,'',3));s.t.forEach(t=>{L.push(...odst(`${t.h}: ${t.p}`,t.id.replace(/^\d+/,'')+'. ',3));(t.z||[]).forEach((z,k)=>L.push(...odst(z,(rim[k]||k+1)+'. ',6)))})});
  L.push(...nas('Tabele'));Object.keys(N.TAB).forEach(k=>L.push('',N.TAB[k][0],'',...tabela(N.TAB[k][1])));L.push(...razlike(X));return L.join('\n')}
function slika(naslov,uvod,T,X,o={}){const L=zacetek(naslov,o.ime);uvod.filter(Boolean).forEach(t=>L.push(...odst(t)));if(o.koraki&&o.koraki.length){L.push('','Vrstni red nastavitve');o.koraki.forEach((k,i)=>L.push(...odst(k,`${i+1}. `,3)))}
  L.push(...naslovi(T),...tabele(T),...razlike(X));return L.join('\n')}
window.NAVTXT={glava,scen,kopija,nal27,slika,PT,dat:t=>'\ufeff'+t.replace(/\r?\n/g,'\r\n')+'\r\n'};
})();
