/* Kviz za telefon (#kviz): vsa snov v kratkih krogih. Vprašanja so v data-kviz.js in v poglavjih Priprave, ukazi iz zbirke cmdCat.
   Tip: zaprta (4 možnosti), odprta (odgovoriš sam, nato primerjaš), ukazi (vtipkaš ali poveš ukaz). Zahteva uporabnika: možnosti so vsakič premešane
   in ob ponovitvi istega vprašanja druge – od 5 napačnih pridejo 3, med njimi vedno obe, ki ju zadnjič ni bilo (kvMoznosti).
   Napredek: store 'kviz-v' = {id: [stopnja 0–4, čas zadnjega odgovora, vseh, pravilnih, zadnje možnosti (biti)]}, napol rešen krog localStorage['sloskills-kviz'] (ne ssk-*). */
const KV_DAN=[0,1,3,7,16];
function kvHash(s){let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)}
// vprašanja, ki brez možnosti nimajo enega samega odgovora, niso nikoli odprta
const KV_ZAPRTO=/\bNE\b|^Katera (kombinacija|zahteva|dodelitev|vrstica|pot)|[Kk]atera vrstica|Katero geslo|Kaj je (pravilno|prava)|je prava\?|je primerno\?|Kaj (sklepaš|preveriš)|Kdaj ti|Kako nadaljuješ|^Kaj je razvidno|Kaj najprej\?|Kaj tvegaš/;
function kvVsa(W=window){
  const L=[],dod=(pod,tema,ime,q,ok,no,w,k)=>L.push({id:tema+'.'+kvHash(q+k),pod,tema,ime,q,ok,no,w,k:k||'',odp:!KV_ZAPRTO.test(q)&&!k});
  // poglavja Priprave: KVIZ_PRIP pove, česa v kvizu ni (null) in katere možnosti so drugačne (oblika v data-kviz.js)
  (W.PRIP||[]).forEach(c=>{const E=(W.KVIZ_PRIP||{})[c.id]||[],p=(e,q,o,a,w,k)=>{if(e===null)return;e=e||[];const no=o.filter((_,j)=>j!==a);dod('Cisco','p-'+c.id,c.title,q,e.length===6?e[0]:o[a],e.length===6?e.slice(1):e.length===5?e:[...no,...e],w,k)};
    c.kviz.forEach((x,i)=>p(E[i],x[0],x[1],x[2],x[3],''));c.napake.forEach((x,i)=>p(E[c.kviz.length+i],x[0],x[2],x[3],x[4],x[1]))});
  (W.KVIZ||[]).forEach(t=>t.q.forEach(x=>dod(t.pod,t.id,t.ime,x.q,x.o[0],x.o.slice(1),x.w,x.k.join('\n'))));
  return L}
function kvMesaj(a,r=Math.random){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 3 napačne (indeksi v no) + pravilna (-1), premešano; prej = biti zadnjič prikazanih napačnih
function kvMoznosti(x,prej=0,r=Math.random){const I=x.no.map((_,i)=>i),nove=kvMesaj(I.filter(i=>!(prej>>i&1)),r),stare=kvMesaj(I.filter(i=>prej>>i&1),r);return kvMesaj([-1,...[...nove,...stare].slice(0,3)],r)}
// krog: največ polovica za ponovitev (napačna in zapadla), nato nova, enakomerno po področjih; na koncu najdlje nevidena
function kvIzbor(L,V,n,zdaj,r=Math.random){
  const rok=x=>{const v=V[x.id];return v&&zdaj-v[1]>=KV_DAN[v[0]]*864e5-36e5},kroz=A=>{const G={};kvMesaj(A,r).forEach(x=>(G[x.pod]=G[x.pod]||[]).push(x));const K=kvMesaj(Object.values(G),r),R=[];while(K.some(g=>g.length))K.forEach(g=>{if(g.length)R.push(g.shift())});return R};
  const P=kvMesaj(L.filter(rok),r).sort((a,b)=>V[a.id][0]-V[b.id][0]),N=kroz(L.filter(x=>!V[x.id])),O=L.filter(x=>V[x.id]&&!rok(x)).sort((a,b)=>V[a.id][1]-V[b.id][1]),p=Math.min(P.length,Math.max(Math.ceil(n/2),n-N.length));
  return kvMesaj([...P.slice(0,p),...N,...P.slice(p),...O].slice(0,n),r)}
function kvNorm(s){return s.toLowerCase().replace(/\[\[|\]\]|[»«"'.,;]/g,'').replace(/\s+/g,' ').trim()}

function viewKviz(main,h){
  const {$,esc,store}=h,LS='sloskills-kviz',VSA=kvVsa(),POD=['Cisco','Linux','Windows'],TIP=[['m','Mešano'],['z','Zaprta'],['o','Odprta'],['u','Ukazi']];
  const S={pod:'',tip:'m',n:10,teme:[],...store.get('kviz-nast',{})},shrS=()=>store.set('kviz-nast',S),V=()=>store.get('kviz-v',{});
  const tx=s=>esc(s).replace(/\[\[([\s\S]+?)\]\]/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  let UK=null,K=null;
  // ukazi iz zbirke: vprašanje je naloga, odgovor ukaz; pravilnost vtipkanega presodi isti motor kot v trenerju
  const ukazi=()=>UK||(UK=h.cmdCat().filter(x=>!/^(configure terminal|end|exit)$/.test(x.a)).map(x=>({id:'u.'+kvHash(x.key),pod:x.g,tema:'u:'+x.t,ime:x.t,q:x.s[1],ok:x.a,no:[],w:x.x||'',k:'',odp:true,u:x,kje:x.s[0]})));
  // zbirka ukazov se na telefonu sestavlja nekaj sekund
  function pocakaj(f,u=S.tip==='u'){if(!u||UK)return f();main.innerHTML='<section class="band narrow kvz"><h1>Kviz</h1><p class="lead" role="status">Nalagam ukaze …</p></section>';setTimeout(()=>{ukazi();if(main.isConnected)f()},60)}
  const zbirka=()=>S.tip==='u'?ukazi():VSA,vPod=()=>zbirka().filter(x=>!S.pod||x.pod===S.pod),izbrana=()=>vPod().filter(x=>(!S.teme.length||S.teme.includes(x.tema))&&(S.tip!=='o'||x.odp));
  const beri=()=>{try{const k=JSON.parse(localStorage.getItem(LS));return k&&Array.isArray(k.L)&&k.L.length?k:null}catch(e){return null}},zapisi=()=>{try{K?localStorage.setItem(LS,JSON.stringify(K)):localStorage.removeItem(LS)}catch(e){}};
  const najdi=id=>(id.startsWith('u.')?ukazi():VSA).find(x=>x.id===id);
  const zna=L=>{const v=V();return L.filter(x=>v[x.id]&&v[x.id][0]>0).length};

  /* ---------- začetna stran ---------- */
  function start(){
    K=beri();const ost=K&&K.k<K.L.length?K:null;if(K){K.odprt=false;zapisi()}
    const A=vPod(),T=new Map();A.forEach(x=>{if(!T.has(x.tema))T.set(x.tema,{ime:x.ime,pod:x.pod,L:[]});T.get(x.tema).L.push(x)});S.teme=S.teme.filter(t=>T.has(t));
    const L=izbrana(),v=V(),nar=L.filter(x=>v[x.id]&&v[x.id][0]===0),chip=(a,i,n,on)=>`<button type="button" class="chip${on?' on':''}" data-${a}="${esc(i)}" aria-pressed="${on}">${n}</button>`;
    main.innerHTML=`<section class="band narrow kvz"><div class="kvh"><h1>Kviz</h1><button type="button" class="ghost kvm" data-a="meni">Vsi zavihki</button></div>
     ${ost?`<div class="kvn"><span>Začet krog: ${ost.k} / ${ost.L.length}</span><button type="button" class="btn sec" data-a="nad">Nadaljuj</button></div>`:''}
     <h3>Področje</h3><div class="chips">${chip('p','','Vse',!S.pod)}${POD.map(p=>chip('p',p,p,S.pod===p)).join('')}</div>
     <h3>Vprašanja</h3><div class="chips">${TIP.map(([i,n])=>chip('t',i,n,S.tip===i)).join('')}</div>
     <p class="note kvo">${{m:'Zaprta in odprta, izmenično.',z:'Štiri možnosti, vsakič drug izbor.',o:'Odgovoriš sam, nato primerjaš s pravilnim odgovorom.',u:'Prebereš nalogo in vpišeš ukaz. Okrajšave veljajo.'}[S.tip]}</p>
     <h3>Koliko</h3><div class="chips">${[10,20,40].map(n=>chip('n',n,n,S.n===n)).join('')}</div>
     <details class="ref kvt"${S.teme.length?' open':''}><summary>Teme: ${S.teme.length?'izbranih '+S.teme.length:'vse'}</summary>${POD.filter(p=>!S.pod||p===S.pod).map(p=>`<h3>${p}</h3><div class="chips">${[...T].filter(([,t])=>t.pod===p).map(([i,t])=>chip('e',i,`${esc(t.ime)} <small>${zna(t.L)}/${t.L.length}</small>`,S.teme.includes(i))).join('')}</div>`).join('')}</details>
     <p class="note">Znaš ${zna(L)} od ${L.length} vprašanj v izboru.</p>
     <div class="kvb">${nar.length?`<button type="button" class="ghost" data-a="nar">Napačna (${nar.length})</button>`:''}<button type="button" class="btn" data-a="zac"${L.length?'':' disabled'}>Začni</button></div></section>`}
  function zacni(L){
    K={L:L.map(x=>({id:x.id,o:!!x.u||x.odp&&(S.tip==='o'||S.tip!=='z'&&Math.random()<.5)})),k:0,odprt:true,pod:S.pod,tip:S.tip,n:L.length};vpr()}

  /* ---------- vprašanje ---------- */
  function vpr(){
    while(K.k<K.L.length&&!najdi(K.L[K.k].id))K.L.splice(K.k,1); // vprašanja po posodobitvi strani ni več
    if(K.k>=K.L.length)return konec();
    const c=K.L[K.k],x=najdi(c.id);if(!c.o&&!c.m)c.m=kvMoznosti(x,(V()[x.id]||[])[4]);K.odprt=true;zapisi();
    const odg=c.r!==undefined,ok=K.L.filter(y=>!y.pon&&y.r===1).length;
    main.innerHTML=`<section class="band narrow kvz igra"><div class="kvtop"><button type="button" class="ghost xbtn" data-a="ven" aria-label="Končaj" title="Končaj">✕</button><div class="bar"><i style="width:${Math.round(K.k/K.L.length*100)}%"></i></div><span class="note">${K.k+1} / ${K.L.length} · ✓ ${ok}</span></div>
     <p class="kvi"><span class="kdev">${esc(x.pod)}</span> ${esc(x.ime)}${c.pon?' · ponovitev':''}</p><h2 class="kvq" tabindex="-1">${tx(x.q)}</h2>${x.k?`<pre class="term kvk">${esc(x.k)}</pre>`:''}
     ${c.o?`<div class="kvod">${x.kje?`<p class="kvp">${esc(x.kje)}</p>`:''}<textarea id="kvv" rows="${x.u?2:3}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Tvoj odgovor" placeholder="${x.u?'Ukaz':'Tvoj odgovor (ali samo povej na glas)'}"${c.v!==undefined?' readonly':''}>${esc(c.v||'')}</textarea></div>`
       :`<div class="opts">${c.m.map(i=>`<button type="button" class="opt${odg?i===-1?' ok':i===c.i?' no':'':''}" data-o="${i}"${odg?' disabled':''}>${tx(i<0?x.ok:x.no[i])}</button>`).join('')}</div>`}
     <div id="kvr" aria-live="polite"></div><div class="kvb" id="kvg"></div></section>`;
    gumbi(c,x);window.scrollTo(0,0)}
  function gumbi(c,x){
    const g=$('#kvg'),r=$('#kvr'),odg=c.r!==undefined,odkr=c.v!==undefined;
    if(odg||odkr){const t=x.u?`<code class="kvu">${esc(x.ok)}</code>`:`<span>${tx(x.ok)}</span>`;
      r.innerHTML=`<div class="why">${odg?`<b class="kv${c.r}">${['Ni pravilno.','Pravilno.','Delno.'][c.r]}</b> `:''}${c.o?`<div class="kvp2"><b>Pravilni odgovor</b> ${t}</div>`:''}${x.w?tx(x.w):''}</div>`}
    g.innerHTML=odg?`<button type="button" class="btn" data-a="nap">${K.k+1<K.L.length?'Naprej':'Rezultat'}</button>`
      :odkr?'<button type="button" class="ghost" data-oc="0">Ne vem</button><button type="button" class="ghost" data-oc="2">Delno</button><button type="button" class="btn" data-oc="1">Vem</button>'
      :c.o?'<button type="button" class="btn" data-a="odk">Pokaži odgovor</button>':'<button type="button" class="ghost" data-a="nev">Ne vem</button>'}
  // r: 0 narobe, 1 prav, 2 delno; napačna in delna pridejo na koncu kroga še enkrat
  function oceni(r){const c=K.L[K.k],x=najdi(c.id),v=V(),z=v[x.id]||[0,0,0,0,0],biti=c.m?c.m.reduce((a,i)=>i<0?a:a|1<<i,0):z[4]||0;c.r=r;
    // ponovitev v istem krogu stopnje ne zviša: znanje se potrdi šele drug dan
    if(!c.pon)v[x.id]=[r===1?Math.min(4,z[0]+1):0,Date.now(),z[2]+1,z[3]+(r===1?1:0),biti];else if(v[x.id])v[x.id][4]=biti;
    store.set('kviz-v',v);if(r!==1&&!c.pon)K.L.push({id:c.id,o:c.o,pon:1});zapisi()}
  function kazi(){const c=K.L[K.k],x=najdi(c.id);gumbi(c,x);const t=$('#kvv');if(t){t.readOnly=true;t.blur()}
    main.querySelectorAll('.opt').forEach(b=>{b.disabled=true;if(b.dataset.o==='-1')b.classList.add('ok');else if(+b.dataset.o===c.i)b.classList.add('no','err')});
    const st=$('.kvtop .note');st.textContent=`${K.k+1} / ${K.L.length} · ✓ ${K.L.filter(y=>!y.pon&&y.r===1).length}`;
    const w=$('#kvr .why'),g=$('#kvg');if(w){const d=w.getBoundingClientRect().bottom-g.getBoundingClientRect().top;if(d>0)window.scrollBy({top:d+12,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
  function odkrij(){const c=K.L[K.k],x=najdi(c.id);c.v=$('#kvv').value.trim();
    const prav=c.v&&(x.u?h.pravilen(c.v,x.u):kvNorm(c.v)===kvNorm(x.ok));if(prav)oceni(1);else zapisi();kazi()}

  /* ---------- rezultat ---------- */
  function konec(){
    const P=K.L.filter(c=>!c.pon&&c.r!==undefined).map(c=>({c,x:najdi(c.id)})).filter(y=>y.x),ok=P.filter(y=>y.c.r===1).length,N=P.filter(y=>y.c.r!==1);
    if(P.length)h.dnevDejavnost('Kviz: '+(K.tip==='u'?'ukazi ':'')+(K.pod||'vse'));K=null;zapisi();
    main.innerHTML=`<section class="band narrow kvz"><h1>${ok} / ${P.length}</h1><p class="lead">${N.length?'Ta vprašanja pridejo v naslednjih krogih spet na vrsto.':P.length?'Vse pravilno v prvo.':'Ni odgovorjenih vprašanj.'}</p>
     ${N.map(({x})=>`<details class="ref"><summary>${tx(x.q)}</summary><p>${x.u?`<code class="kvu">${esc(x.ok)}</code>`:`<b>${tx(x.ok)}</b>`}</p>${x.w?`<p>${tx(x.w)}</p>`:''}</details>`).join('')}
     <div class="kvb"><button type="button" class="ghost" data-a="dom">Nastavitve</button><button type="button" class="btn" data-a="zac">Še en krog</button></div></section>`;window.scrollTo(0,0)}

  main.onclick=e=>{const b=e.target.closest('button');if(!b||!main.contains(b))return;const d=b.dataset;
    if(d.p!==undefined){S.pod=d.p;S.teme=[];shrS();return start()}
    if(d.t){if((d.t==='u')!==(S.tip==='u'))S.teme=[];S.tip=d.t;shrS();return pocakaj(start)}
    if(d.n){S.n=+d.n;shrS();return start()}
    if(d.e){const y=window.scrollY;S.teme=S.teme.includes(d.e)?S.teme.filter(t=>t!==d.e):[...S.teme,d.e];shrS();start();$('.kvt').open=true;window.scrollTo(0,y);return}
    if(d.o!==undefined){K.L[K.k].i=+d.o;oceni(d.o==='-1'?1:0);return kazi()}
    if(d.oc){oceni(+d.oc);return kazi()}
    switch(d.a){
      case'meni':$('.kvz').classList.toggle('meni');break;
      case'nad':pocakaj(vpr,K.tip==='u');break;
      case'zac':zacni(kvIzbor(izbrana(),V(),S.n,Date.now()));break;
      case'nar':{const v=V();zacni(kvMesaj(izbrana().filter(x=>v[x.id]&&v[x.id][0]===0)).slice(0,S.n));break}
      case'nev':oceni(0);kazi();break;
      case'odk':odkrij();break;
      case'nap':K.k++;vpr();break;
      case'ven':case'dom':start();window.scrollTo(0,0)}};
  main.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.id==='kvv'&&!e.target.readOnly&&!e.isComposing){e.preventDefault();odkrij()}};
  // osvežitev strani (telefon zavihek rad zapre) odpre isto vprašanje
  // #kviz-napake (Statistika → Ponovi): vsa napačna vprašanja ne glede na nastavitve
  if(h.nar){const v=V(),L=Object.keys(v).filter(i=>v[i][0]===0);history.replaceState(null,'','#kviz');return pocakaj(()=>{const N=kvMesaj(L.map(najdi).filter(Boolean)).slice(0,20);N.length?zacni(N):start()},L.some(i=>i.startsWith('u.')))}
  K=beri();pocakaj(K&&K.odprt?vpr:start,K&&K.odprt&&K.tip==='u');
}
