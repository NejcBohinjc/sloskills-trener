/* Prikaz »Beri izpise« (#show-branje): učenje branja izpisov show. Naloge sestavi data-branje.js, slovar je v data-branje-leks.js.
   viewBranje(main,h): h = pomožne funkcije iz app.js (njegovi const drugim datotekam niso vidni).
   Načini: raz = razloži izpis, vr = v redu ali ne, vp = preberi iz izpisa, pp = pred in po. */
function viewBranje(main,h){
  const {$,esc,store,ndot,tblHtml,showSeg,PRAZNO}=h,B=window.BRANJE,q=window.SCEN_P(h.seeded(Date.now()%2147483647),true);
  const NAC=[['raz','Razloži izpis','Klikni katerikoli del izpisa in preberi, kaj pomeni, kako izgleda dobro in kako slabo stanje.'],['vr','V redu ali ne?','Primerjaj izpis z zahtevami in presodi. Nekateri izpisi so sumljivi samo na pogled.'],['vp','Preberi iz izpisa','Poišči odgovor v izpisu: klikni ga ali ga vpiši.'],['pp','Pred in po','Med izpisoma je bil vnesen en ukaz. Ugotovi, kateri.']];
  const DOL=10,VSE=B.TEME.flatMap(([,T])=>T);
  let nac=store.get('branje-nacin','raz'),podr=store.get('branje-podr','');if(!NAC.some(n=>n[0]===nac))nac='raz';if(podr&&!B.TEME.some(([p])=>p===podr)&&!VSE.includes(podr))podr='';
  const sup=B.TEME.find(([p,T])=>p===podr||T.includes(podr)),vPodr=f=>!podr||f.tema===podr||(sup&&sup[0]===podr&&sup[1].includes(f.tema)),FAM=()=>B.DR.filter(vPodr);
  const P=()=>store.get('show-branje',{}),zna=(n,F)=>F.filter(f=>P()[n+':'+f.id]>=2).length;
  let krog=[],k=0,res=[];

  /* ---------- skupni deli ---------- */
  const glava=()=>{const T=B.TEME.find(([p,L])=>p===podr||L.includes(podr));
    return`${showSeg('b')}<h1>Beri izpise</h1><p class="chips bnac">${NAC.map(([i,n])=>`<button type="button" class="chip${i===nac?' on':''}" data-n="${i}" aria-pressed="${i===nac}">${n}${i==='raz'?'':` ${zna(i,FAM())}/${FAM().length}`}</button>`).join('')}</p>
     <p class="chips">${[['','Vse'],...B.TEME.map(([p])=>[p,p])].map(([p,n])=>`<button type="button" class="chip${p===podr||(T&&T[0]===p&&p)?' on':''}" data-p="${esc(p)}">${esc(n)}</button>`).join('')}${T?`<span class="bvs"></span>${T[1].map(t=>`<button type="button" class="chip${t===podr?' on':''}" data-p="${esc(t)}">${esc(t)}</button>`).join('')}`:''}</p><p class="lead">${NAC.find(n=>n[0]===nac)[2]}</p>`};
  const omr=X=>{const T=X.out.topo,L=[T.legend,...(T.legends||[])].filter(Boolean);return`<details class="ref btop"${window.innerWidth>700?' open':''}><summary>Omrežje <span class="note">klikni sliko za povečavo</span></summary><div class="sscroll" data-a="big" title="Povečaj sliko">${h.scenSVG(T)}</div><p class="lnav wrap">${h.ptxGumb([['Packet Tracer',()=>({ime:'izpisi',T,X:{N:X.net,K:Object.fromEntries(X.net.naprave.map(d=>[d.id,d.L])),naslov:'Beri izpise'},txt:(x,ime)=>window.NAVTXT.slika('Beri izpise',['Vse naprave na sliki so nastavljene. Z ukazi show in ping ugotovi, kako omrežje deluje.'],T,x,{ime})})]])}</p>${L.map(t=>`<div class="scroll lgd">${tblHtml(t)}</div>`).join('')}</details>`};
  const kom=(b,d)=>`<span class="pr">${esc(d)}#</span> ${esc(b)}`;
  // deli vrstice, ki jih slovar pozna: [začetek, konec, ključ]
  const deli=(l,K)=>{for(const[re,kl]of K.vr){let m;try{m=new RegExp(re.source,re.flags+'d').exec(l)}catch(e){return[]}if(m)return kl.split(' ').map((x,i)=>[...((m.indices||[])[i+1]||[0,0]),x]).filter(([a,b])=>b>a&&l.slice(a,b).trim())}
    const R=[];Object.entries(K.polja).sort((a,b)=>b[1][0].length-a[1][0].length).forEach(([x,p])=>{const i=l.indexOf(p[0]);if(i>=0&&!/\w/.test((l[i-1]||'')+(l[i+p[0].length]||''))&&!R.some(([a,b])=>i<b&&i+p[0].length>a))R.push([i,i+p[0].length,x])});return R.length>1?R.sort((a,b)=>a[0]-b[0]):[]};
  // izpis: vrsta 'raz' (deli so gumbi), 'vrs' (klikne se vrstica), 'bes' (klikne se beseda), '' (samo besedilo); ozn = {'j,i': razred}
  function izpis(I,C,d,f,vrsta,ozn){const O=ozn||{};const W=Math.min(100,Math.max(56,...I.flatMap(t=>t.split("\n").map(l=>l.trimEnd().length))));return`<div class="term bizp" data-v="${vrsta}" style="--w:${W}">${I.map((t,j)=>`<div class="bk">${kom(C[j],d)}</div>${!t.trim()?`<div class="bl prz">${esc(PRAZNO)}</div>`:t.split('\n').map((l,i)=>{const o=O[j+','+i]||'',K=B.LEKS[f.leks[Math.min(j,f.leks.length-1)]];let H=esc(l)||' ';
      if(l.trim()&&(vrsta==='raz'||vrsta==='bes')){let p=0;H='';(vrsta==='raz'?deli(l,K):B.besede(l)).forEach(([a,b,x])=>{H+=esc(l.slice(p,a))+(x?`<button type="button" class="bp" data-k="${x}" data-j="${j}">${esc(l.slice(a,b))}</button>`:`<span class="bt" data-j="${j}" data-i="${i}">${esc(l.slice(a,b))}</span>`);p=b});H+=esc(l.slice(p))}
      return`<div class="bl${o?' '+o:''}"${vrsta==='vrs'&&l.trim()?` role="button" tabindex="0" data-j="${j}" data-i="${i}"`:''}>${H}</div>`}).join('')}`).join('')}</div>`}
  const polje=(f,j,x)=>{const p=B.LEKS[f.leks[Math.min(j,f.leks.length-1)]].polja[x];return`<h3>${esc(p[0])}</h3><p>${esc(p[1])}</p>${p[2]?`<p class="bdob"><b>Dobro:</b> ${esc(p[2])}</p>`:''}${p[3]?`<p class="bsla"><b>Slabo:</b> ${esc(p[3])}</p>`:''}`};
  const prej=f=>f.leks.map(c=>`<ol class="bprej">${B.LEKS[c].prej.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`).join('');
  const kljuc=(L,r)=>Object.fromEntries((L||[]).map(([j,i])=>[j+','+i,r]));
  const koda=L=>`<pre class="bpop">${L.map(esc).join('\n')}</pre>`;
  const popr=(N,F)=>koda(F.pop||B.popravek(N.B.X.net,F));
  // razlaga delov izpisa s klikom (način »Razloži izpis« in po vsakem odgovoru)
  function razlozi(el,f,pan){el.addEventListener('click',e=>{const b=e.target.closest('.bp');if(!b)return;main.querySelectorAll('.bp.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');pan.innerHTML=polje(f,+b.dataset.j,b.dataset.k);pan.hidden=false})}

  // klik na sliko omrežja jo odpre v obstoječem velikem oknu
  function velika(e){const b=e.target.closest('[data-a=big]');if(!b)return false;const D=$('#topobig');$('#tbbody').innerHTML=b.innerHTML;D.showModal();$('#tbclose').onclick=()=>D.close();D.onclick=x=>{if(x.target===D)D.close()};return true}

  /* ---------- razloži izpis ---------- */
  function risiRaz(f,B0,nap){
    const F0=FAM();f=f||F0.find(x=>x.id===store.get('branje-raz',''))||F0[0];store.set('branje-raz',f.id);let O=B0||null;for(let i=0;!O&&i<5;i++)O=B.osnova(f,q);
    let F=null;if(nap){const L=q.shuffle(B.napake(O,q,8).filter(x=>x.nove.length+x.manjka.length));F=L.find(x=>x.nove.length)||L[0]||null}
    const I=F?F.I:O.I,ime=f.leks.join(' in ');
    main.innerHTML=`<section class="band showw">${glava()}
     <p class="bizb"><label>Izpis <select id="bsel">${VSE.filter(t=>F0.some(x=>x.tema===t)).map(t=>`<optgroup label="${esc(t)}">${F0.filter(x=>x.tema===t).map(x=>`<option value="${x.id}"${x===f?' selected':''}>${esc(x.leks.join(' in '))}${F0.filter(y=>y.leks[0]===x.leks[0]).length>1?` (${esc(x.nas||t)})`:''}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <button type="button" class="ghost" data-a="nov">Drug primer</button><button type="button" class="ghost" data-a="nap">${F?'Pokaži pravilen izpis':'Pokaži izpis z napako'}</button></p>
     <div class="showb"><article class="kar"><div class="khead"><span class="kdev">${esc(O.d)}</span><span class="ktema">${esc(f.tema)}</span></div><h2>${esc(ime)}</h2><p>${f.leks.map(c=>esc(B.LEKS[c].n)).join(' ')}</p><p class="lq">Na kaj najprej poglej</p>${prej(f)}</article>${omr(O.X)}
      <div class="bdel">${F?`<div class="why bnp"><b>Napaka:</b> ${esc(F.v)} ${esc(F.z)}${F.nove.length?' Spremenjene vrstice so označene.':''}<details class="ref"><summary>Popravek</summary>${popr({B:O},F)}</details></div>`:''}${izpis(I,O.C,O.d,f,'raz',F?kljuc(F.nove,'spr'):{})}<div class="swhy bpol" id="bpol" aria-live="polite"><p class="note">Klikni podčrtan del izpisa.</p></div></div></div></section>`;
    razlozi($('.bizp',main),f,$('#bpol'));let odp=0;$('.bizp',main).addEventListener('click',e=>{if(e.target.closest('.bp')&&++odp===5)h.dnevDejavnost('Branje izpisov')});
    $('#bsel').onchange=e=>risiRaz(B.DR.find(x=>x.id===e.target.value));
    main.onclick=e=>{if(izbira(e)||velika(e))return;const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='nov')risiRaz(f);if(b.dataset.a==='nap')risiRaz(f,O,!F)}}

  /* ---------- naloge ---------- */
  function izbira(e){const n=e.target.closest('[data-n]'),p=e.target.closest('[data-p]');if(!n&&!p)return false;if(n){nac=n.dataset.n;store.set('branje-nacin',nac)}else{podr=p.dataset.p;store.set('branje-podr',podr)}viewBranje(main,h);return true}
  // najprej družine, ki še ne gredo; ista ne pride dvakrat zapored
  function nova(){const L=FAM(),p=P(),zad=krog.slice(-Math.min(3,L.length-1)).map(x=>x.B.f.id);if(L.length===1)zad.length=0;
    for(let i=0;i<12;i++){const S=q.shuffle(L.filter(f=>!zad.includes(f.id))).sort((a,b)=>(p[nac+':'+a.id]||0)-(p[nac+':'+b.id]||0)),f=q.rnd()<.7?S[0]:q.pick(S),N=nac==='vr'?B.nalogaVR(f,q):nac==='vp'?B.nalogaVpr(f,q):B.nalogaPP(f,q);if(N)return N}return null}
  function start(){krog=[];k=0;res=[];risi()}
  // konec naloge: statistika (tema »Preverjanje (show)«), napredek
  function konec(N,ok,nar,pom){res[k]=[N,ok&&!pom];if(N.zab)return;N.zab=true;const key=nac+':'+N.B.f.id,p=P();p[key]=ok&&!pom?Math.min(3,(p[key]||0)+1):0;store.set('show-branje',p);
    h.recordStat(h.classify([[N.B.d+'#','',N.B.C[0]]],0,'ios'),ok&&!pom,nar,pom,!pom)}
  function risi(){
    if(k>=DOL)return izid();
    if(!krog[k]){const n=nova();if(!n){main.innerHTML=`<section class="band showw">${glava()}<p>Za to temo nalog ni.</p></section>`;main.onclick=izbira;return}krog[k]=n}
    const N=krog[k],O=N.B,f=O.f,ime=O.C.join(' in ');let pom=false,nar=0,kon=false;
    const zah=`<p class="lq">Kar mora veljati na ${esc(O.d)}</p><ul class="bzah">${f.zah(O.X,O.d,O.z).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
    main.innerHTML=`<section class="band showw">${glava()}
     <div class="gtop bgt"><span class="note">Naloga ${k+1} / ${DOL}${res.length?` · ✓ ${res.filter(r=>r&&r[1]).length}`:''}</span><button type="button" class="ghost" data-a="prej" title="Prejšnja naloga"${k?'':' disabled'}>↶ Nazaj</button><button type="button" class="ghost" data-a="namig">Namig</button><button type="button" class="ghost" data-a="skip">Preskoči</button></div>
     <div class="showb"><article class="kar"><div class="khead"><span class="kdev">${esc(O.d)}</span><span class="ktema">${esc(f.tema)}</span>${ndot('cmd:'+h.cmdKey([[O.d+'#','',O.C[0]]],0,'ios'),'ne gre mi')}</div><h2>${esc(ime)}</h2>${nac==='vr'?zah:''}</article>${omr(O.X)}
      <div class="bdel" id="bdel"></div></div></section>`;
    const del=$('#bdel'),dalje=()=>`<p class="lnav wrap"><button type="button" class="btn" data-a="next">${k+1<DOL?'Naslednja naloga →':'Rezultat'}</button><button type="button" class="ghost" data-a="raz">Razloži ta izpis</button></p>`;
    const pol='<div class="swhy bpol" id="bpol" hidden aria-live="polite"></div>',namKaz=t=>{const n=$('#bnam');if(n){n.hidden=false;n.innerHTML=t}};
    let namig=()=>namKaz(`<b>Najprej poglej:</b>${prej(f)}`);
    const opts=(L,na)=>{$('#bopt').innerHTML=`<div class="opts">${L.map((o,i)=>`<button type="button" class="opt" data-o="${i}">${esc(o.t)}</button>`).join('')}</div>`;$('#bopt').onclick=e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;const o=L[+b.dataset.o];if(!o.ok)nar++;$('#bopt').querySelectorAll('.opt').forEach((y,i)=>{y.disabled=true;if(L[i].ok)y.classList.add('ok');else if(y===b)y.classList.add('no','err')});na(!!o.ok)}};

    if(nac==='vr'){
      const F=N.F,prav=F?kljuc(F.nove,'spr'):{};let slab=0;
      del.innerHTML=`<div id="biz">${izpis(N.I,O.C,O.d,f,'vrs')}</div>${pol}<div class="sq"><p class="lq" id="bq">Ali je izpis v redu?</p><div class="bgumb"><button type="button" class="btn" data-s="1">V redu</button><button type="button" class="btn sec" data-s="0">Ni v redu</button></div><div class="why" id="bnam" hidden></div><div id="bopt"></div><div id="bodg" aria-live="polite"></div></div>`;
      const zak=ok=>{kon=true;$('#bnam').hidden=true;konec(N,ok&&!nar,nar,pom);const S=F?[]:B.sumljivo(O);
        $('#biz').innerHTML=izpis(N.I,O.C,O.d,f,'raz',F?prav:kljuc(S,'dob'));razlozi($('.bizp',main),f,$('#bpol'));
        $('#bodg').innerHTML=F?`<div class="why"><b>${ok&&!nar?'Pravilno.':'Napaka:'}</b> ${esc(F.v)}<p>${esc(F.z)}</p><p class="lq">Popravek</p>${popr(N,F)}</div><details class="ref"><summary>Pravilen izpis</summary>${izpis(O.I,O.C,O.d,f,'',kljuc(F.manjka,'spr'))}</details>${dalje()}`
          :`<div class="why"><b>${ok?'Pravilno, izpis je v redu.':'Izpis je v redu.'}</b> Vse se ujema z zahtevami.${S.length?`<p class="lq">Sumljivo na pogled, a pravilno</p><ul>${S.slice(0,4).map(s=>`<li>${esc(s[2])}</li>`).join('')}</ul>`:''}</div>${dalje()}`};
      const vzrok=()=>{$('#bq').textContent='Kaj je vzrok?';$('#biz').innerHTML=izpis(N.I,O.C,O.d,f,'',prav);$('#bodg').innerHTML='';opts(N.opts,zak)};
      const isci=()=>{$('#bq').textContent='Klikni vrstico, ki to izda.';$('.bgumb',del).innerHTML='<button type="button" class="ghost" data-s="m">Vrstica manjka</button>'};
      const narobe=(t,el)=>{if(el){el.classList.remove('err');void el.offsetWidth;el.classList.add('ne','err')}nar++;if(++slab>=2){$('.bgumb',del).innerHTML='';vzrok();namKaz(N.manjka?'V izpisu manjka vrstica. Primerjaj ga z zahtevami.':'Vrstica, ki izda napako, je označena.')}else $('#bodg').innerHTML=`<p class="r">${t}</p>`};
      const klik=l=>{if(kon||!l||!$('#biz .bizp[data-v=vrs]'))return;const j=+l.dataset.j,i=+l.dataset.i,je=L=>L.some(([a,b])=>a===j&&b===i);
        if($('[data-s="1"]',del)){$('#bodg').innerHTML='<p class="note">Najprej presodi: V redu ali Ni v redu.</p>';return}
        if(je(F.nove)){$('.bgumb',del).innerHTML='';return vzrok()}
        if(je(F.posl)){$('#bodg').innerHTML='<p class="note">Ta vrstica se je res spremenila, a napake ne pove. Išči naprej.</p>';return}
        narobe('Ta vrstica je v redu. Poskusi še enkrat.',l)};
      $('#biz').onclick=e=>klik(e.target.closest('.bl[data-i]'));$('#biz').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const l=e.target.closest('.bl[data-i]');if(l){e.preventDefault();klik(l)}}};
      del.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||kon)return;const s=b.dataset.s;
        if(s==='m'){if(N.manjka){$('.bgumb',del).innerHTML='';vzrok()}else narobe('Nobena vrstica ne manjka, ena pa je napačna.');return}
        if(!F){$('.bgumb',del).innerHTML='';if(s==='0')nar++;return zak(s==='1')}
        isci();if(s==='1'){nar++;$('#bodg').innerHTML='<p class="r">Izpis ni v redu. Primerjaj ga z vsako zahtevo posebej.</p>'}});
    }
    if(nac==='vp'){
      const Q=N.Q,prav=kljuc(Q.kje,'dob');namig=()=>namKaz(`<b>Namig:</b> ${esc(Q.r)}`);
      del.innerHTML=`<div class="sq bvpr"><p class="lq">${esc(Q.v)}</p><form id="bform"><input id="bin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Odgovor" placeholder="Klikni v izpis ali vpiši"><button type="submit" class="btn">Preveri</button></form><div class="why" id="bnam" hidden></div><div id="bodg" aria-live="polite"></div></div><div id="biz">${izpis(N.I,O.C,O.d,f,'bes')}</div>${pol}`;
      const od=Q.o.map(B.norm),zak=ok=>{kon=true;konec(N,ok&&!nar,nar,pom);$('#bform').hidden=true;$('#bnam').hidden=true;$('#biz').innerHTML=izpis(N.I,O.C,O.d,f,'raz',prav);razlozi($('.bizp',main),f,$('#bpol'));$('#bodg').innerHTML=`<div class="why"><b>${ok?'Pravilno:':'Odgovor:'}</b> <code>${esc(Q.o[0])}</code> ${esc(Q.r)}</div>${dalje()}`};
      const ne=t=>{nar++;if(nar>=3)return zak(false);$('#bodg').innerHTML=`<p class="r">${t}</p>`};
      $('#biz').onclick=e=>{const b=e.target.closest('.bt');if(kon||!b)return;const v=b.textContent,prava=Q.kje.some(([j,i])=>j===+b.dataset.j&&i===+b.dataset.i);if(prava&&od.includes(B.norm(v)))return zak(true);b.classList.remove('err');void b.offsetWidth;b.classList.add('ne','err');ne(prava?'Vrstica je prava, podatek ni pravi.':'Tukaj ni odgovora. Poskusi še enkrat.')};
      $('#bform').onsubmit=e=>{e.preventDefault();const v=$('#bin').value;if(kon||!v.trim())return;if(od.includes(B.norm(v)))zak(true);else{const i=$('#bin');i.classList.remove('err');void i.offsetWidth;i.classList.add('err');ne('Ni pravilno. Poskusi še enkrat.')}};
    }
    if(nac==='pp'){
      namig=()=>{$('#biz').innerHTML=dva(1);namKaz('Vrstice, ki so se spremenile, so označene.')};
      const F=N.F,dva=x=>`<p class="lq">Pred</p>${izpis(N.pred,O.C,O.d,f,x===2?'raz':'',x?kljuc(N.manjka,'spr'):{})}<p class="lq">Po</p>${izpis(N.po,O.C,O.d,f,x===2?'raz':'',x?kljuc(N.nove,'spr'):{})}`;
      del.innerHTML=`<div id="biz">${dva(0)}</div>${pol}<div class="sq"><p class="lq">Kateri ukaz je bil vnesen med izpisoma?</p><div class="why" id="bnam" hidden></div><div id="bopt" class="bcmd"></div><div id="bodg" aria-live="polite"></div></div>`;
      opts(N.opts,ok=>{kon=true;$('#bnam').hidden=true;konec(N,ok,nar,pom);$('#biz').innerHTML=dva(2);main.querySelectorAll('.bizp').forEach(x=>razlozi(x,f,$('#bpol')));$('#bodg').innerHTML=`<div class="why"><b>${ok?'Pravilno.':'Ni pravilno.'}</b> ${N.popr?`Ukaz je odpravil napako. Prej: ${esc(F.v)}`:`Ukaz je povzročil napako: ${esc(F.v)}`}<p>${esc(F.z)}</p>${N.popr?'':`<p class="lq">Popravek</p>${popr(N,F)}`}</div>${dalje()}`});
    }
    main.onclick=e=>{if(izbira(e)||velika(e))return;const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
      if(a==='prej'){k--;res.length=k;return risi()}
      if(a==='skip'){res[k]=res[k]||[N,null];k++;return risi()}
      if(a==='next'){k++;return risi()}
      if(a==='raz'){nac='raz';store.set('branje-nacin','raz');return risiRaz(f,O,false)}
      if(a==='namig'&&!kon){pom=true;namig()}};
    // prva naloga kroga pokaže vrh strani, naslednje pa kar nalogo
    if(k){const H=document.querySelector('header');window.scrollTo(0,$('.bgt').getBoundingClientRect().top+window.scrollY-(getComputedStyle(H).position==='sticky'?H.offsetHeight:0)-12)}else window.scrollTo(0,0)}
  function izid(){const ok=res.filter(r=>r&&r[1]).length;if(res.some(r=>r&&r[1]!==null))h.dnevDejavnost('Branje izpisov');
    main.innerHTML=`<section class="band narrow showw">${showSeg('b')}<h1>${ok} / ${res.length} v prvo</h1><p class="lead">${esc(NAC.find(n=>n[0]===nac)[1])}</p><ul class="sum">${res.map(([N,o])=>`<li class="${o===null?'':o?'ok':'help'}"><span class="st">${o===null?'–':o?'✓':'✗'}</span><b>${esc(N.B.C[0])}</b><span class="note">${esc(N.n==='vr'?(N.F?N.F.v:'Izpis je bil v redu.'):N.n==='vp'?N.Q.v:N.F.v)}</span></li>`).join('')}</ul><p class="lnav wrap"><button type="button" class="btn" id="bnov">Nov krog</button><button type="button" class="btn sec" id="bdom">Drug način</button></p></section>`;
    main.onclick=null;$('#bnov').onclick=start;$('#bdom').onclick=()=>{nac='raz';store.set('branje-nacin','raz');viewBranje(main,h)};window.scrollTo(0,0)}
  if(nac==='raz')risiRaz();else start();
}
