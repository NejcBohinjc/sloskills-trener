{
/* ---------- pomožne ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('ssk-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('ssk-'+k,JSON.stringify(v))}catch(e){}}};
const TR=window.TRACKS;
const LABS={};TR.forEach(t=>t.labs.forEach(l=>{l.track=t;l.mode=l.mode||t.mode;LABS[l.id]=l}));

/* ---------- normalizacija Cisco ---------- */
const IFN=[['gigabitethernet',1],['tengigabitethernet',2],['fastethernet',1],['port-channel',2],['loopback',2],['tunnel',2],['vlan',2],['serial',2],['ethernet',3]];
function ifAlias(t){for(const[n,m]of IFN)if(t.length>=m&&n.startsWith(t))return n;return null}
const KWMIN={terminal:1};
const VAL_AFTER=new Set(['hostname','name','domain','password','secret','key-string','description','domain-name','community','chain','policy','template','pool','proposal','keyring','profile','transform-set','extended','standard','access-group','list','access-class','peer','route-map','eigrp','group','user','pre-shared-key']);

function tokIos(raw){
  let T=[];const re=/\S+/g;let m;
  while(m=re.exec(raw))T.push({s:m[0].toLowerCase(),a:m.index,b:m.index+m[0].length});
  // združi alias + številka (gi 1/0/1)
  for(let i=0;i<T.length-1;i++){if(/^[a-z-]+$/.test(T[i].s)&&ifAlias(T[i].s)&&/^\d/.test(T[i+1].s)){T[i]={s:T[i].s+T[i+1].s,a:T[i].a,b:T[i+1].b};T.splice(i+1,1)}}
  T.forEach(t=>{const m=t.s.match(/^([a-z-]+)(\d.*)$/);if(m){const n=ifAlias(m[1]);if(n)t.s=n+m[2]}});
  // združi razpone in sezname (1/0/1 - 2, 110, 120)
  for(let i=0;i<T.length-1;i++){const a=T[i].s,b=T[i+1].s,c=T[i+2]&&T[i+2].s;
    if((/[-,]$/.test(a)&&/^\d/.test(b))||(/\d$/.test(a)&&/^[-,]\d/.test(b))){T[i]={s:a+b,a:T[i].a,b:T[i+1].b};T.splice(i+1,1);i--;continue}
    if(/\d$/.test(a)&&(b==='-'||b===',')&&c&&/^\d/.test(c)){T[i]={s:a+b+c,a:T[i].a,b:T[i+2].b};T.splice(i+1,2);i--}}
  return T;
}
function specIos(ans){
  const raw=ans.split(/\s+/).filter(Boolean);const T=tokIos(ans);
  // tip žetona: kw (okrajšave) ali val (natančno)
  let prev='';return T.map((t,i)=>{const o=ans.slice(t.a,t.b);const kw=/^[a-z][a-z-]*$/.test(o)&&!VAL_AFTER.has(prev);prev=t.s;return{s:t.s,kw}});
}

/* ---------- tokenizacija PS / sh / txt / sql ---------- */
function tokQ(raw,ci){ // presledki, narekovaji, oklepaji
  const T=[];let i=0,n=raw.length;
  while(i<n){while(i<n&&/\s/.test(raw[i]))i++;if(i>=n)break;const a=i;let s='',open=false,q=false;
    while(i<n&&!/\s/.test(raw[i])){const c=raw[i];
      if(c==='"'||c==="'"){q=true;const e=raw.indexOf(c,i+1);if(e<0){s+=raw.slice(i+1);i=n;open=true;break}s+=raw.slice(i+1,e);i=e+1}
      else if(c==='('){let d=0,j=i;for(;j<n;j++){if(raw[j]==='(')d++;else if(raw[j]===')'){d--;if(!d)break}}
        if(j>=n){s+=raw.slice(i).replace(/\s+/g,' ');i=n;open=true;break}s+=raw.slice(i,j+1).replace(/\s+/g,' ');i=j+1}
      else{s+=c;i++}}
    T.push({s:ci?s.toLowerCase():s,a,b:i,open,q})}
  return T;
}
function tokTxt(raw,mode){
  const re=mode==='sql'?/[(),;]|'[^']*'?|"[^"]*"?|`[^`]*`?|[^\s(),;'"`]+/g:/[{};]|[^\s{};]+/g;
  const T=[];let m;while(m=re.exec(raw)){let s=m[0];if(mode==='sql'){s=s.replace(/^['"`]|['"`]$/g,'').toLowerCase()}T.push({s,a:m.index,b:m.index+m[0].length})}
  return T;
}
const BOOL=new Set(['-y','-d','--now','-r','-x509','-nodes','-noout','-text','-avz','-a','-ra','-tulpn','-tulnp','-tlnpu','-tlpn','-m','-includemanagementtools','-installdns','-restart','-createptr','-applyonallzones','-asplaintext','-reset','-force','-quiet','-repair','-f','-it','--rm']);
const isFlag=t=>/^--?[a-z]/i.test(t);
function specQ(ans,ci){
  const T=tokQ(ans,ci);const pos=[],flags=[];
  for(let i=0;i<T.length;i++){const t=T[i].s;
    if(isFlag(t)&&!T[i].q){const emb=/[=:]/.test(t.replace(/^-+/,''));let v=null;
      if(!emb&&!BOOL.has(t.toLowerCase())&&i+1<T.length&&!(isFlag(T[i+1].s)&&!T[i+1].q)){v=T[i+1].s;i++}
      flags.push({f:t,v})}
    else pos.push(t)}
  return{pos,flags};
}

/* ---------- ujemanje ---------- */
function modeOf(step,lab){return step[4]||lab.mode}
function compile(step,mode,prompt){
  let A=Array.isArray(step[2])?step[2].slice():[step[2]];
  if(mode==='ios'){
    const conf=/\(config/.test(prompt);
    A.slice().forEach(a=>{if(conf&&/^show\b/.test(a))A.push('do '+a);if(!conf&&/^do show\b/.test(a))A.push(a.slice(3))});
    return{mode,src:A,specs:A.map(specIos)};
  }
  if(mode==='ps'||mode==='sh'){const ci=mode==='ps';return{mode,src:A,ci,specs:A.map(a=>specQ(a,ci))}}
  return{mode,src:A,specs:A.map(a=>{let t=tokTxt(a,mode).map(x=>x.s);if(mode==='sql')while(t[t.length-1]===';')t.pop();return t})};
}
function tokens(raw,c){
  if(c.mode==='ios')return tokIos(raw);
  if(c.mode==='ps'||c.mode==='sh'){let T=tokQ(raw,c.ci);if(c.mode==='sh'&&T[0]&&T[0].s==='sudo')T=T.slice(1).map(x=>x);return T}
  return tokTxt(raw,c.mode);
}
// rezultat: {state:'empty'|'ok'|'bad'|'done', fail, T, spec}
function evaluate(raw,c,submit){
  const T=tokens(raw,c);
  if(!T.length)return{state:'empty',fail:-1,T};
  const partial=!submit&&(!/\s$/.test(raw)||!!T[T.length-1].open);
  let best={state:'bad',fail:-1,T,score:-1};
  c.specs.forEach((S,si)=>{let r;
    if(c.mode==='ios')r=seqIos(T,S,partial);
    else if(c.mode==='ps'||c.mode==='sh')r=grp(T,S,partial);
    else r=seqTxt(T,S,partial,c.mode);
    const sc=r.done?1e6:r.fail<0?1e5+T.length:r.fail;
    if(sc>best.score)best={state:r.done?'done':r.fail<0?'ok':'bad',fail:r.fail,T,score:sc,si,next:r.next}});
  if(submit&&best.state==='ok')best.state='short';
  return best;
}
function seqIos(T,S,partial){
  const n=T.length;
  for(let k=0;k<n;k++){const t=T[k].s,s=S[k];const last=k===n-1;
    if(!s)return{fail:k};
    let ok;
    if(last&&partial)ok=s.s.startsWith(t);
    else if(s.kw)ok=s.s.startsWith(t)&&t.length>=(KWMIN[s.s]||Math.min(2,s.s.length));
    else ok=s.s===t;
    if(!ok&&last&&!partial&&false)ok=false;
    if(!ok&&k===n-1&&/^[a-z-]+$/.test(t)){const al=ifAlias(t);if(al&&s.s.startsWith(al)&&!/\d/.test(t))ok='wait'}
    if(!ok)return{fail:k};
    if(ok==='wait')return{fail:-1,next:s.s};
  }
  if(n<S.length)return{fail:-1,next:S[n].s};
  if(partial){const s=S[n-1],t=T[n-1].s;const full=s.kw?(s.s.startsWith(t)&&t.length>=(KWMIN[s.s]||Math.min(2,s.s.length))):s.s===t;return{fail:-1,done:full,next:full?null:s.s}}
  return{fail:-1,done:true};
}
function seqTxt(T,S,partial,mode){
  let n=T.length;let TT=T.map(x=>x.s);
  if(mode==='sql'&&!partial)while(TT[TT.length-1]===';')TT.pop(),n--;
  for(let k=0;k<n;k++){const t=TT[k],s=S[k];if(s===undefined)return{fail:k};const last=k===n-1&&partial;if(last?!s.startsWith(t):s!==t)return{fail:k}}
  if(n<S.length)return{fail:-1,next:S[n]};
  return{fail:-1,done:!partial||TT[n-1]===S[n-1],next:null};
}
function grp(T,S,partial){
  const used=new Set();let pi=0,expect=null;const n=T.length;const F=S.flags;
  const free=f=>F.map((x,i)=>i).filter(i=>!used.has(i)&&(f===undefined||F[i].f===f));
  for(let k=0;k<n;k++){const tk=T[k],t=tk.s,last=k===n-1&&partial;
    if(expect){const c=expect.filter(i=>last?F[i].v.startsWith(t):F[i].v===t);if(!c.length)return{fail:k};
      if(last&&!c.some(i=>F[i].v===t))return{fail:-1,next:F[c[0]].v};used.add(c.find(i=>F[i].v===t));expect=null;continue}
    if(/^-+$/.test(t)&&last&&!tk.q){if(free().length)return{fail:-1};}
    if(isFlag(t)&&!tk.q){
      if(last){const any=free().some(i=>F[i].f.startsWith(t));if(!any)return{fail:k};return{fail:-1}}
      const c=free(t);if(!c.length)return{fail:k};
      const nv=c.filter(i=>F[i].v===null);if(nv.length){used.add(nv[0]);continue}
      expect=c;continue}
    if(pi>=S.pos.length)return{fail:k};const p=S.pos[pi];
    if(last){if(!p.startsWith(t))return{fail:k};if(p!==t)return{fail:-1,next:p}}else if(p!==t)return{fail:k};
    pi++}
  const done=!expect&&used.size===F.length&&pi===S.pos.length;
  let next=null;if(!done){if(expect)next=F[expect[0]].v;else{const f=free();if(pi<S.pos.length&&(!f.length||pi===0))next=S.pos[pi];else if(f.length)next=F[f[0]].f+(F[f[0]].v!==null?' '+F[f[0]].v:'');else next=S.pos[pi]}}
  return{fail:-1,done,next};
}

/* ---------- trener ---------- */
function Trainer(host,opts){
  // opts: {steps:[{step,lab,mode}], key, title, onDone}
  const st={i:0,res:[],wrong:0,helped:false,hist:[]};
  host.innerHTML=`<div class="tr">
   <div class="trtop"><span class="cnt"></span><div class="bar"><i></i></div>
    <button type="button" class="ghost" data-a="hint">Namig (?)</button>
    <button type="button" class="ghost" data-a="show">Pokaži rešitev</button>
    <button type="button" class="ghost" data-a="skip">Preskoči</button>
    <button type="button" class="ghost" data-a="reset">Znova</button></div>
   <p class="task"></p>
   <div class="term" tabindex="-1"><div class="hist"></div>
    <div class="line"><span class="pr"></span><div class="fld"><div class="ov" aria-hidden="true"></div>
     <input class="inp" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vnesi ukaz"></div></div>
    <div class="msg" aria-live="polite"></div></div>
   <p class="keys">Enter = preveri · Tab = dopolni besedo · ? = namig · Esc = počisti</p></div>`;
  const inp=$('.inp',host),ov=$('.ov',host),msg=$('.msg',host),hist=$('.hist',host),term=$('.term',host);
  let C=null;
  function cur(){return opts.steps[st.i]}
  function load(){
    if(st.i>=opts.steps.length)return finish();
    const s=cur();C=compile(s.step,s.mode,s.step[0]);st.wrong=0;st.helped=false;
    $('.cnt',host).textContent=`Korak ${st.i+1} / ${opts.steps.length}`;
    $('.bar i',host).style.width=(st.i/opts.steps.length*100)+'%';
    $('.task',host).innerHTML=(s.lab&&opts.showLab?`<span class="src">${esc(s.lab.title)}</span>`:'')+esc(s.step[1]);
    $('.line .pr',host).textContent=s.step[0];
    inp.value='';paint();msg.textContent='';msg.className='msg';
    inp.disabled=false;$('.line',host).hidden=false;
  }
  function paint(r){
    const raw=inp.value;r=r||evaluate(raw,C,false);
    let h='',p=0;
    (r.T||[]).forEach((t,k)=>{h+=esc(raw.slice(p,t.a));const bad=r.state==='bad'&&k>=r.fail;h+=`<span class="${bad?'r':'g'}">${esc(raw.slice(t.a,t.b))}</span>`;p=t.b});
    h+=esc(raw.slice(p));ov.innerHTML=h+' ';ov.scrollLeft=inp.scrollLeft;
    const fld=$('.fld',host);fld.className='fld '+(r.state==='bad'?'isbad':r.state==='empty'?'':'isok');
    if(r.state==='bad'&&r.T[r.fail])msg.innerHTML=`<span class="r">✗ Napaka pri »${esc(raw.slice(r.T[r.fail].a,r.T[r.fail].b))}«</span>`;
    else if(r.state==='done')msg.innerHTML='<span class="g">✓ Pravilno – pritisni Enter</span>';
    else if(r.state==='ok')msg.innerHTML='<span class="g">● Na pravi poti …</span>';
    else msg.innerHTML='';
    return r;
  }
  function addHist(cls,text,note){const d=document.createElement('div');d.className='hl '+cls;d.innerHTML=`<span class="pr">${esc(cur().step[0])}</span> <span>${esc(text)}</span>${note?` <em>${esc(note)}</em>`:''}`;hist.appendChild(d);while(hist.children.length>40)hist.firstChild.remove();term.scrollTop=term.scrollHeight}
  function pass(how){
    const clean=how==='ok'&&!st.helped;st.res[st.i]=clean?1:0;
    addHist(how==='ok'?(clean?'ok':'okh'):'shown',how==='ok'?inp.value:C.src[0],how==='ok'?(clean?'✓':'✓ s pomočjo'):(how==='skip'?'preskočeno':'rešitev'));
    st.i++;load();save();
  }
  function submit(){
    const r=evaluate(inp.value,C,true);paint(r);
    if(r.state==='done')return pass('ok');
    if(r.state==='empty')return;
    st.wrong++;$('.fld',host).classList.add('shake');setTimeout(()=>$('.fld',host).classList.remove('shake'),350);
    if(r.state==='short')msg.innerHTML='<span class="r">✗ Ukaz ni dokončan.</span>';
    if(st.wrong>=2)hint();
  }
  function hint(){
    st.helped=true;const s=cur();const r=evaluate(inp.value,C,false);
    let t='';if(r.state==='bad'){const sp=C.specs[r.si||0];const exp=C.mode==='ios'?(sp[r.fail]||{}).s:Array.isArray(sp)?sp[r.fail]:null;t=exp?`Na tem mestu pričakujem »${exp}«.`:''}
    else if(r.next)t=`Naslednje: »${r.next}«`;
    else if(r.state==='empty'){const w=C.src[0].split(/\s+/);t=`Začne se z »${w[0]}«.`}
    if(s.step[3])t+=(t?' ':'')+s.step[3];
    msg.innerHTML=`<span class="h">Namig: ${esc(t||'Že skoraj – preveri presledke in vrstni red.')}</span>`;
  }
  function show(){st.helped=true;msg.innerHTML=`<span class="h">Rešitev: <code>${esc(C.src[0])}</code>${C.src.length>1?' · tudi: '+C.src.slice(1).filter(x=>!/^do show/.test(x)).map(x=>`<code>${esc(x)}</code>`).join(' '):''}</span>`;inp.value=C.src[0];paint();inp.focus()}
  function finish(){
    $('.bar i',host).style.width='100%';$('.line',host).hidden=true;
    const ok=st.res.filter(Boolean).length,n=opts.steps.length;
    $('.cnt',host).textContent=`Končano: ${ok} / ${n} brez pomoči`;
    $('.task',host).innerHTML=`Vaja končana. ${ok===n?'Vse pravilno brez pomoči.':'Ponovi jo, dokler ne gre vse brez pomoči.'}`;
    msg.innerHTML=opts.next?`<button type="button" class="btn" data-a="next">Naslednja vaja →</button>`:'';
    save(true);opts.onDone&&opts.onDone(ok,n);
  }
  function save(done){if(!opts.key)return;const P=store.get('prog',{});const ok=st.res.filter(Boolean).length;const o=P[opts.key]||{best:0,n:opts.steps.length};o.n=opts.steps.length;o.at=Math.max(o.at||0,st.i);if(done)o.best=Math.max(o.best||0,ok);P[opts.key]=o;store.set('prog',P);renderSide&&renderSide()}
  inp.addEventListener('input',()=>paint());
  inp.addEventListener('scroll',()=>{ov.scrollLeft=inp.scrollLeft});
  inp.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();submit()}
    else if(e.key==='?'){e.preventDefault();hint()}
    else if(e.key==='Escape'){inp.value='';paint()}
    else if(e.key==='Tab'){const r=evaluate(inp.value,C,false);if(r.state==='ok'&&r.next){e.preventDefault();const T=r.T,last=T[T.length-1];const base=/\s$/.test(inp.value)||!last?inp.value:inp.value.slice(0,last.a);inp.value=base+r.next+' ';paint()}else if(r.state==='done'){e.preventDefault()}}
  });
  host.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
    if(k==='hint')hint();if(k==='show')show();if(k==='skip')pass('skip');if(k==='reset'){st.i=0;st.res=[];hist.innerHTML='';load()}if(k==='next')opts.next();
    if(k!=='next')inp.focus()});
  term.addEventListener('click',()=>inp.focus());
  load();
  return{focus:()=>inp.focus()};
}
let renderSide=null;

/* ---------- topologija ---------- */
const DEV={
'ASW-01':{x:150,y:70,t:'sw',role:'Dostopno stikalo (CL). Povezano z ASW-02 in ASW-03 – trikotnik, zato STP blokira eno pot.',labs:['vlan','vtp','stpsec','l2sec']},
'ASW-02':{x:150,y:200,t:'sw',role:'Dostopno stikalo. Dvojna povezava (EtherChannel) z ASW-03, uplink na DSW-01.',labs:['vlan','etherchannel','stpsec','l2sec']},
'ASW-03':{x:410,y:200,t:'sw',role:'Dostopno stikalo. Dvojna povezava z ASW-02, uplink na DSW-02.',labs:['vlan','etherchannel','stpsec','l2sec']},
'DSW-01':{x:150,y:335,t:'l3',role:'Distribucijsko L3 stikalo. EtherChannel (4 povezave) z DSW-02, routed povezavi do obeh RTR-HQ. Predlog: VTP primary, MST root inst. 1, HSRP aktiven za 110/120, OSPF.',labs:['l3sw','vtp','mst','hsrp','ospf','etherchannel']},
'DSW-02':{x:410,y:335,t:'l3',role:'Distribucijsko L3 stikalo (v PDF-ju napačno še enkrat "DSW-01"). MST root inst. 2, HSRP aktiven za 130/140.',labs:['l3sw','mst','hsrp','ospf','etherchannel']},
'RTR-HQ-01':{x:150,y:470,t:'r',role:'Robni usmerjevalnik CL. Povezan z obema DSW in z RTR-ISP. OSPF proti DSW, EIGRP čez tunele, redistribucija, NAT, BGP.',labs:['ospf','eigrp','redist','nat','bgp','gre']},
'RTR-HQ-02':{x:410,y:470,t:'r',role:'Drugi robni usmerjevalnik CL (redundanca). Enake vloge kot RTR-HQ-01.',labs:['ospf','eigrp','redist','nat','gre']},
'RTR-ISP':{x:280,y:575,t:'r',role:'Ponudnik (internet). Povezuje CL (oba HQ) in obe podružnici. Statične poti/BGP.',labs:['bgp','static']},
'RTR-BR-01':{x:130,y:690,t:'r',role:'Usmerjevalnik podružnice PE-01. Za njim stikalo ASW-BR-01 (router-on-a-stick). EIGRP čez GRE/IPsec, DHCP.',labs:['roas','eigrp','gre','services']},
'ASW-BR-01':{x:130,y:810,t:'sw',role:'Dostopno stikalo podružnice PE-01. Trunk do RTR-BR-01.',labs:['roas','vlan','l2sec']},
'RTR-BR-02':{x:430,y:690,t:'r',role:'Usmerjevalnik PE-02 (v PDF-ju napačno "RTR-BR-01"). Brez stikala – LAN npr. na loopbacku.',labs:['eigrp','gre','static']}
};
const LINKS=[['ASW-01','ASW-02'],['ASW-01','ASW-03'],['ASW-02','ASW-03',2],['ASW-02','DSW-01'],['ASW-03','DSW-02'],['DSW-01','DSW-02',4],['DSW-01','RTR-HQ-01'],['DSW-01','RTR-HQ-02'],['DSW-02','RTR-HQ-01'],['DSW-02','RTR-HQ-02'],['RTR-HQ-01','RTR-ISP','w'],['RTR-HQ-02','RTR-ISP','w'],['RTR-ISP','RTR-BR-01','w'],['RTR-ISP','RTR-BR-02','w'],['RTR-BR-01','ASW-BR-01']];
const SRV={
win:[['PAW-TIER0','Win 11 · DHCP','Administratorska delovna postaja (Tier 0). Dobi IP prek DHCP, z nje upravljaš DC-je.',['w-dhcp','w-gpo']],['DC01','10.1.40.10','Domenski krmilnik 1: AD DS, DNS, DHCP.',['w-adds','w-objects','w-dns','w-dhcp','w-gpo']],['DC02','10.1.40.11','Domenski krmilnik 2: replika AD, DNS, DHCP failover.',['w-adds','w-dhcp']],['ROOTCA','10.1.40.12','Offline Standalone Root CA (ni v domeni, na koncu izklopljen).',['w-rootca']],['SUBCA','10.1.40.13','Enterprise Subordinate CA – izdaja certifikate, predloge.',['w-subca']],['CRLCA','10.1.40.14','IIS za CRL/AIA (pki.<domena>), mapa C:\\CRL.',['w-subca']]],
lin:[['lab-client','192.168.50.100','Debian 13 odjemalec – SSH ključi, test DNS/proxy.',['l-ssh','l-bind','l-proxy']],['lin-db01','192.168.50.11','MySQL/MariaDB baza (tudi za Zabbix).',['l-db','l-storage','l-share']],['lin-zbx01','192.168.50.12','Zabbix v Dockerju (predpostavka: tudi centralni rsyslog).',['l-docker','l-rsyslog']],['lin-proxy01','192.168.50.21','Proxy (Squid/Nginx). Predpostavka: tudi BIND DNS.',['l-proxy','l-bind','l-web']]]
};
const QUIZ=[['Na katero distribucijsko stikalo je priklopljen ASW-02?',['DSW-01']],['Na katero distribucijsko stikalo je priklopljen ASW-03?',['DSW-02']],['Katero dostopno stikalo NI neposredno povezano z distribucijo?',['ASW-01']],['Klikni eno od stikal, med katerima je EtherChannel s štirimi povezavami.',['DSW-01','DSW-02']],['Klikni eno od dostopnih stikal z dvojno povezavo.',['ASW-02','ASW-03']],['Kateri usmerjevalnik povezuje CL z obema podružnicama?',['RTR-ISP']],['Kateri usmerjevalnik ima za sabo stikalo ASW-BR-01?',['RTR-BR-01']],['Podružnica brez stikala – klikni njen usmerjevalnik.',['RTR-BR-02']],['Klikni robni usmerjevalnik CL.',['RTR-HQ-01','RTR-HQ-02']],['Kateri strežnik je offline Root CA?',['ROOTCA']],['Kateri Windows stroj dobi IP prek DHCP?',['PAW-TIER0']],['Kateri strežnik ima naslov 10.1.40.13?',['SUBCA']],['Kateri strežnik bo prek IIS objavljal CRL?',['CRLCA']],['Kateri strežnik ima naslov 192.168.50.21?',['lin-proxy01']],['Na katerem strežniku teče Zabbix?',['lin-zbx01']],['Na kateri Linux stroj se prijavljaš kot odjemalec (.100)?',['lab-client']]];
const ADDR={id:'naslovi',title:'Naslovi in imena iz topologije',mode:'txt',track:{id:'topo'},steps:[
['IP ›','Naslov DC01?','10.1.40.10'],['IP ›','Naslov DC02?','10.1.40.11'],['IP ›','Naslov ROOTCA?','10.1.40.12'],['IP ›','Naslov SUBCA?','10.1.40.13'],['IP ›','Naslov CRLCA?','10.1.40.14'],['omrežje ›','Omrežje Windows strežnikov (CIDR)?','10.1.40.0/24'],['IP ›','Naslov lin-db01?','192.168.50.11'],['IP ›','Naslov lin-zbx01?','192.168.50.12'],['IP ›','Naslov lin-proxy01?','192.168.50.21'],['IP ›','Naslov lab-client?','192.168.50.100'],['omrežje ›','Omrežje Linux strežnikov (CIDR)?','192.168.50.0/24'],['domena ›','DNS domena Linux strežnikov?','lab.local'],['ime ›','FQDN Zabbix strežnika?','lin-zbx01.lab.local'],['ime ›','Kako se imenuje Windows odjemalec?','PAW-TIER0']]};

function icon(t){
  if(t==='r')return`<circle r="22" class="dv"/><path d="M-11 0h22M0-11v22M-11 0l4-4M-11 0l4 4M11 0l-4-4M11 0l-4 4M0-11l-4 4M0-11l4 4M0 11l-4-4M0 11l4-4" class="ar"/>`;
  if(t==='l3')return`<rect x="-24" y="-20" width="48" height="40" rx="5" class="dv"/><path d="M-12-8h24M-12 8h24M12-8l-4-4M12-8l-4 4M-12 8l4-4M-12 8l4 4M0-14v28" class="ar"/>`;
  return`<rect x="-24" y="-20" width="48" height="40" rx="5" class="dv"/><path d="M-12-7h24M12-7l-4-4M12-7l-4 4M12 7h-24M-12 7l4-4M-12 7l4 4" class="ar"/>`;
}
function topoSVG(){
  let s=`<svg viewBox="0 0 560 860" class="topo" role="img" aria-label="Topologija modula A">`;
  s+=`<rect x="30" y="20" width="500" height="490" rx="10" class="loc"/><text x="270" y="44" class="locl">CL – centralna lokacija</text>`;
  s+=`<rect x="40" y="630" width="180" height="225" rx="10" class="loc"/><text x="52" y="652" class="locl">PE-01</text>`;
  s+=`<rect x="340" y="630" width="180" height="120" rx="10" class="loc"/><text x="352" y="652" class="locl">PE-02</text>`;
  LINKS.forEach(([a,b,k])=>{const A=DEV[a],B=DEV[b];const n=typeof k==='number'?k:1;const w=k==='w';
    for(let i=0;i<n;i++){const off=(i-(n-1)/2)*7;const vert=Math.abs(A.x-B.x)<Math.abs(A.y-B.y);
      const dx=vert?off:0,dy=vert?0:off;s+=`<line x1="${A.x+dx}" y1="${A.y+dy}" x2="${B.x+dx}" y2="${B.y+dy}" class="${w?'lw':'ln'}"/>`}
    if(n>1){const mx=(A.x+B.x)/2,my=(A.y+B.y)/2;s+=`<text x="${mx}" y="${my-12}" class="pol">${n===4?'Po10 · LACP':'Po1'}</text>`}});
  Object.entries(DEV).forEach(([id,d])=>{s+=`<g class="dev" data-dev="${id}" transform="translate(${d.x},${d.y})" tabindex="0" role="button" aria-label="${id}">${icon(d.t)}<text y="${d.t==='r'?38:36}" class="dl">${id}</text></g>`});
  return s+'</svg>';
}
function srvRow(list,net){
  return`<div class="srow">${list.map(([id,ip])=>`<button type="button" class="srv" data-dev="${id}"><svg viewBox="0 0 40 48" aria-hidden="true"><rect x="6" y="3" width="28" height="42" rx="3" class="dv"/><path d="M12 30h16M12 35h16M12 40h16" class="ar"/><circle cx="27" cy="12" r="2.5" class="led"/></svg><b>${esc(id)}</b><span>${esc(ip)}</span></button>`).join('')}</div>`;
}
function devInfo(id){
  let d=DEV[id],role,labs,links='';
  if(d){role=d.role;labs=d.labs;const L=LINKS.filter(l=>l[0]===id||l[1]===id).map(l=>(l[0]===id?l[1]:l[0])+(typeof l[2]==='number'?` (${l[2]}× EtherChannel)`:''));links=`<p><b>Povezave:</b> ${L.map(esc).join(', ')}</p>`}
  else{const all=[...SRV.win,...SRV.lin];const x=all.find(s=>s[0]===id);role=`${x[1]} – ${x[2]}`;labs=x[3]}
  return`<h3>${esc(id)}</h3><p>${esc(role)}</p>${links}<p class="chips">${labs.map(l=>`<a href="#${l}" class="chip">${esc(LABS[l].title)}</a>`).join('')}</p>`;
}
function viewTopo(main){
  main.innerHTML=`<section class="band topo-wrap">
   <div class="tcol"><h2>Modul A – omrežje</h2>${topoSVG()}</div>
   <div class="tside">
    <div class="qbox"><div class="qtop"><b>Kviz topologije</b><span class="qsc"></span></div><p class="qq"></p><p class="qr" aria-live="polite"></p><button type="button" class="ghost" id="qskip">Naslednje vprašanje</button></div>
    <div class="info" id="info"><h3>Klikni napravo</h3><p>Prikažem vlogo, povezave in vaje, ki jih potrebuješ zanjo.</p></div>
    <h2>Modul B – strežniki</h2>
    <h3 class="sub">Windows · ESXi vSwitch · 10.1.40.0/24</h3>${srvRow(SRV.win)}
    <h3 class="sub">Linux · Debian 13 · lab.local · 192.168.50.0/24</h3>${srvRow(SRV.lin)}
    <p class="note">PDF (20. 11. 2026) ne podaja IP-jev za modul A. Primer naslovov v vajah: VLAN 110/120/130/140 = 10.1.10–40.0/24, HSRP prehod .1, DSW-01 .2, DSW-02 .3, povezave HQ–DSW 10.0.1.0/30 …, ISP 203.0.113.0/30 …, loopbacki 10.255.0.x, domena skills.local. Vloge strežnikov označene s »predpostavka« niso iz PDF-ja.</p>
   </div></section>
   <section class="band alt"><h2>Utrdi naslove</h2><p>Vpiši naslov ali ime. Zeleno = pravilno, rdeče = napačno.</p><div id="addr"></div></section>`;
  const info=$('#info');
  let qi=Math.floor(Math.random()*QUIZ.length),qs=store.get('quiz',{ok:0,n:0});
  const qq=$('.qq'),qr=$('.qr'),qsc=$('.qsc');
  const showQ=()=>{qq.textContent=QUIZ[qi][0];qr.textContent='';qsc.textContent=`${qs.ok} / ${qs.n} pravilnih`};
  showQ();
  let answered=false;
  function pick(id){
    info.innerHTML=devInfo(id);
    document.querySelectorAll('[data-dev]').forEach(e=>e.classList.toggle('sel',e.dataset.dev===id));
    if(!answered){answered=true;const ok=QUIZ[qi][1].includes(id);qs.n++;if(ok)qs.ok++;store.set('quiz',qs);
      qr.innerHTML=ok?`<span class="g">✓ Pravilno: ${esc(id)}</span>`:`<span class="r">✗ ${esc(id)} ni pravilno – odgovor: ${esc(QUIZ[qi][1].join(' ali '))}</span>`;
      const el=document.querySelector(`[data-dev="${id}"]`);el&&el.classList.add(ok?'good':'badq');setTimeout(()=>el&&el.classList.remove('good','badq'),900);
      qsc.textContent=`${qs.ok} / ${qs.n} pravilnih`}
  }
  $('#qskip').onclick=()=>{qi=(qi+1+Math.floor(Math.random()*(QUIZ.length-1)))%QUIZ.length;answered=false;showQ()};
  main.addEventListener('click',e=>{const d=e.target.closest('[data-dev]');if(d)pick(d.dataset.dev)});
  main.addEventListener('keydown',e=>{const d=e.target.closest('[data-dev]');if(d&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(d.dataset.dev)}});
  Trainer($('#addr'),{steps:ADDR.steps.map(s=>({step:s,lab:ADDR,mode:'txt'})),key:'naslovi'});
}

/* ---------- vaja ---------- */
function progOf(id){const p=store.get('prog',{})[id];const l=LABS[id];if(!p)return 0;return Math.round(100*Math.max(p.best||0,0)/l.steps.length)}
function viewLab(main,id){
  const l=LABS[id],t=l.track;store.set('last-'+t.id,id);
  main.innerHTML=`<section class="band lab"><aside class="side"><h2>${esc(t.name)}</h2><nav class="labs"></nav></aside>
   <article class="lmain"><h1>${esc(l.title)}</h1><p class="chips">${l.dev.map(d=>`<span class="chip dev">${esc(d)}</span>`).join('')}</p>
    <ul class="th">${l.theory.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <div id="trn"></div>
    <details class="ref"><summary>Celotna konfiguracija (plonk listek)</summary><div class="cbar"><button type="button" class="ghost" id="cp">Kopiraj</button></div><pre><code>${esc(l.ref)}</code></pre></details>
    ${l.verify.length?`<div class="ver"><h3>Preveri z</h3><p>${l.verify.map(v=>`<code>${esc(v)}</code>`).join(' ')}</p></div>`:''}
   </article></section>`;
  renderSide=()=>{const nav=$('.labs',main);if(!nav)return;nav.innerHTML=t.labs.map(x=>{const p=progOf(x.id);return`<a href="#${x.id}" class="${x.id===id?'on':''}"><span>${esc(x.title)}</span><i style="--p:${p}%" title="${p} %"></i></a>`}).join('')};
  renderSide();
  const i=t.labs.indexOf(l),nx=t.labs[i+1];
  const tr=Trainer($('#trn'),{steps:l.steps.map(s=>({step:s,lab:l,mode:s[4]||l.mode})),key:l.id,next:nx?()=>{location.hash=nx.id}:null});
  $('#cp').onclick=async e=>{try{await navigator.clipboard.writeText(l.ref);e.target.textContent='Kopirano'}catch(err){e.target.textContent='Označi in kopiraj ročno'}};
  if(window.innerWidth>900)tr.focus();
}

/* ---------- mešani izziv ---------- */
function viewMix(main){
  const sel=store.get('mixsel',['net','win','lin']);
  main.innerHTML=`<section class="band"><h1>Mešani izziv</h1><p>15 naključnih korakov iz izbranih področij – kot na tekmovanju, brez vrstnega reda.</p>
   <p class="chips">${TR.map(t=>`<label class="chk"><input type="checkbox" value="${t.id}" ${sel.includes(t.id)?'checked':''}> ${esc(t.name)}</label>`).join('')}<button type="button" class="btn" id="go">Nov izziv</button></p><div id="mix"></div></section>`;
  const run=()=>{const s=[...main.querySelectorAll('.chk input:checked')].map(x=>x.value);store.set('mixsel',s);
    let pool=[];TR.filter(t=>s.includes(t.id)).forEach(t=>t.labs.forEach(l=>l.steps.forEach(st=>{if(!/^(exit|end)$/.test(st[2]))pool.push({step:st,lab:l,mode:st[4]||l.mode})})));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    Trainer($('#mix'),{steps:pool.slice(0,15),showLab:true,next:run}).focus()};
  $('#go').onclick=run;run();
}

/* ---------- iskanje ---------- */
function viewSearch(main){
  main.innerHTML=`<section class="band"><h1>Iskanje ukazov</h1><label for="q" class="lbl">Išči po nalogah in ukazih (npr. »hsrp«, »certutil«, »docker«)</label><input id="q" type="search" class="search" placeholder="ukaz ali pojem" value="${esc(store.get('q',''))}"><div id="res"></div></section>`;
  const all=[];TR.forEach(t=>t.labs.forEach(l=>{l.steps.forEach(s=>all.push({l,task:s[1],cmd:Array.isArray(s[2])?s[2][0]:s[2]}));l.ref.split('\n').forEach(r=>{if(r.trim()&&!r.trim().startsWith('#')&&!r.trim().startsWith('!'))all.push({l,task:'',cmd:r.trim()})})}));
  const q=$('#q'),res=$('#res');
  const go=()=>{const v=q.value.trim().toLowerCase();store.set('q',q.value);if(v.length<2){res.innerHTML='<p class="note">Vpiši vsaj 2 znaka.</p>';return}
    const seen=new Set();const hits=all.filter(x=>{const k=x.l.id+x.cmd;if(seen.has(k))return false;const ok=(x.cmd+' '+x.task+' '+x.l.title).toLowerCase().includes(v);if(ok)seen.add(k);return ok}).slice(0,120);
    res.innerHTML=hits.length?`<div class="scroll"><table class="stack"><thead><tr><th>Ukaz</th><th>Kaj naredi</th><th>Vaja</th></tr></thead><tbody>${hits.map(h=>`<tr><td><code>${esc(h.cmd)}</code></td><td>${esc(h.task)}</td><td><a href="#${h.l.id}">${esc(h.l.title)}</a></td></tr>`).join('')}</tbody></table></div>`:'<p class="note">Ni zadetkov.</p>'};
  q.addEventListener('input',go);go();q.focus();
}

/* ---------- usmerjanje ---------- */
function route(){
  const old=$('#main'),main=old.cloneNode(false);old.replaceWith(main);
  const h=location.hash.slice(1)||'topologija';renderSide=null;
  let tab=h;
  if(LABS[h]){tab=LABS[h].track.id;viewLab(main,h)}
  else if(h==='net'||h==='win'||h==='lin'){const t=TR.find(x=>x.id===h);const last=store.get('last-'+h,t.labs[0].id);location.replace('#'+(LABS[last]?last:t.labs[0].id));return}
  else if(h==='izziv')viewMix(main);
  else if(h==='iskanje')viewSearch(main);
  else{tab='topologija';viewTopo(main)}
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+tab));
  const tot=TR.reduce((s,t)=>s+t.labs.length,0),P=store.get('prog',{});const done=Object.keys(P).filter(k=>LABS[k]&&(P[k].best||0)>=LABS[k].steps.length).length;
  $('#tot').textContent=`${done} / ${tot} vaj brez napak`;
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
}
