// Testi postopkov »Nastavitev po vrsti« v zavihku Kako deluje (data-potek.js): vsak ukaz iz vaj, kartic, scenarijev in navodil 2027
// mora biti v kakšnem postopku, z razlago, v pravem načinu in brez kratic ukazov. Zagon: node test/potek.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{},console};vm.createContext(ctx);
// data-reset.js namenoma manjka: brisanje je v zavihku Ponastavi
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-razlage.js','data-ios.js','data-kratice.js','data-ukazi.js','data-naloga.js','data-show.js','data-anim.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\nthis.API={cmdCat,exWords,explain};',ctx,{filename:'app.js (izsek)'});
const W=ctx.window,A=ctx.API,P=W.POTEK,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
// vrednosti (imena z velikimi črkami, številke, naslovi, domene) niso drug ukaz; con = console
const vz=c=>/^(description|banner)/.test(c)?c.split(' ')[0]:c.trim().replace(/^do /,'').replace(/^interface vlan (\d)/i,'interface Vlan$1').replace(/\bcon\b/,'console').replace(/^(username|snmp-server user) \S+/,'$1 *').split(/\s+/).map(w=>/[A-Z.:]|^[\d,/-]+$|^loopback$/.test(w)?'*':w).filter((w,i,L)=>w!=='*'||L[i-1]!=='*').join(' '),VSI=new Set();
const BRISI=/^no (ip route|permit|channel-group|summary-address)\b/; // odstranjevanje napačnih vnosov je v zavihku Ponastavi

// 1) oblika: naslov in zakaj pri vsakem koraku, razlaga pri vsakem ukazu, preverjanje in napake
for(const p of Object.values(P)){const v=`${p.id}:`;ok(v+' ni mesta v omrežju (kje)',p.kje);ok(v+' premalo korakov',p.koraki.length>1);ok(v+' ni preverjanja',p.preveri.length);ok(v+' ni pogostih napak',p.napake.length);
  ok(v+' ni animacije ne imena',W.ANIM.some(a=>a.id===p.id)||(p.ime&&p.desc));
  p.koraki.forEach(k=>{ok(`${v} korak »${k.h}« brez razlage ali ukazov`,k.h&&k.p&&k.c.length);
    k.c.forEach(x=>{ok(`${v} »${x.c}« brez razlage`,x.e&&x.e.length>3);ok(`${v} »${x.c}« brez načina`,/^\([\w-]+\)#$|^#$/.test(x.m));ok(`${v} »${x.c}« ni znan ukaz (explain)`,/^clear /.test(x.c)||A.explain(x.c,'ios'));VSI.add(vz(x.c));[...x.e.matchAll(/\[\[(.+?)\]\]/g)].forEach(m=>VSI.add(vz(m[1])))})});
  p.preveri.forEach(x=>{ok(`${v} preverjanje »${x.c}«`,/^(show|ping|traceroute)\b/.test(x.c)&&x.e);VSI.add(vz(x.c.split(' | ')[0]))});p.napake.forEach(x=>ok(`${v} napaka »${x.h}«`,x.h&&x.e));
  p.koraki.forEach(k=>ok(`${v} korak »${k.h}«: kdaj ga potrebuješ (kdaj v data-potek.js)`,k.izb?/^če \S/.test(k.kdaj||''):!k.kdaj));ok(v+' odveč kdaj',!p.kdajX);
  const T=JSON.stringify(p);ok(v+' ostanek zapisa ali smeti',!/ :: |undefined|NaN/.test(T))}
// kopiranje koraka: vsi ukazi po vrsti, pred ukazom načina # je end, brez vprašanja za ime datoteke pred naslednjim ukazom
vm.runInContext(cut('const ptkUkazi=','const ptkUkaz=')+'\nthis.KOP=ptkUkazi;',ctx);
for(const p of Object.values(P))p.koraki.forEach(k=>{const L=ctx.KOP(k.c).split('\n'),v=`${p.id} kopiraj »${k.h}«:`;
  ok(v+' manjka ukaz',k.c.every(x=>L.includes(x.c)||x.c==='copy running-config startup-config'));ok(v+' copy pred drugim ukazom',L.every((c,i)=>!/^copy /.test(c)||i===L.length-1));
  k.c.forEach((x,i)=>{if(i&&x.m==='#'&&k.c[i-1].m!=='#'){const j=L.indexOf(x.c);ok(v+' pred načinom # ni end',(j<0?L[L.length-2]:L[j-1])==='end')}})});
// »Najmanj ukazov«: število = vidne vrstice obveznih koraka, ki niso sive in veljajo za vlogo; oznake (M v data-potek.js) kažejo na obstoječe ukaze
vm.runInContext(cut('const PTK_VST=','function potekHtml(')+'\nthis.STEJ=ptkStej;this.OZN=PTK_OZN;',ctx);
for(const p of Object.values(P)){const v=`${p.id} najmanj:`,T=ctx.STEJ(p);ok(v+' ni oznak (M)',Array.isArray(p.nap));ok(v+' oznaka brez ukaza: '+p.nap,!(p.nap||[1]).length);ok(v+' vlog '+T.V.length,T.N.length===T.V.length&&T.V.length!==0&&(p.vloge||[]).length!==1);
  T.N.forEach((n,r)=>{const L=p.koraki.filter(k=>!k.izb).flatMap(k=>k.c).filter(x=>!x.s&&(x.v===undefined||x.v===r));ok(`${v} ${T.V[r]} ${n} ≠ ${L.length}`,n===L.length&&n>1);ok(`${v} vsota korakov ${T.V[r]}`,n===T.K.reduce((s,k,i)=>s+(p.koraki[i].izb?0:k[r]),0));
    ok(`${v} ${T.V[r]} ukaz dvakrat zapored`,L.every((x,i)=>!i||x.c!==L[i-1].c));ok(`${v} ${T.V[r]} šteje navigacijo ali preverjanje`,!L.some(x=>/^(exit|end|configure terminal|show|ping|clear)\b/.test(x.c)))});
  p.koraki.forEach((k,i)=>{if(k.izb)ok(`${v} korak »${k.h}« nima števila`,Math.max(...T.K[i])>0);k.c.forEach(x=>{if(x.s)ok(`${v} neznana oznaka ${x.s}`,ctx.OZN[x.s]);if(/^(Izbirno|Različica|Isto (kot|naredi|za|s|z))[ :]/.test(x.e)&&!k.izb&&!/^ntp peer/.test(x.c))/* ntp peer zahteva pola 2024 */ok(`${v} »${x.c}« je po razlagi neobvezen, a se šteje`,x.s)})})}
// 2) vsaka animacija ima postopek
W.ANIM.forEach(a=>ok(`animacija ${a.id} nima postopka`,P[a.id]));
// seznam v zavihku (HOWS) vsebuje vsako temo natanko enkrat; povezave iz vaj (TOPIC_ANIM, HOW_RE) kažejo na obstoječe
const H=[...cut('const HOWS=','// »Nastavitev').matchAll(/'([a-z0-9]+)'/g)].map(m=>m[1]);ok('HOWS: '+H.join(),H.slice().sort().join()===Object.keys(P).sort().join());
[...cut('const TOPIC_ANIM=','const HOW_GEN').matchAll(/[:]'([a-z0-9]+)'[\],}]/g)].forEach(m=>ok('povezava na '+m[1],P[m[1]]));
// algoritmi (zahteva uporabnika 31. 12. 2026): prvi ponujeni ukaz v postopku in v animaciji prinese vseh 5 točk po lestvici izbira.js; šibkejši je samo siv, po potrebi ali v razlagi
vm.runInContext(read('izbira.js'),ctx,{filename:'izbira.js'});
{const tock=(v,c)=>{const m=v.d.exec(c);return m?v.o(m.slice(1).find(Boolean).toLowerCase().replace(/\s+/g,' '))[0]:null};
  for(const v of W.IZBIRA.V){const L=Object.values(P).flatMap(p=>p.koraki.filter(k=>!/MD5/.test(k.h)).flatMap(k=>k.c.filter(x=>!x.s).map(x=>[p.id,x.c]))).concat(W.ANIM.flatMap(a=>(a.cmds||[]).map(x=>['animacija '+a.id,x.c]))).map(([k,c])=>[k,c,tock(v,c)]).filter(x=>x[2]!==null);
    ok(`algoritem »${v.ime}« ni v nobenem postopku`,L.some(x=>!/^animacija/.test(x[0])));L.forEach(([k,c,t])=>ok(`${k}: »${c}« prinese ${t} od 5 točk`,t===5))}
  const G=P.gre.koraki.flatMap(k=>k.c.map(x=>x.c));ok('NTP: hmac-sha2-256',P.ntp.koraki.some(k=>k.c.some(x=>/^ntp authentication-key 1 hmac-sha2-256 /.test(x.c))));ok('gre: GCM potrebuje prf in ne integrity',G.some(c=>/^prf /.test(c))&&!G.some(c=>/^integrity /.test(c)));
  // besedilo scen animacij
  W.ANIM.forEach(a=>{const T=JSON.stringify(a);ok(`animacija ${a.id}: šibek algoritem ${(/aes-cbc\S*|esp-sha\S*|modulus 2048|RSA 2048|DH 14|aes 128/i.exec(T)||[])[0]}`,!/aes-cbc|esp-sha|modulus 2048|RSA 2048|DH 14|aes 128/i.test(T))})}
// 3) pokritost: vsak ukaz Cisco iz zbirke (razen show, ping, debug) je v postopku
const manjka=A.cmdCat().filter(x=>x.g==='Cisco'&&!/^(do )?(show|ping|traceroute|debug|undebug|clear)\b/.test(x.a)&&!BRISI.test(x.a)&&!VSI.has(vz(x.a))).map(x=>`${x.t}: ${x.a}`);
checks++;if(manjka.length)fails.push(`ni v nobenem postopku (${manjka.length}):\n  `+manjka.join('\n  '));

console.log(`postopki: ${Object.keys(P).length}, ${checks} preverjanj`);
if(fails.length){console.log('✗ '+fails.length+' napak\n- '+fails.slice(0,60).join('\n- '));process.exit(1)}console.log('✓ postopki v redu');
