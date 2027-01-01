// Test cele konfiguracije naenkrat (cfgVrstice, cfgRazdeli, cfgZac v app.js): prilepljena rešitev da 100 % v simulatorju in v Izpitu.
// Zagon: node test/prilepi.test.js [del/delov]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\nfunction mrUpr(){return null}\nthis.API={seeded,examModel,examInput,ansOf,simNova,simVnos,simOceni,cfgVrstice,cfgRazdeli,cfgZac,cfgCist,vrsticeOS,tujZnak};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,A=ctx.API,[DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),fails=[];let checks=0;
const ok=(n,a)=>{checks++;if(!a)fails.push(n)},je=(n,a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);ok(`${n}: ${x} namesto ${y}`,x===y)};

/* 1) čiščenje besedila */
if(!DEL){
  je('glava in komentarji',A.cfgVrstice('Building configuration...\r\n\r\nCurrent configuration : 1200 bytes\n!\nversion 17.9\nhostname R1\n!\ninterface Gi0/0\n ip address 10.0.0.1 255.255.255.0\n!\nend'),['hostname R1','interface Gi0/0','ip address 10.0.0.1 255.255.255.0','end']);
  je('pozivi',A.cfgVrstice('R1#conf t\nR1(config)#int g0/0\nR1(config-if)# no shut\nR1(config-if)#'),['conf t','int g0/0','no shut']);
  je('banner v več vrsticah',A.cfgVrstice('banner motd ^C\nSamo za\npooblascene\n^C\nline con 0'),['banner motd #Samo za pooblascene#','line con 0']);
  je('banner v eni vrstici',A.cfgVrstice('banner motd #Samo za pooblascene#\nbanner motd ^CStop^C'),['banner motd #Samo za pooblascene#','banner motd #Stop#']);
  je('ključ RSA',A.cfgVrstice('crypto key generate rsa\n2048\nyes\nip ssh version 2'),['crypto key generate rsa modulus 2048','ip ssh version 2']);
  je('ena naprava',A.cfgRazdeli('int g0/0\nno shut',['R1','R2'],'R2'),[['R2',['int g0/0','no shut']]]);
  je('po hostname',A.cfgRazdeli('en\nconf t\nhostname R1\nint g0/0\nend\nen\nconf t\nhostname R2\nint g0/1',['R1','R2'],'R1'),[['R1',['en','conf t','hostname R1','int g0/0']],['R2',['end','en','conf t','hostname R2','int g0/1']]]);
  je('po komentarju',A.cfgRazdeli('! ==== R2 ====\nint g0/1\n!\n! R1\nint g0/0',['R1','R2'],'R1'),[['R2',['int g0/1']],['R1',['int g0/0']]]);
  je('po pozivu',A.cfgRazdeli('R1(config)#int g0/0\nR2(config)#int g0/1',['R1','R2'],'R2'),[['R1',['int g0/0']],['R2',['int g0/1']]]);
  je('prazno',A.cfgRazdeli('!\n\nconf t\n',['R1'],'R1'),[]);
  je('brez conf t',A.cfgZac(['hostname R1'],true),['configure terminal','hostname R1']);je('enable secret ni enable',A.cfgZac(['enable secret x'],true)[0],'configure terminal');je('s conf t',A.cfgZac(['conf t'],true),['conf t'])}

/* 1b) besedilo iz Beležnice, Worda in terminala */
if(!DEL){
  const V=(n,t,L)=>je(n,A.cfgVrstice(t),L);
  V('BOM, nedeljivi presledki, tabulator','\ufeffhostname\u00a0R1\r\n\tip\u2009domain name x.si\r\n',['hostname R1','ip domain name x.si']);
  V('dolgi vezaj in narekovaji','switchport trunk allowed vlan 10\u201320\nevent manager applet A\naction 1 cli command \u201ewr\u201c'.replace('\u201e','\u201c'),['switchport trunk allowed vlan 10-20','event manager applet A','action 1 cli command "wr"']);
  V('nevidni znaki','no\u200b shutdown\nex\u00adit',['no shutdown','exit']);
  V('stari Mac in Unicode konci vrstic','int g0/0\rno shut\u2028exit',['int g0/0','no shut','exit']);
  V('komentarji','# OSPF\n// R1\n--- R1 ---\n==== \nR1:\nrouter ospf 1 ! proces\npassive-interface default // vsi\ndescription A ! B',['router ospf 1','passive-interface default','description A ! B']);
  V('oštevilčeni seznam','1. conf t\n2) int g0/0\n\u2022 no shut\n- exit\n10 permit ip any any',['conf t','int g0/0','no shut','exit','10 permit ip any any']);
  V('dnevnik terminala','R1#sh ip int brief\nInterface   IP-Address\nGi0/0  10.0.0.1 YES manual up up\nR1#conf t\nEnter configuration commands, one per line.  End with CNTL/Z.\nR1(config)#int g0/9\n                  ^\n% Invalid input detected at \'^\' marker.\n*Dec 31 10:11:12.123: %SYS-5-CONFIG_I: Configured\nR1(config)#int g0/0',['sh ip int brief','conf t','int g0/9','int g0/0']);
  V('running-config s pozivom','R1#show run\nBuilding configuration...\nhostname R1\nint g0/0',['show run','hostname R1','int g0/0']);
  V('show, nato ukazi brez poziva','R1#sh ip route\nC 10.0.0.0\nconf t\nint g0/0',['sh ip route','conf t','int g0/0']);
  V('modulus v pogovoru','R1(config)#crypto key generate rsa\nThe name for the keys will be: R1.x.si\nHow many bits in the modulus [512]: 4096',['crypto key generate rsa modulus 4096']);
  V('ena vrstica','ip route 0.0.0.0 0.0.0.0 203.0.113.1\r\n',['ip route 0.0.0.0 0.0.0.0 203.0.113.1']);
  V('vrstni red odstavkov ostane','a b\n\n\nc d',['a b','c d']);
  ok('šumnik v ukazu ostane napaka',A.tujZnak(A.cfgCist('no shutdown\u017e')));ok('počiščen ukaz ni tuj',!A.tujZnak(A.cfgCist('vlan 10\u201320')));
  je('po naslovu //',A.cfgRazdeli('// R1\nint g0/0\n--- R2 ---\nint g0/1',['R1','R2'],'R2'),[['R1',['int g0/0']],['R2',['int g0/1']]]);
  je('Linux',A.vrsticeOS('# namestitev\n[root@l1 ~]# dnf install -y \\\n   httpd\nuser@l1:~$ ls\n$ id\n\n#!/bin/bash','sh'),['dnf install -y httpd','ls','id','#!/bin/bash']);
  je('PowerShell',A.vrsticeOS('PS C:\\Users\\A> Get-Service `\n  dns\n# x\nC:\\>ipconfig','ps'),['Get-Service dns','ipconfig']);
  je('SQL',A.vrsticeOS('-- baza\nmysql> SHOW DATABASES;\nMariaDB [(none)]> USE a;','sql'),['SHOW DATABASES;','USE a;'])}

/* 2) rešitve vseh scenarijev, prilepljene za vse naprave hkrati */
const ids=W.SCENS.map(s=>s.id),L=[];ids.forEach(id=>{for(let s=1;s<=6;s++)for(const z of [false,true])L.push([[id],s,z])});{const r=A.seeded(17);r();for(let k=1;k<=60;k++){const I=ids.filter(()=>r()<.2);if(I.length>1)L.push([I,k,k%2===0])}}
let napr=0;
L.forEach(([I,sd,z],n)=>{if(n%DELOV!==DEL)return;const p=W.SCEN_P(A.seeded(sd),true);p.t27=z;const sc=W.SCEN_MIX(I),H=W.SCEN_HARD(sc,W.SCEN_GEN(sc,p)),D=H.devs.map(d=>d.dev),kje=`${I.join('+')}${z?'@27':''}#${sd}`;
  // koraki po ukazu v privilegiranem načinu nimajo svojega conf t: v konzoli ga uporabnik vpiše
  const vrs=(d,poz)=>{let ex=false;return d.steps.flatMap(s=>{const c=A.ansOf(s),e=!/\(/.test(s[0]),R=[];if(ex&&!e)R.push((poz?d.dev+'#':'')+'conf t');if(e&&!ex)R.push((poz?d.dev+'(config)#':'')+'end');ex=(e||/^end$/.test(c))&&!/^conf/.test(c);R.push((poz?s[0].replace(/^(Router|Switch)(?=[(#>])/,d.dev)+' ':'')+c);return R}).join('\n')};
  [H.devs.map(d=>`! ${d.dev}\n${vrs(d)}\nend`).join('\n!\n'),H.devs.map(d=>vrs(d,true)).join('\n')].forEach((t,v)=>{
    const B=A.cfgRazdeli(t,D,D[0]);ok(`${kje} (${v}): naprave`,D.every(d=>B.some(x=>x[0]===d)));
    B.forEach(([d,V])=>{napr++;const x=H.devs.find(y=>y.dev===d),M=A.examModel(x.steps),s=A.simNova(x.t);A.cfgZac(V,true).forEach(c=>A.simVnos(s,c));const r=A.simOceni(M,s.log);
      ok(`${kje} (${v}) ${d}: simulator ${r.ok} / ${r.n}, manjka ${r.rows.filter(y=>!y.ok).map(y=>A.ansOf(y.it.s)).slice(0,3).join(' | ')}`,r.ok===r.n);
      const S={lvl:'exec',path:'',done:new Set()},bad=A.cfgZac(V,true).filter(c=>A.examInput(M,S,c).k==='bad');ok(`${kje} (${v}) ${d}: izpit zavrne ${bad.slice(0,3).join(' | ')}`,!bad.length);ok(`${kje} (${v}) ${d}: izpit ${S.done.size} / ${M.items.length}, manjka ${M.items.filter(i=>!S.done.has(i)).map(i=>A.ansOf(i.s)).slice(0,3).join(' | ')}`,S.done.size===M.items.length)})})});
console.log(`prilepi ${DEL+1}/${DELOV}: ${napr} naprav, ${checks} preverjanj`);
if(fails.length){console.log(`\n${fails.length} napak:\n`+fails.slice(0,20).map(f=>'  ✗ '+f).join('\n'));process.exit(1)}console.log('✓ prilepljena konfiguracija v redu');
