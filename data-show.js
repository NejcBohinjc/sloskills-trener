/* Zavihek »Show« (#show): vadba show ukazov in kviz »Najdi napako«. Izpisi so napisani po vzoru IOS-XE za naprave iz plana 2027 (niso posneti na napravi).
   SHOW.izpisi[naprava] = [{c: ukaz (ali seznam enakovrednih), t: tema, q: naloga (ne izda ukaza), w: na kaj gledaš, o: izpis}]
   SHOW.napake = [{id, pid: točka navodil (data-naloga.js), dev, mut: spremembe konfiguracije [[način, ukaz, novi ukaz|null]] (ukaz null = dodaj),
     o: {ukaz: izpis}, v: 4 možnosti (prva je pravilna, prikažejo se premešane), why, fix: koraki popravka}]
   show running-config v kvizu sestavi showRun (app.js) iz prave konfiguracije naprave (nalogaDev) s spremembami mut. */
(function(){
const R=(d,m)=>d+(m==='c'?'(config)#':m?`(config-${m})#`:'#');
const pad=(s,n)=>String(s).padEnd(n),padl=(s,n)=>String(s).padStart(n);
// ---------- oblike izpisov ----------
const nei=rows=>'Neighbor ID     Pri   State           Dead Time   Address         Interface'+rows.map(([id,t,a,i])=>`\n${pad(id,16)}  0   FULL/  -        ${pad(t,12)}${pad(a,16)}${i}`).join('');
const brief=rows=>'Interface              IP-Address      OK? Method Status                Protocol'+rows.map(([i,ip,s,p])=>`\n${pad(i,23)}${pad(ip,16)}YES ${ip==='unassigned'?'unset ':'manual'} ${pad(s,22)}${p}`).join('');
const osif=rows=>'Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C'+rows.map(([i,a,ip,c,s,n])=>`\n${pad(i,13)}1     ${pad(a,16)}${pad(ip,19)}${pad(c,6)}${pad(s,6)}${n}`).join('');
const stby=rows=>'                     P indicates configured to preempt.\n                     |\nInterface   Grp  Pri P State   Active          Standby         Virtual IP'+rows.map(([i,g,p,pr,s,a,b,v])=>`\n${pad(i,12)}${pad(g,5)}${pad(p,4)}${pr?'P':' '} ${pad(s,8)}${pad(a,16)}${pad(b,16)}${v}`).join('');
const trunk=(rows,al,ac)=>'Port        Mode             Encapsulation  Status        Native vlan'+rows.map(([p,n])=>`\n${pad(p,12)}on               802.1q         trunking      ${n}`).join('')+
 '\n\nPort        Vlans allowed on trunk'+rows.map(([p,,a])=>`\n${pad(p,12)}${a||al}`).join('')+'\n\nPort        Vlans allowed and active in management domain'+rows.map(([p,,a])=>`\n${pad(p,12)}${a||ac||al}`).join('')+
 '\n\nPort        Vlans in spanning tree forwarding state and not pruned'+rows.map(([p,,a,f])=>`\n${pad(p,12)}${f||a||ac||al}`).join('');
const eth=(po,prot,ports)=>`Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
10     ${pad(po,14)}${pad('  '+prot,12)}${ports}`;
const vlanb=rows=>'VLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------'+rows.map(([v,n,p])=>`\n${pad(v,5)}${pad(n,33)}active    ${p||''}`).join('');
const vtp=(dom,mode,n,rev,prim)=>`VTP Version capable             : 1 to 3
VTP version running             : 3
VTP Domain Name                 : ${dom}
VTP Pruning Mode                : Disabled
VTP Traps Generation            : Disabled
Device ID                       : ${mode==='Client'?'ccd5.391a.ee00':'34db.fd2b.2f00'}

Feature VLAN:
--------------
VTP Operating Mode                : ${mode}
Number of existing VLANs          : ${n}
Number of existing extended VLANs : 0
Maximum VLANs supported locally   : 1005
Configuration Revision            : ${rev}
Primary ID                        : ${prim?'34db.fd2b.2f00':'0000.0000.0000'}
Primary Description               : ${prim?'DSW-01':''}

Feature MST:
--------------
VTP Operating Mode                : ${mode}
Configuration Revision            : ${prim?2:0}`;
const mst1=(pri,root)=>`##### MST1    vlans mapped:   1,110,120
Bridge        address 34db.fd2b.2f00  priority      ${pri+1}  (${pri} sysid 1)
${root?'Root          this switch for MST1':'Root          address ccd5.391a.cb00  priority      8193  (8192 sysid 1)\n              port    Po10            cost          5000      rem hops 19'}

Interface        Role Sts Cost      Prio.Nbr Type
---------------- ---- --- --------- -------- --------------------------------
Gi1/0/3          Desg FWD 20000     128.3    P2p
Po10             ${root?'Desg':'Root'} FWD 5000      128.488  P2p`;
const ntpa=rows=>'  address         ref clock       st   when   poll reach  delay  offset   disp'+rows.map(([m,a,r,s])=>`\n${m}~${pad(a,16)}${pad(r,16)}${padl(s,2)}     25     64   377  1.000   0.500  1.204`).join('')+'\n * sys.peer, # selected, + candidate, - outlyer, x falseticker, ~ configured';
const eig=(as,rows)=>`EIGRP-IPv4 VR(WAN) Address-Family Neighbors for AS(${as})`+(rows.length?'\nH   Address                 Interface              Hold Uptime   SRTT   RTO  Q  Seq\n                                                   (sec)         (ms)       Cnt Num'+rows.map(([a,i],k)=>`\n${k}   ${pad(a,24)}${pad(i,25)}12 01:22:0${k+4}    4   138  0  1${k+2}`).join(''):'');
const bgp=(as,st)=>`BGP router identifier 10.255.0.11, local AS number 65001
BGP table version is 3, main routing table version 3

Neighbor        V           AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
203.0.113.1     4 ${padl(as,12)} ${st==='0'?'     84      86        3    0    0 01:14:22        0':'      0       0        1    0    0 never    '+st}`;
const ike=rows=>' IPv4 Crypto IKEv2  SA'+rows.map(([n,l,r],k)=>`\n\nTunnel-id Local                 Remote                fvrf/ivrf            Status
${pad(n,10)}${pad(l+'/500',22)}${pad(r+'/500',22)}none/none            READY
      Encr: AES-CBC, keysize: 256, PRF: SHA256, Hash: SHA256, DH Grp:14, Auth sign: PSK, Auth verify: PSK
      Life/Active Time: 86400/${1520+k*31} sec`).join('');
const psec=act=>`Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action
                (Count)       (Count)          (Count)
---------------------------------------------------------------------------`+[10,11,12,13].map((p,i)=>`\n   Gi1/0/${p}              1            ${i<2?1:0}                  0         ${act}`).join('')+`
---------------------------------------------------------------------------
Total Addresses in System (excluding one mac per port)     : 0
Max Addresses limit in System (excluding one mac per port) : 4096`;
const snoop=tr=>`Switch DHCP snooping is enabled
Switch DHCP gleaning is disabled
DHCP snooping is configured on following VLANs:
110,120
DHCP snooping is operational on following VLANs:
110,120

Insertion of option 82 is disabled
Verification of hwaddr field is enabled
Verification of giaddr field is enabled
DHCP snooping trust/rate is configured on the following Interfaces:

Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------`+tr.map(i=>`\n${pad(i,27)}yes        yes             unlimited`).join('');
const VL=[[110,'Uporabniki'],[120,'Gosti'],[130,'MGMT'],[140,'Alarm'],[999,'NATIVE']];
const vAsw=p=>vlanb([[1,'default','Gi1/0/3, Gi1/0/4, Gi1/0/5, Gi1/0/6'],...VL.map(([v,n])=>[v,n,p[v]||''])]);
const rtE=(br)=>'      10.0.0.0/8 is variably subnetted, 6 subnets, 4 masks\nD        10.1.0.0/18 '+br;
const HQIF=[['GigabitEthernet0/0/0','10.0.1.1','up','up'],['GigabitEthernet0/0/1','10.0.1.9','up','up'],['GigabitEthernet0/1/0','203.0.113.2','up','up'],['Loopback0','10.255.0.11','up','up'],['Tunnel1','172.16.11.1','up','up'],['Tunnel2','172.16.12.1','up','up']];
const HQNB=[['10.255.0.2','00:00:36','10.0.1.10','GigabitEthernet0/0/1'],['10.255.0.1','00:00:33','10.0.1.2','GigabitEthernet0/0/0']];
const HQOI=[['Lo0','0','10.255.0.11/32','1','LOOP','0/0'],['Gi0/0/1','0','10.0.1.9/30','1','P2P','1/1'],['Gi0/0/0','0','10.0.1.1/30','1','P2P','1/1']];
const DOI=(a,n)=>[['Lo0','0','10.255.0.1/32','1','LOOP','0/0'],['Vl110','0','10.1.10.2/24','1','DR','0/0'],['Vl120','0','10.1.20.2/24','1','DR','0/0'],['Vl130','0','10.1.30.2/24','1','DR','0/0'],['Vl140','0','10.1.40.2/24','1','DR','0/0'],['Gi1/0/2','0','10.0.1.6/30','1','P2P','1/1'],['Gi1/0/1',a,'10.0.1.2/30','1','P2P',n]];
const ST=[['Vl110',110,110,1,'Active','local','10.1.10.3','10.1.10.1'],['Vl120',120,110,1,'Active','local','10.1.20.3','10.1.20.1'],['Vl130',130,100,1,'Standby','10.1.30.3','local','10.1.30.1'],['Vl140',140,100,1,'Standby','10.1.40.3','local','10.1.40.1']];
const AL='110,120,130,140';
const ssh=v=>`SSH Enabled - version ${v}
Authentication methods:publickey,keyboard-interactive,password
Authentication timeout: 120 secs; Authentication retries: 3
Minimum expected Diffie Hellman key size : 2048 bits`;
const ospfAuth=a=>`GigabitEthernet0/0/0 is up, line protocol is up
  Internet Address 10.0.1.1/30, Interface ID 6, Area 0
  Attached via Interface Enable
  Process ID 1, Router ID 10.255.0.11, Network Type POINT_TO_POINT, Cost: 1
  Transmit Delay is 1 sec, State POINT_TO_POINT
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
  Neighbor Count is ${a==='512'?1:0}, Adjacent neighbor count is ${a==='512'?'1\n    Adjacent with neighbor 10.255.0.1':0}
  Suppress hello for 0 neighbor(s)
  Cryptographic authentication enabled
    Sending SA: Key 1, Algorithm HMAC-SHA-${a} - key chain OSPF`;
const natst=(h,t)=>`Total active translations: ${t} (0 static, ${t} dynamic; ${t} extended)
Outside interfaces:
  GigabitEthernet0/1/0
Inside interfaces:
  GigabitEthernet0/0/0, GigabitEthernet0/0/1
Hits: ${h}  Misses: 0
Dynamic mappings:
-- Inside Source
[Id: 1] access-list NAT-LAN interface GigabitEthernet0/1/0 refcount ${t}`;
const natt=`Pro  Inside global         Inside local          Outside local         Outside global
icmp 203.0.113.2:1         10.1.10.21:1          203.0.113.14:1        203.0.113.14:1
tcp  203.0.113.2:5062      10.1.10.21:51344      203.0.113.14:443      203.0.113.14:443
Total number of translations: 2`;
const prop=g=>` IKEv2 proposal: IKEv2_PROPOSAL
     Encryption : AES-CBC-256
     Integrity  : SHA256
     PRF        : SHA256
     DH Group   : ${g}`;
const tun=(n,ip,to,dst,bw)=>`Tunnel${n} is up, line protocol is up
  Hardware is Tunnel
  Description: ${to}
  Internet address is ${ip}/30
  MTU 9938 bytes, BW ${bw} Kbit/sec, DLY 50000 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Encapsulation TUNNEL, loopback not set
  Tunnel source 203.0.113.10 (GigabitEthernet0/1/0), destination ${dst}
  Tunnel protocol/transport GRE/IP
  Tunnel protection via IPSec (profile "IPSEC_PROFILE_INET")`;

// ---------- vadba ----------
const T={P:'Osnove',L:'Stikala',H:'HSRP in IPv6',U:'Usmerjanje',W:'WAN in VPN',V:'Varnost'};
const e=(c,t,q,w,o)=>({c:[].concat(c),t:T[t],q,w,o});
const izpisi={
'DSW-01':[
 e('show ip interface brief','P','Na hitro preveri vse vmesnike: naslov IP in ali so prižgani.','Status in Protocol morata biti up/up. »administratively down« pomeni, da manjka no shutdown; »up/down« pri Vlan pomeni, da v VLAN-u ni aktivnih vrat.',brief([['Vlan1','unassigned','administratively down','down'],['Vlan110','10.1.10.2','up','up'],['Vlan120','10.1.20.2','up','up'],['Vlan130','10.1.30.2','up','up'],['Vlan140','10.1.40.2','up','up'],['GigabitEthernet1/0/1','10.0.1.2','up','up'],['GigabitEthernet1/0/2','10.0.1.6','up','up'],['GigabitEthernet1/0/3','unassigned','up','up'],['Port-channel10','unassigned','up','up'],['Loopback0','10.255.0.1','up','up']])),
 e('show vlan brief','L','Izpiši seznam VLAN-ov z imeni in dostopnimi vrati.','VLAN-i 110, 120, 130, 140 in 999 obstajajo z imeni iz tabele. Trunk vrat na tem seznamu ni.',vlanb([[1,'default','Gi1/0/4, Gi1/0/5, Gi1/0/6, Gi1/0/7'],...VL])),
 e('show interfaces trunk','L','Preveri, katera vrata so trunk, kateri native VLAN imajo in katere VLAN-e dovolijo.','Native vlan 999 in dovoljeni 110,120,130,140. Zadnji razdelek pove, kateri VLAN-i se dejansko posredujejo (STP).',trunk([['Gi1/0/3','999'],['Po10','999',null,'']],AL).replace(/\nPo10 +$/,`\nPo10        ${AL}`)),
 e('show etherchannel summary','L','Preveri, ali je združena povezava 10 vzpostavljena in katera vrata so v njej.','Po10(SU) = L2 in v uporabi, vsa vrata morajo imeti (P). (I) ali (s) pomeni, da se vrata niso združila.',eth('Po10(SU)','LACP','Gi1/0/21(P)  Gi1/0/22(P)  Gi1/0/23(P)  Gi1/0/24(P)')),
 e('show lacp neighbor','L','Preveri, kdo je na drugi strani združene povezave in ali pošilja hitre kontrolne pakete.','Zastavica F = hitri paketi (1 s), S = počasni (30 s). A = aktivni način.',`Flags:  S - Device is requesting Slow LACPDUs
        F - Device is requesting Fast LACPDUs
        A - Device is in Active mode       P - Device is in Passive mode

Channel group 10 neighbors

Partner's information:

                  LACP port                        Admin  Oper   Port    Port
Port      Flags   Priority  Dev ID          Age    key    Key    Number  State
Gi1/0/21  FA      32768     ccd5.391a.cb00   1s    0x0    0xA    0x116   0x3F
Gi1/0/22  FA      32768     ccd5.391a.cb00   0s    0x0    0xA    0x117   0x3F
Gi1/0/23  FA      32768     ccd5.391a.cb00   1s    0x0    0xA    0x118   0x3F
Gi1/0/24  FA      32768     ccd5.391a.cb00   0s    0x0    0xA    0x119   0x3F`),
 e('show vtp status','L','Preveri verzijo in domeno protokola, ki razširja VLAN-e, ter vlogo tega stikala.','Verzija 3, domena skills, način Primary Server za VLAN in MST. Primary ID mora biti povsod enak.',vtp('skills','Primary Server',10,12,true)),
 e('show spanning-tree mst configuration','L','Preveri ime in revizijo regije ter kateri VLAN-i so v kateri instanci.','Ime, revizija in razporeditev morajo biti enaki na vseh stikalih, sicer niso v isti regiji.',`Name      [skills]
Revision  1     Instances configured 3

Instance  Vlans mapped
--------  ---------------------------------------------------------------------
0         2-109,111-119,121-129,131-139,141-4094
1         1,110,120
2         130,140
-------------------------------------------------------------------------------`),
 e('show spanning-tree mst 1','L','Preveri, ali je to stikalo vrh drevesa za instanco 1.','»this switch for MST1« pove, da je vrh. Prioriteta 4097 = 4096 + številka instance.',mst1(4096,true)),
 e('show standby brief','H','V kratki tabeli preveri, za katere VLAN-e je stikalo aktivni privzeti prehod.','Vl110 in Vl120 Active, Vl130 in Vl140 Standby. P v stolpcu pomeni preempt. »unknown« pri Standby pomeni, da se stikali ne vidita.',stby(ST)),
 e('show ipv6 interface brief','H','Na hitro preveri naslove IPv6 na vseh vmesnikih.','Vsak VLAN ima samodejni naslov FE80:: in naslov 2001:DB8:1:<VLAN>::1.',`GigabitEthernet1/0/1   [up/up]
    unassigned
Vlan110                [up/up]
    FE80::36DB:FDFF:FE2B:2F41
    2001:DB8:1:110::1
Vlan120                [up/up]
    FE80::36DB:FDFF:FE2B:2F42
    2001:DB8:1:120::1
Vlan130                [up/up]
    FE80::36DB:FDFF:FE2B:2F43
    2001:DB8:1:130::1
Vlan140                [up/up]
    FE80::36DB:FDFF:FE2B:2F44
    2001:DB8:1:140::1`),
 e('show ip ospf neighbor','U','Preveri, ali sta sosedstvi OSPF do obeh robnih usmerjevalnikov vzpostavljeni.','Stanje FULL/ - (točka-točka nima DR). EXSTART običajno pomeni različen MTU, prazen seznam pa območje, passive, avtentikacijo ali povezavo.',nei([['10.255.0.12','00:00:35','10.0.1.5','GigabitEthernet1/0/2'],['10.255.0.11','00:00:31','10.0.1.1','GigabitEthernet1/0/1']])),
 e('show ip ospf interface brief','U','V kratki tabeli preveri, na katerih vmesnikih teče OSPF, v katerem območju in koliko sosedov imajo.','Area 0 povsod, na povezavah P2P in Nbrs 1/1. VLAN-i imajo 0/0, ker so pasivni.',osif(DOI('0','1/1'))),
 e('show ip route ospf','U','Izpiši samo poti, ki jih je naprava dobila prek protokola OSPF.','O = znotraj območja, O E2 = uvožene poti (podružnice iz EIGRP), O*E2 = privzeta pot. Dva naslova pomenita dve enakovredni poti.',`Gateway of last resort is 10.0.1.5 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.0.1.5, 01:12:09, GigabitEthernet1/0/2
                [110/1] via 10.0.1.1, 01:12:09, GigabitEthernet1/0/1
      10.0.0.0/8 is variably subnetted, 18 subnets, 3 masks
O        10.0.1.8/30 [110/2] via 10.0.1.1, 01:12:09, GigabitEthernet1/0/1
O        10.0.1.12/30 [110/2] via 10.0.1.5, 01:12:09, GigabitEthernet1/0/2
O E2     10.10.100.0/24 [110/20] via 10.0.1.5, 00:58:40, GigabitEthernet1/0/2
                        [110/20] via 10.0.1.1, 00:58:40, GigabitEthernet1/0/1
O E2     10.20.100.0/24 [110/20] via 10.0.1.5, 00:58:40, GigabitEthernet1/0/2
                        [110/20] via 10.0.1.1, 00:58:40, GigabitEthernet1/0/1
O        10.255.0.11/32 [110/2] via 10.0.1.1, 01:12:09, GigabitEthernet1/0/1
O        10.255.0.12/32 [110/2] via 10.0.1.5, 01:12:09, GigabitEthernet1/0/2`),
 e('show cdp neighbors','P','Preveri, katere Cisco naprave so priklopljene in na katera vrata.','Primerjaj Local Intrfce in Port ID s tabelo povezav – tako najhitreje najdeš napačno priklopljen kabel.',`Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
ASW-02.skills.local
                 Gig 1/0/3         155              S I   C9200L-24 Gig 1/0/1
DSW-02.skills.local
                 Gig 1/0/21        162             R S I  C9300-24T Gig 1/0/21
RTR-HQ-01.skills.local
                 Gig 1/0/1         134             R S I  ISR4331/K Gig 0/0/0
RTR-HQ-02.skills.local
                 Gig 1/0/2         147             R S I  ISR4331/K Gig 0/0/0

Total cdp entries displayed : 4`)],
'ASW-02':[
 e('show interfaces status','L','Izpiši stanje vseh vrat: povezana ali ne, VLAN, hitrost.','connected / notconnect / err-disabled. V stolpcu Vlan piše številka, »trunk« ali »routed«.',`Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/1      DSW-01             connected    trunk      a-full a-1000 10/100/1000BaseTX
Gi1/0/2      ASW-01             connected    trunk      a-full a-1000 10/100/1000BaseTX
Gi1/0/10     UPORABNIK PC       connected    110        a-full a-1000 10/100/1000BaseTX
Gi1/0/11     UPORABNIK PC       connected    120        a-full a-1000 10/100/1000BaseTX
Gi1/0/12     UPORABNIK PC       notconnect   130          auto   auto 10/100/1000BaseTX
Gi1/0/13     UPORABNIK PC       notconnect   140          auto   auto 10/100/1000BaseTX
Gi1/0/23     ASW-03             connected    trunk      a-full a-1000 10/100/1000BaseTX
Gi1/0/24     ASW-03             connected    trunk      a-full a-1000 10/100/1000BaseTX
Po10         ASW-03             connected    trunk      a-full a-1000`),
 e('show port-security','V','Preveri, na katerih vratih je vklopljena omejitev naslovov MAC in kaj se zgodi ob kršitvi.','Security Action mora biti Shutdown. SecurityViolation večji od 0 pomeni, da je do kršitve že prišlo.',psec('Shutdown')),
 e('show ip dhcp snooping','V','Preveri zaščito pred lažnimi strežniki DHCP: VLAN-e in zaupanja vredne vmesnike.','VLAN 110,120, opcija 82 izklopljena, Trusted yes samo pri povezavah do drugih stikal.',snoop(['GigabitEthernet1/0/1','GigabitEthernet1/0/2','Port-channel10'])),
 e('show ip dhcp snooping binding','V','Preveri, katere naslove so odjemalci dobili prek DHCP (tabela, ki jo uporablja tudi zaščita ARP).','Vsak odjemalec ima MAC, IP, VLAN in vrata. Prazna tabela pomeni, da noben odjemalec ni dobil naslova prek tega stikala.',`MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
A4:BB:6D:11:20:31   10.1.10.21       85512       dhcp-snooping   110   GigabitEthernet1/0/10
A4:BB:6D:11:20:44   10.1.20.35       85930       dhcp-snooping   120   GigabitEthernet1/0/11
Total number of bindings: 2`),
 e('show storm-control','V','Preveri omejitev prometa broadcast na uporabniških vratih.','Upper 50.00% in stanje Forwarding. »Blocking« pomeni, da je omejitev presežena.',`Key: U - Unicast, B - Broadcast, M - Multicast
Interface  Filter State   Upper        Lower        Current     Action     Type
---------  -------------  -----------  -----------  ----------  ---------  ----
Gi1/0/10   Forwarding          50.00%       50.00%       0.02%  None       B
Gi1/0/11   Forwarding          50.00%       50.00%       0.01%  None       B
Gi1/0/12   Link Down           50.00%       50.00%       0.00%  None       B
Gi1/0/13   Link Down           50.00%       50.00%       0.00%  None       B`),
 e('show errdisable recovery','V','Preveri, za katere napake se ugasnjena vrata samodejno prižgejo in po kolikšnem času.','bpduguard in psecure-violation sta Enabled, Timer interval 30 seconds.',`ErrDisable Reason            Timer Status
-----------------            --------------
arp-inspection               Disabled
bpduguard                    Enabled
channel-misconfig            Disabled
dhcp-rate-limit              Disabled
link-flap                    Disabled
psecure-violation            Enabled
storm-control                Disabled
udld                         Disabled

Timer interval: 30 seconds

Interfaces that will be enabled at the next timeout:`),
 e('show ntp associations','P','Preveri, s katerimi časovnimi strežniki naprava sinhronizira uro in kateri je izbran.','Zvezdica (*) označi izbrani strežnik – biti mora 10.255.0.11. reach 377 pomeni, da je bilo zadnjih 8 poskusov uspešnih.',ntpa([['*','10.255.0.11','.LOCL.',1],['+','10.255.0.12','.LOCL.',1]])),
 e('show clock detail','P','Preveri uro, časovni pas in od kod naprava dobi čas.','Pred uro ni zvezdice (*), časovni pas CET, vir je NTP, spodaj sta datuma prehoda na poletni čas.',`11:04:27.318 CET Wed Dec 23 2026
Time source is NTP
Summer time starts 02:00:00 CET Sun Mar 28 2027
Summer time ends 03:00:00 CEST Sun Oct 31 2027`)],
'RTR-HQ-01':[
 e('show ip route','U','Izpiši celotno usmerjevalno tabelo.','C/L = lastni vmesniki, S* = privzeta pot, O = OSPF od stikal, D = EIGRP iz podružnic. Povzetek 10.1.0.0/18 kaže na Null0.',`Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       E1 - OSPF external type 1, E2 - OSPF external type 2

Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 17 subnets, 4 masks
C        10.0.1.0/30 is directly connected, GigabitEthernet0/0/0
L        10.0.1.1/32 is directly connected, GigabitEthernet0/0/0
C        10.0.1.8/30 is directly connected, GigabitEthernet0/0/1
L        10.0.1.9/32 is directly connected, GigabitEthernet0/0/1
D        10.1.0.0/18 is a summary, 01:20:11, Null0
O        10.1.10.0/24 [110/2] via 10.0.1.10, 01:22:40, GigabitEthernet0/0/1
                      [110/2] via 10.0.1.2, 01:22:40, GigabitEthernet0/0/0
O        10.1.20.0/24 [110/2] via 10.0.1.10, 01:22:40, GigabitEthernet0/0/1
                      [110/2] via 10.0.1.2, 01:22:40, GigabitEthernet0/0/0
D        10.10.100.0/24 [90/76805120] via 172.16.11.2, 01:19:58, Tunnel1
D        10.20.100.0/24 [90/76800640] via 172.16.12.2, 01:19:51, Tunnel2
C        10.255.0.11/32 is directly connected, Loopback0
      172.16.0.0/16 is variably subnetted, 6 subnets, 2 masks
C        172.16.11.0/30 is directly connected, Tunnel1
C        172.16.12.0/30 is directly connected, Tunnel2
      198.51.100.0/29 is subnetted, 1 subnets
S        198.51.100.0 is directly connected, Null0
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/1/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/1/0`),
 e(['show ip bgp summary','show bgp ipv4 unicast summary'],'U','Preveri, ali je seja BGP do ponudnika vzpostavljena.','V zadnjem stolpcu mora biti številka (število prejetih predpon, lahko 0). Beseda Idle ali Active pomeni, da seje ni.',bgp(64496,'0')),
 e('show ip eigrp neighbors','U','Preveri, ali sta sosedstvi EIGRP do obeh podružnic vzpostavljeni.','Po en sosed na Tu1 in Tu2, AS(100). Q Cnt mora biti 0.',eig(100,[['172.16.11.2','Tu1'],['172.16.12.2','Tu2']])),
 e('show crypto ikev2 sa','W','Preveri, ali je prva faza zaščite tunelov vzpostavljena.','Status READY za vsako podružnico, šifriranje AES-CBC 256, DH Grp 14, PSK.',ike([['1','203.0.113.2','203.0.113.10'],['2','203.0.113.2','203.0.113.14']])),
 e('show crypto ipsec sa','W','Preveri, ali se promet v tunelih res šifrira (števci paketov).','Števca encaps in decaps morata rasti na obeh straneh. Samo encaps brez decaps pomeni, da se nasprotna stran ne odziva.',`interface: Tunnel1
    Crypto map tag: Tunnel1-head-0, local addr 203.0.113.2

   protected vrf: (none)
   local  ident (addr/mask/prot/port): (203.0.113.2/255.255.255.255/47/0)
   remote ident (addr/mask/prot/port): (203.0.113.10/255.255.255.255/47/0)
   current_peer 203.0.113.10 port 500
     PERMIT, flags={origin_is_acl,}
    #pkts encaps: 1204, #pkts encrypt: 1204, #pkts digest: 1204
    #pkts decaps: 1198, #pkts decrypt: 1198, #pkts verify: 1198

     inbound esp sas:
      spi: 0x5C1A77E2(1545238498)
        transform: esp-256-aes esp-sha-hmac ,
        in use settings ={Tunnel, }
        Status: ACTIVE(ACTIVE)`),
 e('show ip nat translations','W','Preveri, kateri notranji naslovi se trenutno prevajajo v javnega.','Inside local = notranji naslov, Inside global = javni naslov 203.0.113.2. Prazno pomeni, da se nič ne prevaja (ACL, inside/outside).',natt),
 e('show ip nat statistics','W','Preveri, kateri vmesniki so notranji in zunanji pri prevajanju naslovov ter kateri seznam se uporablja.','Outside Gi0/1/0, Inside Gi0/0/0 in Gi0/0/1, seznam NAT-LAN. Hits mora rasti.',natst(1840,2)),
 e(['show access-lists','show ip access-lists'],'V','Izpiši vse sezname za nadzor dostopa in število zadetkov.','Preveri omrežje in obrnjeno masko (wildcard). Na koncu je vedno nevidni »deny any«.',`Standard IP access list NAT-LAN
    10 permit 10.0.0.0, wildcard bits 0.255.255.255 (1840 matches)`),
 e('show ip ssh','V','Preveri, katera verzija varnega oddaljenega dostopa je vklopljena.','version 2.0. Če piše 1.99, je dovoljena tudi nevarna verzija 1.',ssh('2.0')),
 e('show ip interface brief','P','Na hitro preveri vse vmesnike robnega usmerjevalnika, tudi tunele.','Tunel je up/up, ko ima izvor in pot do cilja – to še ne pomeni, da promet res teče.',brief(HQIF)),
 e(['show ip ospf interface GigabitEthernet0/0/0'],'U','Podrobno preveri OSPF na vmesniku Gi0/0/0: časovnike, tip omrežja in avtentikacijo.','POINT_TO_POINT, Hello 10 / Dead 40, zadnja vrstica pove ključ in algoritem.',ospfAuth('512'))],
'RTR-BR-01':[
 e('show ip route eigrp','U','Izpiši samo poti, ki jih je podružnica dobila prek EIGRP.','Povzetek 10.1.0.0/18 mora iti prek Tunnel1 (primarna pot). D EX = uvožene poti.',`Gateway of last resort is 203.0.113.9 to network 0.0.0.0

${rtE('[90/51205120] via 172.16.11.1, 01:21:30, Tunnel1')}
D EX     10.255.0.1/32 [170/51205120] via 172.16.11.1, 01:21:30, Tunnel1
D EX     10.255.0.2/32 [170/51205120] via 172.16.11.1, 01:21:30, Tunnel1`),
 e('show ip dhcp binding','W','Preveri, katere naslove je usmerjevalnik dodelil odjemalcem.','Prvi dodeljeni naslov je .11, ker so .1–.10 izključeni.',`Bindings from all pools not associated with VRF:
IP address      Client-ID/              Lease expiration        Type       State      Interface
                Hardware address/
                User name
10.10.100.11    01a4.bb6d.1130.02       Dec 24 2026 11:02 AM    Automatic  Active     GigabitEthernet0/0/1.100
10.10.100.12    01a4.bb6d.1130.17       Dec 24 2026 11:03 AM    Automatic  Active     GigabitEthernet0/0/1.100`),
 e(['show interfaces Tunnel1'],'W','Podrobno preveri prvi tunel: izvor, cilj, pasovno širino in zaščito.','BW 1024 Kbit/sec, destination 203.0.113.2, zadnja vrstica pove profil IPsec.',tun(1,'172.16.11.2','RTR-HQ-01','203.0.113.2',1024)),
 e('show ip protocols','U','Preveri, kateri usmerjevalni protokoli tečejo, katera omrežja oglašujejo in kateri vmesniki so pasivni.','EIGRP 100 (WAN), omrežja tunelov, LAN in Loopback0; pasivni so vsi razen tunelov.',`*** IP Routing is NSF aware ***

Routing Protocol is "eigrp 100"
  Outgoing update filter list for all interfaces is not set
  Incoming update filter list for all interfaces is not set
  EIGRP-IPv4 VR(WAN) Address-Family Protocol for AS(100)
    Metric weight K1=1, K2=0, K3=1, K4=0, K5=0 K6=0
    Router-ID: 10.255.0.21
  Automatic Summarization: disabled
  Maximum path: 4
  Routing for Networks:
    10.10.100.0/24
    10.255.0.21/32
    172.16.11.0/30
    172.16.21.0/30
  Passive Interface(s):
    GigabitEthernet0/0/1.100
    GigabitEthernet0/1/0
    Loopback0
  Routing Information Sources:
    Gateway         Distance      Last Update
    172.16.11.1           90      01:21:30
    172.16.21.1           90      01:21:28
  Distance: internal 90 external 170`)]
};

// ---------- najdi napako ----------
const napake=[
{id:'ospf-pasiven',pid:'4a',dev:'RTR-HQ-01',mut:[['router ospf 1','no passive-interface GigabitEthernet0/0/1',null]],
 o:{'show ip ospf neighbor':nei([HQNB[1]]),'show ip ospf interface brief':osif([HQOI[0],['Gi0/0/1','0','10.0.1.9/30','1','P2P','0/0'],HQOI[2]]),'show ip interface brief':brief(HQIF)},
 v:['Vmesnik Gi0/0/1 je v OSPF pasiven, zato do DSW-02 ni sosedstva.','Vmesnik Gi0/0/1 ni vključen v OSPF.','Vmesnik Gi0/0/1 je v napačnem območju OSPF.','Vmesnik Gi0/0/1 je ugasnjen.'],
 why:'V show ip ospf interface brief je Gi0/0/1 v območju 0, a ima 0/0 sosedov – torej je v OSPF in v pravem območju. V konfiguraciji je passive-interface default, izjema pa je samo za Gi0/0/0.',
 fix:[[R('RTR-HQ-01','c'),'Odpri OSPF proces 1.','router ospf 1'],[R('RTR-HQ-01','router'),'Dovoli sosedstvo na Gi0/0/1.','no passive-interface GigabitEthernet0/0/1']]},
{id:'ospf-obmocje',pid:'4a',dev:'DSW-01',mut:[['interface gigabitethernet1/0/1','ip ospf 1 area 0','ip ospf 1 area 1']],
 o:{'show ip ospf neighbor':nei([['10.255.0.12','00:00:35','10.0.1.5','GigabitEthernet1/0/2']]),'show ip ospf interface brief':osif(DOI('1','0/0'))},
 v:['Povezava do RTR-HQ-01 je v območju 1 namesto 0.','Vmesnik Gi1/0/1 je v OSPF nastavljen kot pasiven.','OSPF teče z napačno številko procesa.','Vmesnik Gi1/0/1 nima tipa omrežja točka-točka.'],
 why:'Soseda se morata ujemati v območju. V show ip ospf interface brief ima Gi1/0/1 Area 1, vsi ostali Area 0. Številka procesa je lokalna in ne vpliva na sosedstvo.',
 fix:[[R('DSW-01','c'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1'],[R('DSW-01','if'),'Vključi ga v OSPF 1, area 0.','ip ospf 1 area 0']]},
{id:'ospf-algoritem',pid:'4b',dev:'RTR-HQ-01',mut:[['key chain ospf>key 1','cryptographic-algorithm hmac-sha-512','cryptographic-algorithm hmac-sha-256']],
 o:{'show ip ospf neighbor':nei([]),'show ip ospf interface GigabitEthernet0/0/0':ospfAuth('256'),'show ip ospf interface brief':osif([HQOI[0],['Gi0/0/1','0','10.0.1.9/30','1','P2P','0/0'],['Gi0/0/0','0','10.0.1.1/30','1','P2P','0/0']])},
 v:['Ključ uporablja algoritem hmac-sha-256 namesto hmac-sha-512.','Na vmesnikih avtentikacija ni vklopljena.','Ime nabora ključev na vmesniku se ne ujema z ustvarjenim.','Številka ključa ni 1.'],
 why:'Noben sosed ni vzpostavljen, čeprav je avtentikacija vklopljena (»Cryptographic authentication enabled«). Zadnja vrstica podrobnega izpisa pove Algorithm HMAC-SHA-256, stikali pa uporabljata 512.',
 fix:[[R('RTR-HQ-01','c'),'Odpri key chain OSPF.','key chain OSPF'],[R('RTR-HQ-01','keychain'),'Odpri ključ 1.','key 1'],[R('RTR-HQ-01','keychain-key'),'Nastavi algoritem hmac-sha-512.','cryptographic-algorithm hmac-sha-512']]},
{id:'hsrp-preempt',pid:'3c',dev:'DSW-01',mut:[['interface vlan110','standby 110 preempt',null]],
 o:{'show standby brief':stby([['Vl110',110,110,0,'Standby','10.1.10.3','local','10.1.10.1'],...ST.slice(1)])},
 v:['Na VLAN 110 manjka preempt, zato DSW-01 po izpadu ne prevzame aktivne vloge nazaj.','Prioriteta DSW-01 za VLAN 110 je prenizka.','Navidezni naslov za VLAN 110 je napačen.','DSW-01 in DSW-02 se na VLAN 110 ne vidita.'],
 why:'Prioriteta je 110 (višja od privzetih 100), a stanje je Standby in v stolpcu ni črke P. Stikali se vidita, saj je pri Active naslov 10.1.10.3.',
 fix:[[R('DSW-01','c'),'Odpri SVI VLAN 110.','interface Vlan110'],[R('DSW-01','if'),'Vklopi preempt za skupino 110.','standby 110 preempt']]},
{id:'hsrp-verzija',pid:'3c',dev:'DSW-01',mut:[['interface vlan120','standby version 2',null]],
 o:{'show standby brief':stby([ST[0],['Vl120',120,110,1,'Active','local','unknown','10.1.20.1'],...ST.slice(2)]),
  'show standby Vlan120':`Vlan120 - Group 120
  State is Active
    2 state changes, last state change 00:14:02
  Virtual IP address is 10.1.20.1
  Active virtual MAC address is 0000.0c07.ac78 (MAC In Use)
    Local virtual MAC address is 0000.0c07.ac78 (v1 default)
  Hello time 3 sec, hold time 10 sec
  Authentication MD5, key-string
  Preemption enabled
  Active router is local
  Standby router is unknown
  Priority 110 (configured 110)
  Group name is "hsrp-Vl120-120" (default)`},
 v:['Na VLAN 120 teče HSRP verzije 1, zahtevana je verzija 2.','Na VLAN 120 je napačen ključ MD5.','Na VLAN 120 je napačna številka skupine.','Na VLAN 120 manjka preempt.'],
 why:'Standby je unknown, ker se verziji 1 in 2 med seboj ne razumeta. Podrobni izpis pokaže MAC 0000.0c07.acXX (v1 default); naloga zahteva območje 0000.0c9f.f000–ffff, ki ga uporablja verzija 2.',
 fix:[[R('DSW-01','c'),'Odpri SVI VLAN 120.','interface Vlan120'],[R('DSW-01','if'),'Nastavi HSRP verzijo 2.','standby version 2']]},
{id:'trunk-vlan',pid:'2d',dev:'ASW-02',mut:[['interface gigabitethernet1/0/1','switchport trunk allowed vlan 110,120,130,140','switchport trunk allowed vlan 110,120,130']],
 o:{'show interfaces trunk':trunk([['Gi1/0/1','999','110,120,130'],['Gi1/0/2','999',AL],['Po10','999',AL]],AL),'show vlan brief':vAsw({110:'Gi1/0/10',120:'Gi1/0/11',130:'Gi1/0/12',140:'Gi1/0/13'})},
 v:['Na povezavi do DSW-01 ni dovoljen VLAN 140.','VLAN 140 na stikalu ne obstaja.','Povezava do DSW-01 ima napačen native VLAN.','Povezava do DSW-01 ni v načinu trunk.'],
 why:'V razdelku »Vlans allowed on trunk« ima Gi1/0/1 samo 110,120,130. VLAN 140 obstaja (show vlan brief) in je na ostalih povezavah dovoljen.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1'],[R('ASW-02','if'),'Dodaj VLAN 140 med dovoljene (ali nastavi cel seznam).',['switchport trunk allowed vlan add 140','switchport trunk allowed vlan 110,120,130,140']]]},
{id:'native',pid:'2d',dev:'ASW-02',mut:[['interface gigabitethernet1/0/2','switchport trunk native vlan 999',null]],
 o:{'show interfaces trunk':trunk([['Gi1/0/1','999'],['Gi1/0/2','1'],['Po10','999']],AL),'show logging':`Syslog logging: enabled (0 messages dropped, 0 flushes, 0 overruns)
    Buffer logging:  level debugging, 41 messages logged

Log Buffer (200000 bytes):

Dec 23 2026 10:52:07.114 CET: %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/2 (1), with ASW-01 GigabitEthernet1/0/1 (999).`},
 v:['Povezava do ASW-01 ima native VLAN 1 namesto 999.','Na povezavi do ASW-01 niso dovoljeni vsi VLAN-i.','Povezava do ASW-01 ne uporablja 802.1Q.','VLAN 999 na povezavi do ASW-01 manjka med dovoljenimi.'],
 why:'Stolpec Native vlan pri Gi1/0/2 kaže 1. Tudi dnevnik to pove: NATIVE_VLAN_MISMATCH. Naloga med dovoljenimi zahteva samo 110, 120, 130 in 140.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/2.','interface GigabitEthernet1/0/2'],[R('ASW-02','if'),'Nastavi native VLAN 999.','switchport trunk native vlan 999']]},
{id:'pagp',pid:'2a',dev:'ASW-02',mut:[['interface range gigabitethernet1/0/23-24','channel-group 10 mode active','channel-group 10 mode desirable']],
 o:{'show etherchannel summary':eth('Po10(SD)','PAgP','Gi1/0/23(I)  Gi1/0/24(I)'),'show lacp neighbor':''},
 v:['Uporabljen je lastniški protokol PAgP namesto LACP.','Vrata niso v isti skupini.','Vrata Gi1/0/23 in Gi1/0/24 so ugasnjena.','Skupina ima napačno številko.'],
 why:'V stolpcu Protocol piše PAgP, vrata pa so (I) = samostojna, ker druga stran govori LACP. Način desirable je PAgP, active je LACP.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/23–24.','interface range GigabitEthernet1/0/23-24'],[R('ASW-02','if-range'),'Odstrani vrata iz skupine.',['no channel-group 10','no channel-group']],[R('ASW-02','if-range'),'Dodaj jih v skupino 10 z aktivnim LACP.','channel-group 10 mode active']]},
{id:'vtp-domena',pid:'2b',dev:'ASW-02',mut:[],
 o:{'show vtp status':vtp('Skills','Client',5,0,false),'show vlan brief':vlanb([[1,'default','Gi1/0/3, Gi1/0/4, Gi1/0/5, Gi1/0/6']])},
 v:['Domena je »Skills« z veliko začetnico, zahtevana je »skills«.','Stikalo je v napačnem načinu VTP.','Stikalo uporablja napačno verzijo VTP.','VLAN-e je treba na tem stikalu ustvariti ročno.'],
 why:'Ime domene VTP loči velike in male črke. Stikalo je Client z verzijo 3, a ima revizijo 0 in prazen Primary ID – od DSW-01 ni dobilo ničesar.',
 fix:[[R('ASW-02','c'),'Nastavi pravo domeno VTP.','vtp domain skills']]},
{id:'mst-vrh',pid:'2e',dev:'DSW-01',mut:[['','spanning-tree mst 1 priority 4096',null]],
 o:{'show spanning-tree mst 1':mst1(32768,false),'show spanning-tree root':`                                        Root    Hello Max Fwd
MST Instance           Root ID          Cost    Time  Age Dly  Root Port
---------------- -------------------- --------- ----- --- ---  ------------
MST0             32768 34db.fd2b.2f00         0    2   20  15
MST1              8193 ccd5.391a.cb00      5000    2   20  15  Po10
MST2              4098 ccd5.391a.cb00      5000    2   20  15  Po10`},
 v:['DSW-01 ni vrh za instanco 1, ker nima nastavljene prioritete 4096.','DSW-01 ni vrh za instanco 2.','VLAN 110 in 120 sta v napačni instanci.','DSW-01 in DSW-02 nista v isti regiji MST.'],
 why:'Prioriteta je 32769 (privzeta), zato je vrh DSW-02 z 8193. Za instanco 2 je prav, da je vrh DSW-02. VLAN-i 1,110,120 so pravilno v instanci 1.',
 fix:[[R('DSW-01','c'),'Nastavi prioriteto 4096 za instanco 1.','spanning-tree mst 1 priority 4096']]},
{id:'psec-nacin',pid:'7p',dev:'ASW-02',mut:[['interface range gigabitethernet1/0/10-13','switchport port-security violation shutdown','switchport port-security violation restrict']],
 o:{'show port-security':psec('Restrict')},
 v:['Ob kršitvi se vrata ne ugasnejo, ampak samo zavržejo promet.','Omejitev naslovov MAC na vratih ni vklopljena.','Dovoljenih je preveč naslovov MAC.','Zaščita je nastavljena na napačnih vratih.'],
 why:'Security Action je Restrict; naloga zahteva, da se vrata ugasnejo (Shutdown). Vsa štiri vrata so na seznamu, dovoljen je po en naslov.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/10–13.','interface range GigabitEthernet1/0/10-13'],[R('ASW-02','if-range'),'Ob kršitvi ugasni vrata.','switchport port-security violation shutdown']]},
{id:'access-vlan',pid:'2f',dev:'ASW-02',mut:[['interface gigabitethernet1/0/11','switchport access vlan 120','switchport access vlan 110']],
 o:{'show vlan brief':vAsw({110:'Gi1/0/10, Gi1/0/11',130:'Gi1/0/12',140:'Gi1/0/13'}),'show interfaces status':izpisi['ASW-02'][0].o.replace(/(Gi1\/0\/11 .*connected    )120/,'$1110')},
 v:['Vrata Gi1/0/11 so v VLAN 110 namesto 120.','VLAN 120 na stikalu ne obstaja.','Vrata Gi1/0/11 so v načinu trunk.','Vrata Gi1/0/12 so v napačnem VLAN-u.'],
 why:'V vrstici VLAN 110 sta Gi1/0/10 in Gi1/0/11, vrstica Gosti (120) pa je brez vrat. VLAN 120 torej obstaja, manjkajo mu vrata.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/11.','interface GigabitEthernet1/0/11'],[R('ASW-02','if'),'Dodeli vrata VLAN-u 120.','switchport access vlan 120']]},
{id:'snoop-trust',pid:'6d',dev:'ASW-02',mut:[['interface gigabitethernet1/0/1','ip dhcp snooping trust',null]],
 o:{'show ip dhcp snooping':snoop(['GigabitEthernet1/0/2','Port-channel10']),'show ip dhcp snooping binding':`MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
Total number of bindings: 0`},
 v:['Povezava do DSW-01 (Gi1/0/1) ni zaupanja vredna, zato se odgovori DHCP zavržejo.','Zaščita ni vklopljena za VLAN 120.','Stikalo zahtevam dodaja opcijo 82.','Uporabniška vrata morajo biti zaupanja vredna.'],
 why:'Med vmesniki s Trusted yes manjka Gi1/0/1, prek katerega pridejo odgovori strežnika. Tabela dodeljenih naslovov je zato prazna. Uporabniška vrata nikoli ne smejo biti zaupanja vredna.',
 fix:[[R('ASW-02','c'),'Odpri Gi1/0/1.','interface GigabitEthernet1/0/1'],[R('ASW-02','if'),'Zaupaj odgovorom DHCP.','ip dhcp snooping trust']]},
{id:'nat-maska',pid:'7n',dev:'RTR-HQ-01',mut:[['ip access-list standard nat-lan','permit 10.0.0.0 0.255.255.255','permit 10.0.0.0 0.0.0.255']],
 o:{'show access-lists':`Standard IP access list NAT-LAN
    10 permit 10.0.0.0, wildcard bits 0.0.0.255`,'show ip nat translations':'Total number of translations: 0','show ip nat statistics':natst(0,0)},
 v:['Seznam NAT-LAN ima napačno obrnjeno masko in ne zajame omrežij 10.1.x.0.','Manjka oznaka zunanjega vmesnika.','Manjka beseda overload, zato dela samo en odjemalec.','Prevajanje uporablja napačen seznam.'],
 why:'Maska 0.0.0.255 zajame le 10.0.0.0–10.0.0.255, zato ni nobenega zadetka. Notranji in zunanji vmesniki so v show ip nat statistics pravilni.',
 fix:[[R('RTR-HQ-01','c'),'Odpri seznam NAT-LAN.','ip access-list standard NAT-LAN'],[R('RTR-HQ-01','std-nacl'),'Odstrani napačno vrstico.',['no permit 10.0.0.0 0.0.0.255','no 10']],[R('RTR-HQ-01','std-nacl'),'Dovoli 10.0.0.0/8.','permit 10.0.0.0 0.255.255.255']]},
{id:'bgp-as',pid:'4c',dev:'RTR-HQ-01',mut:[['router bgp 65001','neighbor 203.0.113.1 remote-as 64496','neighbor 203.0.113.1 remote-as 64469']],
 o:{'show ip bgp summary':bgp(64469,'Idle'),'show ip interface brief':brief(HQIF)},
 v:['Sosed ima napačno številko AS (64469 namesto 64496).','Naslov soseda je napačen.','Vmesnik proti ponudniku je ugasnjen.','Lastna številka AS je napačna.'],
 why:'Stolpec AS kaže 64469 – zamenjani števki. Stanje je Idle, ker ponudnik odpre sejo z AS 64496 in se ne ujema. Naslov 203.0.113.1 in lastni AS 65001 sta pravilna.',
 fix:[[R('RTR-HQ-01','c'),'Odpri BGP 65001.','router bgp 65001'],[R('RTR-HQ-01','router'),'Popravi AS soseda na 64496.','neighbor 203.0.113.1 remote-as 64496']]},
{id:'eigrp-pasiven',pid:'5c',dev:'RTR-BR-01',mut:[['router eigrp wan>address-family ipv4 unicast autonomous-system 100>af-interface tunnel2','no passive-interface',null]],
 o:{'show ip eigrp neighbors':eig(100,[['172.16.11.1','Tu1']]),'show ip interface brief':brief([['GigabitEthernet0/0/1','unassigned','up','up'],['GigabitEthernet0/0/1.100','10.10.100.1','up','up'],['GigabitEthernet0/1/0','203.0.113.10','up','up'],['Loopback0','10.255.0.21','up','up'],['Tunnel1','172.16.11.2','up','up'],['Tunnel2','172.16.21.2','up','up']]),'show crypto ikev2 sa':ike([['1','203.0.113.10','203.0.113.2'],['2','203.0.113.10','203.0.113.6']])},
 v:['Tunnel2 je v EIGRP pasiven, zato ni sosedstva z RTR-HQ-02.','Omrežje tunela Tunnel2 ni oglašeno v EIGRP.','Zaščita tunela Tunnel2 ni vzpostavljena.','Tunnel2 ima napačen naslov IP.'],
 why:'Tunel je up/up in IKEv2 je READY za obe strani, sosed pa je samo na Tu1. V konfiguraciji je network 172.16.21.0 prisoten, manjka pa izjema no passive-interface za Tunnel2.',
 fix:[[R('RTR-BR-01','c'),'Odpri EIGRP WAN.','router eigrp WAN'],[R('RTR-BR-01','router'),'Odpri address-family z AS 100.','address-family ipv4 unicast autonomous-system 100'],[R('RTR-BR-01','router-af'),'Odpri nastavitve za Tunnel2.','af-interface Tunnel2'],[R('RTR-BR-01','router-af-interface'),'Dovoli sosedstvo.','no passive-interface']]},
{id:'eigrp-pot',pid:'5c',dev:'RTR-BR-01',mut:[['interface tunnel1','bandwidth 1024','bandwidth 512'],['interface tunnel2','bandwidth 512','bandwidth 1024']],
 o:{'show ip route eigrp':`Gateway of last resort is 203.0.113.9 to network 0.0.0.0\n\n${rtE('[90/51205120] via 172.16.21.1, 00:10:44, Tunnel2')}`,'show ip eigrp neighbors':eig(100,[['172.16.11.1','Tu1'],['172.16.21.1','Tu2']]),'show interfaces Tunnel1':tun(1,'172.16.11.2','RTR-HQ-01','203.0.113.2',512),'show interfaces Tunnel2':tun(2,'172.16.21.2','RTR-HQ-02','203.0.113.6',1024)},
 v:['Pasovni širini tunelov sta zamenjani, zato je primarna pot prek RTR-HQ-02.','Sosedstvo EIGRP z RTR-HQ-01 ni vzpostavljeno.','Tunnel1 ima napačen cilj.','RTR-HQ-01 ne oglašuje združene poti.'],
 why:'Soseda sta oba, a pot gre prek Tunnel2. Tunnel1 ima BW 512, Tunnel2 1024 – naloga zahteva ravno obratno.',
 fix:[[R('RTR-BR-01','c'),'Odpri Tunnel1.','interface Tunnel1'],[R('RTR-BR-01','if'),'Nastavi 1024 Kb.','bandwidth 1024'],[R('RTR-BR-01','if'),'Odpri Tunnel2.','interface Tunnel2'],[R('RTR-BR-01','if'),'Nastavi 512 Kb.','bandwidth 512']]},
{id:'tunel-cilj',pid:'5a',dev:'RTR-BR-01',mut:[['interface tunnel2','tunnel destination 203.0.113.6','tunnel destination 203.0.113.14']],
 o:{'show interfaces Tunnel2':tun(2,'172.16.21.2','RTR-HQ-02','203.0.113.14',512),'show crypto ikev2 sa':ike([['1','203.0.113.10','203.0.113.2']]),'show ip eigrp neighbors':eig(100,[['172.16.11.1','Tu1']])},
 v:['Cilj tunela Tunnel2 je RTR-BR-02 namesto RTR-HQ-02.','Izvor tunela Tunnel2 je napačen vmesnik.','Naslov IP tunela Tunnel2 je iz napačnega omrežja.','Tunnel2 nima zaščite IPsec.'],
 why:'V podrobnem izpisu je destination 203.0.113.14 – to je RTR-BR-02. RTR-HQ-02 ima 203.0.113.6. Tunel je kljub temu up/up, ker ima pot do cilja; zato je treba pogledati naslov.',
 fix:[[R('RTR-BR-01','c'),'Odpri Tunnel2.','interface Tunnel2'],[R('RTR-BR-01','if'),'Nastavi cilj na RTR-HQ-02.','tunnel destination 203.0.113.6']]},
{id:'ike-dh',pid:'5b',dev:'RTR-HQ-01',mut:[['crypto ikev2 proposal ikev2_proposal','group 14','group 5']],
 o:{'show crypto ikev2 sa':'','show crypto ikev2 proposal':prop('DH_GROUP_1536_MODP/Group 5'),'show ip eigrp neighbors':eig(100,[]),'show ip interface brief':brief(HQIF)},
 v:['Proposal uporablja skupino DH 5 namesto 14.','Skupni ključ se ne ujema.','Proposal uporablja napačno šifriranje.','Na tunelih ni uporabljen profil IPsec.'],
 why:'Ni nobene zveze IKEv2. Proposal kaže DH Group 5; podružnici ponujata 14, zato se strani ne dogovorita. Šifriranje in integriteta sta pravilna, ključ v konfiguraciji tudi.',
 fix:[[R('RTR-HQ-01','c'),'Odpri proposal IKEv2_PROPOSAL.','crypto ikev2 proposal IKEv2_PROPOSAL'],[R('RTR-HQ-01','ikev2-proposal'),'Nastavi skupino DH 14.','group 14']]},
{id:'povzetek',pid:'5d',dev:'RTR-HQ-01',mut:[['af-interface tunnel1','summary-address 10.1.0.0 255.255.192.0','summary-address 10.1.0.0 255.255.224.0'],['af-interface tunnel2','summary-address 10.1.0.0 255.255.192.0','summary-address 10.1.0.0 255.255.224.0']],
 o:{'show ip route eigrp':`Gateway of last resort is 203.0.113.1 to network 0.0.0.0

      10.0.0.0/8 is variably subnetted, 17 subnets, 5 masks
D        10.1.0.0/19 is a summary, 00:21:10, Null0
D        10.10.100.0/24 [90/76805120] via 172.16.11.2, 00:20:58, Tunnel1
D        10.20.100.0/24 [90/76800640] via 172.16.12.2, 00:20:51, Tunnel2`,'show ip eigrp neighbors':eig(100,[['172.16.11.2','Tu1'],['172.16.12.2','Tu2']])},
 v:['Združena pot /19 ne zajame omrežja 10.1.40.0.','Združena pot je preširoka in zajame tudi podružnici.','Pot na Null0 pomeni, da se promet izgublja.','Združena pot ni nastavljena na obeh tunelih.'],
 why:'10.1.0.0/19 sega do 10.1.31.255, naloga pa zahteva omrežja do 10.1.40.0, torej /18 (do 10.1.63.255). Pot na Null0 je pri povzetku normalna – prepreči zanke.',
 fix:[[R('RTR-HQ-01','c'),'Odpri EIGRP WAN.','router eigrp WAN'],[R('RTR-HQ-01','router'),'Odpri address-family z AS 100.','address-family ipv4 unicast autonomous-system 100'],...[1,2].flatMap(n=>[...(n===2?[[R('RTR-HQ-01','router-af-interface'),'Zapusti nastavitve vmesnika.','exit-af-interface']]:[]),[R('RTR-HQ-01','router-af'),`Odpri nastavitve za Tunnel${n}.`,`af-interface Tunnel${n}`],[R('RTR-HQ-01','router-af-interface'),'Odstrani napačni povzetek /19.','no summary-address 10.1.0.0 255.255.224.0'],[R('RTR-HQ-01','router-af-interface'),'Oglašuj povzetek 10.1.0.0/18.','summary-address 10.1.0.0 255.255.192.0']])]},
{id:'ssh-verzija',pid:'1c',dev:'RTR-HQ-01',mut:[['','ip ssh version 2',null]],
 o:{'show ip ssh':ssh('1.99')},
 v:['Dovoljena je tudi verzija SSH 1, zahtevana je samo 2.','Prek oddaljenega dostopa je dovoljen tudi Telnet.','Ključ RSA je prekratek.','Prijava ne zahteva lokalnega uporabnika.'],
 why:'»version 1.99« pomeni, da naprava sprejme verziji 1 in 2. V konfiguraciji je na linijah transport input ssh in login local, ključ je 2048.',
 fix:[[R('RTR-HQ-01','c'),'Dovoli samo SSH verzije 2.','ip ssh version 2']]},
{id:'ntp-prefer',pid:'6a',dev:'ASW-02',mut:[['','ntp server 10.255.0.11 prefer','ntp server 10.255.0.11'],['','ntp server 10.255.0.12','ntp server 10.255.0.12 prefer']],
 o:{'show ntp associations':ntpa([['+','10.255.0.11','.LOCL.',1],['*','10.255.0.12','.LOCL.',1]]),'show ntp status':`Clock is synchronized, stratum 2, reference is 10.255.0.12
nominal freq is 250.0000 Hz, actual freq is 249.9976 Hz, precision is 2**10
system poll interval is 64, last update was 41 sec ago.`},
 v:['Prednostni strežnik je RTR-HQ-02 namesto RTR-HQ-01.','Naprava ni sinhronizirana.','RTR-HQ-01 ni dosegljiv.','Strežnika nimata ravni STRATUM 1.'],
 why:'Zvezdica je pri 10.255.0.12 (RTR-HQ-02). Oba strežnika sta dosegljiva (reach 377, st 1) in ura je sinhronizirana – napačna je samo prednost.',
 fix:[[R('ASW-02','c'),'RTR-HQ-01 naj bo prednostni strežnik.','ntp server 10.255.0.11 prefer'],[R('ASW-02','c'),'RTR-HQ-02 naj bo brez prednosti.','ntp server 10.255.0.12']]},
{id:'dhcp-prehod',pid:'7o',dev:'RTR-BR-01',mut:[['ip dhcp pool pe-100','default-router 10.10.100.1','default-router 10.10.100.10']],
 o:{'show ip dhcp binding':izpisi['RTR-BR-01'][1].o,'show ip interface brief':brief([['GigabitEthernet0/0/1','unassigned','up','up'],['GigabitEthernet0/0/1.100','10.10.100.1','up','up'],['GigabitEthernet0/1/0','203.0.113.10','up','up'],['Loopback0','10.255.0.21','up','up']])},
 v:['Odjemalci dobijo napačen privzeti prehod (10.10.100.10).','Odjemalci ne dobijo naslovov IP.','Izključeni so napačni naslovi.','Podvmesnik .100 nima naslova.'],
 why:'Naslovi se dodeljujejo pravilno od .11 naprej, zato je težava drugje: v bazenu PE-100 je default-router 10.10.100.10, usmerjevalnik pa ima 10.10.100.1. Tega show ip dhcp binding ne pokaže – pogledati je treba konfiguracijo.',
 fix:[[R('RTR-BR-01','c'),'Odpri bazen PE-100.','ip dhcp pool PE-100'],['RTR-BR-01(dhcp-config)#','Nastavi privzeti prehod 10.10.100.1.','default-router 10.10.100.1']]},
{id:'wan-ugasnjen',pid:'3f',dev:'RTR-HQ-01',mut:[['interface gigabitethernet0/1/0',null,'shutdown']],
 o:{'show ip interface brief':brief([HQIF[0],HQIF[1],['GigabitEthernet0/1/0','203.0.113.2','administratively down','down'],HQIF[3],['Tunnel1','172.16.11.1','up','down'],['Tunnel2','172.16.12.1','up','down']]),'show ip route static':`Gateway of last resort is not set

      198.51.100.0/29 is subnetted, 1 subnets
S        198.51.100.0 is directly connected, Null0`},
 v:['Vmesnik proti ponudniku je administrativno ugasnjen.','Kabel proti ponudniku je izklopljen.','Privzeta pot v konfiguraciji manjka.','Vmesnik proti ponudniku ima napačen naslov.'],
 why:'»administratively down« pomeni ukaz shutdown; izklopljen kabel bi kazal »down/down«. Privzeta pot je v konfiguraciji, a je ni v tabeli, ker je vmesnik ugasnjen – prav tako padeta tunela.',
 fix:[[R('RTR-HQ-01','c'),'Odpri Gi0/1/0.','interface GigabitEthernet0/1/0'],[R('RTR-HQ-01','if'),'Prižgi vmesnik.','no shutdown']]}
];
window.SHOW={izpisi,napake,T};
})();
