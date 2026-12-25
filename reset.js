/* Zavihek »Ponastavi« (#ponastavi, primer #r-<id>): primeri iz data-reset.js, vaja enega primera in mešana vaja.
   Naprava je iz topologije 2027 z napako primera (ponStanje); terminal, vprašanja in izpisi so isti kot drugje (Trainer, mreza.js). */

// začetno stanje naprave primera (simNova)
function ponStanje(x){const s=simNova(/^RTR/.test(x.dev)?'r':'sw');let L=mrMut(x.dev,x.mut||[]);
  if(x.zam){const f=t=>typeof t==='string'?t.split(x.zam[0]).join(x.zam[1]).split(x.zam[0].toLowerCase()).join(x.zam[1].toLowerCase()):t;L=L.map(e=>({...e,r:f(e.r),c:f(e.c),x:e.x.map(f)}))}
  s.name=x.dev;s.log=x.dod?mrVpisi(L,x.dod):L;s.shr=(x.nsh?L:s.log).slice();s.uk=[];return s}
// omrežje 2027, v katerem ima naprava primera stanje s
function ponMreza(x,s){mr27('RTR-HQ-01',[]);const K={...MR27K};let N;
  for(const d in x.sos||{})MR27K[d]=mrKfg(mrVpisi(mrMut(d,[]),x.sos[d]));
  try{N=mr27(x.dev,s.log)}finally{for(const d in K)MR27K[d]=K[d]}
  const D=N.D[x.dev];D.br=mrBr(s);D.iz={};
  for(const c in x.iz||{}){const[prej,potem,re]=x.iz[c];D.iz[c]=s.uk.some(u=>re.test(u))?potem===null?ponPrazno(c,prej):potem:prej}
  return N}
// izpis po clear: seznam ACL brez zadetkov, tabela samo z naslovno vrstico, seje brez linije vty
function ponPrazno(c,t){return/access-lists/.test(c)?t.replace(/ \(\d+ matches\)/g,''):/debugging/.test(c)?'':/^show users/.test(c)?t.split('\n').filter(l=>!/ vty /.test(l)).join('\n'):t.split('\n')[0]}
const ponUkaz=(x,i)=>[].concat(x.kor[i][2])[0],ponShow=c=>/^(show|ping)\b/.test(c);
// način, v katerem je vsak korak (iz celotne rešitve): exit, end in configure terminal zato niso pomembni
function ponPoti(x){if(x.poti)return x.poti;const s=ponStanje(x),R=x.kor.map((k,i)=>{const p={lvl:s.lvl,path:s.path.slice()};if(!ponShow(ponUkaz(x,i)))ponIzvedi(x,s,i);return p});return x.poti=R}
function ponIzvedi(x,s,i,mreza){const c=ponUkaz(x,i),u=mrUpr(c,simPoziv(s)),o=mrIzvedi(s,c,x.dev,mreza||(()=>ponMreza(x,s)));if(u)s.uk.push(u.toLowerCase());return o}
// stanje po opravljenih korakih (ima(i)); brez = korak, ki ga izpusti
function ponPo(x,ima,brez){const P=ponPoti(x),s=ponStanje(x);x.kor.forEach((k,i)=>{if(i===brez||!ima(i)||ponShow(ponUkaz(x,i)))return;s.lvl=P[i].lvl;s.path=P[i].path.slice();ponIzvedi(x,s,i)});return s}
const ponNeshr=s=>mrNeshr(s);
// možnosti trenerja: stanje naprave iz opravljenih korakov
function ponOpts(x){const kl=ima=>x.kor.map((_,i)=>ima(i)?1:0).join('');let k0,s0,N0;
  const S=ima=>{const k=kl(ima);if(k!==k0){k0=k;s0=ponPo(x,ima);N0=null}return s0};
  return{free:true,red:true,ime:ima=>S(ima).name,neshr:ima=>ponNeshr(S(ima)),mreza:ima=>{const s=S(ima);return N0||(N0=ponMreza(x,s))},
    save:()=>x.pog?'Naloga pravi, da trenutne konfiguracije ne shraniš: z <b>yes</b> bi se zapisala nazaj v ravno izbrisani NVRAM. Ukaz ponovi in odgovori <code>no</code>.':'',
    odz:(i,ima)=>{const s=ponPo(x,ima,i),p=ponPoti(x)[i];s.lvl=p.lvl;s.path=p.path.slice();return ponIzvedi(x,s,i).t}}}
// potek na napravi: poziv, ukaz, vprašanja z odgovori in sporočila; izpis = zadnji show po popravku
function ponPotek(x){const s=ponStanje(x),V=[];let iz='';
  x.kor.forEach((k,i)=>{const c=ponUkaz(x,i),p=simPoziv(s);V.push({p,c});if(ponShow(c)){iz=(mrUkaz(ponMreza(x,s),x.dev,c,{})||{}).t||'';return}
    (mrVpr(c,p,ponNeshr(s))||[]).forEach(q=>{const o=q.t==='c'?'':q.t==='f'?'':q.k==='save'&&x.pog?'no':'yes';if(q.p)V.push({t:q.p});V.push({t:q.q,o:o||'⏎'})});
    const t=ponIzvedi(x,s,i).t;if(t&&!/^configure terminal$/.test(c))V.push({t:t.trim()})});
  return{V,iz}}

function viewPonastavi(main,id,O){
  const{$,esc,store}=O,{P,L}=window.PONASTAVI,G=()=>store.get('ponastavi',{}),fm=t=>esc(t);let q='',t=store.get('ponastavi-t','');if(!P.includes(t))t='';if(id&&L.some(x=>x.id===id))t='';else id=null;
  const isk=x=>(x.h+' '+x.nal+' '+x.t+' '+x.dev+' '+x.kaj+' '+(x.nev||'')+' '+x.kor.map(k=>[].concat(k[2]).join(' ')).join(' ')).toLowerCase(),izb=()=>{const v=q.trim().toLowerCase().split(/\s+/).filter(Boolean);return L.filter(x=>(!t||x.t===t)&&v.every(w=>isk(x).includes(w)))};
  const zn=x=>{const g=G()[x.id];return g===undefined?'':`<span class="pon-ok" title="${g?'Rešeno brez pomoči v mešani vaji':'Vadeno'}">${g?'✓':'·'}</span>`};
  // glavni ukazi primera (brez odpiranja načinov in show)
  const gl=x=>{const L=x.kor.map((k,i)=>ponUkaz(x,i)).filter(c=>x.m||!/^(configure terminal|end|show |interface (?!range)|router |address-family|ip access-list|crypto ikev2 keyring|peer |ipv6 router )/.test(c)),c=L.filter(y=>/^(clear|no (?!shutdown)|reload|write erase|delete|default|configure replace|undebug|crypto key zeroize)/.test(y));return(x.m?L.slice(0,-1):c.length?c:L).slice(0,3)};
  const koda=x=>{if(x.m)return x.kor.map(k=>`<span class="pr">${esc(k[0])}</span> <b>${esc([].concat(k[2])[0])}</b>`).join('\n');
    return x.vsi||(x.vsi=ponPotek(x)),x.vsi.V.map(v=>v.c?`<span class="pr">${esc(v.p)}</span> <b>${esc(v.c)}</b>`:`${esc(v.t)}${v.o?`<b>${v.t.endsWith(' ')?'':' '}${esc(v.o)}</b>`:''}`).join('\n')};
  const telo=x=>`<pre class="pon-k"><code>${koda(x)}</code></pre>
    ${x.nev?`<div class="pasti"><b>Pozor.</b> ${fm(x.nev)}</div>`:''}
    <dl class="pon-dl"><dt>Kaj naredi</dt><dd>${fm(x.kaj)}</dd><dt>Kaj za hip pade</dt><dd>${fm(x.pade)}</dd><dt>Preveri</dt><dd><code>${esc(ponUkaz(x,x.kor.length-1))}</code> – ${fm(x.gled)}</dd><dt>Zakaj</dt><dd>${fm(x.zak)}</dd></dl>
    ${x.vsi&&x.vsi.iz?`<details class="pon-iz"><summary>Izpis po popravku</summary><pre><code>${esc(x.vsi.iz.trim())}</code></pre></details>`:''}
    <p class="lnav wrap"><button type="button" class="btn" data-vadi="${x.id}">Vadi v terminalu</button></p>`;
  function seznam(odpri){
    main.innerHTML=`<section class="band ukz pon"><h1>Ponastavi in izbriši</h1>
      <p class="lead">Nekaj je narobe nastavljeno ali pa se naprava drži starega stanja. Poišči, kaj se je zgodilo, in poglej, kateri ukaz to reši.</p>
      <p class="chips" id="pt">${['',...P].map(p=>`<button type="button" class="chip${p===t?' on':''}" data-t="${esc(p)}" aria-pressed="${p===t}">${p?esc(p):'Vse'} (${L.filter(x=>!p||x.t===p).length})</button>`).join('')}</p>
      <label class="lbl" for="pq">Išči po težavi ali ukazu</label><input id="pq" type="search" class="search" placeholder="npr. router id, clear, vlan.dat" value="${esc(q)}">
      <p class="lnav wrap"><button type="button" class="btn" id="pmix"></button><span class="note">Prebereš samo opis težave in sam vtipkaš, kaj narediš.</span></p>
      <div id="pl"></div></section>`;
    const draw=()=>{const X=izb();$('#pmix').textContent=`Mešana vaja (${Math.min(10,X.length)})`;$('#pmix').disabled=!X.length;
      $('#pl').innerHTML=X.length?P.filter(p=>X.some(x=>x.t===p)).map(p=>`<h2>${esc(p)}</h2>${X.filter(x=>x.t===p).map(x=>`<details class="ref pon-p" id="r-${x.id}"><summary><span>${esc(x.h)}</span>${x.nev?'<span class="sb s2">nevarno</span>':''}${zn(x)}<small>${gl(x).map(c=>`<code>${esc(c)}</code>`).join(' ')}</small></summary><div class="pon-t"></div></details>`).join('')}`).join(''):'<p class="note">Ni zadetkov. Poskusi z drugo besedo ali izberi Vse.</p>'};
    draw();
    const odpr=d=>{const e=$('.pon-t',d);if(d.open&&!e.firstChild)e.innerHTML=telo(L.find(x=>'r-'+x.id===d.id))};
    $('#pl').addEventListener('toggle',e=>{if(e.target.matches('.pon-p'))odpr(e.target)},true);
    $('#pt').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;t=b.dataset.t;store.set('ponastavi-t',t);$('#pt').querySelectorAll('[data-t]').forEach(c=>{c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',c===b)});draw()};
    $('#pq').oninput=e=>{q=e.target.value;draw()};
    $('#pmix').onclick=()=>mesano(izb());
    $('#pl').onclick=e=>{const b=e.target.closest('[data-vadi]');if(b)vadi(L.find(x=>x.id===b.dataset.vadi))};
    if(odpri){const d=document.getElementById('r-'+odpri);if(d){d.open=true;odpr(d);requestAnimationFrame(()=>d.scrollIntoView({block:'start'}))}}
  }
  const glava=(n,b)=>`<div class="gtop"><h1 class="utit">${n}</h1><button type="button" class="ghost" id="pend">${b}</button></div>`;
  const trener=(host,x,o)=>Trainer(host,{steps:x.kor.map(s=>({step:s,mode:x.m||'ios',lab:x.lab?O.LABS[x.lab]:undefined})),unit:'Ukaz',...(x.m?{}:ponOpts(x)),...o});
  const karta=(x,n)=>`<div class="khead"><span class="kdev">${esc(x.dev)}</span><span class="ktema">${esc(x.t)}</span>${x.nev?'<span class="sb s2">nevarno</span>':''}${n?`<span class="knum">${n}</span>`:''}</div><h2>${esc(x.h)}</h2>`;
  const razlaga=x=>`<div class="swhy"><b>Na kaj gledaš:</b> ${fm(x.gled)}</div><p class="note">${fm(x.zak)}</p>`;
  const zapisi=(x,v)=>{const g=G();g[x.id]=Math.max(g[x.id]||0,v);store.set('ponastavi',g)};
  // en primer: navodilo za vsak ukaz
  function vadi(x){
    main.innerHTML=`<section class="band narrow pon-v">${glava('Ponastavi','Nazaj na primer')}<article class="kar">${karta(x)}<div id="ptr"></div><div id="pinfo"></div></article></section>`;
    $('#pend').onclick=()=>seznam(x.id);window.scrollTo(0,0);
    trener($('#ptr'),x,{...(x.m?{}:{koraki:true}),doneHtml:(ok,n)=>ok===n?'✓ Rešeno brez napak in pomoči.':`Rešeno, ${ok} od ${n} ukazov v prvo.`,
      onDone:(ok,n,sk)=>{$('#pinfo').innerHTML=razlaga(x);if(sk<n){zapisi(x,0);O.dnevDejavnost('Ponastavitev: '+x.t)}},nextLabel:'Mešana vaja s tega področja',next:()=>mesano(L.filter(y=>y.t===x.t))}).focus()}
  // mešana vaja: samo opis težave; najprej še nerešene
  function mesano(X){
    const g=G(),pre=X.map(x=>[g[x.id]===1?1:0,Math.random(),x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(y=>y[2]).slice(0,10),D=pre.map(x=>({x,res:null}));let i=0;
    main.innerHTML=`<section class="band narrow pon-v">${glava('Mešana vaja','Končaj')}<div id="pm"></div></section>`;const host=$('#pm'),niz=Niz(host);$('#pend').onclick=()=>seznam();window.scrollTo(0,0);
    const kart=()=>{
      if(i>=D.length){const ok=D.filter(d=>d.res).length;O.dnevDejavnost('Ponastavitev: mešana vaja');
        host.innerHTML=`<div class="kar"><h2>${ok} / ${D.length} brez napak</h2><ul class="sum">${D.map(d=>`<li class="${d.res?'ok':'help'}"><span class="st">${d.res?'✓':'?'}</span><b><a href="#r-${d.x.id}">${esc(d.x.h)}</a></b><span class="note">${esc(d.x.dev)}</span></li>`).join('')}</ul><p class="lnav wrap"><button type="button" class="btn" id="pnova">Nova vaja</button></p></div>`;
        $('#pnova').onclick=()=>mesano(X);return}
      if(niz.ima(i))return niz.odpri(i).focus();
      const d=D[i],x=d.x;host.innerHTML=`<article class="kar">${karta(x,`${i+1} / ${D.length}`)}<p class="req">${esc(x.nal)}</p><div class="ptr"></div><div class="pinfo"></div></article>`;const inf=$('.pinfo',host);
      const tr=trener($('.ptr',host),x,{...(x.m?{taskHtml:()=>''}:{}),back:i?()=>{i--;niz.odpri(i).nazaj()}:null,nextLabel:i+1<D.length?'Naslednja naloga':'Rezultat',
        doneHtml:(ok,n)=>ok===n?'✓ Rešeno brez napak in pomoči.':`Rešeno, ${n-ok} od ${n} ukazov z napako ali pomočjo.`,onDone:(ok,n,sk)=>{d.res=ok===n;if(sk<n)zapisi(x,ok===n?1:0);inf.innerHTML=razlaga(x)},next:()=>{i++;kart()}});niz.shrani(i,tr);tr.focus()};
    kart()}
  seznam(id)}
