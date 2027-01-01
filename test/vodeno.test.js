// Testi vodenega načina scenarijev (data-vodeno.js): razlaga vsake teme, naloge in ukaza, izvor vrednosti in stanje omrežja po vsaki nalogi.
// Zagon: node test/vodeno.test.js [del/delov], npr. 0/2 – deli so neodvisni in lahko tečejo hkrati. Brez argumenta teče vse.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-vodeno.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js','data-anim.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('const ADDR=','\nfunction icon(')+'\n'+read('mreza.js')+'\nthis.API={seeded,examModel,mrScen,mrVodeno,mrKd,mrUkaz,mrObmocja,OBM_P,explain};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,V=W.VODENO,{seeded,examModel,mrScen,mrVodeno,mrKd,mrUkaz,mrObmocja,OBM_P,explain}=ctx.API,[DEL,DELOV]=((process.argv||[])[2]||'0/1').split('/').map(Number),fails=[];let checks=0;
const ok=(n,a)=>{checks++;if(!a&&fails.length<400)fails.push(n)},a0=s=>[].concat(s[2])[0].trim();
// oznake v besedilu: vsak [[ in ** ima svoj konec, prikaz ne pusti ostankov
const lepo=(id,t)=>ok(`${id}: besedilo »${t}«`,typeof t==='string'&&t.trim()&&!/\{dev\}|\$\d|undefined/.test(t)&&!/\[\[|\]\]|\*\*/.test(t.replace(/\[\[(.+?)\]\]/g,'$1').replace(/\*\*(.+?)\*\*/g,'$1')));
const S=W.SCENS.map(s=>s.id);
if(DEL===0){S.forEach(id=>{const u=V.UVOD[id];ok('tema brez uvoda: '+id,u);if(!u)return;[u.p,...u.k,...u.b.flat()].forEach(t=>lepo('uvod '+id,t));ok('uvod brez animacije: '+id,W.ANIM.some(a=>a.id===V.anim(id)))});Object.keys(V.UVOD).forEach(id=>ok('uvod za neznano temo '+id,S.includes(id)))}
// posamezne teme (z naslavljanjem in brez), nekaj parov, področja in vse teme skupaj
const L=[];S.forEach((a,i)=>{for(let s=1;s<=8;s++)for(const ad of [true,false])L.push([a,s,ad]);L.push([a+'+'+S[(i+1)%S.length],i+3,true],[a+'+'+S[(i+7)%S.length],i+5,false])});W.SCEN_PODR.forEach((p,i)=>L.push([p[3].join('+'),i+2,true]));L.push([S.join('+'),4,true]);
// isto na topologiji SloSkills 2027 (data-2027.js), vsaka tema z 12 semeni
L.push(...L.map(x=>[...x,1]));S.forEach(a=>{for(let s=9;s<=20;s++)L.push([a,s,true,1])});
const vid=new Set();
L.forEach(([sid,sd,addr,t27],n)=>{if(n%DELOV!==DEL)return;const sc=W.SCEN_ID(sid),p=W.SCEN_P(seeded(sd),addr);p.t27=t27;const out=W.SCEN_GEN(sc,p),id=`vodeno ${sc.id}${t27?'@2027':''}#${sd}${addr?'':' brez naslavljanja'}`,tab=W.TOPO_TAB(out.topo).tab,K=mrKd(sc,out),ST={},OD=[],TM={};
  out.tasks.forEach(t=>{ok(`${id}: privilegirani način v navodilu: ${t.req}`,!/privilegirani način/.test(t.req)||!/^Preveri/.test(t.title));t.steps=V.koraki(t);ok(`${id}: »${t.title}« ima korak end`,t.steps.length&&!t.steps.some(s=>a0(s)==='end'))});
  out.tasks.forEach((t,i)=>{const X=ST[t.dev]=ST[t.dev]||[];OD[i]=X.length;X.push(...t.steps)});Object.keys(ST).forEach(d=>{TM[d]=examModel(ST[d])});
  const po=j=>{const G={};out.tasks.forEach((t,i)=>{const X=G[t.dev]=G[t.dev]||new Set();if(i<=j)t.steps.forEach((_,q)=>X.add(OD[i]+q))});return mrVodeno(out,K,TM,(d,it)=>it.I.some(q=>G[d].has(q)))};
  out.tasks.forEach((t,j)=>{const v=V.korak(t),N=po(j);ok(`${id}: naloga »${t.title}« nima razlage`,v);if(!v)return;lepo(id,v.z);lepo(id,v.g);
    if(v.c){const y=mrUkaz(N,t.dev,v.c,{});ok(`${id}: ${t.dev} ${v.c}: ${y&&y.t}`,y&&y.k==='out')}else ok(`${id}: »${t.title}« ne pokaže stanja`,t.steps.some(s=>/^(show|ping)/.test(a0(s))));
    t.steps.forEach(s=>{const c=a0(s),x=V.ukaz(c,t.dev,t.title)||(explain(c,'ios')||{}).t,k=V.kje(c,t.dev,tab,out.topo);if(!vid.has(c)){vid.add(c);ok(`${id}: ukaz brez razlage: ${c}`,x);if(/TFTP/.test(t.title))ok(`${id}: razlaga NAT pri TFTP: ${c}`,!/NAT/.test(x));if(x)lepo(id,x)}
      k.forEach(y=>ok(`${id}: ${c}: ${y.v} = ${y.t}`,y.v&&y.t&&!/undefined|NaN|null/.test(y.v+y.t)));
      // vsak naslov v ukazu ima izvor (izjema: konec izključenega obsega DHCP, ki pri majhnem LAN-u pade iz omrežja)
      c.split(/\s+/).filter(z=>/^(\d{1,3}\.){3}\d{1,3}$/.test(z)&&!/^(0\.0\.0\.0|255\.255\.255\.255)$/.test(z)).forEach(z=>ok(`${id}: ${c}: od kod je ${z}?`,k.some(y=>y.v===z)||/excluded-address/.test(c)))});
    // tega, kar bodo naloge šele zahtevale, na napravi še ni
    const run=(mrUkaz(N,t.dev,'show running-config',{})||{}).t||'',nx=out.tasks.slice(j+1).filter(x=>x.dev===t.dev).flatMap(x=>x.steps.map(a0)).filter(c=>/^(router (bgp|ospf|eigrp)|interface Tunnel|ip nat (pool|inside source)|crypto |ip dhcp pool|ip access-list)/.test(c)),prej=new Set(out.tasks.slice(0,j+1).filter(x=>x.dev===t.dev).flatMap(x=>x.steps.map(a0)));
    (out.pre||[]).filter(x=>x.dev===t.dev).forEach(x=>x.steps.forEach(s=>prej.add(a0(s)))); // blok je odprl že nastavljeni del omrežja
    nx.filter(c=>!prej.has(c)).forEach(c=>ok(`${id}: po nalogi ${j+1} je na ${t.dev} že »${c}«`,!run.split('\n').some(l=>l.trim()===c)))});
  // območja na sliki: vsaka izbrana tema ima vsaj eno, vsaka povezava in naprava obstaja, vsaka nastavitvena naloga ve, kaj označiti
  {const TT=W.TOPO_TAB(out.topo),R=mrObmocja(TT.topo,TT.tab,K,out.pre),im=new Set(TT.topo.nodes.map(x=>x.id));sc.id.split('+').forEach(t=>ok(`${id}: tema ${t} na sliki nima območja`,R.some(r=>OBM_P[r.p][0].includes(t))));
   R.forEach(r=>ok(`${id}: območje ${r.ime}`,OBM_P[r.p]&&OBM_P[r.p][2]&&r.ime&&!/undefined|null/.test(r.ime)&&r.N.every(x=>im.has(x))&&r.L.every(x=>TT.topo.links[x])));
   if(sc.id.split('+').includes('bgp'))R.filter(r=>r.p==='bgp').forEach(r=>r.L.forEach(i=>{const l=TT.topo.links[i];ok(`${id}: BGP ni med usmerjevalnikom in ponudnikom`,/ISP/.test(l.a)!==/ISP/.test(l.b))}));
   out.tasks.forEach(t=>{if(/^(Naslovi|Preveri|Povezava proti)/.test(t.title))return;const c=t.steps.map(a0);ok(`${id}: naloga »${t.title}« nima območja na sliki`,t.obm?t.obm.ime&&t.obm.L.length+t.obm.N.length&&t.obm.L.every(i=>TT.topo.links[i])&&t.obm.N.every(x=>im.has(x)):R.some(r=>c.some(x=>OBM_P[r.p][1].test(x))))})}
  // po zadnji nalogi je stanje enako popolni rešitvi
  const A=po(out.tasks.length),B=mrScen(out,d=>K[d],d=>K[d]);Object.keys(K).forEach(d=>['show ip route','show ip interface brief','show interfaces trunk'].forEach(c=>{const x=mrUkaz(A,d,c,{}),y=mrUkaz(B,d,c,{});ok(`${id}: ${d} ${c} na koncu ni kot v rešitvi`,JSON.stringify(x)===JSON.stringify(y))}))});
console.log(`vodeno ${DEL+1}/${DELOV}: ${checks} preverjanj`);
if(fails.length){const G={};fails.forEach(f=>{const k=f.replace(/vodeno \S+/,'').replace(/[\d.]+/g,'#').slice(0,50);(G[k]=G[k]||[]).push(f)});console.log(Object.values(G).slice(0,40).map(g=>`${g.length}× ${g[0]}`).join('\n'));console.log(`✗ ${fails.length} napak`);process.exit(1)}console.log('✓ vodeno v redu');
