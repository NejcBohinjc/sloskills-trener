/* Tabela »Naslovi in vrednosti« ob terminalu (Konfiguracija 2027 → Po napravah, vaje Cisco): sosed, moj naslov, kaj oglašujem, Loopback, AS, ključi …,
   da med vajo ni treba na topologijo. Nič ni napisano na roko: vrednosti so iz ukazov sekcije (izUkazov), vmesniki in sosede naprave iz topologije 2027 (naprava → PREGLED).
   window.NASLOVI = {vred(id vaje, sekcija) → HTML za Windows in Linux (data-vrednosti.js), izUkazov(koraki) → [[oznaka, vrednost]], naprava(id) → {ip:[[vmesnik, naslov, sosed, njegov naslov]], l2:[[vrata, sosed, njegova vrata]]}|null, html(koraki, naprava, naslov)}.
   Test: test/naslovi.test.js (vsak naslov iz ukazov je v tabeli). */
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IP='(\\d+\\.\\d+\\.\\d+\\.\\d+)',vf=i=>{const m=String(i).replace(/^range /,'').match(/^([A-Za-z-]+)\s*(\d.*)$/);if(!m)return i;const k={gigabitethernet:'Gi',tengigabitethernet:'Te',fastethernet:'Fa',loopback:'Lo',tunnel:'Tu',vlan:'Vl','port-channel':'Po',serial:'Se'}[m[1].toLowerCase()];return(k||m[1])+m[2].replace(/GigabitEthernet/gi,'Gi')};
const bit=m=>m.split('.').reduce((a,x)=>a+(+x).toString(2).replace(/0/g,'').length,0);
const maska=(a,m)=>`${a}/${bit(m)}`,wild=(a,w)=>`${a}/${32-bit(w)}`;
// [vzorec ukaza, (zadetek, vmesnik, način) → [oznaka, vrednost] | [[…], …]]; velja prvi, ki se ujema
const P=[
[`^ip address ${IP} ${IP}`,(m,i)=>[vf(i),maska(m[1],m[2])]],
[`^ip address ${IP}`,(m,i)=>[vf(i),m[1]]],
['^ipv6 address (\\S+)',(m,i)=>[vf(i)+' IPv6',m[1]]],
[`^standby (\\d+) (?:ip|ipv6) ([\\da-fA-F.:]+)`,m=>['HSRP '+m[1]+' navidezni',m[2]]],
[`^vrrp (\\d+) (?:ip|address) ${IP}`,m=>['VRRP '+m[1]+' navidezni',m[2]]],
[`^address ${IP} primary`,m=>['Navidezni naslov',m[1]]],
['^standby \\d+ authentication md5 key-string (\\S+)',m=>['Ključ HSRP',m[1]]],
[`^ip helper-address ${IP}`,m=>['Strežnik DHCP',m[1]]],
[`^ip default-gateway ${IP}`,m=>['Prehod',m[1]]],
['^switchport access vlan (\\d+)',(m,i)=>[vf(i),'VLAN '+m[1]]],
['^switchport voice vlan (\\d+)',(m,i)=>[vf(i)+' govor','VLAN '+m[1]]],
['^encapsulation dot1q (\\d+)',(m,i)=>[vf(i),'VLAN '+m[1]]],
['^switchport trunk native vlan (\\d+)',m=>['Native VLAN',m[1]]],
['^switchport trunk allowed vlan (?:add )?(\\S+)',m=>['VLAN-i na trunku',m[1]]],
['^channel-group (\\d+)',(m,i)=>['EtherChannel '+m[1],vf(i)]],
['^ip dhcp snooping vlan (\\S+)',m=>['VLAN-i z DHCP snooping',m[1]]],
['^ip arp inspection vlan (\\S+)',m=>['VLAN-i z ARP inspection',m[1]]],
['^vtp domain (\\S+)',m=>['Domena VTP',m[1]]],['^vtp password (\\S+)',m=>['Geslo VTP',m[1]]],
['^instance (\\d+) vlan (\\S+)',m=>['MST instanca '+m[1],'VLAN '+m[2]]],
['^tunnel source (\\S+)',m=>['Izvor tunela',/^\d/.test(m[1])?m[1]:vf(m[1])]],
[`^tunnel destination ${IP}`,(m,i)=>[vf(i)+' cilj',m[1]]],
['^router bgp (\\d+)',m=>['Moj AS',m[1]]],
['^neighbor (\\S+) remote-as (\\d+)',m=>[['Sosed',m[1]],['AS soseda',m[2]]]],
['^address-family ipv[46].* autonomous-system (\\d+)',m=>['EIGRP AS',m[1]]],
['^router eigrp (\\S+)',m=>[/^\d/.test(m[1])?'EIGRP AS':'Ime EIGRP',m[1]]],
['^router ospf(?:v3)? (\\d+)',m=>['OSPF proces',m[1]]],
['^(?:ip |ipv6 )?ospf (\\d+) area (\\S+)',m=>[['OSPF proces',m[1]],['OSPF area',m[2]]]],
[`^(?:bgp |eigrp )?router-id ${IP}`,m=>['Router-id',m[1]]],
[`^network ${IP} mask ${IP}`,m=>['Oglašuj',maska(m[1],m[2])]],
[`^network ${IP} ${IP} area (\\S+)`,m=>['Oglašuj v area '+m[3],wild(m[1],m[2])]],
[`^network ${IP} ${IP}`,(m,i,n)=>/dhcp/.test(n)?['Omrežje DHCP',maska(m[1],m[2])]:['Oglašuj',wild(m[1],m[2])]],
[`^network ${IP}`,m=>['Oglašuj',m[1]]],
[`^(?:ip )?summary-address (?:eigrp \\d+ )?${IP} ${IP}`,m=>['Povzetek',maska(m[1],m[2])]],
[`^aggregate-address ${IP} ${IP}`,m=>['Povzetek',maska(m[1],m[2])]],
[`^area (\\S+) range ${IP} ${IP}`,m=>['Povzetek za area '+m[1],maska(m[2],m[3])]],
['^redistribute ospf \\d+ metric ([\\d ]+)',m=>['Metrika za EIGRP',m[1].trim()]],
[`^ip route 0\\.0\\.0\\.0 0\\.0\\.0\\.0 (?:\\S+ )??${IP}`,m=>['Privzeta pot čez',m[1]]],
[`^ip route ${IP} ${IP} null0`,m=>['Blok za oglaševanje',maska(m[1],m[2])]],
[`^ip route ${IP} ${IP} (?:\\S+ )??${IP}`,m=>[`Do ${maska(m[1],m[2])}`,'čez '+m[3]]],
[`^ip route ${IP} ${IP} (\\S+)`,m=>[`Do ${maska(m[1],m[2])}`,'čez '+vf(m[3])]],
[`^ip dhcp excluded-address (?:vrf \\S+ )?${IP} ${IP}`,m=>['Izključeno iz DHCP',`${m[1]} – ${m[2]}`]],
['^ip dhcp pool (\\S+)',m=>['Bazen DHCP',m[1]]],
[`^default-router ${IP}`,m=>['Prehod za odjemalce',m[1]]],['^dns-server ([\\d. ]+)',m=>m[1].trim().split(' ').map(a=>['Strežnik DNS',a])],
[`^ip name-server ${IP}`,m=>['Strežnik DNS',m[1]]],
[`^ip nat pool \\S+ ${IP} ${IP}`,m=>['Javni naslovi za NAT',`${m[1]} – ${m[2]}`]],
[`^ip nat inside source static (?:tcp |udp )?${IP}(?: \\d+)? ${IP}`,m=>[['Notranji naslov',m[1]],['Javni naslov',m[2]]]],
[`^ip nat (inside|outside)$`,(m,i)=>[m[1]==='inside'?'Notranji vmesnik':'Zunanji vmesnik',vf(i)]],
['^ip access-list (?:standard|extended) (\\S+)',m=>['Ime ACL',m[1]]],
[`^(?:\\d+ )?permit ${IP} (0\\.\\d+\\.\\d+\\.\\d+)$`,m=>['Dovoljeno omrežje',wild(m[1],m[2])]],
[`^(?:\\d+ )?deny ${IP} (0\\.\\d+\\.\\d+\\.\\d+)$`,m=>['Prepovedano omrežje',wild(m[1],m[2])]],
[`^(?:\\d+ )?(permit|deny) \\S+ (.*\\d+\\.\\d+\\.\\d+\\.\\d+.*)`,m=>[...m[2].matchAll(new RegExp(IP+' (0\\.\\d+\\.\\d+\\.\\d+)','g'))].map(z=>['Omrežje v ACL',wild(z[1],z[2])]).concat([...m[2].matchAll(new RegExp('host '+IP,'g'))].map(z=>['Naprava v ACL',z[1]]))],
[`^ntp server ${IP}( prefer)?`,m=>[m[2]?'Prednostni NTP':'NTP strežnik',m[1]]],[`^ntp peer ${IP}`,m=>['NTP par',m[1]]],
[`^logging (?:host )?${IP}`,m=>['Strežnik za dnevnike',m[1]]],
[`^snmp-server host ${IP}`,m=>['Strežnik SNMP',m[1]]],
['^ip domain[- ]name (\\S+)',m=>['Domena',m[1]]],
['^enable secret (\\S+)',m=>['Enable geslo',m[1]]],
['^username (\\S+) .*secret (\\S+)',m=>[['Uporabnik',m[1]],['Njegovo geslo',m[2]]]],
['^key-string (\\S+)',m=>['Ključ',m[1]]],['^key chain (\\S+)',m=>['Key chain',m[1]]],
['^crypto ikev2 proposal (\\S+)',m=>['Proposal',m[1]]],['^encryption (\\S+)',m=>['Šifriranje',m[1]]],['^integrity (\\S+)',m=>['Integriteta',m[1]]],['^group (\\d+)',m=>['DH skupina',m[1]]],
['^crypto ikev2 policy (\\S+)',m=>['Politika',m[1]]],['^crypto ikev2 keyring (\\S+)',m=>['Keyring',m[1]]],['^pre-shared-key (?:\\d )?(\\S+)$',m=>['Skupni ključ (PSK)',m[1]]],
['^crypto ikev2 profile (\\S+)',m=>['Profil IKEv2',m[1]]],['^crypto ipsec transform-set (\\S+)',m=>['Transform-set',m[1]]],['^crypto ipsec profile (\\S+)',m=>['Profil IPsec',m[1]]]
].map(([r,f])=>[new RegExp(r,'i'),f]);
const VSE=/^(0\.0\.0\.0|255\.)/,jeW=/^0\.\d+\.\d+\.\d+$/;
// naslovi v ukazu, ki jih je treba poznati (brez mask, »vsi naslovi« in daljših števil OID)
const nasl=u=>(u.match(/(?<![\d.])\d+(?:\.\d+){3}(?!\.?\d)/g)||[]).filter(a=>!VSE.test(a)&&!jeW.test(a));
/* koraki = [[poziv, naloga, odgovor|[odgovori]], …] */
function izUkazov(K){
  const R=[],V=new Map();let vm='',nac='',vl=null;
  const dod=(a,b)=>{if(!b)return;const k=a+'|'+b;if(V.has(k))return;V.set(k,1);R.push([a,b])};
  K.forEach(s=>{const u=[].concat(s[2])[0].trim();let m;
    if(/^(do )?show |^ping |^traceroute /i.test(u))return;
    if(m=u.match(/^interface (.+)/i)){vm=m[1];nac='if';return}
    if(m=u.match(/^af-interface (.+)/i)){vm=m[1];return}
    if(m=u.match(/^vlan (\d+)$/i)){vl=m[1];nac='vlan';return}
    if(nac==='vlan'&&(m=u.match(/^name (\S+)/i))){dod('VLAN '+vl,m[1]);return}
    if(/^(router|ip dhcp pool|crypto|ip access-list|address-family|key chain)/i.test(u))nac=u.toLowerCase();
    for(const[r,f]of P){const z=u.match(r);if(!z)continue;const x=f(z,vm,nac);if(!x.length)break;(Array.isArray(x[0])?x:[x]).forEach(([a,b])=>dod(a,b));break}
    // naslov, ki ga vzorci ne poznajo, ne sme manjkati
    nasl(u).forEach(a=>{if(!R.some(x=>(x[0]+' '+x[1]).includes(a)))dod('Naslov v nalogi',a)})});
  // pot na Null0 je samo pomoč za BGP: isti blok se oglašuje
  const b=R.find(x=>x[0]==='Blok za oglaševanje'),o=b&&R.find(x=>x[0]==='Oglašuj'&&x[1]===b[1]);if(o){o[0]='Oglašuj (javni blok)';R.splice(R.indexOf(b),1)}
  return R}
// čigav je naslov (topologija 2027): »203.0.113.1 (RTR-ISP)«
const KI=new Map();
function cigav(a,d){if(!KI.size){const N=window.PREGLED.osnova();Object.values(N.K).forEach(k=>(k.ip||[]).forEach(x=>KI.set(x[1],k.id)));Object.keys(N.D).forEach(q=>N.D[q].ifs.forEach(i=>{if(i.ip)KI.set(i.ip,q)}))}const x=KI.get(a);return x&&x!==d?`${a} (${x})`:a}
/* vmesniki naprave in kdo je na drugi strani (topologija 2027) */
const NP=new Map();
function naprava(d){
  if(NP.has(d))return NP.get(d);const N=window.PREGLED.osnova();if(!N.D[d]){NP.set(d,null);return null}
  const L=window.PREGLED.topo().links.filter(l=>l.a===d||l.b===d),s=l=>l.a===d?{x:l.x,la:l.la,ip:l.ia,o:l.b,olab:l.lb,oip:l.ib}:{x:l.y,la:l.lb,ip:l.ib,o:l.a,olab:l.la,oip:l.ia},red=n=>/^Loop/.test(n)?0:/^Tun/.test(n)?3:/^Vlan/.test(n)?1:2;
  const ip=[...N.D[d].ifs.values()].filter(i=>i.ip).sort((a,b)=>red(a.n)-red(b.n)||a.n.localeCompare(b.n,'en',{numeric:true})).map(i=>{const l=L.map(s).find(z=>z.ip===i.ip);return[vf(i.n),i.ip+'/'+i.l,l?l.o:'',l?l.oip:'']});
  const l2=L.map(s).filter(z=>!z.ip).map(z=>[z.la,z.o,/^PC/.test(z.o)?'':z.olab]);const r={ip,l2};NP.set(d,r);return r}
const kv=R=>`<table class="nav1"><tbody>${R.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
// koraki sekcije, naprava 2027 (ali null), ime sekcije → HTML; '' = ni česa pokazati
function html(K,d,ime){
  const D=d&&naprava(d),R=izUkazov(K).filter(([a,b])=>!D||!D.ip.some(x=>x[0]===a&&x[1]===b)).map(([a,b])=>[a,D?cigav(b,d):b]);let h='';
  if(R.length)h+=`<h3>${esc(ime)}</h3>${kv(R)}`;
  if(D&&D.ip.length)h+=`<h3>Vmesniki ${esc(d)}</h3><table class="nav2t"><thead><tr><th>Vmesnik</th><th>Moj naslov</th><th>Sosed</th></tr></thead><tbody>${D.ip.map(([a,b,c,e])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${c?`<span>${esc(c)}</span>${esc(e)}`:''}</td></tr>`).join('')}</tbody></table>`;
  if(D&&D.l2.length)h+=`<h3>Povezave ${esc(d)}</h3><table class="nav2t"><thead><tr><th>Moja vrata</th><th>Sosed</th><th>Njegova vrata</th></tr></thead><tbody>${D.l2.map(r=>`<tr>${r.map((x,i)=>`<td>${i===1?`<span>${esc(x)}</span>`:esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return h}
// vaje Windows in Linux: pripravljene vrednosti (data-vrednosti.js); sek = ime trenutne sekcije ali undefined
function vred(id,sek){const X=(window.VREDNOSTI||{})[id];if(!X)return'';const R=X.v.concat(sek&&X.s&&X.s[sek]||[]);
  return(R.length?`<h3>${esc(sek||'Vrednosti v tej vaji')}</h3>${kv(R)}`:'')+(X.d.length?`<h3>Naprave</h3>${kv(X.d.map(d=>[d,window.VR_NAPRAVE[d]]))}`:'')}
window.NASLOVI={vred,izUkazov,naprava,html,nasl};
})();
