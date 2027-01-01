#!/usr/bin/env node
// Delitev dela (data-napr.js, p.loci): brez izbrane teme ni nalog za dostop (ime, gesla, SSH, VTY) in ne za vrata stikal. Zagon: node test/loci.test.js [i/n]
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),[DEL,N]=(process.argv[2]||'0/1').split('/').map(Number);
const app=fs.readFileSync(path.join(R,'app.js'),'utf8'),html=fs.readFileSync(path.join(R,'index.html'),'utf8');
const ctx={console,setTimeout,clearTimeout,performance};ctx.window=ctx;vm.createContext(ctx);
for(const f of [...html.matchAll(/<script src="(data-[\w-]+\.js|vrstni-red\.js|mreza\.js|navodila-txt\.js)/g)].map(m=>m[1]))vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),ctx,{filename:f});
const W=ctx,seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fails=[];let checks=0;const ok=(t,x)=>{checks++;if(!x)fails.push(t)},u=s=>[].concat(s[2])[0];
const SW=W.SCEN_PODR.find(x=>x[0]==='switching')[3],ids=W.SCENS.map(s=>s.id).filter(x=>!SW.includes(x)),L=[...ids.map(x=>[x]),...ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b])),ids];
const DOST=/^(line |login local|transport input|access-class|ipv6 access-class|exec-timeout|ip ssh|crypto key|enable (secret|password)|privilege exec|login (block|on-)|banner)/,VRATA=/^(switchport (mode|access|trunk|voice|nonegotiate)|vlan \d)/;
const gen=(I,s,t27,o)=>{const p=W.SCEN_P(seeded(s),true);Object.assign(p,{t27,loci:true,dod:{vsi:true}},o);return W.SCEN_GEN(W.SCEN_MIX(I),p)},uk=o=>o.tasks.flatMap(t=>t.steps.map(u));
L.forEach((I,k)=>{if(k%N!==DEL)return;for(const t27 of [false,true])for(let s=1;s<=(I.length===1?8:1);s++){const o=gen(I,k*7+s,t27),id=`${I.join('+')}${t27?'@27':''}#${k*7+s}`,C=uk(o),H=W.SCEN_HARD(W.SCEN_MIX(I),o,{osn:false});
  ok(id+': ni nalog',o.tasks.length);
  if(!I.includes('utrd')){const x=C.find(c=>DOST.test(c)&&!(/^banner/.test(c)&&I.includes('mgmt')));ok(`${id}: dostop »${x}«`,!x)}
  const v=C.find(c=>VRATA.test(c));ok(`${id}: vrata stikala »${v}«`,!v);
  ok(id+': navodilo zahteva VLAN-e ali trunk',!/VLAN-e ustvari|nastavi kot trunk|\*\*VLAN-e\*\*/.test(H.goal));ok(id+': undefined',!/undefined/.test(H.goal+JSON.stringify(o.tasks)));
  if(I.includes('intervlan')){const P=(o.pre||[]).flatMap(t=>t.steps.map(u));ok(id+': VLAN-i niso že nastavljeni',P.some(c=>VRATA.test(c)));ok(id+': usmerjanja ni',C.some(c=>/^(interface Vlan|encapsulation dot1Q)/i.test(c)))}}});
if(DEL===0){ // izbrano je v nalogi
  for(const t27 of [false,true]){ok('vlan ostane',uk(gen(['intervlan','vlan'],5,t27)).some(c=>VRATA.test(c)));const C=uk(gen(['mgmt'],5,t27,{dostop:true}));ok('dostop ostane',C.some(c=>/^ip ssh version 2/.test(c))&&C.some(c=>/^enable secret/.test(c)))}
  ok('brez p.loci enako kot prej',uk(gen(['intervlan'],5,false,{loci:false})).some(c=>VRATA.test(c)))}
console.log(`delitev ${DEL+1}/${N}: ${checks} preverjanj`);if(fails.length){console.error(`✗ ${fails.length} napak\n`+[...new Set(fails)].slice(0,25).join('\n'));process.exit(1)}console.log('✓ delitev v redu');
