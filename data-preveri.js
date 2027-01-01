/* Naloga »Preveri« na koncu vaj: po nastavitvi še prikaži stanje s show.
   KARTICE: id kartice → ukaz (IF = zadnji vmesnik kartice, IF1 = prvi vmesnik iz range). Kartica dobi zadnji korak »do show …« in stavek v navodilu.
   Vaje brez show (tudi naprave Konfiguracije 2027) dobijo ukaze iz svojega seznama verify kot zadnje korake (sekcija »Preveri«).
   Nova kartica potrebuje vnos tukaj ali svoj korak show; izpis se mora s konfiguracijo kartice spremeniti (test preveri.test.js). */
(function(){
const kr=i=>i.replace('GigabitEthernet','Gi');
const OPIS=[
 [/^show running-config \| section (.+)$/,m=>`Prikaži del tekoče konfiguracije, ki se začne z »${m[1]}«.`],
 [/^show running-config \| include (.+)$/,m=>`Prikaži samo vrstice tekoče konfiguracije, v katerih je »${m[1]}«.`],
 [/^show running-config interface (\S+)$/,m=>`Prikaži tekočo konfiguracijo vmesnika ${kr(m[1])}.`],
 [/^show derived-config interface (\S+)$/,m=>`Prikaži končno konfiguracijo vmesnika ${kr(m[1])}, skupaj s predlogo (derived-config).`],
 [/^show running-config$/,()=>'Prikaži tekočo konfiguracijo.'],
 [/^show interfaces (\S+) switchport$/,m=>`Prikaži nastavitve stikalnih vrat ${kr(m[1])} (switchport).`],
 [/^show interfaces trunk$/,()=>'Prikaži trunk povezave.'],[/^show interfaces status$/,()=>'Prikaži stanje vseh vrat stikala.'],
 [/^show interfaces ([Tt]unnel) ?(\d+)$/,m=>`Prikaži stanje vmesnika Tunnel${m[2]}.`],
 [/^show ip interface brief$/,()=>'Prikaži kratek pregled vmesnikov z naslovi IPv4.'],[/^show ipv6 interface brief$/,()=>'Prikaži kratek pregled vmesnikov z naslovi IPv6.'],
 [/^show ip interface (\S+)$/,m=>`Prikaži nastavitve IPv4 vmesnika ${kr(m[1])}.`],
 [/^show ip ospf interface brief$/,()=>'Prikaži kratek pregled vmesnikov v OSPF.'],[/^show ip ospf interface (\S+)$/,m=>`Prikaži nastavitve OSPF na vmesniku ${kr(m[1])}.`],
 [/^show port-security interface (\S+)$/,m=>`Prikaži port security na vratih ${kr(m[1])}.`],
 ...Object.entries({
 'show crypto key mypubkey rsa':'Prikaži ključe RSA naprave.','show ip ssh':'Prikaži različico in nastavitve SSH.','show logging':'Prikaži dnevnik sporočil.','show clock detail':'Prikaži uro in njen vir (podrobno).','show users':'Prikaži prijavljene uporabnike.',
 'show vtp status':'Prikaži stanje VTP.','show vlan brief':'Prikaži kratek seznam VLAN-ov in njihovih vrat.','show vlans':'Prikaži VLAN-e na podvmesnikih.','show etherchannel summary':'Prikaži povzetek združenih povezav (EtherChannel).',
 'show spanning-tree mst':'Prikaži stanje vseh instanc MST.','show spanning-tree mst configuration':'Prikaži nastavitve regije MST.','show spanning-tree summary':'Prikaži povzetek vpetega drevesa.',
 'show standby brief':'Prikaži kratek pregled HSRP.','show standby':'Prikaži podrobno stanje HSRP.','show vrrp brief':'Prikaži kratek pregled VRRP.',
 'show ip route':'Prikaži usmerjevalno tabelo.','show ip route static':'Prikaži statične poti.','show ip route ospf':'Prikaži poti OSPF.','show ip route eigrp':'Prikaži poti EIGRP.','show ipv6 route':'Prikaži usmerjevalno tabelo IPv6.',
 'show ip ospf neighbor':'Prikaži OSPF sosede.','show ip protocols':'Prikaži nastavitve usmerjevalnih protokolov.','show key chain':'Prikaži verige ključev.','show bfd neighbors':'Prikaži BFD sosede.',
 'show ip eigrp neighbors':'Prikaži EIGRP sosede.','show ip bgp summary':'Prikaži povzetek BGP sosedov.','show ip nat statistics':'Prikaži statistiko NAT (vmesniki inside in outside, pravila).','show ip nat translations':'Prikaži NAT prevode.',
 'show crypto ikev2 proposal':'Prikaži predloge (proposal) IKEv2.','show crypto ikev2 profile':'Prikaži profile IKEv2.','show crypto ikev2 sa':'Prikaži seje (SA) IKEv2.','show crypto ipsec sa':'Prikaži seje (SA) IPsec.',
 'show ip dhcp pool':'Prikaži bazene DHCP.','show ip dhcp binding':'Prikaži izposojene naslove DHCP.','show ip dhcp snooping':'Prikaži stanje DHCP snoopinga.','show errdisable recovery':'Prikaži, za katere vzroke se vrata err-disabled sama vklopijo.',
 'show ip arp inspection':'Prikaži stanje pregledovanja ARP (DAI).','show port-security':'Prikaži povzetek port security.','show ntp associations':'Prikaži NTP strežnike.','show access-lists':'Prikaži vse sezname ACL.','show ip sla statistics':'Prikaži rezultate meritev IP SLA.',
 'show aaa common-criteria policy all':'Prikaži vse politike gesel.','show template':'Prikaži predloge vmesnikov.'}).map(([k,v])=>[k,()=>v])];
const opis=c=>{for(const [k,f] of OPIS){if(typeof k==='string'){if(k===c)return f()}else{const m=c.match(k);if(m)return f(m)}}return null};
const KARTICE={
 cas:'show clock detail',privileg:'show running-config | include privilege',
 ime:'show running-config | include hostname',user:'show crypto key mypubkey rsa',vty:'show ip ssh',con:'show running-config | section line con',motd:'show logging',
 lo0:'show ip interface brief',urgent:'show running-config | section common-criteria',aaa:'show running-config | include aaa',exectime:'show running-config | section line',
 vtp:'show vtp status',vtpprim:'show vtp status',vtpcli:'show vtp status',vlan:'show vlan brief',access:'show vlan brief',trunk:'show interfaces trunk',
 po10:'show etherchannel summary',potrunk:'show interfaces trunk',mst:'show spanning-tree mst configuration',voice:'show interfaces IF switchport',
 loopguard:'show spanning-tree summary',iprouting:'show running-config | include routing',svi:'show ip interface brief',svi6:'show ipv6 interface brief',
 ra:'show running-config interface IF',hsrp:'show standby brief',vrrp:'show vrrp brief',routed:'show ip interface brief',linkvlan:'show vlan brief',
 linksvi:'show ip interface brief',hqlink:'show ip interface brief',wanip:'show ip interface brief',hsrptrack:'show standby',ospfif:'show ip ospf interface brief',
 ospfproc:'show ip protocols',ospflo:'show ip ospf interface brief',ospfkey:'show key chain',bfd:'show bfd neighbors',bfdvsi:'show bfd neighbors',
 default:'show ip route static',bgp:'show ip bgp summary',eigrp:'show ip eigrp neighbors',eigrppas:'show running-config | section router eigrp',bw:'show interfaces IF',
 redist:'show ip route',summary:'show ip route eigrp',ospfcost:'show ip ospf interface brief',ospfmd5:'show ip ospf interface IF',
 ospfstub:'show running-config | section router ospf',ospfv3:'show running-config interface IF',bgpibgp:'show ip bgp summary',eigrpstub:'show ip protocols',
 variance:'show running-config | section router eigrp',nat:'show ip nat statistics',pat:'show ip nat statistics',gre:'show interfaces IF',
 ikeprop:'show crypto ikev2 proposal',ikekey:'show running-config | section crypto ikev2 keyring',ikeprof:'show crypto ikev2 profile',ipsec:'show crypto ipsec sa',
 roas:'show ip interface brief',dhcp:'show ip dhcp pool',pe02:'show ip interface brief',natpool:'show ip nat statistics',edge:'show running-config interface IF1',
 storm:'show running-config | include storm-control',template:'show running-config interface IF1',rootguard:'show running-config interface IF',snoop:'show ip dhcp snooping',
 snoop82:'show ip dhcp snooping',snooprate:'show errdisable recovery',dai:'show ip arp inspection',relay:'show ip interface Vlan110',relayvrata:'show ip interface IF',relaypod:'show ip interface IF',pol3:'show etherchannel summary',psec:'show port-security interface IF',
 ntpmaster:'show ntp associations',vtyacl:'show access-lists',psticky:'show port-security interface IF',errbpdu:'show errdisable recovery',aclseq:'show access-lists',
 syslog:'show logging',snmpv3:'show running-config | include snmp',ntpauth:'show ntp associations',ftpkop:'show running-config | section archive',tftpkop:'show running-config | section archive',
 tftpsrv:'show running-config | include tftp',ipsla:'show ip sla statistics',bgpfilter:'show running-config | section router bgp',
 prijava:'show running-config | include login',storitve:'show running-config | include http',natvrata:'show ip nat translations',udld:'show running-config interface IF',
 dtp:'show interfaces IF switchport',minlinks:'show running-config interface Port-channel10',span:'show running-config | include monitor',
 pvlan:'show running-config interface IF',hsrptim:'show standby',hsrpv6:'show standby brief',ipv6wan:'show ipv6 route',dhcpv6:'show running-config | section ipv6 dhcp',
 bfdstat:'show bfd neighbors',ospftim:'show ip ospf interface IF',ospfdr:'show running-config interface IF',ospfdef:'show running-config | section router ospf',
 ospfmax:'show running-config | section router ospf',bfdv6:'show bfd neighbors',bfdbgp:'show bfd neighbors',eigrpauth:'show running-config | section router eigrp',
 eigrptim:'show running-config | section router eigrp',bgpvarno:'show running-config | section router bgp',bgplp:'show running-config | section route-map',
 bgpprep:'show running-config | section route-map',dhcprez:'show running-config | section ip dhcp pool',dhcpopt:'show running-config | section ip dhcp pool',
 natmeje:'show running-config | include nat translation',mss:'show ip interface IF',dpd:'show running-config | section crypto ikev2',
 vrf:'show running-config | section vrf',dmvpnhub:'show running-config interface IF',dmvpnbr:'show running-config interface IF',
 pbr:'show running-config | section route-map',qosraz:'show running-config | section class-map',qospol:'show running-config | section policy-map',
 qosobl:'show running-config | section policy-map',qosmeja:'show running-config | section policy-map',ipsg:'show running-config interface IF1',
 raguard:'show running-config interface IF1',izolacija:'show interfaces IF switchport',radius:'show running-config | section radius',
 dot1x:'show running-config interface IF',aclgosti:'show access-lists',acl6:'show running-config | section ipv6 access-list',aclcas:'show access-lists',
 urpf:'show ip interface IF',zbfcone:'show running-config | section zone security',zbfpol:'show running-config | section policy-map',
 rpvst:'show spanning-tree summary',vrata22:'show port-security interface IF1',vrfsvi:'show ip interface brief',dhcpvrf:'show ip dhcp pool',
 zbfpar:'show running-config | section zone-pair',arhiv:'show running-config | section archive',netflow:'show running-config | section flow',
 napospf:'show ip ospf neighbor',napmtu:'show ip ospf neighbor',napbfd:'show bfd neighbors',napnat1:'show interfaces trunk',naptrunk:'show interfaces trunk',
 naperr:'show interfaces status',naphsrp:'show standby brief',napacl:'show access-lists',naptun:'show interfaces IF',napbgp:'show ip bgp summary',
 nappot:'show ip route static',nappat:'show ip nat statistics',napeigrp:'show ip protocols',napssh:'show ip ssh'};
const prvi=s=>[].concat(s[2])[0],jeShow=s=>/^(do )?show /.test(prvi(s));
// kartice in vaje Cisco v vrstnem redu iz Kako deluje (vrstni-red.js); Konfiguracijo 2027 uredi že data-t26.js
window.CARDS.forEach(c=>{const gen=c.gen;c.gen=p=>{const o=gen(p);return{...o,steps:window.VRSTNI.uredi(o.steps)}}});
window.TRACKS.forEach(t=>{if(t.id==='net')t.labs.forEach(l=>{if((l.mode||t.mode)==='ios')l.steps=window.VRSTNI.uredi(l.steps)})});
window.CARDS.forEach(c=>{const u=KARTICE[c.id];if(!u)return;const gen=c.gen;
  c.gen=p=>{const o=gen(p),S=o.steps;if(S.some(jeShow))return o;
    const vm=S.map(s=>(/^interface (?!range)(\S+)/.exec(prvi(s))||[])[1]).filter(Boolean).pop()||'',rg=(S.map(s=>(/^interface range (\S+?)-\d+$/.exec(prvi(s))||[])[1]).filter(Boolean)[0])||vm;
    const q=u.replace('IF1',rg).replace(/\bIF\b/,vm),t=opis(q),poz=S[S.length-1][0],exec=!/\(/.test(poz),konec=/^(end|write)/.test(prvi(S[S.length-1]));
    return{...o,req:o.req.trim()+' Nato '+t[0].toLowerCase()+t.slice(1),steps:[...S,[exec||konec?o.dev+'#':poz,t,exec||konec?q:'do '+q]]}}});
// vaje: ukazi iz verify, ki jih vaja sama ne zahteva
window.TRACKS.forEach(t=>{if(t.mode!=='ios')return;t.labs.forEach(l=>{if(!l.verify||!l.verify.length||l.steps.some(jeShow))return;
  const z=l.steps[l.steps.length-1],d=z[0].replace(/[(#].*$/,''),V=l.verify.filter(c=>/^show /.test(c)&&c!=='show running-config').map(c=>c.replace(/ g(?=\d)/,' GigabitEthernet')),dod=[];
  if(/\(/.test(z[0])&&prvi(z)!=='end')dod.push([z[0],'Vrni se v privilegirani način.','end']);
  V.forEach(c=>dod.push([d+'#',opis(c),c]));if(t.id==='t26')dod.forEach(s=>{s.k='Preveri';s.g=false});l.steps.push(...dod)})});
window.PREVERI={KARTICE,opis};
})();
