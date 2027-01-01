// Testi ukaza ping: vse možnosti na napravah Cisco, razširjeni ping in ping v vajah Windows ter Linux. Zagon: node test/ping.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-ios.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),i=app.indexOf('/* ---------- normalizacija Cisco'),j=app.indexOf('/* ---------- trener',i);
vm.runInContext(app.slice(i,j)+'\n'+read('mreza.js')+'\nthis.API={mrOmrezje,mr27,mrUkaz,mrVpr,mrPingNap,mrPingUkaz,sisPing,JE_SHOW,simNova,simVnos,mrKfg};',ctx,{filename:'app.js + mreza.js'});
const A=ctx.API,W=ctx.window,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const N=A.mr27('',[]),go=(d,c)=>{const r=A.mrUkaz(N,d,c,{});return r?r.t:'null'},J=(d,c,re)=>{const t=go(d,c);ok(`${d}: ${c} → ${t}`,re.test(t)&&!/undefined|NaN|null/.test(t))};

// 1) Cisco: možnosti ukaza
go('DSW-01','ping 10.255.0.12');J('DSW-01','ping 10.255.0.12',/Sending 5, 100-byte .* 10\.255\.0\.12, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent \(5\/5\)/);
J('DSW-01','ping 10.255.0.12 repeat 100',/Sending 100, [\s\S]*\n!{70}\n!{30}\nSuccess rate is 100 percent \(100\/100\)/);
J('DSW-01','do ping 10.255.0.12 source lo0 size 1400 timeout 1',/1400-byte .* timeout is 1 seconds:\nPacket sent with a source address of 10\.255\.0\.1\n!/);
J('DSW-01','ping ip 10.255.0.12',/!!!!!/);J('DSW-01','ping 10.255.0.1',/!!!!!/);J('DSW-01','ping 10.99.99.99',/\.\.\.\.\.\nSuccess rate is 0 percent \(0\/5\)$/);
J('DSW-01','ping 10.255.0.12 size 1600 df-bit',/DF bit set\n\.{5}/);J('DSW-01','ping 10.255.0.12 size 1400 df-bit',/DF bit set\n!{5}/);
J('DSW-01','ping 10.255.0.12 source 10.9.9.9',/Invalid source address/);J('DSW-01','ping RTR-HQ-01',/Unrecognized host/);
ok('ip host',/!!!/.test((()=>{const s=A.simNova('l3');['conf t','ip host BR 10.255.0.21','interface lo0','ip address 10.255.0.21 255.255.255.255','no shutdown'].forEach(x=>A.simVnos(s,x));return A.mrUkaz(A.mr27('DSW-01',s.log),'DSW-01','ping br',{}).t})()));
for(const c of ['ping 1.1.1.1','do ping 1.1.1.1','pin 1.1.1.1','traceroute 1.1.1.1'])ok('izpis: '+c,A.JE_SHOW.test(c));

// 2) razširjeni ping: iz odgovorov nastane veljaven ukaz
const V=(raw,p,O)=>{const L=A.mrVpr(raw,p,false);ok(`${p}${raw}: vprašanja`,L&&L[0].t==='p'&&L[1].k==='cilj');return A.mrPingUkaz(raw,O)};
ok('razširjeni ping',V('ping','DSW-01#',{cilj:'10.255.0.12',repeat:'10',size:'',timeout:'',ext:'y',source:'Loopback 0','df-bit':'yes'})==='ping 10.255.0.12 repeat 10 source Loopback0 df-bit');
ok('do ping',V('do ping','DSW-01(config-if)#',{cilj:'10.255.0.12'})==='do ping 10.255.0.12');ok('traceroute',V('traceroute','DSW-01#',{cilj:'10.255.0.12',source:'lo0'})==='traceroute 10.255.0.12 source lo0');
J('DSW-01','ping 10.255.0.12 repeat 10 source Loopback0 df-bit',/!{10}\nSuccess rate is 100 percent \(10\/10\)/);J('DSW-01','traceroute 10.255.0.12 source lo0',/Tracing the route to 10\.255\.0\.12/);
ok('napačni odgovori',A.mrPingNap('cilj','')&&A.mrPingNap('repeat','x')&&!A.mrPingNap('repeat','')&&!A.mrPingNap('cilj','10.1.1.1'));ok('ping z naslovom ne sprašuje',!A.mrVpr('ping 10.1.1.1','X#',false));

// najeti naslov DHCP odgovori na ping tudi brez predhodnega »show ip dhcp …«
{const L=A.mrKfg([['ip dhcp pool P'],['network 10.9.9.0 255.255.255.0','ip dhcp pool P'],['default-router 10.9.9.1','ip dhcp pool P'],['interface GigabitEthernet0/0/0'],['ip address 10.9.9.1 255.255.255.0','interface GigabitEthernet0/0/0'],['no shutdown','interface GigabitEthernet0/0/0']].map(([c,o])=>({r:c,c,x:o?[o.toLowerCase()]:[]})));
const M=A.mrOmrezje({naprave:[{id:'R1',t:'r',L}],povezave:[['R1','G0/0/0','PC','']],konci:[{id:'PC',t:'pc',ip:[],dhcp:true}],bgp:{}}),t=A.mrUkaz(M,'R1','ping 10.9.9.2',{}).t;ok('ping na najeti naslov: '+t,/!!!/.test(t))}

// 3) Windows in Linux: v vsaki lupini iz vaj dela ping nase, na sosede in na neznano ime
const P=new Map();for(const t of W.TRACKS)if(t.id!=='cisco')for(const l of t.labs)l.steps.forEach(s=>{const m=s[4]||l.mode||t.mode;if(m==='ps'&&/^\[[\w-]+\] PS/.test(s[0])||m==='sh'&&/^[\w-]+@[\w-]+:.*[#$]$/.test(s[0]))P.set(s[0],m)});
ok('lupine najdene',P.size>8);const S=(c,p,m,re)=>{const t=A.sisPing(c,p,m);ok(`${p} ${c} → ${t}`,t!==null&&re.test(t)&&!/undefined|NaN|null/.test(t))};
P.forEach((m,p)=>{const w=m==='ps';S('ping localhost',p,m,w?/Reply from 127\.0\.0\.1/:/64 bytes from 127\.0\.0\.1/);S('ping 8.8.8.8',p,m,/100% (packet )?loss/);S('ping ni-takega',p,m,w?/could not find host ni-takega/:/ni-takega: Name or service not known/);S('ping',p,m,/usage/i);
  S('ping '+(/^(\[WIN-|\w+@lin-node)/.test(p)?'win-ad01.creditbank.local':/@(lin-|lab-)/.test(p)?'lin-db01':'dc01.skills.local'),p,m,w?/Reply from 10\.1\.40\.10: bytes=32/:/64 bytes from [\s\S]*0% packet loss/)});
S('ping -n 2 10.1.40.11','[DC01] PS C:\\>','ps',/Sent = 2, Received = 2/);S('ping 10.1.40.99','[DC01] PS C:\\>','ps',/Reply from 10\.1\.40\.10: Destination host unreachable/);
S('ping -c 3 192.168.50.1','root@lin-db01:~#','sh',/icmp_seq=3 ttl=255[\s\S]*3 packets transmitted, 3 received/);S('ping zabbix.lab.local','root@lin-db01:~#','sh',/lin-zbx01\.lab\.local \(192\.168\.50\.12\)[\s\S]*\^C/);
ok('ni ping',A.sisPing('ip a','root@lin-db01:~#','sh')===null&&A.sisPing('ping x','MariaDB [(none)]>','sh')===null&&A.sisPing('ping x','/etc/hosts ›','txt')===null);

console.log(fails.length?fails.slice(0,30).join('\n')+`\n${fails.length} od ${checks} napak`:`ping: ${checks} preverjanj ok`);process.exit(fails.length?1:0);
