// Testi brez knjižnic: node test/odgovori.test.js
// Za vsak korak vsake vaje preveri, da:
//  1) je vsak podan odgovor sprejet kot pravilen (state 'done' ob Enter),
//  2) noben začetek pravilnega odgovora med tipkanjem ni obarvan rdeče (state != 'bad').
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');

// podatki vaj (nastavijo window.TRACKS)
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-topo.js','data-razlage.js'])vm.runInContext(read(f),ctx,{filename:f});

// iz app.js vzamemo samo logiko ujemanja (brez DOM-a) in vaje naslovov
const app=read('app.js');
const cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
const logic=cut('/* ---------- normalizacija Cisco','/* ---------- trener');
const addr=cut('const ADDR=','\nfunction icon(');
const dev=cut('const DEV=','\nconst LINKS=');
vm.runInContext(logic+'\n'+addr+'\n'+dev+'\nthis.API={compile,evaluate,stepGroups,explain,explainTyped,tabComplete,options,optTok,tokIos,tokQ,aliasOf,ph,ADDR,DEV};',ctx,{filename:'app.js (izsek)'});
const {compile,evaluate,stepGroups,explain,explainTyped,tabComplete,options,optTok,tokIos,tokQ,aliasOf,ph,ADDR,DEV}=ctx.API;

const labs=[];
ctx.window.TRACKS.forEach(t=>t.labs.forEach(l=>labs.push({l,mode:l.mode||t.mode})));
labs.push({l:ADDR,mode:ADDR.mode});

// kartice igre: vsak generator poženemo z več semeni, da pokrijemo naključne različice
const fails0=[];
function rng(seed){let x=seed*2654435761%4294967296||1;return()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296}}
for(const c of ctx.window.CARDS){
  const seen=new Map();
  for(let s=1;s<=60;s++){const r=rng(s);const out=c.gen({pick:a=>a[Math.floor(r()*a.length)]});
    if(!out.dev||!out.req||!out.steps.length)fails0.push(`kartica ${c.id}: manjka dev/req/steps`);
    if(!DEV[out.dev])fails0.push(`kartica ${c.id}: neznana naprava ${out.dev}`);
    out.steps.forEach(st=>seen.set(JSON.stringify(st),st))}
  labs.push({l:{id:'igra/'+c.id,steps:[...seen.values()]},mode:'ios'});
  // skupine (poljuben vrstni red): ukaz enega koraka ne sme biti sprejet kot drug korak iste skupine,
  // kartica mora biti rešljiva tudi z obratnim vrstnim redom znotraj skupin
  for(let sd=1;sd<=20;sd++){const r=rng(sd);const out=c.gen({pick:a=>a[Math.floor(r()*a.length)]});
    const K=out.steps.map(x=>compile(x,'ios',x[0]));
    for(const g of stepGroups(out.steps)){
      if(g.some(i=>out.steps[i][0]!==out.steps[g[0]][0]))fails0.push(`kartica ${c.id}: skupina z različnimi pozivi`);
      for(const a of g)for(const b of g)if(a!==b&&evaluate([].concat(out.steps[a][2])[0],K[b],true).state==='done')
        fails0.push(`kartica ${c.id}: »${[].concat(out.steps[a][2])[0]}« se ujema tudi s korakom ${b+1}`);
      const left=new Set(g);[...g].reverse().forEach(i=>{const ans=[].concat(out.steps[i][2])[0];
        const m=[...left].find(j=>evaluate(ans,K[j],true).state==='done');if(m===undefined)fails0.push(`kartica ${c.id}: obratni vrstni red ne gre`);else left.delete(m)})}}
}
// lekcija in kviz topologije
for(const [i,q] of [...ctx.window.LESSON.map((x,i)=>['lekcija #'+(i+1),x.q]),...ctx.window.TOPO_QUIZ.map((x,i)=>['kviz #'+(i+1),x])]){
  if(q.k==='click'){if(!q.a.length||q.a.some(d=>!DEV[d]))fails0.push(`${i}: neznana naprava v odgovoru`)}
  else if(!(q.a>=0&&q.a<q.o.length))fails0.push(`${i}: napačen indeks odgovora`)}
for(const x of ctx.window.LESSON)(x.hi||[]).forEach(d=>{if(!DEV[d])fails0.push(`lekcija ${x.t}: neznana naprava ${d}`)});

let steps=0,checks=0;const fails=fails0,noEx=[];
for(const {l,mode:labMode} of labs){
  l.steps.forEach((step,si)=>{
    steps++;
    const mode=step[4]||labMode;
    const answers=Array.isArray(step[2])?step[2]:[step[2]];
    const C=compile(step,mode,step[0]);
    const where=`${l.id} #${si+1} [${mode}]`;
    for(const ans of answers){
      checks++;
      if(l.id!=='naslovi'&&!explain(ans,mode))noEx.push(`${where}: ${ans}`);
      // 4) »?« na vsaki meji besed ponudi pravo nadaljevanje, na koncu <cr>
      if(mode==='ios'||mode==='ps'||mode==='sh'){
        const T=mode==='ios'?tokIos(ans):tokQ(ans,mode==='ps'),S=optTok(ans,mode);
        for(let k=0;k<=T.length;k++){checks++;
          const raw=k<T.length?ans.slice(0,T[k].a):ans+' ',o=options(raw,step[0],mode);
          if(k===T.length){if(!o.cr)fails.push(`${where} ? ne ponudi <cr> za: ${ans}`);break}
          const x=S[k],w=x.kw?x.s:(mode==='ios'&&aliasOf(x.s))||ph(x.s);
          if(!o.list.some(x=>x.w===w)){fails.push(`${where} ? pri »${raw}« ne ponudi »${w}«`);break}}
      }
      const r=evaluate(ans,C,true);
      if(r.state!=='done')fails.push(`${where} odgovor ni sprejet (${r.state}): ${ans}`);
      for(let n=1;n<=ans.length;n++){
        checks++;
        const pre=ans.slice(0,n),p=evaluate(pre,C,false);
        if(p.state==='bad'){fails.push(`${where} rdeče med tipkanjem pri »${pre}« (odgovor: ${ans})`);break}
      }
    }
  });
}

// 5) Tab dopolni kot IOS (enolična beseda med znanimi ukazi), razlaga razume okrajšave
const eq=(name,got,exp)=>{checks++;if(got!==exp)fails.push(`${name}: dobil »${got}«, pričakoval »${exp}«`)};
eq('Tab sw (if)',tabComplete('sw','ASW-02(config-if)#','ios'),'switchport ');
eq('Tab switchport mo',tabComplete('switchport mo','ASW-02(config-if)#','ios'),'switchport mode ');
eq('Tab int (config)',tabComplete('int','DSW-01(config)#','ios'),'interface ');
eq('Tab s presledkom',tabComplete('interface ','DSW-01(config)#','ios'),null);
eq('Tab neznano',tabComplete('xyz','DSW-01(config)#','ios'),null);
eq('Tab get-netad (ps)',tabComplete('Get-NetAd','[DC01] PS C:\\>','ps'),'get-netadapter ');
eq('Razlaga sw mo acc',(explainTyped('sw mo acc','ASW-02(config-if)#','ios')||{}).k,'switchport mode access');
eq('Razlaga int g1/0/1',(explainTyped('int g1/0/1','DSW-01(config)#','ios')||{}).k,'interface *');
eq('Razlaga vlan 110',(explainTyped('vlan 110','DSW-01(config)#','ios')||{}).k,'vlan *');
eq('Razlaga systemctl',(explainTyped('sudo systemctl enable --now chrony','admin@lin-db01:~$','sh')||{}).k,'systemctl enable');

// 3) vsak ukaz ima razlago (gumb »Razlaga«)
noEx.forEach(x=>fails.push('ni razlage: '+x));
console.log(`${labs.length} vaj, ${steps} korakov, ${checks} preverjanj`);
if(fails.length){console.log(`\n${fails.length} napak:`);fails.forEach(f=>console.log('  ✗ '+f));process.exit(1)}
console.log('✓ vsi testi uspešni');
