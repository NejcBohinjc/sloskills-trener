// Testi branja izpisov (data-branje.js, data-branje-leks.js, branje.js): na veliko semenih mora biti vsaka naloga rešljiva,
// izpis napačne različice drugačen od pravilne, odgovor en sam in razlaga prisotna.
// Zagon: node test/branje.test.js [del/delov], npr. 0/3 – deli so neodvisni. Brez argumenta teče vse.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-topo.js','data-ios.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+'\n'+read('mreza.js')+'\nthis.API={seeded,classify};',ctx,{filename:'app+mreza'});
for(const f of ['data-branje.js','data-branje-leks.js'])vm.runInContext(read(f),ctx,{filename:f});
new vm.Script(read('branje.js'),{filename:'branje.js'});
const W=ctx.window,B=W.BRANJE,{seeded,classify}=ctx.API,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const [DEL,DELOV]=(process.argv[2]||'0/1').split('/').map(Number),SEMEN=+process.argv[3]||10,SMETI=/undefined|NaN|\[object|\bnull\b(?!0)|Infinity/;
const cisto=(n,...t)=>t.flat(9).forEach(x=>ok(`${n}: smeti ali prazno »${String(x).slice(0,90)}«`,typeof x==='string'&&x.trim()&&!SMETI.test(x)));
const vr=(I,[j,i])=>(I[j]||'').split('\n')[i],TEME=B.TEME.flatMap(([,T])=>T);

// 1) slovar: vsak ukaz ima razlago, skupine v vzorcih se ujemajo s ključi
if(DEL===0){ok('teme',B.DR.every(f=>TEME.includes(f.tema))&&TEME.every(t=>B.DR.some(f=>f.tema===t)));ok('id družin so enolični',new Set(B.DR.map(f=>f.id)).size===B.DR.length);
 Object.entries(B.LEKS).forEach(([c,K])=>{cisto('LEKS '+c,K.n,K.prej);K.vr.forEach(([re,kl])=>{const n=new RegExp(re.source+'|',re.flags.replace('g','')).exec('').length-1,k=kl.split(' ');ok(`LEKS ${c}: ${re} ima ${n} skupin, ključev je ${k.length}`,n===k.length);k.forEach(x=>ok(`LEKS ${c}: ključ ${x} nima razlage`,!!K.polja[x]))});Object.entries(K.polja).forEach(([x,p])=>cisto(`LEKS ${c}.${x}`,p[0],p[1]))})}

// 2) naloge vseh družin na več semenih
const st={dobro:0,vse:0};
B.DR.forEach((f,fi)=>{if(fi%DELOV!==DEL)return;ok(f.id+': slovar',f.leks.every(c=>B.LEKS[c]));let n={vr:0,vp:0,pp:0},raz=new Set();
 for(let s=1;s<=SEMEN;s++){const q=()=>W.SCEN_P(seeded(s*7919+fi*101),true),T=`${f.id} #${s}`;
  const A=B.nalogaVR(f,q());if(A){n.vr++;st.vse++;const O=A.B,zah=f.zah(O.X,O.d,O.z);if(!A.F)st.dobro++;
   ok(T+': zahteve',zah.length>0);cisto(T+' zahteve',zah);cisto(T+' ukaz',O.C);A.I.forEach(t=>ok(T+': smeti v izpisu',!SMETI.test(t)));
   ok(T+': tema statistike',classify([[O.d+'#','',O.C[0]]],0,'ios').t==='Preverjanje (show)');
   if(A.F){const F=A.F;ok(T+': izpis napake je enak pravilnemu',A.I.join('\n')!==O.I.join('\n'));cisto(T+' razlaga',F.v,F.z);ok(T+': ni vrstice za odgovor',F.nove.length>0||A.manjka);
    F.nove.forEach(x=>ok(T+': kaže na prazno vrstico',(vr(A.I,x)||'').trim()));ok(T+': natanko en pravilen vzrok',A.opts.filter(o=>o.ok).length===1);ok(T+': vzroki se ponovijo ali jih je premalo',A.opts.length>=3&&new Set(A.opts.map(o=>o.t)).size===A.opts.length);cisto(T+' vzroki',A.opts.map(o=>o.t));
    const P=F.pop||B.popravek(O.X.net,F);ok(T+': popravek',P.length>0);cisto(T+' popravek',P)}
   else{ok(T+': pravilen izpis ni osnova',A.I.join('\n')===O.I.join('\n'));B.sumljivo(O).forEach(([j,i,r])=>{ok(T+': sumljiva vrstica',(vr(A.I,[j,i])||'').trim());cisto(T+' sumljivo',r)})}}
  // napake iste naloge: dva vzroka z enakim izpisom ne smeta biti skupaj med možnostmi
  if(s<=3){const O=B.osnova(f,q());if(O){const L=B.napake(O,q(),99);L.forEach(F=>raz.add(F.id));if(A&&A.F){const isti=L.filter(F=>F.I.join('\n')===A.F.I.join('\n')&&F.v!==A.F.v&&A.opts.some(o=>o.t===F.v));ok(`${T}: možnost z enakim izpisom (${isti.map(F=>F.v).join('; ')})`,!isti.length)}}}
  const V=B.nalogaVpr(f,q());if(V){n.vp++;const Q=V.Q;cisto(T+' vprašanje',Q.v,Q.r,Q.o);ok(T+': vprašanje nima odgovora',Q.o.length>0&&Q.kje.length>0);
   // odgovor se da klikniti v eni od označenih vrstic
   const od=Q.o.map(B.norm);ok(`${T}: odgovora »${Q.o[0]}« ni med besedami (${Q.v})`,Q.kje.some(x=>{const l=vr(V.I,x)||'';return B.besede(l).some(([a,b])=>od.includes(B.norm(l.slice(a,b))))}))}
  const R=B.nalogaPP(f,q());if(R){n.pp++;ok(T+' pp: izpisa sta enaka',R.pred.join('\n')!==R.po.join('\n'));ok(T+' pp: natanko en pravilen ukaz',R.opts.filter(o=>o.ok).length===1);ok(T+' pp: ukazi se ponovijo ali jih je premalo',R.opts.length>=3&&new Set(R.opts.map(o=>o.t)).size===R.opts.length);cisto(T+' pp',R.opts.map(o=>o.t),R.F.v,R.F.z)}
 }
 ok(`${f.id}: nalog VR ${n.vr}/${SEMEN}`,n.vr===SEMEN);ok(`${f.id}: vprašanj ${n.vp}/${SEMEN}`,n.vp>=SEMEN*.8);ok(`${f.id}: pred in po ${n.pp}/${SEMEN}`,n.pp>=SEMEN*.8);ok(`${f.id}: premalo različnih napak (${raz.size})`,raz.size>=2)});
if(DELOV===1){const d=st.dobro/st.vse;ok(`delež pravilnih izpisov ${d.toFixed(2)}`,d>.3&&d<.55)}

console.log(`branje${DELOV>1?` ${DEL}/${DELOV}`:''}: preverjanj ${checks}, napak ${fails.length}`+(st.vse?`, pravilnih izpisov ${Math.round(100*st.dobro/st.vse)} %`:''));[...new Set(fails)].slice(0,40).forEach(f=>console.log(' ✗',f));process.exit(fails.length?1:0);
