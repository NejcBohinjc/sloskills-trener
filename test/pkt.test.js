// Izvoz v Packet Tracer (pkt.js): šifriranje, načrt vrat in kablov, XML brez ostankov predloge.  node test/pkt.test.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ctx={window:{},console,Uint8Array,Uint32Array,DataView,TextEncoder,TextDecoder,Blob,Response,CompressionStream,DecompressionStream,atob,crypto:globalThis.crypto||require('crypto').webcrypto,ansOf:s=>[].concat(s[2])[0].trim()};vm.createContext(ctx);
for(const f of['data-potek.js','vrstni-red.js','data-igra.js','data-t26.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','pkt.js','data-pkt.js'])vm.runInContext(read(f),ctx);
const app=read('app.js'),kos=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
vm.runInContext(kos('function seeded(','\n')+'\n'+kos('function ptModel','\n}')+'\n}\n'+kos('function ptHosts(','/* ---------- trener')+'\nthis.A={seeded,ptModel,ptHosts}',ctx);
const W=ctx.window,{seeded,ptModel,ptHosts}=ctx.A,P=W.PKT;let n=0,sl=0;const ok=(k,v)=>{n++;if(!v){sl++;if(sl<=15)console.log('✗ '+k)}};
(async()=>{
const hex=b=>Buffer.from(b).toString('hex');
ok('Twofish: znani odgovor za ničelni ključ in blok',hex(P._.Twofish(new Uint8Array(16))(new Uint8Array(16)))==='9f589f5cf6122c32b6bfec2f2ae8c35a');
for(const t of['','a','čšž '.repeat(5000)]){const b=await P.zapri(t);ok('krog '+t.length,await P.odpri(b)===t);if(t){b[b.length>>1]^=1;let e=0;try{await P.odpri(b)}catch(x){e=1}ok('pokvarjena datoteka se zavrne',e)}}
const naloga=(sc,s)=>{const p=W.SCEN_P(seeded(s),true);p.pt=true;return W.SCEN_GEN(sc,p)};
for(const sc of W.SCENS.filter(s=>!W.NOVE[s.id]))for(let s=1;s<=40;s++){const o=naloga(sc,s),k=`${sc.id}#${s}`;let N;try{N=P.nacrt(o.topo,ptModel)}catch(e){ok(k+': '+e.message,false);continue}
  const V=N.kabli.flatMap(c=>[c[0]+c[1],c[2]+c[3]]);ok(k+': vrata dvakrat',new Set(V).size===V.length);
  ok(k+': število kablov',N.kabli.length===o.topo.links.filter(l=>!l.dash).reduce((a,l)=>a+(l.n||1),0));
  if(s>2)continue;const x=await P.xml(o.topo,ptModel,ptHosts(o));ok(k+': ostanek predloge '+(/@[A-Z]+@/.exec(x)||[''])[0],!/@[A-Z]+@|undefined|NaN/.test(x));
  const S=[];let m;const re=/<(\/?)([\w:-]+)[^>]*?(\/?)>/g;let dober=true;while(m=re.exec(x)){if(m[1]){if(S.pop()!==m[2]){dober=false;break}}else if(!m[3])S.push(m[2])}ok(k+': XML ni dobro oblikovan',dober&&!S.length);
  const mac=[...x.matchAll(/<BIA>([^<]+)/g)].map(q=>q[1]);ok(k+': podvojen MAC',new Set(mac).size===mac.length);
  const ref=[...x.matchAll(/<SAVE_REF_ID>([^<]+)/g)].map(q=>q[1]);ok(k+': kabel kaže na napravo, ki je ni',[...x.matchAll(/<(?:FROM|TO)>([^<]+)/g)].every(q=>ref.includes(q[1])));
  ok(k+': manjka naprava',o.topo.nodes.every(d=>x.includes(`<NAME>${d.id}</NAME>`)));if(process.env.PKT_VEN&&s===1)fs.writeFileSync(path.join(process.env.PKT_VEN,sc.id+'.pkt'),await P.iz(o.topo,ptModel,ptHosts(o)))}
console.log(`izvoz PKT: ${n} preverjanj`);console.log(sl?`✗ napak: ${sl}`:'✓ izvoz v redu');process.exit(sl?1:0);
})();
