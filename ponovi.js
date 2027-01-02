/* Ponovi (zahteva uporabnika: zabeleži, kaj sem naredil narobe, in predlagaj ponovitev; označim, če sem si pomagal z dokumentacijo).
   store 'ponovi' = {
     'c|ključ ukaza': {t: tema, p: poziv, u: naloga, a: pravilni ukaz, m: način, n: kolikokrat narobe, nar: [zadnji napačni vnosi], w: zakaj, r: stopnja, z: čas, x: 1 = končano},
     'n|naloga': {ime, h: povezava | scen: [id, način] | kart: [kartice], K: [ukazi, ki zato ne štejejo kot »znam sam«], r: 0, z, x}}   – naloga, rešena s pomočjo dokumentacije
   Ukaz pride na vrsto takoj, ko ga zgrešiš, po pravilni ponovitvi pa čez 1, 3 in 7 dni; nato izpade. Naloga z dokumentacijo pride na vrsto naslednji dan, izpade, ko jo rešiš brez nje.
   Napačna vprašanja kviza so v 'kviz-v' (stopnja 0). h = funkcije iz app.js. */
function Ponovi(h){
  const {store,esc,danK,danRaz}=h,DAN=[0,1,3,7],NAJ=300,KROG=15,BREZ=/^(end|exit\S*|enable|configure terminal)$/i;
  const P=()=>store.get('ponovi',{}),dan=x=>danK(new Date(x.z)),cez=x=>(x.a?DAN[Math.min(x.r,3)]:1)-danRaz(dan(x),danK()),zdaj=x=>cez(x)<=0; // cez = dni do ponovitve
  function shrani(Q){const z=Date.now();Object.keys(Q).forEach(k=>{if(Q[k].x&&z-Q[k].z>30*864e5)delete Q[k]}); // končano ostane 30 dni, da ga sinhronizacija ne obudi
    const K=Object.keys(Q);if(K.length>NAJ)K.sort((a,b)=>(Q[b].x||0)-(Q[a].x||0)||Q[a].z-Q[b].z).slice(0,K.length-NAJ).forEach(k=>delete Q[k]);store.set('ponovi',Q);znacka()}
  // o = {SS, i, m, lab, key, ok, nar: kaj je vpisal, w: zakaj}
  function zapis(o){const s=o.SS[o.i],a=h.ansOf(s);if(BREZ.test(a))return;const Q=P(),k='c|'+(o.key||h.cmdKey(o.SS,o.i,o.m)),x=Q[k];
    if(o.ok){if(!x||x.x||!zdaj(x))return;x.r++;x.z=Date.now();if(x.r>=DAN.length)x.x=1}
    else{const st=x&&!x.x?x:null,nar=String(o.nar||'').trim().slice(0,160);Q[k]={t:(h.classify(o.SS,o.i,o.m,o.lab)||{}).t||'Drugo',p:s[0],u:s[1]||(x&&x.u)||'',a,m:s[4]||o.m,n:(st?st.n:0)+1,nar:[...new Set([nar,...(st?st.nar:[])].filter(Boolean))].slice(0,3),w:String(o.w||'').slice(0,200),r:0,z:Date.now()}}
    shrani(Q)}

  /* ---------- »Pomagal sem si z dokumentacijo« ob rezultatu ---------- */
  // o = {id, ime, h|scen|kart, B: ukazi rezultata (razU), sam: brez navodila za vsak korak, vse: naloga je rešena v celoti}
  const D=new Map();let n=0;
  function dok(o){const Q=P(),x=Q['n|'+o.id];if(x&&!x.x&&o.vse&&dan(x)!==danK()){x.x=1;x.z=Date.now();shrani(Q)} // drug dan rešena znova: velja, da brez dokumentacije, dokler ne označi drugače
    D.set(++n,o);D.delete(n-60);return`<label class="dokl"><input type="checkbox" data-dok="${n}"${x&&!x.x?' checked':''}> Pomagal sem si z dokumentacijo</label>`}
  function dokDaj(o,da){const Q=P(),k='n|'+o.id,x=Q[k],S=store.get('stat',{t:{},c:{}}),Z=S.z||{};
    if(da){if(x&&!x.x)return;const K=[];if(o.sam)(o.B||[]).forEach(b=>{const i=b.t+'|'+b.u,y=Z[i];if(b.c==='g'&&b.u&&y&&/1$/.test(y.s||'')){y.s=y.s.slice(0,-1);y.g=((y.g||'')+'1').slice(-5);K.push(i)}});
      Q[k]={ime:o.ime,...(o.h?{h:o.h}:o.scen?{scen:o.scen}:{kart:o.kart}),K,r:0,z:Date.now()};if(K.length)store.set('stat',S)}
    else if(x&&!x.x){(x.K||[]).forEach(i=>{const y=Z[i];if(y){y.s=((y.s||'')+'1').slice(-5);y.g=(y.g||'').replace(/1$/,'')}});if((x.K||[]).length)store.set('stat',S);x.x=1;x.K=[];x.z=Date.now()}
    shrani(Q)}
  document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('[data-dok]'),o=b&&D.get(+b.dataset.dok);if(!o)return;dokDaj(o,b.checked);document.querySelectorAll('[data-dok]').forEach(c=>{const q=D.get(+c.dataset.dok);if(q&&q.id===o.id)c.checked=b.checked})});

  /* ---------- seznam ---------- */
  let IDK=null;
  function kviz(){const V=store.get('kviz-v',{});IDK=IDK||new Set(h.kvVsa().map(x=>x.id));return Object.keys(V).filter(i=>V[i][0]===0&&(i.startsWith('u.')||IDK.has(i))).length}
  function stanje(){const A=Object.entries(P()).filter(([,x])=>!x.x).map(([k,x])=>({k,...x})),C=A.filter(x=>x.a),N=A.filter(x=>!x.a);return{C:C.filter(zdaj).sort((a,b)=>b.n-a.n||a.z-b.z),poz:C.filter(x=>!zdaj(x)),N:N.sort((a,b)=>cez(a)-cez(b)),kv:kviz()}}
  const stevilo=()=>{const s=stanje();return s.C.length+s.N.filter(zdaj).length+s.kv};
  function znacka(){const a=document.querySelector('.tabs a[href="#statistika"]');if(!a)return;const s=stevilo();if(s){a.dataset.pon=s>99?'99+':s;a.title=`Za ponovitev: ${s}`}else{delete a.dataset.pon;a.removeAttribute('title')}}
  const sk=(n,a,b,c,d)=>{const m=n%100;return n+' '+(m===1?a:m===2?b:m===3||m===4?c:d)},uk=n=>sk(n,'ukaz','ukaza','ukazi','ukazov'),kdaj=d=>d<=0?'zdaj':d===1?'jutri':`čez ${d} dni`;
  function pokazi(host){
    const s=stanje(),T=new Map();s.C.forEach(x=>T.set(x.t,[...(T.get(x.t)||[]),x]));const te=[...T].sort((a,b)=>b[1].length-a[1].length);
    const vr=(ime,op,g)=>`<div class="ponv"><div><b>${esc(ime)}</b> <span class="note">${esc(op)}</span></div>${g}</div>`,prv=s.poz.length?Math.min(...s.poz.map(cez)):0;
    host.innerHTML=`<div class="ponh"><h2>Ponovi</h2>${te.length>1?`<button type="button" class="btn" data-pon="*">${s.C.length>KROG?`Prvih ${KROG} ukazov`:`Vsi ukazi (${s.C.length})`}</button>`:''}</div>
     ${te.length||s.N.length||s.kv?'':'<p class="note">Zdaj ni ničesar. Ko se zmotiš v vaji, kartici, scenariju, Konfiguraciji 2027 ali kvizu, pride to sem.</p>'}
     ${te.map(([t,L])=>`<div class="ponr">${vr(t,uk(L.length),`<button type="button" class="ghost" data-pon="${esc(t)}">Ponovi</button>`)}<details class="ref" data-pt="${esc(t)}"><summary>Kaj je bilo narobe</summary><ul>${L.map(x=>`<li><div><code>${esc(x.a)}</code>${x.n>1?` <span class="note">${x.n}×</span>`:''}<span class="note">${x.nar.length?'vpisal si '+x.nar.map(y=>`<code>${esc(y)}</code>`).join(', '):x.w?esc(x.w):'z namigom ali rešitvijo'}</span></div><button type="button" class="ghost" data-pzn="${esc(x.k)}" title="Odstrani s seznama">Znam</button></li>`).join('')}</ul></details></div>`).join('')}
     ${s.kv?`<div class="ponr">${vr('Kviz',sk(s.kv,'napačno vprašanje','napačni vprašanji','napačna vprašanja','napačnih vprašanj'),'<a class="ghost" href="#kviz-napake">Ponovi</a>')}</div>`:''}
     ${s.N.map(x=>`<div class="ponr">${vr(x.ime,`z dokumentacijo, ponovi ${kdaj(cez(x))}`,x.h?`<a class="ghost" href="${esc(x.h)}">Odpri</a>`:`<button type="button" class="ghost" data-pnl="${esc(x.k)}">Odpri</button>`)}</div>`).join('')}
     ${s.poz.length?`<p class="note">Pozneje še ${uk(s.poz.length)}, prvi ${kdaj(prv)}.</p>`:''}`;
    host.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
      if(d.pon)return vadi(host,(d.pon==='*'?s.C:T.get(d.pon)).slice(0,KROG));
      if(d.pzn){const t=b.closest('details').dataset.pt,Q=P();if(Q[d.pzn]){Q[d.pzn].x=1;Q[d.pzn].z=Date.now();shrani(Q)}pokazi(host);const z=[...host.querySelectorAll('details')].find(y=>y.dataset.pt===t);if(z)z.open=true;return}
      if(d.pnl){const x=s.N.find(y=>y.k===d.pnl);if(x.kart){host.onclick=null;h.dril(host,x.kart);return}store.set('scen-teme',x.scen[0].split('+'));store.set('scen-nacin',x.scen[1]);h.scZapri();location.hash='#scenariji'}}}
  // zgrešeni ukazi v vrstnem redu zbirke (kot Kako deluje); ukaz, ki ga v zbirki ni več, se vadi iz zapisa
  function vadi(host,L){
    const Z=new Map(h.cmdCat().map((x,i)=>[x.key,{x,i}])),K=L.map(y=>{const key=y.k.slice(2),z=Z.get(key);return{y,i:z?z.i:1e6,x:z?z.x:{key,s:[y.p,y.u||'Vpiši ukaz',y.a],SS:[[y.p,y.u,y.a]],i:0,m:y.m,t:y.t}}}).sort((a,b)=>a.i-b.i).map(o=>o.x);
    host.onclick=null;host.innerHTML='<div class="ponh"><h2>Ponovi</h2><button type="button" class="ghost">Nazaj na seznam</button></div><article class="kar"><div class="dtr"></div></article>';const naz=()=>{h.delo(null);pokazi(host)};host.querySelector('button').onclick=naz;
    let kon=false;h.delo({ime:'ponovitev',start:()=>h.stat(),shr:'Ukazi, ki si jih že ponovil, so zabeleženi.',konec:()=>kon});
    const tr=h.Trainer(host.querySelector('.dtr'),{steps:K.map(x=>({step:x.s,lab:x.lab,mode:x.m})),unit:'Ukaz',src:i=>K[i],taskHtml:i=>`<span class="src">${esc(K[i].t)}</span>${esc(K[i].s[1])}`,
      doneHtml:(ok,m)=>ok===m?'✓ Vse pravilno v prvo. Ti ukazi pridejo znova čez nekaj dni.':`${ok} od ${m} v prvo. Ostali so še na seznamu.`,onDone:()=>{kon=true},nextLabel:'Nazaj na seznam',next:naz});
    tr.focus();host.scrollIntoView({block:'start'})}
  return{zapis,dok,dokDaj,pokazi,stanje,stevilo,znacka}}
