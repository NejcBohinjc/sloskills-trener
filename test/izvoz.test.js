// Izvoz vsake topologije v Packet Tracer z nastavitvami (pkt.js): začetno stanje vseh scenarijev, topologija 2027 in animacije.
// Vsaka datoteka mora biti veljaven XML brez ostankov predloge, vrata v konfiguraciji morajo na modelu obstajati, ukazov, ki jih PT ne pozna, ne sme biti, klasični EIGRP mora obdržati omrežja.
// Zagon: node test/izvoz.test.js [del/od]
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ctx={window:{},console,Uint8Array,Uint32Array,DataView,TextEncoder,TextDecoder,Blob,Response,CompressionStream,DecompressionStream,atob,crypto:globalThis.crypto||require('crypto').webcrypto};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js',...fs.readdirSync(root).filter(f=>/^data-anim/.test(f)),'pkt.js','data-pkt.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+cut('function icon(','function shuffle')+cut('function icon2(','// številka AS')+cut('function ptModel','\n}')+'\n}\n'+read('mreza.js')+'\n'+read('pregled.js')+'\nthis.API={seeded,mrKd,ptModel,ptxScen};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,{seeded,mrKd,ptModel,ptxScen}=ctx.API,P=W.PKT,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a&&fails.length<30)fails.push(n)},[del,od]=(process.argv[2]||'0/1').split('/').map(Number);
const lc=t=>t.toLowerCase(),naprave=x=>Object.fromEntries(x.split('<DEVICE>').slice(1).map(d=>[(/<NAME[^>]*>([^<]*)/.exec(d)||[])[1],{x:d,L:[...((/<RUNNINGCONFIG>([\s\S]*?)<\/RUNNINGCONFIG>/.exec(d)||[])[1]||'').matchAll(/<LINE>([\s\S]*?)<\/LINE>/g)].map(q=>q[1])}]));
const NE=/bfd|crypto ikev2|ipsec profile|tunnel protection|vrrp|spanning-tree (mode )?mst|udld|errdisable|route-map|prefix-list|af-interface|address-family|af4|ip sla|^track|interface range|^\s*(write|copy|end\b.+)/i;
async function preveri(k,o,surovo){let x;try{x=await P.xml(o.T,ptModel,[],o.X)}catch(e){ok(k+': '+e.message,false);return null}
  ok(k+': ostanek predloge '+(/.{20}(@[A-Z]+@|undefined|NaN|\[object).{10}/.exec(x)||[''])[0],!/@[A-Z]+@|undefined|NaN|\[object/.test(x));
  const S=[];let m,dober=true;const re=/<(\/?)([\w:-]+)[^>]*?(\/?)>/g;while(m=re.exec(x)){if(m[1]){if(S.pop()!==m[2]){dober=false;break}}else if(!m[3])S.push(m[2])}ok(k+': XML ni dobro oblikovan',dober&&!S.length);
  const D=naprave(x);o.T.nodes.forEach(n=>{ok(`${k}: manjka ${n.id}`,!!D[n.id]);if(!D[n.id]||/^(pc|srv)$/.test(n.t))return;const L=D[n.id].L;ok(`${k}: ${n.id} nima imena`,L.includes('hostname '+n.id));
    const slab=L.find(l=>NE.test(l));ok(`${k}: ${n.id} ima ukaz, ki ga PT ne pozna: ${slab}`,!slab);
    const dvo=L.filter(l=>/^interface /.test(l)).map(lc);ok(`${k}: ${n.id} vmesnik dvakrat`,new Set(dvo).size===dvo.length)});
  const K=P.nacrt(o.T,ptModel,true),mo=Object.fromEntries(K.nap.map(n=>[n.id,n.model]));o.T.nodes.forEach(n=>{if(!D[n.id]||/^(pc|srv)$/.test(n.t))return;const z=mo[n.id]==='ISR4331'?/^gigabitethernet0\/0\/[0-2](\.\d+)?$/:mo[n.id]==='2911'?/^gigabitethernet0\/[0-2](\.\d+)?$/:mo[n.id]==='Router-PT'?/^gigabitethernet\d\/0(\.\d+)?$/:/^2960/.test(mo[n.id])?/^(fastethernet0\/\d+|gigabitethernet0\/[12])$/:/^gigabitethernet1\/[01]\/\d+$/;
    D[n.id].L.filter(l=>/^interface (gig|fast)/i.test(l)).forEach(l=>ok(`${k}: ${n.id} (${mo[n.id]}) nima vrat ${l}`,z.test(lc(l.slice(10)))))});
  return D}
// klasični EIGRP iz poimenovanega: vsa omrežja ostanejo, tunel ni pasiven
function eigrp(k,D,naprave){naprave.forEach(d=>{const om=d.L.filter(e=>/^router eigrp [^ ]*[a-z]/i.test((e.x||[])[0]||'')&&/^network /i.test(e.c)).map(e=>lc(e.c));if(!om.length||!D[d.id])return;const L=D[d.id].L,i=L.findIndex(l=>/^router eigrp \d+$/.test(l)),B=[];for(let j=i+1;i>=0&&/^ /.test(L[j]||'');j++)B.push(lc(L[j].trim()));om.forEach(n=>ok(`${k}: ${d.id} pri EIGRP izgubi ${n}`,B.includes(n)));ok(`${k}: ${d.id} ima tunel pasiven`,!B.includes('passive-interface default')||!B.some(l=>/^no passive-interface tunnel/.test(l)))})}
(async()=>{let i=0;
  const pari=['ospf+eigrp','ospf+dhcp','vlan+hsrp','bgp+nat','gre+ipsec'].map(z=>W.SCEN_ID(z)).filter(Boolean);ok('pari tem',pari.length>1);
  for(const sc of [...W.SCENS,...pari])for(const s of [1,2,3]){if(i++%od!==del)continue;const p=W.SCEN_P(seeded(s*31),true);p.t27=s===3;const out=W.SCEN_GEN(sc,p),osn=s===2,o=ptxScen(sc,out,osn)(),k=`${sc.id}#${s}`,D=await preveri(k,o);if(!D)continue;eigrp(k,D,o.X.N.naprave);
    // računalniki dobijo naslove s slike, ponudnik svoje
    o.X.N.konci.filter(q=>/^(pc|srv)$/.test(q.t)).forEach(q=>{const a=(q.ip||[]).find(z=>z[1]);ok(`${k}: ${q.id} nima naslova ${a&&a[1]}`,!a||D[q.id].x.includes(`<IP>${a[1]}</IP>`))});
    o.X.N.konci.filter(q=>q.t==='isp'&&(q.ip||[]).length&&D[q.id]).forEach(q=>ok(`${k}: ponudnik ${q.id} je brez naslova`,D[q.id].L.some(l=>/^ ip address \d/.test(l))));
    // začetno stanje ne razkrije rešitve: ukazov naloge v datoteki ni
    const H=W.SCEN_HARD(sc,out,{osn}),kl=new Set(o.X.N.naprave.flatMap(d=>d.L.map(e=>d.id+'|'+lc([...(e.x||[]),e.c].join('>')))));H.devs.forEach(d=>{const pol=(o.X.K[d.dev]||[]).filter(e=>/^(router (ospf|eigrp|bgp)|interface tunnel|key chain)/i.test(e.c)&&!(e.x||[]).length&&!kl.has(d.dev+'|'+lc(e.c)));pol.forEach(e=>ok(`${k}: ${d.dev} že ima »${e.c}«`,!D[d.dev].L.map(lc).includes(lc(e.c))))})}
  if(del===0){for(const pr of [false,true]){const o=W.PREGLED.izvoz(pr),D=await preveri(o.ime,o);if(!D)continue;eigrp(o.ime,D,o.X.N.naprave);ok(o.ime+': PC-110 nima prehoda',D['PC-110'].x.includes('<IP>10.1.10.21</IP>')&&D['PC-110'].x.includes('10.1.10.1<'));ok(o.ime+': konfiguracija',D['DSW-01'].L.some(l=>/^router ospf/.test(l))===!pr)}
    const A=Object.values(W.ANIM).flat().filter(a=>a.topo);ok('animacije',A.length>20);for(const a of A){const o=P.slika(a.topo,ptModel);await preveri('animacija '+a.id,o)}}
  console.log(`izvoz ${del}/${od}: ${checks} preverjanj`);console.log(fails.length?'✗ '+fails.join('\n✗ '):'✓ izvoz vseh topologij v redu');process.exit(fails.length?1:0)})();
