{
/* ---------- pomožne ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('ssk-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('ssk-'+k,JSON.stringify(v))}catch(e){}store.onset&&store.onset(k)},del(k){try{localStorage.removeItem('ssk-'+k)}catch(e){}store.onset&&store.onset(k)}};
const TR=window.TRACKS;
const jeDod=id=>window.DODATNO.vaje.includes(id); // tema, ki je na poli 2024 ni bilo
const VSK=['Naloga 2024','Naloga 2022','Dodatno'],vSk=id=>jeDod(id)?2:/^[nwl]22-/.test(id)?1:0; // skupina vaje v seznamu
TR.forEach(t=>t.labs.sort((a,b)=>vSk(a.id)-vSk(b.id)));
const LABS={};TR.forEach(t=>t.labs.forEach(l=>{l.track=t;l.mode=l.mode||t.mode;LABS[l.id]=l}));

/* ---------- normalizacija Cisco ---------- */
const IFN=[['gigabitethernet',1],['tengigabitethernet',2],['fastethernet',1],['port-channel',2],['loopback',2],['tunnel',2],['vlan',2],['serial',2],['ethernet',3]];
function ifAlias(t){for(const[n,m]of IFN)if(t.length>=m&&n.startsWith(t))return n;return null}
const KWMIN={terminal:1};
const VAL_AFTER=new Set(['hostname','name','domain','password','secret','key-string','description','domain-name','community','chain','policy','template','pool','proposal','keyring','profile','transform-set','extended','standard','access-group','list','access-class','peer','route-map','eigrp','group','user','pre-shared-key']);

// izjeme: ključna beseda za besedo, ki ji sicer sledi vrednost
// gesla in ključi: velike in male črke štejejo, kot na napravi
const GESLO=new Set(['secret','password','key-string','pre-shared-key']);
const KW_PO={policy:'route-map','access-group':'name',group:'radius'};

function tokIos(raw){
  let T=[];const re=/\S+/g;let m;
  while(m=re.exec(raw))T.push({s:m[0].toLowerCase(),o:m[0],a:m.index,b:m.index+m[0].length});
  // združi alias + številka (gi 1/0/1)
  for(let i=0;i<T.length-1;i++){if(/^[a-z-]+$/.test(T[i].s)&&ifAlias(T[i].s)&&/^\d/.test(T[i+1].s)){T[i]={s:T[i].s+T[i+1].s,a:T[i].a,b:T[i+1].b};T.splice(i+1,1)}}
  T.forEach(t=>{const m=t.s.match(/^([a-z-]+)(\d.*)$/);if(m){const n=ifAlias(m[1]);if(n)t.s=n+m[2]}});
  // Null0 je edini vmesnik te vrste: velja tudi »null 0« in »nu0«
  for(let i=0;i<T.length;i++){if(/^nul?l?$/.test(T[i].s)&&T[i+1]&&T[i+1].s==='0'){T[i]={s:'null0',a:T[i].a,b:T[i+1].b};T.splice(i+1,1)}else if(/^nul?0$/.test(T[i].s))T[i].s='null0'}
  // združi razpone in sezname (1/0/1 - 2, 110, 120)
  for(let i=0;i<T.length-1;i++){const a=T[i].s,b=T[i+1].s,c=T[i+2]&&T[i+2].s;
    if((/[-,]$/.test(a)&&/^\d/.test(b))||(/\d$/.test(a)&&/^[-,]\d/.test(b))){T[i]={s:a+b,a:T[i].a,b:T[i+1].b};T.splice(i+1,1);i--;continue}
    if(/\d$/.test(a)&&(b==='-'||b===',')&&c&&/^\d/.test(c)){T[i]={s:a+b+c,a:T[i].a,b:T[i+2].b};T.splice(i+1,2);i--}}
  return T;
}
function specIos(ans){
  const raw=ans.split(/\s+/).filter(Boolean);const T=tokIos(ans);
  // tip žetona: kw (okrajšave) ali val (natančno)
  let prev='';return T.map((t,i)=>{const o=ans.slice(t.a,t.b);const kw=/^[a-z][a-z-]*$/.test(o)&&(!VAL_AFTER.has(prev)||KW_PO[prev]===t.s);const cs=GESLO.has(prev)&&/[A-Z]/.test(o)?o:null;prev=t.s;return cs?{s:t.s,kw,cs}:{s:t.s,kw}});
}

/* ---------- tokenizacija PS / sh / txt / sql ---------- */
function tokQ(raw,ci){ // presledki, narekovaji, oklepaji
  const T=[];let i=0,n=raw.length;
  while(i<n){while(i<n&&/\s/.test(raw[i]))i++;if(i>=n)break;const a=i;let s='',open=false,q=false;
    while(i<n&&!/\s/.test(raw[i])){const c=raw[i];
      if(c==='"'||c==="'"){if(i===a)q=true;/* -p'geslo' in -pgeslo sta isto */const e=raw.indexOf(c,i+1);if(e<0){s+=raw.slice(i+1);i=n;open=true;break}s+=raw.slice(i+1,e);i=e+1}
      else if(c==='('){let d=0,j=i;for(;j<n;j++){if(raw[j]==='(')d++;else if(raw[j]===')'){d--;if(!d)break}}
        if(j>=n){s+=raw.slice(i).replace(/\s+/g,' ');i=n;open=true;break}s+=raw.slice(i,j+1).replace(/\s+/g,' ');i=j+1}
      else{s+=c;i++}}
    T.push({s:ci?s.toLowerCase():s,a,b:i,open,q})}
  return T;
}
function tokTxt(raw,mode){
  const re=mode==='sql'?/[(),;]|'[^']*'?|"[^"]*"?|`[^`]*`?|[^\s(),;'"`]+/g:/[{};]|[^\s{};]+/g;
  // open: nezaprt narekovaj v SQL (»'Podjetje « med tipkanjem ni napaka)
  const T=[];let m;while(m=re.exec(raw)){let s=m[0];const q=/^['"`]/.test(s),open=mode==='sql'&&q&&(s.length===1||s.slice(-1)!==s[0]);if(mode==='sql'){s=s.replace(/^['"`]|['"`]$/g,'').toLowerCase()}T.push({s,a:m.index,b:m.index+m[0].length,open})}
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
    // zapisa, ki ju IOS shrani enako: unicast je privzet, police brez besede cir
    A.slice().forEach(a=>{const b=a.replace(/^(address-family ipv4) unicast (autonomous-system )/,'$1 $2').replace(/^(police) cir (\d+)$/,'$1 $2');if(b!==a)A.push(b)});
    // en sam naslov peera: brez maske velja /32, zato štejeta oba zapisa (0.0.0.0 v profilu pomeni vse)
    A.slice().forEach(a=>{const m=/^(match identity remote address|address) (\d+(?:\.\d+){3})( 255\.255\.255\.255| 0\.0\.0\.0)?$/.exec(a);if(!m||m[1]==='address'&&!/keyring-peer/.test(prompt||''))return;const v=m[2]==='0.0.0.0';if(v&&m[1]==='address')return;const b=m[1]+' '+m[2]+(m[3]?'':v?' 0.0.0.0':' 255.255.255.255');if(!A.includes(b)&&(!m[3]||v===(m[3]===' 0.0.0.0')))A.push(b)});
    A.slice().forEach(a=>{if(conf&&/^show\b/.test(a))A.push('do '+a);if(!conf&&/^do show\b/.test(a))A.push(a.slice(3))});
    return{mode,src:A,specs:A.map(specIos),ctx:ctxOf(prompt,mode)};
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
    if(sc>best.score)best={state:r.done?'done':r.fail<0?'ok':'bad',fail:r.fail,T,score:sc,si,next:r.next,cs:r.cs}});
  if(submit&&best.state==='ok')best.state='short';
  if(submit&&best.state!=='done'&&c.ctx){const si=c.specs.findIndex(S=>kratko(T,S,c.ctx));if(si>=0)return{state:'done',fail:-1,T,score:1e6,si}}
  return best;
}
/* Namig: pove eno besedo naprej od vtipkanega (»Začne se z …«, »Naslednje: …«, »Beseda … je napačna«). Celega ukaza ne izda, tudi po več klikih ne – to naredi »Rešitev«.
   Besedila so po želji uporabnika taka kot pred v83; ne spreminjaj jih v opise vrste besede.
   namigMesto(raw, c) → {prav: pravilni del, slaba: napačna beseda, zac: začeta beseda, konec, k, L: [{s, kw}] kar še manjka} */
function namigMesto(raw,c){
  const r=evaluate(raw,c,false),si=r.si||0,sp=c.specs[si],T=r.T||[],bad=r.state==='bad',n=bad?r.fail:T.length,x=bad&&T[r.fail],kwT=t=>/^-{0,2}[a-z][a-z0-9._-]*$/i.test(t);
  let L=null,k=n,zac='';const S=c.mode==='ios'?optTok(c.src[si],'ios'):Array.isArray(sp)?sp.map(t=>({s:t,kw:kwT(t)})):null;
  const cel=(t,y)=>y&&(y.s===t||y.kw&&y.s.startsWith(t)&&t.length>=(KWMIN[y.s]||Math.min(2,y.s.length))&&/\s$/.test(raw)); // zadnja beseda je dokončana
  if(!bad&&n&&!/\s$/.test(raw)&&S&&!cel(T[n-1].s,S[n-1])){k=n-1;zac=raw.slice(T[k].a,T[k].b)}
  if(S)L=S.slice(k);else if(r.next)L=[{s:String(r.next).split(' ')[0],kw:kwT(String(r.next).split(' ')[0])}];else if(!T.length){const w=c.src[si].split(/\s+/)[0];L=[{s:w,kw:kwT(w)}]}
  const m=zac?T[k].a:x?x.a:raw.length;return{prav:raw.slice(0,m).trim(),slaba:x?raw.slice(x.a,x.b):'',zac,konec:r.state==='done'||!!L&&!L.length&&!bad,k,L:L||[],odvec:bad&&!!S&&!S[r.fail]}}
const KRAJSE=/^krajše: /; // četrti podatek koraka s tem začetkom je okrajšan ukaz: pokaže ga samo »Rešitev«, nikoli »Namig«
function namigA(raw,c,vec){
  const m=namigMesto(raw,c),W=c.src[0].split(/\s+/),z0=raw.trim(),x0=m.L[0],x=x0&&{...x0,s:W.find(w=>w.toLowerCase()===x0.s)||x0.s}; // imena s pravimi velikimi črkami
  // ukaz iz ene same besede: pove samo začetek, sicer bi izdal cel ukaz
  if(W.length<2&&!m.konec&&!m.odvec){const w=W[0],k=w.toLowerCase().startsWith(z0.toLowerCase())?z0.length:0,del=w.slice(0,Math.max(1,Math.min(w.length-1,k?k+1:Math.floor(w.length/2))));
    return z0&&!k?`Beseda »${z0}« je napačna. Začne se z »${del}…«.`:k>=w.length-1?'Naslednje: »…« – manjka samo še zadnji znak.':`${k?'Naslednje:':'Začne se z'} »${del}…«.`}
  if(m.konec)return'Ukaz je videti pravilen – pritisni Enter.';
  if(m.slaba&&!m.k&&z0.length>3&&W.slice(1).some(w=>w.toLowerCase().startsWith(m.slaba.toLowerCase())))return`Beseda »${m.slaba}« pride pozneje, ukaz se začne z »${W.slice(0,vec&&W.length>2?2:1).join(' ')}«.`;
  if(m.slaba)return m.odvec?`Beseda »${m.slaba}« je odveč.`:`Beseda »${m.slaba}« je napačna${x?` – na tem mestu pričakujem »${x.s}«`:''}.`;
  if(!raw.trim())return`Začne se z »${W.slice(0,vec&&W.length>2?2:1).join(' ')}«.`;
  const z=raw.trim(),d=x?x.s:c.src[0].toLowerCase().startsWith(z.toLowerCase())?(c.src[0].slice(z.length).trim().match(/^("[^"]*"|\([^)]*\)|\S+)/)||[])[1]:''; // PowerShell: parameter brez vrednosti
  return d?`Naslednje: »${d}«`:'Preveri zadnjo besedo.'}
// števec klikov po ukazih; ko uporabnik vtipka naslednjo besedo, se stopnje za novo mesto začnejo znova. opis = kaj ukaz naredi ('' = navodilo je že izpisano)
function Namigi(){const N=new Map();return(kljuc,raw,c,opis)=>{
  const m=namigMesto(raw,c),z=N.get(kljuc)||{k:-1,n:0};if(z.k!==m.k){z.n=0;z.k=m.k}z.n++;N.set(kljuc,z);
  const n=z.n+(opis&&!raw.trim()?0:1); // brez vtipkanega je prvi namig samo opis
  return n===1?opis:[opis,namigA(raw,c,n>2)].filter(Boolean).join(' ')}}
// vrstica z namigom ali rešitvijo: ostane, dokler ukaz, ki mu velja, ni vpisan (narejen(k)), tudi če vmes pišeš, vpišeš exit ali narediš napako
function NamVrsta(host,narejen){const e=$('.nam',host);let k=null;const daj=(q,h)=>{k=h?q:null;e.innerHTML=h||'';e.hidden=!h};
  return{vzemi:()=>k===null?null:[k,e.innerHTML],daj,preveri:()=>{if(k!==null&&narejen(k))daj(null,'')},pocisti:()=>daj(null,'')}}
// clock summer-time: naprava sprejme tudi polno ime dneva in meseca (Sunday, March) ter 02:00
const URA_IME={sun:'sunday',mar:'march',oct:'october'};
const uraBes=(t,s,zac)=>{const x=URA_IME[s];return x?t.length>3&&x.startsWith(t):/^\d:\d\d$/.test(s)&&(zac?('0'+s).startsWith(t):t==='0'+s)};
function seqIos(T,S,partial){
  const n=T.length,ura=S.length>5&&S[0].s==='clock';
  for(let k=0;k<n;k++){const t=T[k].s,s=S[k];const last=k===n-1;
    if(!s)return{fail:k};
    let ok;
    if(last&&partial)ok=s.cs&&T[k].o?s.cs.startsWith(T[k].o):s.s.startsWith(t);
    else if(s.kw)ok=s.s.startsWith(t)&&t.length>=(KWMIN[s.s]||Math.min(2,s.s.length));
    else ok=s.s===t;
    if(!ok&&ura&&uraBes(t,s.s,last&&partial))ok=true;
    if(ok&&s.cs&&!partial&&T[k].o&&T[k].o!==s.cs)return{fail:k,cs:true};
    if(!ok&&k===n-1&&/^[a-z-]+$/.test(t)){const al=ifAlias(t);if(al&&s.s.startsWith(al)&&!/\d/.test(t))ok='wait'}
    if(!ok)return{fail:k};
    if(ok==='wait')return{fail:-1,next:s.s};
  }
  if(n<S.length)return{fail:-1,next:S[n].s};
  if(partial){const s=S[n-1],t=T[n-1].s;const full=s.kw?(s.s.startsWith(t)&&t.length>=(KWMIN[s.s]||Math.min(2,s.s.length))):s.s===t||ura&&uraBes(t,s.s);return{fail:-1,done:full,next:full?null:s.s}}
  return{fail:-1,done:true};
}
// enočrkovne okrajšave (sh ip int b, sw m a, | i): veljajo kot na napravi, če je beseda na tem mestu v seznamu IOS enolična
function kratko(T,S,ctx){return T.length===S.length&&T.every((t,k)=>{const x=S[k];return seqIos([t],[x],false).done||(x.kw&&x.s.startsWith(t.s)&&enolicna(ctx,S,k,t.s))})}
function enolicna(ctx,S,k,t){const toks=S.slice(0,k).map(x=>x.s);
  return(/^router/.test(ctx)?['ospf','eigrp','eigrpn','bgp']:[null]).some(h=>{const r=iosStatic(ctx,h,toks,t,true);return!!r&&!r.leaf&&r.list.length===1&&r.list[0][0].toLowerCase()===S[k].s})}
// ukaz s polnimi besedami, kot ga razume naprava v tem načinu (nerazumljiv ostane, kot je)
function iosPolno(t,prompt,hint){let b=null;for(const c of iosChain(ctxOf(prompt,'ios')))for(const T of iosTrees(c,hint)){const r=iosKanon(T,t);if(r&&(!b||r.v>b.v))b=r}return b?b.txt:t}
function seqTxt(T,S,partial,mode){
  let n=T.length;let TT=T.map(x=>x.s);
  if(mode==='sql')while(n>1&&TT[n-1]===';')TT.pop(),n--;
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

/* ---------- razlage ukazov ---------- */
// besede pravilnega odgovora (po žetonih), vrednosti so '*'
function exWords(ans,mode){
  if(mode==='ios'){let prev='';return tokIos(ans).map((t,i)=>{const o=t.s,p=prev;prev=o;const m=o.match(/^([a-z-]+)(\d.*)$/),al=m&&ifAlias(m[1]);
    if(al)return i===0?[al,'*']:['*'];if(VAL_AFTER.has(p)&&KW_PO[p]!==o||p==='vrf'&&!/^(definition|forwarding)$/.test(o))return['*'];return[/^[a-z][a-z0-9-]*$/.test(o)?o:'*']})}
  return tokQ(ans,true).map(t=>[!t.q&&/^-{0,2}[a-z][a-z0-9._-]*$/.test(t.s)?t.s:'*']);
}
function exLookup(words,mode){
  const D=(window.RAZLAGE||{})[mode];if(!D||Array.isArray(D)||!words.length)return null;
  if(mode==='ios'&&words[0]==='do'&&words.length>1){const r=exLookup(words.slice(1),mode);return r?{k:'do '+r.k,t:r.t+' (do = iz config načina)'}:{k:'do',t:D['do']}}
  for(let j=words.length;j>0;j--){const k=words.slice(0,j).join(' ');if(D[k])return{k,t:D[k]};if(D[k+' *'])return{k:k+' *',t:D[k+' *']}}
  if(mode==='ios'&&words[0]==='no'&&words.length>1){const r=exLookup(words.slice(1),mode);if(r)return{k:'no '+r.k,t:'no = izklopi ali odstrani. '+r.t}}
  return null;
}
// razlaga za ukaz ans; n = koliko žetonov je že pravilno vtipkanih (privzeto vsi)
function explain(ans,mode,n){
  const D=(window.RAZLAGE||{})[mode];if(!D)return null;
  if(Array.isArray(D)){const x=D.find(([re])=>re.test(ans.trim()));return x?{k:'',t:x[1]}:null}
  if(n===undefined&&mode==='ios'&&EX_SHOW.test(ans))return exFilter(ans,t=>exLookup(showWords(t),mode));
  const W=exWords(ans,mode),F=L=>exLookup(L.slice(0,n===undefined?L.length:n).flat(),mode),r=F(W);if(mode!=='ios')return r;
  // ime, ki si ga izbereš (velike črke: VRF GOSTI), je vrednost: razlaga ukaza s takim imenom je natančnejša od splošne
  const T=tokIos(ans),q=F(W.map((w,i)=>T[i]&&i&&/^[A-Z][A-Z0-9_-]+$/.test(ans.slice(T[i].a,T[i].b))?['*']:w)),d=x=>x?x.k.split(' ').length:0;return d(q)>d(r)?q:r;
}
// show: besede ostanejo dobesedne (show ip eigrp topology ni »show ip eigrp *«), vrednosti in vmesniki so '*'; del za | razloži posebej
const EX_SHOW=/^\s*(do\s+)?sh(o|ow)?\s/i,EX_FIL=[['include',x=>`samo vrstice z »${x}«`],['section',x=>`samo dele z »${x}«`],['exclude',x=>`brez vrstic z »${x}«`],['begin',x=>`od prve vrstice z »${x}«`],['count',x=>`število vrstic z »${x}«`]];
function showWords(t){return tokIos(t).map(({s})=>{const m=s.match(/^([a-z-]+)(\d.*)$/);return/^[a-z][a-z0-9-]*$/.test(s)&&!(m&&ifAlias(m[1]))?s:'*'})}
function exFilter(t,f){const i=t.indexOf('|');if(i<0)return f(t);const r=f(t.slice(0,i).trim()),m=/^\s*(\S+)\s+(\S.*?)\s*$/.exec(t.slice(i+1)),F=m&&EX_FIL.find(x=>x[0].startsWith(m[1].toLowerCase()));return r&&F?{k:`${r.k} | ${F[0]} …`,t:`${r.t} | ${F[0]} pokaže ${F[1](m[2])}.`}:r}
/* ---------- ? = možna nadaljevanja (kot v IOS) ---------- */
// način iz poziva: config, if, router, line … (ios) – ps/sh imajo en sam nabor
function ctxOf(prompt,mode){if(mode!=='ios')return mode;const m=prompt.match(/\(([^)]*)\)#\s*$/);if(!m)return'exec';let c=m[1].replace(/^config-?/,'')||'config';return/^(if|if-range|subif)$/.test(c)?'if':c}
let OPTS=null;const OPTOK=new Map(); // predpomnilnik žetonov za »?«
const SCEN_SEEDS=16;
function seeded(seed){let x=seed*2654435761%4294967296||1;return()=>{x=(x*1664525+1013904223)%4294967296;return x/4294967296}}
// scenarij s stalnim semenom za sezname ukazov; vsak drugi ima vse dodatne ukaze teme (data-dopol.js), izmenično s topologijo 2027
function scenSeme(sc,s){const p=window.SCEN_P(seeded(s),true);p.dod={vsi:s%2===0};p.t27=s%4===0;return window.SCEN_GEN(sc,p)}
function optCorpus(){
  if(OPTS)return OPTS;OPTS=new Map();
  const add=(st,mode)=>{const k=mode+'|'+ctxOf(st[0],mode);if(!OPTS.has(k))OPTS.set(k,new Set());[].concat(st[2]).forEach(a=>OPTS.get(k).add(a))};
  (window.TRACKS||[]).forEach(t=>t.labs.forEach(l=>l.steps.forEach(st=>add(st,st[4]||l.mode||t.mode))));
  (window.CARDS||[]).forEach(c=>{for(let i=0;i<30;i++)c.gen({pick:a=>a[Math.floor(Math.random()*a.length)]}).steps.forEach(st=>add(st,'ios'))});
  if(window.SHOW){Object.entries(window.SHOW.izpisi).forEach(([d,L])=>L.forEach(x=>add([d+'#','',x.c],'ios')));window.SHOW.napake.forEach(x=>{add([x.dev+'#','',Object.keys(x.o)],'ios');x.fix.forEach(s=>add(s,'ios'))})}
  if(window.PONASTAVI)window.PONASTAVI.L.forEach(x=>x.kor.forEach(st=>add(st,x.m||'ios')));
  // scenariji: deterministična semena, da so pokrite vse različice (enako kot v testih)
  const zapisi=o=>[...o.tasks,...(o.pre||[])].forEach(t=>t.steps.forEach(st=>add(st,'ios')));
  (window.SCENS||[]).forEach(sc=>{for(let s=1;s<=SCEN_SEEDS;s++)zapisi(scenSeme(sc,s))});
  // spleti tem in topologija 2027: področja (routing, switching, skupno) in vse teme hkrati
  if(window.SCEN_27){const V=window.SCENS.map(s=>s.id);[...window.SCEN_PODR.map(x=>x[3]),V,V.filter(x=>!/^(ospf|redist)/.test(x)),V.filter(x=>x!=='vtpmst'),['bgp','gre','ipsec']].forEach(L=>{for(let s=1;s<=4;s++){const p=window.SCEN_P(seeded(s),true);p.dod={vsi:s<3};zapisi(window.SCEN_GEN(window.SCEN_MIX(L),p));p.t27=true;zapisi(window.SCEN_GEN(window.SCEN_MIX(L),p))}})}
  return OPTS;
}
const aliasOf=v=>{const m=v.match(/^([a-z-]+)(\d.*)$/);return m&&ifAlias(m[1])};
const ph=v=>/^\d+\.\d+\.\d+\.\d+$/.test(v)?'A.B.C.D':/^\d+$/.test(v)?'<številka>':/^[0-9a-f:]+\/\d+$/.test(v)?'X:X::X/<0-128>':'WORD';
function optDesc(a,mode,k){const D=(window.RAZLAGE||{})[mode];if(!D||Array.isArray(D))return'';const k2=exWords(a,mode).slice(0,k+1).flat().join(' ');return D[k2]||D[k2+' *']||''}
// žetoni odgovora za »?«: kw = ključna beseda (tudi ipv6, dot1q …), sicer vrednost
function optTok(a,mode){
  if(mode==='ios')return specIos(a).map((x,i,S)=>({s:x.s,kw:x.kw||(/^[a-z][a-z0-9-]*$/.test(x.s)&&!aliasOf(x.s)&&!(i&&VAL_AFTER.has(S[i-1].s)))}));
  return tokQ(a,mode!=='sh').map(t=>({s:t.s,kw:!t.q&&/^-{0,2}[a-z][a-z0-9._-]*$/i.test(t.s)}));
}
// prava pomoč IOS (data-ios.js): pot iz vtipkanih besed (okrajšave, vrednosti → nadomestki), seznam za to pot
const IOS_PH=/^(<|WORD|LINE|CHAR|aa:nn|A\.B\.C\.D|Hostname or|X:X|H\.H\.H|\/nn|ASN:nn|\||DAY$|MONTH$|hh:mm)/;
function iosTrees(ctx,hint){const H=window.IOSHELP||{};
  if(/^router(-af)?$/.test(ctx)){if(hint&&H[ctx+':'+hint])return[H[ctx+':'+hint]];return Object.keys(H).filter(k=>k.startsWith(ctx+':')).map(k=>H[k])}
  return H[ctx]?[H[ctx]]:[]}
const inRange=(w,t)=>{const m=w.match(/^<(-?[\d.]+) ?- ?(-?[\d.]+)>$/);return!!m&&/^-?\d+(\.\d+)?$/.test(t)&&+t>=+m[1]&&+t<=+m[2]};
function iosSeg(L,t){const lt=t.toLowerCase(),kw=L.filter(([w])=>!IOS_PH.test(w));
  const ex=kw.find(([w])=>w.toLowerCase()===lt);if(ex)return ex[0];
  const al=aliasOf(t)||ifAlias(t);if(al){const x=kw.find(([w])=>w.toLowerCase()===al);if(x)return x[0]}
  {const x=kw.find(([w])=>/:$/.test(w)&&lt.startsWith(w));if(x)return x[0]} // datoteka: tftp://…, bootflash:ime
  {const x=L.find(([w])=>inRange(w,t));if(x)return x[0]}
  if(/^(\d{1,3}\.){3}\d{1,3}(\/\d+)?$/.test(t)&&t.split('/')[0].split('.').some(x=>+x>255))return null; // 300.1.1.1 ni naslov
  if(/^\d+(\.\d+){3}\/\d+$/.test(t)){const x=L.find(([w])=>/^A\.B\.C\.D\/nn/.test(w));if(x)return x[0]}
  if(/^\/\d+$/.test(t)){const x=L.find(([w])=>/^\/nn/.test(w));if(x)return x[0]}
  if(/^\d+\.\d+\.\d+\.\d+$/.test(t)){const x=L.find(([w])=>/A\.B\.C\.D/.test(w));if(x)return x[0]}
  if(/^[\da-f]{4}(\.[\da-f]{4}){2}$/i.test(t)){const x=L.find(([w])=>/^H\.H\.H/.test(w));if(x)return x[0]}
  if(/:/.test(t)){const x=L.find(([w])=>w===(t.includes('/')?'X:X:X:X::X/<0-128>':'X:X:X:X::X'));if(x)return x[0]}
  const pre=kw.filter(([w])=>w.toLowerCase().startsWith(lt));if(pre.length===1)return pre[0][0];if(pre.length)return null;
  const x=L.find(([w])=>/^(WORD|LINE|ASN:nn|Hostname or|DAY$|MONTH$)/.test(w)||(w==='hh:mm'&&/^\d+:\d+$/.test(t))||(w==='hh:mm:ss'&&/^\d+:\d+:\d+$/.test(t))||w==='CHAR'||(w==='aa:nn'&&/^\d+:\d+$/.test(t)));return x?x[0]:null}
// vrne {list}, {leaf:true} (ukaz je znan, nadaljevanja niso popisana) ali null (neznan ukaz)
function iosWalk(T,toks){let path='',num=null,neg=false;const go=p=>{path=T['>'+p]||p};
  toks=toks.flatMap(t=>t.split(/\s+/)).flatMap(t=>{const m=t.match(/^([a-z-]+?)(\d.*)$/i);return m&&(ifAlias(m[1].toLowerCase())||/^null0$/i.test(t))?[m[1],m[2]]:[t]});
  for(let k=0;k<toks.length;k++){const t=toks[k];
    if(num){if(!/^\d/.test(t))return null;num=null;go(path+' <if>');continue}
    if(t==='|'&&T['|']){path='|';continue}
    const L=T[path];if(!L)return T===window.IOSHELP.exec?null:{leaf:true};const seg=iosSeg(L,t);if(!seg)return T['?'+path]?{leaf:true}:null; // ? = seznam ni popoln
    if(/^LINE/.test(seg))return{list:[['<cr>','']]};
    if((seg==='no'||seg==='default')&&!k&&(!T[seg]||seg==='default'&&!/^in/i.test(toks[1]||'in'))){neg=seg==='no';continue}
    if(window.IOSIF[seg]){num=seg;continue}
    go(path?path+' '+seg:seg)}
  if(num)return{list:window.IOSIF[num]};
  if(neg&&T['no '+path])return{list:T['no '+path]}; // »no channel-group ?« je že končan ukaz
  return T[path]?{list:T[path]}:{leaf:true}}
// načini po vrsti: trenutni, nato globalni (IOS v podnačinu sprejme tudi globalne ukaze, v seznamu »?« pa jih ne pokaže)
const iosChain=ctx=>ctx==='exec'||ctx==='config'?[ctx]:ctx==='template'?[ctx,'if','config']:ctx==='ikev2-keyring-peer'?[ctx,'ikev2-keyring','config']:[ctx,'config'];
// vrne {list, cr, more (besede globalnih ukazov), leaf} ali null, če ukaza ni
function iosStatic(ctx,hint,toks,last,partial){
  if(ctx!=='exec'&&toks.length&&/^do$/i.test(toks[0])){ctx='exec';toks=toks.slice(1)}
  if(ctx==='exec'&&toks.length&&/^un?$/i.test(toks[0]))toks=['undebug',...toks.slice(1)];
  const R=[];let leaf=false;
  for(const c of iosChain(ctx)){const seen=new Map();let cr=false,found=false;
    for(const T of iosTrees(c,hint)){const r=iosWalk(T,toks);if(!r)continue;if(r.leaf){leaf=true;continue}found=true;
      r.list.forEach(([w,d])=>{if(w==='<cr>'){cr=true;return}if(partial&&(IOS_PH.test(w)||!w.toLowerCase().startsWith(last.toLowerCase())))return;if(!seen.has(w))seen.set(w,d)})}
    if(found)R.push({list:[...seen],cr:cr&&!partial})}
  if(!R.length)return leaf?{list:[],cr:false,more:[],leaf}:null;
  if(partial&&!R[0].list.length&&R[1])R.shift();
  return{...R[0],more:R.slice(1).flatMap(r=>r.list)}}
// raw = vtipkano; vrne {list:[{w,d}], cr, partial}; hint = protokol pod »router« (ospf, eigrp, eigrpn, bgp)
// IOS: izpis samo iz data-ios.js (iz vaj le, ali je ukaz že lahko končan); ps in sh: iz ukazov vaj
function options(raw,prompt,mode,hint){
  const set=optCorpus().get(mode+'|'+ctxOf(prompt,mode))||new Set();
  const ios=mode==='ios',ci=mode!=='sh';
  const tk=a=>{const k=mode+'|'+a;let v=OPTOK.get(k);if(!v)OPTOK.set(k,v=optTok(a,mode));return v};
  let T=ios?tokIos(raw):tokQ(raw,ci);if(mode==='sh'&&T[0]&&T[0].s==='sudo')T=T.slice(1);
  const partial=!!raw.trim()&&!/\s$/.test(raw),done=partial?T.slice(0,-1):T,last=partial?T[T.length-1].s:'';
  const S=ios?iosStatic(ctxOf(prompt,mode),hint,done.map(t=>t.s),last,partial):null;
  if(S&&!S.leaf){const L=S.list.map(([w,d])=>({w,d})),P=L.filter(x=>IOS_PH.test(x.w)),K=L.filter(x=>!IOS_PH.test(x.w)).sort((p,q)=>p.w.toLowerCase().localeCompare(q.w.toLowerCase()));
    return{list:[...P,...K],cr:S.cr,partial,more:S.more.map(([w,d])=>({w,d}))}}
  const out=new Map();let cr=false;
  const put=(w,d)=>{if(!out.has(w)||!out.get(w))out.set(w,d)};
  for(const a of set){const S=tk(a);if(S.length<done.length)continue;let ok=true;
    for(let k=0;k<done.length&&ok;k++){const t=done[k].s,x=S[k];
      if(x.kw)ok=x.s.startsWith(t)&&t.length>=(KWMIN[x.s]||Math.min(2,x.s.length));
      else{const al=aliasOf(x.s);ok=al?aliasOf(t)===al:true}} // vrednost: ujema se katerakoli, vmesnik mora biti iste vrste
    if(!ok)continue;
    if(S.length===done.length){if(!partial)cr=true;continue}
    if(ios)continue;
    const x=S[done.length],w=x.kw?x.s:ph(x.s);
    if(partial&&x.kw&&!w.startsWith(last))continue;
    put(w,x.kw?optDesc(a,mode,done.length):'')}
  // globalni ukaz je v vajah lahko vtipkan iz podnačina (IOS ga sprejme): konec ukaza velja v vseh nastavitvenih načinih, ki ta ukaz poznajo
  if(ios&&!cr&&!partial&&S&&ctxOf(prompt,mode)!=='exec')for(const [k,X] of optCorpus()){if(cr)break;if(!k.startsWith('ios|')||k==='ios|exec')continue;for(const a of X){const Y=tk(a);if(Y.length===done.length&&done.every((t,q)=>Y[q].kw?Y[q].s.startsWith(t.s)&&t.s.length>=(KWMIN[Y[q].s]||Math.min(2,Y[q].s.length)):aliasOf(Y[q].s)===aliasOf(t.s))){cr=true;break}}}
  if(ios){const show=/^(do )?sh/i.test(raw.trim());if(cr&&!show&&zavrne(prompt,raw,hint))cr=false; // »ip unicast-routing« ni okrajšan »ipv6 unicast-routing«
    return{list:cr&&show?[{w:'|',d:'Output modifiers'}]:[],cr,partial,more:[],leaf:!!S||!!raw.trim()&&!show&&!zavrne(prompt,raw,hint)}} // ukaza, ki ga Enter sprejme, tudi »?« ne označi za neznanega
  return{list:[...out].map(([w,d])=>({w,d})).sort((p,q)=>(p.w[0]==='<'||p.w===p.w.toUpperCase())-(q.w[0]==='<'||q.w===q.w.toUpperCase())||p.w.localeCompare(q.w)),cr,partial,more:[]};
}
const isPh=w=>IOS_PH.test(w); // WORD, A.B.C.D, <1-99> … (ne vrste vmesnikov)
// vtipkane besede razširi v polne ključne besede (kot jih razume IOS), vrednosti so '*'
function typedWords(raw,prompt,mode){
  const ios=mode==='ios';let T=ios?tokIos(raw):tokQ(raw,mode!=='sh');if(mode==='sh'&&T[0]&&T[0].s==='sudo')T=T.slice(1);
  const W=[],done=[];
  T.forEach((tk,k)=>{const t=tk.s,al=ios&&aliasOf(t);
    if(al){W.push(...(k===0?[al,'*']:['*']));done.push(tk.s);return}
    const o=options(done.join(' ')+(done.length?' ':''),prompt,mode),one=L=>{const f=L.map(x=>x.w).filter(w=>!isPh(w)).map(w=>ios?w.toLowerCase():w),p=f.filter(w=>w.startsWith(t));return f.includes(t)?t:p.length===1?p[0]:null};
    const kw=o.list.filter(x=>!isPh(x.w)),w=one(o.list)||one(o.more),m=w&&{w};
    W.push(m?m.w:/^[a-z][a-z0-9-]*$/.test(t)&&!kw.length?t:'*');done.push(m?m.w:tk.s)});
  return W;
}
function explainTyped(raw,prompt,mode){
  const D=(window.RAZLAGE||{})[mode];if(!D||!raw.trim())return null;
  if(Array.isArray(D)){const x=D.find(([re])=>re.test(raw.trim()));return x?{k:'',t:x[1]}:null}
  if(mode==='ios'&&EX_SHOW.test(raw))return exFilter(raw,t=>exLookup(typedWords(t,prompt,mode),mode));
  return exLookup(typedWords(raw,prompt,mode),mode);
}
// Tab: dopolni trenutno besedo (naslednje ne doda, dokler za njo ni presledka), če je med znanimi ukazi enolična ali natančno vtipkana;
// pri več možnostih dopolni do skupnega začetka (authenticat → authentication, možno je še authentication-key), brez presledka
function tabComplete(raw,prompt,mode,hint){
  if(mode==='ios'&&brezDo(raw,prompt)){const v=tabComplete('do '+raw,prompt,mode,hint);return v&&v.slice(3)}
  // za presledkom: edina možnost se izpiše tudi brez prve črke (zahteva uporabnika 31. 12. 2026). Samo Cisco, ker so pri PowerShellu in Linuxu možnosti le iz vaj; če je ukaz lahko že končan (<cr>), ne doda ničesar
  if(!raw.trim()||/\s$/.test(raw)){if(mode!=='ios'||!raw.trim())return null;const o=options(raw,prompt,mode,hint);return o.list.length===1&&!o.cr&&!isPh(o.list[0].w)?raw+o.list[0].w+' ':null}
  const kw=options(raw,prompt,mode,hint).list.map(x=>x.w).filter(w=>!isPh(w));
  const T=mode==='ios'?tokIos(raw):tokQ(raw,mode!=='sh'),last=T[T.length-1];
  const t=mode==='sh'?last.s:last.s.toLowerCase();
  const lc=x=>mode==='ios'?x.toLowerCase():x,w=kw.length===1?kw[0]:kw.find(x=>lc(x)===t);
  if(!w){if(!kw.length)return null;let p=lc(kw[0]);kw.forEach(x=>{while(!lc(x).startsWith(p))p=p.slice(0,-1)});
    return p.length>t.length&&p.startsWith(t)?raw.slice(0,last.a)+p:null}
  return raw.slice(0,last.a)+w+' ';
}
// zakaj Tab ničesar ne dopolni (naprava samo molči); možnosti ne našteje, za to je ?
function tabZakaj(raw,prompt,mode,hint){
  if(mode==='ios'&&brezDo(raw,prompt))return tabZakaj('do '+raw,prompt,mode,hint);
  const ios=mode==='ios',T=ios?tokIos(raw):tokQ(raw,mode!=='sh'),z=T[T.length-1],O=t=>options(t,prompt,mode,hint),bes=t=>raw.slice(t.a,t.b);
  if(ios&&z&&/\s$/.test(raw)){const r=O(raw),L=r.list;if(!L.length&&r.cr)return'Ukaz je že popoln, pritisni Enter.';if(L.length&&L.every(x=>isPh(x.w)))return'Tu vpišeš vrednost (številka, ime ali naslov), te Tab ne dopolni.';if(L.length===1)return'Ukaz je lahko že končan. Za nadaljevanje vtipkaj prve črke ali pritisni ?.';if(L.length)return'Tu je več možnosti: vtipkaj prve črke ali pritisni ?.'}
  if(!z||/\s$/.test(raw))return'Tab dopolni začeto besedo: vtipkaj prve črke'+(ios?' ali pritisni ? za možnosti.':'.');
  const kw=O(raw).list.filter(x=>!isPh(x.w));
  if(kw.length>1)return`»${bes(z)}« ima več nadaljevanj – dodaj še kakšno črko.`;
  if(kw.length)return'';
  if(!ios)return`Za »${bes(z)}« ni dopolnitve.`;
  const nacin=(prompt.match(/\(([^)]*)\)/)||[,'#'])[1];
  for(let k=0;k<T.length;k++){const t=T[k],pred=O(raw.slice(0,t.a)),R=O(raw.slice(0,t.b));
    if(R.list.some(x=>!isPh(x.w)))continue;
    const vez=k&&O(raw.slice(0,T[k-1].b)+'-'+t.s).list.some(x=>!isPh(x.w));
    if(vez)return`Med »${bes(T[k-1])}« in »${bes(t)}« manjka vezaj.`;
    if(pred.list.some(x=>isPh(x.w))||/^[a-z-]+\d/.test(t.s)&&aliasOf(t.s)){if(t===z||pred.list.some(x=>x.w==='LINE'))return`»${bes(z)}« je vrednost (številka, ime ali naslov) – te Tab ne dopolni, vpišeš jo sam.`;continue}
    if(R.more.length)return`»${bes(t)}« ni ukaz načina ${nacin}, zato ga Tab tu ne dopolni.`;
    return`»${bes(t)}« tu ni znano nadaljevanje (način ${nacin}) – preveri zapis ali pritisni ? pred to besedo.`}
  return`Za »${bes(z)}« ni dopolnitve.`}
// Tab v vseh terminalih: dopolni besedo ali pove, zakaj je ne more (reci = izpis v vrstico pod ukazom; v ekstremnem načinu ga ni – simulator ne komentira)
// Tab lahko uporabnik izklopi za vse terminale na strani (gumb v vrstici s tipkami): tipka takrat ne naredi ničesar, fokus ostane v polju
const tabNa=()=>store.get('tab-na',true),tabGumb=()=>{const n=tabNa();return`<button type="button" class="tabst" data-tabst aria-pressed="${n}" title="Vklopi ali izklopi dopolnjevanje s tipko Tab v vseh terminalih">Tab: ${n?'dopolni':'izklopljen'}</button>`};
function tabTipka(inp,prompt,mode,hint,paint,reci){if(!tabNa())return;const raw=inp.value,v=tabComplete(raw,prompt,mode,hint);if(v){inp.value=v;paint()}
  if(reci&&(!v||!/\s$/.test(v))){const t=tabZakaj(inp.value,prompt,mode,hint);if(t)reci(`<span class="h">Tab: ${esc(t)}</span>`)}}
function ansOf(s){return[].concat(s[2])[0].trim()} // function (ne const), ker jo uporablja tudi mreza.js
// vrstice istega ACL ostanejo po vrsti (vrstni red ACE šteje), drugi ukazi poljubno
function ordKey(step){const a=ansOf(step),m=a.match(/^access-list (\S+)/i);
  if(m)return'acl '+m[1].toLowerCase();if(/^(\d+ )?(permit|deny|remark)\b/i.test(a))return'nacl '+step[0];return null}
// teme za statistiko: [ime, regex na ukaz, poglavje priprave]; vrstni red šteje (prvi zadetek)
const TOPICS=[
 ['Preverjanje (show)',/^(do )?(show|ping|traceroute|debug|undebug|no debug|u all)\b/,'preverjanje'],
 ['Multicast',/^ip (multicast-routing|pim|igmp)\b/,'ospf'],
 ['HSRP in VRRP',/^(standby|vrrp|fhrp|track)\b/,'l3'],
 ['Požarni zid',/^(zone|(class-map|policy-map|class|service-policy|parameter-map) type inspect|match protocol|inspect\b|drop( log)?$|pass$|audit-trail|sessions maximum|tcp idle-time)/,'varnost'],
 ['QoS',/^(class-map|policy-map|class |match (ip )?dscp|match access-group|priority percent|bandwidth percent|fair-queue|shape |police |service-policy|random-detect|queue-limit|set dscp|qos pre-classify|ip nbar|control-plane)/,'wan'],
 ['Redistribucija in route-map',/^(route-map|set (local-preference|as-path|ip next-hop|metric|community)|match ip address|ip policy)/,'rob'],
 ['OSPF',/^(router ospf|max-metric|ip ospf|ipv6 router ospf|ipv6 ospf|default-information|area \S+ (range|stub|nssa|default-cost)|redistribute (eigrp|(static|connected) subnets)|key chain|key \d|key-string|cryptographic-algorithm|bfd|auto-cost|timers throttle|ttl-security|log-adjacency)/,'ospf'],
 ['EIGRP',/^(router eigrp|address-family|af-interface|topology base|eigrp |(no )?summary-address|ip summary-address eigrp|no auto-summary|redistribute ospf|default-metric|bandwidth|variance|maximum-paths|authentication mode|hello-interval|hold-time|no split-horizon|distribute-list)/,'eigrp'],
 ['BGP',/^(router bgp|neighbor|bgp |ip prefix-list|ip bgp-community)/,'rob'],
 ['NAT',/^ip nat\b/,'rob'],
 ['ACL',/^(ip access-list|access-list|(no )?permit|no \d+$|deny|remark|\d+ (permit|deny|remark)|ip access-group|access-class|time-range|periodic|ip verify unicast|no ip (redirects|proxy-arp|unreachables)|object-group|tcp eq )/,'varnost'],
 ['VRF',/^(vrf |rd |maximum routes)/,'wan'],
 ['GRE in IPsec',/^(mode (tunnel|transport)|tunnel |ip nhrp|ip mtu|ip tcp adjust-mss|interface tunnel|crypto ikev2|crypto ipsec|encryption|integrity|group \d|proposal|peer|pre-shared-key|address \d|match identity|authentication (remote|local)|keyring|set (transform-set|ikev2-profile|pfs|security-association)|mode tunnel|keepalive|if-state nhrp)/,'wan'],
 ['EtherChannel',/^((no )?channel-group|lacp|port-channel|interface port-channel)/,'etherchannel'],
 ['Varnost L2',/^(switchport port-security|ip dhcp snooping|no ip dhcp snooping|ip arp inspection|storm-control|errdisable|spanning-tree (portfast|bpduguard|guard)|template|source template|load-interval|switchport (protected|block)|ip verify source|ip source binding|(ipv6 nd|device-tracking) raguard|device-role|dot1x|mab$|authentication (port-control|event|host-mode|order|priority|violation|periodic|timer)|aaa (authentication|accounting) dot1x|aaa authorization network|aaa group server|aaa server radius|server name|client \d|radius-server)/,'varnost'],
 ['STP in MST',/^(spanning-tree|udld|instance|revision)/,'stp'],
 ['VLAN, trunk in VTP',/^(vlan \d|vtp|mac address-table|switchport|private-vlan)/,'vlan'],
 ['DHCP',/^(ip dhcp|utilization mark|default-router|dns-server|lease|domain-name|ip helper-address|host \d|client-identifier|option \d)/,'pe'],
 ['Router-on-a-stick',/^encapsulation dot1q/,'pe'],
 ['IPv6',/^(ipv6|address prefix)/,'l3'],
 ['Statično usmerjanje',/^((no )?ip route|ip sla|icmp-echo|tcp-connect|udp-jitter|frequency|threshold|timeout|tag |tos |delay (down|up)|object \d)/,'rob'],
 ['L3 stikalo in SVI',/^(ip routing|no switchport|interface vlan)/,'l3'],
 ['NTP in upravljanje',/^(ntp|snmp-server|logging host|logging trap|logging \d|monitor session|ip default-gateway|archive|path |write-memory|time-period|ip t?ftp|file prompt|tftp-server|copy running-config t?ftp|copy t?ftp|lldp|(no )?cdp|no ip http|flow |destination |source (loopback|\S*ethernet)|transport udp|record netflow|exporter |ip flow|event |action |ip http|netconf|restconf|source interface|erspan-id|origin ip|destination$|log config|notify syslog|hidekeys|logging (enable|size|count|origin-id|rate-limit))/,'varnost'],
 ['Osnove in dostop',/^(hostname|enable|no enable|service|parser view|secret |commands |security passwords|ip icmp|(no )?ip source-route|username|ip domain|no ip domain|crypto key|ip ssh|line|login|transport|banner|clock|logging|aaa|min-length|special-case|upper-case|lower-case|lifetime|exec-timeout|write|copy|privilege|radius server|address ipv4|key \S)/,'osnove'],
 ['Naslovi vmesnikov',/^(interface|ip address|no shutdown|shutdown|description)/,'topologija']];
// ukazi za ponastavitev in brisanje (zavihek Ponastavi) spadajo k temi, ki jo ponastavijo
const TOPR=[[/^clear (ip ospf|ipv6 ospf|ospfv3)/,'OSPF'],[/^clear ip(v6)? eigrp/,'EIGRP'],[/^clear ip bgp/,'BGP'],[/^clear ip nat/,'NAT'],[/^clear (ip dhcp snooping|port-security|errdisable|ip arp inspection)/,'Varnost L2'],[/^clear ip dhcp/,'DHCP'],[/^clear crypto/,'GRE in IPsec'],[/^clear (ip )?access-list/,'ACL'],
 [/^(clear (mac|vtp)|delete \S*vlan\.dat)/,'VLAN, trunk in VTP'],[/^clear spanning-tree/,'STP in MST'],[/^clear lacp/,'EtherChannel'],[/^clear ip route/,'Statično usmerjanje'],[/^clear ipv6/,'IPv6'],[/^(clear (arp|ip arp|counters)|default interface)/,'Naslovi vmesnikov'],[/^clear (cdp|lldp|logging)/,'NTP in upravljanje'],[/^(clear|reload|erase|delete|configure replace)\b/,'Osnove in dostop']];
const T_OPEN=/^(interface|router |ipv6 router|vlan \d|line |crypto |ip dhcp pool|ip access-list|key chain|spanning-tree mst configuration|template |address-family|af-interface|topology|class-map |policy-map |zone security |zone-pair |route-map |vrf definition |radius server |time-range |flow (exporter|monitor) |ipv6 (dhcp pool|access-list|nd raguard policy) )/;
const T_GEN=/^(ip address|no shutdown|shutdown|description|network|passive-interface|no passive-interface|router-id|name )/;
// tema in ključ ukaza na mestu i (upošteva način: network pod router ospf je OSPF, ip address na tunelu je GRE …)
function classify(SS,i,mode,lab){
  const cmd=k=>ansOf(SS[k]).toLowerCase(),a=cmd(i);
  if(mode!=='ios')return lab?{t:(mode==='ps'?'Windows: ':mode==='sql'?'Baza: ':'Linux: ')+lab.title,lab:lab.id,k:a.split(/\s+/).slice(0,2).join(' ')}:null;
  if(/^(end|exit|configure( terminal)?|conf t|exit-address-family|exit-af-\S+)$/.test(a))return null;
  const top=c=>{const x=TOPR.find(([re])=>re.test(c.replace(/^do /,'')));if(x)return x[1];const y=TOPICS.find(([,re])=>re.test(c));return y?y[0]:/^no /.test(c)?top(c.slice(3)):null};
  const ifName=o=>/^interface tunnel/.test(o)?'GRE in IPsec':/^interface \S+\.\d+/.test(o)?'Router-on-a-stick':/^interface port-channel/.test(o)?'EtherChannel':/^interface vlan/.test(o)?'L3 stikalo in SVI':null;
  // prevladujoča tema bloka vmesnika: prvi ukaz v bloku, ki ni splošen
  const block=j=>{for(let k=j+1;k<SS.length&&!T_OPEN.test(cmd(k));k++){const c=cmd(k);if(!T_GEN.test(c)&&!/^(do |end|exit)/.test(c)){const t=top(c);if(t)return t}}return null};
  let t;
  if(/^interface\s/.test(a))t=ifName(a)||block(i)||'Naslovi vmesnikov';
  else if(T_GEN.test(a)){let j=i-1;while(j>=0&&!T_OPEN.test(cmd(j)))j--;const o=j>=0?cmd(j):'';
    if(/^interface\s/.test(o))t=ifName(o)||(/shutdown$/.test(a)&&block(j)==='EtherChannel'?'EtherChannel':'Naslovi vmesnikov');
    else t=o&&!/^line /.test(o)?top(o):top(a)}
  else t=/^address-family/.test(a)&&/\(config-vrf\)/.test(SS[i][0])?'VRF':top(a);
  const x=explain(ansOf(SS[i]),'ios');
  return t?{t,k:x&&x.k?x.k:a.split(/\s+/).slice(0,2).join(' ')}:null;
}
// združi napredek dveh naprav (ključ ssk-* → JSON niz): rezultati vzamejo boljšega, nastavitve lokalne
function mergeData(L,R){
  const out={...R,...L},J=v=>{try{return JSON.parse(v)}catch(e){return null}},both=k=>L[k]!=null&&R[k]!=null;
  ['ssk-igra-best','ssk-kviz-best'].forEach(k=>{if(both(k))out[k]=JSON.stringify(Math.max(+J(L[k])||0,+J(R[k])||0))});
  if(both('ssk-igra-best-n')){const a=J(L['ssk-igra-best-n'])||{},b=J(R['ssk-igra-best-n'])||{},o={...b,...a};Object.keys(b).forEach(x=>{o[x]=Math.max(+a[x]||0,+b[x]||0)});out['ssk-igra-best-n']=JSON.stringify(o)}
  if(both('ssk-lekcija')){const a=J(L['ssk-lekcija'])||{},b=J(R['ssk-lekcija'])||{};out['ssk-lekcija']=JSON.stringify((b.i||0)>(a.i||0)?b:a)}
  const per=(k,f)=>{if(!both(k))return;const a=J(L[k])||{},b=J(R[k])||{},o={...b,...a};Object.keys(b).forEach(x=>{if(a[x])o[x]=f(a[x],b[x])});out[k]=JSON.stringify(o)};
  const better=(x,y)=>!x?y:!y?x:(x.ok/(x.n||1)>=y.ok/(y.n||1)?x:y);
  if(both('ssk-stat')){const n=x=>Object.values((J(x)||{}).t||{}).reduce((s,y)=>s+(y.n||0),0);out['ssk-stat']=n(R['ssk-stat'])>n(L['ssk-stat'])?R['ssk-stat']:L['ssk-stat']}
  per('ssk-prog',(a,b)=>({...a,n:a.n||b.n,best:Math.max(a.best||0,b.best||0),at:Math.max(a.at||0,b.at||0)}));
  per('ssk-prip',(a,b)=>({kviz:better(a.kviz,b.kviz),kx:a.kx||b.kx,nap:better(a.nap,b.nap),dril:better(a.dril,b.dril)}));
  if(both('ssk-dnevnik'))out['ssk-dnevnik']=JSON.stringify(dnevMerge(J(L['ssk-dnevnik'])||{},J(R['ssk-dnevnik'])||{}));
  if(both('ssk-ukazi'))out['ssk-ukazi']=JSON.stringify({...(J(R['ssk-ukazi'])||{}),...(J(L['ssk-ukazi'])||{})});
  per('ssk-scen-vod',(a,b)=>a||b);per('ssk-casi',(a,b)=>Math.min(a,b));per('ssk-scen-dop',(a,b)=>Math.max(a,b));
  per('ssk-show',(a,b)=>Math.max(a,b));per('ssk-show-kviz',(a,b)=>Math.max(a,b));per('ssk-show-branje',(a,b)=>Math.max(a,b));per('ssk-ponastavi',(a,b)=>Math.max(a,b));
  per('ssk-ponovi',(a,b)=>(a.z||0)>=(b.z||0)?a:b);
  per('ssk-kviz-v',(a,b)=>a[1]>=b[1]?a:b); // pri vsakem vprašanju velja novejši odgovor
  per('ssk-vm',(a,b)=>({...b,...a}));
  per('ssk-nevem',(a,b)=>Math.abs(a)>=Math.abs(b)?a:b);per('ssk-nevem-nal',(a,b)=>a.length>=b.length?a:b);
  per('ssk-naloga',(a,b)=>{const o={...b};Object.keys(a).forEach(d=>{const x=a[d],y=b[d];o[d]=!y||(x.done&&!y.done)||x.ok?x:y});return o});
  // Packet Tracer: pri vsaki nalogi velja novejša sprememba (m); izbrisana (x) izgubi tudi shranjeno vsebino
  per('ssk-pt',(a,b)=>(a.m||0)>=(b.m||0)?a:b);
  Object.entries(J(out['ssk-pt'])||{}).forEach(([id,x])=>{if(x.x)delete out['ssk-ptn-'+id]});
  per('ssk-prip-del',(a,b)=>{const o={...b};Object.keys(a).forEach(i=>{o[i]={...(b[i]||{}),...a[i]}});return o});
  return out;
}
const exHtml=x=>x?(x.k?`<code>${esc(x.k.replace(/(^|\s)\*(?=\s|$)/g,'$1…'))}</code> `:'')+esc(x.t)+kratBox(x.t,x.k,9):'';

/* ---------- dnevnik: kaj sem delal kateri dan ---------- */
// store 'dnevnik' = {d:{'2026-12-24':{naprava:{t:{tema:[ukazov, v prvo]}, a:{dejavnost:kolikokrat}, v:ukazi vodene vaje, s:sekunde dela}}}}
// vsaka naprava šteje svoje (mergeData vzame večjo vrednost iste naprave), prikaz jih sešteje
const danK=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const danD=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)},danPlus=(k,n)=>{const d=danD(k);d.setDate(d.getDate()+n);return danK(d)},danRaz=(a,b)=>Math.round((danD(b)-danD(a))/864e5);
function dnevNaprava(){try{let k=localStorage.getItem('sloskills-naprava');if(!k){k=Math.random().toString(36).slice(2,7);localStorage.setItem('sloskills-naprava',k)}return k}catch(e){return'x'}}
function dnevVpis(f){const N=store.get('dnevnik',{d:{}});N.d=N.d||{};const k=danK(),D=N.d[k]=N.d[k]||{},n=dnevNaprava(),x=D[n]=D[n]||{t:{},a:{}};f(x);
  const K=Object.keys(N.d);if(K.length>400)K.sort().slice(0,K.length-400).forEach(y=>delete N.d[y]);store.set('dnevnik',N)}
const dnevUkaz=(t,ok)=>dnevVpis(x=>{const y=x.t[t]=x.t[t]||[0,0];y[0]++;if(ok)y[1]++});
// ukazi, ki so bili ob vpisu vidni (Vodeno, »S prikazanim ukazom«): štejejo v količino, ne pa v uspešnost
const dnevVoden=()=>dnevVpis(x=>{x.v=(x.v||0)+1});
// čas dela: presledki med dejanji na strani (tipka, klik, pomik); premor nad 2 minuti se ne šteje. DC = {zad, ms}, zapiše se vsako minuto
const CAS_PREMOR=120000,DC={zad:0,ms:0};
function dnevKorak(C,zdaj){const d=zdaj-C.zad;if(C.zad&&d>0&&d<=CAS_PREMOR)C.ms+=d;C.zad=zdaj;return C.ms}
/* štoparica: u = {D: {del: ms}, del: trenutni del (kartica, naloga, sekcija, naprava), premor}. Čas teče do »premor« ms po zadnjem dejanju (vaja: 2 min, nato se sam ustavi);
   pri izpitu je premor neskončen – kot na tekmovanju. Luknja nad 5 min pomeni, da je računalnik spal. */
const uraNova=(premor,D={})=>({D:{...D},del:null,tece:false,prej:0,akt:0,premor}),uraVse=u=>Object.values(u.D).reduce((a,x)=>a+x,0);
function uraKorak(u,z){if(u.tece&&u.prej&&z-u.prej<=300000){const d=Math.min(z,u.akt+u.premor)-u.prej;if(d>0)u.D[u.del]=(u.D[u.del]||0)+d}u.prej=z;return u}
const uraF=x=>{x=Math.max(0,Math.floor(x));const h=Math.floor(x/3600),m=Math.floor(x%3600/60),v=n=>String(n).padStart(2,'0');return h?`${h}:${v(m)}:${v(x%60)}`:`${m}:${v(x%60)}`};
// rekord velja samo, če je rešeno vse in brez namiga, ? ali rešitve (napake čas podaljšajo že same); B = barve ukazov {c, z}
const casSteje=B=>!!B&&B.length>0&&B.every(x=>(x.c==='g'||x.c==='o')&&!/pomoč/.test(x.z||''));
// store 'casi' = {ključ: najboljši čas v sekundah}; k:kartica, v:vaja|sekcija, n:točka|naprava, s:scenarij in u: = sekund na ukaz
const casNaj=k=>store.get('casi',{})[k]||0;
function casShrani(k,x,B){const C=store.get('casi',{}),p=C[k]||0,ok=casSteje(B)&&x>0,rek=ok&&p>0&&x<p;if(ok&&(!p||x<p)){C[k]=x;store.set('casi',C)}return{x,p,rek}}
const casIzid=(r,f=uraF)=>`${f(r.x)}${r.rek?` · nov rekord (prej ${f(r.p)})`:r.p?` · rekord ${f(r.p)}`:''}`,naUkaz=x=>`${String(x).replace('.',',')} s na ukaz`;
function dnevCasShrani(){const s=Math.floor(DC.ms/1000);if(!s)return;DC.ms-=s*1000;dnevVpis(x=>{x.s=(x.s||0)+s})}
const dnevDejavnost=ime=>dnevVpis(x=>{x.a[ime]=(x.a[ime]||0)+1});
// en dan, sešteto po napravah: {t:{tema:[n, ok]}, a:{ime:k}, n, ok, v, s, vol: vsi vpisani ukazi}
function dnevDan(N,k){const R={t:{},a:{},n:0,ok:0,v:0,s:0,vol:0};Object.values(((N||{}).d||{})[k]||{}).forEach(x=>{R.v+=x.v||0;R.s+=x.s||0;Object.entries(x.t||{}).forEach(([t,[n,ok]])=>{const y=R.t[t]=R.t[t]||[0,0];y[0]+=n;y[1]+=ok;R.n+=n;R.ok+=ok});Object.entries(x.a||{}).forEach(([a,c])=>{R.a[a]=(R.a[a]||0)+c})});R.vol=R.n+R.v;return R}
function dnevMerge(a,b){const R={d:{...b.d}};Object.entries(a.d||{}).forEach(([k,D])=>{const Q=R.d[k]={...(R.d[k]||{})};Object.entries(D).forEach(([n,x])=>{const y=Q[n];if(!y){Q[n]=x;return}
  const t={...y.t},c={...y.a};Object.entries(x.t||{}).forEach(([i,v])=>{const w=t[i];t[i]=!w||v[0]>=w[0]?v:w});Object.entries(x.a||{}).forEach(([i,v])=>{c[i]=Math.max(c[i]||0,v)});Q[n]={t,a:c};['v','s'].forEach(i=>{const m=Math.max(x[i]||0,y[i]||0);if(m)Q[n][i]=m})})});return R}
// količina dela v obdobju od–do (vključno): {vol, s, dni (dnevi z vajo)}
function dnevVsota(N,od,dk){const R={vol:0,s:0,dni:0};Object.keys((N||{}).d||{}).forEach(k=>{if(k<od||k>dk)return;const d=dnevDan(N,k);R.vol+=d.vol;R.s+=d.s;if(d.vol||Object.keys(d.a).length)R.dni++});return R}
const dnevPon=k=>danPlus(k,-((danD(k).getDay()+6)%7)); // ponedeljek tega tedna
// stolpci grafa: 'd' = zadnjih 30 dni, 't' = 12 tednov, 'm' = 12 mesecev; [{od, dk, vol, s, dni}]
function dnevObseg(N,danes,enota){const L=[];
  if(enota==='m'){const[y,m]=danes.split('-').map(Number);for(let i=11;i>=0;i--)L.push([danK(new Date(y,m-1-i,1,12)),danK(new Date(y,m-i,0,12))])}
  else if(enota==='t')for(let i=11;i>=0;i--){const p=danPlus(dnevPon(danes),-7*i);L.push([p,danPlus(p,6)])}
  else for(let i=29;i>=0;i--){const k=danPlus(danes,-i);L.push([k,k])}
  return L.map(([od,dk])=>({od,dk,...dnevVsota(N,od,dk)}))}
const casIme=s=>{const m=Math.round(s/60);return!s?'0 min':m<1?'< 1 min':m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`};
// razmik do ponovitve: slabše gre, prej jo ponovi; po več dneh vaje se razmik podaljša. r = delež v prvo, dni = v koliko dneh vadeno
const dnevRazmik=(r,dni)=>r<.6?1:r<.85?3:dni>=5?21:dni>=3?14:7;
// stanje teme: {tema, zad (zadnji dan), dni, r, rok (dan ponovitve), cez (dni do roka, negativno = zamuja), s:'nic'|'zdaj'|'kmalu'|'sveze'}
function dnevTema(N,S,tema,danes){
  const K=Object.keys((N||{}).d||{}).filter(k=>k<=danes&&dnevDan(N,k).t[tema]).sort(),x=((S||{}).t||{})[tema],sam=((x||{}).s||'').length>=3,zadnji=sam?[...x.s]:x&&x.r?[...x.r]:[];
  let n=0,ok=0;if(zadnji.length>=3){n=zadnji.length;ok=zadnji.filter(c=>c==='1').length}else K.slice(-3).forEach(k=>{const y=dnevDan(N,k).t[tema];n+=y[0];ok+=y[1]});
  const r=!n?null:zadnji.length>=3&&!sam?Math.min(ok/n,.84):ok/n;if(!K.length)return{tema,zad:null,dni:0,r,s:x&&x.n?'zdaj':'nic',cez:x&&x.n?0:null};
  const zad=K[K.length-1],rok=danPlus(zad,dnevRazmik(r,K.length)),cez=danRaz(danes,rok);return{tema,zad,dni:K.length,r,rok,cez,s:cez<=0?'zdaj':cez<=2?'kmalu':'sveze'}}
// zaporedni dnevi vaje do danes (če danes še ni nič, šteje do včeraj)
function dnevNiz(N,danes){let k=danes,n=0;const ima=q=>{const d=dnevDan(N,q);return d.vol||Object.keys(d.a).length};if(!ima(k))k=danPlus(k,-1);while(ima(k)){n++;k=danPlus(k,-1)}return n}

/* ---------- statistika ---------- */
// sam = ukaz je bil napisan samo po navodilih naloge (igra, izpit, ekstremno, navodila 2027, dril), brez navodila za posamezen korak
// S.z['tema|ukaz'] = {s: zadnjih 5 »sam«, g: zadnjih 5 z navodili za vsak korak}; iz tega je ocena znanja (znanje)
function recordStat(c,clean,wrong,help,sam){
  if(!c)return;const S=store.get('stat',{t:{},c:{}});S.t=S.t||{};S.c=S.c||{};S.z=S.z||{};if(!S.zp){const P=pozDnevi(store.get('dnevnik',{d:{}}),danK());S.zp={};Object.keys(S.t).forEach(t=>{S.zp[t]=P.T[t]||P.prvi||P.danes})}
  const Zk=c.t+'|'+c.k,Z=S.z[Zk]=S.z[Zk]||znStari(S,c.t,c.k)||{},zi=sam?'s':'g';Z[zi]=((Z[zi]||'')+(clean?'1':'0')).slice(-5);Z.d=danK();
  const T=S.t[c.t]=S.t[c.t]||{n:0,ok:0,w:0,h:0,r:''};T.n++;if(clean)T.ok++;T.w+=wrong;if(help)T.h++;T.r=(T.r+(clean?'1':'0')).slice(-20);if(sam)T.s=((T.s||'')+(clean?'1':'0')).slice(-20);if(c.lab)T.lab=c.lab;
  const K=S.c[c.k]=S.c[c.k]||{n:0,ok:0,w:0,h:0};K.n++;if(clean)K.ok++;K.w+=wrong;if(help)K.h++;K.t=c.t;
  if(!S.od)S.od=new Date().toISOString();store.set('stat',S);dnevUkaz(c.t,clean);
}

// področja mrežnega grafa »močne in šibke točke«: [ime, teme statistike (niz = celo ime, regex = predpona), povezava za vajo, teme scenarijev za izpit]
const PODR=[['Osnove',['Osnove in dostop','Naslovi vmesnikov','NTP in upravljanje'],'#osnove',['mgmt','tftp','ftp','nadzor']],['VLAN in trunk',['VLAN, trunk in VTP'],'#vlan',['vlan','vtpmst']],['STP, EtherChannel',['STP in MST','EtherChannel'],'#etherchannel',['stp','etherchannel']],
 ['HSRP in SVI',['HSRP in VRRP','L3 stikalo in SVI','IPv6'],'#hsrp',['hsrp']],['OSPF',['OSPF'],'#ospf',['ospf','ospfarea','ospfstub']],['EIGRP',['EIGRP'],'#eigrp',['eigrp']],['BGP in poti',['BGP','Statično usmerjanje','Redistribucija in route-map','Multicast'],'#bgp',['bgp','redist','sla','mcast']],
 ['NAT in DHCP',['NAT','DHCP','Router-on-a-stick'],'#nat',['dhcp','nat']],['VPN in QoS',['GRE in IPsec','VRF','QoS'],'#gre',['gre','ipsec','dmvpn','vrf','qos']],['Varnost, ACL',['Varnost L2','ACL','Požarni zid'],'#l2sec',['l2sec','acl','zbf','nac','utrd']],['Show ukazi',['Preverjanje (show)'],'#show',[]],['Linux',[/^(Linux|Baza): /],'#lin',[]],['Windows',[/^Windows: /],'#win',[]]];
/* Ocena znanja (zahteva uporabnika: strogo). Tema gre dobro šele, ko jo nastaviš samo po navodilih s pole, brez navodila za vsak korak.
   Osnova teme = vsi ukazi, ki jih zanjo rabiš za nalogo (Konfiguracija 2027 + kartice z oznako 2024; dodatne teme: vse njihove kartice).
   Ukaz šteje v celoti, ko ga dvakrat zapored napišeš sam, v prvo in brez pomoči; vaja z navodili za vsak korak prinese največ 30 %. */
let ZNB=null;
function znOsnova(){
  if(ZNB)return ZNB;const B={},dodaj=(SS,mode,lab,samo)=>SS.forEach((s,i)=>{const c=classify(SS,i,s[4]||mode,lab);if(!c||samo&&!samo.has(c.t))return;const T=B[c.t]=B[c.t]||{jedro:!samo,K:new Map()};if(!T.K.has(c.k))T.K.set(c.k,ansOf(s))});
  const L=window.TRACKS||[],C=window.CARDS||[],N=new Set((window.NA24||{}).kart||[]),kor=c=>c.gen({pick:a=>a[0]}).steps;
  L.filter(t=>t.id==='t26').forEach(t=>t.labs.forEach(l=>dodaj(l.steps,l.mode||t.mode,l)));C.filter(c=>N.has(c.id)).forEach(c=>dodaj(kor(c),'ios'));
  L.filter(t=>t.id==='win'||t.id==='lin').forEach(t=>t.labs.forEach(l=>dodaj(l.steps,l.mode||t.mode,l)));
  const ost=new Set(TOPICS.map(x=>x[0]).filter(t=>!B[t]));C.forEach(c=>dodaj(kor(c),'ios',null,ost));L.filter(t=>t.id==='net').forEach(t=>t.labs.forEach(l=>dodaj(l.steps,l.mode||t.mode,l,ost)));
  return ZNB=B}
// statistika pred uvedbo S.z ne pove, ali so bila navodila za vsak korak: šteje kot vaja z navodili
function znStari(S,t,k){const x=((S||{}).c||{})[k];return x&&x.t===t&&x.n?{g:x.ok/x.n>=.6?'1':'0'}:null}
const znVodeno=t=>/^(Linux|Baza|Windows): /.test(t); // tu ima vsaka vaja navodila za vsak korak, zato je največ 60 %
function znUkaz(x,vod){if(!x)return 0;const s=x.s||'',g=x.g||'';if(vod)return g.endsWith('11')?.6:g.endsWith('1')?.4:.1;return s.endsWith('11')?1:s.endsWith('1')?.7:s?.1:g.endsWith('1')?.3:.1}
/* Pozabljanje (zahteva uporabnika: brez vaje se ocena slabša): prve 3 dni nič, nato vsak dan 3 % manj, najmanj 40 % ocene; ko ukaz spet napišeš, se vrne.
   Dan zadnje vaje je S.z[…].d; za ukaze izpred te novosti S.zp (posnetek po temah), sicer zadnji dan teme v dnevniku. P = pozDnevi(dnevnik, danes); brez P ocena ne pada. */
const POZ_MIR=3,POZ_DAN=.03,POZ_MIN=.4;
function pozDnevi(N,danes){const T={},K=Object.keys((N||{}).d||{}).filter(k=>k<=danes).sort();K.forEach(k=>Object.keys(dnevDan(N,k).t).forEach(t=>{T[t]=k}));return{danes,T,prvi:K[0]||null}}
const pozF=(zad,danes)=>zad?Math.max(POZ_MIN,1-POZ_DAN*Math.max(0,danRaz(zad,danes)-POZ_MIR)):1;
const pozTema=(S,t,P)=>P?P.T[t]||((S||{}).zp||{})[t]||P.prvi:null;
function pozUkaz(S,t,x,P){return P&&x?x.d||((S||{}).zp||{})[t]||pozTema(S,t,P):null}
// {v: 0–100, v0: brez pozabljanja, stari: [znani ukazi, ki jih predolgo ni vadil], n: ukazov v osnovi, sam: koliko jih zadnjič napisal sam v prvo, manjka: [ukazi, ki jih sam še ne zna], sum}
function znanje(S,t,P){const T=znOsnova()[t],R={v:0,v0:0,n:0,sam:0,manjka:[],stari:[],sum:0,sum0:0};if(!T)return R;const vod=znVodeno(t),z=(S||{}).z||{};
  T.K.forEach((a,k)=>{const x=z[t+'|'+k]||znStari(S,t,k),p=znUkaz(x,vod),f=pozF(pozUkaz(S,t,x,P),P&&P.danes);R.n++;R.sum0+=p;R.sum+=p*f;if(p>=(vod?.4:.7)){R.sam++;if(f<1)R.stari.push(a)}else R.manjka.push(a)});R.v=Math.round(100*R.sum/R.n);R.v0=Math.round(100*R.sum0/R.n);return R}
// področje: v = znanje čez vse ukaze področja (dodatne teme se ne štejejo), z = delež v prvo med zadnjimi ukazi z vsemi vajami; manj kot 5 ukazov = ni podatkov (null)
// v0 in zr = v in z brez pozabljanja, zad = zadnji dan vaje področja
function moci(S,P){return PODR.map(([ime,T,href,scen])=>{const x={ime,href,scen,teme:[],n:0,ok:0,w:0,h:0,rn:0,rok:0,v:null,z:null,v0:null,zr:null,zad:null,kn:0,ksam:0,manjka:[],stari:[]};let sum=0,sum0=0,rf=0;
  Object.entries((S&&S.t)||{}).forEach(([t,y])=>{if(!T.some(z=>typeof z==='string'?z===t:z.test(t)))return;const r=y.r||'';x.teme.push(t);x.n+=y.n||0;x.ok+=y.ok||0;x.w+=y.w||0;x.h+=y.h||0;x.rn+=r.length;const ok=[...r].filter(c=>c==='1').length,zd=pozTema(S,t,P);x.rok+=ok;rf+=ok*pozF(zd,P&&P.danes);if(zd&&(!x.zad||zd>x.zad))x.zad=zd});
  Object.entries(znOsnova()).forEach(([t,y])=>{if(!y.jedro||!T.some(z=>typeof z==='string'?z===t:z.test(t)))return;const q=znanje(S,t,P);x.kn+=q.n;x.ksam+=q.sam;sum+=q.sum;sum0+=q.sum0;x.manjka.push(...q.manjka);x.stari.push(...q.stari)});
  if(x.rn>=5){x.z=Math.round(100*rf/x.rn);x.zr=Math.round(100*x.rok/x.rn);x.v=x.kn?Math.round(100*sum/x.kn):0;x.v0=x.kn?Math.round(100*sum0/x.kn):0}return x})}
const znOznaka=v=>v>=80?'<span class="sb s3">✓ Znaš sam</span>':v>=50?'<span class="sb s2">Napol</span>':'<span class="sb s1">! Vadi</span>';

/* ---------- izpit: celotna konfiguracija naprave v poljubnem vrstnem redu ---------- */
// model: vsak zahtevan ukaz ima kontekst (veriga odprtih načinov, npr. »router bgp 1>address-family ipv4«);
// ukazi, ki odprejo način (interface, router …), imajo pot za svoje podrejene ukaze. Enaki ukazi iz več nalog se združijo.
const EX_TOP=/^(interface|aaa common-criteria policy |router |ipv6 router |vlan \d|line |ip dhcp pool|ip access-list|key chain|crypto (ikev2|ipsec|isakmp|map)|spanning-tree mst configuration|track \d|class-map|policy-map|template |archive$|ip sla \d+$|route-map |vrf definition |radius server |time-range |flow (exporter|monitor) |ipv6 (dhcp pool|access-list|nd raguard policy) |zone security |zone-pair |event manager applet |control-plane$|parser view |object-group |parameter-map |aaa group server |aaa server radius |monitor session \d+ type )/i;
const EX_NEST=/^(icmp-echo |udp-jitter |tcp-connect |address-family|af-interface|topology|key \d|peer |class |police |log config$|destination$)/i;
const EX_NAV=/^(end|exit(-\S+)?$|do |show |ping |traceroute |write( |$)|copy |conf\w*( t\w*)?$|enable$)/i;
// ukazi, ki jih naloga ne zahteva, a niso napačni (sprejmejo se brez točke)
const EX_OK=/^(no ip domain[- ]lookup|banner |logging synchronous|exec-timeout |description |no sh(u(t(d(o(wn?)?)?)?)?)?$|clock |service timestamps|no logging console|history size|ip ssh time-out|ip ssh authentication-retries|login block-for)/i;
// linije VTY, ki jih naloga ne omenja (npr. 5–15 zaprte, kot na poli 2024), smeš nastaviti povsod: ni napaka in ni odvečen ukaz
const VTY=/^line vty ([05]) (4|14|15)$/i,VTY_POD=/^(transport input (none|ssh)|login local)$/i,vtyProsto=(M,c)=>{const m=VTY.exec(c);return!!m&&!M.items.some(it=>ansOf(it.s).startsWith(`line vty ${m[1]} `))};
const EX_EXEC=/^(vtp primary|copy running-config t?ftp|copy t?ftp|write( memory)?$|copy running-config startup-config$)/i; // zahtevani ukazi privilegiranega načina
// shranjevanje konfiguracije (zahteva uporabnika: pogoj na vsaki napravi): šteje samo, če po njem konfiguracije nisi več spreminjal
const SHRANI=/^(write( memory)?|copy running-config startup-config)$/i,jeShr=it=>it.ctx==='#'&&SHRANI.test(ansOf(it.s)),SHR_SE='Shranjeno do sem. Ko nastaviš še ostalo, shrani znova.';
const exMode=p=>{const m=p.match(/\(([^)]+)\)#\s*$/);return m?m[1]:'exec'};
function exCanon(a){return a.toLowerCase().replace(/\s+/g,' ').trim()}
function examModel(steps){
  const kept=steps.map((s,i)=>({s,i})).filter(({s})=>exMode(s[0])==='exec'?EX_EXEC.test(ansOf(s)):!EX_NAV.test(ansOf(s)));
  const items=[],by=new Map(),child={};let stack=[];
  // globalni ukaz, ki je v vaji vtipkan iz podnačina (npr. ip route za vmesnikom), spada v globalni način
  kept.forEach(({s,i})=>{const a=ansOf(s),M=GLOB.test(a)&&/^config-(if|line|vlan|std|ext|subif|track)/.test(exMode(s[0]))?'config':exMode(s[0]);
    if(M==='exec'){const key='#|'+exCanon(a);if(!by.has(key)){const it={i,I:[i],s,ctx:'#',c:compile(s,'ios',s[0])};by.set(key,it);items.push(it)}stack=[];return} // kontekst # = privilegirani način
    if(M==='config'||EX_TOP.test(a))stack=[];else{while(stack.length&&stack[stack.length-1].m!==M)stack.pop();
      // sosednji podnačin iste vrste (class B iz načina class A) spada k istemu nadrejenemu
      if(EX_NEST.test(a)){const w=x=>x.split(' ')[0],z=stack.findIndex(x=>EX_NEST.test(x.k)&&w(x.k)===w(exCanon(a)));if(z>=0)stack.length=z}}
    const ctx=stack.map(x=>x.k).join('>'),nx=steps[i+1],M2=nx?exMode(nx[0]):null; // poziv takoj za ukazom pove, kateri način je odprl
    const open=(EX_TOP.test(a)||EX_NEST.test(a))&&M2&&M2!=='config'&&M2!=='exec'&&(!/^police /i.test(a)||/police$/.test(M2));
    const key=ctx+'|'+exCanon(a);let it=by.get(key);
    if(!it){it={i,I:[i],s,ctx,c:compile(s,'ios',s[0])};by.set(key,it);items.push(it)}else it.I.push(i);
    if(open){it.path=(ctx?ctx+'>':'')+exCanon(a);if(!child[it.path])child[it.path]=nx[0];stack.push({k:exCanon(a),m:M2})}
  });
  return{items,child};
}
/* »interface range« tam, kjer rešitev vrata odpira posamezno ali v drugem obsegu (zahteva uporabnika 30. 12. 2026: isti rezultat šteje povsod).
   obsPoti(M, path) = načini rešitve, ki jih odprti obseg natanko pokrije; ukaz mora veljati za vse in vse tudi izpolni (its). null = navaden način, velja običajna pot. */
const BREZ_RANGE=/^interface (?!range )[a-z-]+[\d\/.]+\s*[-,]/i,obsZap=t=>/^int\w* r\w* ?\S/i.test(t)?t.replace(/\s*([-,])\s*(?=[a-z]*\s?\d)/gi,'$1'):t; // obseg s presledki ob vezaju ali vejici
function obsPoti(M,p){if(!/^interface range /i.test(p||''))return null;const C=simClani(p.toLowerCase()),L=[...new Set(M.items.map(it=>it.path).filter(x=>x!==p&&/^interface [^>]+$/.test(x||'')&&simClani(x).every(y=>C.includes(y))))],V=new Set(L.flatMap(simClani));return L.length&&C.every(y=>V.has(y))?L:null}
function obsVnos(M,st,t){
  const kan=iosPolno(obsZap(t),'X(config)#',null);if(BREZ_RANGE.test(kan))return{k:'bad',why:'pot',zakaj:'Takega vmesnika ni. Za več vrat hkrati je ukaz »interface range …«.'};
  if(/^interface range \S/i.test(kan)){const p=kan.toLowerCase(),L=obsPoti(M,p);if(!L||M.items.some(it=>evaluate(t,it.c,true).state==='done'))return null;const I=L.map(x=>M.items.find(it=>it.path===x)),N=I.filter(it=>!st.done.has(it));N.forEach(it=>st.done.add(it));st.path=p;M.child[p]=devOf(M.items[0].s)+'(config-if-range)#';return N.length?{k:'ok',it:N[0],its:N,obs:1}:{k:'again',it:I[0]}}
  const L=obsPoti(M,st.path);if(!L||/^(end|exi?t?|do \S.*)$/i.test(t)||M.items.some(it=>it.ctx===st.path&&evaluate(t,it.c,true).state==='done'))return null; // rešitev lahko ima tudi sama ta obseg
  const R=L.map(p=>{const s={...st,path:p,done:new Set(st.done)};return{p,s,r:examInput(M,s,t)}}),ven=R.find(x=>x.s.path!==x.p&&x.r.k!=='bad');if(ven){st.path=ven.s.path;ven.s.done.forEach(x=>st.done.add(x));if(ven.s.alt)st.alt=ven.s.alt;return ven.r} // globalni ukaz zapusti obseg
  const b=R.find(x=>x.r.k==='bad');if(b){const d=R.some(x=>x.r.k==='ok'||x.r.k==='again');return d?{k:'bad',why:'pot',zakaj:`Ukaz bi veljal za vsa vrata v obsegu, na ${simClani(b.p)[0].replace(/^interface (gigabitethernet)?/,(_,g)=>g?'G':'')} pa ga naloga ne zahteva ali hoče drugačnega.`}:b.r}
  const its=[...new Set(R.flatMap(x=>x.r.k==='ok'?x.r.its||[x.r.it]:[]))];its.forEach(x=>st.done.add(x));R.forEach(x=>{if(x.s.alt)st.alt=[...new Set([...(st.alt||[]),...x.s.alt])]});
  return its.length?{k:'ok',it:its[0],its,obs:1}:(R.find(x=>x.r.k==='again')||R[0]).r}
// st = {lvl:'exec'|'config', path, done:Set, need?:Set zahtevanih ukazov (točka navodil)}; vrne {k:'empty'|'nav'|'neutral'|'ok'|'again'|'bad', it, why}
function examInput(M,st,raw){
  const t=raw.trim().replace(/\s+/g,' ');if(!t)return{k:'empty'};
  if(st.lvl==='exec'){
    const x=M.items.find(it=>it.ctx==='#'&&evaluate(t,it.c,true).state==='done');if(x){const fresh=!st.done.has(x);st.done.add(x);return{k:fresh?'ok':'again',it:x}}
    if(/^conf\w*( t\w*)?$/i.test(t)){st.lvl='config';st.path='';return{k:'nav'}}
    if(/^(sh\w*|ping?|tra\w*|wr\w*|cop\w*|en\w*|dis\w*|cle\w*|deb\w*|un?|und\w*|ter\w*|rel\w*|era\w*|del\w*|dir|exi?|exit)( |$)|^conf\w* rep/i.test(t))return{k:'neutral'};
    return{k:'bad',why:'exec'};
  }
  {const z=obsVnos(M,st,t);if(z)return z}
  if(/^end$/i.test(t)){st.lvl='exec';st.path='';return{k:'nav'}}
  if(/^exi?t?$/i.test(t)){if(st.path)st.path=st.path.split('>').slice(0,-1).join('>');else st.lvl='exec';return{k:'nav'}}
  if(/^exit-(address-family|af-interface|af-topology)$/i.test(t)&&st.path.includes('>')){st.path=st.path.split('>').slice(0,-1).join('>');return{k:'nav'}}
  if(/^do \S/i.test(t)){const x=M.items.find(it=>jeShr(it)&&evaluate(t.slice(3),it.c,true).state==='done');if(!x)return{k:'neutral'};const fresh=!st.done.has(x);st.done.add(x);return{k:fresh?'ok':'again',it:x}}
  const hit=it=>evaluate(t,it.c,true).state==='done',segs=st.path?st.path.split('>'):[];
  // najprej trenutni način, nato nadrejeni (kot IOS: globalni ukaz iz podnačina zapusti podnačin)
  // cela prva beseda ima prednost pred okrajšavo: »zone security« v vmesniku ni okrajšan »zone-member security«
  const V=segs.concat('').map((_,i)=>{const P=segs.slice(0,segs.length-i).join('>');return M.items.filter(it=>it.ctx===P&&hit(it))}).filter(C=>C.length),b1=t.split(' ')[0].toLowerCase(),cela=V.find(C=>C.some(it=>it.c.src.some(x=>x.split(' ')[0].toLowerCase()===b1)));
  for(const C of cela?[cela]:V){
    const it=C.find(x=>!st.done.has(x))||C[0],fresh=!st.done.has(it);st.done.add(it);st.path=it.path||it.ctx;return{k:fresh?'ok':'again',it}}
  // v točki navodil je napačna vrednost zahtevanega ukaza (npr. clock, description) napaka, ne »naloga tega ne zahteva«
  const kan=iosPolno(t,M.child[st.path]||'(config)#',rHintOf(segs[0])),w1=x=>exCanon(x).split(' ').slice(0,/^no /i.test(x)?2:1).join(' '),miss=st.need&&[...st.need].some(it=>!st.done.has(it)&&it.ctx===st.path&&w1(ansOf(it.s)).startsWith(w1(kan)));
  if(vtyProsto(M,kan)){st.path=kan.toLowerCase();M.child[st.path]=devOf(M.items[0].s)+'(config-line)#';return{k:'neutral'}}
  if(vtyProsto(M,st.path)&&VTY_POD.test(kan))return{k:'neutral'};
  if((EX_OK.test(t)||EX_OK.test(kan))&&!miss)return{k:'neutral'};
  const other=M.items.find(hit);if(other&&M.adr&&/^network /i.test(kan)){const z=drugPot(M,st,t,kan);if(z&&z.k==='ok')return z} // »network« z masko je lahko tudi vrstica bazena DHCP
  if(other&&M.adr&&/^ip ospf (auth|message)/i.test(kan)){const z=drugPot(M,st,t,kan);if(z&&z.k==='bad')return z} // drug način overjanja na tej povezavi
  return other?{k:'bad',why:'ctx',it:other}:M.adr&&drugPot(M,st,t,kan)||{k:'bad'};
}
/* Druga pot do istega (zahteva uporabnika: svoj postopek; pri napaki mora vedeti, zakaj): ukaz je veljaven, naloga pa ga nima v rešitvi.
   M.adr() = vmesniki naprave [{ctx, n: ime, ip}] (mrAdr), M.strogo = naloga hoče prav to obliko, st.alt = že sprejeti taki ukazi.
   Vrne null ali {k:'ok', it, its} (zahteve so s tem izpolnjene) | {k:'neutral', opomba, cilj} (dela, a ne šteje) | {k:'bad', why:'pot', zakaj, cilj}; cilj = ukaz, ki mu velja namig.
   Besedila povedo, kaj je narobe, ne pravega ukaza ali vrednosti. */
function drugPot(M,st,raw,kan){
  const c=kan.toLowerCase(),pot=st.path||'',A=M.adr(),kr=n=>n.replace(/^GigabitEthernet/,'G').replace(/^Loopback/,'Lo').replace(/^Tunnel/,'Tu').replace(/^Vlan/,'VLAN '),I=(re,ctx)=>M.items.filter(it=>(!ctx||it.ctx===ctx)&&re.test(ansOf(it.s))),
    slabo=(zakaj,cilj)=>({k:'bad',why:'pot',zakaj,cilj}),dela=(opomba,cilj)=>({k:'neutral',opomba,cilj}),zad=x=>tokIos(x).pop().s,se=L=>L.find(it=>!st.done.has(it))||L[0];let m;
  // vmesnik, ki na napravi je, se lahko odpre, tudi če na njem ni naloge
  if(/^interface \S/.test(c)&&!/^interface range/.test(c)){const k=simClani(kan)[0];if(!A.some(a=>a.ctx===k))return null;st.path=k;M.child[k]=devOf(M.items[0].s)+'(config-if)#';return{k:'nav'}}
  // proces OSPF, ki že teče, se odpre zaradi overjanja MD5 za celo območje
  if(/^router ospf \S+$/.test(c)){if(!I(/^ip ospf authentication message-digest$/i).some(it=>ospfObm(M,it.ctx).some(y=>y[0]===c)))return null;st.path=c;M.child[c]=devOf(M.items[0].s)+'(config-router)#';return{k:'nav'}}
  // drug zapis istega ukaza (naslov namesto vmesnika, obseg iz delov …): šteje vedno, tudi kjer naloga sicer hoče svojo obliko
  const en=ENAKO_RE.test(c)?kan:ENAKO_RE.test(iosPolno(raw,'X(config)#',null))?iosPolno(raw,'X(config)#',null):null;
  if(en){const gl=/^(ip (dhcp|arp)|spanning-tree vlan)/i.test(en),e={r:raw,c:en,x:gl||!pot?[]:pot.split('>')},alt=st.alt||[],L0=mrIzM(M,it=>st.done.has(it)).concat(alt),R=L=>simOceni(M,L).rows.filter(x=>x.ok).map(x=>x.it),r0=new Set(R(L0)),nov=R(L0.concat(e)).filter(it=>!r0.has(it)&&!st.done.has(it));
    if(nov.length){if(gl)st.path='';st.alt=alt.concat(e);nov.forEach(it=>st.done.add(it));const rob=/^ip dhcp excluded-address (\S+)/i.exec(en);return{k:'ok',it:nov[0],its:nov,alt:true,...(rob&&dhcpRob(M).includes(ipN(rob[1]))?{opomba:OP_0}:{})}}
    if(/^ip dhcp excl/i.test(en)&&!alt.some(y=>y.c===en)){const X=M.items.filter(it=>/^ip dhcp excluded-address /i.test(ansOf(it.s))&&!st.done.has(it)),ob=t=>{const y=t.split(' ').slice(3).map(ipN);return[y[0],y[1]??y[0]]},[p,q]=ob(en),d=X.find(it=>{const[a,b]=ob(ansOf(it.s));return p>=a&&q<=b&&p<=q});if(d){st.path='';st.alt=alt.concat(e);return dela('Pravilno. Zahteva bo izpolnjena, ko bo izključen cel obseg.',d)}}}
  const ro=/^router (ospf|eigrp) (\S+)(>address-family ipv4 [^>]+)?$/.exec(pot),vm=/^interface /.test(pot);
  // MD5 na povezavi, kjer naloga hoče key chain, ali obratno
  if(vm&&M.izb!==1&&/^ip ospf (authentication (message-digest|key-chain)|message-digest-key )/.test(c)){const md=!/key-chain/.test(c),T=I(/^ip ospf (authentication (key-chain|message-digest)|message-digest-key )/i,pot).find(it=>/key-chain/i.test(ansOf(it.s))===md);
    return T?slabo(`Na tej povezavi naloga hoče overjanje ${md?'s key chain, ne z MD5':'z MD5, ne s key chain'}. Način mora biti na obeh koncih povezave enak.`,T):null}
  if(!(ro?/^(network \S+ \S+ area \S+|network \S+( \S+)?|(no )?passive-interface \S+|bfd all-interfaces|area \S+ authentication message-digest)$/:vm?/^ip ospf (\S+ area \S+|bfd)$/:/^$/).test(c))return null;
  const e={r:raw,c:kan,x:pot.split('>')},alt=st.alt||[],L0=mrIzM(M,it=>st.done.has(it)).concat(alt),R=L=>new Set(simOceni(M,L).rows.filter(x=>x.ok).map(x=>x.it)),r0=R(L0),nov=[...R(L0.concat(e))].filter(it=>!r0.has(it)&&!st.done.has(it));
  if(nov.length){if(M.strogo)return dela('Rezultat bi bil enak, naloga pa hoče drugo obliko ukaza.',nov[0]);st.alt=alt.concat(e);nov.forEach(it=>st.done.add(it));return{k:'ok',it:nov[0],its:nov,alt:true}}
  const vkl=(ip,a,w)=>{const v=ipN(w)+1;return Math.floor(ipN(ip)/v)===Math.floor(ipN(a)/v)},ipv=x=>/^\d+(\.\d+){3}$/.test(x),obm=it=>/ area (\S+)$/.exec(ansOf(it.s))[1],so=i=>/^Loopback/.test(i.n)?'':' Sosed bi bil v drugem območju, zato se sosedstvo ne bi vzpostavilo.';
  if(m=/^network (\S+) (\S+) area (\S+)$/.exec(c)){
    const V=I(new RegExp(`^ip ospf ${ro[2]} area \\S+$`,'i'));if(ro[1]!=='ospf'||!V.length||I(/^network /i,pot).length||!ipv(m[1])||!ipv(m[2])||(ipN(m[2])+1&ipN(m[2]))!==0)return null;
    const Z=A.filter(a=>a.ip&&vkl(a.ip,m[1],m[2])),na=a=>V.find(it=>it.ctx===a.ctx),kako='Naloga hoče, da OSPF vklopiš na samem vmesniku, ne z »network«.';
    if(!Z.length)return slabo(`Noben vmesnik te naprave nima naslova v ${m[1]} ${m[2]}, zato ukaz ne bi vključil ničesar. ${kako}`,se(V));
    const nap=Z.find(a=>na(a)&&obm(na(a))!==m[3]),tuj=Z.find(a=>!na(a)),cilj=se(Z.map(na).filter(Boolean).concat(V));
    if(nap)return slabo(`Območje ${m[3]} je napačno: ${kr(nap.n)} (${nap.ip}) po navodilih ni v njem.${so(nap)} ${kako}`,na(nap));
    if(tuj)return slabo(`V OSPF bi prišel tudi ${kr(tuj.n)} (${tuj.ip}), ki ga naloga v OSPF ne zahteva. ${kako}`,cilj);
    return dela(`Ukaz je pravilen in bi v OSPF vključil ${Z.map(a=>kr(a.n)).join(', ')}. ${kako} Zato ta zahteva ostane odprta.`,cilj)}
  if(m=/^ip ospf (\S+) area (\S+)$/.exec(c)){
    const V=I(/^network \S+ \S+ area /i).filter(it=>/^router ospf /.test(it.ctx)),i=A.find(a=>a.ctx===pot);if(!V.length||!i||!i.ip)return null;
    if(!V.some(it=>it.ctx==='router ospf '+m[1]))return slabo(`Proces OSPF ima v nalogi drugo številko, ne ${m[1]}.`,se(V));
    const K=V.filter(it=>{const x=ansOf(it.s).split(' ');return vkl(i.ip,x[1],x[2])});if(!K.length)return slabo(`Naloga vmesnika ${kr(i.n)} (${i.ip}) v OSPF ne zahteva.`,se(V));
    if(K.every(it=>obm(it)!==m[2]))return slabo(`Območje ${m[2]} je napačno: ${kr(i.n)} (${i.ip}) po navodilih ni v njem.${so(i)}`,K[0]);
    if(K.some(it=>st.done.has(it)))return dela(`${kr(i.n)} je v OSPF že vključen.`);
    st.alt=alt.concat(e);return dela('Pravilno. Zahteva bo izpolnjena, ko bodo v OSPF vsi vmesniki iz tega omrežja.',K[0])}
  if(m=/^area (\S+) authentication message-digest$/.exec(c)){const V=I(/^ip ospf authentication message-digest$/i);if(!V.length)return null;const Z=V.filter(it=>ospfObm(M,it.ctx).some(y=>y[0]===pot&&y[1]===m[1]));
    return Z.length?dela('Overjanje MD5 v tem območju je že vklopljeno.'):slabo(`V območju ${m[1]} ta naprava nima povezave, ki jo je treba overiti.`,se(V))}
  if(c==='ip ospf bfd'){const B=I(/^bfd all-interfaces$/i);return B.length?dela('Na tem vmesniku bi BFD delal, naloga pa ga hoče z enim ukazom za vse vmesnike OSPF.',B[0]):null}
  if(m=/^no passive-interface (\S+)$/.exec(c)){if(!alt.some(y=>/^passive-interface default$/i.test(y.c)&&y.x.join('>')===pot)||I(/^passive-interface /i,pot).some(it=>zad(ansOf(it.s))===zad(kan)))return null;st.alt=alt.concat(e);return dela('Pravilno, ker si prej naredil pasivne vse vmesnike.')}
  if((m=/^passive-interface (\S+)$/.exec(c))&&m[1]!=='default'){const D=I(/^passive-interface default$/i,pot);if(!D.length)return null;const n=I(/^no passive-interface /i,pot).find(it=>zad(ansOf(it.s))===zad(kan));
    return n?slabo('Na tem vmesniku mora biti sosed, zato ne sme biti pasiven.',n):dela('Pasiven bi bil samo ta vmesnik. Naloga hoče, da so privzeto pasivni vsi, tudi tisti, ki jih dodaš pozneje.',D[0])}
  return null}
// vmesniki v celoti nastavljene naprave za drugPot; o kot pri stanjeShow
function mrAdr(dev,M,sw,o={}){let R=null;return()=>{if(R)return R;const log=mrRazsiri(mrIzM(M)),N=o.mreza?o.mreza(()=>true):window.NALOGA.DEVS.includes(dev)?mr27(dev,(o.osnova?mrOsnova(dev,M,o.pok):[]).concat(log),mrVrata(M)):mrSama(dev,sw?'l3':'r',log,mrVrata(M));
  R=(N.D[dev]?[...N.D[dev].ifs.values()]:[]).map(i=>({ctx:'interface '+i.k,n:i.n,ip:i.ip}));R.L=(N.net.naprave.find(d=>d.id===dev)||{L:[]}).L;return R}}

// prosti način trenerja (kartice, scenariji): vsi ukazi naloge v poljubnem vrstnem redu, vsak v svojem načinu – kot na pravi napravi.
// exit, end in configure terminal niso naloge, ampak premikanje; show in ukazi načina # (ctx '#') veljajo kadar koli.
// items = ukazi po vrsti rešitve (I = indeksi izvirnih korakov), baza = poziv, če se naloga začne že v podnačinu
function prostModel(steps){
  const nav=s=>/^(end|exit(-\S+)?|conf\w*( t\w*)?|enable|disable)$/i.test(ansOf(s)),ex=s=>exMode(s[0])==='exec'||/^do /i.test(ansOf(s)),M=examModel(steps),L=M.items.filter(it=>it.ctx!=='#');
  steps.forEach((s,i)=>{if(ex(s)&&!nav(s))L.push({i,I:[i],s,ctx:'#',c:compile(s,'ios',s[0])})});
  const m=exMode(steps[0][0]);return{items:L.sort((a,b)=>a.i-b.i),child:M.child,lvl:m==='exec'?'exec':'config',baza:m!=='exec'&&m!=='config'?steps[0][0]:''}}
// N = {lvl, path} (spremeni ga), ima(it) = ukaz je že vpisan. Vrne {k:'empty'|'ok'|'again'|'nav'|'neutral'|'bad'|'red', it, why}; 'red' = pravilen, a pred njim nekaj manjka (it.pred)
function prostVnos(P,N,raw,ima){
  const t=raw.trim();if(!t)return{k:'empty'};
  const b=t.replace(/^do\s+/i,''),V=N.lvl==='exec'?[t,'do '+t]:b!==t?[t,b]:JE_SHOW.test(t)?[t,'do '+t]:[],E=P.items.filter(it=>it.ctx==='#'&&V.some(v=>evaluate(v,it.c,true).state==='done')),e=E.find(it=>!ima(it))||E[0];
  if(e&&jeShr(e)&&!ima(e)&&!P.red&&P.items.some(it=>it.ctx!=='#'&&it.s.k===e.s.k&&!ima(it)))return{k:'neutral',opomba:SHR_SE};
  if(e){const z=P.red&&!ima(e)&&prostPred(P,e,ima);return z?{k:'red',it:e,pred:z}:{k:ima(e)?'again':'ok',it:e}}
  const C={items:P.items.filter(it=>it.ctx!=='#'),child:P.child,adr:P.adr,strogo:P.strogo},st={lvl:N.lvl,path:N.path,done:new Set(C.items.filter(ima)),need:new Set(C.items),alt:N.alt},r=examInput(C,st,raw);
  if(r.k==='ok')for(const x of r.obs?r.its:[r.it]){const z=prostPred(P,x,ima);if(z)return{k:'red',it:x,pred:z}}
  N.lvl=st.lvl;N.path=st.path;if(st.alt)N.alt=st.alt;return r}
// ukaz, ki mora biti vpisan pred it: prejšnja (neoštevilčena) vrstica istega ACL ali shutdown pred no shutdown
function prostPred(P,it,ima){const a=ansOf(it.s),k=ordKey(it.s),st=x=>/^\d/.test(ansOf(x.s));
  // ponastavitev: clear in reload imata učinek šele po popravku, show pokaže novo stanje šele na koncu, staro pa je treba odstraniti prej
  if(P.red){const isti=x=>{const b=ansOf(x.s).toLowerCase(),m=SIM_ENA.exec(a),n=SIM_ENA.exec(b);return x.ctx===it.ctx&&(b.startsWith('no ')&&a.toLowerCase().startsWith(b.slice(3)+' ')||!!m&&!!n&&m[0].toLowerCase()===n[0].toLowerCase())}; // isti ukaz z drugo vrednostjo: velja zadnji
    const z=P.items.find(x=>x.i<it.i&&!ima(x)&&(it.ctx==='#'?x.ctx!=='#'||/^(do )?(show|ping|reload)\b/i.test(a):/^(no (router|address-family|interface|\d)|default |crypto key zeroize)/i.test(ansOf(x.s))||isti(x)));if(z)return z}
  if(/^(ip|ipv6) address \S/i.test(a)){const z=P.items.find(x=>x.ctx===it.ctx&&!ima(x)&&(PREJ.l2.test(ansOf(x.s))||PREJ.sub.test(ansOf(x.s))));if(z)return z}
  return P.items.find(x=>x!==it&&x.ctx===it.ctx&&!ima(x)&&(k&&x.i<it.i&&ordKey(x.s)===k&&!(st(x)&&st(it))||/^no shutdown$/i.test(a)&&/^shutdown$/i.test(ansOf(x.s))))||null}
// ali je način ukaza odprt (trenutni ali nadrejeni – globalni ukaz gre iz vsakega podnačina)
const prostTu=(N,it,P)=>it.ctx==='#'?N.lvl==='exec'||/^(do )?(show|ping|traceroute) /i.test(ansOf(it.s)):N.lvl==='config'&&(!it.ctx||N.path===it.ctx||N.path.startsWith(it.ctx+'>')||!!P&&vObsegu(P,N.path,it));
// ukaz lahko vpišeš kar pod odprtim obsegom samo, če ga naloga zahteva na vseh njegovih vratih
function vObsegu(P,p,it){const L=obsPoti(P,p);return!!L&&L.includes(it.ctx)&&L.every(x=>P.items.some(y=>y.ctx===x&&exCanon(ansOf(y.s))===exCanon(ansOf(it.s))))}
// ukazi, ki odprejo način ukaza it, od zunaj navznoter: [{c: ukaz, it?}]
function prostPot(P,N,it){if(prostTu(N,it,P))return[];if(it.ctx==='#')return[{c:'end'}];const O=N.lvl==='exec'?[{c:'configure terminal'}]:[],S=it.ctx?it.ctx.split('>'):[];
  S.forEach((_,k)=>{const p=S.slice(0,k+1).join('>');if(N.lvl==='config'&&(N.path===p||N.path.startsWith(p+'>')))return;const x=P.items.find(y=>y.path===p);if(x)O.push({c:x.c.src[0],it:x})});return O}

// načini ukaza it s pravimi imeni, od zunanjega navznoter: »crypto ikev2 keyring IKEv2_KEYRING« → »peer ANY«
const nacPot=(P,ctx)=>ctx.split('>').map((x,k,S)=>{const y=P.items.find(z=>z.path===S.slice(0,k+1).join('>'));return'»'+(y?y.c.src[0]:x)+'«'}).join(' → ');
// pravilen ukaz v napačnem načinu: Enter ne bi pomagal
const namNac=(t,tu)=>tu?t:t.replace(/Ukaz je videti pravilen – pritisni Enter\./,'Ukaz je pravilen, najprej odpri ta način.');
// rešitev: najprej ukazi, ki odprejo način (tudi že vpisani), nato sam ukaz
const potHtml=O=>O.length?O.map(x=>`<code>${esc(x.c)}</code>`).join(', ')+', nato ':'';
// kateri od neopravljenih ukazov je uporabnik poskušal vpisati (za »Namig«, »Rešitev« in štetje napak):
// L = [{c: compile(…), ctx}], pot = trenutni način, prav(it) = ukaz spada k temi, ki jo uporabnik nastavlja (undefined, dokler teme ni)
// največ ujemajočih začetnih besed, nato isti način in skupne vrednosti. null = ni podobnega
// Ena sama beseda ne sme zamenjati protokola (zahteva uporabnika): »authentication« na vmesniku pri OSPF ni crypto ikev2 profile, ampak ip ospf authentication – šteje tudi beseda sredi ukaza tega načina ali te teme
function ciljUkaz(raw,L,pot,prav){
  raw=(raw||'').trim();if(!raw)return null;const T=tokIos(raw).map(t=>t.s),raz=(a,b)=>{const D=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=D[0];D[0]=i;for(let j=1;j<=b.length;j++){const q=D[j];D[j]=Math.min(D[j]+1,D[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=q}}return D[b.length]};let b=null,bs=0;
  L.forEach(it=>{const r=evaluate(raw,it.c,true);let k=r.state==='bad'?Math.max(0,r.fail):r.state==='empty'?0:T.length;const W=it.c.specs.reduce((m,S)=>{const w=(Array.isArray(S)?S:[]).map(x=>x&&x.s!==undefined?x.s:x);return m.length?m:w},[]);
    if(!k&&W[0]&&T[0].length>3&&raz(T[0],String(W[0]))<=2)k=1; // zatipkana prva beseda (netwrok)
    const tu=it.ctx===undefined||it.ctx===pot,nad=!tu&&pot&&(it.ctx===''||pot.startsWith(it.ctx+'>')),tema=!prav||prav(it);
    if(!k||k<2&&r.state!=='done'&&!tu&&!nad&&prav&&!tema){const j=T[0].length>3&&/^[a-z]/i.test(T[0])&&(tu||prav&&tema)?W.findIndex((w,i)=>i&&String(w).toLowerCase().startsWith(T[0].toLowerCase())):-1;if(j<0)return;
      let n=1;while(n<T.length&&W[j+n]!==undefined&&String(W[j+n]).startsWith(T[n]))n++;const sc=(tu?3.1:1)+n-1+(prav&&tema?1:0);if(sc>bs+1e-9){bs=sc;b=it}return}
    // zatipkana naslednja beseda (ip ospf authentikation) kaže na ukaz, ki ima tam podobno besedo
    const zat=T[k]&&T[k].length>3&&/^[a-z-]+$/.test(W[k]||'')&&raz(T[k],W[k])<=2?1.2:0;
    const vr=T.filter(t=>/\d/.test(t)&&W.includes(t)).length,na=tu?1.4:nad?.6:0,sc=k*2+zat+vr*1.5+na-(na<1&&k<2&&T.length>1?1:0)+(prav&&tema?k<2?1:.5:0);
    if(sc>bs+1e-9){bs=sc;b=it}});
  return b}
/* Vrstni red namigov (zahteva uporabnika): namig ostane pri temi, ki jo uporabnik pravkar nastavlja, dokler ni končana, šele nato gre na naslednjo.
   Tema ukaza = protokol iz naslova naloge (nal), sicer prevladujoča tema ukazov te naloge; brez nal tema ukaza. Teme si sledijo kot razdelki pole. */
const TEM_RED=['Osnove in dostop','VLAN, trunk in VTP','EtherChannel','STP in MST','Naslovi vmesnikov','L3 stikalo in SVI','Router-on-a-stick','HSRP in VRRP','IPv6','DHCP','Statično usmerjanje','OSPF','EIGRP','BGP','Redistribucija in route-map','GRE in IPsec','Varnost L2','NAT','ACL'];
function temeNalog(SS,nal){
  const T=SS.map((_,i)=>(classify(SS,i,'ios')||{}).t||'');if(!nal)return T;
  const N={},pom=/^(|Naslovi vmesnikov|Statično usmerjanje|ACL|L3 stikalo in SVI|Redistribucija in route-map)$/;nal.forEach((n,i)=>{const x=N[n]=N[n]||{};x[T[i]]=(x[T[i]]||0)+1});
  const ime=n=>{if(/^Redistribucija/.test(n))return'Redistribucija in route-map';if(/^Osnove$/.test(n))return'Osnove in dostop';const m=/\b(OSPF|EIGRP|BGP)\b/.exec(n);if(m)return m[1];
    const E=Object.entries(N[n]).sort((a,b)=>b[1]-a[1]);return(E.find(([t])=>!pom.test(t))||E.find(([t])=>t)||[''])[0]},I={};
  return nal.map(n=>I[n]===undefined?I[n]=ime(n):I[n])}
// je(it,t): ukaz spada k temi; po(it,t,L): tema po vpisanem ukazu (vmesnik je lahko skupen več temam); nasl(L,t,pot): ukaz za namig, L = še neopravljeni; po končani temi gre naprej po poli, preskočene teme so na koncu
function TemeRed(M,SS,nal){
  const G=temeNalog(SS,nal),r=t=>{const i=TEM_RED.indexOf(t);return i<0?TEM_RED.length:i},T=new Map(M.items.map(it=>[it,[...new Set(it.I.map(i=>G[i]))].sort((a,b)=>r(a)-r(b))])),je=(it,t)=>t!=null&&(T.get(it)||[]).includes(t);
  return{je,po(it,t,L){const X=(T.get(it)||[]).filter(x=>L.some(y=>je(y,x)));return X.includes(t)?t:X.length?X[0]:je(it,t)?t:(T.get(it)||[])[0]},
    nasl(L,t,pot){let C=L.filter(x=>je(x,t));if(!C.length){const R=L.map(x=>r(T.get(x)[0])),V=t==null?[]:R.filter(x=>x>r(t)),n=Math.min(...(V.length?V:R)),z=(L.find(x=>r(T.get(x)[0])===n)||{});t=(T.get(z)||[])[0];C=L.filter(x=>T.get(x)[0]===t)}
      // ukaz, ki je skupen več temam (interface), šteje na mestu, kjer ga potrebuje ta tema – ne pri naslovih
      const m=x=>{const i=x.I.find(i=>G[i]===t);return i===undefined?x.i:i},f=x=>SS[m(x)].f;C=C.slice().sort((a,b)=>m(a)-m(b));
      return C[0]&&pot&&C.find(x=>x.ctx===pot&&f(x)===f(C[0]))||C[0]||L[0]||null}}}

// protokol pod »router« za pomoč IOS: zadnji »router ospf|eigrp|bgp« pred korakom na isti napravi
const rHintOf=a=>{const m=(a||'').toLowerCase().match(/^router (ospf|eigrp|bgp) (\S+)/);return m?(m[1]==='eigrp'&&!/^\d+$/.test(m[2])?'eigrpn':m[1]):null};
const devOf=s=>s[0].replace(/[(#>].*$/,'');
// protokol, pod katerim je ukaz; velja samo v načinih usmerjevalnega protokola (v bazenu DHCP za »router ospf« ga ni)
function routerHint(SS,i){if(!/\(config-(router|rtr)/.test(SS[i][0]))return rHintOf(ansOf(SS[i]))||null;for(let k=i;k>=0&&devOf(SS[k])===devOf(SS[i]);k--){const h=rHintOf(ansOf(SS[k]));if(h)return h;if(/^(interface|line |vlan )/i.test(ansOf(SS[k])))return null}return null}

/* ---------- naloga 2027: točke navodil ---------- */
// model cele naprave (osnove + vzorčna konfiguracija + dodatek), vsak ukaz ima točko it.pid; ukaz, ki samo odpre način, je brez točke
const NAL={};
function nalogaDev(d){
  if(NAL[d])return NAL[d];
  const T=window.TRACKS.find(t=>t.id==='t26').labs,own=T.find(l=>l.id!=='t26-osnove'&&l.dev[0]===d).steps,base=T.find(l=>l.id==='t26-osnove').steps.filter(s=>!EX_NAV.test(ansOf(s)));
  // globalni ukazi dobijo globalni poziv, tudi če so v vaji vtipkani iz podnačina
  const steps=[...[own[0],...base,...own.slice(1)].map(s=>[s.g?d+'(config)#':s[0].replace(/^[^(#]+/,d),...s.slice(1)]),...window.NALOGA.dod(d)],M=examModel(steps);
  M.items.forEach(it=>{it.pid=it.path&&M.items.some(x=>x.ctx===it.path||x.ctx.startsWith(it.path+'>'))?'':window.NALOGA.kam(d,it.ctx,exCanon(ansOf(it.s)))});
  return NAL[d]={steps,M}}
const nalogaNeed=(d,pid)=>new Set(nalogaDev(d).M.items.filter(it=>it.pid===pid));
const nalogaDevs=pid=>window.NALOGA.DEVS.filter(d=>nalogaNeed(d,pid).size);
// koraki za rešitev: zahtevani ukazi in odpiralci njihovih načinov
function needSteps(M,need){const keep=new Set(M.items.filter(it=>need.has(it)||(it.path&&[...need].some(x=>x.ctx===it.path||x.ctx.startsWith(it.path+'>'))))),out=[];
  const go=c=>M.items.forEach(it=>{if(keep.has(it)&&(it.ctx===c||(!c&&it.ctx==='#'))){out.push(it.s);if(it.path)go(it.path)}});go('');return out}
/* ---------- show: simulacija izpisov ---------- */
// geslo tipa 7, kot ga izpiše naprava s service password-encryption
const type7=s=>{const K='dsfd;kfoA,.iyewrkldJKDHSUBsgvca69834ncxv9873254k;fg87';return'08'+[...s].map((c,i)=>(c.charCodeAt(0)^K.charCodeAt((8+i)%K.length)).toString(16).padStart(2,'0').toUpperCase()).join('')};
const RUN_ORD=[/^(no )?service/,/^hostname/,/^logging buffered/,/^enable/,/^aaa/,/^clock/,/^(no )?ip domain/,/^(no )?ip dhcp/,/^login/,/^ipv6 unicast/,/^key chain/,/^errdisable/,/^username/,/^spanning-tree/,/^vlan/,/^track/,/^crypto/,/^interface/,/^router/,/^ip default-gateway/,/^ip nat/,/^ip route/,/^ip ssh/,/^ip access-list/,/^access-list/,/^logging/,/^snmp/,/^banner/,/^line/,/^ntp/];
const IF_ORD=['loopback','port-channel','tunnel','gigabitethernet','vlan'];
// show running-config naprave iz navodil 2027 (brez dodatnih tem 7. sklopa); mut = [[način, ukaz|null, novi ukaz|null]]
function showRun(d,mut){
  const {M}=nalogaDev(d),need=new Set(M.items.filter(it=>it.pid&&!/^7[a-m]/.test(it.pid)&&it.ctx!=='#')),keep=new Set(needSteps(M,need));
  return runText(runTree(M.items.filter(it=>keep.has(it.s)),mut,d))}
// ukazi → drevo [{a, L:[…]}]; mut glej zgoraj
function runTree(items,mut,d){
  const top=[],by={};let left=(mut||[]).slice();
  const has=(p,c)=>!c?p==='':p===c||p.endsWith('>'+c);
  items.forEach(it=>{let a=ansOf(it.s);const hit=left.find(m=>m[1]&&has(it.ctx,m[0])&&exCanon(m[1])===exCanon(a));
    if(hit){left=left.filter(m=>m!==hit);if(hit[2]===null)return;a=hit[2]}
    if(/^(no shutdown|shutdown|crypto key|vtp |ip routing$)/.test(a))return;
    const n={a,L:[]};if(it.path)by[it.path]=n;const p=it.ctx?by[it.ctx]:null;(p?p.L:top).push(n)});
  left.forEach(m=>{if(m[1]!==null)throw new Error(`showRun ${d}: ni ukaza »${m[1]}« (${m[0]})`);by[m[0]].L.push({a:m[2],L:[]})});
  // interface range → posamezni vmesniki
  const out=[],ifn=a=>out.find(x=>x.a.toLowerCase()===a.toLowerCase())||(out.push({a,L:[]}),out[out.length-1]);
  top.forEach(n=>{const r=n.a.match(/^interface range (\S+\/)(\d+)-(\d+)$/i);
    if(r)for(let i=+r[2];i<=+r[3];i++)ifn('interface '+r[1]+i).L.push(...n.L);else if(/^interface /i.test(n.a))ifn(n.a).L.push(...n.L);else out.push(n)});
  return out}
function runText(out){
  const rk=a=>{const i=RUN_ORD.findIndex(re=>re.test(a));return i<0?99:i},ik=a=>{const m=a.toLowerCase().match(/^interface ([a-z-]+)([\d/.]+)/);return m?IF_ORD.indexOf(m[1])*1e6+m[2].split(/[/.]/).reduce((s,x)=>s*100+ +x,0):0};
  out=out.map((n,i)=>({n,i})).sort((x,y)=>rk(x.n.a)-rk(y.n.a)||ik(x.n.a)-ik(y.n.a)||x.i-y.i).map(x=>x.n);
  const hide=a=>a.replace(/^line console/,'line con').replace(/\bsecret (\S+)$/,'secret 9 $9$kR2v8TqLm1xZcE$Yt5nPzW0sQe7uJbA4hDfGiKoMlRxVyNc3BwUaTg6E2I').replace(/\b(password|key-string) (\S+)$/,(_,k,v)=>`${k} 7 ${type7(v)}`).replace(/^banner motd #(.*)#$/,'banner motd ^C$1^C').replace(/:db8:/,':DB8:');
  const T=[],put=(n,k)=>{T.push(' '.repeat(k)+hide(n.a));n.L.forEach(x=>put(x,k+1))};let block=true;
  out.forEach(n=>{if(n.L.length||block)T.push('!');put(n,0);block=n.L.length>0});
  return`Building configuration...\n\nCurrent configuration : ${T.join('\n').length+212} bytes\n!\nversion 17.12\n${T.join('\n')}\n!\nend`;
}
// | include, exclude, begin, section, count
function showPipe(out,spec){
  const m=spec.trim().match(/^(\S+)\s+(.+)$/),K=['begin','count','exclude','include','section'].filter(k=>m&&k.startsWith(m[1].toLowerCase()));
  if(K.length!==1)return null;let inv=false,pat=m[2];
  if(K[0]==='section'){const x=pat.match(/^(include|exclude)\s+(.+)$/);if(x){inv=x[1]==='exclude';pat=x[2]}}
  let re;try{re=new RegExp(pat)}catch(e){return null}const L=out.split('\n'),ind=l=>l.match(/^ */)[0].length;
  if(K[0]==='include')return L.filter(l=>re.test(l)).join('\n');
  if(K[0]==='exclude')return L.filter(l=>!re.test(l)).join('\n');
  if(K[0]==='count')return`Number of lines which match regexp = ${L.filter(l=>re.test(l)).length}`;
  if(K[0]==='begin'){const i=L.findIndex(l=>re.test(l));return i<0?'':L.slice(i).join('\n')}
  const R=[];let lim=-1;L.forEach(l=>{if(lim>=0&&l.trim()&&ind(l)>lim){if(!inv)R.push(l);return}lim=-1;if(l.trim()&&re.test(l)){lim=ind(l);if(!inv)R.push(l)}else if(inv)R.push(l)});return R.join('\n');
}
// ---------- show med vajo: izpis iz tega, kar je na napravi že nastavljeno ----------
const ipN=t=>t.split('.').reduce((s,x)=>s*256+ +x,0),ipS=n=>[24,16,8,0].map(b=>Math.floor(n/2**b)%256).join('.'),mLen=m=>ipN(m).toString(2).replace(/0/g,'').length,netOf=(ip,m)=>{const z=2**(32-mLen(m));return ipS(Math.floor(ipN(ip)/z)*z)};
// globalni ukazi, ki so v vajah lahko vtipkani iz podnačina
const GLOB=/^(ntp |ip (route |routing$|dhcp (excluded|pool|snooping vlan|snooping$)|default-gateway|nat (inside source|pool)|access-list|domain|ssh|t?ftp|prefix-list|sla|http)|no ip (domain|http|dhcp snooping info)|ipv6 (unicast|route )|vtp |spanning-tree (mst \d|mode|vlan)|errdisable|username |enable |service |clock |logging (buffered|host|trap|source)|banner |snmp-server|crypto |track \d|router |key chain|monitor session|lldp run|tftp-server|login (block|on-)|aaa |access-list |hostname )/i;
// model naprave iz korakov vaje (samo koraki te naprave; indeksi ostanejo iz SS)
function stanjeModel(SS,dev,modeOf){
  const L=SS.map((s,i)=>({s,i})).filter(x=>modeOf(x.i)==='ios'&&(devOf(x.s)===dev||/^(Router|Switch)$/.test(devOf(x.s))));
  const M=examModel(L.map(({s})=>[s.g||(s.g===undefined&&GLOB.test(ansOf(s))&&/\(config-(if|line|vlan|std|ext|subif|track)/.test(s[0]))?dev+'(config)#':s[0],...s.slice(1)]));
  M.items.forEach(it=>{it.K=it.I.map(k=>L[k].i)});return M}
// izpis show, ping ali traceroute med vajo: mreža (mreza.js) se sestavi iz že vnesenih ukazov; it → ima(it) = ukaz je nastavljen.
// o.mreza(vneseni) = mreža scenarija; o.osnova = naprava je že nastavljena, manjka le to, kar zahteva naloga (kartice, posamezne vaje); o.pok = vrstice z napako
const MRZ={k:null,N:null,O:null};
function mrIzpis(k,N,dev,raw){if(k===null||MRZ.k!==k){MRZ.N=N();MRZ.k=k;MRZ.O={}}MRZ.O.zg=typeof CMDH==='undefined'?[]:CMDH.L; // CMDH v izseku za teste ni
  return mrUkaz(MRZ.N,dev,raw,MRZ.O)||{k:'bad',t:'% Tukaj delajo samo show, ping in traceroute.'}}
function stanjeShow(raw,dev,M,ima,sw,o={}){
  const D=M.items.map((it,i)=>ima(it)?i:-1).filter(i=>i>=0),je=it=>ima(it),dod=o.dod||[],log=()=>mrRazsiri(mrIzM(M,je)).concat(dod);if(!M.kl)M.kl=++MRKL;
  return mrIzpis([M.kl,dev,D.join(),dod.length?JSON.stringify(dod):''].join('|'),()=>o.mreza?o.mreza(ima,dod):window.NALOGA.DEVS.includes(dev)?mr27(dev,(o.osnova?mrOsnova(dev,M,o.pok):[]).concat(log()),mrVrata(M)):mrSama(dev,sw?'l3':'r',log(),mrVrata(M)),dev,raw)}
let MRKL=0;
const JE_SHOW=/^(do\s+)?(sh(o|ow)?|ping?|trac(e(r(o(u(te?)?)?)?)?)?)\s+\S/i;
// »show« brez »do« v konfiguracijskem načinu: v vaji dela, na napravi pa ne
const brezDo=(raw,pr)=>/\(config/.test(pr)&&/^(sh(o|ow)?|ping?|trac(e(r(o(u(te?)?)?)?)?)?)\s/i.test(raw);
const PRAZNO='(ni izpisa – tega na napravi še ni)';
// zapis v zgodovino terminala: ukaz, opomba in izpis
// kar naprava izpiše po sprejetem ukazu: show in ping izpis, pri nastavitvenih ukazih sporočilo; doda se pod zadnjo vrstico zgodovine
// izpis show, ping in »?«: pokaže se od začetka in ima prostor – razred izpis stisne razlago ob terminalu (navodil naloge ne: ta se ne smejo premikati), dokler ne vpišeš ukaza, ki ni show, ali klikneš navodil
const histNa=h=>{const d=h.lastElementChild;h.scrollTop=d&&d._izp?Math.max(0,d.offsetTop-4):h.scrollHeight;h._pro=h.scrollTop};
// mesto v zgodovini terminala: h._poz = kamor se je uporabnik pomaknil sam (null = na koncu oziroma na začetku zadnjega izpisa). Ob menjavi naprave ali naloge ostane, kjer je bil (zahteva 31. 12. 2026)
const histPoz=h=>{if(!h.isConnected||!h.clientHeight)return;const d=h.lastElementChild,t=h.scrollTop;h._poz=(d&&d._izp?Math.abs(t-h._pro)<2:h.scrollHeight-t-h.clientHeight<4)?null:t},histVrni=h=>{if(h._poz==null)histNa(h);else h.scrollTop=h._poz};
const izpisProc=h=>{for(const x of[h.closest('.tr'),h.closest('.xwork')])if(x)x.classList.remove('izpis')};
function izpisNa(h){const d=h.lastElementChild;if(!d)return;d._izp=1;for(const x of[h.closest('.tr'),h.closest('.xwork')])if(x)x.classList.add('izpis');histNa(h);const k=h.closest('.xwork .kar');if(k)k.scrollTop=k.scrollHeight}
function odziv(hist,raw,gled,ime,odz){let t='';try{if(JE_SHOW.test(raw)){const r=gled();t=r.k==='out'?r.t||PRAZNO:''}else t=(odz&&odz())||mrOdziv(raw,ime)}catch(e){console.error(e)}
  if(t&&hist.lastElementChild){hist.lastElementChild.insertAdjacentHTML('beforeend',`<pre class="sout${napRaz(t)}">${esc(t)}</pre>`);if(JE_SHOW.test(raw))izpisNa(hist);else hist.scrollTop=hist.scrollHeight}}
function showHist(hist,pr,raw,r){const d=document.createElement('div');d.className='hl';d.innerHTML=`<span class="pr">${esc(pr)}</span> <span>${esc(raw)}</span>${[r.note,brezDo(raw,pr)?'na napravi: do '+raw.trim():''].filter(Boolean).map(x=>` <em>${esc(x)}</em>`).join(' ·')}<pre class="sout${napRaz(r.t||PRAZNO)}">${esc(r.t||PRAZNO)}</pre>`;
  hist.appendChild(d);while(hist.children.length>60)hist.firstChild.remove();izpisNa(hist)}

// izvede show ukaz: outs = {ukaz: izpis}, run = besedilo running-config; vrne {k:'empty'|'out'|'bad'|'na', t, key}
function showExec(raw,outs,run){
  let t=raw.trim().replace(/^do\s+/i,'');if(!t)return{k:'empty'};
  const i=t.indexOf('|'),base=(i<0?t:t.slice(0,i)).trim(),pipe=i<0?null:t.slice(i+1),T=tokIos(base).map(x=>x.s);
  if(!(T[0].length>1&&'show'.startsWith(T[0])))return{k:'bad',t:/^conf/i.test(T[0])?'Tukaj samo gledaš – konfiguracijo popraviš na koncu.':'V tem terminalu delajo samo ukazi show, ping in traceroute.'};
  let o=null,key='';
  if(T[1]&&T[1].length>1&&'running-config'.startsWith(T[1])){key='show running-config';
    if(T.length===2)o=run;
    else if(T.length===4&&T[2].length>1&&'interface'.startsWith(T[2])){key+=' interface';const L=run.split('\n'),a=L.findIndex(l=>l.toLowerCase()==='interface '+T[3]);if(a<0)return{k:'bad',t:'% Invalid input detected – vmesnika v konfiguraciji ni.'};
      let b=a+1;while(/^ /.test(L[b]))b++;const t=L.slice(a,b).join('\n');o=`Building configuration...\n\nCurrent configuration : ${t.length+36} bytes\n!\n${t}\nend`}
    else return{k:'bad',t:'% Invalid input detected – poskusi z »| section …« ali »interface …«.'}}
  else{key=Object.keys(outs).find(c=>evaluate(base,compile(['X#','',c],'ios','X#'),true).state==='done');if(key!==undefined)o=outs[key]}
  if(o===null){const S=iosStatic('exec',null,T,'',false);return!S?{k:'bad',t:'% Invalid input detected.'}:!S.leaf&&!S.cr?{k:'bad',t:'% Incomplete command.'}:{k:'na',t:'Ukaz je pravi, a tu njegov izpis ni pripravljen. Poskusi drugega ali show running-config.'}}
  if(pipe!==null){o=showPipe(o,pipe);if(o===null)return{k:'bad',t:'% Invalid input detected – za | uporabi include, exclude, begin, section ali count.'}}
  return{k:'out',t:o,key};
}

/* ---------- ekstremni način: simulator naprav brez odziva, ocena po oddaji ---------- */
// vtipkan ukaz → polne besede po seznamih IOS (data-ios.js); v = 3 cel ukaz, 2 nedokončan, 1 konec ni popisan; null = neznan
function iosKanon(T,raw,F){ // F = {k, L}: do katere besede seznam ukaz pozna in kaj bi tam lahko bilo (za zatipk)
  const O=raw.trim().split(/\s+/).flatMap(t=>{const m=!/^g7\d\d[a-z]/i.test(t)&&t.match(/^([a-z-]+?)(\d.*)$/i); /* g729a je kodek, ne vmesnik */return m&&(ifAlias(m[1].toLowerCase())||/^null0$/i.test(t))?[m[1],m[2]]:[t]}),out=[];
  let path='',num=null;const go=p=>{path=T['>'+p]||p};
  for(let k=0;k<O.length;k++){const t=O[k];
    if(num){if(!/^\d/.test(t))return null;out[out.length-1]+=t;num=null;go(path+' <if>');continue}
    const L=T['?'+path]?null:T[path];if(!L){let g=k;for(let P=path,x;g<O.length&&T[P]&&(x=iosSeg(T[P],O[g]));g++)P=P?P+' '+x:x;/* g = koliko besed seznam pozna tudi skozi odprta mesta */return{txt:[...out,...O.slice(k)].join(' '),v:1,z:k,g,o:!!T['?'+path]}}const seg=iosSeg(L,t);if(!seg){if(F&&(!F.L||k>=F.k)){F.L=k===F.k?[...(F.L||[]),...L]:L;F.k=k;F.O=O}return null}
    if(/^LINE/.test(seg))return{txt:[...out,...O.slice(k)].join(' '),v:3};
    if((seg==='no'||seg==='default')&&!k&&(!T[seg]||seg==='default'&&!/^in/i.test(O[1]||''))){out.push('no');continue}
    if(window.IOSIF[seg]&&path){num=seg;out.push(seg);continue} // »tunnel source …« na začetku ni ime vmesnika
    out.push(IOS_PH.test(seg)||/:$/.test(seg)?t:seg);go(path?path+' '+seg:seg)}
  const L=T['?'+path]?null:T[path];return{txt:out.join(' '),v:num?2:!L?1:L.some(([w])=>w==='<cr>')||(out[0]==='no'&&T['no '+path])?3:2}}
// ukazi, ki odprejo način: [regex, ime načina v pozivu, starši (načini, v katerih velja)]
const SIM_ODPRI=[[/^interface range /,'config-if-range'],[/^interface \S+\.\d+$/,'config-subif'],[/^interface \S/,'config-if'],[/^router \S+ \S/,'config-router'],[/^ipv6 router \S+ \S/,'config-rtr'],[/^line \S+ \d/,'config-line'],[/^vlan \d[\d,-]*$/,'config-vlan'],
 [/^ip dhcp pool \S/,'dhcp-config'],[/^ip access-list standard \S/,'config-std-nacl'],[/^ip access-list extended \S/,'config-ext-nacl'],[/^ipv6 access-list \S/,'config-ipv6-acl'],[/^key chain \S/,'config-keychain'],[/^key \d+$/,'config-keychain-key','config-keychain'],
 [/^crypto ikev2 proposal \S/,'config-ikev2-proposal'],[/^crypto ikev2 policy \S/,'config-ikev2-policy'],[/^crypto ikev2 keyring \S/,'config-ikev2-keyring'],[/^crypto ikev2 profile \S/,'config-ikev2-profile'],[/^peer \S/,'config-ikev2-keyring-peer','config-ikev2-keyring'],
 [/^crypto ipsec transform-set \S+ \S/,'cfg-crypto-trans'],[/^crypto ipsec profile \S/,'ipsec-profile'],[/^spanning-tree mst configuration$/,'config-mst'],[/^address-family \S/,'config-router-af','config-router'],[/^af-interface \S/,'config-router-af-interface','config-router-af'],[/^topology \S/,'config-router-af-topology','config-router-af'],
 [/^track \d+ \S/,'config-track'],[/^ip sla \d+$/,'config-ip-sla'],[/^icmp-echo \S/,'config-ip-sla-echo','config-ip-sla'],[/^archive$/,'config-archive'],[/^aaa common-criteria policy \S/,'config-cc-policy'],[/^template \S/,'config-template'],[/^route-map \S/,'config-route-map'],
 [/^class-map \S/,'config-cmap'],[/^policy-map \S/,'config-pmap'],[/^class \S/,'config-pmap-c','config-pmap'],[/^police \S/,'config-pmap-c-police','config-pmap-c'],[/^vrf definition \S/,'config-vrf'],[/^address-family \S/,'config-vrf-af','config-vrf'],[/^ipv6 dhcp pool \S/,'config-dhcpv6'],[/^radius server \S/,'config-radius-server'],[/^zone security \S/,'config-sec-zone'],[/^zone-pair security \S/,'config-sec-zone-pair'],[/^time-range \S/,'config-time-range'],[/^ipv6 nd raguard policy \S/,'config-nd-raguard'],[/^flow exporter \S/,'config-flow-exporter'],[/^flow monitor \S/,'config-flow-monitor'],
 [/^object-group network \S/,'config-network-group'],[/^object-group service \S/,'config-service-group'],[/^event manager applet \S/,'config-applet'],[/^control-plane$/,'config-cp'],[/^parser view \S/,'config-view'],[/^parameter-map type inspect \S/,'config-profile'],[/^log config$/,'config-archive-log-cfg','config-archive'],[/^tcp-connect \S/,'config-ip-sla-tcp','config-ip-sla'],[/^udp-jitter \S/,'config-ip-sla-jitter','config-ip-sla'],
 [/^aaa server radius dynamic-author$/,'config-locsvr-da-radius'],[/^aaa group server radius \S/,'config-sg-radius'],[/^monitor session \d+ type erspan-source/,'config-mon-erspan-src'],[/^destination$/,'config-mon-erspan-src-dst','config-mon-erspan-src']];
// vrsta načina za pot [ukazi, ki so ga odprli]: address-family je pod EIGRP drug način kot pod VRF
const simNacin=z=>z.reduce((P,k)=>[...P,SIM_ODPRI.find(([re,,p])=>re.test(k)&&(!p||P.some(y=>y&&y[1]===p)))],[]).pop();
// stanje naprave: {lvl, path:[{k, m}], name, log:[{r vtipkano, c polno, x kontekst, o odpiralec}]}
function simNova(t){return{lvl:'exec',path:[],name:t==='r'?'Router':'Switch',ime0:t==='r'?'Router':'Switch',log:[],zg:[]}}
function simPoziv(s){return s.lvl==='exec'?s.name+'#':s.name+(s.path.length?`(${s.path[s.path.length-1].m})#`:'(config)#')} // function (ne const), ker jo uporabljata tudi mreza.js in reset.js
const simHint=s=>s.path.length?rHintOf(s.path[0].k):null;
// protokol, v katerem je bila i-ta shranjena vrstica terminala (zadnji »router …« pred njo)
function zgHint(Z,i){if(!/\(config-router/.test(Z[i][0]))return null;while(i--){const K=iosTrees('config').map(T=>iosKanon(T,Z[i][1].trim())).find(x=>x&&/^router \S+ \S/.test(x.txt));if(K)return rHintOf(K.txt)}return null}
// znak, ki ga ukazna vrstica IOS ne pozna (š, ž, –, “ …); dovoljen je samo v prostem besedilu in komentarju. Tak ukaz naprava zavrne, v konfiguracijo ne pride
const PROSTO_B=/^(do )?(no )?(!|des(c\w*)? |bann\w* |snmp\S* (loc|con)\w* |access-l\w* \S+ rem\w* |(\d+ )?rem\w* )/i,tujZnak=t=>!PROSTO_B.test(t)&&/[^\x20-\x7e]/.test(t);
// kaj naprava odgovori na tak ukaz: strešica stoji pod prvim neveljavnim znakom. Izpiše se tudi, ko se terminal obnovi iz shranjenih vrstic
// sporočilo naprave o napaki (% Invalid input …, % Incomplete command.) je rdeče, obvestila (% Generating …) niso
const napRaz=t=>/^\s*(\^\s*\n)?% ?(?!Key pair|All RSA|Generating|The key|OSPF|Type )/.test(t||'')||/^(BGP is already running|ping: |.*command not found)/i.test(t||'')?' napi':'';
function tujIzpis(pr,raw,h){const T=tujZnak(raw.trim()),z=T?null:zavrne(pr,raw,h);return z&&z.u?z.u:T||z?' '.repeat([...pr].length+1+(T?[...raw].findIndex(c=>/[^\x20-\x7e]/.test(c)):z.i))+"^\n% Invalid input detected at '^' marker.":''}
/* Ukaz, ki ga naprava v tem načinu ne pozna, zavrne takoj tudi Ekstremno (zahteva uporabnika 31. 12. 2026): neznana beseda, napačen način, dvoumna okrajšava, nedokončan ukaz – sporočila kot na napravi.
   Ukaz, ki ga naprava sprejme, a za nalogo ni pravi, ostane tiho do oddaje. Vrne {i: mesto strešice} ali {u: celo sporočilo}, sicer null. Česar seznami data-ios.js ne poznajo, IOS pa (IOS_SE), ne zavrne. */
const IOS_SE={exec:'access-profile access-template app-hosting call calendar callhome cns crypto diagnostic dot1x eigrpeem emm event format fsck guestshell hw-module install ip isdn issu license lig lock login microcode monitor mpls mrinfo mtrace name-connection onep pad platform power ppp pwd redundancy request rlogin sdlc set software squeeze start-chat systat tarp tclsh test tunnel udp upgrade voice where which-route who x3 xconnect',
 config:'access-session address-family appfw authentication bba-group boot-start-marker bridge bridge-domain buffers busy-message call-home chat-script class cns connect control-plane controller cts default-value define destination device-sensor device-tracking dialer dialer-list dss eap ethernet facility-alarm file flow-sampler frame-relay hw-module identity ipc isdn kerberos kron l2 l2tp-class l2vpn lane locale location login mab mac-address-table macro map-class map-list memory memory-size menu metadata mls mode modemcap mpls multilink mvrp nat64 netconf netconf-yang netmanager nmsp object-group onep parameter-map passthru-domain-list performance pki platform policy-list ppp printer process prompt pseudowire-class ptp qos queue-monitor rate-limit regexp remote-management resource restconf rif rmon rtr sampler scheduler scripting security shell snmp sntp stackwise standby stcapp storm-control subscriber subscribe switch system table-map tacacs tacacs-server terminal-queue transceiver tunnel uc udp-small-servers virtual vines voice vpdn vpdn-group vrrp warm-reboot web wism wrr-queue wsma x25 x29 xconnect zone',
 if:'backup bgp-policy bridge-group bundle clns clock cts custom-queue-list dialer dialer-group down-when-looped energywise eou ethernet fair-queue fragment full-duplex half-duplex hw-module isis keepalive l2protocol-tunnel lan-name link location loopback macro macsec map-group max-reserved-bandwidth media-type mka mls mop mpls multilink mvr nmsp onep peer plim ppp pppoe pppoe-client priority-group priority-queue ptp qos queue-set random-detect rate-limit rmon routing serial shape speed-duplex srr-queue subscriber switch timeout trust tx-ring-limit xconnect',
 'config ip':'accounting-list accounting-threshold accounting-transits address-pool alias bgp-community bootp cache classless ddns device dvmrp dns drp explicit-path extcommunity-list finger flow flow-aggregation flow-cache flow-capture flow-export flow-top-talkers gdoi gratuitous-arps hp-host inspect ips kerberos lisp local-proxy mfib mobile mrm mroute msdp mtu multicast nbar nhrp options ospf pgm pim policy policy-list port-map rarp-server rcmd reflexive-list rip rsvp sap sdr security sla-monitor slb source-binding spd sticky-arp subnet-zero tcp-small-servers telnet traffic-export trigger-authentication udp unnumbered urlfilter virtual-reassembly wccp vfi',
 'if ip':'accounting bgp broadcast-address cef cgmp ddns device dvmrp flow-export ftp header-compression icmp idle-group inspect ips irdp lisp load-sharing local mfib mobile mroute-cache mrm multicast next-hop-self nhs pgm pppoe probe rarp-server rgmp rip route router rsvp rtp sap sdr security split-horizon sticky-arp tftp traffic-export trigger-authentication urlfilter urd vrf wccp',
 'if ip ospf':'fast-reroute multi-area process-id topology',
 line:'accounting authorization autohangup autoselect buffer-length callback data-character-bits databits disconnect-character dispatch-character dispatch-timeout domain-lookup editing exec-banner exec-character-bits flowcontrol flush-at-activation full-help hold-character insecure international ip ipv6 lockable modem notify padding parity private refuse-message rotary rxspeed script session-disconnect-warning session-limit special-character-bits speed start-character start-chat stop-character telnet txspeed vacant-message',
 router:'event-log fast-reroute microloop mpls nsf nsr segment-routing snmp',
 'router bgp':'additional-paths advertise-best-external aggregate-timer asnotation client-to-client consistency-checker dmzlink-bw enforce-first-as fast-external-fallover inject-map maxas-limit maxcommunity-limit nexthop nopeerup-delay recursion redistribute-internal regexp rpki scan-time slow-peer soft-reconfig-backup suppress-inactive transport update-delay update-group upgrade-cli',
 'dhcp-config':'ip origin override renew restrict subnet',
 'route-map match':'clns extcommunity mpls-label policy-list rpki security-group track','route-map set':'aigp-metric automatic-tag clns comm-list dampening extcomm-list mpls-label nlri traffic-index'};
// ukaz iz drugega načina: v tem ga trener pozna le po prvih besedah (ip addr… je tudi začetek globalnega ip address-pool), drug način pa pozna cel ukaz ali vsaj besedo za to → naprava ga zavrne
function tujNacin(q,V,k,cela){ // cela = beseda mora biti napisana v celoti
  const H=window.IOSHELP||{};return Object.keys(H).some(c=>{if(c==='exec'||V.has(c.split(':')[0])||V.has(c))return false;const T=H[c],A={k:-1},O=obsZap(q).split(/\s+/),g=iosKanon(T,O.slice(0,k+1).join(' ')),lb=(O[k]||'').toLowerCase();if(!g)return false;
  const P=T[g.txt.split(' ').slice(0,k).join(' ').toLowerCase()];if(!P||!P.some(([w])=>/^[a-z]/.test(w)&&(cela?w===lb:w.startsWith(lb))))return false; // beseda mora biti ključna, ne prosto mesto
  const x=iosKanon(T,obsZap(q),A);return x?x.v>1||x.z>k+1||x.z===k+1&&/^[^a-z]/i.test(O[k+1]||'a')||x.z===undefined&&O.length>k+1:A.k>k+1||A.k===k+1&&!/^[a-z]/i.test(A.O[A.k])})}
function zavrne(pr,raw,h){ // h = protokol pod »router« (simHint), da se ukazi OSPF, EIGRP in BGP ne mešajo
  let t=raw.trim();if(!t||t[0]==='!'||JE_SHOW.test(t))return null;if(/^do$/i.test(t))return{u:'% Incomplete command.'};if(PROSTO_B.test(t)){t=(/^(no )?(\d+ )?(desc?|bann|rem)\w*(?= )/i.exec(t)||[])[0];if(!t)return null;t+=' x'} // pri prostem besedilu samo ključna beseda
  const exec=ctxOf(pr,'ios')==='exec',d=/^do\s+/i.exec(t),q=d&&!exec?t.slice(d[0].length):t,F={k:-1},R=[],V=[];
  if(exec||d)V.push('exec');else{let m=/\(([^)]*)\)/.exec(pr)[1];while(m&&m!=='config'){V.push(ctxOf(`X(${m})#`,'ios'));m=(SIM_ODPRI.find(x=>x[1]===m)||[])[2]}V.push(...iosChain(V[0]||'config'))} // način, njegovi starši, globalni
  if(mrUpr(q,exec||d?'#':pr)||/^no \S/i.test(q)&&!zavrne(pr,q.slice(3).trim(),h))return null; // kar naprava sprejme, sprejme tudi z »no«
  new Set(V).forEach(c=>{const A={k:-1};R.push({c,x:iosTrees(c,h).map(T=>iosKanon(T,obsZap(q),A)),k:A.k});if(A.L&&A.k>=F.k){F.L=A.k===F.k?F.L.concat(A.L):A.L;F.k=A.k;F.O=A.O}});
  // seznam, ki o tej besedi ne ve nič (z = do kod ukaz pozna), ne odtehta tistega, ki pozna vse možnosti
  const X=R.flatMap(r=>r.x.filter(Boolean).filter(x=>x.v!==1||x.z===undefined||x.o&&h||!(r.k===F.k?x.z<=F.k:x.z<F.k)));
  const tuj=(k,cela)=>!exec&&!d&&!/^(no )?(bfd template|ip radius|host [a-z])/i.test(q)&&tujNacin(q.replace(/^no\s+/i,''),new Set(V),k-(/^no\s/i.test(q)?1:0),cela),w0=q.replace(/^no\s+/i,'').split(/\s+/)[0].toLowerCase();
  if(X.length&&X.every(x=>x.txt.replace(/^no /,'').split(' ')[0].toLowerCase()!==w0)&&tuj(/^no\s/i.test(q)?1:0,true))return{i:raw.length-raw.trimStart().length}; // »class GLAS« v globalnem ni okrajšava za class-map
  {const z=X.length&&X.every(x=>x.v===1&&x.z)&&R.every(r=>r.c==='config'||!r.x.some(Boolean))?Math.max(...X.map(x=>x.z)):0;if(z&&z<3&&tuj(z)){const O=obsZap(q).split(/\s+/),L=raw.toLowerCase();let i=0;for(let k=0;k<z;k++)i=L.indexOf(O[k].toLowerCase(),i)+O[k].length;return{i:L.indexOf((O[z]||'').toLowerCase(),i)}}}
  if(X.length)return X.every(x=>x.v===2)&&!/^no\s/i.test(q)?{u:/^sh(ow?)?$/i.test(q)?'% Type "show ?" for a list of subcommands':'% Incomplete command.'}:null;
  if(!F.L)return null;
  const b=F.O[F.k],lb=b.toLowerCase(),K=[...new Set(F.L.map(x=>x[0].toLowerCase()).filter(w=>/^[a-z]/.test(w)))].concat(F.k?[]:['exit','end']),Z=K.filter(w=>w.startsWith(lb)),W=F.O.slice(0,F.k).map(x=>x.toLowerCase()).filter((x,n)=>n||x!=='no').join(' '),se=()=>R.some(r=>(IOS_SE[(r.c+' '+W).trim()]||'').split(' ').some(y=>y&&(lb.length>2?y.startsWith(lb):y===lb)));
  if(F.k<3&&se()&&!tuj(F.k))return null;
  if(Z.length>1){if(!exec&&lb.length>1&&!tuj(F.k))return null;if(exec||lb.length<2)return{u:`% Ambiguous command:  "${q}"`}} // okrajšave z dvema črkama sprejme tudi ocenjevanje
  if(exec&&!F.k)return{u:'% Unknown command or computer name, or unable to find computer address'};
  let i=raw.length-raw.trimStart().length+(q===t?0:d[0].length);const L=raw.toLowerCase();for(let k=0;k<F.k;k++)i=L.indexOf(F.O[k].toLowerCase(),i)+F.O[k].length;i=L.indexOf(lb,i);
  return{i:i+Math.max(0,...K.map(w=>{let n=0;while(n<lb.length&&w[n]===lb[n])n++;return n}))}}
// sporočilo v eni vrstici (brez strešice)
const zavrT=z=>z.u||"% Invalid input detected at '^' marker.";
// obdela vtipkan ukaz; o pravilnosti ne pove ničesar. Vrne {k:'empty'|'nav'|'show'|'cmd'}
function simVnos(s,raw,brez){ // brez = vnos iz podatkov naloge (npr. »%err-disabled« na kartici), ki ga naprava ne preverja
  const t=raw.trim().replace(/\s+/g,' ');if(!t)return{k:'empty'};if(tujZnak(t))return{k:'cmd',t:"% Invalid input detected at '^' marker."};if(JE_SHOW.test(t))return{k:'show'};
  {const z=!brez&&!/^(conf\w*( t\w*)?|en\w*|disa\w*|ex(it?)?|end|exit-\S+)$/i.test(t)&&zavrne(simPoziv(s),t,simHint(s));if(z)return{k:'cmd',t:zavrT(z)}}
  if(s.lvl==='exec'){
    if(/^conf\w*( t\w*)?$/i.test(t)){s.lvl='config';s.path=[];return{k:'nav'}}
    if(/^(en\w*|disa\w*|ex\w*)$/i.test(t))return{k:'nav'};
    let c=t;for(const T of iosTrees('exec')){const r=iosKanon(T,t);if(r)c=r.txt}
    if(EX_EXEC.test(c))s.log.push({r:t,c,x:['#']});{const u=mrUpr(t,'#');if(u)mrUcinek(s,u)}return{k:'cmd'}}
  if(/^conf\w*( t\w*)?$/i.test(t))return{k:'nav'}; // že v konfiguraciji
  if(/^end$/i.test(t)||t==='^Z'){s.lvl='exec';s.path=[];return{k:'nav'}}
  if(/^(ex|exi|exit)$/i.test(t)){if(s.path.length)s.path=s.path.slice(0,-1);else s.lvl='exec';return{k:'nav'}}
  if(/^exit-(address-family|af-interface|af-topology)$/i.test(t)){s.path=s.path.slice(0,-1);return{k:'nav'}}
  if(/^do /i.test(t)){const d=t.slice(3);let c=d;for(const T of iosTrees('exec')){const r=iosKanon(T,d);if(r)c=r.txt}if(EX_EXEC.test(c))s.log.push({r:d,c,x:['#']});{const u=mrUpr(d,'#');if(u)mrUcinek(s,u)}return{k:'cmd'}}
  // trenutni način, nato nadrejeni (kot IOS: globalni ukaz iz podnačina zapusti podnačin); odloči najbolj popolno ujemanje
  const isci=t=>{let best=null;
  for(let n=s.path.length;n>=0;n--){const m=n?s.path[n-1].m:'config',ctx=ctxOf(`X(${m})#`,'ios');
    for(const T of iosTrees(ctx,simHint(s))){const r=iosKanon(T,t);if(!r)continue;const w=r.txt.split(' ')[0].toLowerCase()===t.split(' ')[0].toLowerCase()?1:0;if(best&&best.w&&!w&&n<best.n)continue;/* »host« v skupini objektov ni okrajšava za hostname */if(!best||r.v>best.v||(r.v===best.v&&(w>best.w||(w===best.w&&(r.g||99)>(best.g||99)))))best={...r,n,w}}}
  // napačna vrednost ostane v načinu, ki ukaz pozna dlje (bfd interval … multiplier 2 na vmesniku), in ga ne zapusti zaradi delnega ujemanja v globalnem
  if(best&&best.v===1&&best.n<s.path.length){const W=t.split(' '),dol=n=>{const T=iosTrees(ctxOf(`X(${n?s.path[n-1].m:'config'})#`,'ios'),simHint(s));let q=0;T.forEach(x=>{for(let k=W.length;k>0;k--){const r=iosKanon(x,W.slice(0,k).join(' '));if(r){q=Math.max(q,r.v===1?r.z:k);break}}});return q};for(let n=s.path.length;n>best.n;n--)if(dol(n)>best.z)return{txt:t,n}}
  return best};
  let best=isci(obsZap(t));
  if(best&&BREZ_RANGE.test(best.txt))return{k:'cmd',t:"% Invalid input detected at '^' marker."}; // več vrat brez besede range: naprava ostane v istem načinu
  // »no« razveljavi ukaz v načinu, v katerem ukaz je: popoln ukaz tega načina ne sme odpreti nadrejenega (no bfd interval … na vmesniku)
  if(/^no \S/i.test(t)){const z=t.slice(3).trim().toLowerCase(),p=isci(z),Z=[z,p&&p.txt.toLowerCase()].filter(Boolean);
    for(let n=s.path.length;n>(best?best.n:-1);n--){const k=s.path.slice(0,n).map(y=>y.k).join('>'),q=Z.find(q=>s.log.some(e=>e.x.join('>')===k&&[e.c,e.r].some(c=>(c+' ').toLowerCase().startsWith(q+' '))));if(q){best={txt:'no '+(p&&q===Z[1]?p.txt:t.slice(3).trim()),n};break}}}
  if(!best&&mrUpr(t,'#'))return{k:'cmd',t:"% Invalid input detected at '^' marker."}; // clear, reload … brez »do« v konfiguracijskem načinu ne obstajajo
  const n=best?best.n:s.path.length,c=best?best.txt:t,P=s.path.slice(0,n);
  {const a=/^router bgp (\S+)/i.exec(c),b=a&&simOstane(s.log).find(e=>e.o&&/^router bgp /i.test(e.c)&&e.c.split(' ')[2]!==a[1]);if(b)return{k:'cmd',t:'BGP is already running; AS is '+b.c.split(' ')[2]}}
  const op=!/^no /.test(c)&&SIM_ODPRI.find(([re,,p])=>re.test(c)&&(!p||P.some(y=>y.m===p)));
  if(op&&op[2])while(P[P.length-1].m!==op[2])P.pop(); // naslednji »class« v isti politiki
  if(op&&!op[2])P.length=0; // načini prvega nivoja se vedno odprejo iz globalnega
  const zv=simZavrne(s,P,c); // e.v = naprava je ukaz zavrnila: v konfiguraciji ga ni, razlog pove pregled po oddaji (simZakaj)
  s.log.push({r:t,c,x:P.map(y=>y.k),...(op?{o:1}:{}),...(zv?{v:zv}:{})});s.path=op?[...P,{k:c,m:op[1]}]:P;
  if(/^hostname \S/i.test(c))s.name=c.split(' ')[1];
  return{k:'cmd'}}
/* Naslov IP, ki ga naprava zavrne, ker še manjka pogoj (kot prava): vrata stikala so L2, dokler ni »no switchport«; podvmesnik nima oznake VLAN-a, dokler ni »encapsulation dot1Q«.
   simPrej(koraki rešitve) = {vmesnik: 'l2'|'sub'} samo za vmesnike, ki jih uporabnik nastavlja (že nastavljenih ne preverja) */
const PREJ={l2:/^no switchport$/i,sub:/^encapsulation /i};
function simPrej(steps){const M={};let V=[];steps.forEach(s=>{const a=ansOf(s);if(/^interface /i.test(a))V=simClani(a.toLowerCase());else for(const k in PREJ)if(PREJ[k].test(a))V.forEach(v=>{M[v]=k})});return M}
function simZavrne(s,P,c){if(!s.prej||P.length!==1||!/^(ip|ipv6) address \S/i.test(c))return'';const E=simOstane(s.log),v=simClani(P[0].k.toLowerCase()).find(q=>s.prej[q]&&!E.some(e=>e.x.length===1&&PREJ[s.prej[q]].test(e.c)&&simClani(e.x[0].toLowerCase()).includes(q)));return v?s.prej[v]:''}
const PREJ_T={l2:'vrata so bila takrat še stikalna (L2) in naslova IP ne sprejmejo. Najprej jih je treba spremeniti v usmerjana',sub:'podvmesnik takrat še ni imel oznake VLAN-a (802.1Q), brez nje pa naslova IP ne sprejme'};
// kar na napravi ostane: »no« odstrani prejšnji ukaz, nova vrednost zamenja staro
const SIM_ENA=/^(hostname|ip address|router-id|eigrp router-id|bgp router-id|bandwidth percent|bandwidth(?! percent)|description|tunnel (source|destination|mode|key)|ip t?ftp (username|password|source-interface|blocksize)|file prompt|rd|vrf forwarding|maximum routes|maximum-paths|ip nhrp (authentication|network-id|holdtime)|ip tcp adjust-mss|ip igmp (version|query-interval|access-group)|ip pim (dr-priority|query-interval)|frequency|threshold|timeout|tag|tos|shape average|queue-limit|erspan-id|origin ip address|event (track|syslog|timer)|action \S+|security passwords min-length|ip ssh (time-out|authentication-retries|dh min size|server algorithm \S+)|mac address-table aging-time|logging (rate-limit|origin-id|size)|authentication (timer reauthenticate|violation|host-mode)|radius-server (deadtime|dead-criteria)|encapsulation|switchport mode|switchport access vlan|switchport trunk native vlan|switchport trunk allowed vlan(?! (add|remove))|channel-group|standby version|standby \d+ (ip|priority|authentication)\b|vrrp \d+ (ip|priority)\b|ip ospf (cost|priority|network|hello-interval|dead-interval)\b|ip domain name|enable secret|vtp (domain|password|version)|pre-shared-key( local| remote)?|spanning-tree mode|revision|name|network(?= \S+ \S+$)(?<=^network)(?!.*area)|ip ssh version|login(?= local$|$)|transport input|bfd interval|ip mtu|ntp master|ip helper-address(?!.*))/i;
function simOstane(log){
  let E=[];const kx=e=>e.x.join('>').toLowerCase(),lc=t=>t.toLowerCase(),sam=/^(switchport port-security|ip dhcp snooping|ip arp inspection|spanning-tree portfast)$/; // »no« teh ukazov izklopi samo funkcijo, njene nastavitve ostanejo
  log.forEach(e=>{if(e.v||tujZnak(e.r))return;const K=kx(e),c=lc(e.c);
    if(e.o){if(!E.some(y=>y.o&&kx(y)===K&&lc(y.c)===c))E.push(e);return}
    // default interface: z vmesnika izgine vse (tudi del, ki je bil vpisan z interface range); crypto key zeroize: ključev ni več
    if(/^default interface /.test(c)){const B=simClani(c.slice(8));E=E.flatMap(y=>{const k=lc(y.x[0]||(y.o?y.c:''));if(!/^interface /.test(k))return[y];const A=simClani(k);return A.some(a=>B.includes(a))?A.filter(a=>!B.includes(a)).map(a=>y.x.length?{...y,x:[a,...y.x.slice(1)]}:{...y,r:a,c:a}):[y]});B.forEach(b=>{const r='interface '+mrIf(b.slice(10));E.push({r,c:r,x:[],o:1,s:1})});return}
    if(/^crypto key zeroize/.test(c)){E=E.filter(y=>!/^crypto key generate/i.test(y.c));return}
    // »no 10« v ACL: tudi vrstica, vpisana brez številke, ima zaporedno številko (10, 20 …)
    if(/access-list/.test(K)&&/^no \d+$/.test(c)){let q=0;const v=E.find(y=>{if(kx(y)!==K||!/^(\d+ )?(permit|deny) /i.test(y.c))return false;const w=/^\d+/.exec(y.c);q=w?+w[0]:q+10;return q===+c.slice(3)});if(v&&!/^\d/.test(v.c)){E=E.filter(y=>y!==v);E.push({...e,s:1});return}}
    // isti vmesnik, enkrat v obsegu in drugič posamezno: ukaz velja samo za svoje vmesnike, na ostalih iz obsega prejšnji ostane (od = izvirni zapis)
    let del=0;if(/^interface /.test(K)){const B=simClani(lc(e.x[0])),rep=x=>lc(x.slice(1).join('>')),z=/^no /.test(c)?c.slice(3):'',q=z||/^network /.test(c)||/ secondary$/.test(c)?null:SIM_ENA.exec(e.c),v=y=>{const d=lc(y.c);return z?!/^no /.test(d)&&(d===z||!sam.test(z)&&d.startsWith(z+' ')):d==='no '+c||!!q&&(d===lc(q[0])||d.startsWith(lc(q[0])+' '))};
      E=E.flatMap(y=>{if(y.o||!y.x.length||kx(y)===K||!/^interface /i.test(y.x[0])||rep(y.x)!==rep(e.x)||!v(y))return[y];const A=simClani(lc(y.x[0])),R=A.filter(a=>!B.includes(a));if(R.length===A.length)return[y];del=1;return R.map(a=>({...y,x:[a,...y.x.slice(1)],od:y.od||y}))})}
    if(/^no /.test(c)){const z=c.slice(3),pod=(K?K+'>':'')+z,n0=E.length;
      E=E.filter(y=>!(kx(y)===K&&!/^no /i.test(y.c)&&(lc(y.c)===z||!sam.test(z)&&lc(y.c).startsWith(z+' ')))&&!(kx(y)===pod||kx(y).startsWith(pod+'>')));
      E=E.filter(y=>!(kx(y)===K&&lc(y.c)===c));E.push(E.length<n0||del?{...e,s:1}:e);return}
    E=E.filter(y=>!(kx(y)===K&&(lc(y.c)==='no '+c||lc(y.c)===c)));
    const m=/dhcp pool/.test(K)&&/^network /.test(c)?['network']:/^network /.test(c)?null:SIM_ENA.exec(e.c);
    if(m&&!/ secondary$/.test(c)){const q=lc(m[0]);E=E.filter(y=>!(kx(y)===K&&(lc(y.c)===q||lc(y.c).startsWith(q+' '))))}
    // VTPv3 ima način posebej za VLAN in za MST (vtp mode server mst)
    const w=/^vtp mode \S+( \S+)?$/.exec(c);if(w)E=E.filter(y=>{const z=/^vtp mode \S+( \S+)?$/i.exec(y.c);return!(z&&(z[1]||'').toLowerCase()===(w[1]||''))});
    E.push(e)});
  return E}
// »interface range g1/0/1-2, g1/0/5« → posamezni vmesniki; vse drugo en element
function simClani(k){const m=k.match(/^interface range (.+)$/i);if(!m)return[tokIos(k).map(t=>t.s).join(' ')];
  let ime='',pre='';const R=[];m[1].replace(/\s+/g,'').split(',').forEach(d=>{const y=d.match(/^([a-z-]*?)((?:\d+\/)*)(\d+)(?:-(?:[a-z]*(?:\d+\/)*)?(\d+))?$/i);if(!y)return;if(y[1])ime=ifAlias(y[1].toLowerCase())||y[1].toLowerCase();if(y[1]||y[2])pre=y[2];
    for(let i=+y[3];i<=+(y[4]||y[3]);i++)R.push(`interface ${ime}${pre}${i}`)});return R.length?R:[k.toLowerCase()]}
/* Napačen ukaz, ki bi ga naprava sprejela (zahteva uporabnika: naroči mi, da ga odstranim). Vnos {c poln ukaz, x način, o odpiralec, t = tiho (prepiše ga pravilna vrednost), z = navodilo pravilne nastavitve, ki jo je treba vpisati znova, zc = njen ukaz, nic = na napravi ga ni}.
   Baza = zapisi v celoti nastavljene naprave: kar je na njej že bilo, se ne odstranjuje. */
const ODV_KOP=/^(network|ip route|ipv6 route|vlan|(\d+ )?(permit|deny|remark)|access-list|ntp (server|peer)|logging (host|\d)|snmp-server|passive-interface|ip dhcp (excluded-address|snooping vlan)|ip arp inspection vlan|ip name-server|redistribute|area \S+ range|summary-address|aggregate-address|ip summary-address|track|ip nat|ip helper-address|ip prefix-list|match|ipv6 address|aaa|switchport trunk allowed vlan (add|remove)|ip host|key|monitor|crypto|route-map|class|policy-map)\b| secondary$/i,
  ODV_GL=/^(clock timezone|clock summer-time|banner \S+|service timestamps \S+|username \S+|enable \S+|logging (buffered|trap|console|source-interface)|default-router|dns-server|domain-name|lease|service-policy \S+|transport \S+|exec-timeout|login|authentication (remote|local)|identity local|neighbor \S+ (remote-as|password|description|update-source))\b/i,
  ODV_NE=/^(no|default|do|end|exit\S*|crypto key|line|archive|address-family|topology|af-interface|spanning-tree mst configuration|ip routing|ipv6 unicast-routing|ip cef|cdp|lldp|ip classless|ip subnet-zero|(duplex|speed) auto|switchport nonegotiate|hostname|interface range|interface (?!(loopback|tunnel|vlan|port-channel)|\S+\.\d))(\s|$)|^interface (?!(loopback|tunnel|vlan|port-channel)|\S+\.\d)/i;
const odvN=c=>tokIos(c).map(t=>t.s).join(' '),odvX=e=>e.x.join('>').toLowerCase();
const odvGl=c=>{const m=ODV_GL.exec(c)||SIM_ENA.exec(c);return m?m[0].toLowerCase():/^(ip access-group|access-class) .* (in|out)$/i.test(c)?c.split(' ')[0]+c.split(' ').pop():null};
// ali a na napravi zamenja e (nova vrednost iste nastavitve)
function odvPrepise(a,e){if(odvX(a)!==odvX(e)||e.o||/^no /i.test(a.c))return false;const g=odvGl(e.c);if(g&&!/ secondary$/i.test(e.c))return g===odvGl(a.c);if(ODV_KOP.test(e.c))return false;
  const A=odvN(a.c).split(' '),E=odvN(e.c).split(' ');return A.length>=E.length&&E.every((w,i)=>w===A[i])||A.length===E.length&&A.length>1&&E.slice(0,-1).every((w,i)=>w===A[i])}
// kaj od L ostane po ukazu a
const odvPo=(L,a)=>L.filter(e=>!odvPrepise(a,e)&&!(odvX(a)===odvX(e)&&e.z&&odvN(a.c)===odvN(e.zc||e.c))&&(e.z||simOstane([e,a]).includes(e)));
const odvIt=(it,ctx=it.ctx)=>({c:ansOf(it.s),x:ctx?ctx.split('>'):[],...(it.path?{o:1}:{})});
// q = {raw, poziv, hint, pot, items, ima, baza}; null = ni kaj odstraniti
function odvNov(q){
  const s=window.UCINEK.sprejet(q.raw,q.poziv,q.hint);if(!s||ODV_NE.test(s.c))return null;const e={c:s.c,x:s.g||!q.pot?[]:q.pot.split('>')},k=odvX(e),n=odvN(e.c),S=q.items.filter(it=>it.ctx.toLowerCase()===k);
  if(SIM_ODPRI.some(([re])=>re.test(e.c)))e.o=1;if(S.some(it=>odvN(ansOf(it.s))===n)||(q.baza||[]).some(b=>odvX(b)===k&&odvN(b.c)===n))return null;
  if(S.some(it=>!q.ima(it)&&(odvPrepise(odvIt(it),e)||odvN(ansOf(it.s))==='no '+n)))return{...e,t:1};
  const d=S.find(it=>q.ima(it)&&!it.path&&odvPrepise(e,odvIt(it)));return d?{...e,z:d.s[1],zc:ansOf(d.s)}:e}
// »no …«: {L: kaj ostane, x: način} | {tuj: vnos iz drugega načina} | null; povsod = način ni pomemben (vaje po korakih)
function odvBrisi(L,q,povsod){
  if(!/^(no|def\w*)\s+\S/i.test(q.raw.trim()))return null;const c=window.UCINEK.polno(q.raw,q.poziv,q.hint).c,P=q.pot?q.pot.split('>'):[],po=x=>L.filter(e=>!e.nic&&!simOstane([e,{c,x}]).includes(e));
  const X=povsod?[...new Set(L.map(e=>e.x))]:P.map((_,i)=>P.slice(0,P.length-i)).concat([[]]);
  for(const x of X){const g=po(x);if(!g.length)continue;
    const R=L.flatMap(e=>!g.includes(e)?[e]:e.z?[{...e,nic:1}]:[]);
    q.items.forEach(it=>{if(it.ctx==='#'||!q.ima(it)||/^no /i.test(ansOf(it.s)))return;const u=odvIt(it);if(!simOstane([u,{c,x}]).includes(u)&&!R.some(e=>e.zc===u.c&&odvX(e)===odvX(u)))R.push({...u,z:it.s[1],zc:u.c,nic:1})});
    return{L:R,x}}
  const t=L.find(e=>!e.nic&&!simOstane([e,{c,x:e.x}]).includes(e));return t?{tuj:t}:null}
/* Enakovreden zapis istega ukaza (zahteva uporabnika: kar da isti rezultat, mora šteti povsod): seznam VLAN v drugem vrstnem redu ali kot obseg, /24 namesto maske v bazenu DHCP, exec-timeout brez sekund.
   enakoZap(c) = enotna oblika ali null, če ukaz drugih zapisov nima. Kar je odvisno od naslovov naprave (tunnel source, excluded-address, network), primerja simOceni. */
const vlanSez=t=>[...new Set(t.split(',').flatMap(x=>{const[a,b]=x.split('-').map(Number);return Array.from({length:Math.max(1,Math.min(4094,(b||a)-a+1))},(_,i)=>a+i)}))].sort((a,b)=>a-b).join(',');
function enakoZap(c){c=c.toLowerCase().trim();let m;
  if(m=/^((?:no )?(?:switchport trunk allowed vlan(?: add| remove)?|ip dhcp snooping vlan|ip arp inspection vlan|spanning-tree vlan|instance \d+ vlan|vlan)) (\d[\d,-]*)(.*)$/.exec(c))return m[1]+' '+vlanSez(m[2])+m[3];
  if(m=/^network (\S+) \/(\d+)$/.exec(c))return`network ${m[1]} ${ipS(2**32-2**(32-m[2]))}`;if(/^network \S+ 255\.\S+$/.test(c))return c;
  if(m=/^exec-timeout (\d+)( 0)?$/.exec(c))return`exec-timeout ${m[1]} 0`;return null}
// omrežje iz »network A [W]«: maska namesto wildcarda (EIGRP jo obrne sam), brez obojega razredno omrežje; {a, w: število naslovov − 1}
const omrEigrp=(a,w)=>{if(!/^\d+(\.\d+){3}$/.test(a)||w&&!/^\d+(\.\d+){3}$/.test(w))return null;const q=+a.split('.')[0];w=w||(q<128?'0.255.255.255':q<192?'0.0.255.255':'0.0.0.255');const v=ipN(w),x=v>=2**31&&v<2**32-1?2**32-1-v:v;return x+1&x?null:{a:ipN(a),w:x}};
// v katerem procesu in območju OSPF mora biti vmesnik ctx: [[router ospf N, območje]] iz naloge in že nastavljenega
function ospfObm(M,ctx){const L=mrIzM(M).concat(M.adr?M.adr().L:[]),X=[],n=ctx.toLowerCase();let ip='';if(M.adr){const i=M.adr().find(a=>a.ctx===n);ip=i&&i.ip||''}
  L.forEach(e=>{const g=(e.x[0]||'').toLowerCase(),c=e.c.toLowerCase();let m;if(!ip&&simClani(g).includes(n)&&(m=/^ip address (\d\S+) /.exec(c)))ip=m[1];if(simClani(g).includes(n)&&(m=/^ip ospf (\S+) area (\S+)$/.exec(c)))X.push(['router ospf '+m[1],m[2]])});
  if(!X.length&&ip)L.forEach(e=>{const g=(e.x[0]||'').toLowerCase(),m=/^router ospf /.test(g)&&/^network (\d\S+) (\d\S+) area (\S+)$/i.exec(e.c);if(m){const v=ipN(m[2])+1;if(Math.floor(ipN(ip)/v)===Math.floor(ipN(m[1])/v))X.push([g,m[3]])}});
  return X}
// ukazi, pri katerih drugačen zapis vedno šteje (tudi v karticah in navodilih)
const ENAKO_RE=/^(tunnel source|ip dhcp excluded-address|(no )?switchport trunk allowed vlan|ip dhcp snooping vlan|ip arp inspection vlan|spanning-tree vlan|instance \d+ vlan|exec-timeout|network \S+ \/\d)/i;
// naslova, ki ju bazen DHCP nikoli ne dodeli (omrežje in broadcast vsakega omrežja iz naloge)
const dhcpRob=M=>M.items.flatMap(it=>{const m=/^(?:network|ip address) (\S+) (255\.\S+)/i.exec(ansOf(it.s));if(!m)return[];const w=2**32-1-ipN(m[2]),a=Math.floor(ipN(m[1])/(w+1))*(w+1);return[a,a+w]}),OP_0='Naslov omrežja (.0) se nikoli ne dodeli, zato ga ni treba izključiti. Običajno začneš pri .1.';
/* vrsta ukaza brez vrednosti: »ip ospf 1 area 0« → »ip ospf #«, »ip ospf network …« → »ip ospf network«. Napačen vnos se manjkajočemu ukazu pripiše samo, če sta iste vrste
   (zahteva uporabnika 30. 12. 2026: nepovezanega ukaza ne kaži kot poskus). Zatipkana ključna beseda (do dve črki) je še ista vrsta. */
const VR_POD=/^(ip|ipv6|ip (ospf|eigrp|nat|dhcp( snooping)?|arp( inspection)?|ssh|http|domain|tcp|nhrp|bandwidth-percent)|ipv6 (ospf|eigrp|nd|dhcp|nhrp)|switchport( (trunk|port-security|port-security mac-address|voice|access))?|(standby|vrrp|area|neighbor|track|key)( #)?|tunnel|spanning-tree|vtp|logging|snmp-server|ntp|aaa|crypto( (ikev2|ipsec|isakmp))?|storm-control|bfd|lacp|udld|authentication|dot1x|errdisable( recovery)?|router|service|address|identity|match( identity)?|set|timers|network-clock|radius|tacacs)$/,VR_ID=/^(standby|vrrp|area|neighbor|track)$/;
function vrstaUk(c){const W=c.toLowerCase().replace(/^no /,'').trim().split(/\s+/);if(/^ip nat (inside|outside)$/.test(W.join(' ')))return'ip nat stran';let K=W[0];for(let i=1;i<W.length&&VR_POD.test(K);i++)K+=' '+(/^(standby|vrrp)$/.test(K)&&!/^\d/.test(W[i])?'# '+W[i]:/^\d/.test(W[i])||VR_ID.test(K)?'#':W[i]);return K}
function istaVrsta(a,b){const x=vrstaUk(a),y=vrstaUk(b);if(x===y)return true;const X=x.split(' '),Y=y.split(' ');if(X.length!==Y.length)return false;const D=X.map((w,i)=>[w,Y[i]]).filter(([p,q])=>p!==q);if(D.length!==1||Math.min(D[0][0].length,D[0][1].length)<4)return false;
  const [p,q]=D[0],R=[...Array(q.length+1).keys()];for(let i=1;i<=p.length;i++){let z=R[0];R[0]=i;for(let j=1;j<=q.length;j++){const t=R[j];R[j]=Math.min(R[j]+1,R[j-1]+1,z+(p[i-1]===q[j-1]?0:1));z=t}}return R[q.length]<=2}
// ocena: M = examModel(koraki naprave), log = vneseni ukazi. Vrne {rows:[{it, ok, e, zakaj}], extra:[{e, zakaj}], n, ok}
function simOceni(M,log,shr){
  const E=simOstane(log),upor=new Set(),op=p=>M.items.find(it=>it.path===p),je=(t,c)=>evaluate(t,c,true).state==='done',zap=(e,it)=>{const x=enakoZap(e.c);return!!x&&x===enakoZap(ansOf(it.s))},ujema=(e,it)=>je(e.r,it.c)||je(e.c,it.c)||zap(e,it);let manj=null; // manj = vmesniki iz obsega, na katerih ukaza ni
  // ali kontekst vnosa pokrije zahtevani kontekst; pri obsegih vrne, katere vmesnike
  const segs=c=>{const S=c?c.split('>'):[];return S.map((_,i)=>S.slice(0,i+1).join('>'))};
  const pokrije=(x,ctx)=>{if(ctx==='#')return x[0]==='#'?['#']:null;if(x[0]==='#')return null;const S=segs(ctx);if(S.length!==x.length)return null;if(!S.length)return[''];let R=null;
    for(let i=0;i<S.length;i++){const o=op(S[i]),k=S[i].split('>').pop();if(o&&(je(x[i],o.c)||M.izb&&IZBIRA.odpre(ansOf(o.s),x[i]))){R=simClani(k);continue}
      const A=simClani(k),B=simClani(x[i]);R=A.filter(y=>B.includes(y));if(!R.length)return null}
    return R};
  const isci=(ctx,f)=>{const need=ctx&&ctx!=='#'?simClani(ctx.split('>').pop()):[ctx||''],got=new Set(),used=[];E.forEach((e,i)=>{if(!f(e))return;const R=pokrije(e.x,ctx);if(R){R.forEach(y=>got.add(y));used.push([e,i])}});manj=got.size?need.filter(y=>!got.has(y)):null;return need.every(y=>got.has(y))||(got.size&&!/interface range/i.test(ctx))?used:null};
  const rows=[],leaf=M.items.filter(it=>!(it.path&&M.items.some(x=>x.ctx===it.path||x.ctx.startsWith(it.path+'>')))&&!(/^shutdown$/i.test(ansOf(it.s))&&M.items.some(x=>x.ctx===it.ctx&&/^no shutdown$/i.test(ansOf(x.s))))); // shutdown pred channel-group: na koncu velja no shutdown
  const ipOf=M.items.map(it=>({it,m:/^ip address (\S+) (\S+)/i.exec(ansOf(it.s))})).filter(x=>x.m).map(x=>({ctx:x.it.ctx,ip:x.m[1]}));if(M.adr)M.adr().forEach(a=>{if(a.ip&&!ipOf.some(x=>x.ip===a.ip))ipOf.push(a)}); // naslovi, ki so že nastavljeni
  const v=(ip,n,w)=>{const mask=2**32-1-ipN(w);return Math.floor(ipN(ip)/(ipN(w)+1))===Math.floor(ipN(n)/(ipN(w)+1))&&mask>=0};
  const hran=u=>{u.forEach(([e])=>upor.add(e));return u};
  leaf.forEach(it=>{const a=ansOf(it.s).toLowerCase();let u=isci(it.ctx,e=>ujema(e,it));const mj=u?null:manj;let op='';
    if(!u){let m; // enakovredne rešitve
      if(m=/^tunnel source (\S+)$/.exec(a)){const X=ipOf.filter(x=>x.ctx==='interface '+m[1]||x.ip===m[1]);u=isci(it.ctx,e=>{const y=/^tunnel source (\S+)$/i.exec(e.c);return!!y&&X.some(x=>x.ip===y[1]||x.ctx==='interface '+y[1].toLowerCase())})}
      else if(m=/^ip dhcp excluded-address (\S+)(?: (\S+))?$/.exec(a)){ // isti obseg iz več delov; naslov omrežja in broadcast smeta biti zraven, ker ju DHCP nikoli ne dodeli (zahteva uporabnika 30. 12. 2026)
        const ob=c=>{const y=/^ip dhcp excluded-address (\d[\d.]+)(?: (\d[\d.]+))?$/i.exec(c);return y&&[ipN(y[1]),ipN(y[2]||y[1])]},[od,kon]=ob(a)||[0,-1],ZA=M.items.map(x=>ob(ansOf(x.s))).filter(Boolean).concat(dhcpRob(M).map(x=>[x,x])),vse=(p,q,L)=>{for(let i=p;i<=q;){const z=L.find(x=>x[0]<=i&&x[1]>=i);if(!z)return false;i=z[1]+1}return true};
        const V=kon>=od?isci('',e=>{const y=ob(e.c);return!!y&&y[0]<=y[1]&&y[0]<=kon&&y[1]>=od&&vse(y[0],y[1],ZA)}):null;if(V&&vse(od,kon,V.map(([e])=>ob(e.c)))){u=V;if(V.some(([e])=>dhcpRob(M).includes(ob(e.c)[0])))op=OP_0}}
      else if(m=/^switchport trunk allowed vlan ([\d,-]+)$/.exec(a)){const V=isci(it.ctx,e=>/^switchport trunk allowed vlan /i.test(e.c)),T=new Set();if(V){V.forEach(([e])=>{const y=/ vlan (add |remove )?(\d[\d,-]*)$/i.exec(e.c);if(!y)return;if(!y[1])T.clear();vlanSez(y[2]).split(',').forEach(x=>/^r/i.test(y[1]||'')?T.delete(x):T.add(x))});if([...T].sort((p,q)=>p-q).join(',')===vlanSez(m[1]))u=V}}
      else if(/^router eigrp /.test(it.ctx)&&(m=/^network (\S+)(?: (\S+))?$/.exec(a))){const Q=omrEigrp(m[1],m[2]),v=(x,q)=>Math.floor(ipN(x.ip)/(q.w+1))===Math.floor(q.a/(q.w+1)),I=Q?ipOf.filter(x=>v(x,Q)):[],Z=M.items.map(z=>z.ctx===it.ctx&&/^network (\S+)(?: (\S+))?$/.exec(ansOf(z.s))).filter(Boolean).map(z=>omrEigrp(z[1],z[2])).filter(Boolean),got=new Set();
        if(I.length){const V=isci(it.ctx,e=>{const y=/^network (\S+)(?: (\S+))?$/i.exec(e.c),q=y&&omrEigrp(y[1],y[2]);if(!q)return false;const J=ipOf.filter(x=>v(x,q));if(!J.some(x=>I.includes(x))||!J.every(x=>Z.some(z=>v(x,z))))return false;J.forEach(x=>got.add(x));return true});if(V&&I.every(x=>got.has(x)))u=V}}
      else if((m=/^network (\S+) (\S+) area (\S+)$/.exec(a))&&/^router ospf (\S+)$/.test(it.ctx)){const pid=it.ctx.split(' ')[2],I=ipOf.filter(x=>v(x.ip,m[1],m[2]));
        const U=I.map(x=>isci(x.ctx,e=>new RegExp(`^ip ospf ${pid} area ${m[3]}$`,'i').test(e.c)));if(I.length&&U.every(Boolean))u=U.flat();
        if(!u&&I.length)u=isci(it.ctx,e=>{const y=/^network (\S+) (\S+) area (\S+)$/i.exec(e.c);if(!y||y[3]!==m[3]||!/^[\d.]+$/.test(y[1]+y[2]))return false;const Z=ipOf.filter(q=>v(q.ip,y[1],y[2])); // širši network, ki ne zajame tujih vmesnikov
          return I.every(x=>Z.includes(x))&&Z.every(q=>M.items.some(z=>{const w=z.ctx===it.ctx&&/^network (\S+) (\S+) area (\S+)$/.exec(ansOf(z.s));return w&&w[3]===y[3]&&v(q.ip,w[1],w[2])}))});
        if(u)hran(u.concat(isci(it.ctx.replace(/>.*$/,''),e=>e.o)||[]))}
      else if((m=/^passive-interface (\S+)$/.exec(a))&&m[1]!=='default'){const n=tokIos(m[1])[0].s,neg=E.some(e=>/^no passive-interface /i.test(e.c)&&tokIos(e.c).pop().s===n&&pokrije(e.x,it.ctx));if(!neg)u=isci(it.ctx,e=>/^passive-interface default$/i.test(e.c))}
      else if(/^ip ospf authentication message-digest$/.test(a))ospfObm(M,it.ctx).forEach(([p,o])=>{u=u||isci(p,e=>e.c.toLowerCase()===`area ${o} authentication message-digest`)}) // MD5 za celo območje v procesu OSPF
      else if(/^ip ospf bfd$/.test(a))u=isci((M.items.find(x=>/^router ospf /i.test(ansOf(x.s))&&x.path)||{path:'router ospf ?'}).path,e=>/^bfd all-interfaces$/i.test(e.c))}
    // algoritem ali protokol izbere uporabnik (izbira.js): zahtevo izpolni vsaka veljavna izbira, točke zanjo so posebej
    if(!u&&M.izb)u=isci(it.ctx,e=>IZBIRA.nad(ansOf(it.s),e.c,M.izb===2))||(IZBIRA.manjka(it,E,M.izb===2)?[]:null);
    if(u)hran(u);rows.push({it,ok:!!u,...(op?{opomba:op}:{}),i:u&&u.length?u[u.length-1][1]:-1,...(!u&&mj&&mj.length?{manj:mj}:{})})});
  // shranjeno velja, če je shranjeno vse (shr = mrShr naprave; brez njega: za zadnjim shranjevanjem v dnevniku ni konfiguracije)
  rows.filter(r=>jeShr(r.it)).forEach(r=>{const bil=r.ok,z=log.map(e=>e.x[0]==='#'&&SHRANI.test(e.c)).lastIndexOf(true),k=log.map(e=>e.x[0]!=='#').lastIndexOf(true);r.ok=k>=0&&(shr===undefined?z>k:shr);if(bil&&!r.ok&&k>=0)r.zakaj='po shranjevanju si konfiguracijo še spreminjal'});
  // vrstni red vrstic istega ACL
  const O={};rows.forEach(r=>{const k=ordKey(r.it.s);if(k&&r.ok)(O[k+'|'+r.it.ctx]=O[k+'|'+r.it.ctx]||[]).push(r)});
  Object.values(O).forEach(L=>{let mx=-1;L.forEach(r=>{if(r.i<mx){r.ok=false;r.zakaj='napačen vrstni red vrstic v ACL'}else mx=r.i})});
  // odveč ali napačno: odpiralci uporabljenih načinov, nevtralni ukazi in »no«, ki je le počistil, ne štejejo
  const vCtx=new Set([...upor].flatMap(e=>e.x.map((_,i)=>e.x.slice(0,i+1).join('>').toLowerCase())));
  const pas=E.some(e=>/^passive-interface default$/i.test(e.c)&&upor.has(e)),extra=[];
  E.forEach(e=>{if(upor.has(e)||e.s||e.x[0]==='#'&&SHRANI.test(e.c)||M.izb&&IZBIRA.dovoli(M,e))return;const pod=[...e.x,e.c].join('>').toLowerCase();if(e.o&&(vCtx.has(pod)||E.some(y=>y!==e&&y.x.join('>').toLowerCase().startsWith(pod))||M.items.some(it=>it.path&&ujema(e,it))))return;
    if(e.o?vtyProsto(M,e.c):vtyProsto(M,e.x[0]||'')&&VTY_POD.test(e.c))return;
    if(EX_OK.test(e.c)||(pas&&/^no passive-interface /i.test(e.c)))return;extra.push({e})});
  // k manjkajočemu ukazu pripiši najbolj podoben napačen vnos
  rows.filter(r=>!r.ok&&!r.zakaj).forEach(r=>{const A=tokIos(ansOf(r.it.s)).map(t=>t.s);let b=null,bs=0;extra.forEach(x=>{if(x.k)return;const B=tokIos(x.e.c).map(t=>t.s);if(A[0]!==B[0]||!ujema(x.e,r.it)&&!istaVrsta(ansOf(r.it.s),x.e.c))return;let q=0;while(q<A.length&&A[q]===B[q])q++;const sc=q/Math.max(A.length,B.length)+(pokrije(x.e.x,r.it.ctx)?.5:0);if((q>1||A.length<3||pokrije(x.e.x,r.it.ctx))&&sc>bs){bs=sc;b=x}});
    if(b&&bs>=.4){r.e=b.e;b.k=r;if(ujema(b.e,r.it))r.zakaj='pravi ukaz v napačnem načinu'}});
  return{rows,extra,upor,E,n:rows.length,ok:rows.filter(r=>r.ok).length}}
/* Zakaj zahteva po oddaji ni izpolnjena (zahteva uporabnika: ob »napačno« mora vedno pisati razlog). x = vrstica iz simOceni, log = vsi vnosi naprave.
   Vrne {ti: kaj je vpisal ali '', t: razlog}. Po oddaji sme pisati tudi prava vrednost. */
const vnosKje=x=>{const z=x.filter(y=>y!=='#');return z.length?z.join(' → '):'globalni način'};
function simZakaj(M,x,log){const it=x.it,a=ansOf(it.s),kje=it.ctx==='#'?'privilegirani način (#)':it.ctx?nacPot(M,it.ctx).replace(/[»«]/g,''):'globalni način',isto=e=>evaluate(e.r,it.c,true).state==='done'||evaluate(e.c,it.c,true).state==='done',nac=e=>e.x.join('>').toLowerCase()===it.ctx.toLowerCase();
  if(jeShr(it))return{ti:'',t:x.zakaj||(log.some(e=>e.x[0]!=='#')?'konfiguracije nisi shranil':'naprave nisi nastavil')};
  {const e=log.find(e=>e.v&&isto(e)&&e.x.length===1&&simClani(e.x[0].toLowerCase()).includes(it.ctx.toLowerCase()));if(e)return{ti:e.r,t:'naprava ga je zavrnila: '+PREJ_T[e.v]}}
  if(x.e&&BREZ_RANGE.test(x.e.x[x.e.x.length-1]||''))return{ti:x.e.r,t:`vpisal si ga v »${vnosKje(x.e.x)}«, takega vmesnika pa ni. Za več vrat hkrati je ukaz »interface range …«`}; // shranjeni vnosi izpred v125
  if(x.e){const e=x.e,ti=e.r,kam=CAKE.find(([re,,kje])=>re.test(a)&&(!kje||kje.test(it.ctx))),dr=!nac(e)&&!simClani(e.x[e.x.length-1]||'').some(y=>simClani(it.ctx.split('>').pop()).includes(y));
    if(x.zakaj&&!dr)return{ti,t:x.zakaj};const A=a.split(' '),B=e.c.split(' '),en=(p,q)=>p.toLowerCase()===q.toLowerCase(),R=[];
    if(dr)R.push(`vpisal si ga v »${vnosKje(e.x)}«, spada pa v »${kje}«${kam?'. '+kam[1]:''}`);
    if(!isto(e)){let p=0;while(p<A.length&&p<B.length&&en(A[p],B[p]))p++;let k=0;while(k<A.length-p&&k<B.length-p&&en(A[A.length-1-k],B[B.length-1-k]))k++;const mA=A.slice(p,A.length-k).join(' '),mB=B.slice(p,B.length-k).join(' ');
      R.push(mA&&mB?`»${mB}« ni prav, prav je »${mA}«`:mA?`manjka »${mA}«`:mB?`»${mB}« je odveč`:'velike in male črke se morajo ujemati')}
    return{ti,t:R.join('. ')||x.zakaj||'vrednost ni prava'}}
  if(x.zakaj)return{ti:'',t:x.zakaj};
  // vpisan je bil, a ga na koncu ni več: kateri ukaz ga je odstranil ali zamenjal
  for(let i=log.length-1;i>=0;i--){const e=log[i],moj=y=>y.x.join('>').toLowerCase()===it.ctx.toLowerCase()||y.x.length===1&&/^interface /i.test(y.x[0])&&simClani(y.x[0].toLowerCase()).includes(it.ctx.toLowerCase());if(e.o||!isto(e)||!moj(e))continue;for(let j=i+1;j<log.length;j++)if(!simOstane(log.slice(i,j+1)).some(y=>(y===e||y.od===e)&&moj(y)))return{ti:e.r,t:`vpisal si ga, nato pa ga je ${/^(no|default) /i.test(log[j].c)?'odstranil':'zamenjal'} »${log[j].r}«`};break}
  if(x.manj&&x.manj.length)return{ti:'',t:'ukaza ni na: '+x.manj.map(y=>y.replace(/^interface /,'')).join(', ')};
  const zapr=it.ctx&&it.ctx!=='#'?it.ctx.split('>').findIndex((_,i,S)=>!log.some(e=>simClani([...e.x,e.o?e.c:''].filter(Boolean)[i]||'').includes(simClani(S[i])[0])&&e.x.length+(e.o?1:0)>i)):-1; // prvi način na poti, ki ga ni odprl
  return{ti:'',t:'manjka'+(zapr<0?'':`, načina »${kje.split(' → ')[zapr]}« nisi odprl`)}}
// zakaj ukaz spada prav tja: pogosti pasti posameznih tem
const CAKE=[[/^ip helper-address /,'Zahteva DHCP pride na vmesnik, kjer so odjemalci, zato mora biti posrednik tam, ne na povezavi proti strežniku'],
  [/^ip nat inside$/,'Promet VLAN-a pride na njegov podvmesnik, zato mora biti oznaka tam, ne na fizičnem vmesniku',/\.\d+$/],[/^ip address /,'VLAN na stikalu L3 ima naslov na vmesniku VLAN (SVI), vrata proti računalniku pa ostanejo L2',/^interface vlan/i],
  [/^ip address /,'Naslov ima skupina (Port-channel), ne posamezna vrata',/^interface port-channel/i],[/^ip ospf network point-to-point$/,'Samo na vmesniku Loopback pove, naj OSPF oglašuje celo omrežje namesto /32',/^interface loopback/i]];

// cela konfiguracija naenkrat (prilepljena v terminal ali napisana v polje »Cel config«): besedilo → vrstice za terminal.
// Odpadejo pozivi, komentarji in glava running-config, večvrstični banner se združi, odgovor na vprašanje pri ključu postane modulus
const CFG_EXEC=/^(en|ena\w*|disa\w*|conf\w*( t\w*)?|sh\w* .*|ping .*|trace\w* .*|wr\w*( \w+)?|copy .*|clear .*|debug .*|undebug .*|u all|terminal .*|reload.*|erase .*|delete .*|dir.*|clock set .*|vtp primary.*|exit?|end|do .*)$/i,CFG_NAV=/^(en|ena\w*|conf\w*( t\w*)?|end)$/i;
// besedilo iz Beležnice, Worda, spletne strani ali terminala: znaki, ki jih urejevalnik zamenja sam (dolgi vezaj, narekovaji), in nevidni znaki nazaj v navadne
const cfgCist=t=>String(t).replace(/\r\n?|[\u2028\u2029\u0085\v\f]/g,'\n').replace(/\x03/g,'^C').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g,'').replace(/[\t\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g,' ')
  .replace(/[\u2010-\u2015\u2212]/g,'-').replace(/[\u201c-\u201f\u00ab\u00bb]/g,'"').replace(/[\u2018-\u201b]/g,"'").replace(/\u2026/g,'...').replace(/[\x00-\x08\x0e-\x1f\x7f]/g,'');
const CFG_POZIV=/^\s*[\w.-]+(\([\w-]+\))?[#>] */,CFG_ALINEJA=/^\s*(\d+[.)]|[•●▪·*-])\s+(?=\S)/;
// vrstice, ki jih v kopiji terminala izpiše naprava sama (napake, dnevnik, vprašanja)
const CFG_NAPR=/^(%|[*.]?\w{3} +\d+ +(\d{4} +)?\d\d:\d\d:\d\d|\^$|enter configuration commands|building configuration|current configuration ?:|destination filename|the name for the keys will be|choose the size of the key|general purpose keys\.|a decimal number between|\[ok\]|version \d+(\.\d+)?$|boot-(start|end)-marker$)/i;
function cfgVrstice(t){
  const R=[];let b=null,iz=false;
  cfgCist(t).split('\n').forEach(v=>{
    if(b){const i=v.indexOf(b.z);b.t+=' '+(i<0?v:v.slice(0,i)).trim();if(i>=0){R.push(b.g+b.t.trim()+'#');b=null}return}
    v=v.replace(CFG_ALINEJA,'');const po=CFG_POZIV.test(v);v=v.replace(CFG_POZIV,'').trim();
    // pod ukazom show s pozivom je izpis naprave, ne ukazi (running-config so ukazi)
    if(po)iz=/^(do )?(sh\w* (?!run|start)|pi\w* |tr\w* )/i.test(v);else if(iz){if(!/^(en|ena\w*|conf\w*( t\w*)?)$/i.test(v))return;iz=false}
    const kb=/^how many bits in the modulus \[\d+\]: *(\d+)$/i.exec(v);if(kb)v=kb[1];
    if(!PROSTO_B.test(v))v=v.replace(/\s+(!|#|\/\/)\s.*$/,'');
    if(!v||/^([!#;]|\/\/|[-=*~_]{2})/.test(v)||/^[\w-]+:$/.test(v)||CFG_NAPR.test(v))return;
    const m=/^(banner \w+ )(\^C|\S)(.*)$/i.exec(v);if(m){const i=m[3].indexOf(m[2]);if(i<0){b={g:m[1]+'#',z:m[2],t:m[3]};return}if(m[2]==='^C')v=m[1]+'#'+m[3].slice(0,i)+'#'}
    const p=R[R.length-1]||'';if(/^crypto key generate rsa/i.test(p)&&/^\d+$/.test(v)){if(!/modulus/i.test(p))R[R.length-1]=p+' modulus '+v;return}
    if(/^(y|n|yes|no)$/i.test(v))return;
    R.push(v)});
  return R}
// besedilo za več naprav hkrati: naprava se začne s hostname, z vrstico »! ime« ali s pozivom »ime(config)#«; brez tega vse velja za napravo cur
function cfgRazdeli(t,devs,cur){
  const D=new Map(),daj=(d,v)=>{if(!D.has(d))D.set(d,[]);D.get(d).push(v)},ime=x=>devs.find(d=>d.toLowerCase()===String(x).toLowerCase());let d=cur;
  cfgCist(t).split('\n').forEach(v=>{
    const o=ime(v.replace(/^[\s!#=*:;/[\]-]+|[\s!#=*:;/[\]-]+$/g,'')),h=/^\s*(?:[\w.-]+(?:\([\w-]+\))?[#>] *)?hostname (\S+)\s*$/i.exec(v),p=/^\s*([\w.-]+)(?:\([\w-]+\))?[#>]/.exec(v);
    if(o){d=o;return}
    if(h&&ime(h[1])&&ime(h[1])!==d){const L=D.get(d)||[],z=[];while(L.length&&(CFG_NAV.test(L[L.length-1].trim())||!L[L.length-1].trim()))z.unshift(L.pop());d=ime(h[1]);z.forEach(x=>daj(d,x))}
    else if(p&&ime(p[1]))d=ime(p[1]);
    daj(d,v)});
  return[...D].map(([x,L])=>[x,cfgVrstice(L.join('\n'))]).filter(x=>x[1].some(y=>!CFG_NAV.test(y)))}
// naprava je v privilegiranem načinu, besedilo pa se začne z nastavitvami (npr. kopija running-config)
// en in conf t sta v prilepljenem besedilu odveč, če je konfiguracijski način že odprt
const cfgOdvec=(v,exec)=>!exec&&/^(en|ena\w*|conf\w*( t\w*)?)$/i.test(v);
const cfgZac=(L,exec)=>exec&&L.length&&!CFG_EXEC.test(L[0])?['configure terminal',...L]:L;

// prilepljeni ukazi za Linux, Windows in SQL: brez pozivov in komentarjev, nadaljevanje vrstice (\ ali `) se združi
function vrsticeOS(t,m){
  const P=m==='ps'?/^\s*(PS )?[A-Z]:\\[^>]*> ?/i:m==='sql'?/^\s*(mysql|MariaDB \[[^\]]*\])> ?/i:/^\s*(\[[^\]]*@[^\]]*\][#$]|[\w.-]+@[\w.-]+:[^$#]*[#$]|\$(?= )) ?/,K=m==='sql'?/^(--|#)/:/^#(?!!)/;
  return cfgCist(t).replace(m==='ps'?/ *`\n\s*/g:/ *\\\n\s*/g,' ').split('\n').map(v=>v.replace(P,'').trim()).filter(v=>v&&!K.test(v))}

/* ---------- kratice ---------- */
// KR: kratica → [polno ime, pomen, samo v seznamu]; v ukazih se iščejo tudi z malimi črkami (vsaj 3 znaki)
let KR=null,KRE=null,KRL=null;
function krInit(){if(KR)return;KR={};(window.KRATICE||[]).forEach(([,o])=>Object.assign(KR,o));
  // za kratico je lahko številka ali različica (VTPv3, SHA256, DC01), pred njo ne sme biti črka ali vezaj (RTR-ISP je ime naprave)
  KRE=new RegExp('(?<![\\p{L}\\d_.@-])('+Object.keys(KR).sort((a,b)=>b.length-a.length).join('|')+')(?=v\\d|[^\\p{L}]|$)','gu');
  KRL={};Object.keys(KR).forEach(k=>{if(k.length>2&&!/^(BIND|SPAN|ISO|URL|PAT|ACE)$/.test(k))KRL[k.toLowerCase()]=k})}
// seznam kratic v besedilu; cmd = besedilo ukaza
function kratList(text,cmd){krInit();const S=new Set();for(const m of String(text||'').matchAll(KRE))S.add(m[1]);
  if(cmd)String(cmd).toLowerCase().split(/[^a-z0-9]+/).forEach(w=>{if(Object.hasOwn(KRL,w))S.add(KRL[w])});return[...S].filter(k=>!KR[k][2])}
const kratItem=k=>`<span><b>${esc(k)}</b> = ${esc(KR[k][0])} <i>(${esc(KR[k][1])})</i></span>`;
// vrstica s polnimi imeni; več kot max kratic se skrije v »Kratice (n)«
function kratBox(text,cmd,max=6){const L=kratList(text,cmd);if(!L.length)return'';const h=L.map(kratItem).join('');
  return L.length>max?`<details class="krat"><summary>Kratice (${L.length})</summary><div>${h}</div></details>`:`<div class="krat"><div>${h}</div></div>`}

/* ---------- navodilo »na poli« (data-pola.js): ob vsakem točnem navodilu še, kako bi to zapisala naloga ---------- */
const poliUkaz=(SS,i,mode)=>{const s=SS[i],m=s[4]||mode||'ios';return window.naPoli(ansOf(s),m,m==='ios'?((/\(([^)]*)\)/.exec(s[0])||[0,''])[1]+' '+(routerHint(SS,i)||'')):'')};
// naloga z več ukazi: vsak stavek enkrat, brez navigacije in brez splošnih stavkov o vmesnikih, če je še kaj drugega
function poliNal(SS,mode){const L=SS.map((_,i)=>poliUkaz(SS,i,mode)).filter(Boolean),V=[...new Set(L.filter(x=>!x.k).map(x=>x.t))],K=V.filter(t=>!/^Zahteva velja/.test(t));return K.length?K:V.length?V:[...new Set(L.map(x=>x.t))].slice(-1)}
const poliHtml=L=>!L||!L.length?'':L.length===1?`<p class="poli"><b>Na poli:</b> ${esc(L[0])}</p>`:`<div class="poli"><b>Na poli:</b><ul>${L.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`;
/* Oblika navodila na kartici (zahteva uporabnika: »samo vtipkam ukaze«): oba = točno in na poli, pola = samo na poli, brez = samo naslov. Pri pola in brez so vrednosti v tabeli, ker jih ima na tekmovanju tabela. */
let OBL_SILA=null; // vaja »brez navodil« iz zbirke ukazov velja samo zanjo
const OBLIKE=[['oba','Točno navodilo in na poli'],['pola','Samo kot na poli'],['brez','Brez navodil']],oblika=()=>{const o=OBL_SILA||store.get('nav-oblika','oba');return OBLIKE.some(x=>x[0]===o)?o:'oba'};
const oblikaHtml=()=>`<p class="skup">Navodilo na kartici</p><p class="chips" id="obl" role="group" aria-label="Navodilo na kartici">${OBLIKE.map(([k,n])=>`<button type="button" class="chip${oblika()===k?' on':''}" data-obl="${k}" aria-pressed="${oblika()===k}">${n}</button>`).join('')}</p>`;
const oblikaKlik=()=>{const e=$('#obl');if(e)e.onclick=ev=>{const b=ev.target.closest('[data-obl]');if(!b)return;store.set('nav-oblika',b.dataset.obl);e.querySelectorAll('[data-obl]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})}};
// vrednosti, ki jih za ukaze potrebuješ: tabela naslovov (naslovi.js) in imena, gesla ter številke, ki jih v njej ni
function vredNal(SS){const T=NASLOVI.html(SS,null,'Vrednosti'),z=T.replace(/<[^>]+>/g,' '),L=[...new Set(SS.flatMap(s=>ansOf(s).replace(/^banner motd (.)(.*)\1$/,'$2').split(/\s+/)).filter(x=>(/[A-Z@]/.test(x)||/^\d+$/.test(x))&&!/^(255|0)\./.test(x)&&!/^Null/i.test(x)&&!z.includes(x)&&!(/^[A-Z][a-z-]+\d/.test(x)&&z.includes(x.replace(/^[A-Za-z-]+/,'')))))];
  return T+(L.length?`<p class="note">Še potrebuješ: ${L.map(x=>`<code>${esc(x)}</code>`).join(', ')}</p>`:'')}
const navKart=(req,SS)=>{const o=oblika(),P=poliHtml(poliNal(SS)),q=`<p class="req">${esc(req)}</p>`;return o==='oba'?q+P:`${o==='pola'?P:`<p class="note">Vtipkaj vse ukaze, vrstni red je tvoj.</p>`}${vredNal(SS)}<details class="ref"><summary>Pokaži navodilo</summary>${q}${o==='brez'?P:''}</details>`};

/* ---------- zbirka vseh ukazov (zavihek »Ukazi«) ---------- */
// vsak ukaz enkrat (vzorec brez vrednosti, exWords), prvi primer iz vaj, kartic ali scenarijev, nato dodatek data-ukazi.js
let CCAT=null;
// ključ vzorca ukaza (brez vrednosti) za korak i – isti v zbirki, trenerju, izpitu in pri rdeči piki
// odpiranje tunela, SVI, Port-channela ali podvmesnika je svoj ukaz: vaja teme se začne z njim, kot v Kako deluje
const ifVrsta=a=>(/^interface (tunnel|vlan|port-channel|loopback|range)/i.exec(a)||[0,/^interface \S+\.\d/i.test(a)?'podvmesnik':''])[1].toLowerCase();
/* Isti ukaz v drugem zapisu ali z drugim imenom je en ključ (zahteva uporabnika: v zbirki dvakrat zapored ista zahteva). Vpis sprejme vse zapise kot prej, stare shranjene ključe popravi kanSelitev. */
const KAN=[[/^no ip domain(-lookup| \*)$/,'no ip domain lookup'],[/^ip domain-name \*$|^ip domain \* \*$/,'ip domain name *'],[/^line con \*$/,'line console *'],[/^(write memory|write-memory|copy running-config startup-config)$/,'write memory'],[/^clock timezone (\S+)( \*)+$/,'clock timezone $1 *'],[/^banner motd .*$/,'banner motd *'],
  [/^(set as-path prepend)( \*)+$/,'$1 *'],[/^(ipv6 dhcp server|keyring \*|set ikev2-profile|policy-map|zone security|zone-member security|match dscp|logging trap|description) \S.*$/,'$1 *'],[/^class (?!class-default|type).*$/,'class *'],[/^(match identity remote address|lease|address)( \*)+$/,'$1 *'],[/^(monitor session \* source interface \*) both$/,'$1'],[/^(username) \S+ (privilege \* secret \*)$/,'$1 * $2'],[/^username urgent .*common-criteria-policy .*$/,'username * common-criteria-policy']];
function kanKey(k){const[m,c,...R]=k.split('|');if(m!=='ios')return k;let w=R.join('|');for(const[re,z]of KAN)if(re.test(w)){w=w.replace(re,z);break}
  return[m,/af-interface/.test(c)?'router-af-interface':/eigrp/.test(c)?'eigrp':c==='router'&&/^bfd/.test(w)?'routerospf':c,w].join('|')}
// ob vsakem odprtju zavihka (druga naprava lahko prinese stare ključe): osvojeni ukazi in rdeče pike pod starimi ključi
function kanSelitev(){const f=(ime,pre)=>{const O=store.get(ime,null);if(!O||typeof O!=='object')return;let n=0;Object.keys(O).forEach(k=>{if(!k.startsWith(pre+'ios|'))return;const q=pre+kanKey(k.slice(pre.length));if(q===k)return;n++;if(!(q in O)||O[k]&&!O[q])O[q]=O[k];delete O[k]});if(n)store.set(ime,O)};f('ukazi','');f('nevem','cmd:')}
function cmdKey(SS,i,mode){const s=SS[i],m=s[4]||mode,a=ansOf(s),w=m==='txt'?a.trim().replace(/\s+/g,' '):exWords(a,m).flat().join(' ').replace(m==='ios'?/^do /:/^$/,''); // vrstice datotek ostanejo vse
  // ista beseda v različnih protokolih (network v OSPF, EIGRP, BGP, DHCP …) je drug ukaz
  const c=m==='ios'&&/^(no )?(network|redistribute|passive-interface|bfd|priority|address|timers)\b/.test(w)?ctxOf(s[0],m)+(routerHint(SS,i)||''):m==='ios'&&/^interface\b/.test(w)?ifVrsta(a):'';
  return kanKey([m,c,w].join('|'))}
/* Zbirka ukazov (Ukazi na pamet) gre po istem vrstnem redu kot Kako deluje (zahteva uporabnika): teme po HOWS, ukazi teme po njenih postopkih (POTEK).
   Vrstni red postopkov v vrstici = vrstni red v temi. Nova tema potrebuje vrstico (test vrstni-red). */
const CAT_POT=[['Osnove in dostop',['ssh','aaa','utrd','ip','ntp','uprav','tftp','ftp','span']],['Naslovi vmesnikov',['ip','intervlan']],['NTP in upravljanje',['ntp','uprav','nadzor','tftp','ftp','span']],['VLAN, trunk in VTP',['vlan','vtp']],['STP in MST',['stp']],['EtherChannel',['etherchannel']],['L3 stikalo in SVI',['intervlan']],['Router-on-a-stick',['intervlan']],['Varnost L2',['l2sec','snooping','dot1x']],
  ['Statično usmerjanje',['static','sla']],['Multicast',['mcast']],['OSPF',['ospf','ospfobm','ospfkey','ospfv3','bfd']],['EIGRP',['eigrp','bfd']],['Redistribucija in route-map',['redist','bgp','pbr']],['BGP',['bgp']],['VRF',['vrf']],['IPv6',['ipv6','ospfv3']],['HSRP in VRRP',['hsrp','vrrp']],['DHCP',['dhcp']],['NAT',['nat']],['QoS',['qos']],['ACL',['acl']],['Požarni zid',['zbf']],['GRE in IPsec',['gre','dmvpn']],['Preverjanje (show)',[]]];
// ukazi ene teme po postopku; ukaz, ki ga postopek ne pozna, ostane za ukazom, za katerim stoji v vaji, odstranjevanje (no …, ki ga v postopku ni), preverjanje in brisanje so na koncu
function catUredi(t,L){const V=window.VRSTNI,Q=(CAT_POT.find(x=>x[0]===t)||[0,[]])[1],ost=CAT_POT.flatMap(x=>x[1]).filter((q,i,A)=>A.indexOf(q)===i&&!Q.includes(q)),vsi=[...Q,...ost];
  const isci=(a,p,o)=>{for(let i=0;i<vsi.length;i++){const m=V.mesto(vsi[i],a,p,o);if(m)return[i,m.n]}return null},
    kje=(a,p)=>isci(a,p)||(x=>x&&[...x,1])(/^no /.test(a)?isci(a.slice(3),p)||isci(a.slice(3)+' mode active',p):null)||(/^(do )?(show|clear) /.test(a)?null:isci(a,p,true)),exec=x=>/^(do |show |clear |ping |delete |debug |undebug )/.test(x.a);
  const R=L.map((x,n)=>{let m=kje(x.a,x.s[0]),d=0;if(/^interface/i.test(x.a)&&m&&m[0]>=Q.length&&x.SS[x.i+1]){const y=kje(ansOf(x.SS[x.i+1]),x.SS[x.i+1][0]);if(y&&y[0]<Q.length){m=y;d=-1}}if(!m&&!exec(x))for(let i=x.i-1;i>=0&&!m;i--){d++;m=kje(ansOf(x.SS[i]),x.SS[i][0])}
    return{x,n,k:[t!=='Preverjanje (show)'&&(exec(x)||!m&&!/\(/.test(x.s[0]))?2:m&&m[2]?1:0,...(m||[999,0]).slice(0,2),d]}});
  return R.sort((a,b)=>{for(let i=0;i<4;i++)if(a.k[i]!==b.k[i])return a.k[i]-b.k[i];return a.n-b.n}).map(o=>o.x)}
function cmdCat(){
  if(CCAT)return CCAT;const M=new Map(),LB={};
  (window.TRACKS||[]).forEach(t=>t.labs.forEach(l=>{LB[l.id]={l,t}}));
  const add=(SS,i,mode,lab,topic)=>{const s=SS[i],m=s[4]||mode,a=ansOf(s),key=cmdKey(SS,i,mode);if(M.has(key))return;
    const g=m==='ios'?'Cisco':m==='ps'?'Windows':'Linux';
    const t=topic||(g==='Cisco'?(classify(SS,i,m,lab)||{t:'Osnove in dostop'}).t:lab.title);
    // brez konteksta vaje mora naloga povedati vsa imena in vrednosti: dopiši manjkajoče (masko izpelješ sam)
    const low=s[1].toLowerCase(),miss=m!=='ios'?[]:[...new Set(a.split(/\s+/))].filter(x=>(/\d\d|@|\./.test(x)&&/\d/.test(x)||/[A-Z]/.test(x))&&!(x==='22'&&/SSH/.test(s[1]))&&!/^(255|0)\.\d|^#|\||^(Sun|Mar|Oct)$/.test(x)&&!x.split(',').every(y=>low.includes(y.toLowerCase()))&&!low.includes(x.toLowerCase())&&!low.includes(x.replace(/^[A-Za-z-]+(?=\d)/,'').split('-')[0].toLowerCase()));
    const e=explain(a,m);
    M.set(key,{key,m,a,s:miss.length?[s[0],s[1]+' Vrednosti: '+(miss.length>3?a.replace(/^\S+ /,''):miss.join(', '))+'.',...s.slice(2)]:s,g,t,SS,i,lab,x:e?e.t:''})};
  (window.TRACKS||[]).forEach(t=>t.labs.forEach(l=>l.steps.forEach((_,i)=>add(l.steps,i,l.mode||t.mode,l))));
  (window.CARDS||[]).forEach(c=>{for(let n=0;n<=30;n++){const r=seeded(n),S=c.gen({pick:a=>n?a[Math.floor(r()*a.length)]:a[0]}).steps;S.forEach((_,i)=>add(S,i,'ios'))}});
  (window.SCENS||[]).forEach(sc=>{for(let n=1;n<=SCEN_SEEDS;n++)scenSeme(sc,n).tasks.forEach(t=>t.steps.forEach((_,i)=>add(t.steps,i,'ios')))});
  // navodila 2027 (dodatne teme), vadba show in popravki napak
  if(window.NALOGA)window.NALOGA.DEVS.forEach(d=>{const S=window.NALOGA.dod(d);S.forEach((_,i)=>add(S,i,'ios'))});
  if(window.SHOW){Object.entries(window.SHOW.izpisi).forEach(([d,L])=>L.forEach(x=>x.c.forEach(c=>add([[d+'#',x.q,c]],0,'ios'))));window.SHOW.napake.forEach(x=>x.fix.forEach((_,i)=>add(x.fix,i,'ios')))}
  if(window.PONASTAVI)window.PONASTAVI.L.forEach(x=>x.kor.forEach((_,i)=>add(x.kor,i,x.m||'ios',x.lab&&(LB[x.lab]||{}).l)));
  // peti podatek vnosa = ukaz, ki je odprl način (npr. »router eigrp 100«), da se loči protokol
  (window.UKAZI||[]).forEach(b=>b.L.forEach(([task,cmd,p,m,pred])=>{const lab=LB[b.t]&&LB[b.t].l,SS=[...(pred?[[b.p,'',pred]]:[]),[p||b.p,task,cmd,null,m||b.m]];add(SS,SS.length-1,m||b.m,lab,lab?lab.title:b.t)}));
  const T=[...CAT_POT.map(x=>x[0]),...Object.values(LB).map(x=>x.l.title)],G=['Cisco','Windows','Linux'];
  return CCAT=[...M.values()].map((x,n)=>({x,n})).sort((p,q)=>G.indexOf(p.x.g)-G.indexOf(q.x.g)||T.indexOf(p.x.t)-T.indexOf(q.x.t)||p.n-q.n).map(o=>o.x),CCAT=[...new Set(CCAT.map(x=>x.g==='Cisco'?x.t:''))].flatMap(t=>{const L=CCAT.filter(x=>(x.g==='Cisco'?x.t:'')===t);return t?catUredi(t,L):L});
}

// [{k:ime, a:prvi korak, n:število}] ali null, če koraki nimajo sekcij
/* Napredek po temah v scenarijih (zahteva uporabnika: vidi, kateri del je končan, kot sekcije v Konfiguraciji 2027).
   Ime odseka je kratko: najprej po imenu naloge (GRE in IPsec imata isto temo statistike), nato po temi. */
const ODS_IME=[[/^Preveri( |:|$)/,'Preveri'],[/^(Naslovi vmesnikov|Opisi povezav)/,'Naslovi'],[/^(IKEv2|IPsec|Zaznavanje mrtvega)/,'IPsec'],[/^FTP/,'FTP'],[/TFTP|^(Kopija|Prenos|Arhiv)/,'TFTP'],[/VTP/,'VTP'],[/MST/,'MST'],[/^(BFD za privzeto|PBR)/,'Poti'],[/^Shranjevanje/,'Shrani'],
  [/DMVPN|NHRP/,'DMVPN'],[/VRF|^(Internet za|Tunel) (GOSTI|KAMERE|PARTNER)/,'VRF'],[/^(Meritev govora|Odzivnik meritev|Preverjanje storitve|Alarm meritve|Obvestilo o izpadu|Privzeta pot s sledenjem|Združeno sledenje)/,'IP SLA'],[/^(Gesla|Strog SSH|Pogled za operaterja|Stare funkcije|Zaščita procesorja)/,'Utrjevanje'],[/^Urejen dnevnik/,'Upravljanje'],[/^QoS/,'QoS'],[/^(802\.1X|MAB|Ukazi strežnika RADIUS|Gosti in izpad RADIUS|Način vrat 802)/,'802.1X']],
  ODS_TEMA={'Osnove in dostop':'Osnove','Naslovi vmesnikov':'Naslovi','VLAN, trunk in VTP':'VLAN','STP in MST':'STP','L3 stikalo in SVI':'SVI','Router-on-a-stick':'Podvmesniki','HSRP in VRRP':'HSRP','Statično usmerjanje':'Poti','Redistribucija in route-map':'Redistribucija','GRE in IPsec':'GRE','NTP in upravljanje':'Upravljanje','Preverjanje (show)':'Preveri'};
const odsIme=(ime,tema)=>(ODS_IME.find(([re])=>re.test(ime))||[0,ODS_TEMA[tema]||tema||'Drugo'])[1];
// odsek vsake naloge scenarija (Vaja, Vodeno)
function odsNaloge(tasks){return tasks.map(t=>odsIme(nalIme(t),temeNalog(t.steps,t.steps.map(()=>t.title))[0]))}
// odseki ene naprave (Izpit): [{k: ime, L: ukazi modela}] v vrstnem redu pole, »Preveri« na koncu; vsak ukaz je v natanko enem
function odsNaprave(M,SS,nal,dev){
  const G=temeNalog(SS,nal),O=new Map(),r=t=>{const i=TEM_RED.indexOf(t);return i<0?TEM_RED.length:i};
  M.items.forEach(it=>{const k=odsIme(nalIme({title:nal[it.i],dev}),G[it.i]),x=O.get(k)||{k,L:[],r:99};x.r=k==='Preveri'?99:k==='Shrani'?98:Math.min(x.r,r(G[it.i]));x.L.push(it);O.set(k,x)});
  return[...O.values()].sort((a,b)=>a.r-b.r)}
function sekcije(SS){const L=[];SS.forEach((s,i)=>{const x=L[L.length-1];if(x&&x.k===s.k)x.n++;else L.push({k:s.k,a:i,n:1})});return L.length>1&&L.every(x=>x.k)?L:null}
// označene sekcije konfiguracije 2027 (»sek:vaja|ime«), točke navodil (»nal:4a«) in naloge scenarijev (»nlg:ime«): [{key, ime, kje, href, ukazi: ključi zbirke}]
function markedSek(N=store.get('nevem',{}),Q=store.get('nevem-nal',{})){
  const on=k=>N[k]>0,L=[];
  (window.TRACKS||[]).forEach(t=>t.labs.forEach(l=>(sekcije(l.steps)||[]).forEach(x=>{const key=`sek:${l.id}|${x.k}`;if(on(key))L.push({key,ime:x.k,kje:l.dev[0],href:l.id,ukazi:[...new Set(l.steps.slice(x.a,x.a+x.n).map((_,i)=>x.a+i).filter(i=>/^(do )?show /.test(ansOf(l.steps[i]))||!EX_NAV.test(ansOf(l.steps[i]))).map(i=>cmdKey(l.steps,i,l.mode||t.mode)))]})})));
  if(window.NALOGA)window.NALOGA.tocke.forEach(t=>{const key='nal:'+t.id;if(!on(key))return;const S=new Set();nalogaDevs(t.id).forEach(d=>{const X=nalogaDev(d),nd=nalogaNeed(d,t.id),st=needSteps(X.M,nd);X.M.items.filter(it=>st.includes(it.s)).forEach(it=>S.add(cmdKey(X.steps,it.i,'ios')))});
    L.push({key,ime:`${t.id} ${t.h}`,kje:'navodila',href:'n-'+t.id,ukazi:[...S]})});
  // naloge scenarijev so na vrhu seznama
  Object.keys(N).filter(k=>k.startsWith('nlg:')&&on(k)).forEach(key=>L.unshift({key,ime:key.slice(4),kje:'scenariji',href:'scenariji',ukazi:Q[key]||[]}));
  return L}

/* ---------- rdeča pika ob nalogi scenarija (»nlg:<ime>«) ---------- */
// ime naloge brez naprave in številk, da ista naloga na drugi topologiji ostane označena; »Preveri« dobi še temo
function nalIme(t,tema){const n=t.title.split(t.dev).join('').replace(/ (na|do|za)?\s*$/,'').replace(/^Bazen .*/,'Bazen DHCP').replace(/^(Tip območja) \d+/,'$1').replace(/ proti \S*[A-Z]\S*$/,'').trim();return n==='Preveri'&&tema?'Preveri: '+tema:n}
// ukazi nalog brez premikanja med načini
const nalUkazi=(L,sam)=>{const U=re=>[...new Set(L.flatMap(t=>t.steps.map((_,i)=>i).filter(i=>re(ansOf(t.steps[i]))&&(!sam||(classify(t.steps,i,'ios')||{}).t===sam)).map(i=>cmdKey(t.steps,i,'ios'))))],A=U(a=>/^(do )?show /.test(a)||!EX_NAV.test(a)&&!SHRANI.test(a));
  return A.length?A:U(a=>!/^(end|exit|conf)/.test(a))}; // naloga je lahko samo ping ali copy
// točka navodil Izpita → [ime, naloge, ki spadajo k njej]; dodatke poveže out.dopT/dopU (data-dopol.js)
const TOC={VTP:['VTP',/VTP|MST/],VLAN:['VLAN',/^VLAN-i|Trunk|Dostopna|^Povezava/],EC:['EtherChannel',/EtherChannel|Porazdelitev/],STP:['STP',/^STP|Vrata proti računalniku/],NASL:['Naslovi vmesnikov',/^Naslovi/],SVI:['Usmerjanje med VLAN-i',/SVI|Router-on|usmerjanje|Usmerjanje|^Vrata$|^Povezava|Trunk proti/],HSRP:['HSRP',/HSRP/],IPV6:['IPv6',/IPv6/],DHCP:['DHCP',/^Bazen|^DHCP( posredovanje)?$|Izključeni/],
 STAT:['Statične poti',/^(Poti?|Rezervna|Privzeta)\b(?!.*IPv6)/],OSPF:['OSPF',/OSPF|^ABR|^BFD|Tip območja|Strošek|Točka|Zunanje poti|partnerja/],EIGRP:['EIGRP',/EIGRP/],BGP:['BGP',/BGP/],RED:['Redistribucija',/Redistribucija|uvoz/],GRE:['Tunel',/[Tt]unel/],IPSEC:['IPsec',/IKEv2|IPsec/],VRATA:['Vrata uporabnikov',/Vrata uporabnikov|Zaščita vrat|Dostopna/],L2SEC:['Zaščita L2',/snooping|ARP|Vrata strežnika/],NAT:['NAT',/NAT|PAT|Notranji/],ACL:['ACL',/ACL/],UPR:['Upravljanje',/NTP|Upravlj|Odjemalec/],TFTP:['TFTP',/TFTP|Kopija|Prenos/],SHR:['Shranjevanje',/^Shranjevanje/]};
const TOC_OSN=[['Ime naprave',/^hostname/],['SSH',/^(ip domain|crypto key|ip ssh|transport input ssh)/],['Uporabnik in linije',/^(username|line|login|transport)/],['Gesla',/^(enable|service password|username)/],['Sporočilo dneva',/^banner/]];
function tockaNal(H,out,x){
  const id=(out.dopU||{})[x.r],o=x.k==='OSN'?H.osn.indexOf(x.r):-1;
  if(o>=0&&TOC_OSN[o]){const S=H.devs[0].steps,[n,re]=TOC_OSN[o];return[n,[...new Set(S.map((_,i)=>i).filter(i=>H.devs[0].nal[i]==='Osnove'&&re.test(ansOf(S[i]))).map(i=>cmdKey(S,i,'ios')))]]}
  if(x.k==='SHR'){const S=H.devs[0].steps,i=S.findIndex(s=>SHRANI.test(ansOf(s)));return[TOC.SHR[0],i<0?[]:[cmdKey(S,i,'ios')]]}
  if(id){const L=out.tasks.filter(t=>t.dop===id);return[L.length?nalIme(L[0]):window.SCEN_DOPIME[id],nalUkazi(L)]}
  const T=TOC[x.k];if(!T)return null;const N=out.tasks.filter(t=>!/^Preveri/.test(t.title)),U=nalUkazi(N.filter(t=>t.dop?(out.dopT||{})[t.dop]===x.k:T[1].test(nalIme(t))));
  if(x.k==='STAT'&&!U.length){const P=N.filter(t=>nalIme(t)==='Upravljalski naslov');if(P.length)return['Upravljalski naslov',nalUkazi(P)]} // samo privzeti prehod stikal
  return[T[0],U.length?U:nalUkazi(N,{NASL:'Naslovi vmesnikov',STAT:'Statično usmerjanje',SVI:'L3 stikalo in SVI'}[x.k])]} // nastavitev je del druge naloge: izberi ukaze po temi
// posamezna zahteva pod točko navodil: ime brez naprav, naslovov, vmesnikov in številk, da ostane označena tudi na drugi topologiji (D = imena naprav na sliki)
function zahIme(z,D){const d=[...D].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.-]/g,'\\$&')).join('|')||'$^';
  return z.replace(/\*\*/g,'').replace(/ po teh zahtevah:?$/,'').replace(new RegExp(`(?<![\\w-])(${d})(?![\\w-])`,'g'),'…').replace(/\b(G|Te|Fa)\d[\d/.–-]*(?<=\d)/g,'…').replace(/\b(Tunnel|Tu|LAN|Port-channel)\d+/g,'$1…').replace(/(naj nima dostopa do … prek|prepreči dostop do … prek) \S+( \(tcp \d+\))?/,'$1 …').replace(/^\S+(?= naj nima dostopa)/,'…').replace(/(ACL) [A-Z][A-Z0-9]*(-[A-Z0-9]+)*(?=[ ,.])/g,'$1 …').replace(/\b([Bb]azen[ua]?) [A-Z]+…?(?=[ ,.)])/g,'$1 …')
   .replace(/(?<![\w…@–-])(?!802\.1)\d[\d.,:/–]*(?![\w])/g,m=>'…'+(/[.,:]$/.test(m)?m.slice(-1):'')).replace(/…((, | in | )…)+/g,'…').trim()}
// ukazi za eno zahtevo: med ukazi točke U tisti, ki jih besedilo omenja [zahteva, ključ ukaza]; če nobeden, vsi ukazi točke
const ZAH_U=[[/router-id/i,/router-id|\|eigrp \* \*$/],[/BFD/,/bfd|fall-over/],[/točka-točka/,/point-to-point/],[/overi|zaščiti z|MD5|HMAC/,/authentication|key|password/],[/Hello|vsako sekundo|zadržanja/,/hello|dead|hold|timers|rate fast/],[/Gb\/s/,/auto-cost/],[/strošek OSPF/i,/ospf cost/],[/pasivn|Prepreči pošiljanje/,/passive|af-interface/],[/stub|NSSA|Območje/i,/stub|nssa|default-cost/],[/povzet/i,/summary|range|ip route/],[/po zagonu/,/max-metric/],[/prioritet|DR na/,/priority/],
 [/privzet[aoe]? pot/i,/default-information|ip route|ipv6 route/],[/izključi/i,/excluded/],[/bazen|Odjemalci/i,/dhcp pool|\|network|address prefix|default-router|dns|domain-name|nat pool|overload/],[/rezerviraj/,/\|host |client-identifier/],[/posreduj/,/helper/],[/opcijo|najem/,/option|lease/],[/pasovn/,/bandwidth/],[/segment TCP/,/mtu|mss/],[/Izvor (in cilj|tunela)|Tu(nnel)?\d/,/tunnel (source|dest)|interface/],[/geslom iz/,/password/],[/opiši/i,/description/],[/enega skoka/,/ttl/],[/javni blok/,/null0|network|prefix/],[/route-map/,/route-map|set /],
 [/statični NAT|javnem naslovu/,/source static/],[/standardn\S* .*ACL|ACL-?.*NAT|razširjen/,/access-list|permit|deny|access-group/],[/dovoli|zavrzi|prepove/i,/permit|deny|drop|allowed|inspect/],[/zunanjega vmesnika/,/overload|nat outside/],[/največ .*prevodov/,/translation/],[/IP SLA/,/sla|track|icmp|frequency/],[/dvakratno metriko/,/variance/],[/imenovani način|klasični način/,/router eigrp|address-family|auto-summary/],[/IKEv2 naj/,/dpd/],[/oglase RA/,/nd ra/],[/ACL V6/,/ipv6 (access-list|traffic)|deny|permit/],[/naslove s slike/,/address|unicast/],[/HSRP za IPv6/,/ipv6/],[/Oglašuj/,/\|network|area \*/],[/PortFast|posredovati/,/portfast|bpduguard/],[/priklopom stikala/,/bpduguard/],[/prižgejo sama/,/errdisable/],[/postala vrh/,/guard root/],[/pred zanko/,/loopguard/],[/Vrh |vrh obeh/,/priority|root primary|root secondary/],[/predlogo/,/template|portfast|bpduguard/],
 [/port security/,/port-security/],[/broadcast omeji/,/storm-control broadcast|limit rate/],[/Multicast/,/multicast level|trap|load-interval/],[/RA Guard/,/raguard|device-role/],[/802\.1X/,/dot1x|radius|port-control|\|address|\|key/],[/izoliraj/,/protected|block/],[/dodeljene prek DHCP/,/verify source/],[/Zaščiti VLAN/,/snooping|inspection/],[/uRPF/,/verify unicast/],[/redirects/,/redirects|proxy-arp/],[/glasovni/,/voice/],[/private VLAN/,/private-vlan/],[/(Ustvari|ustvari|ustvari SVI).*VLAN|VLAN.*ustvari/,/\|vlan \*|\|name|interface/],[/ v VLAN|dostopna/,/access/],
 [/Zbiralnik/,/flow exporter|\|destination|transport/],[/monitor PROMET/,/monitor|record|exporter|\|source/],[/politiko OMEJI/,/police|policy/],[/razredom GOSTI/,/class-map|match|access-list|permit/],[/Območji sta/,/zone/],[/HTTPS, vklopi LLDP/,/http|lldp|cdp/],[/prednostni/,/ntp/],[/podpora/,/username|privilege/],[/ponuja|ponudi/,/tftp-server|access-list|permit/],[/lokalnim uporabnikom|in geslo/,/username|login|enable secret/],[/povezave proti usmerj/,/switchport/],[/podvmesnik/,/podvmesnik|encapsulation/],[/LACP|PAgP|pogajanje|Združi|protokola/,/channel-group|lacp/],[/kot trunk|native/,/trunk/],[/porazdeli/i,/load-balance/],[/UDLD/,/udld/],[/DTP/,/nonegotiate/],[/enkapsulacij/,/encapsulation/],[/zaupaj/i,/trust/],[/vezavo MAC/,/binding/],
 [/stratum|strežnik \*\*NTP/,/\bntp/],[/syslog/,/logging/],[/AAA/,/aaa/],[/RADIUS/,/radius/],[/SNMP/,/snmp/],[/prijava: uporabnik kopije/i,/ip ftp (user|pass)/],[/Izvor prometa FTP/,/ftp source/],[/pasivni način/,/passive/],[/KOPIJA-FTP/,/file prompt|event|action/],[/arhiviraj|kopiraj/i,/archive|path|tftp|copy|write|time-period/],[/konzola odjavi/,/exec-timeout|logging sync/],[/blokiraj prijavo/,/login/],[/časovni pas/i,/clock/],[/Pred zapise/,/timestamps/],[/Dnevnik povečaj/,/buffered/],[/sporočilo dneva/i,/banner|domain lookup/],[/zgoščeno geslo za/,/enable/],[/uporabnika netadmin/,/username|password-encryption/],[/SSH različice/,/ssh|transport/],[/Domena je|domeno skills/,/domain name|crypto key|hostname/],[/Geslo naj ima/,/policy|-case|length|lifetime/],
 [/GLAS/,/glas|signal|priority|bandwidth|dscp/],[/oblikuj/i,/shape|service-policy/],[/pravično/,/fair|class-default/],[/enako številki|Skupino|Navidezn|navidezni/i,/standby \* (ip|version)|vrrp/],[/vlogo nazaj/,/preempt/],[/izpade/,/track/],[/VTP/,/vtp/],[/MST/,/mst/],[/redistrib|uvoz/i,/redistribute|default-metric/],[/transportni|tunelski/,/mode t/],[/[Pp]eer/,/peer|address/],[/upravljalski naslov/,/ip address|default-gateway/]];
const zahUkazi=(z,U)=>{const R=ZAH_U.filter(x=>x[0].test(z)).map(x=>x[1]),L=U.filter(k=>R.some(re=>re.test(k)));return L.length?L:U};
// navodila Izpita in Ekstremnega: vsaka točka in vsaka zahteva pod njo ima svojo oznako; vrne funkcijo (točka, številka zahteve ali -1) → [ime, ukazi]
function tockeOzn(H,out){const V=window.NAVODILA(H).flatMap(r=>r.L),D=out.topo.nodes.map(n=>n.id),M=new Map(),st={},ime=n=>{st[n]=(st[n]||0)+1;return st[n]>1?`${n} (${st[n]})`:n};const T=V.map(t=>[t,tockaNal(H,out,t)]),kol={};T.forEach(([,x])=>{if(x)kol[x[0]]=(kol[x[0]]||0)+1});
  T.forEach(([t,x])=>{if(x)M.set(t.u,[[ime(kol[x[0]]>1?`${x[0]}: ${zahIme(t.u,D)}`:x[0]),x[1]],...t.z.map(z=>[ime(`${x[0]}: ${zahIme(z,D)}`),zahUkazi(z,x[1])])])});return(t,i=-1)=>(M.get(t.u)||[])[i+1]}
// pika; ukazi naloge se ob oznaki shranijo (store 'nevem-nal'), da jih zavihek Ukazi ponudi za vajo
const NAL_U={};
const nalPika=(ime,U,lbl)=>{const k='nlg:'+ime;NAL_U[k]=U;return ndot(k,lbl)},nalTekst=(ime,U,html)=>{const k='nlg:'+ime;NAL_U[k]=U;return pikT(k,html)};

// Topologija kot datoteka .pkt (pkt.js) ob vsaki sliki omrežja: V = [[napis, () => ({ime datoteke, T: topologija, X: nastavitve naprav})]]
const PTX=new Map();let ptxN=0;
function ptxGumb(V){return V.map(([n,fn])=>{const k='x'+(++ptxN);PTX.set(k,fn);if(PTX.size>40)PTX.delete(PTX.keys().next().value);return`<button type="button" class="ghost" data-izvoz="${k}" title="Prenesi topologijo za Cisco Packet Tracer (.pkt) in navodila (.txt)">⤓ ${esc(n)}</button>`}).join('')+'<span class="note ptxs" role="status"></span>'}
// celotno navodilo naloge v odložišče: navadno besedilo in HTML (oštevilčene točke in tabele v Notion, Word …); fn vrne {txt, html}
function kopGumb(fn){const k='x'+(++ptxN);PTX.set(k,fn);if(PTX.size>40)PTX.delete(PTX.keys().next().value);return`<button type="button" class="ghost" data-kopnav="${k}" title="Kopiraj celotno navodilo z naslovi in tabelami">⧉ Kopiraj navodilo</button>`}
async function kopiraj({txt,html}){
  try{await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([txt],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);return true}catch(e){}
  try{await navigator.clipboard.writeText(txt);return true}catch(e){}
  const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok}
const kopScen=(sc,out,osn)=>kopGumb(()=>window.NAVTXT.kopija(sc,out,osn));
// naloga scenarija: začetno stanje, torej nastavljeno je vse, česar naloga ne zahteva
const ptxScen=(sc,out,osn)=>()=>{const K=mrKd(sc,out),st=Object.fromEntries(window.SCEN_HARD(sc,out,{osn}).devs.map(d=>[d.dev,examModel(d.steps)]));return{ime:sc.id.replace(/\+/g,'-'),T:out.topo,X:{N:mrVodeno(out,K,st,()=>false).net,K,naslov:'Naloga: '+sc.name},txt:(X,ime)=>window.NAVTXT.scen(sc,out,osn,X,{ime})}};
const ptx27=()=>[['Packet Tracer: nastavljena',false],['prazna',true]].map(([n,p])=>[n,()=>({...PREGLED.izvoz(p),txt:(X,ime)=>window.NAVTXT.nal27(X,{ime})})]);
async function ptxDat(k){const o=PTX.get(k)(),b=await window.PKT.iz(o.T,ptModel,[],o.X),ime=o.ime+'.pkt';return{b,ime,ne:o.X.izpusceno||[],txt:o.txt(o.X,ime)}} // o.txt po izvozu: takrat je znano, česa PT ne podpira
// topologija in zraven navodila (navodila-txt.js); druga datoteka malo pozneje, ker brskalnik dveh hkratnih prenosov ne naredi vedno. Vrne imeni.
function ptxShrani(b,ime,txt){const daj=(v,n,tip)=>{const u=URL.createObjectURL(new Blob([v],{type:tip})),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)},n=ime.replace(/\.pkt$/,'')+'-navodila.txt';
  daj(b,ime,'application/octet-stream');setTimeout(()=>daj(window.NAVTXT.dat(txt),n,'text/plain;charset=utf-8'),400);return ime+' in '+n}

// Packet Tracer: naslovi računalnikov in strežnikov [ime, IP, maska, prehod]; prehod je navidezni naslov (HSRP) ali naslov usmerjevalnika/L3 stikala v istem omrežju
function ptHosts(out){
  const n=s=>s.split('.').reduce((a,b)=>a*256+ +b,0),ip4=/^\d+\.\d+\.\d+\.\d+$/,N=out.topo.nodes,type=Object.fromEntries(N.map(d=>[d.id,d.t])),nets=[],vip=[];
  out.tasks.forEach(t=>t.steps.forEach(s=>{const a=ansOf(s);let m;if(m=a.match(/^ip address (\S+) (255\S+)$/))nets.push({ip:m[1],mask:m[2],r:type[t.dev]!=='sw'});else if((m=a.match(/^(?:standby|vrrp) \d+ (?:ip|address) (\S+)/))&&ip4.test(m[1]))vip.push(m[1])}));
  const same=(a,b,mask)=>{const z=2**32-n(mask);return Math.floor(n(a)/z)===Math.floor(n(b)/z)};
  const V=[...new Set(N.flatMap(d=>d.sub||[]).filter(x=>/^VLAN \d+$/.test(x)))],cnt={};
  return N.filter(d=>d.t==='pc'||d.t==='srv').map(d=>{const S=d.sub||[],ip=S.find(x=>ip4.test(x)),cidr=S.find(x=>/^[\d.]+\/\d+$/.test(x)),vl=S.find(x=>V.includes(x)),k=cnt[cidr||vl]=(cnt[cidr||vl]||0)+1;
    if(S.some(x=>/^(DHCP|SLAAC)$/.test(x)))return[d.id,'samodejno ('+S.find(x=>/^(DHCP|SLAAC)$/.test(x))+')','samodejno','samodejno'];
    if(ip){const L=nets.filter(x=>same(x.ip,ip,x.mask)),g=L.find(x=>x.r)||L[0];if(!g)return[d.id,ip,'—','—'];return[d.id,ip,g.mask,vip.find(v=>same(v,ip,g.mask))||g.ip]}
    if(cidr){const base=cidr.split('/')[0],g=nets.find(x=>same(x.ip,base,x.mask));if(!g)return null;let h=n(base)+k;if(h>=n(g.ip))h++;return[d.id,'npr. '+[24,16,8,0].map(b=>Math.floor(h/2**b)%256).join('.'),g.mask,g.ip]}
    if(vl)return[d.id,`npr. 10.0.${V.indexOf(vl)+1}.${k}`,'255.255.255.0','ni (samo znotraj VLAN-a)'];
    return null}).filter(Boolean)}
/* ---------- trener ---------- */
// zgodovina vnesenih ukazov (puščica gor/dol, Ctrl+P/Ctrl+N kot v IOS), skupna vsem terminalom
const CMDH={L:[],add(t){t=t.trim();if(t&&this.L[this.L.length-1]!==t)this.L.push(t);if(this.L.length>200)this.L.shift()}};
function histKey(e,inp,h,paint){
  const up=e.key==='ArrowUp'||(e.ctrlKey&&e.key==='p'),dn=e.key==='ArrowDown'||(e.ctrlKey&&e.key==='n');if(!up&&!dn)return false;
  e.preventDefault();const L=CMDH.L;if(!L.length)return true;
  if(h.i==null){if(dn)return true;h.draft=inp.value;h.i=L.length}
  h.i=Math.max(0,h.i+(up?-1:1));inp.value=h.i>=L.length?h.draft:L[h.i];if(h.i>=L.length)h.i=null;
  paint();const n=inp.value.length;inp.setSelectionRange(n,n);return true;
}
// ko namig ali napaka zavzame prostor, ostane konec zgodovine viden; fokus ne premakne strani po svoje, terminal pa pride cel v pogled
// delovni prostor scenarija: topologija, navodila in terminal so hkrati na enem zaslonu (višina v CSS .xwork)
function xwSee(x){const b=x.getBoundingClientRect(),hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh'))||0;
  if(b.top<hh-2||b.bottom>window.innerHeight+2)window.scrollTo({top:b.top+window.scrollY-hh,behavior:'instant'})}
document.addEventListener('click',e=>{const x=e.target.closest('.xwork.izpis');if(x&&e.target.closest('.xgoal,[data-k],[data-tab],.sdev'))x.querySelectorAll('.izpis').forEach(y=>y.classList.remove('izpis')),x.classList.remove('izpis')});
function termFit(host,inp,hist){
  hist.addEventListener('scroll',()=>histPoz(hist),{passive:true});if(window.ResizeObserver)new ResizeObserver(()=>histVrni(hist)).observe(hist);
  if(document.fonts&&performance.now()<5000)document.fonts.addEventListener('loadingdone',()=>{hist._poz=null;histVrni(hist)},{once:true}); // po osvežitvi se s pisavo spremeni višina vrstic, zadnja mora ostati vidna
  izpisProc(hist);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&inp.value.trim()&&!JE_SHOW.test(inp.value.trim()))izpisProc(hist)},true);
  const tr=$('.tr',host),see=()=>{const xw=window.innerWidth>=981&&host.closest('.xwork');if(xw)return xwSee(xw);if(!host.closest('.fit')||window.innerWidth<861)return;const b=tr.getBoundingClientRect(),hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh'))||0;
    if(b.top<hh-2||b.bottom>window.innerHeight+2)window.scrollTo({top:b.top+window.scrollY-hh-8,behavior:'instant'})};
  inp.addEventListener('input',see);tr.addEventListener('click',e=>{if(e.target.closest('[data-a]')&&!e.target.closest('[data-a="how"]'))see()});
  return()=>inp.focus({preventScroll:true})}
// niz nalog v istem prostoru (kartice, naloge scenarija, naprave izpita): prejšnja naloga ostane živa z zgodovino terminala, zato »Nazaj« sega tudi čez njeno mejo; ima(k) se kliče pred vsako menjavo in si zapomni mesto v terminalu
/* ---------- rezultat po ukazih ---------- */
// B = [{c: g v prvo | o po napaki ali s pomočjo | r ni šlo (rešitev, 3 napake, manjka) | s ni rešeno ali preskočeno, a: ukaz, z: razlog, t: tema, k: ključ za rdečo piko}]
const RAZ_C=[['g','v prvo'],['o','z napako ali pomočjo'],['r','ni šlo'],['s','ni rešeno']];
// podnačin, v katerega spada ukaz; izpiše se pri ukazih, ki so v seznamu večkrat (summary-address pod vsakim tunelom)
const RAZ_M=new WeakMap(),razPod=(SS,i)=>{if(!RAZ_M.has(SS))RAZ_M.set(SS,examModel(SS));const M=RAZ_M.get(SS),it=M.items.find(x=>x.I.includes(i)),p=it&&it.ctx&&it.ctx!=='#'&&M.items.find(x=>x.path===it.ctx);return p?ansOf(p.s):''};
const razU=(SS,i,m,c,z,lab,q=classify(SS,i,m,lab)||{})=>({c,a:ansOf(SS[i]),z,t:q.t||'',u:q.k||'',k:cmdKey(SS,i,m),...(m==='ios'?{p:razPod(SS,i)}:{})}),razPrazen=(SS,m='ios')=>SS.map((_,i)=>razU(SS,i,m,'s','ni rešeno'));
const razN=B=>{const n={g:0,o:0,r:0,s:0};B.forEach(x=>n[x.c]++);return n},razP=B=>{const n=razN(B);return B.length?Math.floor(100*n.g/B.length):0};
// barva cele naloge: vse v prvo = ok, vsaj polovica v prvo = help, manj = no, nič rešeno = ''
const razB=B=>{const n=razN(B),v=B.length-n.s;return!v?'':n.g===B.length?'ok':n.g*2>=v?'help':'no'},razZ={'':'–',ok:'✓',help:'!',no:'✗'};
const razTrak=B=>{const n=razN(B);return`<span class="rtr" role="img" aria-label="${RAZ_C.filter(([k])=>n[k]).map(([k,t])=>`${t}: ${n[k]}`).join(', ')}">${RAZ_C.map(([k,t])=>n[k]?`<i class="${k}" style="flex-grow:${n[k]}" title="${t}: ${n[k]}"></i>`:'').join('')}</span>`};
const razVrsta=(ime,op,B,pik='')=>{const b=razB(B),kje=x=>B.some(y=>y!==x&&y.a===x.a)?[x.n,x.p&&'pod '+x.p].filter(Boolean).join(', '):'',L=['r','o','s','g'].flatMap(c=>B.filter(x=>x.c===c)),g=`<span class="st">${razZ[b]}</span><b>${esc(ime)}</b><span class="note">${esc(op)}</span><span class="rpc">${b?razP(B)+' %':''}</span>${razTrak(B)}`;
  return`<li class="${b}">${L.length?`<details><summary>${g}</summary><ul class="rul">${L.map(x=>`<li class="${x.c}"><i></i><div><code>${esc(x.a)}</code> <span class="note">${esc([kje(x),x.z||(x.c==='g'?'v prvo':'')].filter(Boolean).join(', '))}</span></div>${x.k?ndot('cmd:'+x.k):''}</li>`).join('')}</ul></details>`:`<div class="rv">${g}</div>`}${pik}</li>`};
// D = [{ime, op, B, pik}]: skupni trak z legendo, vrstica za vsako nalogo (klik pokaže vse ukaze: najprej tiste, ki niso šli, nato zelene), pri več temah še po temah
function razHtml(D){const A=D.flatMap(d=>D.length>1?d.B.map(x=>({...x,n:d.ime})):d.B),n=razN(A),T=new Map();A.forEach(x=>{if(x.t&&x.c!=='s')T.set(x.t,[...(T.get(x.t)||[]),x])});
  const te=[...T].sort((a,b)=>razP(a[1])-razP(b[1])||b[1].length-a[1].length);
  return`<div class="raz">${razTrak(A)}<p class="rleg">${RAZ_C.filter(([k])=>k!=='s'||n.s).map(([k,t])=>`<span class="${k}"><i></i><b>${n[k]}</b> ${t}</span>`).join('')}</p></div>
   <ul class="sum rsum">${D.map(d=>razVrsta(d.ime,d.op||'',d.B,d.pik)).join('')}</ul>${te.length>1?`<h3>Po temah</h3><ul class="sum rsum">${te.map(([t,B])=>razVrsta(t,`${B.length} ${B.length===1?'ukaz':B.length===2?'ukaza':B.length<5?'ukazi':'ukazov'}`,B,nalPika(t,[...new Set(B.map(x=>x.k).filter(Boolean))]))).join('')}</ul>`:''}`}
// črtice nad nalogami: ena na nalogo, klik jo odpre (naprej in nazaj, tudi še nerešene); naslK = prva še nekončana za trenutno (krožno), n = vse so končane
// ods = ime teme za vsako nalogo: črtice so združene po temah, številka naloge (data-crt) ostane
const crtice=(n,ime,ods)=>{const g=i=>`<button type="button" data-crt="${i}" title="${esc(i+1+'. '+ime(i))}" aria-label="${esc(i+1+'. '+ime(i))}"><i></i></button>`,I=[...Array(n).keys()],O=ods?[...new Set(ods)]:[];
  if(O.includes('Preveri'))O.push(...O.splice(O.indexOf('Preveri'),1));
  return`<div class="dots${O.length>1?' ods':''}" role="group" aria-label="Skoči na nalogo">${O.length>1?O.map(k=>`<div class="odsk" style="--n:${ods.filter(x=>x===k).length}"><span>${esc(k)}</span><div>${I.filter(i=>ods[i]===k).map(g).join('')}</div></div>`).join(''):I.map(g).join('')}</div>`};
// barve črtic: f(i) = razred naloge i ('' = še ni rešena), k = trenutna; tema je zelena, ko so rešene vse njene naloge
function crtBarve(host,k,f){host.querySelectorAll('.dots [data-crt]').forEach(b=>{const i=+b.dataset.crt;b.firstElementChild.className=i===k?'cur':f(i)});
  host.querySelectorAll('.odsk').forEach(o=>{const L=[...o.querySelectorAll('[data-crt]')].map(b=>+b.dataset.crt),n=L.filter(i=>f(i)&&f(i)!=='sk').length; // sk = v celoti preskočena
    o.classList.toggle('on',L.includes(k));o.classList.toggle('ok',n===L.length);o.title=`${o.firstElementChild.textContent}: ${n} / ${L.length}`})}
function crtKlik(host,f){host.querySelector('.dots').onclick=e=>{const b=e.target.closest('[data-crt]');if(b)f(+b.dataset.crt)}}
const naslK=(k,n,kon)=>{for(let i=1;i<=n;i++){const j=(k+i)%n;if(j!==k&&!kon(j))return j}return n};
function Niz(box){const N=[];return{tr:k=>N[k]&&N[k].tr,shrani:(k,tr)=>{N[k]={e:[...box.childNodes],tr}},ima:k=>{box.querySelectorAll('.hist').forEach(histPoz);return!!N[k]},odpri:k=>{box.replaceChildren(...N[k].e);box.querySelectorAll('.hist').forEach(histVrni);box.querySelectorAll('[data-nevem]').forEach(pikaStanje);return N[k].tr}}}
// iz zgodovine terminala odstrani ukaz (vrstica n) in vse za njim
const histNazaj=(hist,n)=>{if(!n||n.parentNode!==hist)return;while(n.nextSibling)n.nextSibling.remove();n.remove()};
/* Lepljenje v terminal: besedilo se očisti (cfgCist); vrstica z znakom za novo vrsto se izvede, več vrstic po vrsti kot v konzoli prave naprave.
   Že vtipkano se nadaljuje s prvo prilepljeno vrstico, razen če je bilo zavrnjeno. fn(vrstice, besedilo) */
const vstavi=(inp,t)=>{inp.focus({preventScroll:true});let ok=false;try{ok=document.execCommand('insertText',false,t)}catch(e){}if(!ok){inp.setRangeText(t,inp.selectionStart,inp.selectionEnd,'end');inp.dispatchEvent(new Event('input',{bubbles:true}))}};
const lepljenje=(inp,velja,fn,mode)=>{let zavr=''; // vrstica, ki po Enter ostane v polju, je bila zavrnjena
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')Promise.resolve().then(()=>{zavr=inp.value})});
  inp.lepi=t=>{if(!velja())return;const m=mode?mode():'ios',ios=m==='ios',a=inp.selectionStart,err=!!zavr&&inp.value===zavr;t=cfgCist(t);if(!/\S/.test(t))return;
    const pred=err?'':inp.value.slice(0,a);
    if(/\S[^\n]*\n/.test(t)){const c=pred.trim()?pred+t+inp.value.slice(inp.selectionEnd):t,L=ios?cfgVrstice(c):vrsticeOS(c,m);if(!L.length)return;if(DELO)DELO.vnos=true;fn(L,t);zavr=inp.value;return}
    if(!pred.trim())t=t.trimStart().replace(ios?/^[\w.-]+(\([\w-]+\))?[#>] *(?=\S)/:/^$/,'');
    if(err&&a===inp.value.length)inp.select();vstavi(inp,t.replace(/\n/g,' '))};
  inp.addEventListener('paste',e=>{const t=e.clipboardData?e.clipboardData.getData('text'):'';if(!t||!velja())return;e.preventDefault();e.stopPropagation();inp.lepi(t)})};
// Ctrl+V brez klika v vnosno vrstico (npr. po označevanju izpisa) gre v vidni terminal
document.addEventListener('paste',e=>{const c=e.target,t=e.clipboardData?e.clipboardData.getData('text'):'';if(!t||c.closest&&c.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
  const V=[...document.querySelectorAll('.term .inp')].filter(x=>x.lepi&&x.offsetParent),x=V.find(y=>c.closest&&y.closest('.term')===c.closest('.term'))||V[0];if(!x)return;e.preventDefault();x.focus({preventScroll:true});x.lepi(t)});
// polje za celo konfiguracijo naprave; o = {dev, txt, shr(besedilo), vnesi(besedilo)}
function CfgPolje(host,o){
  host.innerHTML=`<label class="cfgl" for="cfgt">Cela konfiguracija: <b>${esc(o.dev)}</b></label><textarea class="cfgt" id="cfgt" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" placeholder="hostname ${esc(o.dev)}&#10;interface …&#10; ip address …"></textarea>
   <p class="lnav wrap"><button type="button" class="btn" data-c>Vnesi v napravo</button><span class="note">Vsak ukaz v svojo vrstico, Ctrl+Enter vnese. Prilepiš lahko tudi več naprav hkrati: vsaka naj se začne s <code>hostname</code>. V statistiko se ne šteje.</span></p>`;
  const t=$('.cfgt',host),go=()=>{if(!t.value.trim())return t.focus();if(DELO)DELO.vnos=true;o.vnesi(t.value)};t.value=o.txt||'';
  t.oninput=()=>o.shr(t.value);t.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}};$('[data-c]',host).onclick=go;
  return{focus:()=>t.focus({preventScroll:true})}}
const NAZAJ='<button type="button" class="ghost" data-a="nazaj" title="En ukaz nazaj: vrne prejšnje navodilo in stanje terminala">↶ Nazaj</button>';
/* Vprašanja naprave pred izvedbo (clear ip ospf process → »Reset ALL OSPF processes? [no]:«), skupno vsem terminalom; kaj naprava vpraša, pove mrVpr (mreza.js).
   o: {host, inp, hist, hs, paint(), poziv(), ios(): terminal Cisco, sme(ukaz): ukaz bo sprejet, izvedi(): odda ukaz iz vnosne vrstice,
       sim: simulator (napačen način javi sam), mod(): nastavitve še niso shranjene, save(): odgovor yes na Save? (vrne razlog, če tega tu ne sme)} */
function Vprasanja(o){
  let v=null;const line=$('.line',o.host),pr=$('.line .pr',o.host),msg=$('.msg',o.host),rec=h=>{if(msg)msg.innerHTML=h?`<span class="h">${h}</span>`:''};
  const vrsta=(p,raw,t)=>{const d=document.createElement('div');d.className='hl qm';d.innerHTML=`<span class="pr">${esc(p)}</span> <span>${esc(raw)}</span><pre class="sout${napRaz(t)}">${esc(t)}</pre>`;o.hist.appendChild(d);o.hist.scrollTop=o.hist.scrollHeight;return d};
  const pocisti=()=>{o.inp.value='';o.paint()},kaz=nov=>{const q=v.L[v.i];if(nov&&q.p)v.T+=q.p+'\n';const e=$('.sout',v.el);e.textContent=v.T;e.hidden=!v.T;pr.textContent=q.q;line.classList.add('vpr');pocisti();o.hist.scrollTop=o.hist.scrollHeight};
  const konec=()=>{const x=v;v=null;line.classList.remove('vpr');pr.textContent=x.pr;return x};
  const preklic=zakaj=>{if(!v)return;const x=konec(),e=$('.sout',x.el);e.textContent=x.T;e.hidden=!x.T;e.insertAdjacentHTML('beforebegin',` <em>prekinjeno${x.L[0].t==='p'?'':' – nič se ni spremenilo'}</em>`);pocisti();rec(zakaj)};
  function odgovor(){
    const q=v.L[v.i],a=o.inp.value.trim(),da=/^y(es?)?$/i.test(a),ne=/^no?$/i.test(a);v.T+=q.q+a+'\n';
    if(q.t==='p'){const n=mrPingNap(q.k,a);if(n){v.T+=n+'\n';return preklic('')}v.O[q.k]=a;do v.i++;while(v.i<v.L.length&&v.L[v.i].z&&!/^y/i.test(v.O[v.L[v.i].z]||''));if(v.i<v.L.length)return kaz(true);v.uk=mrPingUkaz(v.raw,v.O);return izvedi()}
    if(q.t==='yn'&&!da&&!ne){v.T+="% Please answer 'yes' or 'no'.\n";return kaz()}
    if(q.k==='save'){if(da){const z=o.save();if(z)return preklic(z);v.T+='Building configuration...\n[OK]\n'}}
    else if(q.t==='f'){const ime=/\[(.*)\]/.exec(q.q)[1];if(a&&a!==ime){v.T+=`%Error opening ${a} (No such file or directory)\n`;return preklic('Pri imenu datoteke pritisni samo Enter – kar vpišeš, naprava vzame za drugo ime.')}}
    else if(q.t==='c'?a&&!da:!da)return preklic(q.t==='n'?'Privzeti odgovor je <b>no</b>: samo Enter ukaz prekine. Vpiši ga še enkrat in odgovori <code>yes</code>.':q.t==='c'?'Pri [confirm] pritisni samo Enter.':'Odgovor no ukaz prekine.');
    if(++v.i<v.L.length)return kaz(true);
    izvedi()}
  function izvedi(){
    // potrjeno: ukaz se izvede kot običajno, pogovor se izpiše pod njim
    const x=konec(),z=(x.el.remove(),o.hist.lastElementChild);o.inp.value=x.uk||x.raw;o.izvedi();
    const d=!z?o.hist.firstElementChild:z.parentNode===o.hist?z.nextElementSibling:o.hist.lastElementChild;if(!d)return;
    if(x.uk){const e=d.querySelectorAll('span')[1];if(e)e.textContent=x.raw}
    const p=document.createElement('pre'),s=$('.sout',d);p.className='sout';p.textContent=x.T.trimEnd();s?d.insertBefore(p,s):d.appendChild(p);o.hist.scrollTop=o.hist.scrollHeight}
  o.host.addEventListener('click',e=>{if(v&&e.target.closest('[data-a]'))preklic('')},true);
  return{preklic,
    // vrne true, če je tipko obdelal tu
    tipka(e){
      if(v){if(e.key==='Enter'){e.preventDefault();odgovor()}else if(e.key==='Escape'||(e.ctrlKey&&(e.key==='z'||e.key==='c'&&!String(getSelection())))){e.preventDefault();preklic('')}else if(/^(Tab|\?|ArrowUp|ArrowDown)$/.test(e.key))e.preventDefault();return true}
      if(e.key!=='Enter'||!o.ios())return false;const raw=o.inp.value,p=o.poziv(),zac=()=>{e.preventDefault();CMDH.add(raw);if(o.hs)o.hs.i=null};
      if(!o.sim&&mrBrezDo(raw,p)&&!o.sme(raw)){zac();vrsta(p,raw,"% Invalid input detected at '^' marker.");pocisti();rec(`To je ukaz privilegiranega načina. V konfiguraciji pred njim dodaj do: <code>do ${esc(raw.trim())}</code>`);return true}
      const L=mrVpr(raw,p,o.mod());if(!L||L[0].t!=='p'&&!o.sme(raw))return false;
      zac();v={raw,pr:p,L,i:0,T:'',O:{},el:vrsta(p,raw,'')};rec('');kaz(true);return true}}}
/* Štoparica na strani: ena naenkrat (URA). o = {D: že porabljeni časi, meja: sekund za odštevanje (izpit), mali(del): besedilo ob času, shrani(D)}.
   del(k) = začni ali nadaljuj del k, stoj() = ustavi (prebiranje rezultata ne šteje), nic(k) = pobriši del. Klik skrije čas, merjenje teče naprej. */
let URA=null;
function Ura(o={}){
  const u=uraNova(o.meja?Infinity:CAS_PREMOR,o.D),el=document.createElement('button');el.type='button';el.className='ura';let bil='',zadS=0;
  const vse=()=>uraVse(u)/1000,s=k=>(u.D[k]||0)/1000,ris=()=>{const skr=store.get('ura-skrij',false),t=o.meja?o.meja-Math.floor(vse()):0,k=u.del,m=o.meja||skr?'':o.mali?o.mali(k):'',h=skr?'⏱\uFE0E':`⏱\uFE0E <b>${o.meja?(t<0?'+':'')+uraF(Math.abs(t)):uraF(s(k))}</b>${m?` <small>${esc(m)}</small>`:''}`;
    const st=!u.tece||Date.now()-u.akt>u.premor;el.classList.toggle('stoji',st);el.classList.toggle('cez',!!o.meja&&t<0);if(h===bil)return;bil=h;el.innerHTML=h;
    el.setAttribute('aria-label',skr?'Pokaži štoparico':'Skrij štoparico');el.title=(o.meja?`Odštevanje kot na tekmovanju (${uraF(o.meja)}). Ko čas poteče, lahko nadaljuješ, zamuda se šteje.`:'Štoparica. Po 2 minutah brez dejanja se ustavi sama.')+` Klikni, da jo ${skr?'pokažeš':'skriješ'}.`};
  const shr=()=>{if(o.shrani)o.shrani(u.D)},U={el,D:u.D,s,vse,ris,
    dej(z){uraKorak(u,z);u.akt=z},tik(z){uraKorak(u,z);ris();if(z-zadS>10000){zadS=z;if(u.tece)shr()}},
    del(k){if(URA&&URA!==U)URA.stoj();const z=Date.now();uraKorak(u,z);u.del=k;u.tece=true;u.prej=u.akt=z;if(u.D[k]===undefined)u.D[k]=0;URA=U;ris()},
    stoj(){if(u.tece){uraKorak(u,Date.now());u.tece=false;shr()}ris()},nic(k){if(k===undefined)Object.keys(u.D).forEach(x=>{delete u.D[x]});else delete u.D[k];shr();ris()}};
  el.onmousedown=e=>e.preventDefault();el.onclick=()=>{store.set('ura-skrij',!store.get('ura-skrij',false));ris()};ris();return U}
setInterval(()=>{if(!URA)return;if(!URA.el.isConnected){URA.stoj();URA=null}else URA.tik(Date.now())},500);
const uraV=(sel,U)=>{const e=$(sel);if(e)e.replaceWith(U.el);return U};
// vrstica »Odstrani …« v terminalu: ostane, dokler napačen ukaz ni z naprave (Trainer, Exam)
// veriga(vnos) = imena načinov od zunanjega navznoter; v vrstici je samo zadnji
function Odvec(host,veriga){const e=$('.odvz',host);let L=[],zn=null;const V=()=>L.filter(x=>!x.t),kje=x=>x.x.length?` (pod ${esc(veriga(x).split(' → ').pop())})`:'',pod=x=>x.x.length?` (pod ${esc(veriga(x))})`:'';
  const ris=()=>{const v=V();e.hidden=!v.length;e.innerHTML=v.slice(-3).reverse().map(x=>x.nic||x.z?`<div><b>Vpiši znova:</b> ${esc(x.z)} ${x.nic?'Odstranil si tudi to.':`Prepisal si jo z ukazom <code>${esc(x.c)}</code>.`}</div>`:`<div><b>Odstrani</b> <code>${esc(x.c)}</code>${kje(x)}, naprava ga je sprejela.</div>`).join('')+(v.length>3?`<div>in še ${v.length-3}</div>`:'')};
  return{pod,imena:x=>x.x.length?veriga(x).split(' → ').map(y=>y.slice(1,-1)):[],L:()=>L,na:()=>L.filter(x=>!x.nic).map(x=>({r:x.c,c:x.c,x:x.x,...(x.o?{o:1}:{})})),daj:X=>{L=X||[];ris()},caka:()=>V().length>0,
    dodaj:n=>{L=odvPo(L,n).filter(x=>odvX(x)!==odvX(n)||x.c!==n.c).concat(n);ris()},po:a=>{if(L.length){L=odvPo(L,a);ris()}},
    velja:()=>L.includes(zn),namig:()=>{const x=zn=V().pop();return x.z?`Vpiši znova: ${esc(x.z)}`:`${x.x.length?`Odpri isti način${pod(x)} in ponovi`:'V globalnem konfiguracijskem načinu ponovi'} napačen ukaz, pred njim pa napiši »no«.`},prvi:()=>zn=V().pop()}}
const odvKonec='Pred koncem popravi še, kar je na napravi ostalo narobe.',odvTiho='<span class="uc">Ni ga treba odstraniti: pravilen ukaz ga prepiše.</span>';
const ODV_VRSTA='<div class="odvz" aria-live="polite" hidden></div>',odvTuj=(pod,e)=>`<span class="r">% Tu tega ukaza ni.</span><span class="uc"><b>Najprej odpri pravi način.</b> Napačen ukaz je ${pod(e).replace(/^ \(|\)$/g,'')||'v globalnem konfiguracijskem načinu'}.</span>`;
function Trainer(host,opts){
  // opts: {steps:[{step,lab,mode}], key, onDone, next, free, cur, onSave}
  // cur/onSave: stanje napol rešene naloge shrani klicatelj (igra) – onSave(stanje) po vsakem ukazu, cur = stanje za nadaljevanje
  // zbirka ukazov: src(i) = izvirni kontekst ukaza {SS,i,m,lab}, taskHtml(i), onStep(i,čisto,kako), nostat = brez statistike
  // preveri = ukaz show, ki se po zadnjem ukazu izvede sam (vodeno: takoj vidiš, kaj se je spremenilo)
  // free: koraki so skriti (velja navodilo kartice), ukazi v poljubnem vrstnem redu, vsak v svojem načinu (prostModel, prostVnos)
  // koraki (skupaj s free, način Vaja v scenarijih): izpisano je navodilo za vsak korak posebej, vrstni red ukazov ostane poljuben
  const free=!!opts.free,P=free?prostModel(opts.steps.map(x=>x.step)):null;
  // exit, end in configure terminal v prostem načinu niso koraki; OI = izvirni korak → ukaz
  // red = ukazi clear, reload in show na koncu štejejo šele, ko je popravljeno, kar je pred njimi (zavihek Ponastavi); odz(korak, ima) = sporočila naprave, ime(ima) = ime v pozivu, neshr/save = glej Vprasanja
  if(P)P.red=opts.red;
  if(P&&!opts.red&&!opts.src&&opts.steps.every(x=>x.mode==='ios')){const d=devOf(P.items[0].s);P.adr=mrAdr(d,P,/^(ASW|DSW|SW|S\d|D\d)/i.test(d)||(DEV[d]&&DEV[d].t!=='r'),{osnova:opts.osnova!==false,pok:opts.pok,mreza:opts.mreza});P.strogo=!opts.mreza}
  const OI={};if(free){P.items.forEach((it,k)=>{it.k=k;it.I.forEach(i=>{OI[i]=k})});opts={...opts,steps:P.items.map(it=>opts.steps[it.i])}}
  const SS=opts.steps.map(x=>x.step),G=free?[SS.map((_,i)=>i)]:SS.map((_,i)=>[i]),N=free?{lvl:P.lvl,path:''}:null;
  const promptOf=i=>opts.steps[i].step[0],ima=it=>st.done.has(it.k);
  // ime naprave v pozivu: po ukazu hostname novo
  const imaI=i=>free?OI[i]===undefined||st.done.has(OI[i]):st.done.has(i);
  const imeN=()=>{const z=opts.ime&&opts.ime(imaI);if(z)return z;const h=P.items.find(it=>/^hostname /i.test(ansOf(it.s)));return h&&ima(h)?ansOf(h.s).split(/\s+/)[1]:devOf(SS[0])};
  const poziv=()=>free?N.lvl==='exec'?imeN()+'#':(P.child[N.path]||P.baza||'(config)#').replace(/^[^(#]*/,imeN()):promptOf(curIdx());
  const st={g:0,done:new Set(),bad:new Set(),res:[],wrong:0,helped:false,shown:false,sol:0,hl:0,N:{},P:{},R:{},zad:null,U:[],prv:{},b:{},nv:{},wn:''}; // nv, wn = zadnji napačni vnos ukaza (Ponovi); b = barva ukaza v rezultatu {c, z} (prvi rezultat velja), U = opravljeno po vrsti [{I: ukazi, n: vrstica zgodovine, skip}] za »Nazaj«, prv = prvi rezultat razveljavljenih ukazov; N/P/R: napačni poskusi, namigi in prikazana rešitev po ukazih, zad = zadnji napačen vnos {raw, i}; // shown = pri tem ukazu je bila prikazana rešitev (šteje kot nerešeno), sol = koliko takih; bad = ukazi, ki res niso šli (prikazana rešitev ali vsaj 3 napačni poskusi) – rdeče
  // sekcije (konfiguracija 2027): zaporedni koraki z istim s.k; vsaka je svoj del vrstice napredka
  const SEK=sekcije(SS);
  host.innerHTML=`<div class="tr">
   <div class="trtop${SEK?' sektop':''}"><span class="cnt"></span>${SEK?`<div class="seks">${SEK.map(s=>`<div class="sek" style="flex-grow:${s.n}"><div class="skl"><button type="button" data-sek="${s.a}">${esc(s.k)}</button>${opts.key?ndot(`sek:${opts.key}|${s.k}`):''}</div><div class="sbar" data-sek="${s.a}"><i></i></div></div>`).join('')}</div>`:'<div class="bar"><i></i></div>'}</div>
   <div class="tbtns">
    ${NAZAJ}
    <button type="button" class="ghost" data-a="hint">Namig</button>
    <button type="button" class="ghost" data-a="show" title="Pokaži rešitev">Rešitev</button>
    <button type="button" class="ghost" data-a="skip">Preskoči</button>
    ${SEK?'<button type="button" class="ghost" data-a="skipsek" title="Preostale ukaze te sekcije označi kot opravljene">Preskoči sekcijo</button>':''}
    <button type="button" class="ghost" data-a="skipall" title="Preskoči vse preostale ukaze te naloge">Preskoči vse</button>
    <span class="tsep"></span>
    <button type="button" class="ghost tog" data-a="ex" aria-pressed="false" title="Razloži ukaz med tipkanjem">Razlaga</button>
    <button type="button" class="ghost" data-a="how" title="Animirana razlaga protokola trenutnega ukaza">Kako deluje?</button>
    ${SEK?'<button type="button" class="ghost" data-a="resek" title="Ponovi trenutno sekcijo od začetka">↺ Sekcija</button>':''}<button type="button" class="ghost" data-a="reset" title="Začni celo vajo znova">↺${SEK?' Vse':''}</button></div>
   <p class="task"></p><div class="tpoli"></div><div class="tkrat"></div>
   <div class="term" tabindex="-1"><div class="hist"></div>
    <div class="line"><span class="pr"></span><div class="fld"><div class="ov" aria-hidden="true"></div>
     <input class="inp" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vnesi ukaz"></div></div>
    ${ODV_VRSTA}<div class="nam" aria-live="polite" hidden></div><div class="msg" aria-live="polite"></div><div class="ex" aria-live="polite" hidden></div></div>
   <p class="keys">Enter preveri · ${tabGumb()} · ? možnosti (šteje kot pomoč)</p></div>`;
  const inp=$('.inp',host),ov=$('.ov',host),msg=$('.msg',host),hist=$('.hist',host),term=$('.term',host);
  const foc=termFit(host,inp,hist),nam=NamVrsta(host,i=>i==='odv'?!odv.velja():st.done.has(i));
  // napačni ukazi, ki so ostali na napravi (Odvec); odk = velja za vaje Cisco, kjer je naprava ves čas ista
  const odk=!opts.red&&!opts.src&&opts.steps.every(x=>x.mode==='ios'),odv=Odvec(host,e=>free?nacPot(P,e.x.join('>')):e.x.map(x=>`»${x}«`).join(' → '));
  const odQ=raw=>{const q={raw,poziv:poziv(),hint:rh()};if(free)return{...q,pot:N.path,items:P.items,ima,baza:P.adr?P.adr().L:[]};
    const i=curIdx(),[M,d]=modN(i),it=M.items.find(x=>x.K.includes(i));if(!M.adr)M.adr=mrAdr(d,M,/^(ASW|DSW|SW|S\d|D\d)/i.test(d)||(DEV[d]&&DEV[d].t!=='r'),{osnova:opts.osnova!==false,pok:opts.pok,mreza:opts.mreza});
    return{...q,pot:it&&it.ctx!=='#'?it.ctx:'',items:M.items,ima:x=>x.K.some(k=>st.done.has(k)),baza:M.adr().L}};
  const odA=(idx,c)=>{const it=free?P.items[idx]:modN(idx)[0].items.find(x=>x.K.includes(idx));return it&&it.ctx!=='#'?odvIt({...it,s:[it.s[0],it.s[1],c||ansOf(it.s)]}):null};
  let C=null,lastEx='';const CC={};
  const comp=i=>CC[i]||(CC[i]=compile(opts.steps[i].step,opts.steps[i].mode,promptOf(i)));
  // prosto: najprej ukaz trenutnega načina iz istega dela postopka (s.f, vrstni-red.js), nato naslednji po vrsti rešitve; undefined, ko je naloga končana
  const curIdx=()=>{if(st.cis)return SS.length-1;const L=(G[st.g]||[]).filter(i=>!st.done.has(i));if(!free||N.lvl==='exec')return L[0];const f=i=>opts.steps[i].step.f,x=L.find(i=>P.items[i].ctx===N.path&&f(i)===f(L[0])&&!prostPred(P,P.items[i],ima));return x===undefined?L[0]:x};
  const ended=()=>st.g>=G.length;
  const orig=i=>opts.src?opts.src(i):{SS,i,m:opts.steps[i].mode,lab:opts.steps[i].lab};
  const rh=()=>{if(free&&N.path)return rHintOf(N.path.split('>')[0]);const o=orig(curIdx());return routerHint(o.SS,o.i)};
  const nz=$('[data-a="nazaj"]',host),exBtn=$('[data-a="ex"]',host),exBox=$('.ex',host);
  const exOn=()=>store.get('razlaga',false);
  function exSync(){exBtn.setAttribute('aria-pressed',exOn());exBtn.classList.toggle('on',exOn())}
  function cur(){return opts.steps[curIdx()]}
  // skok na sekcijo a (prvi korak): na prvi neopravljen ukaz; opravljena sekcija se samo pokaže, od začetka gre le z znova=true
  function skok(a,znova){const s=SEK&&SEK.find(x=>x.a===a);if(!s)return;const R=[...Array(s.n).keys()].map(i=>s.a+i);
    if(znova){const k=R.filter(i=>st.done.has(i)).length;if(k&&!confirm(`Začnem sekcijo ${s.k} znova? Opravljenih ukazov, ki se pobrišejo: ${k}. Ostale sekcije in statistika ostanejo.`))return;
      R.forEach(i=>{st.done.delete(i);st.bad.delete(i);st.res[i]=0;delete st.N[i];delete st.P[i];delete st.R[i];delete st.prv[i]});st.zad=null;st.skipAll=0;judged=null;odv.daj([]);
      if(opts.onNic)opts.onNic(s);const d=document.createElement('div');d.className='hl resume';d.innerHTML=`<em>↻ ${esc(s.k)} od začetka</em>`;hist.appendChild(d)}
    else if(R.every(i=>st.done.has(i)))return pregled(s,R);
    st.g=G.findIndex(x=>x.some(i=>R.includes(i)&&!st.done.has(i)));load();hist.scrollTop=hist.scrollHeight;save();foc()}
  // opravljena sekcija: izpiše njene ukaze, napredka ne spremeni
  function pregled(s,R){st.view=s;const nx=SS.findIndex((_,i)=>!st.done.has(i)),y=nx<0?null:SEK.find(z=>nx>=z.a&&nx<z.a+z.n);
    const d=document.createElement('div');d.className='hl resume';d.innerHTML=`<em>${esc(s.k)} – opravljeni ukazi:</em>`;hist.appendChild(d);
    R.forEach(i=>addHist(st.res[i]?'ok':st.bad.has(i)?'sol':'okh',comp(i).src[0],st.res[i]?'✓':st.bad.has(i)?'✗ ni šlo':'✓ s pomočjo, po napaki ali preskočeno',i));hist.scrollTop=hist.scrollHeight;
    sekPaint(s.a);$('.cnt',host).innerHTML=`<b>${esc(s.k)}</b> opravljeno<span>skupaj ${st.done.size} / ${SS.length} · še ${SS.length-st.done.size}</span>`;
    nz.disabled=false;$('.line',host).hidden=true;$('.tkrat',host).innerHTML=$('.tpoli',host).innerHTML='';$('.task',host).textContent=`${s.k} je opravljen del.`;exBox.hidden=true;
    msg.innerHTML=`<button type="button" class="btn" data-a="naprej">${y?`Nadaljuj: ${esc(y.k)} →`:'Nazaj'}</button> <button type="button" class="btn sec" data-a="resek">↺ Vadi ${esc(s.k)} znova</button>`;
    $('[data-a="naprej"]',host).focus({preventScroll:true})}
  if(SEK)$('.seks',host).addEventListener('click',e=>{const b=e.target.closest('[data-sek]');if(b)skok(+b.dataset.sek)});
  function sekPaint(at){if(opts.onSek&&at!==undefined)opts.onSek(SEK.find(x=>at>=x.a&&at<x.a+x.n),!!st.view);
    const n=SS.length,k=st.done.size;let now=null;
    host.querySelectorAll('.sek').forEach((e,j)=>{const s=SEK[j];let d=0,g=0,r=0;for(let i=s.a;i<s.a+s.n;i++)if(st.done.has(i)){d++;if(st.res[i])g++;else if(st.bad.has(i))r++}
      const on=at!==undefined&&at>=s.a&&at<s.a+s.n;if(on)now={s,d};e.classList.toggle('on',on);e.classList.toggle('ok',d===s.n);const b=$('button',e);b.title=d===s.n?`${s.k}: opravljeno – pokaži ukaze`:`Skoči na ${s.k} (${d} / ${s.n})`;const w=$('i',e);w.style.width=d/s.n*100+'%';w.style.setProperty('--g',g/(d||1)*100+'%');w.style.setProperty('--y',(d-r)/(d||1)*100+'%')});
    if(now)$('.cnt',host).innerHTML=`<b>${esc(now.s.k)}</b> ${now.d+1} / ${now.s.n}<span>skupaj ${k} / ${n} · še ${n-k}</span>`}
  function load(){
    st.view=null;st.cis=false;nam.preveri();
    while(st.g<G.length&&G[st.g].every(i=>st.done.has(i)))st.g++;
    // po skoku na drugo sekcijo se na koncu vrne na prvi neopravljen ukaz
    if(st.g>=G.length&&SEK){const g=G.findIndex(x=>x.some(i=>!st.done.has(i)));if(g>=0)st.g=g}
    if(st.g>=G.length){if(!odk||st.skipAll||!odv.caka())return finish();st.cis=true;st.g=G.length-1} // vse je vpisano, a napačen ukaz je še na napravi
    nz.disabled=!st.done.size&&!st.U.length&&!opts.back;
    if(opts.onTek)opts.onTek();const s=cur(),k=st.done.size;C=comp(curIdx());st.wrong=0;st.helped=false;st.shown=false;st.hl=0;
    if(SEK)sekPaint(curIdx());
    else{$('.cnt',host).textContent=`${opts.unit||'Korak'} ${k+1} / ${opts.steps.length}`;$('.bar i',host).style.width=(k/opts.steps.length*100)+'%'}
    const task=$('.task',host);task.hidden=free&&!opts.koraki;
    $('.tkrat',host).innerHTML=free?'':kratBox(s.step[1]);
    task.innerHTML=opts.taskHtml?opts.taskHtml(curIdx()):(s.lab&&opts.showLab?`<span class="src">${esc(s.lab.title)}</span>`:'')+(opts.koraki?pikT('cmd:'+cmdKey(opts.steps.map(x=>x.step),curIdx(),'ios'),esc(s.step[1])):esc(s.step[1]));
    {const o=orig(curIdx()),np=task.hidden||opts.brezPoli||st.cis?null:poliUkaz(o.SS,o.i,o.m);$('.tpoli',host).innerHTML=np?poliHtml([np.t]):''}
    if(st.cis){$('.cnt',host).textContent='Vsi ukazi so vpisani';const b=$('.bar i',host);if(b)b.style.width='100%';$('.tkrat',host).innerHTML='';if(!task.hidden)task.textContent=odvKonec}
    $('.line .pr',host).textContent=poziv();
    inp.value='';judged=null;paint();msg.innerHTML=st.cis&&task.hidden?`<span class="h">${odvKonec}</span>`:'';msg.className='msg';
    inp.disabled=false;$('.line',host).hidden=false;
  }
  // judged = rezultat zadnjega Enter; dokler se vnos ne spremeni, ostane rdeče
  let judged=null;
  function paint(){
    const raw=inp.value,j=judged&&judged.raw===raw?judged.r:null;
    let h='',p=0;
    if(j&&j.T)j.T.forEach((t,k)=>{h+=esc(raw.slice(p,t.a));const bad=j.state==='short'||k>=j.fail;h+=bad?`<span class="r">${esc(raw.slice(t.a,t.b))}</span>`:esc(raw.slice(t.a,t.b));p=t.b});
    h+=esc(raw.slice(p));ov.innerHTML=h+' ';ov.scrollLeft=inp.scrollLeft;
    $('.fld',host).className='fld'+(j?' isbad':'');
    if(!j&&!ended())msg.innerHTML=''; // po koncu je v msg gumb »Naslednja«
    // razlaga vtipkanega ukaza (ne izda, ali je pravilen); prazno polje = razlaga zadnjega oddanega
    let ex='';
    if(exOn()&&C){if(!raw.trim())ex=lastEx;else{const x=explainTyped((C.mode==='ios'&&brezDo(raw,poziv())?'do ':'')+raw,poziv(),C.mode);if(x)ex=exHtml(x)}
      if(!ex&&!raw.trim())ex='Začni tipkati: tu se sproti izpiše, kaj ukaz pomeni.'}
    exBox.innerHTML=ex?'<span class="exi">ℹ</span> '+ex:'';exBox.hidden=!ex;
  }
  function addHist(cls,text,note,idx,pr=promptOf(idx!==undefined?idx:curIdx())){const d=document.createElement('div');d.className='hl '+cls;d.innerHTML=`<span class="pr">${esc(pr)}</span> <span>${esc(text)}</span>${note?` <em>${esc(note)}</em>`:''}`;if(idx!==undefined){const o=orig(idx);d.insertAdjacentHTML('beforeend',ndot('cmd:'+cmdKey(o.SS,o.i,o.m)))}hist.appendChild(d);while(hist.children.length>40)hist.firstChild.remove();hist.scrollTop=hist.scrollHeight;return d}
  // pr, nav = poziv in način pred ukazom (prosti način)
  function pass(how,idx,pr,nav){
    if(idx===undefined)idx=curIdx();const K=comp(idx);
    if(free){nav=nav||{...N};if(how!=='ok'){pr=undefined;const it=P.items[idx];if(it.ctx!=='#'){N.lvl='config';N.path=it.path||it.ctx}}}
    if(pr===undefined)pr=promptOf(idx);
    // čisto = pravilno v prvo, brez ?, namiga in rešitve
    // po »Nazaj« velja prvi rezultat ukaza (Z): ponovni vpis ocene ne popravi in se ne šteje še enkrat
    const Z=st.prv[idx],nap=(st.N[idx]||0)+st.wrong,pom=st.helped||!!st.P[idx]||!!st.R[idx],clean=Z?!!Z.res:how==='ok'&&!pom&&!nap,sol=how==='ok'&&!!st.R[idx];if(st.zad&&st.zad.i===idx)st.zad=null;st.res[idx]=clean?1:0;if(sol&&!Z)st.sol++;
    const bad=Z?Z.bad:how==='ok'&&(sol||nap>=3);if(bad)st.bad.add(idx);else st.bad.delete(idx);
    if(!st.b[idx]||st.b[idx].c==='s')st.b[idx]=how==='skip'?{c:'s',z:'preskočeno'}:sol||how!=='ok'?{c:'r',z:'prikazana rešitev'}:nap>=3?{c:'r',z:`napačnih poskusov: ${nap}`}:clean?{c:'g',z:''}:{c:'o',z:nap?`napačnih poskusov: ${nap}${pom?', s pomočjo':''}`:'s pomočjo'};
    // preskočeni ukazi ne štejejo v statistiko (preskočiš jih, ker so prelahki); prikazana rešitev šteje kot napačen odgovor
    if(how!=='skip'&&!opts.nostat&&!Z&&!st.lep){const o=orig(idx);recordStat(classify(o.SS,o.i,o.m,o.lab),clean,nap+(sol?1:0),how!=='ok'||pom,free&&!opts.koraki)}
    if((how!=='skip'||nap||pom)&&!opts.nostat&&!Z&&!st.lep)PON.zapis({...orig(idx),ok:clean,nar:st.nv[idx]||(st.wrong?st.wn:'')}); // zgrešen in nato preskočen ukaz je tudi za ponovitev
    if(how!=='skip'&&opts.nostat&&!Z)dnevVoden();
    if(opts.onStep&&!Z)opts.onStep(idx,clean,how);
    const x=how==='ok'?explainTyped(inp.value,pr,K.mode)||explain(K.src[evaluate(inp.value,K,true).si||0],K.mode):explain(K.src[0],K.mode);judged=null;
    // cel ukaz s polnimi besedami, ne samo ključ razlage (zahteva uporabnika)
    const zv=how==='ok'?evaluate(inp.value,K,true):null,cel=zv&&zv.state!=='done'?iosPolno(inp.value.trim(),pr,rh()):K.src[zv&&zv.si||0]; // druga pot (drugPot): vtipkani ukaz, ne tisti iz rešitve
    lastEx=x?'Zadnji ukaz: '+exHtml({...x,k:cel}):'';
    const vr=addHist(how==='ok'?(bad?'sol':clean?'ok':'okh'):'shown',how==='ok'?inp.value:K.src[0],how==='ok'?(sol?'✗ nerešeno – prikazana rešitev':clean?'✓':bad?`✓ po ${nap} napačnih poskusih`:pom?'✓ s pomočjo':'✓ po napaki'):(how==='skip'?'preskočeno':'rešitev'),idx,pr);
    const vp=how==='ok'?inp.value:'';st.done.add(idx);if(odk){const a=odA(idx,cel);if(a)odv.po(a)}if(SEK&&opts.onSekKonec){const z=SEK.find(y=>idx>=y.a&&idx<y.a+y.n),R=[...Array(z.n).keys()].map(q=>z.a+q);if(R.every(q=>st.done.has(q))){const t=opts.onSekKonec(z,R.map(q=>st.b[q]||(st.res[q]?{c:'g',z:''}:{c:'s',z:''})));if(t){const e=document.createElement('div');e.className='hl resume';e.innerHTML=`<em>${esc(t)}</em>`;hist.appendChild(e);hist.scrollTop=hist.scrollHeight}}}st.U.push({I:[idx],n:vr,skip:how==='skip',nav,od:st.od});if(vp&&K.mode==='ios')odziv(hist,vp,()=>pokazi(vp,idx),devOf([pr]),opts.odz&&(()=>opts.odz(free?P.items[idx].i:idx,imaI)));load();save();
  }
  // vnos, ki ni ukaz naloge (exit, interface, ki je že odprt, no shutdown …): premakne način, ni napaka
  function premik(k,pr,nav,op){const h=addHist('qm',inp.value,k==='odstr'?'✓ odstranjeno':k==='again'?'že nastavljeno':k==='neutral'?op?'sprejeto':'sprejeto – naloga tega ne zahteva':'',undefined,pr);
    st.U.push({I:[],n:h,nav,od:st.od});if(st.cis&&!odv.caka()){save();return load()}inp.value='';judged=null;term.classList.remove('err');C=comp(curIdx());$('.line .pr',host).textContent=poziv();nz.disabled=false;paint();save()}
  function skipSek(){const i=curIdx(),x=SEK.find(y=>i>=y.a&&i<y.a+y.n);if(!x)return;let n=0;const I=[];for(let j=x.a;j<x.a+x.n;j++)if(!st.done.has(j)){st.res[j]=st.prv[j]?st.prv[j].res:0;st.done.add(j);I.push(j);n++}
    judged=null;const d=document.createElement('div');d.className='hl resume';d.innerHTML=`<em>${esc(x.k)}: preskočenih ukazov ${n}</em>`;hist.appendChild(d);st.U.push({I,n:d,skip:true});hist.scrollTop=hist.scrollHeight;load();save()}
  function skipAll(){
    const left=opts.steps.map((_,i)=>i).filter(i=>!st.done.has(i));if(!left.length)return;
    left.forEach(i=>{st.res[i]=st.prv[i]?st.prv[i].res:0;st.done.add(i)});st.skipAll=left.length;judged=null;
    const d=document.createElement('div');d.className='hl shown';d.innerHTML=`<span class="pr">${esc(free?poziv():promptOf(left[0]))}</span> <em>preskočenih ukazov: ${left.length}</em>`;hist.appendChild(d);st.U.push({I:left,n:d,skip:true,nav:free?{...N}:null});
    load();save();
  }
  // en ukaz nazaj: zadnji opravljeni ukaz (ali vse, kar je bilo preskočeno z enim klikom) je spet na vrsti, navodilo in terminal sta taka kot pred njim
  function nazaj(){
    if(st.view){st.g=0;load();return foc()} // iz pregleda opravljene sekcije nazaj na trenutni ukaz
    let u;while((u=st.U.pop())&&u.I.length&&!u.I.some(i=>st.done.has(i)));if(!u&&st.done.size)u={I:[[...st.done].pop()]};
    if(!u){if(opts.back)opts.back();return}
    u.I=u.I.filter(i=>st.done.has(i));u.I.forEach(i=>{if(!u.skip)st.prv[i]={res:st.res[i]?1:0,bad:st.bad.has(i)};st.done.delete(i);st.bad.delete(i);st.res[i]=0});
    if(free){const it=P.items[u.I[0]];Object.assign(N,u.nav||{lvl:it.ctx==='#'?P.lvl:'config',path:it.ctx==='#'?'':it.ctx})}
    histNazaj(hist,u.n);st.skipAll=0;st.zad=null;st.nz=0;judged=null;lastEx='';if(u.od)odv.daj(u.od);if(u.I.length)st.g=G.findIndex(g=>g.some(i=>u.I.includes(i)));load();save();foc()}
  const MD={};
  function modN(i){const o=orig(i),Z=opts.src?o.SS:SS,z=opts.src?o.i:i;let d=devOf(Z[z]);if(/^(Router|Switch)$/.test(d))d=devOf(Z.find(x=>!/^(Router|Switch)/.test(x[0]))||Z[z]);
    const M=MD[d+(opts.src?z:'')]||(MD[d+(opts.src?z:'')]=stanjeModel(Z,d,k=>Z[k][4]||(opts.src?o.m:opts.steps[k].mode)));return[M,d,o,z]}
  function pokazi(raw,i=curIdx()){const[M,d,o,z]=modN(i),dod=odk?odv.na():[];
    return stanjeShow(raw,d,M,it=>it.K.some(k=>opts.src?k<z:st.done.has(k)),/^(ASW|DSW|SW|S\d|D\d)/i.test(d)||(DEV[d]&&DEV[d].t!=='r'),{osnova:opts.osnova!==false,pok:opts.pok,dod,mreza:opts.mreza&&(()=>opts.mreza(imaI,{d,L:dod}))})}
  // ukaz za vzdrževanje (clear, reload, write …), ki ga naloga ne zahteva: ni napaka, razen če korak zahteva prav tak ukaz
  const vzdr=raw=>!free&&C.mode==='ios'&&!!mrUpr(raw,poziv())&&!mrUpr(ansOf(SS[curIdx()]),poziv());
  // prvi napačen Enter ukaz samo zavrne, šele drugi zapored pokaže namig (zahteva uporabnika); stare napake pri istem ukazu ne štejejo
  function submit(){if(!inp.value.trim())return;if(oddaj()!==true)st.nz=0;else if((st.nz=(st.nz||0)+1)>1&&!st.lep&&!host.closest('.brezpom'))hint()}
  function oddaj(){
    // prosto: kateri koli še neopravljen ukaz v trenutnem ali nadrejenem načinu; po korakih: trenutni ukaz
    let r=null,f=null;st.od=odv.L();
    if(free){const pr=poziv(),nav={...N};f=prostVnos(P,N,inp.value,ima);if(f.k==='empty')return;if(f.k==='ok'){const V=(f.its||[]).slice(1).map(it=>it.k),c=st.wrong||st.helped?0:1;V.forEach(k=>{st.done.add(k);if(odk&&odA(k))odv.po(odA(k));st.res[k]=c;st.b[k]=st.b[k]||{c:c?'g':'o',z:c?'':'po napaki ali s pomočjo'}});pass('ok',f.it.k,pr,nav);if(V.length&&st.U.length)st.U[st.U.length-1].I.push(...V);return}
      if(f.k==='nav'||(f.k==='again'||f.k==='neutral')&&!JE_SHOW.test(inp.value)){const raw=inp.value;if(odk&&f.k!=='nav'&&nav.lvl==='config'){const s=UCINEK.polno(raw,pr,rh());odv.po(f.it&&f.it.ctx!=='#'?odvIt({...f.it,s:[0,0,s.c]}):{c:s.c,x:s.g||!nav.path?[]:nav.path.split('>')})}premik(f.k,pr,nav,f.opomba);msg.innerHTML=f.opomba?zakajHtml(f.cilj?'Dela, a še ne šteje.':'Sprejeto.',f.opomba):'';if(f.cilj)st.zad={raw:'',i:f.cilj.k};if(mrUpr(raw,pr))odziv(hist,raw,()=>({}),imeN());return}
      if(f.it)r=evaluate(inp.value,f.it.c,true);
      else P.items.filter(it=>!ima(it)&&prostTu(N,it,P)).forEach(it=>{const x=evaluate(inp.value,it.c,true);if(!r||x.score>r.score)r=x});
      if(!r)r=evaluate(inp.value,C,true)}
    else{const i=curIdx();r=evaluate(inp.value,comp(i),true);if(r.state==='done'&&st.cis){const a=odA(i);if(a)odv.po(a);return premik('again')}if(r.state==='done')return pass('ok',i);if(vzdr(inp.value)){const raw=inp.value;msg.innerHTML='';premik('neutral');return odziv(hist,raw,()=>({}),devOf(SS[i]))}}
    if(r.state==='empty')return;
    // odstranjevanje napačnega ukaza (»no …«) ali ponovni vpis prepisane nastavitve
    if(odk&&odv.L().length&&(!f||f.k==='bad'||f.k==='red')){const raw=inp.value,q=odQ(raw),b=odvBrisi(odv.L(),q,!free),nav=free?{...N}:null,pr=poziv();
      if(b&&b.L){odv.daj(b.L);if(free&&!b.x.length&&N.path)N.path='';return premik('odstr',pr,nav)}
      if(b){judged={raw,r:evaluate(raw,C,true)};paint();msg.innerHTML=odvTuj(odv.pod,b.tuj);return}
      if(!free){const k=SS.findIndex((_,j)=>st.done.has(j)&&evaluate(raw,comp(j),true).state==='done'&&odA(j)&&odvPo(odv.L(),odA(j)).length<odv.L().length);if(k>=0){odv.po(odA(k));return premik('again',pr)}}}
    {const t=C.mode==='ios'?null:sisPing(inp.value,poziv(),C.mode);if(t!==null){showHist(hist,poziv(),inp.value,{t});inp.value='';judged=null;paint();term.classList.remove('err');msg.innerHTML='';return}}
    // show za pomoč: izpis iz že nastavljenega, ne šteje kot napaka (razen če naloga zahteva prav show ukaz)
    if(C.mode==='ios'&&JE_SHOW.test(inp.value)&&(st.cis||odv.caka()||f&&(f.k==='again'||f.k==='red')||!G[st.g].filter(i=>!st.done.has(i))[free?'every':'some'](i=>(/^(do )?(pi|tr)/i.test(inp.value.trim())?/^(do )?(ping|traceroute) /i:/^(do )?show /i).test(ansOf(SS[i]))))){const raw=inp.value,e=pokazi(raw);
      if(e.k==='out'){showHist(hist,poziv(),raw,e);inp.value='';judged=null;paint();term.classList.remove('err');msg.innerHTML=''}else msg.innerHTML=`<span class="${e.k==='na'?'h':'r'}">${esc(e.t)}</span>`;return}
    judged={raw:inp.value,r};paint();
    let uc='',uo=null;{const t=f&&f.why==='pot'?{i:f.cilj.k,za:'',pot:1}:f&&f.why==='ctx'&&!ima(f.it)?{i:f.it.k,za:inp.value}:tarca(inp.value);// po korakih: ukaz lahko meri na drug korak istega načina (posledico primerjaj z njim)
      const isti=!free?SS.map((q,k)=>k).filter(k=>k!==curIdx()&&SS[k][0]===SS[curIdx()][0]&&comp(k).mode===C.mode&&(C.mode!=='ios'||routerHint(SS,k)===routerHint(SS,curIdx()))).map(k=>({k,r:evaluate(inp.value,comp(k),true)})):[],poz=isti.filter(x=>x.r.state==='done').map(x=>x.k),bl=isti.filter(x=>!st.done.has(x.k)).sort((x,y)=>y.r.score-x.r.score)[0],cj=!free&&bl&&bl.r.score>r.score?bl.k:t.za?t.i:null;
      if(poz.length)uc=`<span class="uc"><b>${poz.some(k=>!st.done.has(k))?'Ta ukaz naloga zahteva pozneje.':'Ta ukaz si že vpisal.'}</b> Zdaj je na vrsti drug korak.</span>`;
      else if(t.pot)uc=zakajHtml('Zakaj:',f.zakaj);else if(C.mode==='ios'&&!(f&&(f.k==='red'||f.why)))uc=UCINEK.html(uo=UCINEK.oceni(inp.value,poziv(),rh(),cj!==null?ansOf(opts.steps[cj].step):null));else if(C.mode!=='ios')uc=UCINEK_S.html(UCINEK_S.oceni(C.mode,inp.value,poziv(),opts.steps[cj!==null?cj:curIdx()].step[2]));if(odk&&!poz.length&&!st.lep&&!(f&&(f.k==='red'||f.why==='exec'))&&poziv().includes('(')){const n=odvNov(odQ(inp.value));if(n){odv.dodaj(n);if(n.t)uc+=odvTiho}}
      if(t.za||t.pot){st.N[t.i]=(st.N[t.i]||0)+1;st.nv[t.i]=inp.value}else{st.wrong++;st.wn=inp.value}st.zad={raw:free&&!t.za?'':inp.value,i:t.i}}
    term.classList.remove('err');void term.offsetWidth;term.classList.add('err');
    const at=r.state==='bad'&&r.T[r.fail]?inp.value.slice(r.T[r.fail].a,r.T[r.fail].b):'';
    msg.innerHTML=`<span class="r">${f&&(f.k==='red'||f.k==='bad'&&f.why)?'% '+zakajNe(f):r.state==='short'?'% Ukaz ni dokončan.':free&&uo&&uo.k==='da'&&!r.fail?'% Naprava ukaz pozna, naloga pa ga tu ne zahteva.':'% Napačen ukaz'+(at?` – napaka pri »${esc(at)}«`:'')+(r.cs?', velike in male črke štejejo':'')+'.'}</span>${uc}`;
    return true;
  }
  // pravilen ukaz na napačnem mestu
  const zakajNe=f=>f.why==='pot'?'Ukaz ne ustreza nalogi.':f.k==='red'?PREJ.l2.test(ansOf(f.pred.s))&&!/^(no )?switchport/i.test(ansOf(f.it.s))?'Naslov je pravilen, a naprava ga zavrne: vrata so še stikalna (L2) in naslova IP ne sprejmejo.':PREJ.sub.test(ansOf(f.pred.s))?'Naslov je pravilen, a naprava ga zavrne: podvmesnik še nima oznake VLAN-a.':P.red&&!/^shutdown$/i.test(ansOf(f.pred.s))?/^(no|default|crypto key zeroize) /i.test(ansOf(f.pred.s))&&f.it.ctx!=='#'?'Ukaz je pravilen, a najprej odstrani staro.':'Ukaz je pravilen, a prezgodaj: najprej popravi, kar je narobe.':/^shutdown$/i.test(ansOf(f.pred.s))?'Ukaz je pravilen, a vrata najprej ugasni.':'Ukaz je pravilen, a v ACL šteje vrstni red: pred to vrstico manjka še druga.':f.why==='exec'?'Najprej odpri konfiguracijski način.':`Ukaz je pravilen, a spada ${f.it.ctx?`pod ${esc(nacPot(P,f.it.ctx))}`:'v globalni konfiguracijski način'}.`;
  const vNac=i=>!free||prostTu(N,P.items[i],P)?'':P.items[i].ctx==='#'?' (v privilegiranem načinu)':P.items[i].ctx?` (pod ${esc(nacPot(P,P.items[i].ctx))})`:' (v globalnem konfiguracijskem načinu)';
  // ukaz, ki mu veljata namig in rešitev: vtipkan ali nazadnje napačen, sicer naslednji po vrsti (v vajah po korakih je vedno trenutni)
  function tarca(raw){const d=curIdx();if(!free)return{i:d,za:raw||inp.value};
    const v=(raw||inp.value).trim(),L=P.items.filter(it=>!ima(it)&&!prostPred(P,it,ima)).map(it=>it.k);
    if(!v&&st.zad&&L.includes(st.zad.i))return{i:st.zad.i,za:st.zad.raw};const t=v?ciljUkaz(v,L.map(i=>({c:comp(i),i,ctx:P.items[i].ctx})),N.lvl==='exec'?'#':N.path):null,p=v&&!t?prostVnos(P,{...N},v,ima).cilj:null;return t?{i:t.i,za:v}:{i:p?p.k:d,za:''}}
  const zaU=t=>free&&t.za&&L1(t)>1?` za »${esc(t.za.trim())}«`:'',L1=()=>G[st.g].length;
  const namigi=Namigi();
  const odNo=()=>odk&&odv.caka()&&(st.cis||/^no(\s|$)/i.test(inp.value.trim()));
  function hint(){
    if(odNo())return msg.innerHTML='',nam.daj('odv','Namig: '+odv.namig());
    const t0=tarca(),s=opts.steps[t0.i],C=comp(t0.i),raw=!free||t0.za&&inp.value.trim()?inp.value:t0.za||'';st.P[t0.i]=(st.P[t0.i]||0)+1;st.zad={raw:t0.za,i:t0.i};
    const vidno=!free||opts.koraki&&t0.i===curIdx(),t=namNac(namigi(t0.i,raw,C,vidno?'':s.step[1]),!free||!prostPot(P,N,P.items[t0.i]).length);
    nam.daj(t0.i,`Namig${vNac(t0.i)}: ${esc(t)}${s.step[3]&&!KRAJSE.test(s.step[3])?' '+esc(s.step[3]):''}`);
  }
  function help(){
    st.helped=true;
    const raw=inp.value,o=options((C.mode==='ios'&&brezDo(raw,poziv())?'do ':'')+raw,poziv(),C.mode,rh()),many=o.partial;
    const d=document.createElement('div');d.className='hl qm';
    let h=`<span class="pr">${esc(poziv())}</span> <span>${esc(raw)}?</span>`;
    if(!o.list.length&&!o.cr)h+=`<div class="opl"><div><b>%</b><span>${o.leaf?'Ukaz obstaja, a njegova nadaljevanja v trenerju niso popisana.':C.mode==='ios'?'Unrecognized command':raw.trim()?'Ni znanih nadaljevanj – preveri dosedanji del ukaza.':'Ni znanih ukazov v tem načinu.'}</span></div></div>`;
    else h+=`<div class="opl${many?' many':''}">${o.list.map(x=>`<div><b>${esc(x.w)}</b>${many?'':`<span>${esc(x.d)}</span>`}</div>`).join('')}${o.cr?'<div><b>&lt;cr&gt;</b>'+(many?'':'<span>Ukaz je lahko že končan – Enter.</span>')+'</div>':''}</div>`;
    d.innerHTML=h;hist.appendChild(d);while(hist.children.length>40)hist.firstChild.remove();msg.innerHTML='';izpisNa(hist);
  }
  function show(){if(odNo()){msg.innerHTML='';const x=odv.prvi(),c=x.z?x.zc:'no '+x.c,I=odv.imena(x),S=free?I.filter((_,k)=>{const p=x.x.slice(0,k+1).join('>');return N.path!==p&&!N.path.startsWith(p+'>')}):[];nam.daj('odv',`Rešitev: ${potHtml((free&&N.lvl==='exec'?['configure terminal']:[]).concat(S).map(c=>({c})))}<code>${esc(c)}</code>`);return foc()}
    const t0=tarca(),C=comp(t0.i);st.R[t0.i]=1;st.zad={raw:t0.za,i:t0.i};
    // način ukaza še ni odprt: v vrstico pride najprej ukaz, ki ga odpre
    const pot=free?prostPot(P,N,P.items[t0.i]):[];pot.forEach(x=>{if(x.it&&!ima(x.it))st.R[x.it.k]=1});
    inp.value=pot.length?pot[0].c:(free&&P.items[t0.i].ctx==='#'&&N.lvl==='config'&&!/^do /i.test(C.src[0])?'do ':'')+C.src[0];paint();nam.daj(t0.i,`Rešitev${zaU(t0)}: ${potHtml(pot)}<code>${esc(C.src[0])}</code>${C.src.length>1?' · tudi: '+C.src.slice(1).filter(x=>!/^do show/.test(x)).slice(0,3).map(x=>`<code>${esc(x)}</code>`).join(' '):''}${KRAJSE.test(opts.steps[t0.i].step[3]||'')?' · '+esc(opts.steps[t0.i].step[3]):''}`);foc()}
  function finish(){
    inp.value='';paint();$('.tkrat',host).innerHTML='';
    if(SEK)sekPaint();else $('.bar i',host).style.width='100%';
    $('.line',host).hidden=true;$('.task',host).hidden=false;
    const ok=st.res.filter(Boolean).length,n=opts.steps.length;
    $('.cnt',host).textContent=`Končano: ${ok} / ${n} brez napak${st.sol?` · ✗ z rešitvijo: ${st.sol} (nerešeno)`:''}`;
    $('.task',host).innerHTML=st.skipAll===n?'⏭ Preskočeno.':opts.doneHtml?opts.doneHtml(ok,n):`Vaja končana. ${ok===n?'Vse pravilno v prvo, brez pomoči.':'Ponovi jo, dokler ne gre vse v prvo brez pomoči.'}`;
    msg.innerHTML=opts.next?`<button type="button" class="btn" data-a="next">${esc((typeof opts.nextLabel==='function'?opts.nextLabel():opts.nextLabel)||'Naslednja vaja')} →</button>`:'';
    if(opts.preveri&&st.skipAll!==n){const i=opts.steps.length-1,e=pokazi(opts.preveri,i);if(e.k==='out')showHist(hist,devOf(SS[i])+'#',opts.preveri,e)}
    nz.disabled=false;save(true);st.kon=true;opts.onDone&&opts.onDone(ok,n,st.skipAll||0,barve());
    const nb=$('[data-a="next"]',host);if(nb)nb.focus({preventScroll:true});
  }
  // starejši zapisi napol rešene naloge barv nimajo: v prvo ali ne pove res
  const barve=()=>SS.map((_,i)=>{const o=orig(i),b=st.b[i]||(st.res[i]?{c:'g',z:''}:!st.done.has(i)||st.skipAll?{c:'s',z:'preskočeno'}:{c:'o',z:''});return razU(o.SS,o.i,o.m,b.c,b.z,o.lab)});
  // napredek: best/at za seznam vaj; cur = napol rešena vaja (opravljeni koraki), da se ob vrnitvi nadaljuje, kjer si ostal
  const zdaj=()=>({done:[...st.done],res:st.res.map(x=>x?1:0),bad:[...st.bad],skip:st.skipAll||0,n:SS.length,nav:N,b:st.b,odv:odv.L()});
  // za osvežitev strani (scenariji): še pomoč in napake pri nerešenih ukazih, namig, izpis terminala in napol vtipkan ukaz
  const stanje=()=>({...zdaj(),p:[st.N,st.P,st.R],zad:st.zad,ch:P&&N.path?P.child[N.path]:null,nam:nam.vzemi(),H:[...hist.children].slice(-80).map(e=>e.outerHTML).join(''),v:inp.value});
  function save(done){if(opts.onSave)opts.onSave(zdaj());if(!opts.key)return;const P=store.get('prog',{});const ok=st.res.filter(Boolean).length;const o=P[opts.key]||{best:0,n:opts.steps.length};o.v=1;o.n=opts.steps.length;o.at=Math.max(o.at||0,st.done.size);if(done){if(ok>=(o.best||0))o.bad=st.bad.size;o.best=Math.max(o.best||0,ok)}
    if(done&&!st.kon&&LABS[opts.key])dnevDejavnost('Vaja: '+LABS[opts.key].title);
    if(done)delete o.cur;else o.cur={done:[...st.done],res:st.res.map(x=>x?1:0),bad:[...st.bad],...(odv.L().length?{odv:odv.L()}:{})};P[opts.key]=o;store.set('prog',P);renderSide&&renderSide()}
  const note=n=>{const d=document.createElement('div');d.className='hl resume';d.innerHTML=`<em>↻ Nadaljuješ, kjer si ostal (${n} / ${opts.steps.length} ukazov že opravljenih). Za začetek od začetka klikni ↺.</em>`;hist.appendChild(d)};
  function resume(){const c=opts.cur;if(c&&c.odv&&c.n===SS.length)odv.daj(c.odv);
    // nav = način, v katerem je uporabnik ostal; starejši zapisi imajo namesto n skupine G
    if(c&&c.p&&c.n===SS.length){if(free){Object.assign(N,c.nav);if(c.ch&&!P.child[N.path])P.child[N.path]=c.ch}c.done.forEach(i=>{st.done.add(i);st.res[i]=c.res[i]?1:0});c.bad.forEach(i=>st.bad.add(i));st.skipAll=c.skip;Object.assign(st.b,c.b);[st.N,st.P,st.R]=c.p;st.zad=c.zad;hist.innerHTML=c.H;return}
    if(c&&c.done.length&&(c.n||c.G.flat().length)===SS.length){if(free)Object.assign(N,c.nav);c.done.forEach(i=>{st.done.add(i);st.res[i]=c.res[i]?1:0});(c.bad||[]).forEach(i=>st.bad.add(i));st.skipAll=c.skip;Object.assign(st.b,c.b);return note(c.done.length)}
    if(!opts.key||free)return;const o=store.get('prog',{})[opts.key];if(!o||o.n!==opts.steps.length)return;const n=opts.steps.length;
    // starejši zapis brez cur: nadaljuj na koraku at (koraki pred njim ne štejejo kot brez napak)
    const D=o.cur?o.cur.done.filter(i=>i>=0&&i<n):o.at>0&&o.at<n&&o.at>(o.best||0)?[...Array(o.at).keys()]:[];const O=o.cur&&o.cur.odv||[];if(!D.length||D.length>=n&&!O.some(x=>!x.t))return;odv.daj(O);
    D.forEach(i=>{st.done.add(i);st.res[i]=o.cur&&o.cur.res[i]?1:0});(o.cur&&o.cur.bad||[]).forEach(i=>st.done.has(i)&&st.bad.add(i));
    note(D.length)}
  inp.addEventListener('input',()=>{if(ended())inp.value='';paint()});
  inp.addEventListener('scroll',()=>{ov.scrollLeft=inp.scrollLeft});
  const hs={i:null,draft:''},vp=Vprasanja({host,inp,hist,hs,paint,poziv,ios:()=>C.mode==='ios',izvedi:submit,mod:()=>!!opts.neshr&&opts.neshr(imaI),save:()=>opts.save?opts.save(imaI):'',
    sme:raw=>free?/^(ok|again|neutral)$/.test(prostVnos(P,{...N},raw,ima).k):evaluate(raw,C,true).state==='done'||vzdr(raw)});
  // prilepljene vrstice po vrsti; pri prvi napačni se ustavi, da jo popraviš
  // premik med načini, ki ga korak ne zahteva (en, conf t, exit …), se v prilepljenem besedilu preskoči; vrstice za napačno (rep) počakajo na popravek
  let rep=[];const lepi=L=>{rep=[];vp.preklic('');st.lep=true;let i=0;try{for(;i<L.length&&!ended();i++){const v=L[i];if(C.mode==='ios'&&/^(en|ena\w*|conf\w*( t\w*)?|end|exi?t?)$/i.test(v)&&(free?!/^(ok|again|neutral|nav)$/.test(prostVnos(P,{...N},v,ima).k):evaluate(v,C,true).state!=='done'))continue;inp.value=v;submit();if(!ended()&&inp.value)break}}finally{st.lep=false}
    if(ended()||!inp.value)return;rep=L.slice(i+1);if(rep.length)msg.insertAdjacentHTML('beforeend',`<span class="h lepc">Popravi to vrstico in pritisni Enter – ostale prilepljene (${rep.length}) se vnesejo same.</span>`)};
  lepljenje(inp,()=>!ended(),L=>lepi(free?cfgZac(L,N.lvl==='exec'):L),()=>C.mode);
  inp.addEventListener('keydown',e=>{
    if(ended())return e.preventDefault(); // hiter Enter po zadnjem ukazu: vrstica je že skrita, koraka ni več
    if(vp.tipka(e)||histKey(e,inp,hs,paint))return;
    if(e.key==='Enter'){e.preventDefault();CMDH.add(inp.value);hs.i=null;submit();if(rep.length&&!inp.value&&!ended())lepi(rep)}
    else if(e.key==='?'){e.preventDefault();help()}
    else if(e.key==='Escape'){rep=[];inp.value='';paint()}
    else if(e.key==='Tab'){e.preventDefault();tabTipka(inp,poziv(),C.mode,rh(),paint,h=>{msg.innerHTML=h})}
  });
  host.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
    if(k==='ex'){store.set('razlaga',!exOn());exSync();paint()}
    if(k==='how'){if(opts.src){const o=orig(curIdx()??SS.length-1);openHow(howFor(o.SS,o.i,()=>({mode:o.m,lab:o.lab})));return}const s=i=>opts.steps[i];openHow(howFor(SS,curIdx(),s)||SS.map((_,i)=>howAt(SS,i,s)).find(Boolean));return}
    if(k==='nazaj')return nazaj();
    if(ended()&&/^(hint|show|skip|skipsek|skipall)$/.test(k))return;
    if(st.view&&/^(hint|show|skip|skipsek)$/.test(k))return; // pregled opravljene sekcije
    if(st.cis&&/^skip/.test(k)){odv.daj([]);load();save();return foc()}
    if(k==='hint')hint();if(k==='show')show();if(k==='skip')pass('skip');if(k==='skipall')skipAll();if(k==='skipsek')skipSek();if(k==='naprej'){st.g=0;load();return foc()}
    if(k==='resek'){if(st.view)return skok(st.view.a,true);const i=curIdx(),x=SEK.find(y=>i>=y.a&&i<y.a+y.n);if(x)skok(x.a,true);return}
    if(k==='reset'&&st.done.size&&(SEK||opts.key&&!ended())&&!confirm(`Začnem celo vajo znova? Opravljenih ukazov, ki se pobrišejo: ${st.done.size}. Statistika ostane.`))return;
    if(k==='reset'){odv.daj([]);st.N={};st.P={};st.R={};st.zad=null;st.g=0;st.done.clear();st.bad.clear();st.res=[];st.skipAll=0;st.U=[];st.prv={};if(free){N.lvl=P.lvl;N.path='';N.alt=null}hist.innerHTML='';if(opts.onNic)opts.onNic();save();load()}if(k==='next')opts.next();
    if(k!=='next')foc()});
  term.addEventListener('click',()=>foc());
  term.addEventListener('animationend',e=>{if(e.animationName==='glow')term.classList.remove('err')});
  exSync();resume();load();
  if(opts.cur&&opts.cur.p&&!ended()){const c=opts.cur;if(c.nam)nam.daj(...c.nam);inp.value=c.v||'';paint();hist.scrollTop=hist.scrollHeight}
  // nazaj od zunaj: naloga, v kateri ni še nič narejenega, se samo odpre; focus na končani nalogi osveži napis gumba za naprej
  return{ima:imaI,stanje,nazaj:()=>st.done.size||st.U.length?nazaj():foc(),focus:()=>{const b=$('[data-a="next"]',host);if(!b)return foc();if(typeof opts.nextLabel==='function')b.textContent=opts.nextLabel()+' →';b.focus({preventScroll:true})},skok:ime=>{const x=SEK&&SEK.find(y=>y.k===ime);if(x)skok(x.a)}};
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
'RTR-ISP':{x:280,y:575,t:'r',role:'Ponudnik (internet). Povezuje CL (oba HQ) in obe podružnici. Ne nastavljaš ga – je že nastavljen.',labs:[]},
'RTR-BR-01':{x:130,y:690,t:'r',role:'Usmerjevalnik podružnice PE-01. Za njim stikalo ASW-BR-01 (router-on-a-stick). EIGRP čez GRE/IPsec, DHCP.',labs:['roas','eigrp','gre','services']},
'ASW-BR-01':{x:130,y:810,t:'sw',role:'Dostopno stikalo podružnice PE-01. Trunk do RTR-BR-01.',labs:['roas','vlan','l2sec']},
'RTR-BR-02':{x:430,y:690,t:'r',role:'Usmerjevalnik PE-02 (v PDF-ju napačno "RTR-BR-01"). Brez stikala – LAN npr. na loopbacku.',labs:['eigrp','gre','static']}
};
const LINKS=[['ASW-01','ASW-02'],['ASW-01','ASW-03'],['ASW-02','ASW-03',2],['ASW-02','DSW-01'],['ASW-03','DSW-02'],['DSW-01','DSW-02',4],['DSW-01','RTR-HQ-01'],['DSW-01','RTR-HQ-02'],['DSW-02','RTR-HQ-01'],['DSW-02','RTR-HQ-02'],['RTR-HQ-01','RTR-ISP','w'],['RTR-HQ-02','RTR-ISP','w'],['RTR-ISP','RTR-BR-01','w'],['RTR-ISP','RTR-BR-02','w'],['RTR-BR-01','ASW-BR-01']];
const SRV={
win:[['PAW-TIER0','Win 11 · DHCP','Administratorska delovna postaja (Tier 0). Dobi IP prek DHCP, z nje upravljaš DC-je.',['w-dhcp','w-gpo']],['DC01','10.1.40.10','Domenski krmilnik 1: AD DS, DNS, DHCP.',['w-adds','w-objects','w-dns','w-dhcp','w-gpo','w22-ad']],['DC02','10.1.40.11','Domenski krmilnik 2: replika AD, DNS, DHCP failover.',['w-adds','w-dhcp']],['ROOTCA','10.1.40.12','Offline Standalone Root CA (ni v domeni, na koncu izklopljen).',['w-rootca']],['SUBCA','10.1.40.13','Enterprise Subordinate CA – izdaja certifikate, predloge.',['w-subca']],['CRLCA','10.1.40.14','IIS za CRL/AIA (pki.<domena>), mapa C:\\CRL.',['w-subca']]],
lin:[['lab-client','192.168.50.100','Debian 13 odjemalec – SSH ključi, test DNS/proxy.',['l-ssh','l-bind','l-proxy']],['lin-db01','192.168.50.11','MySQL/MariaDB baza (tudi za Zabbix).',['l-db','l-storage','l-share','l22-ftp']],['lin-zbx01','192.168.50.12','Zabbix v Dockerju (predpostavka: tudi centralni rsyslog).',['l-docker','l-rsyslog']],['lin-proxy01','192.168.50.21','Proxy (Squid/Nginx). Predpostavka: tudi BIND DNS.',['l-proxy','l-bind','l-web','l22-proxy','l22-vpn','l22-dns']]]
};
const ADDR={id:'naslovi',title:'Naslovi in imena iz topologije',mode:'txt',track:{id:'topo'},steps:[
['IP ›','Naslov DC01?','10.1.40.10'],['IP ›','Naslov DC02?','10.1.40.11'],['IP ›','Naslov ROOTCA?','10.1.40.12'],['IP ›','Naslov SUBCA?','10.1.40.13'],['IP ›','Naslov CRLCA?','10.1.40.14'],['omrežje ›','Omrežje Windows strežnikov (CIDR)?','10.1.40.0/24'],['IP ›','Naslov lin-db01?','192.168.50.11'],['IP ›','Naslov lin-zbx01?','192.168.50.12'],['IP ›','Naslov lin-proxy01?','192.168.50.21'],['IP ›','Naslov lab-client?','192.168.50.100'],['omrežje ›','Omrežje Linux strežnikov (CIDR)?','192.168.50.0/24'],['domena ›','DNS domena Linux strežnikov?','lab.local'],['ime ›','FQDN Zabbix strežnika?','lin-zbx01.lab.local'],['ime ›','Kako se imenuje Windows odjemalec?','PAW-TIER0']]};

function icon(t){
  if(t==='r')return`<circle r="22" class="dv"/><path d="M-11 0h22M0-11v22M-11 0l4-4M-11 0l4 4M11 0l-4-4M11 0l-4 4M0-11l-4 4M0-11l4 4M0 11l-4-4M0 11l4-4" class="ar"/>`;
  if(t==='l3')return`<rect x="-24" y="-20" width="48" height="40" rx="5" class="dv"/><path d="M-12-8h24M-12 8h24M12-8l-4-4M12-8l-4 4M-12 8l4-4M-12 8l4 4M0-14v28" class="ar"/>`;
  return`<rect x="-24" y="-20" width="48" height="40" rx="5" class="dv"/><path d="M-12-7h24M12-7l-4-4M12-7l-4 4M12 7h-24M-12 7l4-4M-12 7l4 4" class="ar"/>`;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function topoSVG(){
  let s=`<svg viewBox="0 0 560 860" class="topo" role="img" aria-label="Topologija modula A">`;
  s+=`<rect x="30" y="20" width="500" height="490" rx="10" class="loc"/><text x="270" y="44" class="locl">CL – centralna lokacija</text>`;
  s+=`<rect x="40" y="630" width="180" height="225" rx="10" class="loc"/><text x="52" y="652" class="locl">PE-01</text>`;
  s+=`<rect x="340" y="630" width="180" height="120" rx="10" class="loc"/><text x="352" y="652" class="locl">PE-02</text>`;
  LINKS.forEach(([a,b,k])=>{const A=DEV[a],B=DEV[b];const n=typeof k==='number'?k:1;const w=k==='w';
    s+=`<g class="lk" data-a="${a}" data-b="${b}">`;
    for(let i=0;i<n;i++){const off=(i-(n-1)/2)*7;const vert=Math.abs(A.x-B.x)<Math.abs(A.y-B.y);
      const dx=vert?off:0,dy=vert?0:off;s+=`<line x1="${A.x+dx}" y1="${A.y+dy}" x2="${B.x+dx}" y2="${B.y+dy}" class="${w?'lw':'ln'}"/>`}
    if(n>1){const mx=(A.x+B.x)/2,my=(A.y+B.y)/2;s+=`<text x="${mx}" y="${my-12}" class="pol">${n}×</text>`}
    s+='</g>'});
  Object.entries(DEV).forEach(([id,d])=>{s+=`<g class="dev" data-dev="${id}" transform="translate(${d.x},${d.y})" tabindex="0" role="button" aria-label="${id}">${icon(d.t)}<text y="${d.t==='r'?38:36}" class="dl">${id}</text></g>`});
  return s+'</svg>';
}
function srvRow(list){
  return`<div class="srow">${list.map(([id,ip])=>`<button type="button" class="srv" data-dev="${id}"><svg viewBox="0 0 40 48" aria-hidden="true"><rect x="6" y="3" width="28" height="42" rx="3" class="dv"/><path d="M12 30h16M12 35h16M12 40h16" class="ar"/><circle cx="27" cy="12" r="2.5" class="led"/></svg><b>${esc(id)}</b><span>${esc(ip)}</span></button>`).join('')}</div>`;
}
function devInfo(id){
  let d=DEV[id],role,labs,links='';
  if(d){role=d.role;labs=d.labs;const L=LINKS.filter(l=>l[0]===id||l[1]===id).map(l=>(l[0]===id?l[1]:l[0])+(typeof l[2]==='number'?` (${l[2]}×)`:''));links=`<p><b>Povezave:</b> ${L.map(esc).join(', ')}</p>`}
  else{const x=[...SRV.win,...SRV.lin].find(s=>s[0]===id);role=`${x[1]} – ${x[2]}`;labs=x[3]}
  return`<h3>${esc(id)}</h3><p>${esc(role)}</p>${links}<p class="chips">${labs.map(l=>`<a href="#${l}" class="chip">${esc(LABS[l].title)}</a>`).join('')}</p>`;
}
const tblHtml=rows=>`<table class="mini"><thead><tr>${rows[0].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function viewTopo(main){
  main.innerHTML=`<section class="band topo-wrap">
   <div class="tcol">${topoSVG()}<p class="lnav wrap">${ptxGumb(ptx27())}</p></div>
   <div class="tside"><div id="les" class="les"></div><div class="info" id="info" hidden></div></div></section>
   <section class="band"><details class="ref" id="modb"><summary>Modul B – strežniki (pride kasneje)</summary>
    <h3 class="sub">Windows · 10.1.40.0/24</h3>${srvRow(SRV.win)}
    <h3 class="sub">Linux · lab.local · 192.168.50.0/24</h3>${srvRow(SRV.lin)}
    <h3>Utrdi naslove</h3><div id="addr"></div></details></section>`;
  const L=window.LESSON,les=$('#les'),info=$('#info'),svg=$('.topo',main);
  const st=store.get('lekcija',{i:0});if(!(st.i>=0&&st.i<=L.length))st.i=0;
  let mode='learn',quiz=null,answered=true;
  function light(hi,seen){
    svg.querySelectorAll('.dev').forEach(g=>{const id=g.dataset.dev;g.classList.toggle('dim',!!seen&&!seen.has(id));g.classList.toggle('hi',hi.includes(id))});
    svg.querySelectorAll('.lk').forEach(g=>{const a=g.dataset.a,b=g.dataset.b;g.classList.toggle('dim',!!seen&&!(seen.has(a)&&seen.has(b)));g.classList.toggle('hi',hi.includes(a)&&hi.includes(b))});
  }
  const seenUpTo=i=>new Set(L.slice(0,i+1).flatMap(x=>x.hi));
  const head=(lbl,i,n)=>`<div class="lhead"><span>${lbl} ${i+1} / ${n}</span><div class="bar"><i style="width:${i/n*100}%"></i></div></div>`;
  const qHtml=q=>`<p class="lq">${esc(q.q)}</p>`+(q.k==='mc'?`<div class="opts">${shuffle(q.o.map((o,j)=>[o,j])).map(([o,j])=>`<button type="button" class="opt" data-o="${j}">${esc(o)}</button>`).join('')}</div>`:`<p class="note">Klikni napravo na sliki.</p>`)+`<div class="fb" aria-live="polite"></div>`;
  const cur=()=>mode==='quiz'?quiz.list[quiz.i]:L[st.i].q;
  function step(){
    mode='learn';info.hidden=true;
    if(st.i>=L.length)return end();
    const x=L[st.i];answered=false;light(x.hi,seenUpTo(st.i));
    les.innerHTML=head('Korak',st.i,L.length)+`<h2>${esc(x.t)}</h2><p class="lx">${esc(x.x)}</p>${kratBox(x.t+' '+x.x)}${x.tbl?tblHtml(x.tbl):''}${qHtml(x.q)}
     <div class="lnav"><button type="button" class="ghost" data-l="back" ${st.i?'':'disabled'}>← Nazaj</button><button type="button" class="btn" data-l="next" disabled>Naprej →</button></div>`;
  }
  function answer(v){
    if(answered)return;answered=true;
    const q=cur(),ok=q.k==='click'?q.a.includes(v):+v===q.a;
    les.querySelectorAll('.opt').forEach(b=>{const j=+b.dataset.o;b.disabled=true;if(j===q.a)b.classList.add('ok');else if(j===+v)b.classList.add('no','err')});
    if(q.k==='click'){const el=svg.querySelector(`[data-dev="${v}"]`);if(el){el.classList.add(ok?'good':'badq');setTimeout(()=>el.classList.remove('good','badq'),900)}
      if(!ok)q.a.forEach(d=>svg.querySelector(`[data-dev="${d}"]`).classList.add('hi'))}
    if(mode==='quiz')quiz.ok+=ok?1:0;
    const right=q.k==='click'?q.a.join(' ali '):q.o[q.a];
    $('.fb',les).innerHTML=`<p class="${ok?'g':'r'}">${ok?'✓ Pravilno':'✗ Pravilno je: '+esc(right)}</p>`+(mode==='learn'?`<p class="why">${esc(L[st.i].why)}</p>`:'');
    const nb=$('[data-l="next"]',les);nb.disabled=false;nb.focus();
  }
  function end(){
    light([],null);
    les.innerHTML=`<h2>Lekcija končana ✓</h2><p class="lx">Poznaš vse naprave modula A. Preveri se v kvizu ali pojdi vadit ukaze.</p>
     <div class="lnav wrap"><button type="button" class="btn" data-l="quiz">Kviz (10 vprašanj)</button><a class="btn sec" href="#igra">Igra s karticami →</a><button type="button" class="ghost" data-l="restart">Lekcija od začetka</button></div>
     <p class="note">Klikni katerokoli napravo za podrobnosti.</p>`;
  }
  function qstep(){
    info.hidden=true;light([],null);
    if(quiz.i>=quiz.list.length){mode='free';const b=store.get('kviz-best',0);if(quiz.ok>b)store.set('kviz-best',quiz.ok);dnevDejavnost('Kviz topologije');
      les.innerHTML=`<h2>Kviz: ${quiz.ok} / ${quiz.list.length}</h2><p class="lx">${quiz.ok===quiz.list.length?'Odlično – topologijo poznaš.':'Še enkrat preleti lekcijo ali ponovi kviz.'}</p>
       <div class="lnav wrap"><button type="button" class="btn" data-l="quiz">Nov kviz</button><a class="btn sec" href="#igra">Igra s karticami →</a><button type="button" class="ghost" data-l="restart">Lekcija od začetka</button></div>`;return}
    answered=false;
    les.innerHTML=head('Vprašanje',quiz.i,quiz.list.length)+qHtml(quiz.list[quiz.i])+`<div class="lnav"><span></span><button type="button" class="btn" data-l="next" disabled>Naprej →</button></div>`;
  }
  les.addEventListener('click',e=>{
    const o=e.target.closest('[data-o]');if(o)return answer(+o.dataset.o);
    const b=e.target.closest('[data-l]');if(!b)return;const a=b.dataset.l;
    if(a==='next'){if(mode==='quiz'){quiz.i++;qstep()}else{st.i++;store.set('lekcija',st);step()}}
    if(a==='back'){st.i--;store.set('lekcija',st);step()}
    if(a==='restart'){st.i=0;store.set('lekcija',st);step()}
    if(a==='quiz'){mode='quiz';quiz={list:shuffle(window.TOPO_QUIZ.slice()).slice(0,10),i:0,ok:0};qstep()}
  });
  function pick(id){
    if(!answered&&cur().k==='click'&&DEV[id])return answer(id);
    info.innerHTML=devInfo(id);info.hidden=false;
    main.querySelectorAll('[data-dev]').forEach(e=>e.classList.toggle('sel',e.dataset.dev===id));
  }
  main.addEventListener('click',e=>{const d=e.target.closest('[data-dev]');if(d)pick(d.dataset.dev)});
  main.addEventListener('keydown',e=>{const d=e.target.closest('[data-dev]');if(d&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(d.dataset.dev)}});
  let addr=false;$('#modb').addEventListener('toggle',()=>{if(addr)return;addr=true;Trainer($('#addr'),{steps:ADDR.steps.map(s=>({step:s,lab:ADDR,mode:'txt'})),key:'naslovi'})});
  step();
}

// teme konfiguracije 2027 čez vse naprave: ime sekcije → vaje, ki jo imajo
function temeT26(){const M=new Map();window.TRACKS.find(t=>t.id==='t26').labs.forEach(l=>(sekcije(l.steps)||[]).forEach(x=>{if(!M.has(x.k))M.set(x.k,[]);M.get(x.k).push({id:l.id,dev:l.id==='t26-osnove'?'Osnove':l.dev[0],n:x.n})}));return M}
let SEKGO=null; // sekcija, na katero skoči naslednja odprta vaja
/* ---------- vaja ---------- */
// p = delež ukazov brez napak in pomoči, d = delež vseh opravljenih; šteje tudi napol rešena vaja (cur)
function progOf(id){const x=store.get('prog',{})[id],n=LABS[id].steps.length;if(!x)return{p:0,d:0,r:0};const c=x.cur||{done:[],res:[]},pc=v=>Math.min(100,Math.round(100*v/n)),ok=Math.max(x.best||0,c.done.filter(i=>c.res[i]).length);
  const d=Math.max(ok,x.at||0,c.done.length),r=Math.min(d-ok,x.cur?(c.bad||[]).length:x.bad||0); // r = ukazi, ki res niso šli
  return{p:pc(ok),d:pc(d),r:pc(d)-pc(d-r)}}
// koraki v grafičnem vmesniku za vajo na virtualki: l.vm = [[naslov, [korak…]]]; odkljukano je v store 'vm' {vaja:{'del.korak':1|0}}
function vmHtml(l){const V=store.get('vm',{})[l.id]||{},n=l.vm.reduce((a,x)=>a+x[1].length,0),d=Object.values(V).filter(Boolean).length;
  return`<details class="ref vm"${store.get('vm-odprt',true)?' open':''}><summary>Na virtualki: koraki v grafičnem vmesniku <span class="note">${d} / ${n}</span></summary>${l.vm.map(([h,K],i)=>`<h3>${esc(h)}</h3><ul>${K.map((t,j)=>`<li><label><input type="checkbox" data-vm="${i}.${j}"${V[i+'.'+j]?' checked':''}><span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('')}<div class="cbar"><button type="button" class="ghost" data-vmr>Počisti kljukice</button></div></details>`}
function vmVezi(main,l){const D=$('.vm',main);if(!D)return;const zapisi=o=>{const P=store.get('vm',{});P[l.id]=o;store.set('vm',P);$('summary .note',D).textContent=`${Object.values(o).filter(Boolean).length} / ${D.querySelectorAll('[data-vm]').length}`};
  D.addEventListener('toggle',()=>store.set('vm-odprt',D.open));
  D.addEventListener('change',e=>{const k=e.target.dataset.vm;if(k)zapisi({...store.get('vm',{})[l.id],[k]:e.target.checked?1:0})});
  $('[data-vmr]',D).onclick=()=>{const o={};D.querySelectorAll('[data-vm]').forEach(x=>{x.checked=false;o[x.dataset.vm]=0});zapisi(o)}}
// porabljen čas še nedokončanih vaj {vaja: {sekcija: ms}}; ne ssk-*: se ne izvozi in ne sinhronizira
const URAK='sloskills-ura',uraTek=()=>{try{return JSON.parse(localStorage.getItem(URAK))||{}}catch(e){return{}}},uraTekShrani=(id,D)=>{const T=uraTek();if(Object.keys(D).length)T[id]=D;else delete T[id];try{localStorage.setItem(URAK,JSON.stringify(T))}catch(e){}};
function viewLab(main,id){
  const l=LABS[id],t=l.track;store.set('last-'+t.id,id);if(t.id==='t26')store.set('t26-nacin','dev');
  main.innerHTML=`<section class="band lab"><aside class="side">${t.id==='t26'?nacin('dev'):''}<h2>${esc(t.name)}</h2>${t.id==='t26'?`<details class="ref stema"${store.get('stema',true)?' open':''}><summary>Skoči na temo</summary><select aria-label="Tema"><option value="">izberi temo …</option>${[['Naloga 2024',k=>!window.DODATNO.sek.includes(k)],['Dodatno',k=>window.DODATNO.sek.includes(k)]].map(([h,f])=>`<optgroup label="${h}">${[...temeT26()].filter(([k])=>f(k)).map(([k,L])=>`<option value="${esc(k)}">${esc(k)} (${L.length})</option>`).join('')}</optgroup>`).join('')}</select><div class="stdev"></div></details>`:''}<nav class="labs"></nav></aside>
   <article class="lmain fit"><h1>${esc(l.title)}</h1><p class="chips">${l.dev.map(d=>`<span class="chip dev">${esc(d)}</span>`).join('')}${t.id==='t26'?`<a class="chip" href="#t26-topologija${DEV[l.dev[0]]?'/'+l.dev[0]:''}">Topologija z naslovi →</a>`:''}<span id="ura"></span></p>
    <div class="trnw"><div id="trn"></div><details class="ref naslt"${store.get('naslt',true)?' open':''} hidden><summary>Naslovi in vrednosti</summary><div class="scroll"></div></details></div>
    ${l.tbl?`<details class="ref tbl" open><summary>${esc(l.tblTitle||'Tabela naslovov')}</summary><div class="scroll">${tblHtml(l.tbl)}</div></details>`:''}
    <details class="ref"><summary>Teorija</summary><ul>${l.theory.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>
    <details class="ref"><summary>Celotna konfiguracija (plonk listek)</summary><div class="cbar"><button type="button" class="ghost" id="cp">Kopiraj</button></div><pre><code>${esc(l.ref)}</code></pre></details>
    ${l.vm?vmHtml(l):''}
    ${l.verify.length?`<div class="ver"><h3>Preveri z</h3><p>${l.verify.map(v=>`<code>${esc(v)}</code>`).join(' ')}</p></div>`:''}
   </article></section>`;
  renderSide=()=>{const nav=$('.labs',main);if(!nav)return;const VEC=t.labs.some(x=>vSk(x.id));nav.innerHTML=t.labs.map((x,i)=>{const p=progOf(x.id);return`${VEC&&(!i||vSk(x.id)!==vSk(t.labs[i-1].id))?`<b class="nsk">${VSK[vSk(x.id)]}</b>`:''}<a href="#${x.id}" class="${x.id===id?'on':''}"><span>${esc(x.title)}</span><i style="--p:${p.p}%;--y:${p.d-p.r}%;--d:${p.d}%" title="Opravljeno ${p.d} %: zeleno brez napak in pomoči ${p.p} %, rumeno s pomočjo ali po napaki ${p.d-p.r-p.p} %, rdeče ni šlo ${p.r} %"></i></a>`}).join('')};
  renderSide();
  const i=t.labs.indexOf(l),nx=t.labs[i+1];
  // tabela ob terminalu (naslovi.js): vrednosti trenutne sekcije ter vmesniki in sosede naprave; vaje brez sekcij jo imajo eno za vse korake
  const nt=$('.naslt',main),nasl=sek=>{const h=t.id!=='t26'&&t.id!=='net'?NASLOVI.vred(l.id,sek&&sek.k):NASLOVI.html(sek?l.steps.slice(sek.a,sek.a+sek.n):l.steps,t.id==='t26'&&l.dev.length===1?l.dev[0]:null,sek?sek.k:'Vrednosti v tej vaji');nt.hidden=!h;nt.parentNode.classList.toggle('zn',!!h&&nt.open);nt.lastElementChild.innerHTML=h};
  nt.addEventListener('toggle',()=>{store.set('naslt',nt.open);nt.parentNode.classList.toggle('zn',!nt.hidden&&nt.open)});nasl();
  // čas vaje (vaje s sekcijami: vsake sekcije) se šteje skupaj, tudi če jo narediš v več dneh
  const uk=k=>`v:${l.id}|${k}`,ura=uraV('#ura',Ura({D:uraTek()[l.id],shrani:D=>uraTekShrani(l.id,D),mali:k=>k===null||k===undefined?'':(b=>b?'rekord '+uraF(b):'')(casNaj(uk(k)))})),izid=(k,B)=>casIzid(casShrani(uk(k),Math.round(ura.s(k)),B));
  const casi={onTek:l.steps.some(x=>x.k)?null:()=>ura.del('vse'),onSekKonec:(x,B)=>{ura.stoj();const t=`${x.k}: ${izid(x.k,B)}`;ura.nic(x.k);return t},onNic:x=>ura.nic(x?x.k:undefined),
    onDone:(ok,n,sk,B)=>{ura.stoj();const c=ura.s('vse');if(c>=1)$('#trn .task').insertAdjacentHTML('beforeend',` <span class="note">Čas: ${esc(izid('vse',B))}</span>`);uraTekShrani(l.id,{});if(ok||sk<n)$('#trn .task').insertAdjacentHTML('afterend',PON.dok({id:'vaja|'+l.id,ime:'Vaja: '+l.title,h:'#'+l.id,vse:!sk}))}};
  const tr=Trainer($('#trn'),{...casi,onSek:(x,ogled)=>{nasl(x);if(ogled)ura.stoj();else if(x)ura.del(x.k)},steps:l.steps.map(s=>({step:s,lab:l,mode:s[4]||l.mode})),key:l.id,osnova:!/^(t26-|osnove$)/.test(l.id),next:nx?()=>{location.hash=nx.id}:null});
  if(t.id==='t26'){const D=$('.stema',main),sel=$('select',D),box=$('.stdev',D),TT=temeT26();
    const risi=()=>{const k=sel.value;box.innerHTML=k?TT.get(k).map(x=>`<button type="button" class="chip${x.id===id?' on':''}" data-lab="${x.id}">${esc(x.dev)} <span class="note">${x.n}</span></button>`).join(''):''};
    sel.onchange=()=>{store.set('stema-k',sel.value);risi();if(sel.value&&TT.get(sel.value).some(x=>x.id===id))tr.skok(sel.value)};
    box.onclick=e=>{const b=e.target.closest('[data-lab]');if(!b)return;if(b.dataset.lab===id)return tr.skok(sel.value);SEKGO=sel.value;location.hash=b.dataset.lab};
    D.addEventListener('toggle',()=>store.set('stema',D.open));
    sel.value=SEKGO||store.get('stema-k','');if(sel.selectedIndex<0)sel.value='';risi();
    if(SEKGO){const k=SEKGO;SEKGO=null;tr.skok(k)}}
  vmVezi(main,l);
  $('#cp').onclick=async e=>{try{await navigator.clipboard.writeText(l.ref);e.target.textContent='Kopirano'}catch(err){e.target.textContent='Označi in kopiraj ročno'}};
  if(window.innerWidth>900)tr.focus();
}

/* ---------- igra s karticami ---------- */
const planHtml=()=>`<table class="plan"><tbody>${window.PLAN.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
/* ---------- rdeča pika: »tega ne znam« (kartice, scenariji) ---------- */
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('[data-tabst]'))e.preventDefault()}); // kazalec ostane v terminalu
document.addEventListener('click',async e=>{const g=e.target.closest&&e.target.closest('[data-kopnav]');if(!g||!PTX.has(g.dataset.kopnav))return;const ok=await kopiraj(PTX.get(g.dataset.kopnav)());
  g.textContent=ok?'✓ Kopirano':'Kopiranje ni uspelo';clearTimeout(g._t);g._t=setTimeout(()=>{g.textContent='⧉ Kopiraj navodilo'},2000)});
// klik na »⤓ Packet Tracer« (ptxGumb)
document.addEventListener('click',async e=>{const g=e.target.closest&&e.target.closest('[data-izvoz]');if(!g||!PTX.has(g.dataset.izvoz))return;const M=g.parentElement.querySelector('.ptxs');g.disabled=true;M.textContent='Pripravljam …';
  try{const{b,ime,ne,txt}=await ptxDat(g.dataset.izvoz);M.textContent=`Preneseno: ${ptxShrani(b,ime,txt)}.${ne.length>5?` Česa Packet Tracer ne podpira (${ne.length}), piše v navodilih.`:ne.length?` Izpuščeno, ker Packet Tracer ne podpira: ${ne.join(', ')}.`:''}`}
  catch(x){console.error(x);M.textContent='Datoteke ni bilo mogoče narediti.'}g.disabled=false});
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('[data-tabst]'))return;store.set('tab-na',!tabNa());document.querySelectorAll('[data-tabst]').forEach(b=>{b.outerHTML=tabGumb()})});
// »?«, ki pride brez pritiska tipke (tipkovnica na telefonu, vnos prek programa), odpre pomoč enako kot tipka
document.addEventListener('beforeinput',e=>{const t=e.target;if(!t.matches||!t.matches('.inp')||e.data!=='?')return;if(!t.dispatchEvent(new KeyboardEvent('keydown',{key:'?',bubbles:true,cancelable:true})))e.preventDefault()});
const nevem=k=>store.get('nevem',{})[k]>0; // vrednost: čas oznake, negativna = odznačeno (mergeData vzame novejšo)
const ndot=(k,lbl)=>`<button type="button" class="ndot${nevem(k)?' on':''}" data-nevem="${esc(k)}" aria-pressed="${nevem(k)}" title="${nevem(k)?'Označeno: to mi ne gre (klikni za odznačitev)':'Označi z rdečo piko: to mi ne gre ali ne razumem'}"><span aria-hidden="true"></span>${lbl?`<em>${lbl}</em>`:''}</button>`;
// besedilo v scenarijih (točka navodil, naslov naloge, navodilo koraka): klik nanj ga označi, pika se pokaže šele ob oznaki (zahteva uporabnika)
const pikT=(k,html)=>`<span class="pikt${nevem(k)?' on':''}" role="button" tabindex="0" data-nevem="${esc(k)}" aria-pressed="${nevem(k)}">${html}</span>`;
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.pikt')){e.preventDefault();e.target.click()}});
function pikaStanje(x){const on=nevem(x.dataset.nevem);x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);if(!x.matches('.pikt'))x.title=on?'Označeno: to mi ne gre (klikni za odznačitev)':'Označi z rdečo piko: to mi ne gre ali ne razumem'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nevem]');if(!b||b.matches('.pikt')&&!getSelection().isCollapsed)return;e.preventDefault();e.stopPropagation();
  const N=store.get('nevem',{}),k=b.dataset.nevem;const on=!(N[k]>0);N[k]=on?Date.now():-Date.now();store.set('nevem',N);if(on&&NAL_U[k])store.set('nevem-nal',{...store.get('nevem-nal',{}),[k]:NAL_U[k]});
  document.querySelectorAll('[data-nevem]').forEach(x=>{if(x.dataset.nevem===k)pikaStanje(x)});
  const tr=b.closest('.tr')||window.innerWidth>980&&b.closest('.xwork .sright'),p=tr&&tr.querySelector('.inp');if(p)p.focus({preventScroll:true});document.dispatchEvent(new CustomEvent('nevem'))},true);

// napol odigrana igra (preživi osvežitev strani); ne ssk-*: se ne izvozi in ne sinhronizira
const GAMEK='sloskills-igra';
const gameSave=o=>{try{o?localStorage.setItem(GAMEK,JSON.stringify(o)):localStorage.removeItem(GAMEK)}catch(e){}};
function gameLoad(){try{const o=JSON.parse(localStorage.getItem(GAMEK));if(!o)return null;
  const deck=o.deck.map(d=>({...d,c:CARDS.find(c=>c.id===d.id)}));
  return deck.length&&deck.every(d=>d.c&&d.steps.length)&&deck[o.k]?{...o,deck}:null}catch(e){return null}}
// oznaki »2022« in »2024«: ta zahteva je bila na poli SloSkills tega leta (window.NA22, NA24); česar ni bilo, je brez oznake
const N24=new Set(window.NA24.kart),N22=new Set(window.NA22.kart),znL=(da,l)=>da?`<span class="zn24" title="Ta zahteva je bila na nalogi SloSkills ${l}">${l}</span>`:'',znP=(k,v)=>[[window.NA22,2022],[window.NA24,2024]].map(([N,l])=>znL(N[v||'kart'].includes(k),l)).filter(Boolean).join(' ');
// kartice, omejene na izbrani poli (nič izbrano = vse)
const polaDa=(id,a=store.get('igra-22',false),b=store.get('igra-24',false))=>!a&&!b||a&&N22.has(id)||b&&N24.has(id);
// teme igre: dodatne našteje DODATNO.teme; stara izbira »dod« (ena sama dodatna tema) pomeni vse dodatne
const DODT=new Set(window.DODATNO.teme.map(t=>t[0])),jeDodT=id=>DODT.has(id);
// ime teme, ki je ob shranjevanju izbire še ni bilo (igra-znane), je pri temah pole 2024 izbrano
function igraTeme(){const T=window.TEME.map(t=>t[0]),s=store.get('igra-teme',null),Z=store.get('igra-znane',['osnove','l2','l3','usm','wan','varn']);
  if(s&&Z.includes('d-nat')&&!Z.includes('d-dhcp')){Z.push('d-dhcp');if(s.includes('d-nat'))s.push('d-dhcp')} // DHCP je bil prej v temi »NAT in DHCP«
  return T.filter(x=>jeDodT(x)?!!s&&(s.includes('dod')||s.includes(x)):!s||s.includes(x)||!Z.includes(x))}
// koliko kartic ima igra: 0 = vse iz izbranih tem
const igraN=()=>{const n=store.get('igra-n',10);return Number.isInteger(n)&&n>=0?n:10};
// najboljši izid za igro s točno n karticami (za 10 je ključ starejši)
const igraBest=n=>n===10?store.get('igra-best',null):store.get('igra-best-n',{})[n]??null;
function igraBestSet(n,ok){if(ok<=(igraBest(n)||0))return;if(n===10)store.set('igra-best',ok);else store.set('igra-best-n',{...store.get('igra-best-n',{}),[n]:ok})}
function viewGame(main){
  const C=window.CARDS,TM=window.TEME;
  function start(){
    const sel=igraTeme(),gs=gameLoad();DELO=null;
    main.innerHTML=`<section class="band narrow"><h1>Igra s karticami</h1>
     <p class="lead">Vsaka kartica je ena zahteva iz naloge. Vtipkaj ukaze, kot bi jih na tekmovanju.</p>
     ${[['Tehnologije z naloge 2024',x=>!jeDodT(x)],['Dodatno – ni bilo na poli 2024',jeDodT]].map(([h,f])=>`<p class="skup">${h}</p><p class="chips">${TM.filter(t=>f(t[0])).map(([id,n])=>`<label class="chk"><input type="checkbox" value="${id}" ${sel.includes(id)?'checked':''}> ${esc(n)} <em class="cn">${C.filter(c=>c.tema===id).length}</em></label>`).join('')}</p>`).join('')}
     <p class="note">${znL(true,2024)} ali ${znL(true,2022)} pri kartici pomeni, da je bila ta zahteva na nalogi SloSkills tega leta. Kartice brez oznake gredo globlje ali so nove (npr. stub območje pri OSPF).</p>
     <p class="chips">${[[24,N24],[22,N22]].map(([l,N])=>`<label class="chk"><input type="checkbox" id="g${l}" ${store.get('igra-'+l,false)?'checked':''}> Samo kartice z oznako 20${l} <em class="cn">${N.size}</em></label>`).join('')}</p>
     ${oblikaHtml()}
     <p class="skup">Število kartic</p>
     <div class="chips kolk" role="group" aria-label="Število kartic">${[5,10,20,30].map(n=>`<button type="button" class="chip" data-kol="${n}">${n}</button>`).join('')}<button type="button" class="chip" data-kol="0">Vse</button><label class="chk">Po izbiri <input type="text" inputmode="numeric" id="kol" maxlength="3" size="3" autocomplete="off"></label></div>
     <p class="note" id="kolmsg" aria-live="polite"></p>
     <p class="lnav wrap">${gs?`<button type="button" class="btn" id="gnad">Nadaljuj igro (kartica ${Math.min(gs.k+1,gs.deck.length)} / ${gs.deck.length})</button>`:''}<button type="button" class="btn${gs?' sec':''}" id="go">Začni igro</button><button type="button" class="ghost" id="gomark" hidden></button><span class="note" id="gbest"></span></p>
     <details class="ref"><summary>Vse kartice – z rdečo piko označi, česa ne znaš</summary><ul class="clist">${C.map(c=>`<li>${ndot('card:'+c.id)}<span>${esc(c.title)} ${znP(c.id)}</span><span class="note">${esc((TM.find(t=>t[0]===c.tema)||[])[1]||'')}${casNaj('k:'+c.id)?` · rekord ${uraF(casNaj('k:'+c.id))}`:''}</span></li>`).join('')}</ul></details>
     <details class="ref"><summary>Plan naslovov (velja za vse kartice)</summary>${planHtml()}</details></section>`;
    const izb=()=>[...main.querySelectorAll('.chk input[value]:checked')].map(x=>x.value).filter(v=>TM.some(t=>t[0]===v)),kol=$('#kol'),s24=()=>$('#g24').checked,s22=()=>$('#g22').checked;
    // na voljo = kartice v izbranih temah; več kartic, kot jih je, igra ne more imeti
    const kolUI=()=>{const n=igraN(),t=izb(),v=C.filter(c=>t.includes(c.tema)&&polaDa(c.id,s22(),s24())).length,m=n?Math.min(n,v):v,b=igraBest(m);
      main.querySelectorAll('[data-kol]').forEach(x=>{const on=+x.dataset.kol===n;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
      $('#kolmsg').textContent=!t.length?'Izberi vsaj eno temo.':!v?'V izbranih temah ni kartic z izbrano oznako.':n>v?`Kartic v izbranih temah: ${v}. Več jih v igri ne more biti.`:`Kartic v izbranih temah: ${v}, v igri jih bo ${m}.`;
      $('#go').disabled=!v;$('#gbest').textContent=t.length&&b!==null?`Najboljše: ${b} / ${m} brez napak`:''};
    kol.value=igraN()||'';oblikaKlik();
    main.querySelectorAll('[data-kol]').forEach(x=>x.onclick=()=>{store.set('igra-n',+x.dataset.kol);kol.value=+x.dataset.kol||'';kolUI()});
    kol.oninput=()=>{kol.value=kol.value.replace(/\D/g,'');if(+kol.value>0){store.set('igra-n',+kol.value);kolUI()}};
    kol.onblur=()=>{if(!(+kol.value>0))kol.value=igraN()||''};kol.onkeydown=e=>{if(e.key==='Enter')$('#go').click()};
    main.querySelectorAll('.chk input[type="checkbox"]').forEach(x=>x.addEventListener('change',kolUI));kolUI();
    $('#g24').addEventListener('change',()=>{store.set('igra-24',s24());kolUI()});$('#g22').addEventListener('change',()=>{store.set('igra-22',s22());kolUI()});
    $('#go').onclick=()=>{const s=izb();if(!s.length)return;store.set('igra-teme',s);store.set('igra-znane',TM.map(t=>t[0]));play(s)};
    if(gs)$('#gnad').onclick=()=>nadaljuj(gs);
    const gm=$('#gomark'),upd=()=>{const n=C.filter(c=>nevem('card:'+c.id)).length;gm.hidden=!n;gm.innerHTML=`<span class="ndot on" aria-hidden="true"><span></span></span> Vadi označene (${n})`};
    upd();document.addEventListener('nevem',upd);gm.onclick=()=>{document.removeEventListener('nevem',upd);play(TM.map(t=>t[0]),null,C.filter(c=>nevem('card:'+c.id)))};
    $('#go').addEventListener('click',()=>document.removeEventListener('nevem',upd));
    $('#go').focus();
  }
  function play(s,again,only,sv){
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    const deck=sv?sv.deck:again?again.map(d=>({...d,res:null,cur:null})):only?only.map(c=>({c,...c.gen({pick}),res:null})):shuffle(C.map((c,i)=>i).filter(i=>s.includes(C[i].tema)&&polaDa(C[i].id))).slice(0,igraN()||C.length).sort((a,b)=>a-b).map(i=>({c:C[i],...C[i].gen({pick}),res:null}));
    let k=sv?sv.k:0;if(sv&&sv.cur&&!deck[k].cur)deck[k].cur=sv.cur; // starejši zapis: stanje samo za trenutno kartico
    const nasl=()=>naslK(k,deck.length,i=>deck[i].res!==null);if(sv)again=sv.again;else if(only)again=true; // samo označene ali zgrešene: ne šteje za najboljši izid
    delo({ime:'igro',start,shr:'Shranjena je, nadaljuješ jo z gumbom »Nadaljuj igro«.'});
    const ura=Ura({D:sv&&sv.D,mali:j=>deck[j]&&deck[j].cas&&deck[j].cas.rek?'nov rekord':(b=>b?'rekord '+uraF(b):'')(deck[j]?casNaj('k:'+deck[j].c.id):0)}),merim=()=>deck[k].res===null?ura.del(k):ura.stoj();
    const keep=()=>gameSave({s,k,again:!!again,deck:deck.map(d=>({id:d.c.id,dev:d.dev,req:d.req,steps:d.steps,pok:d.pok,res:d.res,b:d.b,cas:d.cas,cur:d.cur})),D:ura.D});
    main.innerHTML=`<section class="band scen-wrap xwork igk"><div class="scol"><div class="shead"><h1>Topologija</h1><button type="button" class="ghost" id="ktc" aria-pressed="false">Vsa topologija</button><button type="button" class="ghost" id="ktb">⛶ Celozaslonsko</button>${ptxGumb(ptx27())}</div>
      <div class="sscroll" id="ktopo"></div><p class="note" id="ktl"></p><details class="ref"><summary>Plan naslovov</summary>${planHtml()}</details></div>
      <div class="sright"><div class="gtop">${crtice(deck.length,i=>deck[i].c.title+' – '+deck[i].dev)}<span id="ura"></span><button type="button" class="ghost" id="quit">Končaj</button></div><article class="kar" id="kar"></article></div></section>`;
    // topologija ob kartici: naprava kartice s sosedami (pregled.js), na gumb vsa
    const ukazi=d=>d.steps.map(x=>ansOf(x)),topo=()=>{const d=deck[Math.min(k,deck.length-1)],c=store.get('igra-topo',false),t=PREGLED.kartSlika(d.dev,ukazi(d),c),b=$('#ktc');$('#ktopo').innerHTML=t.svg;b.textContent=c?'Samo okolica':'Vsa topologija';b.setAttribute('aria-pressed',c);
      $('#ktl').innerHTML=`Rdeče: naprava te kartice.${t.plast?` Obarvano: ${esc(t.plast)}.`:''}${t.tu?' Črtkano: tuneli.':''}`};
    $('#ktc').onclick=()=>{store.set('igra-topo',!store.get('igra-topo',false));topo()};
    const big=$('#topobig');$('#ktb').onclick=()=>{const d=deck[Math.min(k,deck.length-1)];$('#tbbody').innerHTML=PREGLED.kartSlika(d.dev,ukazi(d),true).svg;big.showModal()};$('#tbclose').onclick=()=>big.close();big.onclick=e=>{if(e.target===big)big.close()};
    xwSee(main.querySelector('.xwork'));uraV('#ura',ura);
    const niz=Niz($('#kar')),nazaj=()=>{k--;ura.del(k);if(!niz.ima(k))return card();dots();topo();niz.odpri(k).nazaj()}; // po osvežitvi strani prejšnje kartice ni več v spominu: odpre se iz shranjenega stanja
    $('#quit').onclick=summary;crtKlik(main,i=>{k=i;card()});
    const dots=()=>main.querySelectorAll('.dots i').forEach((d,i)=>{d.className=i===k?'cur':deck[i].res===null?'':deck[i].b?razB(deck[i].b):deck[i].res?'ok':'help'});
    function card(){
      if(k>=deck.length)return summary();
      merim();keep();dots();topo();if(niz.ima(k))return niz.odpri(k).focus();const d=deck[k],tn=TM.find(t=>t[0]===d.c.tema)[1];
      $('#kar').innerHTML=`<div class="khead"><span class="kdev">${esc(d.dev)}</span><span class="ktema">${esc(tn)}</span>${znP(d.c.id)}<span class="knum">${k+1} / ${deck.length}</span>${ndot('card:'+d.c.id,'ne znam')}</div>
       <h2>${esc(d.c.title)}</h2>${navKart(d.req,d.steps)}${kratBox(d.c.title+(oblika()==='brez'?'':' '+d.req))}<div id="ktr"></div>`;
      const tr=Trainer($('#ktr'),{steps:d.steps.map(st=>({step:st,mode:'ios'})),unit:'Ukaz',free:true,pok:d.pok,cur:d.cur,back:k?nazaj:null,onSave:c=>{d.cur=c;keep()},nextLabel:()=>nasl()<deck.length?'Naslednja kartica':'Rezultat',
        doneHtml:(ok,n)=>ok===n?'✓ Kartica rešena brez napak in pomoči.':`Kartica rešena, ${n-ok} od ${n} ukazov z napako ali pomočjo (?, namig, rešitev).`,
        onDone:(ok,n,_,B)=>{ura.stoj();if(d.res===null){d.res=ok===n;d.b=B;d.cas=casShrani('k:'+d.c.id,Math.round(ura.s(k)),B);ura.ris()}keep();dots()},next:()=>{k=nasl();card()}});niz.shrani(k,tr);tr.focus();
    }
    function summary(){
      gameSave(null);DELO=null;ura.stoj();const C=deck.filter(d=>d.res!==null),cv=C.reduce((a,d)=>a+(d.cas?d.cas.x:0),0);
      const ok=deck.filter(d=>d.res).length;
      if(deck.every(d=>d.res!==null))dnevDejavnost('Igra s karticami');
      if(deck.every(d=>d.res!==null)&&!again)igraBestSet(deck.length,ok);
      const miss=deck.filter(d=>d.res!==true);
      main.innerHTML=`<section class="band narrow"><h1>${ok} / ${deck.length} brez napak</h1>${cv?`<p class="note">Čas: ${uraF(cv)}${C.length>1?` · povprečno ${uraF(cv/C.length)} na kartico`:''}</p>`:''}
       ${razHtml(deck.map(d=>({ime:d.c.title,op:d.dev+(d.cas?' · '+casIzid(d.cas):''),B:d.b||razPrazen(d.steps),pik:ndot('card:'+d.c.id)})))}${C.length?dokKart(deck):''}
       <p class="lnav wrap"><button type="button" class="btn" id="again">Nova igra</button>${miss.length?'<button type="button" class="ghost" id="retry">Ponovi zgrešene</button>':''}<button type="button" class="ghost" id="back">Izberi teme</button></p></section>`;
      $('#again').onclick=()=>play(s);$('#back').onclick=start;
      const r=$('#retry');if(r)r.onclick=()=>play(s,miss);
      $('#again').focus();
    }
    card();
  }
  function nadaljuj(sv){play((sv.s||[]).flatMap(x=>x==='dod'?TM.map(t=>t[0]).filter(jeDodT):[x]),null,null,sv)}
  const sv=gameLoad();if(sv)nadaljuj(sv);else start();
}

/* ---------- scenariji: naključna topologija za eno temo ---------- */
function icon2(t){
  if(t==='pc')return`<rect x="-17" y="-15" width="34" height="23" rx="3" class="dv"/><path d="M-7 13h14M0 8v5" class="ln2"/>`;
  if(t==='srv')return`<rect x="-14" y="-20" width="28" height="40" rx="3" class="dv"/><path d="M-7 4h14M-7 9h14M-7 14h14" class="ar"/>`;
  if(t==='cloud')return`<path d="M-24 10a10 10 0 0 1 2-19a13 13 0 0 1 24-5a11 11 0 0 1 20 9a8 8 0 0 1-2 15z" class="dv cl"/>`;
  return icon(t);
}
// številka AS (BGP) je izrazita značka, da se na sliki takoj vidi
const asZn=(cx,y,t)=>{const w=t.length*8.7+14;return`<rect x="${(cx-w/2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="21" rx="6" class="asp"/><text x="${cx.toFixed(1)}" y="${y+15.5}" class="ast" text-anchor="middle">${esc(t)}</text>`},jeAS=t=>/^AS \d+$/.test(t);
// dodatne vrstice naprave (Lo0, vloga, AS …): mesto vsake vrstice glede na napravo; y = vrh vrstice, h = višina
function subVrste(d){const y0=d.t==='r'?38:d.t==='pc'?26:d.t==='cloud'?28:36,S=(d.sub||[]).map(t=>({t,as:jeAS(t),h:jeAS(t)?24:14})),H=S.reduce((a,x)=>a+x.h,0),p=d.subPos||'b',st=p==='r'?1:p==='l'?-1:0;
  let y=p==='t'?-27-H:st?-H/2:y0+4;S.forEach(x=>{x.y=y;y+=x.h;x.w=x.as?x.t.length*8.7+14:x.t.length*7.3+4;x.cx=st*((x.as?35:30)+x.w/2);x.st=st});return S}
// izseki topologije 2027 (T.t27) in skice z T.razp: veliko oblik, zato vsaka oznaka povezave sama poišče prosto mesto ob svoji črti – čim bližje svoji napravi (vmesnik)
// ali sredini (omrežje), brez prekrivanja z ikonami, črtami in drugimi oznakami. Širine besedil so ocenjene navzgor.
function razpOznake(T){
  const N=Object.fromEntries(T.nodes.map(n=>[n.id,n])),box=(cx,cy,w,h)=>({x:cx-w/2,y:cy-h/2,w,h}),I=[],C=[],O=[];
  T.nodes.forEach(d=>{const y0=d.t==='r'?38:d.t==='pc'?26:d.t==='cloud'?28:36;I.push(box(d.x,d.y,d.t==='cloud'?56:d.t==='r'?48:44,d.t==='cloud'?42:d.t==='r'?48:44),box(d.x,d.y+y0-4.5,d.id.length*8.9+4,17));
    subVrste(d).forEach(x=>I.push(box(d.x+x.cx,d.y+x.y+x.h/2,x.w,x.h+2)))});
  I.push(...(T.ovire||[]));(T.zones||[]).forEach(z=>z.label&&I.push({x:z.x+6,y:z.y+5,w:z.label.length*8.7+16,h:22})); // imena okvirjev
  T.links.forEach((L,q)=>{const A=N[L.a],B=N[L.b],n=L.n||1,v=Math.abs(B.x-A.x)<Math.abs(B.y-A.y);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*6;C.push([A.x+(v?o:0),A.y+(v?0:o),B.x+(v?o:0),B.y+(v?0:o),q])}});
  const pre=(a,b,m)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)+m)*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)+m);
  const seka=(c,b)=>{let s=0,e=1;const dx=c[2]-c[0],dy=c[3]-c[1];for(const[p,q]of[[-dx,c[0]-b.x+1],[dx,b.x+b.w+1-c[0]],[-dy,c[1]-b.y+1],[dy,b.y+b.h+1-c[1]]]){if(!p){if(q<0)return false}else if(p<0)s=Math.max(s,q/p);else e=Math.min(e,q/p);if(s>e)return false}return true};
  // razdalja med okvirjem oznake in črto: oznaka naj bo na strani, kjer ni druge povezave, da se vidi, čigava je
  const raz=(b,c)=>{if(seka(c,b))return 0;const dx=c[2]-c[0],dy=c[3]-c[1],l2=dx*dx+dy*dy||1,kot=(x,y)=>{const t=Math.max(0,Math.min(1,((x-c[0])*dx+(y-c[1])*dy)/l2));return Math.hypot(x-c[0]-t*dx,y-c[1]-t*dy)},kon=(x,y)=>Math.hypot(Math.max(b.x-x,0,x-b.x-b.w),Math.max(b.y-y,0,y-b.y-b.h));
    return Math.min(kot(b.x,b.y),kot(b.x+b.w,b.y),kot(b.x,b.y+b.h),kot(b.x+b.w,b.y+b.h),kon(c[0],c[1]),kon(c[2],c[3]))};
  T.links.forEach((L,q)=>{const n=L.n||1,mo=(n-1)*3;[['la',N[L.a],N[L.b],'el'],['lb',N[L.b],N[L.a],'el'],['mid',N[L.a],N[L.b],'ml'],...(n>1?[['n',N[L.a],N[L.b],'pol']]:[]),...(L.st?[['st',N[L.a],N[L.b],'ast']]:[])].forEach(([k,P,Q,c])=>{const t=k==='n'?n+'×':L[k];if(!t)return;
    const l=Math.hypot(Q.x-P.x,Q.y-P.y)||1,ux=(Q.x-P.x)/l,uy=(Q.y-P.y)/l,w=t.length*(c==='el'?7.5:7.3)+4,h=17,K=[],sr=c!=='el',od=(Math.abs(uy)*w+Math.abs(ux)*h)/2+mo+2;
    for(let d=sr?l*0.22:24;d<=(sr?l*0.78:l*0.62);d+=5)[1,-1].forEach(z=>K.push({b:box(P.x+ux*d-uy*z*od,P.y+uy*d+ux*z*od,w,h),c:sr?Math.abs(d-l/2)*0.5+(k==='n'?(z<0?0:6):z>0?0:6):d*0.7+((z>0)===(ux>0)?4:0)}));
    K.forEach(x=>{x.c+=I.reduce((a,i)=>{const v=pre(x.b,i,1);return v?a+v*3+150:a},0)+C.filter(y=>seka(y,x.b)).length*400+C.filter(y=>y[4]!==q&&seka(y,{x:x.b.x-7,y:x.b.y-6,w:x.b.w+14,h:x.b.h+12})).length*45+(x.b.x<2||x.b.y<2||x.b.x+x.b.w>T.w-2||x.b.y+x.b.h>T.h-2?3000:0);if(k!=='n'){const z=sr?18:32,g=C.reduce((m,y)=>y[4]===q||Math.max(y[0],y[2])<x.b.x-z||Math.min(y[0],y[2])>x.b.x+x.b.w+z||Math.max(y[1],y[3])<x.b.y-z||Math.min(y[1],y[3])>x.b.y+x.b.h+z?m:Math.min(m,raz(x.b,y)),z);x.c+=(z-g)*(sr?1.5:4)}});O.push({t,c,q,K,i:null})})});
  for(let r=0;r<4;r++)O.forEach(o=>{let m=1/0,z=0;o.K.forEach((x,i)=>{let c=x.c;if(c<m)for(const p of O)if(p!==o&&p.i!==null){const y=p.K[p.i].b,a=pre(x.b,y,2);if(a)c+=200+a*3;else if(p.q!==o.q&&pre(x.b,y,9))c+=25}if(c<m){m=c;z=i}});o.i=z});
  return O.map(o=>{const b=o.K[o.i].b;return`<text x="${(b.x+b.w/2).toFixed(1)}" y="${(b.y+13).toFixed(1)}" class="${o.c}" data-l="${o.q}"${o.c==='ast'?` data-st="${o.q}"`:''} text-anchor="middle">${o.c==='ast'?'':esc(o.t)}</text>`}).join('');
}
function scenSVG(T){
  const N=Object.fromEntries(T.nodes.map(n=>[n.id,n]));
  let s=`<svg viewBox="0 0 ${T.w} ${T.h}" class="topo scen" style="--sw:${T.w}px" role="img" aria-label="Topologija scenarija">`;
  (T.zones||[]).forEach(z=>{s+=`<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" class="loc"/>${jeAS(z.label)?asZn(z.x+16+z.label.length*4.35,z.y+7,z.label):`<text x="${z.x+10}" y="${z.y+18}" class="zl">${esc(z.label)}</text>`}`});
  // oznaka ob črti: odmik pravokotno na povezavo, poravnava glede na smer odmika
  const lbl=(x,y,px,py,t,c)=>{if(!t)return'';let a='middle';
    if(Math.abs(px)>=0.3){a=px>0?'start':'end';x+=px*7;y+=4+py*7}else y+=py>0?13:-5;
    return`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}" text-anchor="${a}">${esc(t)}</text>`};
  let L2='';
  T.links.forEach(L=>{const A=N[L.a],B=N[L.b],n=L.n||1,dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
    const vert=Math.abs(dx)<Math.abs(dy);
    for(let i=0;i<n;i++){const off=(i-(n-1)/2)*6;s+=`<line x1="${A.x+(vert?off:0)}" y1="${A.y+(vert?0:off)}" x2="${B.x+(vert?off:0)}" y2="${B.y+(vert?0:off)}" class="${L.w?'lw':'ln'}${L.dash?' ld':''}"/>`}
    // stran za oznake: povezave proti desni/dol imajo oznake vmesnikov levo/zgoraj, omrežje na drugi strani
    let px=-uy,py=ux;if(px<-0.01||(Math.abs(px)<0.01&&py<0)){px=-px;py=-py}
    // povezave navzdol desno imajo oznake vmesnikov zgoraj desno (stran od sosednjih povezav)
    const side=L.side||(ux>0.2&&uy>0.3?-1:1),d=Math.min(70,len*0.34),mo=(n>1?(n-1)*3+4:0);
    if(Math.abs(px)<0.3){ // vodoravna povezava: oznaki vmesnikov tik ob napravah, besedilo proti sredini
      const dy=-py*side>0?17+mo:-7-mo,at=(N,k,t)=>{const r=N.t==='cloud'?36:28;return t?`<text x="${(N.x+k*ux*r).toFixed(1)}" y="${(N.y+k*uy*r+dy).toFixed(1)}" class="el" text-anchor="${k*ux>=0?'start':'end'}">${esc(t)}</text>`:''};
      L2+=at(A,1,L.la)+at(B,-1,L.lb);
    }else L2+=lbl(A.x+ux*d,A.y+uy*d,-px*side,-py*side,L.la,'el')+lbl(B.x-ux*d,B.y-uy*d,-px*side,-py*side,L.lb,'el');
    // oznaka omrežja je privzeto na nasprotni strani kot oznake vmesnikov; ms (±1) jo lahko postavi drugam
    const ms=L.ms||side;L2+=lbl((A.x+B.x)/2+px*mo*ms,(A.y+B.y)/2+py*mo*ms,px*ms,py*ms,L.mid,'ml');
    if(n>1)L2+=`<text x="${(A.x+B.x)/2}" y="${(A.y+B.y)/2-(vert?0:mo+4)}" class="pol" ${vert?`dx="${-mo-6}" text-anchor="end"`:''}>${n}×</text>`});
  // dodatne vrstice (Lo0, vloga …): pod imenom (b), nad ikono (t), desno (r) ali levo (l) – tja, kjer ni povezav
  T.nodes.forEach(d=>{const y0=d.t==='r'?38:d.t==='pc'?26:d.t==='cloud'?28:36;
    const sub=subVrste(d).map(x=>x.as?asZn(x.cx,x.y+1.5,x.t):`<text x="${30*x.st}" y="${x.y+11}" class="ds" text-anchor="${x.st>0?'start':x.st<0?'end':'middle'}">${esc(x.t)}</text>`).join('');
    s+=`<g class="sdev" data-sim="${esc(d.id)}" transform="translate(${d.x},${d.y})">${icon2(d.t)}<text y="${y0}" class="dl">${esc(d.id)}</text>${sub}</g>`});
  return s+(T.t27||T.razp?razpOznake(T):L2)+'</svg>';
}
// območja protokolov na sliki (vodeno): črtkana obroba okoli povezav (elipsa) ali naprave (krog), kjer protokol teče, z imenom na povezavi
// R = izbor iz mrObmocja (z barvo b); vsak klic nariše na novo
function obmRisi(svg,T,R){
  svg.querySelectorAll('.obms').forEach(e=>e.remove());if(!R.length)return;
  const N=Object.fromEntries(T.nodes.map(n=>[n.id,n])),C=[];let s='';
  R.forEach((r,q)=>{const S=r.L.map(i=>T.links[i]).map(L=>[N[L.a],N[L.b]]),dot=new Set([...r.N,...r.L.flatMap(i=>[T.links[i].a,T.links[i].b])]),k=C.filter(d=>[...d].some(x=>dot.has(x))).length,w=27+Math.min(k,4)*6;C.push(dot);
    // obroba vsake povezave je zakrita tam, kjer jo prekrije druga povezava istega območja: ostane skupen obris
    const seg=(a,b,x)=>`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke-linecap="round" stroke-width="${2*w}" ${x}/>`;
    s+=`<g class="obm" data-o="${r.i}" style="--c:var(--ob${r.b})"><g class="obp">${S.map(([a,b])=>seg(a,b,'')).join('')}${r.N.map(d=>`<circle cx="${N[d].x}" cy="${N[d].y}" r="${w}"/>`).join('')}</g>`;
    S.forEach(([a,b],i)=>{const l=Math.hypot(b.x-a.x,b.y-a.y),u=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,id=`obm${q}-${i}`;
      s+=`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${T.w}" height="${T.h}"><rect width="${T.w}" height="${T.h}" fill="#fff"/>${S.filter((_,j)=>j!==i).map(([c,d])=>seg(c,d,'stroke="#000"')).join('')}</mask><g mask="url(#${id})"><rect class="obo" x="${-w}" y="${-w}" width="${(l+2*w).toFixed(1)}" height="${2*w}" rx="${w}" transform="translate(${a.x},${a.y}) rotate(${u.toFixed(2)})"/></g>`});
    r.N.forEach(d=>{s+=`<circle class="obo" cx="${N[d].x}" cy="${N[d].y}" r="${w}"/>`});s+='</g>'});
  svg.insertAdjacentHTML('afterbegin',`<g class="obms">${s}</g>`);
  // imena (razen kjer jih povezava že ima, npr. trunk): na povezavi (pri več povezavah na največ treh) ali ob napravi, kjer ne prekrijejo drugih oznak
  svg.insertAdjacentHTML('beforeend','<g class="obms obt"></g>');const G=svg.lastElementChild,kr=[...svg.querySelectorAll('text')].filter(t=>!t.closest('.obt')).map(t=>{const b=t.getBBox(),g=t.closest('.sdev'),n=g&&N[g.dataset.sim];return{x:b.x+(n?n.x:0),y:b.y+(n?n.y:0),w:b.width,h:b.height}}).concat(T.nodes.map(n=>({x:n.x-24,y:n.y-24,w:48,h:48})));
  const prek=(b)=>kr.reduce((v,k)=>v+Math.max(0,Math.min(b.x+b.w,k.x+k.w)-Math.max(b.x,k.x)+4)*Math.max(0,Math.min(b.y+b.h,k.y+k.h)-Math.max(b.y,k.y)+1),0)+(b.x<2||b.y<2||b.x+b.w>T.w-2||b.y+b.h>T.h-2?1e5:0);
  R.forEach(r=>{const kje=r.L.filter(i=>!(T.links[i].mid||'').toLowerCase().includes(r.ime.toLowerCase().slice(0,-1))).slice(0,r.L.length>3?1:3).map(i=>{const L=T.links[i],a=N[L.a],b=N[L.b],P=[];[.5,.42,.58,.34,.66,.28,.72].forEach((t,i)=>[0,16,-16,30,-30,44,-44].forEach((o,j)=>P.push([a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+o,i*2+j*6])));return P}).concat(r.N.map(d=>{const n=N[d],P=[];[[0,-40],[0,-52],[64,-26],[-64,-26],[70,0],[-70,0],[64,28],[-64,28],[0,56],[0,68],[90,-40],[-90,-40],[0,-68],[0,-82],[0,82],[0,96],[88,14],[-88,14],[88,-14],[-88,-14],[95,44],[-95,44],[100,60],[-100,60],[100,-60],[-100,-60]].forEach(([x,y],i)=>P.push([n.x+x,n.y+y,i*3]));return P}));
    kje.forEach(P=>{G.insertAdjacentHTML('beforeend',`<text class="obn" data-o="${r.i}" style="--c:var(--ob${r.b})" text-anchor="middle">${esc(r.ime)}</text>`);const t=G.lastElementChild,w=t.getBBox().width;let best=null;
      P.forEach(([x,y,c])=>{const b={x:x-w/2,y:y-8,w,h:16},v=prek(b)*3+c;if(!best||v<best.v)best={v,x,y,b}});t.setAttribute('x',best.x.toFixed(1));t.setAttribute('y',(best.y+4.5).toFixed(1));kr.push(best.b)})});
}
// besedilo »kje«: povezave A ↔ B ali naprave
const obmKje=(T,r)=>{const L=r.L.map(i=>T.links[i].a+' ↔ '+T.links[i].b).concat(r.N);return L.slice(0,4).join(', ')+(L.length>4?` in še ${L.length-4}`:'')};
// konfiguracija naprave iz korakov: zamik po načinu poziva
function cfgText(steps){
  // ukazi, ki odprejo nov način na prvem nivoju (interface, vlan, router …), so vedno na levem robu, tudi če so vtipkani iz drugega načina
  const top=/^(interface|vlan \d|router |ipv6 router |line |ip access-list|ip dhcp pool|key chain|crypto |spanning-tree mst configuration|template )/i;
  return steps.filter(s=>!/^do |^show |^end$/i.test(ansOf(s))&&(/\(config/.test(s[0])||EX_EXEC.test(ansOf(s)))).map(s=>{if(!/\(/.test(s[0]))return SHRANI.test(ansOf(s))?'end\n'+ansOf(s):'! privilegirani način: '+ansOf(s);const m=s[0].match(/\(config-?([^)]*)\)#/),k=m?m[1]:'',a=ansOf(s);
    if(top.test(a))return a;
    const deep=/^(keychain-key|router-af-interface|router-af-topology|ikev2-keyring-peer)$/.test(k);return(k?(deep?'  ':' '):'')+a}).join('\n');
}
/* ---------- izpit: terminal brez korakov ---------- */
// opts: {dev, t (vrsta naprave), steps, onDone(res), next, nextLabel, brezSt = ne pove, da je vpisano vse (naprava se konča z gumbom »Končaj napravo«)}; točka navodil še: M (model cele naprave), need (Set zahtevanih ukazov), named (naprava že ima ime), pid(it) → točka
function Exam(host,opts){
  const SS=opts.steps,M=opts.M||examModel(SS),need=opts.need||null,Q=need?[...need]:M.items,N=Q.length,dev=opts.dev;
  const st={lvl:'exec',path:'',done:new Set(),need,err:0,help:0,w:0,h:false,sol:0,nap:new Map(),pom:new Map(),res:new Set(),zad:null,tema:null,name:opts.named?dev:opts.t==='r'?'Router':'Switch',end:false},nv=new Map(); // nv = zadnji napačni vnos ukaza (Ponovi)
  if(!M.adr&&typeof mrIzM!=='undefined'){M.adr=mrAdr(dev,M,opts.t!=='r',{mreza:opts.mreza&&(()=>opts.mreza(mrIzM(M)))});M.strogo=!opts.mreza}
  // shranjevanje je opravljeno, ko je shranjeno vse; vsaka poznejša sprememba ga razveljavi
  const shr=Q.find(jeShr),jeVse=()=>!odv.caka()&&Q.every(it=>it===shr||st.done.has(it)),neshr=()=>{st.shr=false;if(shr&&st.done.delete(shr)&&!opts.brezSt)return zakajHtml('Shrani znova.','Konfiguracija se je po shranjevanju spremenila.');return''};
  const nd=()=>need?Q.filter(it=>st.done.has(it)).length:st.done.size,TRd=TemeRed(M,SS,opts.nal),ost=()=>Q.filter(it=>!st.done.has(it)),sol=need?needSteps(M,need):SS;
  const rhint=()=>rHintOf(st.path.split('>')[0]);
  const prompt=()=>st.lvl==='exec'?st.name+'#':!st.path?st.name+'(config)#':(M.child[st.path]||dev+'(config)#').replace(/^[^(#]+/,st.name);
  host.innerHTML=`<div class="tr">
   <div class="trtop"><span class="cnt"></span><div class="bar"><i></i></div></div>
   <div class="tbtns">
    ${NAZAJ}
    <button type="button" class="ghost" data-a="hint" title="Namig za ukaz, ki ga vpisuješ ali si ga nazadnje vpisal narobe">Namig</button>
    <button type="button" class="ghost" data-a="show" title="Rešitev samo za ukaz, ki ga vpisuješ ali si ga nazadnje vpisal narobe">Rešitev</button>
    <span class="tsep"></span>
    <button type="button" class="ghost" data-a="how">Kako deluje?</button>
    ${opts.cfg?'<button type="button" class="ghost" data-a="cel" title="Prilepi ali napiši celo konfiguracijo naprave naenkrat">Cel config</button>':''}
    <button type="button" class="ghost" data-a="give">${need?'Predaj se':'Končaj napravo'}</button></div>
   <div class="cfgp" hidden></div>
   <div class="term" tabindex="-1"><div class="hist"></div>
    <div class="line"><span class="pr"></span><div class="fld"><div class="ov" aria-hidden="true"></div>
     <input class="inp" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vnesi ukaz"></div></div>
    ${ODV_VRSTA}<div class="nam" aria-live="polite" hidden></div><div class="msg" aria-live="polite"></div></div>
   <p class="keys">Ukazi v poljubnem vrstnem redu, kot na pravi napravi · Enter · ${tabGumb()} · ? možnosti · napake in pomoč se štejejo</p>
   <details class="ref xsol" hidden><summary>Rešitev – konfiguracija ${esc(dev)}</summary><pre><code>${esc(cfgText(sol))}</code></pre></details></div>`;
  const inp=$('.inp',host),ov=$('.ov',host),msg=$('.msg',host),hist=$('.hist',host),term=$('.term',host);
  // črta napredka po temah: vsaka se polni posebej, ne glede na vrstni red
  const ODS=!need&&opts.nal?odsNaprave(M,SS,opts.nal,dev):[];if(ODS.length>1){const t=$('.trtop',host);t.classList.add('sektm');$('.bar',t).outerHTML=`<div class="seks">${ODS.map(o=>`<div class="sek" style="flex-grow:${o.L.length}"><div class="skl"><span>${esc(o.k)}</span></div><div class="sbar"><i></i></div></div>`).join('')}</div>`}
  const odsRis=()=>host.querySelectorAll('.sektm .sek').forEach((e,j)=>{const o=ODS[j],D=o.L.filter(it=>st.done.has(it)),c=x=>D.filter(it=>(bar.get(it)||['g'])[0]===x).length,n=D.length,w=$('i',e);w.style.width=n/o.L.length*100+'%';w.style.setProperty('--g',c('g')/(n||1)*100+'%');w.style.setProperty('--y',(n-c('r'))/(n||1)*100+'%');
    e.classList.toggle('ok',n===o.L.length);e.classList.toggle('on',!!st.zadIt&&o.L.includes(st.zadIt));e.title=`${o.k}: ${n} / ${o.L.length}`});
  const foc=termFit(host,inp,hist),nam=NamVrsta(host,it=>st.end||(it==='odv'?!odv.velja():st.done.has(it)));
  const odv=Odvec(host,e=>nacPot(M,e.x.join('>'))),odQ=raw=>({raw,poziv:prompt(),hint:rhint(),pot:st.path,items:M.items,ima:it=>st.done.has(it),baza:M.adr?M.adr().L:[]});
  let judged=null;const U=[],prv=new Set(),bar=new Map(); // bar = barva ukaza v rezultatu (prvi rezultat velja), U = stanje pred vsakim sprejetim ukazom (»Nazaj«), prv = razveljavljeni ukazi (statistika jih že ima)
  function upd(){nam.preveri();$('[data-a="nazaj"]',host).disabled=!U.length&&!opts.back;$('.cnt',host).textContent=need?`${dev}: opravljeno ${Math.round(100*nd()/N)} %`:`${dev}: ${nd()} / ${N} ukazov`;if(ODS.length>1)odsRis();else $('.bar i',host).style.width=(nd()/N*100)+'%';$('.line .pr',host).textContent=prompt()}
  function paint(){const raw=inp.value,bad=judged===raw&&raw;ov.innerHTML=(bad?`<span class="r">${esc(raw)}</span>`:esc(raw))+' ';ov.scrollLeft=inp.scrollLeft;$('.fld',host).className='fld'+(bad?' isbad':'')}
  function line(cls,pr,text,note,i){const d=document.createElement('div');d.className='hl '+cls;d.innerHTML=`<span class="pr">${esc(pr)}</span> <span>${esc(text)}</span>${note?` <em>${esc(note)}</em>`:''}${i!==undefined?ndot('cmd:'+cmdKey(SS,i,'ios')):''}`;hist.appendChild(d);while(hist.children.length>400)hist.firstChild.remove();hist.scrollTop=hist.scrollHeight;return d}
  // napačen ukaz: če se začetek ujema z zahtevanim ukazom tega načina, povej, pri kateri besedi se konča (pričakovane ne izda)
  function exBad(raw,uc){let b=null;M.items.forEach(it=>{if(st.done.has(it)||it.ctx!==st.path)return;const r=evaluate(raw,it.c,true);if((r.state==='bad'&&r.fail>0||r.state==='short')&&(!b||r.score>b.score))b=r});
    if(!b)return uc&&uc.k==='da'?'Naprava ukaz pozna, naloga pa ga tu ne zahteva.':'Napačen ukaz ali ga naloga ne zahteva.';if(b.state==='short')return'Ukaz ni dokončan.';const x=b.T[b.fail];return`Napačen ukaz – napaka pri »${raw.slice(x.a,x.b)}«${b.cs?', velike in male črke štejejo':''}.`}
  // od drugega napačnega Entra zapored se namig pokaže sam, vsak naslednji pove naslednjega (zahteva uporabnika); šteje kot pomoč
  function submit(){if(!inp.value.trim())return;const x=st.err;oddaj();if(st.err===x)st.nz=0;else if((st.nz=(st.nz||0)+1)>1&&!st.lep&&!st.end&&!host.closest('.brezpom'))hint()}
  function oddaj(){
    if(JE_SHOW.test(inp.value)){const raw=inp.value,ima=it=>st.done.has(it)||!!(opts.ima&&opts.ima(it)),e=stanjeShow(raw,dev,M,ima,opts.t!=='r',{dod:odv.na(),mreza:opts.mreza&&(()=>opts.mreza(mrIzM(M,ima).concat(odv.na())))});
      if(e.k==='out'){showHist(hist,prompt(),raw,e);inp.value='';judged=null;paint();term.classList.remove('err');msg.innerHTML=st.gumbi||''}else msg.innerHTML=`<span class="${e.k==='na'?'h':'r'}">${esc(e.t)}</span>${st.gumbi||''}`;return}
    // končana naprava ostane dostopna (izpisi, ping, premikanje po načinih), ocena pa se ne spremeni
    if(st.end){const raw=inp.value,pr=prompt(),z={...st,done:new Set(st.done)},r=examInput(M,z,raw);if(r.k==='empty')return;
      if(r.k==='bad'||r.k==='ok'&&!st.done.has(r.it)){judged=raw;paint();msg.innerHTML='<span class="h">Naprava je končana: tu lahko še pogledaš izpise (show, ping), nastavitev pa ne spreminjaš več.</span>'+st.gumbi;return}
      st.lvl=z.lvl;st.path=z.path;judged=null;msg.innerHTML=st.gumbi;line('qm',pr,raw);odziv(hist,raw,()=>({}),dev);inp.value='';paint();$('.line .pr',host).textContent=prompt();return}
    const pr=prompt(),raw=inp.value,u={lvl:st.lvl,path:st.path,name:st.name,tema:st.tema,alt:st.alt,shr:st.shr,od:odv.L(),done:new Set(st.done)};let r=examInput(M,st,raw);if(r.k==='empty')return;
    if(shr&&r.it===shr){st.shr=true;if(!jeVse()){st.done.delete(shr);r={k:'neutral',shr:1,opomba:opts.brezSt?'':SHR_SE}}}
    if(r.k==='bad'&&odv.L().length&&st.lvl==='config'){const b=odvBrisi(odv.L(),odQ(raw));
      if(b&&b.L){odv.daj(b.L);if(!b.x.length)st.path='';U.push(u);u.n=line('qm',pr,raw,'✓ odstranjeno');inp.value='';judged=null;msg.innerHTML=neshr();term.classList.remove('err');paint();upd();return konec()}
      if(b){judged=raw;paint();msg.innerHTML=odvTuj(odv.pod,b.tuj);return}}
    if(r.k==='bad'){judged=raw;paint();st.err++;const t=r.why==='pot'?r.cilj:r.why==='ctx'&&!st.done.has(r.it)?r.it:cilj(raw);if(t){st.nap.set(t,(st.nap.get(t)||0)+1);nv.set(t,raw)}else{st.w++;nv.set(0,raw)}st.zad={raw:r.why==='pot'?'':raw,it:t};const uc=r.why?null:UCINEK.oceni(raw,pr,rhint(),t?ansOf(t.s):null,ipNap(M));term.classList.remove('err');void term.offsetWidth;term.classList.add('err');
      msg.innerHTML=`<span class="r">${r.why==='exec'?'% Najprej odpri konfiguracijski način.':r.why==='ctx'?`% Ukaz je pravilen, a spada ${r.it.ctx==='#'?'v privilegirani način':r.it.ctx?`pod ${esc(nacPot(M,r.it.ctx))}`:'v globalni konfiguracijski način'}.`:r.why==='pot'?'% Ukaz ne ustreza nalogi.':'% '+exBad(raw,uc)}</span>${r.why==='pot'?zakajHtml('Zakaj:',r.zakaj):UCINEK.html(uc)}`;
      if(!st.lep&&st.lvl==='config'&&r.why!=='exec'){const n=odvNov(odQ(raw));if(n){neshr();odv.dodaj(n);if(n.t)msg.insertAdjacentHTML('beforeend',odvTiho)}}return}
    if(r.k!=='nav'&&u.lvl==='config'){const s=UCINEK.polno(raw,pr,rHintOf(u.path.split('>')[0]));odv.po(r.it&&r.it.ctx!=='#'?odvIt({...r.it,s:[0,0,s.c]}):{c:s.c,x:s.g||!u.path?[]:u.path.split('>')});(r.its||[]).forEach(it=>odv.po(odvIt(it)))}
    const sz=u.lvl==='config'&&(r.k==='ok'&&r.it!==shr||r.k==='neutral'&&!r.shr&&!/^\s*do /i.test(raw))?neshr():'';
    msg.innerHTML=(r.opomba?zakajHtml(r.cilj?'Dela, a še ne šteje.':'Sprejeto.',r.opomba):'')+sz;judged=null;term.classList.remove('err');U.push(u);if(r.cilj)st.zad={raw:'',it:r.cilj};
    if(r.it){if(!st.zadIt||!/^interface /i.test(ansOf(r.it.s)))st.zadIt=r.it;st.tema=TRd.po(r.it,st.tema,ost());if(st.zad&&st.zad.it&&!TRd.je(st.zad.it,st.tema))st.zad=null}
    if(r.k==='ok'&&need&&!need.has(r.it)){const p=opts.pid(r.it);u.n=line('qm',pr,raw,p?`sprejeto – to je del točke ${p}`:'',r.it.i);if(/^hostname /i.test(ansOf(r.it.s)))st.name=dev}
    else if(r.k==='ok'){const nap=(st.nap.get(r.it)||0)+st.w,pom=st.h||st.pom.has(r.it),sol=st.res.has(r.it),c=!nap&&!pom&&!sol;if(!bar.has(r.it))bar.set(r.it,sol?['r','prikazana rešitev']:nap>=3?['r',`napačnih poskusov: ${nap}`]:c?['g','']:['o',nap?`napačnih poskusov: ${nap}${pom?', s pomočjo':''}`:'s pomočjo']);if(!prv.has(r.it)&&!st.lep){recordStat(classify(SS,r.it.i,'ios'),c,nap+(sol?1:0),pom||sol,true);PON.zapis({SS,i:r.it.i,m:'ios',ok:c,nar:nv.get(r.it)||(st.w?nv.get(0):'')})}st.w=0;st.h=false;if(st.zad&&st.zad.it===r.it)st.zad=null;
      if(/^hostname /i.test(ansOf(r.it.s)))st.name=dev;u.n=line(sol?'sol':c?'ok':'okh',pr,raw,sol?'✗ prikazana rešitev':c?'✓':pom?'✓ s pomočjo':'✓ po napaki',r.it.i)}
    else u.n=line('qm',pr,raw,r.k==='again'?'že nastavljeno':r.k==='neutral'?r.shr?'':r.opomba?'sprejeto':'sprejeto – naloga tega ne zahteva':'');
    if(r.its)r.its.slice(1).forEach(it=>{if(!bar.has(it))bar.set(it,bar.get(r.it)||['g',''])});
    if(r.k!=='bad')odziv(hist,raw,()=>({}),dev);inp.value='';paint();upd();konec();
  }
  // vse zahteve so izpolnjene: konec šele, ko na napravi ni več napačnega ukaza
  function konec(){if(nd()<N||opts.brezSt)return;if(!odv.caka())return finish();if(!msg.innerHTML)msg.innerHTML='<span class="h">Vse zahteve so izpolnjene. '+odvKonec+'</span>'}
  // cela konfiguracija: vrstice gredo skozi submit, napačne ostanejo rdeče v terminalu; »Nazaj« razveljavi vse skupaj
  function vnesiVse(L){vp.preklic('');const k=U.length,n0=nd();let n=0,bad=0;st.lep=true;
    try{for(const v of cfgZac(L,st.lvl==='exec')){if(st.end)break;if(cfgOdvec(v,st.lvl==='exec'))continue;const pr=prompt(),x=st.err;inp.value=v;submit();n++;if(st.err>x){bad++;const t=$('.msg .r',host);line('sol',pr,v,'✗ '+(t?t.textContent.replace(/^% /,''):''))}inp.value=''}}finally{st.lep=false}
    if(U.length>k+1)U.splice(k+1);judged=null;paint();term.classList.remove('err');
    const d=document.createElement('div');d.className='hl qm';d.innerHTML=`<em>Vneseno: ${n} vrstic, izpolnjenih zahtev ${nd()-n0}, napačnih vrstic ${bad}.</em>`;hist.appendChild(d);hist.scrollTop=hist.scrollHeight;if(!st.end){msg.innerHTML=bad?`<span class="r">Napačnih vrstic: ${bad} – v terminalu so rdeče.</span>`:'';upd()}}
  let polje=null;const cel=o=>{const p=$('.cfgp',host),b=$('[data-a="cel"]',host);if(!b)return;p.hidden=!o;$('.tr',host).classList.toggle('cfgo',o);b.textContent=o?'Terminal':'Cel config';b.setAttribute('aria-pressed',o);if(o){polje=polje||CfgPolje(p,{dev,shr:()=>{},vnesi:t=>opts.cfg(t)});polje.focus()}};
  // namig in rešitev veljata za ukaz, ki je vtipkan ali je bil nazadnje napačen; šele brez tega za naslednjega v temi, ki jo uporabnik nastavlja (TemeRed)
  const cilj=raw=>ciljUkaz(raw,ost(),st.lvl==='exec'?'#':st.path,st.tema==null?undefined:it=>TRd.je(it,st.tema));
  function tarca(){const L=ost();if(!L.length)return null;const t=inp.value.trim()?cilj(inp.value):st.zad&&st.zad.it&&!st.done.has(st.zad.it)?st.zad.it:null;
    // druga oblika ukaza (npr. network namesto ip ospf): namig velja za to, kar uporabnik poskuša doseči
    const v=inp.value.trim(),d=v&&!t?examInput(M,{...st,done:new Set(st.done)},v).cilj:null;
    return{it:t||d||TRd.nasl(L,st.tema,st.path),za:t?v||st.zad.raw:'',tuj:!!v&&!t&&!d}}
  const vNac=it=>it.ctx===st.path?'':` (v načinu ${it.ctx&&it.ctx!=='#'?esc(nacPot(M,it.ctx)):`»${esc(dev+(it.ctx?'#':'(config)#'))}«`})`,zaU=t=>t.za?` za »${esc(t.za)}«`:'';
  const namigi=Namigi();
  const odNo=()=>odv.caka()&&(!ost().length||/^no(\s|$)/i.test(inp.value.trim()));
  function hint(){if(odNo()){st.help++;msg.innerHTML='';return nam.daj('odv','Namig: '+odv.namig())}const t=tarca();if(!t)return;const it=t.it;st.help++;st.pom.set(it,(st.pom.get(it)||0)+1);if(!t.za)st.zad={raw:'',it};
    nam.daj(it,`Namig${vNac(it)}: ${t.tuj?'Vtipkanega naloga tu ne zahteva. Na vrsti je: ':''}${esc(namNac(namigi(it,t.za?inp.value.trim()?inp.value:t.za:'',it.c,it.s[1]),!prostPot(M,st,it).length))}`)}
  function resitev(){if(odNo()){msg.innerHTML='';const x=odv.prvi();st.help++;return nam.daj('odv',`Rešitev: ${x.x.length&&st.path!==x.x.join('>')?`najprej odpri način${odv.pod(x)}, nato `:''}<code>${esc(x.z?x.zc:'no '+x.c)}</code>`)}const t=tarca();if(!t)return;const it=t.it;st.help++;if(!st.res.has(it)){st.res.add(it);st.sol++}st.zad={raw:t.za,it};
    // način še ni odprt: rešitev pove tudi, kako prideš vanj
    const pot=prostPot(M,st,it);pot.forEach(x=>{if(x.it&&!st.done.has(x.it)&&!st.res.has(x.it)){st.res.add(x.it);st.sol++}});
    nam.daj(it,`Rešitev${zaU(t)}: ${potHtml(pot)}<code>${esc(it.c.src[0])}</code>`)}
  function help(){st.help++;st.h=true;const raw=inp.value,o=options((brezDo(raw,prompt())?'do ':'')+raw,prompt(),'ios',rhint()),many=o.partial,d=document.createElement('div');d.className='hl qm';
    d.innerHTML=`<span class="pr">${esc(prompt())}</span> <span>${esc(raw)}?</span>`+(!o.list.length&&!o.cr?`<div class="opl"><div><b>%</b><span>${o.leaf?'Ukaz obstaja, a njegova nadaljevanja v trenerju niso popisana.':'Unrecognized command'}</span></div></div>`
      :`<div class="opl${many?' many':''}">${o.list.map(x=>`<div><b>${esc(x.w)}</b>${many?'':`<span>${esc(x.d)}</span>`}</div>`).join('')}${o.cr?'<div><b>&lt;cr&gt;</b></div>':''}</div>`);
    hist.appendChild(d);msg.innerHTML='';izpisNa(hist)}
  // en ukaz nazaj (tudi exit, interface …): način, poziv in opravljeni ukazi so taki kot pred njim; po »Končaj« se terminal samo znova odpre
  function nazaj(){
    const dal=st.end&&st.dal;if(st.end){st.end=st.dal=false;$('.tr',host).classList.remove('konc');$('.line',host).hidden=false;const x=$('.xsol',host);x.hidden=true;x.open=false;msg.innerHTML=''}
    if(!dal){const u=U.pop();if(!u){if(opts.back)opts.back();return}
      st.done.forEach(it=>{if(!u.done.has(it))prv.add(it)});st.lvl=u.lvl;st.path=u.path;st.name=u.name;st.tema=u.tema;st.alt=u.alt;st.shr=u.shr;st.done=u.done;st.zad=null;st.nz=0;if(u.od)odv.daj(u.od);histNazaj(hist,u.n)}
    judged=null;inp.value='';msg.innerHTML='';paint();upd();foc()}
  $('.xsol',host).addEventListener('toggle',e=>{if(e.target.open)st.vid=true}); // rešitev je bila pogledana: poznejše dopolnjevanje rezultata ne spremeni
  function finish(){if(st.end)return;if(shr&&st.shr&&!st.done.has(shr)&&Q.some(it=>it!==shr&&st.done.has(it))){st.done.add(shr);if(!bar.has(shr))bar.set(shr,['g',''])}st.end=true;cel(false);nam.preveri();$('.line',host).hidden=true;st.dal=nd()<N;
    const res={ok:nd()===N&&!st.err&&!st.help,done:nd(),n:N,err:st.err,help:st.help,sol:st.sol,B:Q.map(it=>{const b=st.done.has(it)&&bar.get(it)||['r','manjka'];return razU(SS,it.i,'ios',b[0],b[1])}).concat(odv.L().filter(x=>!x.t&&!x.nic).map(x=>({c:'r',a:x.c,z:'napačen ukaz je ostal na napravi',t:'',k:''})))};
    $('.cnt',host).textContent=res.ok?`${dev}: ✓ vse brez napak in pomoči`:`${dev}: ${res.done} / ${N} ukazov · napak ${res.err} · pomoči ${res.help}${st.sol?` · z rešitvijo ${st.sol}`:''}`;
    $('.xsol',host).hidden=false;
    if(!st.kon&&nd()*2>=N)Q.forEach(it=>{if(!st.done.has(it))PON.zapis({SS,i:it.i,m:'ios',ok:false,nar:nv.get(it),w:'manjkal je'})}); // naprava, ki je sploh nisi nastavljal, ni napaka
    if(opts.onDone&&(!st.kon||st.kon==='dal'&&!st.vid)){st.kon=st.dal?'dal':'vse';opts.onDone(res)}
    {const x=$('.dokl',host);if(x)x.remove();if(opts.dok&&res.done)$('.xsol',host).insertAdjacentHTML('beforebegin',PON.dok({...opts.dok,B:res.B,sam:1,vse:res.done===N}))}
    $('.tr',host).classList.add('konc');const mk=N-res.done;msg.innerHTML=(opts.brezSt&&st.dal?`<span class="h">Manjka še ${mk} ${mk===1?'ukaz':mk===2?'ukaza':mk<5?'ukazi':'ukazov'}.</span> <button type="button" class="btn sec" data-a="nazaj">Dopolni</button> `:'')+(opts.next?`<button type="button" class="btn" data-a="next">${esc((typeof opts.nextLabel==='function'?opts.nextLabel():opts.nextLabel)||'Naprej')} →</button>${opts.again&&(st.sol||res.done<N)?' <button type="button" class="btn sec" data-a="again">Poskusi znova</button>':''}`:'')+' <button type="button" class="btn sec" data-a="term">Odpri terminal</button>';st.gumbi=' '+msg.innerHTML.replace(/ <button[^>]*data-a="term".*$/,'');const nb=$('[data-a="next"]',host);if(nb)nb.focus({preventScroll:true})}
  inp.addEventListener('input',paint);inp.addEventListener('scroll',()=>{ov.scrollLeft=inp.scrollLeft});
  const hs={i:null,draft:''},vp=Vprasanja({host,inp,hist,hs,paint,poziv:prompt,ios:()=>true,izvedi:submit,mod:()=>true,save:()=>'',sme:raw=>examInput(M,{...st,done:new Set(st.done)},raw).k!=='bad'});
  lepljenje(inp,()=>!st.end,(L,t)=>{if(!opts.vec||!opts.vec(t))vnesiVse(L)});
  inp.addEventListener('keydown',e=>{
    if(vp.tipka(e)||histKey(e,inp,hs,paint))return;
    if(e.key==='Enter'){e.preventDefault();CMDH.add(inp.value);hs.i=null;submit()}
    else if(e.key==='?'){e.preventDefault();help()}
    else if(e.key==='Escape'){inp.value='';paint()}
    else if(e.key==='Tab'){e.preventDefault();tabTipka(inp,prompt(),'ios',rhint(),paint,h=>{msg.innerHTML=h})}});
  host.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
    if(k==='cel')return cel($('.cfgp',host).hidden);if(k==='nazaj')return nazaj();if(k==='term'){$('.line',host).hidden=false;msg.innerHTML=st.gumbi;$('.line .pr',host).textContent=prompt();return foc()}if(st.end&&k==='hint')return;
    if(k==='hint')hint();if(k==='again'){opts.again();return}
    if(k==='show'){if(!st.end)resitev();else{const x=$('.xsol',host);x.hidden=false;x.open=true}}
    if(k==='how'){openHow(howFor(SS,null,i=>({step:SS[i],mode:'ios'})));return}
    if(k==='give')finish();if(k==='next'){opts.next();return}foc()});
  // za osvežitev strani: ukazi so zapisani kot mesta v M.items
  const ix=it=>it?M.items.indexOf(it):-1,na=i=>M.items[i]||null;
  const stanje=()=>{const S=x=>[...x].map(ix),L=[...hist.children].slice(-80);return{n:M.items.length,st:{lvl:st.lvl,path:st.path,name:st.name,err:st.err,help:st.help,w:st.w,h:st.h,sol:st.sol,tema:st.tema,alt:st.alt,shr:st.shr,kon:st.kon,vid:st.vid,nz:st.nz},end:st.end,ch:M.child[st.path]||null,done:S(st.done),res:S(st.res),nap:[...st.nap].map(([i,v])=>[ix(i),v]),pom:[...st.pom].map(([i,v])=>[ix(i),v]),zad:st.zad?[st.zad.raw,ix(st.zad.it)]:null,zi:ix(st.zadIt),bar:[...bar].map(([i,v])=>[ix(i),v]),prv:S(prv),
    U:U.slice(-60).map(u=>({...u,done:S(u.done),n:L.indexOf(u.n)})),odv:odv.L(),nam:(x=>x&&x[0]!=='odv'?[ix(x[0]),x[1]]:null)(nam.vzemi()),H:L.map(e=>e.outerHTML).join(''),v:inp.value}};
  {const c=opts.cur;if(c&&(c.n===M.items.length||c.n===M.items.length-1&&jeShr(M.items[c.n]))){const Y=L=>new Set(L.map(na).filter(Boolean)),Z=L=>L.filter(([i])=>na(i)).map(([i,v])=>[na(i),v]);
    Object.assign(st,c.st,{done:Y(c.done),res:Y(c.res),nap:new Map(Z(c.nap)),pom:new Map(Z(c.pom)),zad:c.zad&&{raw:c.zad[0],it:na(c.zad[1])},zadIt:na(c.zi)});if(st.path&&c.ch&&!M.child[st.path])M.child[st.path]=c.ch;Z(c.bar).forEach(([i,v])=>bar.set(i,v));Y(c.prv).forEach(i=>prv.add(i));
    odv.daj(c.odv);hist.innerHTML=c.H;c.U.forEach(u=>U.push({...u,done:Y(u.done),n:hist.children[u.n]||null}));if(c.nam&&na(c.nam[0]))nam.daj(na(c.nam[0]),c.nam[1]);inp.value=c.v||'';hist.scrollTop=hist.scrollHeight;if(c.end){upd();finish()}}}
  if(!st.end){upd();paint()}
  return{stanje,nazaj,focus:()=>polje&&!$('.cfgp',host).hidden?polje.focus():foc(),vnesiVse:L=>{cel(false);vnesiVse(L)}};
}

/* ---------- naloga 2027: pogled ---------- */
// NALZ = zadnji pogled »Po navodilih« (pregled ali točka): iz topologije in naprav se vrneš tja, kjer si bil
// NALS = začete točke {pogled, DELO}: ob vrnitvi je terminal tak, kot si ga pustil (dokler strani ne osvežiš)
let NALZ='navodila';const NALS=new Map();
const nacin=na=>`<div class="seg" role="group" aria-label="Način"><a href="#${na==='nav'?'navodila':NALZ}" class="${na==='nav'?'on':''}">Po navodilih</a><a href="#t26-naprave" class="${na==='dev'?'on':''}">Po napravah</a><a href="#t26-topologija" class="${na==='topo'?'on':''}">Topologija</a></div>`;
// stanje točke: opravljene / vse naprave (pri »enako« zadošča ena)
function tockaSt(t,P=store.get('naloga',{})){const L=nalogaDevs(t.id),r=P[t.id]||{},dn=L.filter(d=>r[d]&&r[d].done).length,n=t.enako?1:L.length,k=Math.min(dn,n);return{L,r,k,n,ok:k>=n,cisto:k>=n&&L.filter(d=>r[d]&&r[d].ok).length>=n}}
const tockaHtml=t=>`<p class="req">${esc(t.p)}</p>${t.z?`<ol class="zah">${t.z.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}`;
// NAT, DHCP in omejitev MAC so se iz točk 3h, 3g in 6c preselile med dodatne: napredek in rdeča pika gresta z njimi (enkrat)
function nalogaSeli(){if(store.get('naloga-v',1)>=2)return;const P=store.get('naloga',{}),N=store.get('nevem',{});
  [['3h','7n'],['3g','7o'],['6c','7p']].forEach(([a,b])=>{if(P[a]&&!P[b]){const q={};nalogaDevs(b).forEach(d=>{if(P[a][d])q[d]=P[a][d]});if(Object.keys(q).length)P[b]=q}});
  delete P['3h'];if(N['nal:3h']>0&&!N['nal:7n'])N['nal:7n']=N['nal:3h'];
  store.set('naloga',P);store.set('nevem',N);store.set('naloga-v',2)}
// BFD je bil v vajo OSPF in v Konfiguracijo 2027 vrinjen naknadno: zapis s starim številom korakov prestavi na nove indekse.
// Opravljeno ostane opravljeno, manjkajo samo novi ukazi BFD; vaja, rešena v celoti v prvo, se nadaljuje na njih.
const BFD_NOVI=/^(bfd interval|ip ospf bfd|show bfd)/,BFD_VAJE=['ospf','t26-dsw01','t26-dsw02','t26-hq01','t26-hq02'];
function vajaSeli(o,steps){
  const old=[];steps.forEach((s,i)=>{if(!BFD_NOVI.test(ansOf(s)))old.push(i)});const n=steps.length,k=old.length;if(!o||o.n!==k||k===n)return o;
  const N={...o,n},mp=L=>(L||[]).filter(i=>i>=0&&i<k).map(i=>old[i]);
  if(o.cur){const res=[];(o.cur.res||[]).forEach((x,i)=>{if(i<k)res[old[i]]=x});N.cur={...o.cur,done:mp(o.cur.done),res:steps.map((_,i)=>res[i]?1:0),bad:mp(o.cur.bad)}}
  else if((o.best||0)>=k)N.cur={done:old.slice(),res:steps.map((_,i)=>old.includes(i)?1:0),bad:[]};
  else if((o.at||0)>=k)N.at=n;
  return N}
// poenoten vrstni red ukazov (vrstni-red.js): opravljeni koraki gredo na svoja nova mesta (T iz data-selitev.js); na novo dodano ponovno odprtje načina je opravljeno, ko je opravljen ukaz za njim
function redSeli(o,T){if(!o||o.v===1)return o;const m=T.m.split(',').map(x=>x===''?-1:+x),k=T.k;
  if(T.b&&o.n!==m.length){const B=new Set(T.b.split(',').map(Number));o=vajaSeli(o,m.map((_,i)=>['','',B.has(i)?'bfd interval':'-']))}
  if(o.n!==m.length)return{...o,v:1};
  const nov=x=>Math.min(k,(x||0)>=m.length?k:Math.round((x||0)*k/m.length)),N={...o,v:1,n:k,best:nov(o.best)};if(o.at!=null)N.at=nov(o.at);
  if(o.cur){const mp=L=>[...new Set((L||[]).map(i=>m[i]).filter(i=>i>=0))],D=new Set(mp(o.cur.done)),R=Array(k).fill(0),star=new Set(m);(o.cur.res||[]).forEach((x,i)=>{if(x&&m[i]>=0)R[m[i]]=1});
    for(let i=k-2;i>=0;i--)if(!star.has(i)&&D.has(i+1)){D.add(i);R[i]=1}N.cur={...o.cur,done:[...D].sort((a,b)=>a-b),res:R,bad:mp(o.cur.bad)}}
  return N}
function vajeSeli(){const P=store.get('prog',{});let c=false;
  Object.keys(window.SELITEV).forEach(id=>{const o=redSeli(P[id],window.SELITEV[id]);if(o!==P[id]){P[id]=o;c=true}});
  if(P['l24-zabbix']&&P['l24-zabbix'].n===15){delete P['l24-zabbix'];c=true} // vaja je na novo napisana (v87), stari koraki ne veljajo
  BFD_VAJE.forEach(id=>{const l=LABS[id];if(!l||!P[id]||P[id].v===1)return;const o=vajaSeli(P[id],l.steps);if(o!==P[id]){P[id]=o;c=true}});if(c)store.set('prog',P)}
function viewNaloga(main,pid){
  nalogaSeli();
  const N=window.NALOGA,T=N.tocke;store.set('t26-nacin','nav');
  const mark=s=>s.cisto?'✓':s.ok?'✓?':(s.L.some(d=>s.r[d]&&s.r[d].x)?'✗ ':'')+(s.k?`${s.k}/${s.n}`:'');
  if(!pid){
    const P=store.get('naloga',{}),S=T.map(t=>tockaSt(t,P)),dn=S.filter(s=>s.ok).length,nx=T[S.findIndex(s=>!s.ok)]||T[0];
    main.innerHTML=`<section class="band narrow nal">${nacin('nav')}<h1>Navodila 2027 – modul A</h1>
     <p class="lead">Navodila v slogu naloge 2024 za topologijo 2027. Točka pove, kaj mora delovati – ukaze poiščeš sam in jih vtipkaš na pravi napravi.</p>
     <p class="note">Vadbeno besedilo, ni uradna naloga. Vrednosti so iz vzorčnega plana tega trenerja, politika gesel je dodana po nalogi 2024. Sklopi 1–6 sledijo zahtevam pole 2024, sklop 7 so zahteve, ki jih tam ni bilo (NAT, TFTP, IP SLA …), točke z oznako 2022 so prirejene po nalogi SloSkills 2022.</p>
     <p class="lnav wrap"><a class="btn" href="#n-${nx.id}">${dn?`Nadaljuj: ${nx.id} ${esc(nx.h)}`:'Začni s točko 1a'} →</a><span class="note">${dn} / ${T.length} točk opravljenih</span>${dn||Object.keys(P).length?'<button type="button" class="ghost" id="nreset">Začni znova</button>':''}</p>
     ${N.SKLOPI.map(s=>`<h2>${s.n}. ${esc(s.h)}</h2>${s.p?`<p class="note">${esc(s.p)}</p>`:''}<ol class="ntoc">${s.t.map(t=>{const x=S[T.findIndex(y=>y.id===t.id)];return`<li class="${x.ok?'ok':''}"><a href="#n-${t.id}"><b>${t.id.slice(1)}. ${esc(t.h)} ${znL(t.l22,2022)}</b><i>${mark(x)}</i></a>${ndot('nal:'+t.id,'ne gre mi')}${tockaHtml(t)}</li>`}).join('')}</ol>`).join('')}
     <h2>Tabele</h2>${Object.values(N.TAB).map(([h,r])=>`<h3>${esc(h)}</h3><div class="scroll">${tblHtml(r)}</div>`).join('')}</section>`;
    const b=$('#nreset');if(b)b.onclick=()=>{if(confirm('Izbrišem napredek navodil 2027?')){store.set('naloga',{});NALS.clear();viewNaloga(main)}};
    return}
  const i=T.findIndex(t=>t.id===pid),t=T[i];if(!t){location.replace('#navodila');return}
  const L=nalogaDevs(pid);let dev=null;store.set('naloga-last',pid);
  main.innerHTML=`<section class="band nal">${nacin('nav')}<details class="ref nvse"><summary>Vse točke</summary><nav class="labs" id="nnav"></nav></details>
   <div class="nalg"><article class="nzah"><p class="pnum"><a href="#navodila">Navodila 2027</a> · ${t.s.n}. ${esc(t.s.h)}</p><h1>${t.id.slice(1)}. ${esc(t.h)} ${znL(t.l22,2022)} ${ndot('nal:'+t.id,'ne gre mi')}</h1>${tockaHtml(t)}
     ${(t.tab||[]).map(k=>`<details class="ref tbl" open><summary>${esc(N.TAB[k][0])}</summary><div class="scroll">${tblHtml(N.TAB[k][1])}</div></details>`).join('')}
     <details class="ref ntopo"><summary>Topologija</summary><button type="button" class="ghost hlink" id="nbig">⛶ Celozaslonsko</button><a class="ghost hlink" href="#t26-topologija">Z vsemi naslovi →</a>${ptxGumb(ptx27())}<div class="pmap">${topoSVG()}</div></details></article>
    <div class="fit"><p class="note">${t.enako?'Konfiguracija je na vseh naštetih napravah enaka – v vaji zadošča ena, izberi jo:':L.length>1?'Nastavi vse naprave:':'Naprava:'}<span id="ura"></span></p><div class="chips" id="ndev" role="group" aria-label="Naprava"></div>
     <div id="ntr"></div>
     <p class="lnav wrap pnav">${i?`<a class="btn sec" href="#n-${T[i-1].id}">← ${T[i-1].id}</a>`:'<span></span>'}${i+1<T.length?`<a class="btn sec" href="#n-${T[i+1].id}">${T[i+1].id} ${esc(T[i+1].h)} →</a>`:'<a class="btn sec" href="#navodila">Pregled →</a>'}</p></div></div></section>`;
  const nav=()=>{const P=store.get('naloga',{});
    $('#nnav',main).innerHTML=N.SKLOPI.map(s=>`<b class="nsk">${s.n}. ${esc(s.h.replace(/ \(.*/,''))}</b>`+s.t.map(x=>{const q=tockaSt(x,P);return`<a href="#n-${x.id}" class="${x.id===pid?'on':''}"><span>${x.id.slice(1)}. ${esc(x.h)}</span><i style="--p:${Math.round(100*q.k/q.n)}%"></i></a>`}).join('')).join('');
    $('#ndev',main).innerHTML=L.map(d=>{const r=(P[pid]||{})[d];return`<button type="button" class="chip dev${d===dev?' on':''}" data-d="${d}" aria-pressed="${d===dev}">${esc(d)}${r?r.done?r.ok?' ✓':' ✓?':r.x?' ✗':'':''}</button>`}).join('')};
  const left=()=>{const s=tockaSt(t);return s.ok?null:L.find(d=>d!==dev&&!(s.r[d]&&s.r[d].done))};
  function open(d,f){dev=d;nav();const X=nalogaDev(d);let kon=false,cas=null;const uk=`n:${pid}|${d}`,ura=Ura({mali:()=>cas&&cas.rek?'nov rekord':casNaj(uk)?'rekord '+uraF(casNaj(uk)):''});{const e=$('.fit>.note .ura',main);e?e.replaceWith(ura.el):uraV('#ura',ura)}ura.del('vse');delo({ime:`točko ${t.id} na ${d}`,shr:'Vpisano ostane, dokler strani ne osvežiš.',konec:()=>kon,hrani:'n-'+pid,osvezi:()=>{nav();if(!kon)ura.del('vse')}});
    main.querySelectorAll('.ntopo .dev').forEach(g=>{g.classList.toggle('hi',g.dataset.dev===d);g.classList.toggle('dim',!L.includes(g.dataset.dev))});
    const o={dev:d,t:DEV[d].t,steps:X.steps,M:X.M,need:nalogaNeed(d,pid),named:pid!=='1a',ima:it=>{const P=store.get('naloga',{}),r=P[it.pid];if(!r)return false;const y=T.find(z=>z.id===it.pid);return y&&y.enako?Object.values(r).some(z=>z.done):!!(r[d]&&r[d].done)},pid:it=>it.pid,nextLabel:'Naprej',dok:{id:`naloga|${pid}|${d}`,ime:`Konfiguracija 2027: ${pid} ${t.h} (${d})`,h:'#n-'+pid},
      onDone:r=>{kon=true;ura.stoj();if(!cas)cas=casShrani(uk,Math.round(ura.s('vse')),r.B);ura.ris();const P=store.get('naloga',{}),q=P[pid]=P[pid]||{},old=q[d];if(!old||!old.ok){const dn=(r.done===r.n&&!r.sol)||!!(old&&old.done);q[d]={done:dn,ok:r.ok,...(dn?{}:{x:1})}} // x = nerešeno (prikazana rešitev ali predaja)
        store.set('naloga',P);if(q[d]&&q[d].done)dnevDejavnost(`Navodila 2027: točka ${pid} (${d})`);nav();
        const n=left();o.nextLabel=n?'Naslednja naprava: '+n:T[i+1]?`Naslednja točka: ${T[i+1].id}`:'Pregled'},
      again:()=>open(d,true),
      next:()=>{const n=left();if(n)open(n,true);else location.hash=T[i+1]?'n-'+T[i+1].id:'navodila'}};
    const tr=Exam($('#ntr',main),o);if(f||window.innerWidth>900)tr.focus()}
  $('#ndev',main).addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)open(b.dataset.d,true)});
  const big=$('#topobig');$('#nbig').onclick=()=>{$('#tbbody').innerHTML=main.querySelector('.ntopo .pmap').innerHTML;big.showModal()};$('#tbclose').onclick=()=>big.close();big.onclick=e=>{if(e.target===big)big.close()};
  const s=tockaSt(t);open(L.find(d=>!(s.r[d]&&s.r[d].done))||L[0]);
}

/* ---------- zavihek Show: vadba in »Najdi napako« ---------- */
// ukazi, ki jih naprava sprejme tudi iz podnačina (v pravem IOS jih »?« tam ne izpiše): zaprt seznam pod možnostmi
const optHtml=o=>!o.list.length&&!o.cr?`<div class="opl"><div><b>%</b><span>${o.leaf?'Ukaz obstaja, a njegova nadaljevanja v trenerju niso popisana.':'Unrecognized command'}</span></div></div>`:`<div class="opl${o.partial?' many':''}">${o.list.map(x=>`<div><b>${esc(x.w)}</b>${o.partial?'':`<span>${esc(x.d)}</span>`}</div>`).join('')}${o.cr?'<div><b>&lt;cr&gt;</b></div>':''}</div>`;
// terminal samo za show: run(vnos) → {k, t, note, cls}; vrne {focus, say(html), lock()}
function ShowTerm(host,dev,run,onHelp){
  const pr=dev+'#';
  host.innerHTML=`<div class="tr"><div class="term sterm" tabindex="-1"><div class="hist"></div><div class="line"><span class="pr">${esc(pr)}</span><div class="fld"><div class="ov" aria-hidden="true"></div><input class="inp" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vnesi ukaz show"></div></div>${ODV_VRSTA}<div class="nam" aria-live="polite" hidden></div><div class="msg" aria-live="polite"></div></div><p class="keys">Enter · ${tabGumb()} · ? možnosti</p></div>`;
  const inp=$('.inp',host),ov=$('.ov',host),hist=$('.hist',host),term=$('.term',host),msg=$('.msg',host),hs={i:null,draft:''};
  const paint=()=>{ov.textContent=inp.value+' ';ov.scrollLeft=inp.scrollLeft};
  const add=(cls,html)=>{const d=document.createElement('div');d.className='hl '+cls;d.innerHTML=html;hist.appendChild(d);while(hist.children.length>40)hist.firstChild.remove();hist.scrollTop=hist.scrollHeight;return d};
  const cmd=(raw,note)=>`<span class="pr">${esc(pr)}</span> <span>${esc(raw)}</span>${note?` <em>${esc(note)}</em>`:''}`;
  inp.addEventListener('input',paint);inp.addEventListener('scroll',()=>{ov.scrollLeft=inp.scrollLeft});
  // clear in sorodni ukazi delajo tudi tu: naslednji show je tak kot po njih
  const q={log:[]},vnos=()=>{const raw=inp.value,u=mrUpr(raw,pr);msg.innerHTML='';if(u){mrUcinek(q,u);const t=mrOdziv(raw,dev);add('qm',cmd(raw,'sprejeto')+(t?`<pre class="sout${napRaz(t)}">${esc(t)}</pre>`:''));term.classList.remove('err');inp.value='';return paint()}
    const r=run(raw);if(r.k==='out'&&r.key&&(q.br||q.rel))r.t=mrPoClear(r.key,r.t||'',mrBr(q));zapisi(raw,r)},vp=Vprasanja({host,inp,hist,hs,paint,poziv:()=>pr,ios:()=>true,sme:()=>true,izvedi:vnos,mod:()=>false,save:()=>''});
  const zapisi=(raw,r)=>{
      if(r.k==='bad'){term.classList.remove('err');void term.offsetWidth;term.classList.add('err');msg.innerHTML=`<span class="r">${esc(r.t)}</span>`;return}
      term.classList.remove('err');const d=add(r.cls||'',cmd(raw,r.note)+`<pre class="sout${napRaz(r.k==='na'?'':r.t||'')}">${esc(r.k==='na'?'':r.t||'')}</pre>`);if(r.k==='na')msg.innerHTML=`<span class="h">${esc(r.t)}</span>`;
      else if(!r.t)$('.sout',d).textContent=PRAZNO;
      inp.value='';paint();hist.scrollTop=Math.max(0,d.offsetTop-4)};
  lepljenje(inp,()=>!$('.line',host).hidden,L=>{vp.preklic('');for(const v of L){if(CFG_NAV.test(v))continue;inp.value=v;vnos();if(inp.value){paint();break}}});
  inp.addEventListener('keydown',e=>{if(vp.tipka(e)||histKey(e,inp,hs,paint))return;
    if(e.key==='Enter'){e.preventDefault();if(!inp.value.trim())return;CMDH.add(inp.value);hs.i=null;vnos()}
    else if(e.key==='?'){e.preventDefault();if(onHelp)onHelp();add('qm',cmd(inp.value+'?')+optHtml(options(inp.value,pr,'ios')));msg.innerHTML='';izpisNa(hist)}
    else if(e.key==='Escape'){inp.value='';paint()}
    else if(e.key==='Tab'){e.preventDefault();tabTipka(inp,pr,'ios',null,paint,h=>{msg.innerHTML=h})}});
  host.addEventListener('click',e=>{if(e.target.closest('.sout')||String(getSelection()))return;inp.focus({preventScroll:true})});
  return{focus:()=>inp.focus({preventScroll:true}),say:h=>{const e=$('.nam',host);e.innerHTML=h;e.hidden=!h},lock:()=>{$('.line',host).hidden=true}};
}
const showSeg=x=>`<div class="seg" role="group" aria-label="Način"><a href="#show" class="${x==='v'?'on':''}">Vadba ukazov</a><a href="#show-branje" class="${x==='b'?'on':''}">Beri izpise</a><a href="#show-napake" class="${x==='k'?'on':''}">Najdi napako</a></div>`;
// show na v celoti nastavljeni napravi 2027 (mut = spremembe, glej data-show.js): najprej napisani izpisi, ostalo sestavi mreža
function showVse(raw,outs,run,dev,mut){const r=showExec(raw,outs,run);if(r.k==='out'||r.k==='empty'||/^conf/i.test(raw.trim()))return r;
  const n=mrIzpis('show|'+dev+'|'+JSON.stringify(mut||''),()=>mr27(dev,mrMut(dev,mut)),dev,raw);return n.k==='out'?n:r.k==='na'?n:r}
const runOf={};const healthyRun=d=>runOf[d]||(runOf[d]=showRun(d));
function viewShow(main){
  const A=Object.entries(window.SHOW.izpisi).flatMap(([dev,L])=>L.map(x=>({...x,dev}))),key=x=>x.dev+' '+x.c[0];
  let tema=store.get('show-tema','');if(!A.some(x=>x.t===tema))tema='';
  const P=()=>store.get('show',{}),teme=[...new Set(A.map(x=>x.t))];
  let deck=[],k=0;
  function start(){const p=P(),L=shuffle(A.filter(x=>!tema||x.t===tema));deck=[...L.filter(x=>p[key(x)]!==1),...L.filter(x=>p[key(x)]===1)];k=0;draw()}
  function draw(){
    const p=P(),x=deck[k],kn=A.filter(y=>p[key(y)]===1).length;let help=false,done=false,nz=0;const namigi=Namigi(),nc=compile([x.dev+'#','',x.c[0]],'ios',x.dev+'#');
    main.innerHTML=`<section class="band showw">${showSeg('v')}<h1>Ukazi show – vadba</h1>
      <p class="lead">Preberi, kaj moraš preveriti, in vtipkaj pravi ukaz. Izpis se pokaže kot na napravi, spodaj pa piše, na kaj v njem gledaš.</p>
      <p class="poli"><b>Na poli:</b> preverjanje ni posebna zahteva. Piše samo, kaj mora delovati, s temi ukazi pa to dokažeš sebi in ocenjevalcu.</p>
      <p class="chips">${['',...teme].map(t=>`<button type="button" class="chip${t===tema?' on':''}" data-t="${esc(t)}">${t?esc(t):'Vse'} ${A.filter(y=>(!t||y.t===t)&&p[key(y)]===1).length}/${A.filter(y=>!t||y.t===t).length}</button>`).join('')}</p>
      <article class="kar"><div class="khead"><span class="kdev">${esc(x.dev)}</span><span class="ktema">${esc(x.t)}</span><span class="knum">${k+1} / ${deck.length}</span>${ndot('cmd:'+cmdKey([[x.dev+'#','',x.c[0]]],0,'ios'),'ne gre mi')}</div><h2>${esc(x.q)}</h2>
       <div class="tbtns"><button type="button" class="ghost" data-a="prej" title="Prejšnji ukaz"${k?'':' disabled'}>↶ Nazaj</button><button type="button" class="ghost" data-a="hint">Namig</button><button type="button" class="ghost" data-a="show">Rešitev</button><button type="button" class="ghost" data-a="skip">Preskoči</button></div>
       <div id="sterm"></div><div id="sinfo"></div></article>
      <details class="ref"><summary>Vsi ukazi in na kaj gledaš (${kn} / ${A.length} osvojenih)</summary><div class="scroll"><table class="mini"><thead><tr><th></th><th>Ukaz</th><th>Na kaj gledaš</th></tr></thead><tbody>${A.map(y=>`<tr><td>${p[key(y)]===1?'✓':p[key(y)]===0?'✗':''}</td><td><code>${esc(y.c[0])}</code></td><td>${esc(y.w)}</td></tr>`).join('')}</tbody></table></div></details></section>`;
    const outs=Object.fromEntries(window.SHOW.izpisi[x.dev].flatMap(y=>y.c.map(c=>[c,y.o])));
    const next=()=>{k++;if(k>=deck.length)start();else draw()};
    const tm=ShowTerm($('#sterm'),x.dev,raw=>{const r=showVse(raw,outs,healthyRun(x.dev),x.dev);
      if(r.k==='out'&&!done){if(x.c.includes(r.key)){done=true;tm.say('');const ok=!help,Q=P();if(ok||Q[key(x)]!==1)Q[key(x)]=ok?1:0;store.set('show',Q);recordStat(classify([[x.dev+'#','',x.c[0]]],0,'ios'),ok,help==='sol'?1:0,!!help,true);PON.zapis({SS:[[x.dev+'#',x.q,x.c[0]]],i:0,m:'ios',ok});
          $('#sinfo').innerHTML=`<div class="swhy"><b>Na kaj gledaš:</b> ${esc(x.w)}</div>${x.c.length>1?`<p class="note">Enakovredno: ${x.c.map(c=>`<code>${esc(c)}</code>`).join(' ali ')}</p>`:''}<p class="lnav wrap"><button type="button" class="btn" data-a="next">Naslednji ukaz →</button><span class="note">Lahko še poskušaš druge show ukaze na ${esc(x.dev)}.</span></p>`;
          return{...r,cls:ok?'ok':'okh',note:ok?'✓':help==='sol'?'✗ prikazana rešitev':'✓ s pomočjo'}}
        return{...r,note:'pravi izpis, a za to vprašanje je primernejši drug ukaz'}}
      nz=r.k==='bad'?nz+1:0;if(nz>1&&!done)namig(raw);return r},()=>{help=help||true});
    const namig=raw=>{help=help||true;tm.say(`<span class="h">Namig: ${esc(namigi(0,raw,nc,''))}</span>`)};
    main.onclick=e=>{const t=e.target.closest('[data-t]');if(t){tema=t.dataset.t;store.set('show-tema',tema);return start()}
      const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
      if(a==='prej'){k--;return draw()}if(a==='next'||a==='skip')return next();if(done)return;
      if(a==='hint')namig($('#sterm .inp').value);
      if(a==='show'){help='sol';tm.say(`<span class="h">Rešitev: <code>${esc(x.c[0])}</code></span>`)}tm.focus()};
    if(window.innerWidth>900)tm.focus();
  }
  start();
}
function viewShowQ(main){
  const S=window.SHOW.napake,N=window.NALOGA,P=()=>store.get('show-kviz',{});let deck=[],k=0,res=[];
  function start(){const p=P(),L=shuffle(S.slice());deck=[...L.filter(x=>p[x.id]!==1),...L.filter(x=>p[x.id]===1)];k=0;res=[];draw()}
  function draw(){
    if(k>=deck.length)return end();
    const x=deck[k],t=N.tocke.find(y=>y.id===x.pid),run=showRun(x.dev,x.mut),O=shuffle(x.v.map((v,i)=>({v,i})));let seen=0,help=false,ans=false;
    main.innerHTML=`<section class="band showw">${showSeg('k')}<h1>Najdi napako</h1>
     <p class="lead">Naprava ne dela tako, kot zahtevajo navodila. S show ukazi poišči, kaj je narobe, odgovori in napako popravi.</p>
     <div class="gtop"><span class="note">Napaka ${k+1} / ${deck.length} · najdenih v prvo ${S.filter(y=>P()[y.id]===1).length} / ${S.length}</span><button type="button" class="ghost" data-a="prej" title="Prejšnja napaka"${k?'':' disabled'}>↶ Nazaj</button><button type="button" class="ghost" data-a="skip">Preskoči</button></div>
     <div class="showq"><article class="kar"><div class="khead"><span class="kdev">${esc(x.dev)}</span><span class="ktema">Navodila ${esc(t.id)}</span></div><h2>${esc(t.h)}</h2>${tockaHtml(t)}
       ${(t.tab||[]).map(n=>`<details class="ref tbl"><summary>${esc(N.TAB[n][0])}</summary><div class="scroll">${tblHtml(N.TAB[n][1])}</div></details>`).join('')}</article>
      <div><p class="note">1. Preveri ${esc(x.dev)}. Delajo okrajšave, Tab, ?, <code>show running-config</code> in filtri <code>| section</code>, <code>| include</code>. <button type="button" class="ghost" data-a="hint">Namig</button></p><div id="sterm"></div>
       <div class="sq"><p class="lq">2. Kaj je narobe glede na navodila?</p><p class="note" id="slock">Najprej poglej vsaj en izpis.</p><div class="opts">${O.map(o=>`<button type="button" class="opt" data-o="${o.i}" disabled>${esc(o.v)}</button>`).join('')}</div><div class="why" id="swhy" hidden></div></div><div id="sfix"></div></div></div></section>`;
    const tm=ShowTerm($('#sterm'),x.dev,raw=>{const r=showVse(raw,x.o,run,x.dev,x.mut);if(r.k==='out'&&!seen++){$('#slock').hidden=true;main.querySelectorAll('.sq .opt').forEach(b=>b.disabled=false)}return r});
    main.onclick=e=>{const b=e.target.closest('[data-a],[data-o]');if(!b)return;
      if(b.dataset.a==='prej'){k--;res.length=k;return draw()}
      if(b.dataset.a==='skip'){res[k]=res[k]||[x,null];k++;return draw()}
      if(b.dataset.a==='next'){k++;return draw()}
      if(b.dataset.a==='hint'){help=true;const c=Object.keys(x.o);tm.say(`<span class="h">Namig: poskusi ${c.map(y=>`<code>${esc(y)}</code>`).join(', ')} ali <code>show running-config</code>.</span>`);return tm.focus()}
      if(b.dataset.o===undefined||ans)return;ans=true;const ok=b.dataset.o==='0',Q=P();if(!(Q[x.id]===1))Q[x.id]=ok&&!help?1:0;store.set('show-kviz',Q);res[k]=[x,ok];
      main.querySelectorAll('.sq .opt').forEach(y=>{y.disabled=true;if(y.dataset.o==='0')y.classList.add('ok');else if(y===b)y.classList.add('no','err')});
      $('#swhy').hidden=false;$('#swhy').innerHTML=`<b>${ok?'Pravilno.':'Ni pravilno.'}</b> ${esc(x.why)}`;
      $('#sfix').innerHTML='<p class="lq">3. Popravi napako</p><div id="sftr"></div>';
      Trainer($('#sftr'),{steps:x.fix.map(s=>({step:s,mode:'ios'})),unit:'Popravek',nextLabel:k+1<deck.length?'Naslednja napaka':'Rezultat',next:()=>{k++;draw()},
        doneHtml:(o,n)=>o===n?'✓ Napaka je popravljena.':`Napaka je popravljena, ${n-o} od ${n} ukazov z napako ali pomočjo.`})};
    window.scrollTo(0,0);if(window.innerWidth>900)tm.focus();
  }
  function end(){const ok=res.filter(r=>r[1]).length;
    if(res.length)dnevDejavnost('Kviz »Najdi napako«');
    main.innerHTML=`<section class="band narrow showw">${showSeg('k')}<h1>${ok} / ${res.length} napak najdenih</h1><ul class="sum">${res.map(([x,o])=>`<li class="${o===null?'':o?'ok':'no'}"><span class="st">${o===null?'–':o?'✓':'✗'}</span><b>${esc(x.v[0])}</b><span class="note">${esc(x.dev)} · ${esc(x.pid)}</span></li>`).join('')}</ul><p class="lnav wrap"><button type="button" class="btn" id="snew">Še enkrat</button><a class="btn sec" href="#navodila">Navodila 2027</a></p></section>`;
    main.onclick=null;$('#snew').onclick=start}
  start();
}

/* ---------- ekstremni način: terminal simulatorja in pregled oddaje ---------- */
// napol rešen simulator preživi osvežitev; ne ssk-*: se ne izvozi in ne sinhronizira
/* Začet scenarij preživi osvežitev strani (zahteva uporabnika): Vodeno, Vaja in Izpit se shranijo v celoti (topologija, naloge, terminali, čas) in se odprejo natanko tam, kjer so bili.
   sessionStorage = kaj je odprto v tem zavihku brskalnika (tudi rezultat; {nac:'E'} = simulator, ta ima svoj zapis SIMK), localStorage = nedokončana naloga za »Nadaljuj« na začetni strani. Ključ ni ssk-*: ne izvozi in ne sinhronizira se. */
const SCENK='sloskills-scenarij';
// JSON izgubi lastnosti nizov (koraki imajo s.k, s.f) in undefined: scPak jih zapiše, scRaz vrne
function scPak(x){if(x===undefined)return{'~u':1};if(!x||typeof x!=='object')return x;
  if(Array.isArray(x)){const K=Object.keys(x).filter(k=>!/^\d+$/.test(k)&&x[k]!==undefined),L=Array.from(x,scPak);return K.length?{'~a':L,'~p':Object.fromEntries(K.map(k=>[k,scPak(x[k])]))}:L}
  return Object.fromEntries(Object.entries(x).filter(([,v])=>v!==undefined&&typeof v!=='function').map(([k,v])=>[k,scPak(v)]))}
function scRaz(x){if(!x||typeof x!=='object')return x;if(Array.isArray(x))return x.map(scRaz);if(x['~u'])return undefined;if(x['~a'])return Object.assign(x['~a'].map(scRaz),scRaz(x['~p']));return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,scRaz(v)]))}
const scDaj=(S,t)=>{try{t?S.setItem(SCENK,t):S.removeItem(SCENK)}catch(e){}},scBeri=S=>{try{const o=JSON.parse(S.getItem(SCENK));return o&&(o.nac==='E'||o.out&&o.T&&window.SCEN_ID(o.id))?o:null}catch(e){return null}};
let SCZ=null;const scShrani=()=>{if(SCZ)try{SCZ()}catch(e){}},scZapri=()=>{scShrani();SCZ=null;scDaj(sessionStorage,null)};
// W = del strani naloge, G = {nac, id, addr, out}, stanje() = {k, T …}, konec() = pokazan je rezultat, vnos() = je kaj vredno nadaljevanja
// naloge, shranjene pred v135: besedilo o pasovni širini tunelov je omenjalo drugi usmerjevalnik centrale tudi, kadar ga na sliki ni (data-dopol.js, eigrpbw)
function scStara(o){const H=['RTR-HQ-01','RTR-HQ-02'].filter(d=>o.topo.nodes.some(n=>n.id===d));if(H.length!==1)return o;const w=H[0]==='RTR-HQ-01'?1024:512,
  p=t=>t.replace(/Primarno pot prek RTR-HQ-01 določi[^|\n]*?na obeh koncih tunela\./g,`Pasovno širino tunela nastavi na ${w} kb/s, na obeh koncih.`).replace(/do RTR-HQ-01 1024 kb\/s \(primarni\), do RTR-HQ-02 512 kb\/s \(rezervni\)/g,w+' kb/s').replace(/ Pot prek RTR-HQ-01 je primarna, prek RTR-HQ-02 rezervna\./g,''),
  go=x=>{for(const k in x){const v=x[k];if(typeof v==='string')x[k]=p(v);else if(v&&typeof v==='object')go(v)}};go(o);return o}
function scOdpri(W,G,stanje,konec,vnos){const g=JSON.stringify(scPak(G)).slice(0,-1);SCZ=()=>{if(!W.isConnected)return;const t=g+','+JSON.stringify(stanje()).slice(1);scDaj(sessionStorage,t);if(konec())scDaj(localStorage,null);else if(vnos())scDaj(localStorage,t)};SCZ()}
addEventListener('pagehide',scShrani);document.addEventListener('visibilitychange',()=>{if(document.hidden)scShrani()});
{let c=0;const kmalu=()=>{if(SCZ){clearTimeout(c);c=setTimeout(scShrani,400)}};document.addEventListener('keydown',e=>{if(e.key==='Enter')kmalu()});document.addEventListener('click',kmalu)}
const SIMK='sloskills-ekstrem';
const simShrani=o=>{try{o?localStorage.setItem(SIMK,JSON.stringify(o)):localStorage.removeItem(SIMK)}catch(e){}};
const simNalozi=()=>{try{const o=JSON.parse(localStorage.getItem(SIMK));return o&&o.out&&o.S&&window.SCEN_ID(o.id)?o:null}catch(e){return null}};
const ipNap=M=>M.adr?M.adr().map(a=>a.ip).filter(Boolean):undefined; // naslovi naprave za UCINEK.oceni
const simStej=o=>Object.values(o.S).reduce((n,s)=>n+s.log.length,0);
// en terminal za vse naprave; opts: {stanje(d), model(d), sw(d), shrani()}; vrne {izberi(d)}
function Sim(host,opts){
  host.innerHTML=`<div class="tr"><div class="term" tabindex="-1"><div class="hist"></div>
    <div class="line"><span class="pr"></span><div class="fld"><div class="ov" aria-hidden="true"></div>
     <input class="inp" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vnesi ukaz"></div></div></div>
   <p class="keys">Neznan ukaz naprava zavrne takoj, druge napake vidiš po oddaji · ${tabGumb()} · ? · ↑ ↓ · show in ping delata kot na napravi</p></div>`;
  const inp=$('.inp',host),ov=$('.ov',host),hist=$('.hist',host),term=$('.term',host),foc=termFit(host,inp,hist),hs={i:null,draft:''},stare={},RZ={};let dev=null,s=null; // RZ: po napravah stanje pred vsakim ukazom za »Nazaj«
  // stare: vrstice terminala po napravah (z izpisi), da ob preklopu ostanejo
  const paint=()=>{ov.innerHTML=esc(inp.value)+' ';ov.scrollLeft=inp.scrollLeft};
  const zapis=(pr,raw,html,h)=>{const d=document.createElement('div'),tz=html?'':tujIzpis(pr,raw,h);d.className='hl';d.innerHTML=`<span class="pr">${esc(pr)}</span> <span>${esc(raw)}</span>${html||(tz?`<pre class="sout tuj">${esc(tz)}</pre>`:'')}`;hist.appendChild(d);if(tz&&d.children[1].getClientRects().length>1)d.lastChild.textContent=tz.split('\n').pop(); // v prelomljeni vrstici strešica ne bi kazala na pravi znak
    while(hist.children.length>600)hist.firstChild.remove();hist.scrollTop=hist.scrollHeight;return d};
  const poziv=()=>{$('.line .pr',host).textContent=simPoziv(s)};
  const posnetek=()=>({lvl:s.lvl,path:s.path.slice(),name:s.name,log:s.log.slice(),zg:s.zg.slice(),shr:s.shr,vd:s.vd,br:s.br,rel:s.rel,cl:s.cl,lep:s.lep});
  // izvede eno vrstico in jo izpiše; vrne vrstico terminala in vrsto ukaza
  function izvedi(raw){const pr=simPoziv(s),h=simHint(s),mz=()=>{const N=opts.mreza();if(N.D[dev])N.D[dev].br=mrBr(s);return N},{r,t,z}=mrIzvedi(s,raw,dev,mz);let html='';
    if(r.k==='show'){const e=mrIzpis(null,mz,dev,raw);
      html=`<pre class="sout${napRaz(e.k==='out'?e.t||PRAZNO:e.t)}">${esc(e.k==='out'?e.t||PRAZNO:e.t)}</pre>`}
    else if(t&&!tujIzpis(pr,raw,h))html=`<pre class="sout${napRaz(t)}">${esc(t)}</pre>`;
    const n=zapis(pr,raw,html,h);if(raw.trim()){s.zg.push(z?[pr,raw,z]:[pr,raw]);if(s.zg.length>400)s.zg.shift()}
    return{n,k:r.k}}
  function vnos(){const u=posnetek(),{n,k}=izvedi(inp.value);u.n=n;
    if(k==='show')izpisNa(hist);if(k!=='empty'&&k!=='show')(RZ[dev]=RZ[dev]||[]).push(u);
    inp.value='';paint();poziv();opts.shrani()}
  // več vrstic naenkrat; znova = naprava se nastavi od začetka samo s temi vrsticami. »Nazaj« razveljavi vse skupaj
  function vnesiVse(L,znova){vp.preklic('');const u=posnetek();
    if(znova){u.H=[...hist.childNodes];hist.innerHTML='';Object.assign(s,{shr:undefined,vd:0,br:null,rel:null},opts.nova(dev))}
    cfgZac(L,s.lvl==='exec').forEach(v=>{if(cfgOdvec(v,s.lvl==='exec'))return;const{n}=izvedi(v);u.n=u.n||n});s.lep=1;if(znova)s.cl=s.log.length;
    (RZ[dev]=RZ[dev]||[]).push(u);hist.scrollTop=hist.scrollHeight;inp.value='';paint();poziv();opts.shrani()}
  // en ukaz nazaj (show se preskoči); po osvežitvi strani stanje sestavi iz zapisanih ukazov brez zadnjega
  function nazaj(){vp.preklic('');const u=(RZ[dev]||[]).pop();
    if(u){const{n,H,...x}=u;Object.assign(s,x);H?hist.replaceChildren(...H):histNazaj(hist,n)}
    else{let j=s.zg.length-1;while(j>=0&&JE_SHOW.test(s.zg[j][1].trim()))j--;if(j<0||s.zg.length>=400)return;const q=opts.nova(dev),Z=s.zg.slice(0,j);mrPonovi(q,Z);Object.assign(s,{shr:undefined,vd:0,br:null,rel:null},q,{zg:Z});hist.innerHTML='';Z.forEach(([p,r],i)=>zapis(p,r,'',zgHint(Z,i)))}
    inp.value='';paint();poziv();opts.shrani();foc()}
  function pomoc(){const raw=inp.value,o=options(raw,simPoziv(s),'ios',simHint(s));
    zapis(simPoziv(s),raw+'?',optHtml(o));izpisNa(hist)}
  const vp=Vprasanja({host,inp,hist,hs,paint,poziv:()=>simPoziv(s),ios:()=>true,sim:1,sme:()=>true,izvedi:vnos,mod:()=>mrNeshr(s),save:()=>{const w=(s.lvl==='exec'?'':'do ')+'write memory',p=simPoziv(s);simVnos(s,w);s.zg.push([p,w]);return''}});
  inp.addEventListener('input',paint);inp.addEventListener('scroll',()=>{ov.scrollLeft=inp.scrollLeft});
  lepljenje(inp,()=>true,(L,t)=>{if(!opts.vec||!opts.vec(t))vnesiVse(L)});
  inp.addEventListener('keydown',e=>{if(vp.tipka(e)||histKey(e,inp,hs,paint))return;
    if(e.key==='Enter'){e.preventDefault();CMDH.add(inp.value);hs.i=null;vnos()}
    else if(e.key==='?'){e.preventDefault();pomoc()}
    else if(e.key==='Escape'){inp.value='';paint()}
    else if(e.ctrlKey&&e.key==='z'){e.preventDefault();inp.value='end';vnos()}
    else if(e.key==='Tab'){e.preventDefault();tabTipka(inp,simPoziv(s),'ios',simHint(s),paint)}});
  term.addEventListener('click',()=>{if(!String(getSelection()))foc()});
  return{nazaj,vnesiVse,izberi(d){vp.preklic('');if(dev){histPoz(hist);stare[dev]={e:[...hist.childNodes],poz:hist._poz}}dev=d;s=opts.stanje(d);hist.innerHTML='';hist._poz=null;if(stare[d]){hist.append(...stare[d].e);hist._poz=stare[d].poz;histVrni(hist)}else s.zg.forEach(([p,r],i)=>zapis(p,r,'',zgHint(s.zg,i)));inp.value='';paint();poziv();if(window.innerWidth>900)foc()}}}
const zakajT=z=>z.ti?`ti: »${z.ti}«. Zakaj: ${z.t}`:z.t,simBarve=(d,r,pm,M,log)=>r.rows.map(x=>{const h=pm.has(d.dev+'|'+x.it.i);return razU(d.steps,x.it.i,'ios',x.ok?h?'o':'g':'r',x.ok?h?'s pomočjo':'':(x.e?'napačno, ':'manjka, ')+zakajT(simZakaj(M,x,log)))});
const zakajHtml=(b,t)=>`<span class="uc"><b>${b}</b> ${esc(t)}</span>`;
// pregled oddaje ene naprave: zahtevana konfiguracija po načinih, pri napačnih še uporabnikov vnos
function simPregled(d,M,r,s){
  const G=new Map();r.rows.forEach(x=>{const k=x.it.ctx;if(!G.has(k))G.set(k,[]);G.get(k).push(x)});
  const glava=c=>!c||c==='#'?'':c.split('>').map((_,i,A)=>{const it=M.items.find(y=>y.path===A.slice(0,i+1).join('>'));return it?ansOf(it.s):A[i]}).join(' → ');
  const zak=x=>{const z=simZakaj(M,x,s.log);return`<span class="ti">${z.ti?`ti: <code>${esc(z.ti)}</code> `:''}${esc(z.t)}${x.e&&!x.zakaj?uc(x.e,x.it):''}</span>`};
  const odvec=r.extra.filter(x=>!x.k),uc=(e,it)=>{const z=e.x.filter(y=>y!=='#'),o=simNacin(z);if(!it&&M.adr&&z.length){const p=drugPot(M,{path:z.map(exCanon).join('>'),done:new Set(r.rows.filter(x=>x.ok).map(x=>x.it)),alt:[]},e.r,e.c),t=p&&(p.zakaj||p.opomba);if(t)return zakajHtml(p.zakaj?'Zakaj:':'Dela, a ne šteje.',t)}return e.x[0]==='#'||z.length&&!o?'':UCINEK.html(UCINEK.oceni(e.r,`X(${o?o[1]:'config'})#`,rHintOf(z[0]),it?ansOf(it.s):null,ipNap(M)))};
  return`<details class="simr" data-dev="${esc(d.dev)}"${r.ok===r.n&&!odvec.length?'':' open'}><summary><b>${esc(d.dev)}</b> <span class="${r.ok===r.n?'dobro':'slabo'}">${r.ok} / ${r.n}</span></summary>
   <p class="simt"><button type="button" class="ghost" data-term="${esc(d.dev)}">Odpri terminal</button></p>${simVpisi(s,r)}
   ${[...G].map(([c,L])=>`${glava(c)?`<p class="simc"><code>${esc(glava(c))}</code></p>`:''}<ul class="simu${glava(c)?' zam':''}">${L.map(x=>`<li class="${x.ok?'ok':'ni'}"><span class="st" aria-label="${x.ok?'pravilno':'manjka ali napačno'}">${x.ok?'✓':'✗'}</span><div><code>${esc(ansOf(x.it.s))}</code>${x.ok?x.opomba?`<span class="ti">${esc(x.opomba)}</span>`:'':zak(x)}</div>${x.ok?'':ndot('cmd:'+cmdKey(d.steps,x.it.i,'ios'))}</li>`).join('')}</ul>`).join('')}
   ${odvec.length?`<p class="simc odv">Napačno ali odveč (tega rešitev nima):</p><ul class="simu zam">${odvec.map(x=>`<li class="ni"><span class="st">!</span><div><code>${esc(x.e.r)}</code><span class="ti">${esc(x.e.x.filter(y=>y!=='#').join(' → ')||'globalni način')}${uc(x.e)}</span></div></li>`).join('')}</ul>`:''}</details>`}
// kaj je uporabnik na napravi vpisal, vrstico za vrstico (zahteva: po oddaji preveriti, ali je ukaz res izpustil): ✓ šteje, ✗ napačno, ↺ pozneje odstranjeno ali zamenjano
function simVpisi(s,r){if(!s.zg.length)return'';const iz=L=>new Set([...L].flatMap(e=>e.od?[e,e.od]:[e])),X=iz(r.extra.map(x=>x.e)),V=iz(r.E),U=iz(r.upor),nv=t=>t.trim().replace(/\s+/g,' '),Z=[];let p=s.log.length-1;
  for(let i=s.zg.length-1;i>=0;i--){const[pr,raw]=s.zg[i],t=nv(raw);let k=tujIzpis(pr,raw,zgHint(s.zg,i))?'ni':'';if(p>=0&&(s.log[p].r===t||s.log[p].r===t.replace(/^do /i,''))){const e=s.log[p--];k=e.v||X.has(e)?'ni':U.has(e)?'ok':!V.has(e)&&!e.o&&e.x[0]!=='#'&&!/^no /i.test(e.c)?'st':''}Z.unshift([pr,raw,k])}
  return`<details class="simh"><summary>Kaj si vpisal (${Z.length})</summary><ul>${Z.map(([pr,raw,k])=>`<li class="${k}"><span class="st"${k?` role="img" aria-label="${{ok:'šteje',ni:'napačno',st:'pozneje odstranjeno ali zamenjano'}[k]}"`:''}>${{ok:'✓',ni:'✗',st:'↺'}[k]||''}</span><code><span class="pr">${esc(pr)}</span> ${esc(raw)}</code></li>`).join('')}</ul><p class="note">✓ šteje, ✗ napačno, ↺ pozneje odstranjeno ali zamenjano. Vrstice brez oznake samo odprejo način ali kaj pokažejo.</p></details>`}
// točke za izbiro algoritmov in protokolov (izbira.js)
const izbTab=o=>!o.vrste.length?'':`<h3>Tvoja izbira: ${o.t} / ${o.max} točk</h3><div class="scroll"><table class="dtab izbt"><thead><tr><th>Kaj</th><th>Izbral si</th><th>Točke</th><th>Zakaj</th></tr></thead><tbody>${o.vrste.map(x=>`<tr><th scope="row">${esc(x.ime)}</th><td>${x.ti.map(t=>`<code>${esc(t)}</code>`).join(', ')||'–'}</td><td>${x.t} / 5</td><td>${esc(x.zakaj)}${x.boljse?`. Največ točk: <code>${esc(x.boljse)}</code>`:''}</td></tr>`).join('')}</tbody></table></div><p class="note">Lestvica je po Ciscovih priporočilih za šifriranje. Ocenjevalec na tekmovanju ima lahko svojo.</p>`;
// tabela naslovov po napravah (kot na tekmovanju); slika je takrat brez naslovov
// naprave z enim naslovom brez imena vmesnika (računalniki, ponudnik) so skupaj v zadnji tabeli
function naslTab(tab){if(!tab.length)return'';const enost=d=>d.rows.every(r=>r[0]==='–'),A=tab.filter(d=>!enost(d)),B=tab.filter(enost);
  const T=(cap,h,R)=>`<table><caption>${esc(cap)}</caption><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr><td>${esc(r[0])}</td><td><code>${esc(r[1])}</code></td></tr>`).join('')}</tbody></table>`;
  return`<div class="ntab">${A.map(d=>T(d.dev,['Vmesnik','Naslov'],d.rows)).join('')}${B.length?T('Ostale naprave',['Naprava','Naslov'],B.flatMap(d=>d.rows.map(r=>[d.dev+(d.rows.length>1?` (proti ${r[2].split(' ')[0]})`:''),r[1]]))):''}</div>`}
const legHtml=(tt,out,tx)=>tt.tab.length||out.topo.legend||out.note?`<div class="xleg">${naslTab(tt.tab)}${[out.topo.legend,...(out.topo.legends||[])].filter(Boolean).map(L=>`<div class="scroll lgd">${tblHtml(L)}</div>`).join('')}${out.note?`<p class="note">${esc(tx(out.note))}</p>`:''}</div>`:'';
// navodila naloge po točkah kot na poli 2024: 1. razdelek → a. točka → i. zahteva (NAVODILA, data-scen.js); tx = popravek besedila (naslovi na sliki ali v tabeli)
function navHtml(H,tx,out,brez=[]){
  const D=H.devs.map(d=>d.dev),re=new RegExp('(?<![\\w-])('+[...D].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.-]/g,'\\$&')).join('|')+')(?![\\w-])','g'),T=t=>fmt(tx(t)).replace(re,'<span class="nd">$1</span>');
  const glava=out?`<p class="navd">${T(window.NAVTXT.glava(H,out))}</p>`:'';
  const oz=out&&tockeOzn(H,out),pk=(t,h,i)=>{const x=oz&&oz(t,i);return x?nalTekst(...x,h):h}; // klik na besedilo točke jo označi z rdečo piko
  return glava+window.NAVODILA(H).filter(x=>!brez.includes(x.k[0])).map((x,i)=>{const h=`${i+1}. ${esc(x.h)}`,l=`<ol class="navc">${x.L.map(t=>`<li>${pk(t,T(t.u))}${t.z.length?`<ol class="zah">${t.z.map((z,i)=>`<li>${pk(t,T(z),i)}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol>`;
    const osn=x.k[0]==='OSN'&&H.osn.length,t=h+(osn?' (vse naprave, ki jih nastavljaš)':'');return out?`<details class="navo" data-rz="${osn?'OSN':esc(x.h)}"${(osn?store.get('nav-osn',true):!navZap(H).includes(x.h))?' open':''}><summary>${t}</summary>${l}</details>`:`<h3>${t}</h3>${l}`}).join('')}
// razdelki, ki jih je uporabnik v tej nalogi zaprl (store 'nav-zap' = {t: odtis navodil, z: [naslovi]}); nova naloga ima vse odprte. Osnovne nastavitve so povsod enake, zato zanje velja 'nav-osn' za vse naloge
const navOdtis=H=>[...H.devs.map(d=>d.dev).join()+H.goal].reduce((n,c)=>(n*31+c.codePointAt(0))|0,7),navZap=H=>{const o=store.get('nav-zap',null);return o&&o.t===navOdtis(H)&&Array.isArray(o.z)?o.z:[]};
// okno z navodili v delovnem prostoru W: vsebina, zaprti razdelki ostanejo zaprti, višino daljših navodil lahko uporabnik poveča
function navPrikaz(W,H,Q,out){const g=W.querySelector('.xgoal'),mere=()=>{if(!g.classList.contains('vec')&&window.innerWidth>980&&g.scrollHeight>g.clientHeight+2){g.style.height=g.offsetHeight+'px';g.classList.add('vec')}};g.innerHTML=navHtml(H,Q.tx,out);
  g.querySelectorAll('.navo').forEach(o=>{o.ontoggle=()=>{const k=o.dataset.rz;if(k==='OSN')store.set('nav-osn',o.open);else store.set('nav-zap',{t:navOdtis(H),z:[...new Set(navZap(H).filter(x=>x!==k).concat(o.open?[]:[k]))]});mere()}});mere()}
// izbrana naprava: poudarjena na sliki in v navodilih
const napOznaci=(W,D,d)=>{W.querySelectorAll('.sdev').forEach(g=>{g.classList.toggle('sim',D.includes(g.dataset.sim));g.classList.toggle('izb',g.dataset.sim===d)});W.querySelectorAll('.xgoal .nd').forEach(e=>e.classList.toggle('on',e.textContent===d))};
// izbire na začetni strani scenarijev; IZB_FIX = vrednosti, ki so v načinu vedno enake
const NAC_IME={izpit:'Izpit',ekstrem:'Ekstremno',cel:'Cel config'};
const IZB_FIX={vodeno:{izb:false,osn:false,takoj:true,pom:true},vaja:{izb:false,osn:false,takoj:true},izpit:{},ekstrem:{st:false,takoj:false,pom:false},cel:{takoj:false}};
// velikost topologije (SCEN_VEL, data-scen.js): preprosta ima osnove (ime, SSH, gesla) vedno že nastavljene, da ostane le tema
const VELIKOSTI=[['preprosta','Preprosta','Okoli 3 naprave in 10 ukazov na vsako. Samo jedro teme, osnove so že nastavljene. Zahtevnejše teme (npr. IPsec) jih imajo več.'],['normalna','Normalna','Kot do zdaj: tema z nekaj dodatnimi ukazi, vsakič drugimi.'],['zahtevna','Zahtevna','Največja topologija z vsemi dodatnimi ukazi teme hkrati.']],velTop=()=>{const v=store.get('scen-vel','normalna');return VELIKOSTI.some(x=>x[0]===v)?v:'normalna'};
const izbire=n=>({...izbire0(n),...(velTop()==='preprosta'?{osn:false}:{})});
const izbire0=n=>({osn:store.get('scen-dostop',false),izb:store.get('scen-izb',true),st:store.get('scen-st',true),takoj:store.get('scen-takoj',true),pom:store.get('scen-pom',true),...IZB_FIX[n]});
const izbRaz=o=>(o.st?'':' brezst')+(o.pom?'':' brezpom'); // razreda delovnega prostora: skrijeta števec ukazov, Namig in Rešitev
// naslovi IP so na sliki ali v tabeli: izbira uporabnika (store 'scen-ip'), velja v vseh načinih in se lahko zamenja sredi vaje (stikalo #sip).
// Dokler ne izbere: v Vodeno na sliki, drugje v tabeli kot na tekmovanju. V Vodeno je tabela vedno (iz nje so razlage vrednosti).
const ipNa=vod=>store.get('scen-ip',null)||(vod||!store.get('scen-tab',true)?'slika':'tabela');
// Q = {TT, tt: {topo, tab} za prikaz, tx: popravi navodila}; slika() in leva() narišeta sliko in tabele, gumb() in vklopi(main, po) menjavo; besedilo z data-tx se ob menjavi popravi
function naslovi(out,vod,oblika=t=>t){
  const TT=window.TOPO_TAB(out.topo),Q={TT},beri=()=>{const s=ipNa(vod)==='slika';Q.naSliki=s;Q.tt=s?{topo:out.topo,tab:vod?TT.tab:out.topo.tab||[]}:{topo:TT.topo,tab:TT.tab};Q.tx=t=>s&&!vod?t||'':window.TAB_TXT(t)};beri();
  Q.slika=()=>scenSVG(oblika(Q.tt.topo));Q.leva=()=>`<div class="sscroll">${Q.slika()}</div><div class="legw">${legHtml(Q.tt,out,Q.tx)}</div>`;
  // stikalo z obema izbirama, trenutna je poudarjena
  Q.gumb=()=>`<div class="seg ipst" id="sip" role="group" aria-label="Naslovi IP"><span>IP</span>${[['slika','Na sliki'],['tabela','V tabeli']].map(([v,t])=>{const on=(v==='slika')===Q.naSliki;return`<button type="button" data-ip="${v}" class="${on?'on':''}" aria-pressed="${on}">${t}</button>`}).join('')}</div>`;
  Q.vklopi=(main,po)=>{const st=$('#sip'),B=[...st.querySelectorAll('[data-ip]')];B.forEach(b=>b.onclick=()=>{if((b.dataset.ip==='slika')===Q.naSliki)return;store.set('scen-ip',b.dataset.ip);beri();main.querySelector('.sscroll').innerHTML=Q.slika();main.querySelector('.legw').innerHTML=legHtml(Q.tt,out,Q.tx);main.querySelectorAll('[data-tx]').forEach(e=>{e.textContent=Q.tx(e.dataset.tx)});B.forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});if(po)po()})};
  return Q}
function viewScen(main){
  // id scenarija je tema ali več tem skupaj (»bgp+gre«, data-mix.js)
  const S=window.SCENS,mk=window.SCEN_P,dobi=window.SCEN_ID,pika=sc=>sc.ids?'':ndot('scen:'+sc.id,'ne znam');
  // vsaka druga »Nova topologija« (začenši s prvo) je izsek prave topologije SloSkills 2027 (data-2027.js); izbira »samo 2027« velja za vse
  // približen čas: ukazi naloge × tempo uporabnika (dnevnik: čas dela / vpisani ukazi zadnjih 60 dni; brez podatkov 20 s na ukaz)
  const tempo=()=>{const d=danK(),V=dnevVsota(store.get('dnevnik',{d:{}}),danPlus(d,-60),d);return V.vol>=200&&V.s?Math.min(60,Math.max(8,V.s/V.vol)):20},cilj=()=>{const m=store.get('scen-min',0);return Number.isInteger(m)&&m>0?m:0};
  const nacZ=()=>{const n=store.get('scen-nacin',store.get('scen-hard',false)?'izpit':'vaja');return n==='cel'?'izpit':n},obseg=(id,o,n)=>{const st=L=>L.reduce((q,x)=>q+x.steps.length,0);if(n==='vaja'||n==='vodeno')return st(o.tasks);const sc=dobi(id);
    return st(window.SCEN_HARD(sc,o,{osn:izbire(n).osn}).devs)+(n==='izpit'&&izbire(n).takoj?st(o.tasks.filter(t=>t.steps.some(s=>/^(do )?(show|ping) /.test(ansOf(s))))):0)};
  // koliko naprav izbrane teme nastaviš (store 'scen-nap' = {tema: N}, data-napr.js); 0 = vse, kjer v topologiji nastopa. daj vzame prvo topologijo, ki ustreza vsem številom, sicer najbližjo (napM = razlika)
  const napNaj=x=>(window.NAP_MAX[x]||[0,0])[store.get('scen-27',false)?1:0],nap=id=>{const N=store.get('scen-nap',{}),L=id.split('+');return window.SCEN_NAPU(L,Object.fromEntries(L.filter(x=>N[x]).map(x=>[x,Math.min(N[x],napNaj(x))])))},jeNap=id=>Object.keys(nap(id)).length>0,
   napP=(id,p)=>window.SCEN_NAPP(dobi(id),p,nap(id),store.get('scen-27',false)),
   // oba načina overjanja OSPF potrebujeta dve povezavi OSPF: če jih ta vrsta topologije nima, poskusi še drugo
   oba=id=>store.get('scen-ospfkey',true)==='oba'&&/ospf|redist/.test(id),obaT=(id,p,i)=>{if(oba(id)&&i>7&&!store.get('scen-27',false))p.t27=i%2===0;return p},
   daj=(id,nov)=>{const N=nap(id),ob=oba(id);if(!Object.keys(N).length&&!ob)return window.SCEN_GEN(dobi(id),nov());let b,bm=1e9;const kon=Date.now()+400;for(let i=0;i<150&&bm&&(i<20||Date.now()<kon);i++){const o=window.SCEN_GEN(dobi(id),napP(id,obaT(id,nov(),i))),m=window.SCEN_NAPM(o,id.split('+'),N)+(o.keyM||0)/2;if(m<bm){b=o;bm=m}}b.napM=bm;return b};
  const velNova=(id,addr,t27)=>window.SCEN_VEL(dobi(id),velTop(),i=>{const pre=velTop()==='preprosta',p=mk(Math.random,addr&&!(pre&&i%2));p.t27=store.get('scen-27',false)||(pre?i%4===0&&t27:t27);p.pravi=store.get('scen-27',false);p.dod={n:store.get('scen-dop',{})};p.ospfkey=store.get('scen-ospfkey',true);p.loci=true;p.dostop=store.get('scen-dostop',false);return napP(id,obaT(id,p,i))});
  const osnutek=(id,addr,t27,vsi)=>daj(id,()=>{const p=mk(Math.random,addr);p.t27=t27;p.pravi=store.get('scen-27',false);p.dod={n:store.get('scen-dop',{}),vsi};p.ospfkey=store.get('scen-ospfkey',true);p.loci=true;p.dostop=store.get('scen-dostop',false);return p}),minut=(u,t=tempo())=>Math.max(1,Math.round(u*t/60));
  // odštevanje v izpitu: izbrani čas, če naloga gre vanj in ga res doseže, sicer ocena po tempu (najmanj 2 min)
  const meja=(id,o,n)=>{const e=Math.max(2,minut(obseg(id,o,n))),m=cilj();return 60*(m&&e<=m*1.12&&e>=m*.7?m:e)},poMeji=(v,m)=>`Čas: ${uraF(v)} od ${uraF(m)} · ${v<=m?'pravočasno':`zamuda ${uraF(v-m)}`}`;
  // razpon trajanja izbranih tem v načinu n (vzorec topologij)
  const razpon=(id,n)=>{const a=store.get('scen-addr',true),A=[];const V=velTop()!=='normalna';let naj=null;for(let i=0;i<(V?3:jeNap(id)?6:14);i++){const o=V?velNova(id,a,i%2===0):osnutek(id,a,i%2===0||store.get('scen-27',false),store.get('scen-dodvsi',false)),m=window.SCEN_NAPM(o,id.split('+'),nap(id));A.push(obseg(id,o,n));if(!naj||m<naj.m)naj={m,o}}
    const N=nap(id),S=window.SCEN_NAPST(naj.o,id.split('+'));return[minut(Math.min(...A)),minut(Math.max(...A)),naj.m?Object.keys(N).filter(x=>S[x]!==N[x]).map(x=>[x,S[x]]):[]]};
  // izbrane teme so v nalogi vedno vse (zahteva uporabnika); če je čas zanje prekratek, velja najkrajša naloga z vsemi temami
  const Z27={},je27=id=>store.get('scen-27',false)||!Z27[id];
  // med več osnutki naključni, ki je časovno dovolj blizu, sicer najbližji; če so vsi prekratki, še z vsemi dodatnimi ukazi teme
  const poCasu=(id,addr,t27,m)=>{const T=m*60/tempo(),n=nacZ(),K=[],kon=Date.now()+300,vsi=store.get('scen-dodvsi',false),daj=(v,z=t27)=>{for(let i=0;i<30&&(!i||Date.now()<kon);i++){const o=osnutek(id,addr,z,v),u=obseg(id,o,n);K.push([o,Math.abs(u-T)/T+10*(o.napM||0),u])}};
    daj(vsi);if(!vsi&&K.every(x=>x[2]<T*.9))daj(true);if(!store.get('scen-27',false)&&K.every(x=>x[1]>.2))daj(vsi,!t27);const D=K.filter(x=>x[1]<.12),x=D.length?D[Math.floor(Math.random()*D.length)]:K.sort((a,b)=>a[1]-b[1])[0];x[0].cas=minut(x[2]);return x[0]};
  const nova=(id,addr)=>{const t27=Z27[id]=je27(id);
    // dodatni ukazi teme se menjajo: najprej tisti, ki jih je bilo do zdaj najmanj (scen-dop = {dodatek: kolikokrat})
    const D=store.get('scen-dop',{});const m=cilj(),o=velTop()!=='normalna'?velNova(id,addr,t27):m?poCasu(id,addr,t27,m):osnutek(id,addr,t27,store.get('scen-dodvsi',false));if(o.dop&&o.dop.length){o.dop.forEach(x=>{D[x]=(D[x]||0)+1});store.set('scen-dop',D)}return o},zn27=o=>(o.t27?'<span class="zn27" title="Prava imena naprav in vrata iz Konfiguracije 2027">SloSkills 2027</span>':'')+(o.cas?`<span class="note" title="Ocena po tvojem tempu iz dnevnika${cilj()&&o.cas>cilj()*1.12?`. Za ${cilj()} min je v nalogi preveč, to je najkrajša z vsemi izbranimi temami`:''}">≈ ${o.cas} min</span>`:'');
  function start(){
    scZapri();const SL=scBeri(localStorage);
    DELO=null;const DS=window.DODATNO.scen,PO=window.SCEN_PODR,podr=store.get('scen-podr',''),teme=new Set(store.get('scen-teme',null)||[store.get('scen-tema','ospf')]),kljuk=([k,h,t])=>`<label class="chk" title="${t}"><input type="checkbox" data-izb="${k}"> ${h}</label>`,nac=nacZ(),R=store.get('scen-res',{}),RH=store.get('scen-hard-res',{}),RE=store.get('scen-ekst-res',{}),RC=store.get('scen-cel-res',{}),RV=store.get('scen-vod',{}),sv=simNalozi();
    main.innerHTML=`<section class="band narrow"><h1>Scenariji</h1>
     <p class="lead">Izberi eno temo ali več tem hkrati: združijo se v eno topologijo, v kateri delajo skupaj (npr. tunel GRE prek naslovov, ki jih oglaša BGP). Vsaka druga topologija je del prave topologije SloSkills 2027, ostale imajo vsakič nova imena in vmesnike. Naslovi so vsakič drugi.</p>
     <div class="chips" role="group" aria-label="Področje">${[['','Vse'],...PO.filter(p=>p[0]!=='oboje')].map(([v,h])=>`<button type="button" class="chip${v===podr?' on':''}" data-podr="${v}" aria-pressed="${v===podr}">${h}</button>`).join('')}</div>
     <div class="scats" role="group" aria-label="Teme">${PO.map(([pid,h,o,L])=>`<p class="skup" data-sk="${pid}">${h} <span>${o}</span></p>${L.map(id=>S.find(x=>x.id===id)).sort((x,y)=>DS.includes(x.id)-DS.includes(y.id)).map(x=>{const r=R[x.id];return`<label class="scat" data-sk="${pid}"><input type="checkbox" name="scat" value="${x.id}" ${teme.has(x.id)?'checked':''}><i class="kljuk" aria-hidden="true"></i>${ndot('scen:'+x.id)}<b>${esc(x.name)} ${znP(x.id,'scen')}</b>${kratList(x.name).map(k=>`<span class="kfull">${esc(KR[k][0])}</span>`).join('')}<span>${esc(x.desc)}</span>${DS.includes(x.id)?'<span class="dodz">Dodatno – ni bilo na poli 2024</span>':''}${RV[x.id]?'<em>Vodeno: predelano</em>':''}${r?`<em>Zadnjič: ${esc(r.ok)} / ${esc(r.n)} brez napak</em>`:''}${RH[x.id]?`<em>Izpit: ${esc(RH[x.id].ok)} / ${esc(RH[x.id].n)} naprav brez napak</em>`:''}${RE[x.id]?`<em>Ekstremno: ${Math.round(100*RE[x.id].ok/RE[x.id].n)} % (${esc(RE[x.id].ok)} / ${esc(RE[x.id].n)})</em>`:''}${RC[x.id]?`<em>Cel config: ${Math.round(100*RC[x.id].ok/RC[x.id].n)} %</em>`:''}${/^(ospf|redist)/.test(x.id)?`<span class="napr" role="group" aria-label="Šifriranje OSPF" title="Overjanje sosedov OSPF s ključem"><span>Šifriran OSPF (s ključem), lahko oboje hkrati</span>${[['1','Naključno'],['kc','Key chain'],['md5','MD5'],['0','Brez']].map(([v,t])=>`<button type="button" data-okl="${v}">${t}</button>`).join('')}</span>`:''}${window.NAP_MAX[x.id]?`<span class="napr" role="group" aria-label="Na koliko napravah nastaviš ${esc(window.SCEN_IME[x.id])}"><span>Na koliko napravah</span>${Array.from({length:window.NAP_MAX[x.id][0]+1},(_,n)=>`<button type="button" data-nap="${n}">${n||'vse'}</button>`).join('')}</span>`:''}</label>`}).join('')}${pid==='switching'?`<label class="scat" data-sk="switching"><input type="checkbox" data-izb="dostop"><i class="kljuk" aria-hidden="true"></i><b>Osnove in dostop ${znL(true,2022)} ${znL(true,2024)}</b><span>Ime, gesla, SSH, konzola in VTY ter sporočilo dneva na vsaki napravi. Doda se k izbranim temam. Brez te kartice je to že nastavljeno.</span><span class="dodz">V načinih Vodeno in Vaja samo pri temah Upravljanje, ACL in IPv6</span></label>`:''}`).join('')}</div>
     <p class="skup">Način</p><div class="nacini" role="radiogroup" aria-label="Način">${[['vodeno','Vodeno','Za temo, ki je še ne poznaš: razlaga, nato ukaz za ukazom – kaj vpišeš, zakaj in od kod je vrednost. Po vsakem koraku vidiš, kaj se je spremenilo.'],['vaja','Vaja','Navodilo za vsak korak posebej: piše, kaj narediš, ukaz napišeš sam. Napako vidiš takoj, na voljo so namigi in rešitve.'],['izpit','Izpit','Samo navodila naloge, po točkah kot na poli 2024. Vsako napravo nastaviš v celoti. Spodaj izbereš, kaj vidiš med reševanjem.'],['ekstrem','Ekstremno','Simulator: samo navodila in tabela naslovov. Ne pove, kaj je prav in koliko ukazov manjka. Rezultat dobiš šele po oddaji.']].map(([v,h,t])=>`<label class="scat"><input type="radio" name="nacin" value="${v}" ${v===nac?'checked':''}><b>${h}</b><span>${t}</span></label>`).join('')}</div>
     <p class="skup">Topologija</p><div class="nacini" role="radiogroup" aria-label="Velikost topologije" id="svel">${VELIKOSTI.map(([v,h,t])=>`<label class="scat"><input type="radio" name="svel" value="${v}"${v===velTop()?' checked':''}><b>${h}</b><span>${t}</span></label>`).join('')}</div>
     <p class="skup">Naslovi IP</p><div class="nacini" role="radiogroup" aria-label="Naslovi IP" id="sipn">${[['slika','Na sliki','Naslovi so napisani ob vmesnikih na sliki topologije.'],['tabela','V tabeli','Na sliki so samo naprave in vrata, naslovi so v tabeli – kot na tekmovanju.']].map(([v,h,t])=>`<label class="scat"><input type="radio" name="sip" value="${v}"><b>${h}</b><span>${t}</span></label>`).join('')}</div>
     <p class="skup">Kaj je v nalogi</p><p class="lnav wrap izbk">${[['addr','Naslavljanje vmesnikov','Izklopljeno: naslovi IPv4 fizičnih vmesnikov in Loopback0 so že nastavljeni'],['izb','Algoritme in protokole izberem sam','Navodila jih ne povedo, kot na testni poli. Sprejeta je vsaka veljavna izbira, za varnejšo dobiš več točk (Ekstremno, Cel config in Izpit brez sprotnega preverjanja)']].map(kljuk).join('')}
      <label class="chk" title="S pravimi naslovi iz Konfiguracije 2027. Sicer je iz nje vsaka druga topologija, naslovi pa so vsakič drugi"><input type="checkbox" id="s27" ${store.get('scen-27',false)?'checked':''}> Samo topologija SloSkills 2027</label>
      <label class="chk" title="Sicer vsaka topologija dobi nekaj dodatnih ukazov teme; najprej tiste, ki si jih vadil najmanjkrat"><input type="checkbox" id="sdv" ${store.get('scen-dodvsi',false)?'checked':''}> Vsi ukazi teme hkrati</label></p>
     <p class="skup">Približen čas</p><div class="chips kolk" role="group" aria-label="Približen čas">${[[0,'Kolikor nanese'],...[10,20,30,45,60,90].map(m=>[m,m+' min'])].map(([m,h])=>`<button type="button" class="chip" data-min="${m}">${h}</button>`).join('')}<label class="chk">Po izbiri <input type="text" inputmode="numeric" id="smin" maxlength="3" size="3" autocomplete="off"> min</label></div><p class="note" id="sminp" aria-live="polite"></p>
     <p class="skup">Kaj vidiš med reševanjem <span id="izbn"></span></p><p class="lnav wrap izbk">${[['st','Koliko ukazov še manjka','Števec ukazov nad terminalom'],['takoj','Po Enter, ali je ukaz pravilen','Izklopljeno: napake vidiš šele po oddaji'],['pom','Namig in Rešitev','Gumba nad terminalom']].map(kljuk).join('')}</p>
     ${sv?`<p class="lnav wrap"><button type="button" class="ghost" id="snad">Nadaljuj ${(NAC_IME[(sv.o||{}).nac]||'Ekstremno').toLowerCase()}: ${esc(dobi(sv.id).name)} (vpisanih ukazov: ${simStej(sv)})</button></p>`:''}
     ${SL&&SL.T?`<p class="lnav wrap"><button type="button" class="ghost" id="snads">Nadaljuj ${{vodeno:'vodeno',vaja:'vajo',izpit:'izpit'}[SL.nac]}: ${esc(dobi(SL.id).name)}</button></p>`:''}
     <div class="sizb"><div class="sizt" aria-live="polite"></div><button type="button" class="ghost" id="spoc">Počisti</button><button type="button" class="btn" id="sgo">Nova topologija →</button></div></section>`;
    // področje: routing ali switching (skupne teme so pri obeh); izbira ostane shranjena
    const pokPodr=p=>{main.querySelectorAll('[data-sk]').forEach(e=>{e.hidden=!!p&&e.dataset.sk!==p&&e.dataset.sk!=='oboje'});main.querySelectorAll('[data-podr]').forEach(b=>{const on=b.dataset.podr===p;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});};
    // približen čas: koliko nanesejo izbrane teme in kaj se zgodi pri izbranem času
    function casUI(){const m=cilj(),L=S.filter(x=>teme.has(x.id)).map(x=>x.id),e=$('#sminp');main.querySelectorAll('[data-min]').forEach(b=>{const on=+b.dataset.min===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});if(!L.length){e.textContent='';return}
      const [a,b,ne]=razpon(L.join('+'),main.querySelector('[name=nacin]:checked').value),t=`Izbrane teme nanesejo približno ${a===b?a:`${a}–${b}`} min (${Math.round(tempo())} s na ukaz${dnevVsota(store.get('dnevnik',{d:{}}),danPlus(danK(),-60),danK()).vol>=200?', tvoj tempo iz dnevnika':''}).`;
      $('#snapn').textContent=ne.length?`Vseh števil hkrati ni mogoče doseči: ${ne.map(([x,n])=>`${window.SCEN_IME[x]} bo na ${napBes(n)}`).join(', ')}.`:'';
      e.textContent=t+(!m?'':m<a*.87?` ${m} min je premalo${L.length>1?' za vse teme':''}, zato dobiš najkrajšo nalogo${L.length>1?' z vsemi izbranimi temami':''}: približno ${a} min.`:m>b*1.15?' Za daljšo nalogo dodaj še kakšno temo.':'')+(/^(izpit|ekstrem|cel)$/.test(main.querySelector('[name=nacin]:checked').value)?' Čas se odšteva kot na tekmovanju.':'')}
    main.querySelectorAll('[data-min]').forEach(b=>{b.onclick=()=>{store.set('scen-min',+b.dataset.min);if(+b.dataset.min&&velTop()!=='normalna'){store.set('scen-vel','normalna');velUI()}$('#smin').value=+b.dataset.min||'';casUI()}});
    $('#smin').value=cilj()||'';$('#smin').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'');store.set('scen-min',+e.target.value||0);if(+e.target.value&&velTop()!=='normalna'){store.set('scen-vel','normalna');velUI()}casUI()};
    // število naprav na kartici izbrane teme; OSPF in OSPF območja sta isti nalogi, zato imata skupno število
    const OKL={1:true,0:false};let casT=0;const napBes=n=>`${n} ${n===1?'napravi':'napravah'}`,napUI=()=>{const L=izb(),N=L.length?nap(L.join('+')):{};main.querySelectorAll('.napr').forEach(g=>{const x=g.closest('.scat').querySelector('input').value;g.querySelectorAll('[data-nap]').forEach(b=>{const n=+b.dataset.nap,on=n===(N[x]||0);b.hidden=n>napNaj(x);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});g.querySelectorAll('[data-okl]').forEach(b=>{const v=store.get('scen-ospfkey',true),k=b.dataset.okl,on=(OKL[k]??k)===v||v==='oba'&&!(k in OKL);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})})};
    main.querySelector('.scats').addEventListener('click',e=>{const b=e.target.closest('[data-nap]'),k=e.target.closest('[data-okl]');if(k){const v=k.dataset.okl,z=store.get('scen-ospfkey',true),A=new Set(z==='oba'?['kc','md5']:[z]);if(v in OKL)store.set('scen-ospfkey',OKL[v]);else{A.has(v)?A.delete(v):A.add(v);store.set('scen-ospfkey',A.has('kc')&&A.has('md5')?'oba':A.has('kc')?'kc':A.has('md5')?'md5':false)}}if(!b){if(e.target.closest('.napr'))e.preventDefault();if(k)kazi();return}e.preventDefault();const x=b.closest('.scat').querySelector('input').value,N={...store.get('scen-nap',{})},P=['ospf','ospfarea'];(P.includes(x)&&P.every(y=>teme.has(y))?P:[x]).forEach(y=>{if(+b.dataset.nap)N[y]=+b.dataset.nap;else delete N[y]});store.set('scen-nap',N);kazi()});
    // izbrane teme (tudi tiste, ki jih filter področja skrije) in zadnji rezultat za to kombinacijo
    const dost=()=>velTop()!=='preprosta'&&store.get('scen-dostop',false),izb=()=>S.filter(x=>teme.has(x.id)).map(x=>x.id),kazi=()=>{const L=izb(),id=L.join('+'),r=[[R[id],'zadnjič','nalog'],[RH[id],'izpit','naprav']].filter(x=>x[0]).map(([x,h,k])=>`${h} ${x.ok} / ${x.n} ${k} brez napak`).concat(RE[id]?[`ekstremno ${Math.round(100*RE[id].ok/RE[id].n)} %`]:[],RC[id]?[`cel config ${Math.round(100*RC[id].ok/RC[id].n)} %`]:[],RV[id]?['vodeno predelano']:[]);
      $('.sizt',main).innerHTML=L.length?`${L.map(x=>`<button type="button" class="chip on" data-ven="${x}" title="${nap(id)[x]?`Nastaviš na ${napBes(nap(id)[x])}. `:''}Odstrani temo">${esc(window.SCEN_IME[x])}${nap(id)[x]?` (${nap(id)[x]})`:''} <span aria-hidden="true">✕</span></button>`).join('')}${dost()?'<button type="button" class="chip on" data-ven="dostop" title="Odstrani ime, gesla in SSH">Osnove in dostop <span aria-hidden="true">✕</span></button>':''}<span class="note" id="snapn"></span><span class="note">${esc([L.length>1?'ena skupna topologija':'',...(L.length>1?r:[])].filter(Boolean).join(' · '))}</span>`:'<span class="note">Izberi vsaj eno temo.</span>';
      $('#sgo').disabled=!L.length;$('#spoc').hidden=L.length<2;main.querySelectorAll('[name=scat]').forEach(e=>{e.checked=teme.has(e.value)});napUI();clearTimeout(casT);if(L.length&&jeNap(id))casT=setTimeout(()=>{if($('#sminp'))casUI()},40);else casUI()};
    main.querySelector('.scats').onchange=e=>{if(e.target.name!=='scat')return;e.target.checked?teme.add(e.target.value):teme.delete(e.target.value);kazi()};
    $('.sizt',main).onclick=e=>{const b=e.target.closest('[data-ven]');if(b){if(b.dataset.ven==='dostop'){store.set('scen-dostop',false);main.querySelector('[data-izb=dostop]').checked=false}teme.delete(b.dataset.ven);kazi()}};$('#spoc').onclick=()=>{teme.clear();kazi()};kazi();
    pokPodr(podr);main.querySelectorAll('[data-podr]').forEach(b=>{b.onclick=()=>{store.set('scen-podr',b.dataset.podr);pokPodr(b.dataset.podr)}});
    const nacin=()=>main.querySelector('[name=nacin]:checked').value,sync=()=>{const n=nacin(),V={...izbire(n),addr:store.get('scen-addr',true),dostop:store.get('scen-dostop',false)};main.querySelectorAll('[data-izb]').forEach(e=>{const k=e.dataset.izb;e.checked=V[k];e.disabled=k in IZB_FIX[n]||k==='dostop'&&velTop()==='preprosta';e.closest('.chk,.scat').classList.toggle('off',e.disabled)});$('#izbn').textContent=n==='ekstrem'?'Ekstremno je vedno brez teh pomoči; za svojo kombinacijo izberi Izpit.':'';$('#sipn').querySelectorAll('input').forEach(e=>{e.checked=e.value===ipNa(n==='vodeno')})};$('#sipn').onchange=e=>store.set('scen-ip',e.target.value);main.querySelector('.nacini').onchange=()=>{sync();casUI()};
    // velikost in čas določata obseg oba, zato velja samo zadnja izbira
    const velUI=()=>{const v=velTop(),x=v!=='normalna';$('#svel').querySelectorAll('input').forEach(e=>{e.checked=e.value===v});$('#sdv').disabled=x;$('#sdv').checked=v==='zahtevna'||!x&&store.get('scen-dodvsi',false);$('#sdv').closest('.chk').classList.toggle('off',x);sync();kazi()};
    $('#svel').onchange=e=>{store.set('scen-vel',e.target.value);if(e.target.value!=='normalna'){store.set('scen-min',0);$('#smin').value=''}velUI()};main.querySelectorAll('[data-izb]').forEach(e=>{e.onchange=()=>{store.set('scen-'+e.dataset.izb,e.checked);e.dataset.izb==='dostop'?kazi():casUI()}});$('#s27').onchange=e=>{store.set('scen-27',e.target.checked);kazi()};$('#sdv').onchange=e=>{store.set('scen-dodvsi',e.target.checked);casUI()};velUI();
    if(sv)$('#snad').onclick=()=>playEkst(sv.id,sv);if($('#snads'))$('#snads').onclick=()=>nadaljuj(SL);
    $('#sgo').onclick=()=>{const L=izb(),a=store.get('scen-addr',true),n=nacin(),sim=n==='ekstrem'||n==='izpit'&&!izbire(n).takoj;if(!L.length)return;if(sim&&sv&&simStej(sv)&&!confirm(`Začeta naloga (${dobi(sv.id).name}, vpisanih ukazov: ${simStej(sv)}) se bo zavrgla. Začnem novo?`))return;
      store.set('scen-teme',L);store.set('scen-nacin',n);store.set('scen-27',$('#s27').checked);if(velTop()==='normalna')store.set('scen-dodvsi',$('#sdv').checked);const id=L.join('+');sim?playEkst(id,null,{...izbire(n),nac:n}):n==='izpit'?playHard(id):n==='vodeno'?playVod(id,a):play(id,a)};
    $('#sgo').focus();
  }
  // zapis naloge (scOdpri) → ista naloga na istem mestu; pokvarjen zapis se zavrže
  function nadaljuj(o){try{const r=scRaz(o);scStara(r.out);(r.nac==='izpit'?playHard:r.nac==='vodeno'?(i,q,s)=>playVod(i,r.addr,q,s):(i,q,s)=>play(i,r.addr,q,s))(r.id,r.out,r);return true}catch(e){console.error(e);SCZ=null;scDaj(sessionStorage,null);scDaj(localStorage,null);start();return false}}
  const SHR='Napredek je shranjen, nadaljuješ na začetni strani.';
  // vodeno: razlaga teme, nato ukaz za ukazom (kaj, zakaj, od kod je vrednost – data-vodeno.js); show kaže samo to, kar je uporabnik že vpisal na vseh napravah
  // »Ali bi omrežje delovalo« na koncu vsakega scenarija (deluje.js); kfg(naprava) = ukazi, ki so res na napravi, Z = zahteve z oznako ok
  const delPregled=(out,KD,A,Z)=>{try{return mrDelHtml(mrDeluje(A(),mrScen(out,d=>KD[d],d=>KD[d]),Z.filter(z=>!/^(do )?(show|ping|traceroute) /i.test(z.c))),esc)}catch(e){console.error(e);return''}};
  const odvNa=L=>(L||[]).filter(x=>!x.nic).map(x=>({r:x.c,c:x.c,x:x.x,...(x.o?{o:1}:{})}));
  // Vodeno in Vaja: naloge po korakih; preskočen korak ni nastavljen
  const delNaloge=(out,KD,tasks,cur)=>{const ST={},OD=[],T={},G={},dod=[];tasks.forEach((t,i)=>{const S=ST[t.dev]=ST[t.dev]||[],c=cur(i),g=G[t.dev]=G[t.dev]||new Set();OD[i]=S.length;S.push(...t.steps);if(!c)return;c.done.forEach(q=>{const b=c.b&&c.b[q];if(b?b.c!=='s':!c.skip)g.add(OD[i]+q)});const L=odvNa(c.odv);if(L.length)dod.push({d:t.dev,L})});
    Object.keys(ST).forEach(d=>{T[d]=examModel(ST[d])});const ima=(d,it)=>it.I.some(q=>G[d].has(q));return delPregled(out,KD,()=>mrVodeno(out,KD,T,ima,dod),Object.keys(T).flatMap(d=>T[d].items.map(it=>({dev:d,c:ansOf(it.s),x:it.ctx,ok:ima(d,it)}))))};
  function playVod(id,addr,again,sv){
    const V=window.VODENO,sc=dobi(id),pikaT=(t,h)=>nalTekst(nalIme(t,sc.name),nalUkazi([t]),esc(h));delo({ime:'vodeni scenarij',start,shr:SHR,konec:()=>k>=tasks.length});const ids=id.split('+'),out=again||nova(id,addr),Q=naslovi(out,true,T=>({...T,zones:(T.zones||[]).filter(z=>!/^(OSPF|EIGRP|area)/.test(z.label))})),TT=Q.TT,tx=t=>Q.tx(t);
    const tasks=out.tasks.map(t=>({...t,steps:V.koraki(t),v:V.korak(t)||{z:'',g:''},ime:t.title.endsWith(' '+t.dev)?t.title.slice(0,-t.dev.length-1).replace(/ na$/,''):t.title,kon:false,fin:false})),CU=[];let k=-1,zad=-1,zap=!!(sv&&sv.zap);if(sv)sv.T.forEach((x,i)=>{Object.assign(tasks[i],{kon:x.kon,fin:x.fin});CU[i]=x.cur});const nasl=()=>naslK(k,tasks.length,i=>tasks[i].fin);
    const KD=mrKd(sc,out),TM={},OD=[],ST={};tasks.forEach((t,i)=>{const S=ST[t.dev]=ST[t.dev]||[];OD[i]=S.length;S.push(...t.steps)});Object.keys(ST).forEach(d=>{TM[d]=examModel(ST[d])});
    const mreza=(j,done,dod)=>{const G={};tasks.forEach((t,i)=>{const S=G[t.dev]=G[t.dev]||new Set();const x=niz.tr(i)||(CU[i]&&{ima:q=>CU[i].done.includes(q)});t.steps.forEach((_,q)=>{if(i<j||(i===j?done(q):x&&x.ima(q)))S.add(OD[i]+q)})});return mrVodeno(out,KD,TM,(d,it)=>it.I.some(q=>G[d].has(q)),dod)};
    main.innerHTML=`<section class="band scen-wrap xwork vod${store.get('vod-skrij',false)?' skrij':''}${izbRaz(izbire('vodeno'))}"><div class="scol"><div class="shead"><h1>Vodeno: ${esc(sc.name)}</h1>${zn27(out)}${pika(sc)}${Q.gumb()}<button type="button" class="ghost" id="snew">Nova topologija</button><button type="button" class="ghost" id="sback">Teme</button></div>
      ${Q.leva()}<p class="ptxv">${kopScen(sc,out,false)}${ptxGumb([['Packet Tracer',ptxScen(sc,out,false)]])}</p></div>
      <div class="sright"><div class="gtop">${crtice(tasks.length,i=>tasks[i].title+(tasks[i].title.includes(tasks[i].dev)?'':' – '+tasks[i].dev),odsNaloge(tasks))}<label class="chk" title="Ukaz se skrije; ostanejo navodilo, namig in rešitev"><input type="checkbox" id="vskrij" ${store.get('vod-skrij',false)?'checked':''}> Skrij ukaze</label><button type="button" class="ghost" id="vuvod">Razlaga teme</button></div><article class="kar" id="kar" tabindex="-1"></article></div></section>`;
    const W=main.querySelector('.xwork'),kar=$('#kar');xwSee(W);const niz=Niz(kar);let akt=null;
    Q.vklopi(main,()=>{obm(zadO);oznaci(...zadD)});$('#snew').onclick=()=>playVod(id,addr);$('#sback').onclick=start;$('#vuvod').onclick=()=>uvod();crtKlik(main,i=>{k=i;card()});$('#vskrij').onchange=e=>{store.set('vod-skrij',e.target.checked);W.classList.toggle('skrij',e.target.checked);if(akt)akt.focus()};
    const dots=()=>crtBarve(main,k,i=>tasks[i].kon?'ok':'');
    // na sliki obkroži, kje teče kateri protokol: v uvodu vse izbrane teme, pri nalogi samo tisto, kar naloga nastavlja
    const OB=mrObmocja(TT.topo,TT.tab,KD,out.pre).map((r,i)=>({...r,i})),OT=OB.filter(r=>OBM_P[r.p][0].some(x=>ids.includes(x)));[...OT,...OB.filter(r=>!OT.includes(r))].forEach((r,i)=>{r.b=i%6+1});
    let zadO=[],zadD=['',[]];const obm=R=>obmRisi(W.querySelector('svg.scen'),Q.tt.topo,zadO=R),obmN=t=>{if(t.obm)return[{...t.obm,p:'dop',i:'d',b:1}];const c=t.steps.map(ansOf);if(c.every(x=>/^(do )?(show|ping|traceroute) |^end$/.test(x)))return OT;const M=OB.filter(r=>c.some(x=>OBM_P[r.p][1].test(x))),d=M.filter(r=>r.N.includes(t.dev)||r.L.some(i=>TT.topo.links[i].a===t.dev||TT.topo.links[i].b===t.dev));return d.length?d:M};
    // na sliki in v tabelah označi napravo in vrednosti trenutnega ukaza
    const oznaci=(dev,K=[])=>{zadD=[dev,K];W.querySelectorAll('.sdev').forEach(g=>g.classList.toggle('izb',g.dataset.sim===dev));const A=new Set(K.flatMap(x=>x.a)),N=K.map(x=>x.v.replace(/^(AS|VLAN) /,'')).filter(x=>/^\d/.test(x)&&!/^(255|0)\./.test(x));let prva=null;
      W.querySelectorAll('.ntab tbody tr').forEach(r=>{const on=A.has(r.querySelector('code').textContent);r.classList.toggle('vr',on);if(on)prva=prva||r});W.querySelectorAll('.ntab table').forEach(t=>t.classList.toggle('izb',t.caption.textContent===dev));
      W.querySelectorAll('.lgd td').forEach(c=>{const on=N.some(x=>(' '+c.textContent+' ').split(/[ ,;/]+/).includes(x));c.classList.toggle('vr',on);if(on)prva=prva||c});
      const L=W.querySelector('.xleg');if(L&&prva&&L.scrollHeight>L.clientHeight){const b=prva.getBoundingClientRect(),o=L.getBoundingClientRect();if(b.top<o.top||b.bottom>o.bottom)L.scrollTop+=b.top-o.top-L.clientHeight/3}};
    const ukaz=(t,i)=>{const c=ansOf(t.steps[i]),K=V.kje(c,t.dev,TT.tab,out.topo),x=V.ukaz(c,t.dev,t.title)||(explain(c,'ios')||{}).t||'';t.K=K;oznaci(t.dev,K);
      return`<b class="vn">${pikT('cmd:'+cmdKey(t.steps,i,'ios'),esc(tx(t.steps[i][1])))}</b><code class="vc">${esc(c)}</code><span class="vz">${fmt(x)}</span>${K.length?`<span class="vk">${K.map(y=>`<span><code>${esc(y.v)}</code> ${esc(y.t)}</span>`).join('')}</span>`:''}`};
    // uvod: kakšno težavo tema rešuje, kako deluje, pojmi in načrt dela
    function uvod(){
      const nacrt=[];tasks.forEach(t=>{const g=nacrt.find(x=>x[0]===t.ime);g?g[1].includes(t.dev)||g[1].push(t.dev):nacrt.push([t.ime,[t.dev]])});const j=k<0?zad:k;zad=j;k=-1;dots();oznaci('');akt=null;obm(OT);const zak=new Set();
      kar.innerHTML=`<div class="vuvod">${OT.length?`<h3>Kje se kaj uporablja</h3><ul class="vkje">${OT.map(r=>{const z=zak.has(r.p)?'':OBM_P[r.p][2];zak.add(r.p);return`<li data-o="${r.i}" tabindex="0" style="--c:var(--ob${r.b})"><b>${esc(r.ime)}</b> <span class="note">${esc(obmKje(TT.topo,r))}</span>${z?`<span>${esc(z)}</span>`:''}</li>`}).join('')}</ul>`:''}${ids.map((x,i)=>{const u=V.UVOD[x],A=animOf(V.anim(x));return`<details class="vtema"${i?'':' open'}><summary>${esc(window.SCEN_IME[x])}</summary>${kratBox(window.SCEN_IME[x])}<p>${fmt(u.p)}</p><h3>Kako deluje</h3><ul>${u.k.map(y=>`<li>${fmt(y)}</li>`).join('')}</ul><h3>Pojmi</h3><dl>${u.b.map(([a,b])=>`<dt>${fmt(a)}</dt><dd>${fmt(b)}</dd>`).join('')}</dl>${A?`<button type="button" class="ghost" data-kako="${A.id}">▶ Animacija: ${esc(A.short)}</button>`:''}</details>`}).join('')}
        <h3>Kaj boš nastavil</h3><ol class="vplan">${nacrt.map(([h,D])=>`<li>${esc(h)} <span class="note">${esc(D.join(', '))}</span></li>`).join('')}</ol></div>
       <p class="lnav wrap vgo"><button type="button" class="btn" id="vgo">${j>=0?'Nazaj na korak':'Začni'} →</button></p>`;
      kar.scrollTop=0;const ob1=i=>W.querySelectorAll('.obm,.obn').forEach(g=>g.classList.toggle('bled',i!==null&&g.dataset.o!==i));kar.querySelectorAll('.vkje li').forEach(l=>{l.onmouseenter=l.onfocus=()=>ob1(l.dataset.o);l.onmouseleave=l.onblur=()=>ob1(null)});kar.querySelectorAll('[data-kako]').forEach(b=>{b.onclick=()=>openHow(b.dataset.kako)});$('#vgo').onclick=()=>{k=Math.max(0,j);card()};$('#vgo').focus({preventScroll:true})}
    function card(){
      if(k>=tasks.length)return konec();
      dots();obm(obmN(tasks[k]));if(niz.ima(k)){akt=niz.odpri(k);oznaci(tasks[k].dev,tasks[k].K);return akt.focus()}const t=tasks[k],j=k,p=tasks.findIndex((x,i)=>i<j&&x.ime===t.ime&&x.v.c===t.v.c),z=fmt(t.v.z);
      kar.innerHTML=`<div class="khead"><span class="kdev">${esc(t.dev)}</span><h2>${pikaT(t,t.ime)}</h2><span class="knum">${k+1} / ${tasks.length}</span></div>
       ${!z?'':p<0?`<p class="vzakaj">${z}</p>`:`<details class="vzakaj"><summary>Enako kot na ${esc(tasks[p].dev)}, vrednosti veljajo za ${esc(t.dev)}. Zakaj ta korak?</summary>${z}</details>`}<div id="ktr"></div>`;
      const tr=Trainer($('#ktr'),{steps:t.steps.map(st=>({step:st,mode:'ios'})),unit:'Ukaz',nostat:true,cur:CU[j],taskHtml:i=>ukaz(t,i),preveri:t.v.c,back:()=>{if(!j)return uvod();k=j-1;tasks[k].kon=tasks[k].fin=false;if(!niz.ima(k))return card();dots();obm(obmN(tasks[k]));akt=niz.odpri(k);akt.nazaj()},mreza:(done,dod)=>mreza(j,done,dod),nextLabel:()=>nasl()<tasks.length?'Naslednji korak':'Zaključi',
        doneHtml:()=>`<b class="vn">Kaj se je zgodilo${t.v.c?` <code>${esc(t.v.c)}</code>`:''}</b><span class="vz">${fmt(t.v.g)}</span>`,
        onDone:(ok,n,skip)=>{t.kon=skip<n;t.fin=true;dots()},next:()=>{k=nasl();card()}});niz.shrani(k,tr);akt=tr;
      if(window.innerWidth>900)tr.focus();
    }
    function konec(){
      oznaci('');akt=null;k=tasks.length;dots();obm(OT);const n=tasks.filter(t=>t.kon).length;
      if(n>=tasks.length/2&&!zap){zap=true;const R=store.get('scen-vod',{});ids.forEach(x=>{R[x]=1});R[id]=1;store.set('scen-vod',R);dnevDejavnost('Vodeno: '+sc.name)}
      kar.innerHTML=`<div class="vuvod"><h2>Vodeni del je končan</h2>${delNaloge(out,KD,tasks,i=>niz.tr(i)?niz.tr(i).stanje():CU[i])}<p>Zdaj isto nastavi še sam: v načinu Vaja dobiš na isti topologiji samo navodila, brez ukazov.</p>
       <h3>Bistvo</h3>${ids.map(x=>`${ids.length>1?`<p><b>${esc(window.SCEN_IME[x])}</b></p>`:''}<ul>${V.UVOD[x].k.map(y=>`<li>${fmt(y)}</li>`).join('')}</ul>`).join('')}
       <h3>Koraki in preverjanje</h3><ol class="vplan">${tasks.map(t=>`<li>${pikaT(t,t.title)}${t.v.c?` <code>${esc(t.v.c)}</code>`:''}${t.kon?'':' <span class="note">preskočeno</span>'}</li>`).join('')}</ol></div>
       <p class="lnav wrap vgo"><button type="button" class="btn" id="vsam">Zdaj sam: Vaja →</button><button type="button" class="ghost" id="vnova">Nova topologija</button><button type="button" class="ghost" id="vteme">Teme</button></p>`;
      kar.scrollTop=0;$('#vsam').onclick=()=>{store.set('scen-nacin','vaja');play(id,addr,out)};$('#vnova').onclick=()=>playVod(id,addr);$('#vteme').onclick=start;$('#vsam').focus({preventScroll:true})}
    if(sv)zad=sv.zad;if(sv&&sv.k>=0){k=sv.k;card()}else uvod();
    scOdpri(W,{nac:'vodeno',id,addr,out},()=>({k,zad,zap,T:tasks.map((t,i)=>({kon:t.kon,fin:t.fin,cur:niz.tr(i)?niz.tr(i).stanje():CU[i]||null}))}),()=>k>=tasks.length,()=>k>=0||zad>=0);
  }
  function play(id,addr,again,sv){
    const sc=dobi(id),out=again||nova(id,addr),pikaN=t=>nalPika(nalIme(t,sc.name),nalUkazi([t])),pikaT=(t,h)=>nalTekst(nalIme(t,sc.name),nalUkazi([t]),esc(h));delo({ime:'scenarij',start,shr:SHR,konec:()=>k>=tasks.length});
    const Q=naslovi(out),tx=t=>Q.tx(t),polna=()=>{if(!Q.naSliki)main.querySelector('.sscroll').innerHTML=scenSVG(out.topo)};
    const tasks=out.tasks.map((t,i)=>({...t,res:sv?sv.T[i].res:null,b:sv?sv.T[i].b:undefined})),CU=sv?sv.T.map(x=>x.cur):[];let k=sv?sv.k:0,zap=!!(sv&&sv.zap),pol=false;const nasl=()=>naslK(k,tasks.length,i=>tasks[i].res!==null);
    // show: ostale naprave so nastavljene v celoti, trenutna do te naloge
    const KD=mrKd(sc,out),TM={},mreza=(t,j,done,dod)=>{const L=tasks.map((x,i)=>({x,i})).filter(({x})=>x.dev===t.dev),T=TM[t.dev]=TM[t.dev]||examModel(L.flatMap(({x})=>x.steps)),gd=new Set();let o=0;L.forEach(({x,i})=>{const z=niz.tr(i)||(CU[i]&&{ima:q=>CU[i].done.includes(q)});x.steps.forEach((_,q)=>{if(i<j||(i===j?done(q):z&&z.ima(q)))gd.add(o+q)});o+=x.steps.length});return mrScenVaja(out,KD,t.dev,T,it=>it.I.some(i=>gd.has(i)),dod&&dod.L)};
    main.innerHTML=`<section class="band scen-wrap xwork${izbRaz(izbire('vaja'))}"><div class="scol"><div class="shead"><h1>${esc(sc.name)}</h1>${zn27(out)}${pika(sc)}${Q.gumb()}<button type="button" class="ghost" id="snew">Nova topologija</button><button type="button" class="ghost" id="sback">Teme</button></div>
      ${Q.leva()}<p class="ptxv">${kopScen(sc,out,false)}${ptxGumb([['Packet Tracer',ptxScen(sc,out,false)]])}</p></div>
      <div class="sright"><div class="gtop">${crtice(tasks.length,i=>tasks[i].title+(tasks[i].title.includes(tasks[i].dev)?'':' – '+tasks[i].dev),odsNaloge(tasks))}<span id="ura"></span><button type="button" class="ghost" id="quit">Končaj</button></div><article class="kar" id="kar"></article></div></section>`;xwSee(main.querySelector('.xwork'));
    Q.vklopi(main);let ura=null;ura=uraV('#ura',Ura({D:sv&&sv.D,mali:()=>k&&ura?'skupaj '+uraF(ura.vse()):''}));if(sv&&sv.uk)ura.kon=sv.uk;const niz=Niz($('#kar'));$('#snew').onclick=()=>play(id,addr);$('#sback').onclick=start;$('#quit').onclick=summary;crtKlik(main,i=>{k=i;card()});
    const dots=()=>crtBarve(main,k,i=>tasks[i].res===null?'':razB(tasks[i].b)||'sk');
    function card(){
      if(k>=tasks.length)return summary();
      if(pol){pol=false;main.querySelector('.sscroll').innerHTML=Q.slika()} // z rezultata nazaj na nalogo
      tasks[k].res===null?ura.del(k):ura.stoj();dots();if(niz.ima(k))return niz.odpri(k).focus();const t=tasks[k],j=k;
      $('#kar').innerHTML=`<div class="khead"><span class="kdev">${esc(t.dev)}</span><span class="ktema">${esc(sc.name)}</span><span class="knum">${k+1} / ${tasks.length}</span></div>
       <h2>${pikaT(t,t.title)}</h2><p class="req" data-tx="${esc(t.req)}">${esc(tx(t.req))}</p>${kratBox(sc.name+' '+t.title+' '+t.req)}<div id="ktr"></div>`;
      const tr=Trainer($('#ktr'),{steps:t.steps.map(st=>({step:st,mode:'ios'})),unit:'Korak',free:true,koraki:true,cur:CU[j],back:j?()=>{k=j-1;if(!niz.ima(k))return card();ura.del(k);dots();niz.odpri(k).nazaj()}:null,mreza:(done,dod)=>mreza(t,j,done,dod),nextLabel:()=>nasl()<tasks.length?'Naslednja naloga':'Rezultat',
        doneHtml:(ok,n)=>ok===n?'✓ Naloga rešena brez napak in pomoči.':`Naloga rešena, ${n-ok} od ${n} ukazov z napako ali pomočjo (?, namig, rešitev).`,
        onDone:(ok,n,_,B)=>{ura.stoj();t.res=ok===n;t.b=B;dots()},next:()=>{k=nasl();card()}});niz.shrani(k,tr);
      if(window.innerWidth>900)tr.focus();
    }
    function summary(){
      polna();pol=!Q.naSliki;ura.stoj();
      // topologije so vsakič druge: primerljiv je tempo (sekund na ukaz), ne skupni čas
      const ok=tasks.filter(t=>t.res).length,BV=tasks.flatMap(t=>t.b||[{c:'s'}]),cv=ura.vse(),tp=!ura.kon&&casShrani('s:'+id,Math.round(10*cv/BV.length)/10,BV);if(tp)ura.kon=tp;
      if(tasks.every(t=>t.res!==null)&&!zap){zap=true;const R=store.get('scen-res',{});R[id]={ok,n:tasks.length};store.set('scen-res',R);dnevDejavnost('Scenarij: '+sc.name)}
      const devs=[...new Set(tasks.map(t=>t.dev))];
      $('#kar').innerHTML=`<h2>${ok} / ${tasks.length} nalog brez napak</h2><p class="note">Čas: ${uraF(cv)}${tasks.every(t=>t.b)?' · '+casIzid(ura.kon,naUkaz):''}</p>
       ${delNaloge(out,KD,tasks,i=>niz.tr(i)?niz.tr(i).stanje():CU[i])}
       ${razHtml(tasks.map((t,i)=>({ime:t.title,op:[t.title.includes(t.dev)?'':t.dev,ura.D[i]?uraF(ura.s(i)):''].filter(Boolean).join(' · '),B:t.b||razPrazen(t.steps),pik:pikaN(t)})))}
       ${tasks.some(t=>t.b)?PON.dok({id:'scen|vaja|'+id,ime:'Scenarij: '+sc.name+' (Vaja)',scen:[id,'vaja'],vse:tasks.every(t=>t.res!==null)}):''}
       <details class="ref"><summary>Rešitev – konfiguracija po napravah</summary>${devs.map(d=>`<h3>${esc(d)}</h3><pre><code>${esc(cfgText(tasks.filter(t=>t.dev===d).flatMap(t=>t.steps)))}</code></pre>`).join('')}</details>
       <p class="lnav wrap"><button type="button" class="btn" id="snew2">Nova topologija</button><button type="button" class="ghost" id="sagain">Ista topologija znova</button><button type="button" class="ghost" id="sback2">Teme</button></p>`;
      k=tasks.length;dots();
      $('#snew2').onclick=()=>play(id,addr);$('#sagain').onclick=()=>play(id,addr,out);$('#sback2').onclick=start;$('#snew2').focus({preventScroll:true});$('#kar').scrollTop=0;
    }
    card();scOdpri(main.querySelector('.xwork'),{nac:'vaja',id,addr,out},()=>({k,zap,uk:ura.kon,D:ura.D,T:tasks.map((t,i)=>({res:t.res,b:t.b,cur:niz.tr(i)?niz.tr(i).stanje():CU[i]||null}))}),()=>k>=tasks.length,()=>tasks.some((t,i)=>t.res!==null||niz.tr(i)&&t.steps.some((_,q)=>niz.tr(i).ima(q))));
  }
  // ekstremno (in Izpit brez sprotne ocene): prosto preklapljanje med napravami, brez odziva; oceni šele oddaja.
  // o = {nac: 'ekstrem'|'izpit', osn, st: števec, pom: Namig in Rešitev}; pm = ukazi, pri katerih je uporabnik pogledal namig ali rešitev
  function playEkst(id,sv,oi,kaz){
    const o=(sv&&sv.o)||oi||{...izbire('ekstrem'),osn:sv?true:izbire('ekstrem').osn,nac:'ekstrem'},ime=NAC_IME[o.nac]||'Ekstremno';
    const sc=dobi(id),out=sv?sv.out:nova(id,store.get('scen-addr',true));if(o.izb&&!sv)IZBIRA.skrij(out);const H=window.SCEN_HARD(sc,out,{osn:o.osn});if(out.izb)H.osn=H.osn.map(t=>IZBIRA.txt(t));const Q=naslovi(out),nov=d=>{const s=simNova(d.t);if(!o.osn)s.name=s.ime0=d.dev;s.prej=simPrej(d.steps);return s};
    const D=H.devs,IM=D.map(d=>d.dev),KD=mrKd(sc,out),PR=Object.fromEntries(D.map(d=>[d.dev,d.pre?mrPolna(d.pre):[]])),mreza=()=>mrScen(out,d=>st[d]?PR[d].concat(st[d].log):KD[d],d=>KD[d]),Md={},model=d=>{if(!Md[d]){const M=Md[d]=examModel(D.find(x=>x.dev===d).steps);M.izb=out.izb?(out.okl?2:1):0;M.adr=mrAdr(d,M,false,{mreza:()=>mrScen(out,x=>(PR[x]||[]).concat(KD[x]||[]),x=>KD[x])})}return Md[d]},st=sv?sv.S:Object.fromEntries(D.map(d=>[d.dev,nov(d)])),pm=new Set(sv&&sv.pm||[]);
    let cur=sv&&st[sv.cur]?sv.cur:D[0].dev,odd=!!(sv&&sv.odd),ogled=null;const podpis=()=>JSON.stringify(D.map(d=>st[d.dev].log.map(e=>[e.x,e.c]))); // ogled = nastavitve ob ogledu terminala po oddaji: čas teče šele, ko uporabnik kaj spremeni
    const mj=sv&&sv.mj||meja(id,out,o.nac),ura=Ura({meja:mj,D:sv&&sv.D}),shrani=()=>{if(ogled!==null&&podpis()!==ogled){ogled=null;$('#oddaj').textContent='Oddaj znova';ura.del(cur)}simShrani({res:!!main.querySelector('.oddano'),id,out,S:st,cur,odd,o,pm:[...pm],mj,D:ura.D});stevec();namOsv()},stej=()=>simStej({S:st});delo({ime:o.nac==='izpit'?'izpit':o.nac==='cel'?'nalogo':'ekstremno nalogo',start,shr:'Napredek je shranjen, nadaljuješ na začetni strani.',konec:()=>!!main.querySelector('.oddano')});
    main.innerHTML=`<section class="band scen-wrap xwork ekst"><div class="scol"><div class="shead"><h1>${ime}: ${esc(sc.name)}</h1>${zn27(out)}${pika(sc)}${Q.gumb()}<button type="button" class="ghost" id="snew">Nova topologija</button><button type="button" class="ghost" id="sback">Teme</button></div>
      ${Q.leva()}<p class="ptxv">${kopScen(sc,out,o.osn)}${ptxGumb([['Packet Tracer',ptxScen(sc,out,o.osn)]])}</p></div>
      <div class="sright"><div class="gtop"><div class="stabs" role="group" aria-label="Naprava">${D.map(d=>`<button type="button" class="chip" data-tab="${esc(d.dev)}">${esc(d.dev)}</button>`).join('')}</div>${o.pom?'<button type="button" class="ghost" id="xnam" title="Namig za prvi ukaz, ki na izbrani napravi še manjka">Namig</button><button type="button" class="ghost" id="xres" title="Prvi ukaz, ki na izbrani napravi še manjka">Rešitev</button>':''}<button type="button" class="ghost" id="xnaz" title="En ukaz nazaj na izbrani napravi">↶ Nazaj</button><span id="ura"></span><button type="button" class="btn" id="oddaj">Oddaj</button></div>
       <div class="xgoal" tabindex="0" role="region" aria-label="Navodila naloge"></div>
       <article class="kar" id="kar"></article></div></section>`;
    const W=main.querySelector('.xwork');xwSee(W);uraV('#ura',ura);let sim=null;const namigi=Namigi();const GU=()=>['#oddaj','#xnaz','#xnam','#xres'].map(x=>$(x)).filter(Boolean),NM={},povej=()=>{const e=$('#xmsg'),h=NM[cur];if(e){e.innerHTML=h?h.h:'';e.hidden=!h}},
      namOsv=()=>{const h=NM[cur];if(h&&(!h.it||simOceni(model(cur),st[cur].log,mrShr(st[cur])).rows.some(y=>y.it===h.it&&y.ok))){delete NM[cur];povej()}};
    const zaht={},stevec=()=>{const e=$('#xcnt');if(!e)return;const n=zaht[cur]=zaht[cur]||simOceni(model(cur),[]).n;e.textContent=`${cur}: vpisanih ukazov ${st[cur].log.length}, zahtev ${n}`};
    const oznaci=()=>napOznaci(W,IM,cur),izberi=d=>{cur=d;if(ogled===null)ura.del(d);W.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===d;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});oznaci();povej();sim.izberi(d);polje();shrani()};
    // namig in rešitev veljata za ukaz, ki je vtipkan, sicer za naslednjo neizpolnjeno zahtevo teme, ki jo uporabnik nastavlja (zadnji vpisan ukaz)
    const TRd={},tr=d=>TRd[d]||(TRd[d]=TemeRed(model(d),D.find(x=>x.dev===d).steps,D.find(x=>x.dev===d).nal)),temaZad=L=>{const I=model(cur).items;let t=null;for(const e of st[cur].log){const p=e.x[0]==='#'?'#':e.x.map(exCanon).join('>'),it=I.find(y=>y.ctx===p&&(evaluate(e.r,y.c,true).state==='done'||evaluate(e.c,y.c,true).state==='done'));if(it)t=tr(cur).po(it,t,L)}return t};
    const pomoc=res=>{const L=simOceni(model(cur),st[cur].log,mrShr(st[cur])).rows.filter(y=>!y.ok).map(y=>y.it),s=st[cur],raw=($('#ktr .inp')||{}).value||'',pot=s.path.map(y=>y.k).join('>'),tz=temaZad(L),dp=raw.trim()&&s.lvl!=='exec'?drugPot(model(cur),{path:pot,done:new Set(model(cur).items.filter(y=>!L.includes(y))),alt:[]},raw.trim(),iosPolno(raw.trim(),simPoziv(s),simHint(s))):null,it=ciljUkaz(raw,L,s.lvl==='exec'?'#':pot,tz==null?undefined:y=>tr(cur).je(y,tz))||dp&&L.find(y=>y===dp.cilj)||tr(cur).nasl(L,tz,s.lvl==='exec'?'':pot);if(!it){NM[cur]={h:'Na tej napravi ne manjka noben ukaz.'};return povej()}const c=ansOf(it.s),kje=it.ctx==='#'?cur+'#':it.ctx?nacPot(model(cur),it.ctx).replace(/[»«]/g,''):'globalni način';pm.add(cur+'|'+it.i);shrani();
      NM[cur]={it,h:res?`Rešitev: ${potHtml(prostPot(model(cur),{lvl:s.lvl,path:pot},it))}<code>${esc(c)}</code>`:`Namig (${esc(kje)}): ${esc(namigi(cur+'|'+it.i,ciljUkaz(raw,[it],it.ctx)?raw:'',it.c,Q.tx(it.s[1])))}`};povej()};
    // polje za celo konfiguracijo: v načinu »Cel config« je odprto, dokler naprava nima ukazov; besedilo (txt) se shrani, tv = nazadnje vneseno
    const PO={},odprto=()=>PO[cur]??(o.nac==='cel'&&!st[cur].log.length),polje=()=>{const e=$('#xcfg');if(!e)return;const x=odprto(),b=$('#xcel'),d=cur;e.hidden=!x;$('#ktr').hidden=x;$('#xnaz').disabled=x;b.textContent=x?'Terminal':'Cel config';b.setAttribute('aria-pressed',x);
      if(x)CfgPolje(e,{dev:d,txt:st[d].txt,shr:t=>{st[d].txt=t;shrani()},vnesi:t=>{const B=vnesi(cfgRazdeli(t,IM,d));if(!B.length)return;if(!B.includes(d))st[d].txt='';izberi(B.includes(d)?d:B[0])}}).focus();else e.innerHTML=''};
    const odprtoB=d=>(st[d].txt||'').trim()&&st[d].txt!==st[d].tv; // napisano, a še ne vneseno: oddaja vnese samo
    // vsaka naprava se nastavi na novo samo s svojim delom besedila; vrne vnesene naprave
    const vnesi=B=>{const R=B.filter(([d])=>{const s=st[d];return!s.log.length||s.log.length===s.cl||confirm(`${d}: ukazi, ki si jih vpisal v terminal, se izbrišejo in naprava se nastavi samo s to konfiguracijo. Nadaljujem?`)});
      R.forEach(([d,L])=>{sim.izberi(d);sim.vnesiVse(L,true);if(B.length>1)st[d].txt=L.join('\n');st[d].tv=st[d].txt;PO[d]=false});return R.map(x=>x[0])};
    if(o.pom){$('#xnam').onclick=()=>pomoc(false);$('#xres').onclick=()=>pomoc(true)}
    const vaja=()=>{W.classList.remove('oddano');$('#kar').innerHTML=`<div class="xtop">${o.st?'<p class="note xst" id="xcnt"></p>':''}<button type="button" class="ghost" id="xcel" title="Prilepi ali napiši celo konfiguracijo naprave naenkrat">Cel config</button></div>${o.pom?'<p class="xmsg" id="xmsg" aria-live="polite" hidden></p>':''}<div class="cfgp" id="xcfg" hidden></div><div id="ktr"></div>`;GU().forEach(b=>{b.hidden=false});$('#xcel').onclick=()=>{PO[cur]=!odprto();polje();if(!PO[cur])sim.izberi(cur)};sim=Sim($('#ktr'),{stanje:d=>st[d],nova:d=>nov(D.find(x=>x.dev===d)),mreza,shrani,vec:t=>{const B=cfgRazdeli(t,IM,cur),z=cur;if(B.length<2)return false;B.forEach(([d,L])=>{izberi(d);sim.vnesiVse(L)});izberi(z);return true}});izberi(cur)};
    W.addEventListener('click',e=>{const b=e.target.closest('[data-tab]'),g=e.target.closest('.sdev.sim'),d=b?b.dataset.tab:g&&g.dataset.sim;if(!d)return;if(!W.classList.contains('oddano'))return izberi(d);vTerm(d,'Nazaj na rezultat')}); // tudi po oddaji zavihek in slika odpreta napravo (zahteva uporabnika 30. 12. 2026)
    function vTerm(d,t){if(d)cur=d;ogled=d?podpis():null;main.querySelector('.sscroll').innerHTML=Q.slika();$('#oddaj').textContent=t;vaja()}
    // po oddaji je označena naprava, ki jo uporabnik v rezultatu gleda (pri skupnem rezultatu nobena), ne zadnja iz terminala
    const gledam=d=>{W.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===d;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});napOznaci(W,IM,d)};
    $('#kar').addEventListener('scroll',()=>{if(!W.classList.contains('oddano'))return;const K=$('#kar'),v=K.getBoundingClientRect().top+K.clientHeight/3,L=[...K.querySelectorAll('.simr')].filter(y=>y.getBoundingClientRect().top<v);gledam(L.length?L[L.length-1].dataset.dev:null)},{passive:true});
    navPrikaz(W,H,Q,out);Q.vklopi(main,()=>{navPrikaz(W,H,Q,out);oznaci()});$('#snew').onclick=()=>{if(!odd&&stej()&&!confirm('Vpisani ukazi se bodo zavrgli. Začnem z novo topologijo?'))return;playEkst(id,null,o)};$('#sback').onclick=start;
    $('#xnaz').onclick=()=>sim.nazaj();
    $('#oddaj').onclick=()=>{const N=D.map(d=>d.dev).filter(d=>odprtoB(d));if(N.length){const c=cur;N.forEach(d=>vnesi(cfgRazdeli(st[d].txt,IM,d)));izberi(c)}const P=D.filter(d=>!st[d.dev].log.length).map(d=>d.dev);if(!P.length||odd||confirm(`Brez ukazov: ${P.join(', ')}. Vseeno oddam?`))oddaj()};
    function oddaj(){
      ura.stoj();
      const R=D.map(d=>({d,r:simOceni(model(d.dev),st[d.dev].log,mrShr(st[d.dev]))})),ok=R.reduce((n,x)=>n+x.r.ok,0),n=R.reduce((q,x)=>q+x.r.n,0),odv=R.reduce((q,x)=>q+x.r.extra.filter(y=>!y.k).length,0);
      const lep=o.nac==='cel'||D.some(d=>st[d.dev].lep);if(!odd){odd=true;R.filter(({d})=>!st[d.dev].lep).forEach(({d,r})=>r.rows.forEach(x=>{const h=pm.has(d.dev+'|'+x.it.i);recordStat(classify(d.steps,x.it.i,'ios'),x.ok&&!h,x.ok?0:1,h,true)}));
        // Ponovi: napake tudi pri prilepljeni konfiguraciji, pravilni samo pri tipkanju; manjkajoč ukaz je napaka šele, ko je naprava vsaj na pol nastavljena
        R.forEach(({d,r})=>{const s=st[d.dev];if(s.log.length)r.rows.forEach(x=>{const h=pm.has(d.dev+'|'+x.it.i);if(x.ok&&!h){if(!s.lep)PON.zapis({SS:d.steps,i:x.it.i,m:'ios',ok:true})}else{const z=x.ok?{}:simZakaj(model(d.dev),x,s.log);if(h||z.ti||r.rows.filter(y=>y.ok).length*2>=r.rows.length)PON.zapis({SS:d.steps,i:x.it.i,m:'ios',ok:false,nar:z.ti,w:z.t})}})});
        if(!pm.size){const kl=lep?'scen-cel-res':'scen-ekst-res',E=store.get(kl,{});E[id]={ok,n};store.set(kl,E)}dnevDejavnost(`${ime}: ${sc.name} (${Math.round(100*ok/n)} %)`)}
      W.classList.add('oddano');shrani();GU().forEach(b=>{b.hidden=true});main.querySelector('.sscroll').innerHTML=scenSVG(out.topo);
      const BR=R.map(({d,r})=>simBarve(d,r,pm,model(d.dev),st[d.dev].log));
      $('#kar').innerHTML=`<h2>${Math.round(100*ok/n)} % – ${ok} od ${n} zahtev</h2><p class="note">${poMeji(ura.vse(),mj)}</p>
       ${delPregled(out,KD,mreza,R.flatMap(({d,r})=>r.rows.map(x=>({dev:d.dev,c:ansOf(x.it.s),x:x.it.ctx,ok:x.ok}))))}
       <p class="simt"><span class="note">Odpri terminal naprave:</span> ${D.map(d=>`<button type="button" class="ghost" data-term="${esc(d.dev)}">${esc(d.dev)}</button>`).join(' ')}</p>${razHtml(R.map(({d,r},i)=>({ime:d.dev,op:`${uraF(ura.s(d.dev))} · ${r.ok} / ${r.n} zahtev`,B:BR[i]})))}<p class="note">${ok===n&&!odv?'Vse je pravilno. Bravo!':`Zelena ✓ je izpolnjena zahteva, rdeči ✗ manjka ali je napačen.${odv?` Odvečnih ali napačnih ukazov: ${odv}.`:''} Klikni rdečo piko pri ukazih, ki jih moraš ponoviti.`}${pm.size?` Ukazov z namigom ali rešitvijo: ${pm.size}.`:''}</p>
       ${ok?PON.dok({id:`scen|${o.nac}|${id}`,ime:`Scenarij: ${sc.name} (${ime})`,scen:[id,o.nac==='izpit'?'izpit':'ekstrem'],B:BR.flatMap((B,i)=>st[R[i].d.dev].lep?[]:B),sam:1,vse:D.every(d=>st[d.dev].log.length)}):''}
       ${out.izb?izbTab(IZBIRA.oceni(D.map(d=>({dev:d.dev,steps:d.steps,E:simOstane(st[d.dev].log)})),out.okl)):''}
       <p class="lnav wrap"><button type="button" class="btn" id="xpop">${ok===n&&!odv?'Nazaj v terminal':'Popravi in oddaj znova'}</button><button type="button" class="ghost" id="xnova">Nova topologija</button><button type="button" class="ghost" id="xist">Ista topologija od začetka</button></p>${R.map(x=>simPregled(x.d,model(x.d.dev),x.r,st[x.d.dev])).join('')}`;
      gledam(null);$('#kar').scrollTop=0;$('#xpop').onclick=()=>vTerm(null,'Oddaj znova');$('#kar').querySelectorAll('[data-term]').forEach(b=>{b.onclick=()=>vTerm(b.dataset.term,'Nazaj na rezultat')});$('#xnova').onclick=()=>playEkst(id,null,o);$('#xist').onclick=()=>playEkst(id,{out,S:Object.fromEntries(D.map(d=>[d.dev,nov(d)])),cur:D[0].dev,o});$('#xpop').focus({preventScroll:true})}
    vaja();SCZ=null;scDaj(sessionStorage,'{"nac":"E"}');if(kaz)oddaj()}
  // izpit: navodila po točkah, vsaka naprava v celoti brez korakov; naprave (in na koncu »Preveri«) izbiraš v poljubnem vrstnem redu
  function playHard(id,again,sv){
    delo({ime:'izpit',start,shr:SHR,konec:()=>konec});const o=sv?sv.o:izbire('izpit'),sc=dobi(id),out=again||nova(id,store.get('scen-addr',true)),H=window.SCEN_HARD(sc,out,{osn:o.osn}),Q=naslovi(out),tx=t=>Q.tx(t);
    const devs=H.devs.map(d=>({...d,res:null})),IM=devs.map(d=>d.dev),n=devs.length,KD=mrKd(sc,out),EX=[],CU=sv?sv.T.map(x=>x.cur):[];let k=sv?sv.k:0,konec=false,zap=!!(sv&&sv.zap);
    // po konfiguraciji vseh naprav še naloge »Preveri« iz scenarija (show, ping)
    const pv=out.tasks.filter(t=>t.steps.some(s=>/^(do )?(show|ping) /.test(ansOf(s)))).map(t=>({...t,steps:t.steps.filter(s=>!SHRANI.test(ansOf(s))),req:t.req.replace(window.SHR_REQ,''),res:null})),vse=[...devs,...pv];if(sv)sv.T.forEach((x,i)=>{vse[i].res=x.res});
    main.innerHTML=`<section class="band scen-wrap xwork izpit${izbRaz(o)}"><div class="scol"><div class="shead"><h1>Izpit: ${esc(sc.name)}</h1>${zn27(out)}${pika(sc)}${Q.gumb()}<button type="button" class="ghost" id="snew">Nova topologija</button><button type="button" class="ghost" id="sback">Teme</button></div>
      ${Q.leva()}<p class="ptxv">${kopScen(sc,out,o.osn)}${ptxGumb([['Packet Tracer',ptxScen(sc,out,o.osn)]])}</p></div>
      <div class="sright"><div class="gtop"><div class="stabs" role="group" aria-label="Naprave za nastaviti">${IM.map((d,i)=>`<button type="button" class="chip" data-k="${i}">${esc(d)}</button>`).join('')}${pv.length?`<button type="button" class="chip" data-k="${n}">Preveri</button>`:''}</div><span class="note" id="xst" aria-live="polite"></span><span id="ura"></span><button type="button" class="ghost" id="quit">Končaj</button></div>
       <div class="xgoal" tabindex="0" role="region" aria-label="Navodila naloge"></div>
       <article class="kar" id="kar"></article></div></section>`;const W=main.querySelector('.xwork');xwSee(W);const mj=sv?sv.mj:meja(id,out,'izpit'),ura=uraV('#ura',Ura({meja:mj,D:sv&&sv.D}));
    const niz=Niz($('#kar')),nared=d=>!!d.res&&d.res.done===d.res.n,oznaci=()=>napOznaci(W,IM,k<n?IM[k]:k<vse.length?vse[k].dev:'');
    const stanje=()=>{$('#xst').textContent=`Nastavljeno ${devs.filter(nared).length} od ${n}`;oznaci();
      W.querySelectorAll('[data-k]').forEach(b=>{const i=+b.dataset.k,on=i<n?i===k:k>=n&&k<vse.length,p=pv.filter(nared).length;b.textContent=i<n?(nared(devs[i])?'✓ ':'')+IM[i]:`Preveri ${p} / ${pv.length}`;b.classList.toggle('ok',i<n?nared(devs[i]):p===pv.length);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
    // naslednja: prva še nekončana naprava za trenutno (krožno), nato naloge »Preveri«, nato rezultat
    const nasl=()=>{for(let i=1;i<=n;i++){const j=(k<n?k+i:i-1)%n;if(j!==k&&!devs[j].res)return j}const j=vse.findIndex((d,i)=>i>=n&&i!==k&&!d.res);return j<0?vse.length:j};
    const naprej=()=>{k=nasl();card()},napis=()=>{const j=nasl();return j<n?'Naslednja naprava: '+IM[j]:j<vse.length?(k<n?'Preveri omrežje':'Naslednja naloga'):'Rezultat'};
    const nazaj=j=>j?()=>{k=j-1;if(!niz.ima(k))return card();stanje();niz.odpri(k).nazaj()}:null,pojdi=i=>{k=i<n?i:n+Math.max(0,pv.findIndex(d=>!d.res));card()};
    W.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),g=e.target.closest('.sdev.sim');if(b)pojdi(+b.dataset.k);else if(g)pojdi(IM.indexOf(g.dataset.sim))});
    $('#snew').onclick=()=>playHard(id);$('#sback').onclick=start;$('#quit').onclick=summary;navPrikaz(W,H,Q,out);Q.vklopi(main,()=>{navPrikaz(W,H,Q,out);oznaci()});
    function card(){
      if(k>=vse.length)return summary();
      if(konec){konec=false;$('#quit').hidden=false;main.querySelector('.sscroll').innerHTML=Q.slika()}
      stanje();ura.del(vse[k].dev&&k<n?IM[k]:'Preveri');if(niz.ima(k))return niz.odpri(k).focus();const d=vse[k],j=k;
      if(k>=n){
        $('#kar').innerHTML=`<h2>${esc(d.title)}</h2><p class="req" data-tx="${esc(d.req)}">${esc(tx(d.req))}</p>${poliHtml(poliNal(d.steps))}<div id="ktr"></div>`;
        const tr=Trainer($('#ktr'),{steps:d.steps.map(st=>({step:st,mode:'ios'})),unit:'Ukaz',free:true,cur:CU[j],back:nazaj(j),mreza:()=>mrScen(out,x=>KD[x],x=>KD[x]),nextLabel:napis,
          doneHtml:(ok,m)=>ok===m?'✓ Preverjeno brez napak in pomoči.':`Preverjeno, ${m-ok} od ${m} ukazov z napako ali pomočjo.`,onDone:(ok,m,_,B)=>{d.res={ok:ok===m,n:m,done:m,B};stanje();if(vse.every(x=>x.res))ura.stoj()},next:naprej});niz.shrani(k,tr);
        if(window.innerWidth>900)tr.focus();return}
      $('#kar').innerHTML='<div id="ktr"></div>';const pre=d.pre?mrPolna(d.pre):[];
      const cfg=t=>{const B=cfgRazdeli(t,IM,d.dev);B.forEach(([x,L])=>{k=IM.indexOf(x);card();EX[k].vnesiVse(L)});if(B.length){k=B.some(x=>x[0]===d.dev)?j:IM.indexOf(B[0][0]);card()}};
      const ex=EX[j]=Exam($('#ktr'),{dev:d.dev,cfg,vec:t=>cfgRazdeli(t,IM,d.dev).length>1&&(cfg(t),true),t:d.t,cur:CU[j],steps:d.steps,nal:d.nal,named:!o.osn,brezSt:!o.st,back:nazaj(j),mreza:L=>mrScen(out,x=>x===d.dev?pre.concat(L):KD[x],x=>KD[x]),nextLabel:napis,onDone:r=>{d.res=r;stanje();if(vse.every(x=>x.res))ura.stoj()},next:naprej});niz.shrani(k,ex);
      if(window.innerWidth>900)ex.focus();
    }
    // cela mreža iz tega, kar je vpisano na vseh napravah
    const deluje=()=>{const X=devs.map((d,i)=>{const M=examModel(d.steps),c=niz.tr(i)?niz.tr(i).stanje():CU[i],D=new Set(c?c.done:[]),ima=it=>D.has(M.items.indexOf(it));return{d,M,ima,L:(d.pre?mrPolna(d.pre):[]).concat(mrIzM(M,ima),odvNa(c&&c.odv))}});
      return delPregled(out,KD,()=>mrScen(out,x=>{const y=X.find(q=>q.d.dev===x);return y?y.L:KD[x]},x=>KD[x]),X.flatMap(({d,M,ima})=>M.items.map(it=>({dev:d.dev,c:ansOf(it.s),x:it.ctx,ok:ima(it)}))))};
    function summary(){
      konec=true;k=vse.length;ura.stoj();stanje();$('#quit').hidden=true;if(!Q.naSliki)main.querySelector('.sscroll').innerHTML=scenSVG(out.topo);
      const ok=devs.filter(d=>d.res&&d.res.ok).length;
      if(devs.every(d=>d.res)&&!zap){zap=true;const R=store.get('scen-hard-res',{});R[id]={ok,n};store.set('scen-hard-res',R);dnevDejavnost('Izpit: '+sc.name)}
      $('#kar').innerHTML=`<h2>${ok} / ${n} naprav brez napak in pomoči</h2><p class="note">${poMeji(ura.vse(),mj)}</p>
       ${deluje()}
       ${razHtml([...devs.map(d=>({ime:d.dev,op:d.res?`${uraF(ura.s(d.dev))} · ${d.res.done} / ${d.res.n} ukazov · napak ${d.res.err} · pomoči ${d.res.help}`:'ni rešeno',B:d.res?d.res.B:razPrazen(d.steps)})),...pv.map(d=>({ime:d.title,op:d.res?'':'ni rešeno',B:d.res?d.res.B:razPrazen(d.steps)}))])}
       ${devs.some(d=>d.res&&d.res.done)?PON.dok({id:'scen|izpit|'+id,ime:'Scenarij: '+sc.name+' (Izpit)',scen:[id,'izpit'],B:devs.flatMap(d=>d.res?d.res.B:[]),sam:1,vse:devs.every(d=>d.res)}):''}
       <details class="ref"><summary>Rešitev – konfiguracija po napravah</summary>${devs.map(d=>`<h3>${esc(d.dev)}</h3><pre><code>${esc(cfgText(d.steps))}</code></pre>`).join('')}</details>
       <p class="lnav wrap"><button type="button" class="btn" id="snew2">Nova topologija</button><button type="button" class="ghost" id="sagain">Ista topologija znova</button><button type="button" class="ghost" id="sback2">Teme</button></p>`;
      $('#snew2').onclick=()=>playHard(id);$('#sagain').onclick=()=>playHard(id,out);$('#sback2').onclick=start;$('#snew2').focus({preventScroll:true});$('#kar').scrollTop=0;
    }
    card();scOdpri(W,{nac:'izpit',id,out,o},()=>({k,zap,mj,D:ura.D,T:vse.map((d,i)=>({res:d.res,cur:niz.tr(i)?niz.tr(i).stanje():CU[i]||null}))}),()=>konec,()=>vse.some((d,i)=>d.res||niz.tr(i)&&niz.tr(i).stanje().done.length));
  }
  // osvežitev strani ali vrnitev iz drugega zavihka: odprta naloga ostane odprta
  const odp=scBeri(sessionStorage),sim=odp&&odp.nac==='E'&&simNalozi();
  if(sim)playEkst(sim.id,sim,null,sim.res);else if(odp&&odp.T)nadaljuj(odp);else start();
}

/* ---------- priprava 2027: tečaj po poglavjih ---------- */
// besedilo poglavij: [[ukaz]] = koda, **x** = poudarek, prazna vrstica = nov odstavek
const fmt=t=>esc(t).replace(/\[\[(.+?)\]\]/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
// odstavki; vrstice »- x« postanejo seznam, »1. x« oštevilčen seznam
const paras=t=>t.split(/\n\s*\n/).map(b=>{let h='',L=null,txt=[];
  const flush=()=>{if(txt.length){h+=`<p>${fmt(txt.join(' '))}</p>`;txt=[]}if(L){h+=`<${L.t}>${L.i.map(x=>`<li>${fmt(x)}</li>`).join('')}</${L.t}>`;L=null}};
  b.trim().split('\n').forEach(l=>{l=l.trim();const m=l.match(/^(-|\d+\.)\s+(.*)$/);
    if(m){const t=m[1]==='-'?'ul':'ol';if(txt.length||(L&&L.t!==t))flush();L=L||{t,i:[]};L.i.push(m[2])}else{if(L)flush();txt.push(l)}});
  flush();return h}).join('');
function mcBlock(list,key,withOut){
  // list: [vprašanje, možnosti, pravilni indeks, razlaga] ali [vprašanje, izpis, možnosti, indeks, razlaga]
  return list.map((x,i)=>{const[q,out,o,a,why]=withOut?x:[x[0],null,x[1],x[2],x[3]];
    return`<div class="pq" data-k="${key}" data-i="${i}" data-a="${a}"><p class="lq">${i+1}. ${fmt(q)}</p>${out?`<pre class="pout"><code>${esc(out)}</code></pre>`:''}
      <div class="opts">${shuffle(o.map((t,j)=>[t,j])).map(([t,j])=>`<button type="button" class="opt" data-o="${j}">${fmt(t)}</button>`).join('')}</div><div class="why" hidden>${fmt(why)}</div></div>`}).join('');
}
// napredek priprave: deli (predelano / ne gre mi + opomba), kviz, odpravljanje napak, dril
// ssk-prip-del: {poglavje:{indeks dela:{d:1, f:1, n:'opomba'}}}; ssk-prip: {poglavje:{kviz, kx:[napačni], nap, dril}}
function prepUnits(c){return c.deli.length+1+(c.napake&&c.napake.length?1:0)+(c.dril&&c.dril.length?1:0)}
function prepDone(c,P,D){const r=P[c.id]||{},d=D[c.id]||{};
  return c.deli.filter((_,i)=>d[i]&&d[i].d).length+(r.kviz?1:0)+(c.napake&&c.napake.length&&r.nap?1:0)+(c.dril&&c.dril.length&&r.dril?1:0)}
function prepFlags(C,D){const F=[];C.forEach((c,k)=>{const d=D[c.id]||{};c.deli.forEach((x,i)=>{if(d[i]&&d[i].f)F.push({c,k,i,h:x.h,n:d[i].n||''})})});return F}
const pbar=(pct,cls='')=>`<span class="pbar ${cls}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span>`;
function viewPrep(main,id){
  const C=window.PRIP||[],P=store.get('prip',{}),D=store.get('prip-del',{});
  if(!id){
    const tot=C.reduce((s,c)=>s+prepUnits(c),0),done=C.reduce((s,c)=>s+prepDone(c,P,D),0),pct=Math.round(100*done/(tot||1));
    const full=C.filter(c=>prepDone(c,P,D)===prepUnits(c)).length,F=prepFlags(C,D);
    const kx=C.map((c,k)=>({c,k,x:((P[c.id]||{}).kx||[])})).filter(o=>o.x.length);
    main.innerHTML=`<section class="band narrow"><h1>Priprava na topologijo 2027</h1>
     <p class="lead">Tečaj po poglavjih (modul A – omrežje): razlaga, kviz razumevanja, odpravljanje napak in dril ukazov. Vsak del označi kot predelan, kar ti ne gre, pa označi z zastavico.</p>
     <div class="ptot"><div class="pbig"><b>${pct} %</b><span>predelano</span></div><div class="pinfo">${pbar(pct,'lg')}
      <p>${done} / ${tot} delov · ${full} / ${C.length} poglavij v celoti · <a href="#pflags">${F.length} označenih »ne gre mi«</a></p></div></div>
     <ol class="plist">${C.map(c=>{const r=P[c.id]||{},u=prepUnits(c),dn=prepDone(c,P,D),pc=Math.round(100*dn/u),nf=prepFlags([c],D).length;
       return`<li><a href="#p-${c.id}" class="${dn===u?'pfull':''}"><b>${esc(c.title)}${nf?` <span class="flagc" title="Označeno: ne gre mi">⚑ ${nf}</span>`:''}</b><span>${esc(c.cilj)}</span>
       <em>${pbar(pc)} ${pc} % · ${r.kviz?`Kviz ${r.kviz.ok}/${r.kviz.n}`:'Kviz –'}${c.napake&&c.napake.length?` · ${r.nap?`Napake ${r.nap.ok}/${r.nap.n}`:'Napake –'}`:''}${c.dril&&c.dril.length?` · ${r.dril?`Dril ${r.dril.ok}/${r.dril.n}`:'Dril –'}`:''}</em></a></li>`}).join('')}</ol>
     <h2 id="pflags">Ne gre mi</h2>
     ${F.length?`<ul class="pflags">${F.map(f=>`<li><a href="#p-${f.c.id}" data-go="${f.i}"><b>${esc(f.h)}</b><span>${f.k+1}. ${esc(f.c.title)}</span>${f.n?`<em>${esc(f.n)}</em>`:''}</a></li>`).join('')}</ul>`
       :'<p class="note">Še nič označenega. V poglavju pri delu, ki ti ne gre, klikni »⚑ Ne gre mi« in po želji dopiši, kaj točno.</p>'}
     ${kx.length?`<h2>Napačno v kvizih</h2><ul class="pflags">${kx.map(o=>`<li><a href="#p-${o.c.id}" data-go="kviz"><b>${o.x.length} ${o.x.length===1?'vprašanje':o.x.length<5?'vprašanja':'vprašanj'}</b><span>${o.k+1}. ${esc(o.c.title)}</span></a></li>`).join('')}</ul>`:''}
     <p class="lnav wrap"><button type="button" class="ghost" id="preset">Ponastavi napredek priprave</button></p></section>`;
    main.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',()=>store.set('prip-goto',a.dataset.go)));
    $('#preset').onclick=e=>{if(e.target.dataset.sure){store.set('prip-del',{});const Q=store.get('prip',{});Object.values(Q).forEach(r=>{delete r.kviz;delete r.kx;delete r.nap;delete r.dril});store.set('prip',Q);viewPrep(main,null)}
      else{e.target.dataset.sure=1;e.target.textContent='Res ponastavim? Klikni še enkrat'}};
    return;
  }
  const k=C.findIndex(c=>c.id===id),c=C[k];if(!c){location.replace('#priprava');return}
  const save=(f,v)=>{const Q=store.get('prip',{});Q[c.id]={...(Q[c.id]||{}),[f]:v};store.set('prip',Q);if(f==='kviz'||f==='nap')dnevDejavnost((f==='kviz'?'Kviz: ':'Odpravljanje napak: ')+c.title);prog()};
  const getD=()=>(store.get('prip-del',{})[c.id]||{});
  const setD=(i,f,v)=>{const A=store.get('prip-del',{}),d=A[c.id]=A[c.id]||{},x=d[i]=d[i]||{};if(v)x[f]=v;else delete x[f];if(!Object.keys(x).length)delete d[i];store.set('prip-del',A);if(f==='d'&&v)dnevDejavnost('Priprava: '+c.title);prog()};
  const dd=getD();
  const marks=i=>{const x=dd[i]||{};return`<div class="pmark"><button type="button" class="mk mkd ${x.d?'on':''}" data-m="d" data-i="${i}" aria-pressed="${!!x.d}">${x.d?'✓ Predelano':'Označi kot predelano'}</button>
    <button type="button" class="mk mkf ${x.f?'on':''}" data-m="f" data-i="${i}" aria-pressed="${!!x.f}">⚑ Ne gre mi</button>
    <textarea class="pnote" data-i="${i}" rows="2" placeholder="Kaj točno ti ne gre? (neobvezno)" ${x.f?'':'hidden'}>${esc(x.n||'')}</textarea></div>`};
  main.innerHTML=`<section class="band prep">
   <article class="pmain"><p class="pnum">Poglavje ${k+1} / ${C.length}</p><h1>${esc(c.title)}</h1>
    <div class="pchap"><span id="pcpct"></span><span id="pcbar"></span><button type="button" class="ghost" id="pall">Označi vse dele kot predelane</button></div>
    <p class="lead">${fmt(c.cilj)}</p>${kratBox([c.title,c.cilj,...c.deli.flatMap(d=>[d.h,d.p,...(d.pasti||[])])].join(' '))}${(window.ANIM||[]).filter(a=>a.ch===c.id).map(a=>`<a class="ghost hlink" href="#k-${a.id}">▶ Animacija: ${esc(a.short||a.title)}</a>`).join(' ')}
    ${c.deli.map((d,i)=>`<section class="pdel${(dd[i]||{}).f?' flagged':''}" id="pd-${i}"><h2>${esc(d.h)}</h2>${d.p?paras(d.p):''}
      ${d.koda?`<pre class="pcode"><code>${esc(d.koda)}</code></pre>`:''}
      ${d.pasti?`<div class="pasti">${d.h==='Pasti'?'':'<b>Pasti</b>'}<ul>${d.pasti.map(x=>`<li>${fmt(x)}</li>`).join('')}</ul></div>`:''}
      ${d.preveri?`<div class="scroll"><table class="mini pver"><thead><tr><th>Preveri z</th><th>Kaj iščeš</th></tr></thead><tbody>${d.preveri.map(([a,b])=>`<tr><td><code>${esc(a)}</code></td><td>${fmt(b)}</td></tr>`).join('')}</tbody></table></div>`:''}${marks(i)}</section>`).join('')}
    <section class="pdel" id="pkviz"><h2>Preveri razumevanje</h2><p class="note">Klikni odgovor – takoj vidiš, ali je pravilen, in zakaj.${(P[c.id]||{}).kviz?` Zadnjič: ${P[c.id].kviz.ok} / ${P[c.id].kviz.n}.`:''}</p>${mcBlock(c.kviz,'kviz')}<p class="pscore" id="kscore"></p></section>
    ${c.napake&&c.napake.length?`<section class="pdel" id="pnap"><h2>Odpravljanje napak</h2><p class="note">Izpis je s prave naprave. Kaj je narobe?</p>${mcBlock(c.napake,'nap',true)}<p class="pscore" id="nscore"></p></section>`:''}
    ${c.dril&&c.dril.length?`<section class="pdel" id="pdril"><h2>Dril ukazov</h2><p>${c.dril.length} nalog v slogu tekmovanja, vsakič z drugimi vrednostmi. Ukaze vneseš sam; Namig in ? štejeta kot pomoč.</p>
      <p class="lnav wrap"><button type="button" class="btn" id="dgo">Začni dril</button></p><div id="dril"></div></section>`:''}
    <p class="lnav wrap pnav">${k?`<a class="btn sec" href="#p-${C[k-1].id}">← ${esc(C[k-1].title)}</a>`:'<span></span>'}${k+1<C.length?`<a class="btn" href="#p-${C[k+1].id}">${esc(C[k+1].title)} →</a>`:`<a class="btn" href="#priprava">Pregled napredka →</a>`}</p>
   </article>
   <aside class="pside"><div class="pmap">${topoSVG()}</div><button type="button" class="ghost hlink" id="pbig" title="Pokaži topologijo čez cel zaslon">⛶ Celozaslonsko</button><p class="lnav wrap">${ptxGumb(ptx27())}</p><p class="note">Označene naprave: ${esc((c.hi||[]).join(', ')||'vse')}</p><p class="ptotal" id="ptotal"></p><nav class="labs" id="pnavl"></nav></aside></section>`;
  // napredek poglavja in stranski seznam
  function prog(){
    const P2=store.get('prip',{}),D2=store.get('prip-del',{}),u=prepUnits(c),dn=prepDone(c,P2,D2),pc=Math.round(100*dn/u);
    $('#pcpct',main).textContent=`${pc} % (${dn} / ${u})`;$('#pcbar',main).innerHTML=pbar(pc,'lg');
    const tot=C.reduce((s,x)=>s+prepUnits(x),0),all=C.reduce((s,x)=>s+prepDone(x,P2,D2),0);
    $('#ptotal',main).innerHTML=`<a href="#priprava">Skupaj ${Math.round(100*all/(tot||1))} % priprave</a>`;
    $('#pnavl',main).innerHTML=C.map(x=>{const q=Math.round(100*prepDone(x,P2,D2)/prepUnits(x)),nf=prepFlags([x],D2).length;
      return`<a href="#p-${x.id}" class="${x.id===c.id?'on':''}"><span>${esc(x.title)}${nf?` <span class="flagc">⚑ ${nf}</span>`:''}</span>${pbar(q,'sm')}</a>`}).join('');
  }
  prog();
  main.addEventListener('click',e=>{const b=e.target.closest('.mk');if(!b)return;const i=+b.dataset.i,f=b.dataset.m,on=!b.classList.contains('on');
    setD(i,f,on?1:0);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    if(f==='d')b.textContent=on?'✓ Predelano':'Označi kot predelano';
    if(f==='f'){const ta=main.querySelector(`.pnote[data-i="${i}"]`);ta.hidden=!on;$('#pd-'+i,main).classList.toggle('flagged',on);if(on)ta.focus();else{ta.value='';setD(i,'n','')}}});
  main.addEventListener('input',e=>{const t=e.target.closest('.pnote');if(t)setD(+t.dataset.i,'n',t.value.trim())});
  $('#pall').onclick=()=>{c.deli.forEach((_,i)=>setD(i,'d',1));main.querySelectorAll('.mkd').forEach(b=>{b.classList.add('on');b.setAttribute('aria-pressed','true');b.textContent='✓ Predelano'})};
  // skok na označen del iz pregleda
  const go=store.get('prip-goto',null);if(go!==null){store.set('prip-goto',null);const el=go==='kviz'?$('#pkviz',main):$('#pd-'+go,main);if(el)setTimeout(()=>el.scrollIntoView({block:'start'}),0)}
  // mini topologija: označi naprave poglavja
  const hi=new Set(c.hi||[]);main.querySelectorAll('.pmap .dev').forEach(g=>{g.classList.toggle('hi',hi.has(g.dataset.dev));g.classList.toggle('dim',hi.size>0&&!hi.has(g.dataset.dev))});
  main.querySelectorAll('.pmap .lk').forEach(g=>g.classList.toggle('dim',hi.size>0&&!(hi.has(g.dataset.a)&&hi.has(g.dataset.b))));
  // topologija čez cel zaslon (kopija z označenimi napravami); skrije se z ✕, Esc ali klikom zunaj
  const big=$('#topobig');
  $('#pbig').onclick=()=>{$('#tbbody').innerHTML=main.querySelector('.pmap').innerHTML;big.showModal()};
  $('#tbclose').onclick=()=>big.close();
  big.onclick=e=>{if(e.target===big)big.close()};
  // kvizi in odpravljanje napak
  const score={kviz:{ok:0,n:0},nap:{ok:0,n:0}},wrong=[];
  main.addEventListener('click',e=>{const b=e.target.closest('.pq .opt');if(!b)return;const q=b.closest('.pq');if(q.dataset.done)return;q.dataset.done=1;
    const a=+q.dataset.a,o=+b.dataset.o,K=q.dataset.k,sc=score[K];q.querySelectorAll('.opt').forEach(x=>{const j=+x.dataset.o;x.disabled=true;if(j===a)x.classList.add('ok');else if(j===o)x.classList.add('no','err')});q.querySelector('.why').hidden=false;
    if(!sc)return;sc.n++;if(o===a)sc.ok++;else if(K==='kviz')wrong.push(+q.dataset.i);
    const n=K==='kviz'?c.kviz.length:c.napake.length;$(K==='kviz'?'#kscore':'#nscore',main).textContent=`${sc.ok} / ${sc.n} pravilnih`;
    if(sc.n===n){if(K==='kviz'){save('kx',wrong.slice())}save(K,{...sc})}});
  // dril: kartice poglavja zaporedoma, v prostem načinu
  const dg=$('#dgo',main);if(dg)dg.onclick=()=>runDrill($('#dril',main),c.dril,r=>save('dril',r));
}
// dril s karticami (Priprava, Statistika): ids = kartice, onEnd({ok,n}) ob koncu
// oznaka »Pomagal sem si z dokumentacijo« za niz kartic (igra, dril)
function dokKart(D){const I=[...new Set(D.map(d=>d.c.id))].sort(),T=[...new Set(D.map(d=>d.c.title))];return PON.dok({id:'kart|'+I.join(','),ime:'Kartice: '+T.slice(0,2).join(', ')+(T.length>2?` in še ${T.length-2}`:''),kart:I,B:D.flatMap(d=>d.b||[]),sam:1,vse:D.every(d=>d.res!==null)})}
function runDrill(host,ids,onEnd){
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const deck=ids.map(id=>{const cd=CARDS.find(x=>x.id===id);return{c:cd,...cd.gen({pick}),res:null}});let i=0;const niz=Niz(host),ura=Ura({mali:j=>deck[j]&&casNaj('k:'+deck[j].c.id)?'rekord '+uraF(casNaj('k:'+deck[j].c.id)):''}),uraTu=()=>{const e=host.querySelector('.khead');if(e)e.append(ura.el);deck[i].res===null?ura.del(i):ura.stoj()};delo({ime:'dril',konec:()=>i>=deck.length});
  const card=()=>{if(i>=deck.length){const ok=deck.filter(d=>d.res).length;onEnd&&onEnd({ok,n:deck.length});
      host.innerHTML=`<div class="kar"><h2>${ok} / ${deck.length} brez napak</h2>${razHtml(deck.map(d=>({ime:d.c.title,op:d.dev+(d.cas?' · '+casIzid(d.cas):''),B:d.b||razPrazen(d.steps)})))}${dokKart(deck)}<p class="lnav wrap"><button type="button" class="btn" id="dagain">Ponovi dril</button></p></div>`;
      host.querySelector('#dagain').onclick=()=>runDrill(host,ids,onEnd);return}
    if(niz.ima(i)){const x=niz.odpri(i);uraTu();return x.focus()}const d=deck[i];host.innerHTML=`<article class="kar"><div class="khead"><span class="kdev">${esc(d.dev)}</span>${znP(d.c.id)}<span class="knum">${i+1} / ${deck.length}</span></div><h2>${esc(d.c.title)}</h2>${navKart(d.req,d.steps)}${kratBox(d.c.title+(oblika()==='brez'?'':' '+d.req))}<div class="dtr"></div></article>`;
    const tr=Trainer(host.querySelector('.dtr'),{steps:d.steps.map(s=>({step:s,mode:'ios'})),unit:'Ukaz',free:true,pok:d.pok,back:i?()=>{i--;const x=niz.odpri(i);uraTu();ura.del(i);x.nazaj()}:null,nextLabel:i+1<deck.length?'Naslednja naloga':'Rezultat',
      doneHtml:(ok,n)=>ok===n?'✓ Rešeno brez napak in pomoči.':`Rešeno, ${n-ok} od ${n} ukazov z napako ali pomočjo.`,onDone:(ok,n,_,B)=>{ura.stoj();if(d.res===null)d.cas=casShrani('k:'+d.c.id,Math.round(ura.s(i)),B);d.res=ok===n;d.b=B},next:()=>{i++;card()}});niz.shrani(i,tr);uraTu();tr.focus()};
  card();host.scrollIntoView({block:'start'});
}

/* ---------- kako deluje: animirane razlage protokolov ---------- */
// A = {id, title, ch, intro, topo:{w,h,nodes:[{id,t,x,y,sub,tb:[dx,dy]}],links:[[a,b,oznaka]]}, scenes:[…], cmds:[{c,e,s}]}
// scena: {t, p, hi:[naprave], pk:[[pot 'A>B>C', oznaka, razred, zamik]], tb:{naprava:[vrstice]}, st:{'A|B':stanje}, down:['A|B'], blk:[[naprava, sosed]]}
// razredi paketov: hello (modri), upd (oranžni, posodobitve/LSA), data (zeleni), ctl (vijolični, ARP/DHCP/BPDU …), bad (rdeči, zavržen – ✗)
const TOPIC_ANIM={'Naslovi vmesnikov':'ip','Statično usmerjanje':'static','OSPF':'ospf','EIGRP':'eigrp','BGP':'bgp','VLAN, trunk in VTP':'vlan','STP in MST':'stp',
  'EtherChannel':'etherchannel','Router-on-a-stick':'intervlan','L3 stikalo in SVI':'intervlan','HSRP in VRRP':'hsrp','NAT':'nat','ACL':'acl','DHCP':'dhcp',
  'GRE in IPsec':'gre','IPv6':'ipv6','Varnost L2':'l2sec','NTP in upravljanje':'ntp','Osnove in dostop':'ssh','QoS':'qos','Požarni zid':'zbf','VRF':'vrf','Multicast':'mcast','Redistribucija in route-map':'redist'};
// ukazi, ki imajo svoj postopek (data-potek.js), čeprav spadajo v širšo temo
const HOW_RE=[[/^(ip sla|icmp-echo|tcp-connect|udp-jitter|track \d+ (ip sla|list)|object \d+$|event track)/i,'sla'],[/^(event |action |snmp-server (view|host|enable traps|trap-source)|logging (rate-limit|origin-id|count|console)|service sequence|netconf|restconf|ip http (secure-server|auth|access)|erspan-id|origin ip|monitor session \d+ type)/i,'nadzor'],[/^(control-plane|parser view|commands exec|log config|logging (enable|size)|hidekeys|notify syslog|ip ssh (dh|server|source|time|auth)|security passwords|no service pad|no ip source-route|service tcp-keep|enable algorithm|ip icmp rate|no ip unreach)/i,'utrd'],[/^(mab$|authentication (event|host-mode|order|priority|violation|periodic|timer)|aaa (group|server|accounting|authorization network)|radius-server)/i,'dot1x'],[/^(no )?area \d+ (stub|nssa|range|default-cost)/i,'ospfobm'],[/^(ipv6 router ospf|ipv6 ospf )/i,'ospfv3'],[/^(ip policy|set ip next-hop)/i,'pbr'],[/^(aaa (new-model|authentication login|authorization|common-criteria)|radius server|privilege exec)/i,'aaa'],[/dot1x|^authentication port-control/i,'dot1x'],[/^(monitor session|flow |ip flow )/i,'span'],[/^(ip ftp|file prompt|path ftp|copy (running-config )?ftp)/i,'ftp'],[/^(ip tftp|archive$|path tftp|write-memory$|time-period |tftp-server|copy (running-config )?tftp)/i,'tftp'],[/^(snmp-server|logging (host|trap|source)|lldp run)/i,'uprav'],[/nhrp|gre multipoint/i,'dmvpn']];
// animacija za korak i: VRRP/HSRP po ukazu; pri splošnem ukazu (naslov, SVI, podvmesnik) tema naslednjih ukazov v bloku, sicer prevladujoča tema naloge
const HOW_GEN=new Set(['ip','intervlan','ssh']);
function howAt(SS,i,st){const s=st(i),c=classify(SS,i,s.mode,s.lab);if(!c)return null;
  if(/\bbfd\b/i.test(ansOf(SS[i])))return'bfd';if(/^(key chain|key \d|key-string|cryptographic-algorithm|ip ospf (authentication|message-digest-key))/i.test(ansOf(SS[i])))return'ospfkey';if(/(dhcp snooping|arp inspection)/i.test(ansOf(SS[i])))return'snooping';const re=HOW_RE.find(x=>x[0].test(ansOf(SS[i])));if(re)return re[1];return c.t==='HSRP in VRRP'?(/^(vrrp|fhrp|address|priority)\b/i.test(ansOf(SS[i]))?'vrrp':'hsrp'):TOPIC_ANIM[c.t]||null}
function howFor(SS,i,st){const cur=i!=null?howAt(SS,i,st):null;if(cur&&!HOW_GEN.has(cur))return cur;
  for(let j=(i??-1)+1;j<SS.length&&!T_OPEN.test(ansOf(SS[j]).toLowerCase());j++){const a=howAt(SS,j,st);if(a&&!HOW_GEN.has(a))return a}
  const n={};SS.forEach((_,j)=>{const a=howAt(SS,j,st);if(a&&!HOW_GEN.has(a))n[a]=(n[a]||0)+1});
  const best=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return best||cur}
const animOf=id=>(window.ANIM||[]).find(a=>a.id===id)||(q=>q&&q.ime?{id,title:q.ime,short:q.ime,desc:q.desc}:null)((window.POTEK||{})[id]); // brez animacije: samo postopek
// vrstni red kot pri nastavljanju omrežja
const HOWS=[['Osnove naprave',['ssh','aaa','utrd','ip','ntp','uprav','nadzor','tftp','ftp','span']],['Stikala',['vlan','vtp','stp','etherchannel','intervlan','l2sec','snooping','dot1x']],['Usmerjanje',['static','sla','ospf','ospfobm','ospfkey','ospfv3','bfd','eigrp','redist','bgp','pbr','vrf','ipv6','mcast']],['Prehod in storitve',['hsrp','vrrp','dhcp','nat','qos']],['Varnost in tuneli',['acl','zbf','gre','dmvpn']]];
// »Nastavitev po vrsti«: koraki z ukazi in razlago, preverjanje, pogoste napake; gumb »Pokaži na sliki« poveže korak s sceno animacije
// kopiranje (zahteva uporabnika): klik na ukaz kopira ukaz, »Kopiraj« vse ukaze koraka, označeno z miško samo ukaze brez razlag
// ukazi koraka, pripravljeni za lepljenje: pred ukazom načina # je end; copy run start izpusti, če sledi write memory (vprašal bi za ime datoteke in vanj ujel naslednjo vrstico)
const ptkUkazi=C=>C.flatMap((x,i)=>{if(/^copy running-config startup-config$/.test(x.c)&&C.some(y=>y.c==='write memory'))return[];const p=C[i-1];return p&&p.m!=='#'&&x.m==='#'&&!/^end$/.test(p.c)?['end',x.c]:[x.c]}).join('\n');
const ptkUkaz=(c,t)=>`<code class="ptk-u"${t?` data-t="${esc(t)}"`:''} role="button" tabindex="0" title="Klikni za kopiranje">${esc(c)}</code>`;
async function ptkKopiraj(el,t){let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){ok=false;const L=el.matches('.ptk-u')?[el]:[...el.closest('li').querySelectorAll('.ptk-u')];getSelection().setBaseAndExtent(L[0],0,L[L.length-1],L[L.length-1].childNodes.length)}
  clearTimeout(el._k);if(el.matches('.ptk-u')){el.dataset.kop=ok?'Kopirano':'Pritisni Ctrl+C'}else el.textContent=ok?'Kopirano':'Pritisni Ctrl+C';
  el._k=setTimeout(()=>{if(el.matches('.ptk-u'))delete el.dataset.kop;else el.textContent='Kopiraj'},1600)}
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.ptk-u')){e.preventDefault();e.target.click()}});
document.addEventListener('copy',e=>{const g=getSelection();if(!g.rangeCount||!e.clipboardData)return;const L=[...document.querySelectorAll('.ptk-u')].filter(c=>c.offsetParent&&g.containsNode(c,true));if(L.length<2)return;e.preventDefault();e.clipboardData.setData('text/plain',L.map(c=>c.textContent).join('\n'))});
/* »Najmanj ukazov« (zahteva uporabnika: na tekmovanju ukaze prešteje in ve, da je vse): šteje vidne vrstice obveznih korakov brez navigacije (exit, end), drugih možnosti in ukazov po izbiri; oznake x.s in x.v so na koncu data-potek.js.
   V = vloge (naprave z različnim številom), K = število po korakih in vlogah, N = skupaj po vlogah, Z = načini, v katere se postopek vrne brez zapisanega ukaza (niso v številu) */
const PTK_VST=/^(interface|(ipv6 )?router|address-family|af-interface|topology|line|vlan|(ip|ipv6) access-list|route-map|key|aaa common|radius server|(ip|ipv6) dhcp pool|crypto|peer|template|spanning-tree mst conf|class|policy-map|flow|vrf|archive|zone-pair|time-range|ip sla|icmp-echo)/;
function ptkStej(q){const V=q.vloge&&q.vloge.length?q.vloge:[''],st=(x,r)=>!x.s&&(x.v==null||x.v===r),K=q.koraki.map(k=>V.map((_,r)=>k.c.filter(x=>st(x,r)).length)),N=V.map((_,r)=>q.koraki.reduce((n,k,i)=>n+(k.izb?0:K[i][r]),0)),Z=new Set();
  V.forEach((_,r)=>{let S=['(config)#'],pr=null;const od={};q.koraki.forEach(k=>k.izb||k.c.forEach(x=>{if(!(st(x,r)||x.s==='p'))return;const m=x.m;
    if(m==='#'||m==='(config)#')S=[m];else if(S.includes(m))S=S.slice(0,S.indexOf(m)+1);else if(pr&&PTK_VST.test(pr.c)&&S[S.length-1]===pr.m){S.push(m);od[m]=pr.c}else{if(od[m])Z.add(od[m]);S=['(config)#',m]}
    pr=x}))});return{V,K,N,Z:[...Z]}}
const PTK_OZN={a:'druga možnost',n:'po izbiri',d:'šteje pri GRE in IPsec',p:'ne šteje',v:'preverjanje'};
const ptkSteviloHtml=(q,T)=>`<p class="ptk-naj">Najmanj ukazov${q.primer?' za '+esc(q.primer):''}: ${T.V.map((v,r)=>`${v?esc(v)+' ':''}<b>${T.N[r]}</b>`).join(', ')}</p><p class="note">Štej vse ukaze, tudi vstop v način (<code>interface</code>, <code>router</code> …), brez sivih. Korak »po potrebi« prištej, če ga zahteva naloga.${T.Z.length?` Ponoven vstop ${T.Z.map(z=>`<code>${esc(z)}</code>`).join(' in ')} ni vštet.`:''}</p>`;
// koliko ukazov ima vsak del postopka in kdaj ga potrebuješ (zahteva uporabnika); klik na del skoči nanj
const ptkDeliHtml=(q,T)=>{const vl=T.V.length>1||T.V[0],vr=(h,kdaj,n,c,i)=>`<tr${c?` class="${c}"`:''}><th scope="row">${i==null?h:`<button type="button" class="ptk-kk" data-kor="${i}">${h}</button>`}</th><td>${kdaj}</td>${n.map(x=>`<td class="st">${x||'–'}</td>`).join('')}</tr>`;
  return`<details class="ptk-del" open><summary>Koliko ukazov ima vsak del</summary><div class="tw"><table class="ptk-t"><thead><tr><th>Del</th><th>Kdaj</th>${T.V.map(v=>`<th class="st">${vl&&v?esc(v[0].toUpperCase()+v.slice(1)):'Ukazov'}</th>`).join('')}</tr></thead>
    <tbody>${q.koraki.map((k,i)=>T.K[i].some(Boolean)?vr(esc(k.h),k.izb?esc(k.kdaj):'vedno',T.K[i],k.izb?'izb':'',i):'').join('')}</tbody><tfoot>${vr('Skupaj','brez delov »po potrebi«',T.N)}</tfoot></table></div></details>`};
const ptkKorakHtml=(T,i)=>{const n=T.K[i];return n.every(x=>x===n[0])?n[0]?ukazov(n[0]):'':T.V.map((v,r)=>n[r]?`${esc(v)} ${n[r]}`:'').filter(Boolean).join(', ')};
function potekHtml(A){const q=(window.POTEK||{})[A.id];if(!q)return'';const T=ptkStej(q),skr=x=>x.s&&x.s!=='p'; // skr = skrij pri »Samo najmanj ukazov«
  const sc=k=>{const h=(A.cmds||[]).find(x=>x.s!=null&&k.c.some(y=>y.c===x.c))||(A.cmds||[]).find(x=>x.s!=null&&k.c.some(y=>y.c.split(' ').slice(0,3).join(' ')===x.c.split(' ').slice(0,3).join(' ')));return h?h.s:null};
  return`<section class="ptk" data-del="potek"><h2>Nastavitev po vrsti</h2><p class="ptk-kje"><b>Kje:</b> ${fmt(q.kje)}</p>${ptkSteviloHtml(q,T)}${ptkDeliHtml(q,T)}<p class="note">Klikni ukaz, da ga kopiraš. »Kopiraj« pri koraku kopira vse njegove ukaze.</p>
    <p class="lnav wrap"><button type="button" class="ghost tog" data-ptk="osn" aria-pressed="false">Samo najmanj ukazov</button><button type="button" class="ghost tog" data-ptk="cist" aria-pressed="false">Samo ukazi</button></p>
    <ol class="ptk-l">${q.koraki.map((k,ki)=>{let m='';const s=sc(k);return`<li class="${k.izb?'izb':k.c.every(skr)?'brez':''}"${s!=null?` data-sc="${s}"`:''}><div class="ptk-h"><h3>${esc(k.h)}</h3>${k.izb?'<span class="ptk-z">po potrebi</span>':''}<span class="ptk-st">${ptkKorakHtml(T,ki)}</span>${s!=null?`<button type="button" class="ghost" data-s="${s}">Pokaži na sliki</button>`:''}<button type="button" class="ghost" data-kopk="${A.id}|${ki}" title="Kopiraj vse ukaze tega koraka">Kopiraj</button></div><p class="ptk-p">${fmt(k.p)}</p>${poliHtml(poliNal(k.c.map(x=>['X'+x.m,'',x.c])))}
      <div class="ptk-b">${k.c.map((x,i)=>{const n=x.m!==m;m=x.m;let j=i;while(k.c[j]&&k.c[j].m===m&&skr(k.c[j]))j++;return`${n?`<div class="ptk-m${k.c[j]&&k.c[j].m===m?'':' skr'}">${esc(x.m)}</div>`:''}<div class="ptk-v${x.s?' ne':''}${skr(x)?' skr':''}">${ptkUkaz(x.c,x.s?PTK_OZN[x.s]:x.v!=null?q.vloge[x.v]:'')}<span>${fmt(x.e)}</span></div>`}).join('')}</div></li>`}).join('')}</ol></section>
    <section class="ptk" data-del="prev"><h2>Preverjanje</h2><div class="ptk-b">${q.preveri.map(x=>`<div class="ptk-v">${ptkUkaz(x.c)}<span>${fmt(x.e)}</span></div>`).join('')}</div></section>
    <section class="ptk" data-del="nap"><h2>Pogoste napake</h2><dl class="ptk-n">${q.napake.map(x=>`<dt>${fmt(x.h)}</dt><dd>${fmt(x.e)}</dd>`).join('')}</dl></section>`}
function potekKlik(host,e){const kd=e.target.closest('[data-kor]');if(kd){const l=host.querySelectorAll('.ptk-l>li')[+kd.dataset.kor];return l&&l.scrollIntoView({block:'start',behavior:reduceMotion()?'auto':'smooth'})}
  const j=e.target.closest('[data-skok]'),t=e.target.closest('[data-ptk]'),u=e.target.closest('.ptk-u'),kk=e.target.closest('[data-kopk]');
  if(u&&getSelection().isCollapsed)ptkKopiraj(u,u.textContent);
  if(kk){const[id,i]=kk.dataset.kopk.split('|');ptkKopiraj(kk,ptkUkazi(POTEK[id].koraki[i].c.filter(x=>!kk.closest('.ptk-osn')||!x.s||x.s==='p')))}
  if(j){const d=$(`[data-del="${j.dataset.skok}"]`,host);d&&d.scrollIntoView({block:'start',behavior:reduceMotion()?'auto':'smooth'})}
  if(t){const on=t.classList.toggle('on');t.setAttribute('aria-pressed',on);$('.anim',host).classList.toggle('ptk-'+t.dataset.ptk,on)}}
const reduceMotion=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// tabela ob napravi: okvir na sliki
function animTab(n,L){const[dx,dy]=n.tb||[30,30];return{x:n.x+dx,y:n.y+dy,w:Math.max(...L.map(l=>l.length))*6.9+16,h:L.length*15+10}}
function animSVG(A){
  const T=A.topo,N=Object.fromEntries(T.nodes.map(n=>[n.id,n]));
  let s=`<svg viewBox="0 0 ${T.w} ${T.h}" class="astg" role="img" aria-label="${esc(A.title)}">`;
  T.links.forEach(([a,b])=>{const p=N[a],q=N[b];s+=`<g class="alk" data-k="${esc(a+'|'+b)}"><line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/></g>`});
  // vmesniki z naslovi, omrežja in stanja povezav: prosto mesto ob črti (razpOznake), mimo tabel in oznak blokade iz vseh scen
  const nd=T.nodes.map(n=>({...n,sub:n.sub?[].concat(n.sub):[]})),ov=[];
  A.scenes.forEach(sc=>{Object.entries(sc.tb||{}).forEach(([id,L])=>{if(N[id]&&L.length)ov.push(animTab(N[id],L))});(sc.blk||[]).forEach(([a,b])=>{const p=N[a],q=N[b];if(p&&q)ov.push({x:p.x+(q.x-p.x)*.28-10,y:p.y+(q.y-p.y)*.28-10,w:20,h:20})})});
  const st=(a,b)=>A.scenes.map(sc=>(sc.st||{})[a+'|'+b]||(sc.st||{})[b+'|'+a]||'').sort((x,y)=>y.length-x.length)[0];
  s+=razpOznake({w:T.w,h:T.h,nodes:nd,ovire:ov,links:T.links.map(([a,b,mid,la,lb])=>({a,b,mid,la,lb,st:st(a,b)}))});
  nd.forEach(n=>{const y0=n.t==='r'?38:n.t==='pc'?26:n.t==='cloud'?28:36,sub=subVrste(n).map(x=>x.as?asZn(x.cx,x.y+1.5,x.t):`<text x="${30*x.st}" y="${x.y+11}" class="ds" style="text-anchor:${x.st>0?'start':x.st<0?'end':'middle'}">${esc(x.t)}</text>`).join('');
    s+=`<g class="anode" data-n="${esc(n.id)}" transform="translate(${n.x},${n.y})">${icon2(n.t)}<text y="${y0}" class="dl">${esc(n.id)}</text>${sub}</g>`});
  return s+'<g class="ablk"></g><g class="atbs"></g><g class="apk"></g></svg>';
}
function animView(host,A,opt={}){
  if(!A){host.innerHTML='<p class="note">Za to temo razlage še ni.</p>';return}
  const kon=new AbortController(),potek=potekHtml(A),skok=potek?`<p class="ptk-s">${A.topo?'<button type="button" class="chip" data-skok="anim">Animacija</button>':''}<button type="button" class="chip" data-skok="potek">Nastavitev po vrsti</button><button type="button" class="chip" data-skok="prev">Preverjanje</button><button type="button" class="chip" data-skok="nap">Pogoste napake</button></p>`:'';
  host.addEventListener('click',e=>potekKlik(host,e),{signal:kon.signal});
  if(!A.topo){host.innerHTML=`<div class="anim">${opt.head?`<h2>${esc(A.title)}</h2>`:''}<p class="lead">${fmt(A.desc||'')}</p>${kratBox(A.title+' '+A.desc)}${skok}${potek}</div>`;return{stop:()=>kon.abort()}}
  const N=Object.fromEntries(A.topo.nodes.map(n=>[n.id,n]));let k=0,tok=0,auto=null; // kon: okno #how isti element uporabi za vse animacije
  host.innerHTML=`<div class="anim">${opt.head?`<h2>${esc(A.title)}</h2>`:''}${A.intro?`<p class="lead">${fmt(A.intro)}</p>`:''}${kratBox(A.title+' '+A.intro)}${skok}
    <div class="astage" data-del="anim">${animSVG(A)}</div><p class="lnav wrap">${ptxGumb([['Packet Tracer',()=>{const s=window.PKT.slika(A.topo,ptModel);s.X.naslov=A.title+': nastavljeni so naslovi in VLAN-i s slike, protokol nastavi sam.';return{ime:A.id,...s,txt:(X,ime)=>window.NAVTXT.slika(A.title,[A.intro,'Nastavljeni so naslovi in VLAN-i s slike, protokol nastavi sam. Ukazi po vrsti so v trenerju v zavihku Kako deluje.'],s.T,X,{ime,koraki:((window.POTEK||{})[A.id]||{koraki:[]}).koraki.map(k=>`${k.h}${k.izb?' (izbirno)':''}: ${k.p}`)})}}]])}</p>
    <div class="acap"><div class="ahead"><b class="at"></b><span class="an"></span></div><div class="ap"></div>
     <p class="lnav wrap actl"><button type="button" class="ghost" data-x="prev">← Nazaj</button><button type="button" class="ghost" data-x="again">⟳ Ponovi</button><button type="button" class="ghost tog" data-x="auto">▶ Samodejno</button><button type="button" class="btn" data-x="next">Naprej →</button></p></div>
    ${potek}
    ${A.ch?`<p class="lnav wrap"><a class="ghost" href="#p-${A.ch}">Poglavje v Pripravi</a></p>`:''}</div>`;
  const svg=$('.astg',host),cap=$('.acap',host);
  const pt=id=>N[id];
  function tables(sc,prev){
    const g=$('.atbs',svg);g.innerHTML='';
    Object.entries(sc.tb||{}).forEach(([id,lines])=>{const n=pt(id);if(!n||!lines.length)return;const{x,y,w,h}=animTab(n,lines),old=new Set((prev&&prev.tb&&prev.tb[id])||[]);
      g.insertAdjacentHTML('beforeend',`<g class="atb" transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="5"/>${lines.map((l,i)=>`<text x="8" y="${17+i*15}" class="${old.has(l)||!prev?'':'new'}">${esc(l)}</text>`).join('')}</g>`)});
  }
  function packets(sc,my){
    const g=$('.apk',svg);g.innerHTML='';
    (sc.pk||[]).forEach(([path,label,cls,delay])=>{const P=path.split('>').map(pt).filter(Boolean);if(P.length<2)return;
      const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.setAttribute('class','pkt '+(cls||'data'));
      el.innerHTML=`<circle r="7"/><text y="-11" text-anchor="middle">${esc(label||'')}</text>`;g.appendChild(el);
      const at=(x,y)=>el.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)})`);
      const hops=P.length-1,dur=1100*hops,start=performance.now()+(delay||0)*1000;
      const end=()=>{const L=P[P.length-1];at(L.x,L.y-(cls==='bad'?0:0));if(cls==='bad')el.insertAdjacentHTML('beforeend','<text class="xx" y="5" text-anchor="middle">✗</text>')};
      if(reduceMotion()){end();return}
      at(P[0].x,P[0].y);el.style.opacity=delay?0:1;
      const step=now=>{if(my!==tok)return;const t=(now-start)/dur;if(t<0){requestAnimationFrame(step);return}el.style.opacity=1;
        if(t>=1)return end();const f=t*hops,i=Math.min(hops-1,Math.floor(f)),u=f-i,a=P[i],b=P[i+1];at(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u);requestAnimationFrame(step)};
      requestAnimationFrame(step)});
  }
  function show(i){
    k=Math.max(0,Math.min(A.scenes.length-1,i));const sc=A.scenes[k],prev=k?A.scenes[k-1]:null,my=++tok;
    $('.at',cap).textContent=sc.t;$('.an',cap).textContent=`${k+1} / ${A.scenes.length}`;$('.ap',cap).innerHTML=paras(sc.p)+kratBox(sc.t+' '+sc.p+' '+(sc.pk||[]).map(x=>x[1]).join(' '),null,4);
    svg.querySelectorAll('.anode').forEach(g=>g.classList.toggle('hi',(sc.hi||[]).includes(g.dataset.n)));
    svg.querySelectorAll('.alk').forEach(g=>{const key=g.dataset.k,rev=key.split('|').reverse().join('|'),stt=(sc.st||{})[key]||(sc.st||{})[rev]||'';
      const u=svg.querySelector(`[data-st="${[...svg.querySelectorAll('.alk')].indexOf(g)}"]`);if(u)u.textContent=stt;g.classList.toggle('down',(sc.down||[]).some(d=>d===key||d===rev))});
    const bl=$('.ablk',svg);bl.innerHTML=(sc.blk||[]).map(([a,b])=>{const p=pt(a),q=pt(b);if(!p||!q)return'';const x=p.x+(q.x-p.x)*.28,y=p.y+(q.y-p.y)*.28;
      return`<g class="xblk" transform="translate(${x},${y})"><circle r="9"/><path d="M-4-4l8 8M4-4l-8 8"/></g>`}).join('');
    tables(sc,prev);packets(sc,my);
    cap.querySelector('[data-x="prev"]').disabled=!k;cap.querySelector('[data-x="next"]').disabled=k===A.scenes.length-1;
    host.querySelectorAll('.ptk-l li').forEach(li=>{const b=li.querySelector('[data-s]');if(b){const on=+li.dataset.sc===k;b.classList.toggle('zdaj',on);b.textContent=on?'Zdaj na sliki':'Pokaži na sliki'}});
  }
  host.addEventListener('click',e=>{const b=e.target.closest('[data-x],[data-s]');if(!b)return;
    if(b.dataset.s!=null){show(+b.dataset.s);$('.astage',host).scrollIntoView({block:'start',behavior:reduceMotion()?'auto':'smooth'});return}
    const x=b.dataset.x;if(x==='prev')show(k-1);if(x==='next')show(k+1);if(x==='again')show(k);
    if(x==='auto'){if(auto){clearInterval(auto);auto=null}else{auto=setInterval(()=>{if(k>=A.scenes.length-1){clearInterval(auto);auto=null;b.classList.remove('on');return}show(k+1)},5200)}b.classList.toggle('on',!!auto)}},{signal:kon.signal});
  show(0);
  return{stop:()=>{tok++;if(auto)clearInterval(auto);kon.abort()}};
}
let howCtl=null;
document.addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(b)openHow(b.dataset.how);if(e.target.closest('#howclose'))$('#how').close()});
document.addEventListener('close',e=>{if(e.target.id==='how'&&howCtl)howCtl.stop()},true);
function openHow(id){
  const d=$('#how');if(!d)return;const A=animOf(id);
  $('#howbody').innerHTML='';howCtl&&howCtl.stop();howCtl=animView($('#howbody'),A,{head:true});$('#howbody').scrollTop=d.scrollTop=0;
  $('#howlist').innerHTML=HOWS.flatMap(x=>x[1]).map(animOf).filter(Boolean).map(a=>`<button type="button" class="chip${a.id===id?' on':''}" data-how="${a.id}">${esc(a.short||a.title)}</button>`).join('');
  if(!d.open)d.showModal();const on=$('#howlist .on');if(on)$('#howlist').scrollLeft=on.offsetLeft-$('#howlist').offsetLeft-60;
}
// gumb ↑ za skok na vrh dolge strani: pokaže se, ko naslov strani (h1) ni več viden
function gumbVrh(main){
  const h=$('h1',main),b=document.createElement('button');b.type='button';b.className='navrh';b.hidden=true;b.title='Na vrh strani';b.setAttribute('aria-label','Na vrh strani');b.textContent='↑';
  b.onclick=()=>window.scrollTo({top:0,behavior:reduceMotion()?'instant':'smooth'});main.appendChild(b);
  new IntersectionObserver(([x])=>{b.hidden=x.isIntersecting}).observe(h)}
function viewHow(main,id){
  const V=HOWS.flatMap(x=>x[1]);
  if(!id){main.innerHTML=`<section class="band narrow"><h1>Kako deluje</h1><p class="lead">Pri vsaki temi: animacija, kaj se dogaja v omrežju, nato nastavitev po vrsti z vsemi ukazi in razlago, preverjanje in pogoste napake. Teme so v vrstnem redu, kot nastavljaš omrežje. Med vajami jih odpreš z gumbom »Kako deluje?«.</p>
    ${HOWS.map(([ime,I])=>`<h2 class="hsk">${ime}</h2><div class="hgrid">${I.map(animOf).filter(Boolean).map(a=>`<a class="hcard" href="#k-${a.id}"><b>${esc(a.short||a.title)}</b>${kratList(a.short||a.title).map(k=>`<span class="kfull">${esc(KR[k][0])}</span>`).join('')}<span>${esc(a.desc||'')}</span></a>`).join('')}</div>`).join('')}</section>`;gumbVrh(main);return}
  const A=animOf(id);if(!A){location.replace('#kako');return}
  main.innerHTML=`<section class="band narrow"><p class="pnum"><a href="#kako">← Kako deluje</a></p><h1>${esc(A.title)}</h1><div id="hv"></div><p class="lnav pnav">${[[-1,'← '],[1,'']].map(([d,p])=>{const n=animOf(V[V.indexOf(id)+d]);return n?`<a class="ghost" href="#k-${n.id}">${p}${esc(n.short||n.title)}${d>0?' →':''}</a>`:'<span></span>'}).join('')}</p></section>`;
  animView($('#hv'),A);gumbVrh(main);
}

/* ---------- statistika: kaj ti gre in kaj ne ---------- */
let CARD_TOPICS=null; // tema → kartice, ki jo vadijo
function cardsFor(t){
  if(!CARD_TOPICS){CARD_TOPICS={};const pick=a=>a[0];CARDS.forEach(cd=>{const S=cd.gen({pick}).steps;new Set(S.map((_,i)=>(classify(S,i,'ios')||{}).t).filter(Boolean)).forEach(x=>(CARD_TOPICS[x]=CARD_TOPICS[x]||[]).push(cd.id))})}
  return CARD_TOPICS[t]||[];
}
/* ---------- mrežni graf: močne in šibke točke ---------- */
function mocGraf(host){
  const DP=pozDnevi(store.get('dnevnik',{d:{}}),danK()),M=moci(store.get('stat',{t:{}}),DP),K=M.filter(x=>x.v!==null),n=M.length,W=600,H=470,cx=W/2,cy=H/2,Rr=158;
  const pt=(i,v)=>{const f=-Math.PI/2+2*Math.PI*i/n,r=Rr*v/100;return[cx+r*Math.cos(f),cy+r*Math.sin(f)]},P=(i,v)=>pt(i,v).map(z=>z.toFixed(1)).join(',');
  const by=K.slice().sort((p,q)=>q.v-p.v),moc=by.filter(x=>x.v>=80).slice(0,3),sib=by.slice().reverse().filter(x=>!moc.includes(x)).slice(0,moc.length?3:5),ni=M.filter(x=>x.v===null);
  let g='';[25,50,75,100].forEach(r=>{g+=`<polygon class="mr${r===100?' z':''}" points="${M.map((_,i)=>P(i,r)).join(' ')}"/>`});
  M.forEach((x,i)=>{const[a,b]=pt(i,100);g+=`<line class="mr" x1="${cx}" y1="${cy}" x2="${a.toFixed(1)}" y2="${b.toFixed(1)}"/>`});
  if(K.length>2)g+=`<polygon class="mp mz" points="${M.map((x,i)=>x.z===null?null:P(i,x.z)).filter(Boolean).join(' ')}"/><polygon class="mp" points="${M.map((x,i)=>x.v===null?null:P(i,x.v)).filter(Boolean).join(' ')}"/>`;
  [50,100].forEach(r=>{const[,y]=pt(0,r);g+=`<text class="mt" x="${cx+5}" y="${(y+12).toFixed(1)}">${r}</text>`});
  M.forEach((x,i)=>{const[a,b]=pt(i,113),c=Math.cos(-Math.PI/2+2*Math.PI*i/n),an=Math.abs(c)<.15?'middle':c>0?'start':'end',dy=b<cy-Rr*.9?-8:b>cy+Rr*.9?12:2,d=x.v===null?null:pt(i,x.v),f0=-Math.PI/2+2*Math.PI*(i-.5)/n,f1=-Math.PI/2+2*Math.PI*(i+.5)/n,r2=Rr*1.12;
    g+=`<g class="mo${x.v===null?' ni':''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(x.ime)}: ${x.v===null?'premalo podatkov':x.v+' %'}"><path class="mh" d="M${cx} ${cy}L${(cx+r2*Math.cos(f0)).toFixed(1)} ${(cy+r2*Math.sin(f0)).toFixed(1)}A${r2} ${r2} 0 0 1 ${(cx+r2*Math.cos(f1)).toFixed(1)} ${(cy+r2*Math.sin(f1)).toFixed(1)}Z"/>${d?`<circle class="md" cx="${d[0].toFixed(1)}" cy="${d[1].toFixed(1)}" r="5"/>`:''}<text class="ml" x="${a.toFixed(1)}" y="${(b+dy).toFixed(1)}" text-anchor="${an}">${esc(x.ime)}<tspan class="mv" x="${a.toFixed(1)}" dy="16">${x.v===null?'–':x.v+' %'}</tspan></text></g>`});
  const manjka=x=>x.manjka.length?`<details class="ref mman"${x.manjka.length<9?' open':''}><summary>Sam še ne znaš (${x.manjka.length})</summary><p>${x.manjka.slice(0,40).map(a=>`<code>${esc(a)}</code>`).join(' ')}${x.manjka.length>40?' …':''}</p></details>`:'';
  const stari=x=>x.stari.length?`<details class="ref mman"><summary>Ponovi, predolgo jih nisi vadil (${x.stari.length})</summary><p>${x.stari.slice(0,40).map(a=>`<code>${esc(a)}</code>`).join(' ')}${x.stari.length>40?' …':''}</p></details>`:'';
  const pada=K.filter(x=>x.v0>x.v).sort((p,q)=>(q.v0-q.v)-(p.v0-p.v)).slice(0,4);
  const vrst=x=>`<li><button type="button" class="mimen" data-i="${M.indexOf(x)}">${esc(x.ime)}</button><span class="mbar"><i style="width:${x.v}%"></i></span><span class="mvv">${x.v} %</span></li>`;
  const pregled=()=>K.length?`${moc.length?`<h3>Močne točke</h3><ul class="mlist">${moc.map(vrst).join('')}</ul>`:'<h3>Močne točke</h3><p class="note">Še nobene. Tema postane močna, ko njene ukaze dvakrat zapored napišeš sam, samo po navodilih s pole.</p>'}${sib.length?`<h3>Šibke točke</h3><ul class="mlist">${sib.map(vrst).join('')}</ul>`:''}${pada.length?`<h3>Pada, ker ne vadiš</h3><ul class="mlist mpad">${pada.map(x=>`<li><button type="button" class="mimen" data-i="${M.indexOf(x)}">${esc(x.ime)}</button><span class="mvv">${x.v0} → ${x.v} %</span></li>`).join('')}</ul>`:''}${ni.length?`<p class="note">Premalo podatkov (manj kot 5 ukazov): ${ni.map(x=>esc(x.ime)).join(', ')}.</p>`:''}<p class="note"><i class="mkl"></i> znaš sam: ukazi za nalogo, ki jih napišeš v prvo samo po navodilih (Igra, Izpit, Ekstremno, Navodila 2027). Vaja z navodili za vsak korak prinese največ 30 %.<br><i class="mkl mkz"></i> vse vaje, tudi z navodili za vsak korak.<br>Ukaz, ki ga ne vadiš več kot 3 dni, vsak dan izgubi 3 % ocene (največ 60 %). Ko ga spet napišeš, se ocena vrne.</p><p class="note">Klikni področje za podrobnosti. <a href="#dnevnik">Dnevnik in ponavljanje</a></p>`
    :`<p>Tukaj se bo narisalo, kaj ti gre in kaj ne. Reši vsaj 5 ukazov z nekega področja.</p><p class="lnav wrap"><a class="btn" href="#t26">Konfiguracija 2027 →</a><a class="btn sec" href="#igra">Igra s karticami</a></p>`;
  host.innerHTML=`<div class="moc"><div class="mgraf"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mrežni graf močnih in šibkih točk po področjih">${g}</svg></div><div class="mdesno" aria-live="polite">${pregled()}</div><div class="mdril"></div></div>`;
  const D=$('.mdesno',host);
  const izberi=i=>{host.querySelectorAll('.mo').forEach(e=>e.classList.toggle('on',+e.dataset.i===i));if(i<0){D.innerHTML=pregled();return}
    const x=M[i],kart=[...new Set(x.teme.concat(PODR[i][1].filter(t=>typeof t==='string')).flatMap(cardsFor))];
    D.innerHTML=`<button type="button" class="ghost" data-nazaj>← Pregled</button><h3>${esc(x.ime)} ${x.v===null?'<span class="sb s0">premalo podatkov</span>':znOznaka(x.v)}</h3>${x.n?`<p class="mvel">${x.v===null?'–':x.v+' %'}</p><p class="note">Sam napišeš ${x.ksam} od ${x.kn} ukazov, ki jih rabiš za nalogo.${x.zr===null?'':` Z vsemi vajami: ${x.zr} % v prvo.`} Skupaj ${x.n} ukazov, ${x.w} napak, ${x.h} s pomočjo.</p>${x.zad?`<p class="note">Zadnja vaja: ${pred(Math.max(0,danRaz(x.zad,DP.danes)))}.${x.v0>x.v?` Brez pozabljanja bi imel ${x.v0} %.`:''}</p>`:''}${stari(x)}${manjka(x)}`:'<p class="note">Tega področja še nisi vadil.</p>'}${x.teme.length>1?`<p class="note">Vključuje: ${x.teme.map(esc).join(', ')}</p>`:''}
     <p class="lnav wrap">${kart.length&&x.ime!=='Show ukazi'?`<button type="button" class="btn" data-vadi>Vadi (${Math.min(6,kart.length)} nalog)</button>`:''}${x.scen.length?'<button type="button" class="btn sec" data-izpit>Izpit iz te teme</button>':''}<a class="btn sec" href="${x.href}">Odpri vajo</a></p>`;
    const iz=$('[data-izpit]',D);if(iz)iz.onclick=()=>{store.set('scen-teme',x.scen.slice(0,1));store.set('scen-nacin','izpit');scZapri();location.hash='#scenariji'};
    const b=$('[data-vadi]',D);if(b)b.onclick=()=>{const h=$('.mdril',host);runDrill(h,shuffle(kart.slice()).slice(0,6))}};
  host.onclick=e=>{const o=e.target.closest('[data-i]');if(o)return izberi(+o.dataset.i);if(e.target.closest('[data-nazaj]'))izberi(-1)};
  host.onkeydown=e=>{const o=e.target.closest('.mo');if(o&&(e.key==='Enter'||e.key===' ')){e.preventDefault();izberi(+o.dataset.i)}};
}
function viewStat(main){
  const S=store.get('stat',{t:{},c:{}}),T=Object.entries(S.t||{}),pct=x=>Math.round(100*x.ok/Math.max(1,x.n));
  const tot=T.reduce((a,[,x])=>({n:a.n+x.n,ok:a.ok+x.ok,w:a.w+x.w}),{n:0,ok:0,w:0});
  const MIN=5,ch=t=>(TOPICS.find(x=>x[0]===t)||[])[2];
  const DP=pozDnevi(store.get('dnevnik',{d:{}}),danK()),Zn=new Map(T.map(([t])=>[t,znanje(S,t,DP)])),zn=t=>Zn.get(t),badge=(t,x)=>x.n<MIN?'<span class="sb s0">premalo podatkov</span>':znOznaka(zn(t).v);
  const rows=T.sort((a,b)=>(a[1].n<MIN)-(b[1].n<MIN)||zn(a[0]).v-zn(b[0]).v||pct(a[1])-pct(b[1])||b[1].n-a[1].n);
  const recent=x=>x.r&&x.r.length>=5?`zadnjih ${x.r.length}: ${Math.round(100*[...x.r].filter(c=>c==='1').length/x.r.length)} %`:'';
  const C=Object.entries(S.c||{}).filter(([,x])=>x.n>x.ok).sort((a,b)=>(b[1].n-b[1].ok)-(a[1].n-a[1].ok)||pct(a[1])-pct(b[1])).slice(0,12);
  main.innerHTML=`<section class="band narrow"><h1>Kaj ti gre in kaj ne</h1><div id="pon"></div><div id="mgr"></div>
   ${tot.n?`<p class="lead">${tot.n} rešenih ukazov, ${pct(tot)} % v prvo brez pomoči, ${tot.w} napačnih poskusov${S.od?` (od ${new Date(S.od).toLocaleDateString('sl-SI')})`:''}. Teme so razvrščene od najšibkejše.</p>`
    :`<p class="lead">Še ni podatkov. Reši nekaj vaj, kartic, scenarijev ali drilov – vsak ukaz se zabeleži: v prvo, po napaki ali s pomočjo.</p>`}
   <div class="stopics">${rows.map(([t,x])=>{const cid=ch(t),cards=cardsFor(t);return`<div class="strow">
     <div class="sthead"><b>${esc(t)}</b>${badge(t,x)}</div>${kratBox(t)}
     <div class="stbar" title="Znaš sam: ${zn(t).v} %"><i style="width:${zn(t).v}%"></i></div>
     <p class="note">${znVodeno(t)?`Znanje ${zn(t).v} % (vaje imajo navodila za vsak korak, zato največ 60 %)`:`Sam napišeš ${zn(t).sam} od ${zn(t).n} ukazov · znanje ${zn(t).v} %`}${zn(t).v0>zn(t).v?` (pada, ker ne vadiš; bilo je ${zn(t).v0} %)`:''} · vse vaje ${pct(x)} % v prvo · ${x.n} ukazov · ${x.w} napak · ${x.h} s pomočjo${recent(x)?' · '+recent(x):''}</p>
     <p class="lnav wrap">${TOPIC_ANIM[t]?`<a class="ghost" href="#k-${TOPIC_ANIM[t]}">Kako deluje</a>`:''}${cid?`<a class="ghost" href="#p-${cid}">Razlaga</a>`:''}${x.lab?`<a class="ghost" href="#${esc(x.lab)}">Vaja</a>`:''}${cards.length?`<button type="button" class="ghost" data-vadi="${esc(t)}">Vadi (${Math.min(cards.length,6)} nalog)</button>`:''}</p></div>`}).join('')}</div>
   <div id="sdril"></div>
   ${C.length?`<h2>Ukazi, pri katerih se najpogosteje zmotiš</h2><div class="scroll"><table class="mini sfail"><thead><tr><th>Ukaz</th><th>Tema</th><th>V prvo</th><th>Napake</th></tr></thead><tbody>${C.map(([k,x])=>`<tr><td><code>${esc(k.replace(/\*/g,'…'))}</code></td><td>${esc(x.t||'')}</td><td>${x.ok} / ${x.n}</td><td>${x.w}${x.h?` · ${x.h}× pomoč`:''}</td></tr>`).join('')}</tbody></table></div>`:''}
   ${tot.n?`<p class="lnav wrap" style="margin-top:28px"><button type="button" class="ghost" id="sreset">Ponastavi statistiko</button></p>`:''}</section>`;
  PON.pokazi($('#pon'));mocGraf($('#mgr'));
  main.querySelectorAll('.stopics [data-vadi]').forEach(b=>b.onclick=()=>{const ids=shuffle(cardsFor(b.dataset.vadi).slice()).slice(0,6);runDrill($('#sdril'),ids)});
  const rs=$('#sreset');if(rs)rs.onclick=()=>{if(confirm('Izbrišem vso statistiko ukazov? Ostali napredek ostane.')){store.set('stat',{t:{},c:{}});viewStat(main)}};
}

const PON=Ponovi({store,esc,danK,danRaz,ansOf,cmdKey,classify,cmdCat,kvVsa,Trainer,dril:(x,i)=>runDrill(x,i),scZapri:()=>scZapri(),delo:o=>o?delo(o):DELO=null,stat:()=>viewStat($('#main'))}); // ponovi.js
/* ---------- dnevnik: koledar, dan in ponavljanje ---------- */
const DNI=['pon','tor','sre','čet','pet','sob','ned'],MES=['januar','februar','marec','april','maj','junij','julij','avgust','september','oktober','november','december'];
const danIme=(k,danes)=>k===danes?'danes':k===danPlus(danes,-1)?'včeraj':danD(k).toLocaleDateString('sl-SI',{weekday:'long',day:'numeric',month:'long'});
const pred=n=>n===0?'danes':n===1?'včeraj':n===2?'pred 2 dnevoma':`pred ${n} dnevi`;
const sklon=(n,a,b,c,d)=>{const m=n%100;return m===1?a:m===2?b:m===3||m===4?c:d},ukazov=n=>`${n.toLocaleString('sl-SI')} ${sklon(n,'ukaz','ukaza','ukazi','ukazov')}`;
// graf količine: en niz stolpcev (ukazi ali čas), en stolpec = dan, teden ali mesec
function obsegGraf(host,N,danes,naDan){
  const o={e:'d',m:'vol',...store.get('dnev-graf',{})},KR=k=>`${+k.slice(8)}. ${+k.slice(5,7)}.`,prviCas=Object.keys(N.d||{}).filter(k=>dnevDan(N,k).s).sort()[0];
  function risi(){
    const cas=o.m==='s',L=dnevObseg(N,danes,o.e),V=x=>cas?x.s/60:x.vol,mx=Math.max(...L.map(V)),osn=cas?[5,10,15,30,60,120,180,240,300,600,1200,1800,3000,6000]:[5,10,20,25,50,100,150,200,250,500,1000,1500,2000,2500,5000,10000],kor=osn.find(z=>z*3>=mx)||Math.ceil(mx/3),vrh=kor*Math.max(1,Math.ceil(mx/kor));
    const f=x=>cas?casIme(x.s):ukazov(x.vol),os=v=>cas?casIme(v*60):v.toLocaleString('sl-SI'),kdaj=x=>o.e==='d'?danIme(x.od,danes):o.e==='t'?`teden ${KR(x.od)} – ${KR(x.dk)}`:`${MES[+x.od.slice(5,7)-1]} ${x.od.slice(0,4)}`;
    const ozn=(x,i)=>o.e==='m'?MES[+x.od.slice(5,7)-1].slice(0,3):o.e==='t'?KR(x.od):i===L.length-1?'danes':danD(x.od).getDay()===1&&i<L.length-2?KR(x.od):'';
    const naj=mx?L.findIndex(x=>V(x)===mx):-1,sk=L.reduce((a,x)=>({vol:a.vol+x.vol,s:a.s+x.s,dni:a.dni+x.dni}),{vol:0,s:0,dni:0});
    const cs=L.filter(x=>x.s).length,dniCas=Object.keys(N.d||{}).filter(k=>k>=L[0].od&&k<=danes&&dnevDan(N,k).s).length,pov=cas?(dniCas?casIme(sk.s/dniCas):''):sk.dni?ukazov(Math.round(sk.vol/sk.dni)):'';
    host.innerHTML=`<div class="ogl"><h2>Koliko delaš</h2><div class="seg" role="group" aria-label="Kaj kaže graf">${[['vol','Ukazi'],['s','Čas']].map(([k,h])=>`<button type="button" class="chip${o.m===k?' on':''}" data-gm="${k}" aria-pressed="${o.m===k}">${h}</button>`).join('')}</div><div class="seg" role="group" aria-label="Obdobje">${[['d','30 dni'],['t','12 tednov'],['m','12 mesecev']].map(([k,h])=>`<button type="button" class="chip${o.e===k?' on':''}" data-ge="${k}" aria-pressed="${o.e===k}">${h}</button>`).join('')}</div></div>
     <p class="note ogp">${sk.vol||sk.s?`Skupaj ${cas?casIme(sk.s):ukazov(sk.vol)}${pov?`, povprečno ${pov} na dan vaje`:''}.`:'V tem obdobju še ni zapisov.'}${cas?` Šteje aktiven čas na strani, premor nad 2 minuti ne.${prviCas?` Čas se beleži od ${KR(prviCas)}`:' Čas se začne beležiti danes.'}`:''}</p>
     <div class="ogr"><div class="ogm" aria-hidden="true">${[...Array(vrh/kor+1)].map((_,i)=>`<i style="bottom:${100*i*kor/vrh}%"><span>${os(i*kor)}</span></i>`).join('')}</div>
      <div class="ogs e-${o.e}">${L.map((x,i)=>`<button type="button" data-i="${i}" class="${x.od<=danes&&x.dk>=danes?'zdaj':''}" aria-label="${esc(kdaj(x))}: ${ukazov(x.vol)}, ${casIme(x.s)}"><span class="ogb" style="height:${100*V(x)/vrh}%">${i===naj?`<em>${cas?casIme(x.s):x.vol.toLocaleString('sl-SI')}</em>`:''}</span><small>${ozn(x,i)}</small></button>`).join('')}</div><div class="ogt" hidden></div></div>
     <details class="ref ogtab"><summary>Tabela</summary><div class="scroll"><table class="dtab"><thead><tr><th>${o.e==='d'?'Dan':o.e==='t'?'Teden':'Mesec'}</th><th>Ukazi</th><th>Čas</th>${o.e==='d'?'':'<th>Dni vaje</th>'}</tr></thead><tbody>${L.slice().reverse().filter(x=>x.vol||x.s).map(x=>`<tr><th scope="row">${esc(kdaj(x))}</th><td>${x.vol.toLocaleString('sl-SI')}</td><td>${x.s?casIme(x.s):'–'}</td>${o.e==='d'?'':`<td>${x.dni}</td>`}</tr>`).join('')||'<tr><td colspan="4">Še ni zapisov.</td></tr>'}</tbody></table></div></details>`;
    const T=host.querySelector('.ogt'),S=host.querySelector('.ogs'),kaz=b=>{if(!b){T.hidden=true;return}const x=L[+b.dataset.i];T.innerHTML=`<b>${f(x)}</b><span>${esc(kdaj(x))}</span><span>${cas?ukazov(x.vol):x.s?casIme(x.s):''}${o.e!=='d'&&x.dni?`${cas||x.s?' · ':''}${x.dni} ${sklon(x.dni,'dan','dneva','dnevi','dni')} vaje`:''}</span>`;T.hidden=false;
      const R=host.querySelector('.ogr').getBoundingClientRect(),q=b.getBoundingClientRect();const d=q.right-R.left+6;T.style.left=(d+T.offsetWidth<=R.width?d:Math.max(0,q.left-R.left-T.offsetWidth-6))+'px'};
    S.onpointerover=e=>kaz(e.target.closest('button'));S.addEventListener('focusin',e=>kaz(e.target.closest('button')));S.onpointerleave=()=>kaz(null);S.addEventListener('focusout',()=>kaz(null));
    S.onclick=e=>{const b=e.target.closest('button');if(b){const x=L[+b.dataset.i];naDan(o.e==='d'?x.od:x.dk>danes?danes:x.dk)}};
    host.querySelectorAll('[data-gm],[data-ge]').forEach(b=>{b.onclick=()=>{const k=b.dataset.gm?'gm':'ge',v=b.dataset[k];o[k==='gm'?'m':'e']=v;store.set('dnev-graf',o);risi();host.querySelector(`[data-${k}="${v}"]`).focus({preventScroll:true})}})}
  risi()}
function viewDnevnik(main){
  dnevCasShrani();const danes=danK(),N=store.get('dnevnik',{d:{}}),S=store.get('stat',{t:{},c:{}}),dan=k=>dnevDan(N,k),dl=(a,b)=>Math.round(100*a/Math.max(1,b));
  const barva=(n,ok)=>{const p=dl(ok,n);return p>=85?'g3':p>=60?'g2':'g1'};
  // teme: vse Cisco teme in teme Linux/Windows, ki so se že pojavile
  const teme=[...new Set([...TOPICS.map(t=>t[0]),...Object.keys(S.t||{}),...Object.values(N.d||{}).flatMap(D=>Object.values(D).flatMap(x=>Object.keys(x.t||{})))])];
  const RED={zdaj:0,kmalu:1,sveze:2,nic:3},T=teme.map(t=>dnevTema(N,S,t,danes)).sort((a,b)=>RED[a.s]-RED[b.s]||(a.cez??0)-(b.cez??0)||(a.r??1)-(b.r??1)||a.tema.localeCompare(b.tema));
  const zdaj=T.filter(x=>x.s==='zdaj'),D0=dan(danes),dni14=[...Array(14)].map((_,i)=>danPlus(danes,i-13));
  // količina: teden in mesec primerja z istim delom prejšnjega
  const pon=dnevPon(danes),V7=dnevVsota(N,pon,danes),P7=dnevVsota(N,danPlus(pon,-7),danPlus(danes,-7)),m1=danes.slice(0,8)+'01',VM=dnevVsota(N,m1,danes),pm=danPlus(m1,-1),PM=dnevVsota(N,pm.slice(0,8)+'01',danes.slice(8)>pm.slice(8)?pm:pm.slice(0,8)+danes.slice(8)),
    prim=(a,b,t)=>b.vol?`${a.vol===b.vol?'enako kot':a.vol>b.vol?`${(a.vol-b.vol).toLocaleString('sl-SI')} več kot`:`${(b.vol-a.vol).toLocaleString('sl-SI')} manj kot`} ${t} do tega dne`:'',
    OBS=[['Danes',D0],['Ta teden',V7,prim(V7,P7,'prejšnji teden')],['Ta mesec',VM,prim(VM,PM,'prejšnji mesec')],['Skupaj',dnevVsota(N,'0',danes)]];
  let mes=danes.slice(0,7),izb=danes,vse=false;
  const nTed=[...Array(7)].filter((_,i)=>{const d=dan(danPlus(danes,-i));return d.vol||Object.keys(d.a).length}).length;
  main.innerHTML=`<section class="band dnev"><h1>Dnevnik</h1>
   <p class="lead">Kaj si delal kateri dan, koliko si naredil in kaj je na vrsti za ponovitev. Beleži se samodejno: vaje, igra, scenariji, konfiguracija, show in kvizi.</p>
   <div class="dobs">${OBS.map(([h,x,z])=>`<div><span>${h}</span><b>${x.vol.toLocaleString('sl-SI')}</b><small>${sklon(x.vol,'ukaz','ukaza','ukazi','ukazov')}${x.s?` · ${casIme(x.s)}`:''}</small>${z?`<small>${z}</small>`:''}</div>`).join('')}</div>
   <div id="dgraf"></div>
   <div class="dstev"><span><b>${dnevNiz(N,danes)}</b> ${sklon(dnevNiz(N,danes),'dan','dneva','dnevi','dni')} zapored</span><span><b>${nTed}</b> od zadnjih 7 dni z vajo</span><span><b>${zdaj.length}</b> ${sklon(zdaj.length,'tema','temi','teme','tem')} za ponovitev</span></div>
   <div class="dkol"><div><div class="dglava"><button type="button" class="ghost" data-m="-1" aria-label="Prejšnji mesec">←</button><h2 id="dmes" aria-live="polite"></h2><button type="button" class="ghost" data-m="1" aria-label="Naslednji mesec">→</button></div>
     <div class="kol" id="kol"></div></div><aside class="ddan" id="ddan" aria-live="polite"></aside></div>
   <h2>Kaj moram ponoviti</h2><p class="note">Rok je odvisen od tega, kako ti gre: pod 60 % v prvo naslednji dan, do 85 % čez 3 dni, sicer čez teden dni; po več dneh vaje se razmik podaljša.</p>
   <p class="note dleg"><span>Ukazi v prvo brez pomoči:</span><span><i class="g3"></i>vsaj 85 %</span><span><i class="g2"></i>60–84 %</span><span><i class="g1"></i>pod 60 %</span></p>
   ${zdaj.some(x=>cardsFor(x.tema).length)?'<p class="lnav wrap"><button type="button" class="btn" id="dvadi">Ponovi, kar je na vrsti</button></p>':''}<div id="ddril"></div>
   <div class="scroll"><table class="dtab"><thead><tr><th>Tema</th><th>Stanje</th><th>Nazadnje</th><th>V prvo</th><th class="d14" aria-label="Zadnjih 14 dni">${dni14.map(k=>`<i>${+k.slice(8)}</i>`).join('')}</th><th></th></tr></thead><tbody id="dvr"></tbody></table></div>
   <p class="lnav wrap"><button type="button" class="ghost" id="dvse"></button></p></section>`;
  const vrste=()=>{const L=T.filter(x=>vse||x.s!=='nic');
    $('#dvr').innerHTML=L.length?L.map(x=>`<tr><th scope="row">${esc(x.tema)}</th><td><span class="sb ${{zdaj:'s1',kmalu:'s2',sveze:'s3',nic:'s0'}[x.s]}">${{zdaj:x.cez<0?`Ponovi (zamuja ${-x.cez} d)`:'Ponovi',kmalu:x.cez===1?'Jutri':'Čez 2 dni',sveze:`Čez ${x.cez} dni`,nic:'Še nič'}[x.s]}</span></td>
      <td>${x.zad?esc(pred(danRaz(x.zad,danes))):x.s==='nic'?'–':'pred dnevnikom'}</td><td>${x.r===null?'–':Math.round(100*x.r)+' %'}</td>
      <td class="d14">${dni14.map(k=>{const y=dan(k).t[x.tema];return`<i class="${y?barva(y[0],y[1]):''}" title="${esc(danIme(k,danes))}: ${y?`${y[0]} ukazov, ${dl(y[1],y[0])} % v prvo`:'nič'}"></i>`}).join('')}</td>
      <td class="dgum">${cardsFor(x.tema).length?`<button type="button" class="ghost" data-vadi="${esc(x.tema)}">Vadi</button>`:''}${TOPIC_ANIM[x.tema]?`<a class="ghost" href="#k-${TOPIC_ANIM[x.tema]}">Kako deluje</a>`:''}</td></tr>`).join('')
      :'<tr><td colspan="6">Tu se bodo zbirale teme, ko rešiš prve ukaze.</td></tr>';
    const n=T.filter(x=>x.s==='nic').length;$('#dvse').hidden=!n;$('#dvse').textContent=vse?'Skrij teme, ki jih še nisi delal':`Pokaži tudi teme, ki jih še nisi delal (${n})`};
  const dril=ids=>{runDrill($('#ddril'),ids,()=>{const b=document.createElement('p');b.className='lnav wrap';b.innerHTML='<button type="button" class="ghost">Osveži dnevnik</button>';b.firstChild.onclick=()=>viewDnevnik(main);$('#ddril').after(b)})};
  function koledar(){
    const[y,m]=mes.split('-').map(Number),prvi=new Date(y,m-1,1,12),zam=(prvi.getDay()+6)%7,st=new Date(y,m,0).getDate();$('#dmes').textContent=`${MES[m-1]} ${y}`;main.querySelector('[data-m="1"]').disabled=mes>=danes.slice(0,7);
    // za nedeljo (in na koncu meseca) vsota tedna
    const ted=k=>{const p=dnevPon(k),x=dnevVsota(N,p,danPlus(p,6));return`<span class="kw"${x.vol||x.s?` title="Teden ${+p.slice(8)}. ${+p.slice(5,7)}.: ${ukazov(x.vol)}, ${casIme(x.s)}"`:''}>${x.vol||x.s?`<b>${x.vol.toLocaleString('sl-SI')}</b>${x.s?`<small>${casIme(x.s)}</small>`:''}`:''}</span>`};
    $('#kol').innerHTML=DNI.map(d=>`<span class="kd">${d}</span>`).join('')+'<span class="kd kwh">teden</span>'+'<span></span>'.repeat(zam)+[...Array(st)].map((_,i)=>{const k=`${mes}-${String(i+1).padStart(2,'0')}`,d=dan(k),L=Object.entries(d.t).sort((a,b)=>b[1][0]-a[1][0]),A=Object.keys(d.a),r=d.vol>=80?4:d.vol>=40?3:d.vol>=15?2:d.vol||A.length?1:0;
      return`<button type="button" class="kc r${r}${k===danes?' danes':''}${k===izb?' izb':''}" data-k="${k}" ${k>danes?'disabled':''} aria-label="${esc(danIme(k,danes))}: ${ukazov(d.vol)}${d.s?`, ${casIme(d.s)}`:''}"><span class="kg"><b>${i+1}</b>${d.vol?`<strong>${d.vol}</strong>`:''}</span>${d.s?`<span class="kcas">${casIme(d.s)}</span>`:''}${L.slice(0,3).map(([t,[n,ok]])=>`<span class="kt ${barva(n,ok)}">${esc(t)}</span>`).join('')}${L.length>3?`<span class="kv">+${L.length-3}</span>`:!L.length&&A.length?`<span class="kt">${esc(A[0])}</span>`:''}</button>${(zam+i)%7===6?ted(k):i===st-1?'<span></span>'.repeat(6-(zam+i)%7)+ted(k):''}`}).join('')}
  function podrobno(){const d=dan(izb),L=Object.entries(d.t).sort((a,b)=>b[1][0]-a[1][0]),A=Object.entries(d.a),ime=danIme(izb,danes);
    $('#ddan').innerHTML=`<h2>${esc(ime[0].toUpperCase()+ime.slice(1))}</h2>${L.length||A.length||d.vol||d.s?`<p class="dkoliko"><b>${d.vol}</b> ${sklon(d.vol,'ukaz','ukaza','ukazi','ukazov')}${d.s?` · <b>${casIme(d.s)}</b>`:''}</p><p class="note">${[d.n?`${dl(d.ok,d.n)} % v prvo brez pomoči`:'',d.v?`od tega ${d.v} z vidnim ukazom (Vodeno)`:''].filter(Boolean).join(', ')}</p>
      ${L.length?`<ul class="dteme">${L.map(([t,[n,ok]])=>`<li><span>${esc(t)}</span><span class="mbar"><i class="${barva(n,ok)}" style="width:${dl(ok,n)}%"></i></span><span class="note">${n} · ${dl(ok,n)} %</span></li>`).join('')}</ul>`:''}
      ${A.length?`<h3>Opravljeno</h3><ul class="dakt">${A.map(([a,c])=>`<li>${esc(a)}${c>1?` <span class="note">${c}×</span>`:''}</li>`).join('')}</ul>`:''}`:`<p class="note">${izb===danes?'Danes še nič. Izberi temo spodaj ali začni z igro.':'Ta dan ni zapisov.'}</p>`}`}
  main.querySelector('.dkol').addEventListener('click',e=>{const b=e.target.closest('[data-k]'),m=e.target.closest('[data-m]');if(b){izb=b.dataset.k;koledar();podrobno();const f=main.querySelector(`[data-k="${izb}"]`);if(f)f.focus({preventScroll:true})}
    if(m){const[y,q]=mes.split('-').map(Number);mes=danK(new Date(y,q-1+ +m.dataset.m,1,12)).slice(0,7);koledar()}});
  $('#dvr').onclick=e=>{const b=e.target.closest('[data-vadi]');if(b)dril(shuffle(cardsFor(b.dataset.vadi).slice()).slice(0,6))};
  $('#dvse').onclick=()=>{vse=!vse;vrste()};
  // po dve kartici vsake teme, ki je na vrsti, največ 10
  const dv=$('#dvadi');if(dv)dv.onclick=()=>{const I=[];zdaj.forEach(x=>shuffle(cardsFor(x.tema).slice()).filter(c=>!I.includes(c)).slice(0,2).forEach(c=>I.push(c)));dril(I.slice(0,10))};
  const odpri=k=>{izb=k;mes=k.slice(0,7);koledar();podrobno()};
  obsegGraf($('#dgraf'),N,danes,k=>{odpri(k);main.querySelector('.dkol').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
  koledar();podrobno();vrste();
}

/* ---------- ukazi: zbirka in vaja vrstico po vrstico ---------- */
// napol opravljena vaja (preživi osvežitev); ne ssk-*: se ne izvozi in ne sinhronizira. Osvojeni ukazi: store 'ukazi' {ključ:1|0}
const CMDK='sloskills-ukazi';
const cmdSave=o=>{try{o?localStorage.setItem(CMDK,JSON.stringify(o)):localStorage.removeItem(CMDK)}catch(e){}};
function viewUkazi(main){
  const ALL=cmdCat(),by=new Map(ALL.map(x=>[x.key,x])),G=['Cisco','Windows','Linux'];let q='';
  const F={g:'Cisco',T:[],w:'',mix:false,...store.get('ukazi-f',{})};if(F.t){F.T=[F.t]}delete F.t;if(!Array.isArray(F.T))F.T=[]; // T = izbrane teme (več hkrati), prazno = vse
  const known=()=>store.get('ukazi',{}),RED=new Map(ALL.map((x,i)=>[x.key,i])),poRedu=K=>K.slice().sort((a,b)=>RED.get(a)-RED.get(b));
  const pick=()=>{const K=known(),v=q.trim().toLowerCase();return ALL.filter(x=>(!F.g||x.g===F.g)&&(!F.T.length||F.T.includes(x.t))&&(F.w!=='mark'||nevem('cmd:'+x.key))&&(F.w!=='new'||!K[x.key])&&(!v||(x.a+' '+x.s[1]+' '+x.x+' '+x.t).toLowerCase().includes(v)))};
  function list(){
    cmdSave(null);DELO=null;
    main.innerHTML=`<section class="band ukz"><h1>Vsi ukazi</h1>
     <p class="lead">${ALL.length} različnih ukazov iz vaj, kartic, scenarijev in plonk listkov. Izberi sklop in jih vtipkaj vrstico po vrstico. Ukazi Cisco so v istem vrstnem redu kot v <a href="#kako">Kako deluje</a>.</p>
     <div class="umark" id="umark"></div>
     <p class="chips" id="ug">${['',...G].map(g=>`<button type="button" class="chip${F.g===g?' on':''}" data-g="${g}" aria-pressed="${F.g===g}">${g||'Vse'} (${ALL.filter(x=>!g||x.g===g).length})</button>`).join('')}</p>
     <details class="ref utd"${store.get('ukazi-odp',true)?' open':''}><summary>Teme <span id="utn"></span></summary><p class="chips" id="ut" role="group" aria-label="Teme (izbereš jih lahko več)"></p></details>
     <div class="ufil"><label>Pokaži <select id="uw"><option value="">vse ukaze</option><option value="new">samo še neosvojene</option><option value="mark">samo označene z rdečo piko</option></select></label>
      <label class="chk"><input type="checkbox" id="umix" ${F.mix?'checked':''}> Naključni vrstni red</label></div>
     <label class="lbl" for="uq">Išči po ukazu ali pomenu</label><input id="uq" type="search" class="search" placeholder="npr. ospf, vlan, docker" value="${esc(q)}">
     ${oblikaHtml()}
     <p class="lnav wrap"><button type="button" class="btn" id="umem"></button><button type="button" class="ghost" id="ucopy"></button><button type="button" class="ghost" id="uraw" title="Cele naloge izbranih tem: vidiš naslov in vrednosti, ukaze vtipkaš po svoje">Cele naloge brez navodil</button><span class="note" id="ustat"></span></p>
     <p class="note">Na pamet: vidiš samo nalogo in vtipkaš ukaz. Prepisuj: ukaz je izpisan, ti ga prepišeš (ne šteje v statistiko). Cele naloge brez navodil: samo naslov in vrednosti, vse ukaze naštevaš iz glave, vrstni red je tvoj.</p>
     <div id="ul"></div></section>`;
    const ut=$('#ut'),uw=$('#uw');uw.value=F.w;
    const topics=()=>{const T=[...new Set(ALL.filter(x=>!F.g||x.g===F.g).map(x=>x.t))];F.T=F.T.filter(t=>T.includes(t));ut.innerHTML=`<button type="button" class="chip" data-t="">Vse teme</button>`+T.map(t=>`<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('');tUI()},
      tUI=()=>{ut.querySelectorAll('[data-t]').forEach(b=>{const on=b.dataset.t?F.T.includes(b.dataset.t):!F.T.length;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('#utn').textContent=F.T.length?`(izbrane: ${F.T.length})`:'(vse)';$('#uraw').hidden=!!F.g&&F.g!=='Cisco'||!rawK().length},
      // kartice izbranih tem za vajo brez navodil
      rawK=()=>[...new Set((F.T.length?F.T:TOPICS.map(t=>t[0])).flatMap(t=>cardsFor(t)))];
    const keep=()=>store.set('ukazi-f',F);
    function draw(){
      const L=pick(),K=known(),n=L.length,ok=L.filter(x=>K[x.key]).length,by=new Map();L.forEach(x=>{const k=x.g+'|'+x.t;if(!by.has(k))by.set(k,[]);by.get(k).push(x)});
      $('#umem').textContent=`Vadi na pamet (${n})`;$('#ucopy').textContent=`Prepisuj (${n})`;$('#umem').disabled=$('#ucopy').disabled=!n;$('#ustat').textContent=n?`Osvojeno: ${ok} / ${n}`:'';
      $('#ul').innerHTML=n?[...by.entries()].map(([k,X])=>`<section class="utop"><div class="uhead"><h2>${esc(X[0].t)}</h2><span class="note">${X.filter(x=>K[x.key]).length} / ${X.length}</span><button type="button" class="ghost" data-top="${esc(k)}" data-c="">Vadi na pamet</button><button type="button" class="ghost" data-top="${esc(k)}" data-c="1">Prepisuj</button></div>
       ${kratBox(X[0].t)}<ul class="ulist">${X.map(x=>`<li${K[x.key]?' class="ok"':''}><div><code>${esc(x.a)}</code> <span class="note">${esc(x.s[0])}</span><p>${esc(x.x||x.s[1])}</p>${poliHtml((p=>p?[p.t]:[])(poliUkaz(x.SS,x.i,x.m)))}</div>${ndot('cmd:'+x.key)}</li>`).join('')}</ul></section>`).join(''):'<p class="note">Ni zadetkov.</p>';
    }
    const marked=()=>ALL.filter(x=>nevem('cmd:'+x.key)),mk=()=>{const el=$('#umark');if(!el){document.removeEventListener('nevem',mk);return}
      const n=marked().length,Z=markedSek().map(z=>({...z,ukazi:z.ukazi.filter(k=>by.has(k))})),all=new Set([...marked().map(x=>x.key),...Z.flatMap(z=>z.ukazi)]);
      el.innerHTML=(n||Z.length?`<p><span class="ndot on" aria-hidden="true"><span></span></span> Ne gre mi: <b>${n}</b> ukazov, <b>${Z.length}</b> sekcij in nalog <button type="button" class="btn" data-m="run">Vadi vse (${all.size})</button>${n?` <button type="button" class="ghost" data-m="show">${F.w==='mark'?'Pokaži vse ukaze':'Pokaži označene ukaze'}</button>`:''}</p>`:'<p class="note">Ob vsakem ukazu, sekciji (OSPF, NAT …), nalogi scenarija in točki navodil lahko klikneš rdečo piko – tukaj se zbere, kar ti ne gre.</p>')
       +(Z.length?`<ul class="usek">${Z.map(z=>`<li>${ndot(z.key)}<a href="#${esc(z.href)}"><b>${esc(z.ime)}</b></a><span class="note">${esc(z.kje)}</span>${z.ukazi.length?`<button type="button" class="ghost" data-z="${esc(z.key)}">Vadi (${z.ukazi.length})</button>`:''}</li>`).join('')}</ul>`:'')};
    mk();document.addEventListener('nevem',mk);
    $('#umark').onclick=e=>{const z=e.target.closest('[data-z]'),b=e.target.closest('[data-m]'),X=k=>poRedu(k.filter(q=>by.has(q))).map(q=>by.get(q));
      if(z)return go(X(markedSek().find(y=>y.key===z.dataset.z).ukazi),false);if(!b)return;
      if(b.dataset.m==='run')return go(X([...new Set([...marked().map(x=>x.key),...markedSek().flatMap(y=>y.ukazi)])]),false);const on=F.w!=='mark';F.w=on?'mark':'';if(on){F.g='';F.T=[]}keep();list()};
    topics();draw();
    $('#ug').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;F.g=b.dataset.g;$('#ug').querySelectorAll('[data-g]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});topics();keep();draw()};
    ut.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;F.T=!t?[]:F.T.includes(t)?F.T.filter(x=>x!==t):[...F.T,t];tUI();keep();draw()};ut.closest('details').ontoggle=e=>store.set('ukazi-odp',e.target.open);oblikaKlik();
    $('#uraw').onclick=()=>{OBL_SILA='brez';main.innerHTML='<section class="band narrow"><div class="gtop"><h1 class="utit">Cele naloge brez navodil</h1><button type="button" class="ghost" id="uend">Končaj</button></div><div id="udr"></div></section>';$('#uend').onclick=()=>{OBL_SILA=null;list()};runDrill($('#udr'),shuffle(rawK().slice()).slice(0,10),()=>{OBL_SILA=null})};
    uw.onchange=()=>{F.w=uw.value;keep();draw()};$('#umix').onchange=e=>{F.mix=e.target.checked;keep()};
    $('#uq').oninput=e=>{q=e.target.value;draw()};
    const go=(L,copy)=>run((F.mix?shuffle(L.slice()):L).map(x=>x.key),copy,null);
    $('#umem').onclick=()=>go(pick(),false);$('#ucopy').onclick=()=>go(pick(),true);
    $('#ul').onclick=e=>{const b=e.target.closest('[data-top]');if(b)go(pick().filter(x=>x.g+'|'+x.t===b.dataset.top),!!b.dataset.c)};
  }
  function run(keys,copy,cur){
    const L=keys.map(k=>by.get(k)),n=L.length;let last=null;
    const keep=c=>{last=c;if(c&&c.done.length<n&&$('#uend2'))$('#uend2').innerHTML='';cmdSave(c&&c.done.length>=n?null:{keys,copy,cur:c,v:1})};keep(cur);
    main.innerHTML=`<section class="band narrow"><div class="gtop"><h1 class="utit">${copy?'Prepisovanje ukazov':'Ukazi na pamet'}</h1><span id="ura"></span><button type="button" class="ghost" id="uend">Končaj</button></div><article class="kar"><div id="utr"></div><div id="uend2"></div></article></section>`;
    let rs=0;const ura=uraV('#ura',Ura({mali:()=>rs?naUkaz((Math.round(10*ura.vse()/rs)/10)):''}));
    $('#uend').onclick=list;delo({ime:'vajo ukazov',start:list,shr:'Vajo boš moral začeti znova.',konec:()=>!!last&&last.done.length>=n});
    const tr=Trainer($('#utr'),{steps:L.map(x=>({step:x.s,lab:x.lab,mode:x.m})),unit:'Ukaz',cur,onSave:keep,nostat:copy,brezPoli:!copy&&oblika()!=='oba',
      src:i=>L[i],taskHtml:i=>`<span class="src">${esc(L[i].g)} · ${esc(L[i].t!=='HSRP in VRRP'?L[i].t:/vrrp/i.test(L[i].a+L[i].s[0])?'VRRP':'HSRP')}</span>${copy||oblika()==='oba'?esc(L[i].s[1]):(p=>`${esc(p?p.t:L[i].t)}${vredNal([L[i].s])}`)(oblika()==='pola'?poliUkaz(L[i].SS,L[i].i,L[i].m):null)}${copy?`<code class="ucp">${esc(L[i].a)}</code>${L[i].x?`<span class="ucx">${esc(L[i].x)}</span>`:''}`:''}`,
      onTek:()=>ura.del('vse'),onStep:(i,clean,how)=>{if(how!=='skip')rs++;if(copy||how==='skip')return;const K=known();if(clean)K[L[i].key]=1;else if(K[L[i].key])K[L[i].key]=0;store.set('ukazi',K)},
      doneHtml:(ok,m)=>copy?`Prepisanih ukazov: ${m}.`:ok===m?'✓ Vse pravilno v prvo, brez pomoči.':`${ok} od ${m} v prvo, brez napake in pomoči.`,
      onDone:()=>{ura.stoj();const miss=keys.filter((_,i)=>!last||!last.res[i]);$('#uend2').innerHTML=miss.length&&miss.length<n?`<button type="button" class="ghost" id="umiss">Ponovi zgrešene (${miss.length})</button>`:'';const b=$('#umiss');if(b)b.onclick=()=>run(miss,copy,null)},
      nextLabel:'Nazaj na zbirko',next:list});
    tr.focus();
  }
  let sv=null;try{sv=JSON.parse(localStorage.getItem(CMDK))}catch(e){}
  // vajo, začeto pred ureditvijo po postopkih, dokončaj po novem vrstnem redu (opravljeni ukazi ostanejo spredaj)
  if(sv&&!sv.v&&!F.mix&&Array.isArray(sv.keys)&&sv.keys.every(k=>by.has(k))){const D=(sv.cur&&sv.cur.done)||[],m=D.length?Math.max(...D)+1:0;sv.keys=[...sv.keys.slice(0,m),...poRedu(sv.keys.slice(m))]}
  if(sv&&Array.isArray(sv.keys)&&sv.keys.length&&sv.keys.every(k=>by.has(k)))run(sv.keys,!!sv.copy,sv.cur);else list();
}
function viewKratice(main){
  krInit();main.innerHTML=`<section class="band narrow"><h1>Kratice</h1><p class="lead">Polna imena kratic, ki se pojavljajo v vajah, in kaj pomenijo.</p>
   <label class="lbl" for="kq">Išči</label><input id="kq" type="search" class="search" placeholder="npr. BFD ali prehod"><div id="kl"></div></section>`;
  const draw=()=>{const v=$('#kq').value.trim().toLowerCase();$('#kl').innerHTML=window.KRATICE.map(([t,o])=>{const E=Object.entries(o).filter(([k,x])=>!v||(k+' '+x[0]+' '+x[1]).toLowerCase().includes(v));
    return E.length?`<h2>${esc(t)}</h2><dl class="kdl">${E.map(([k,x])=>`<dt>${esc(k)}</dt><dd><b>${esc(x[0])}</b><span>${esc(x[1])}</span></dd>`).join('')}</dl>`:''}).join('')||'<p class="note">Ni zadetkov.</p>'};
  $('#kq').oninput=draw;draw();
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
/* ---------- Packet Tracer: naključna naloga za postavitev omrežja ---------- */
// kategorije -> teme scenarijev; vsaka naloga ima 1–3 dele (vsak del svoja topologija), zahteve, kable, modele in rešitev
const PT_CATS=[['Usmerjanje',['static','ospf','ospfarea','ospfstub','eigrp','redist','bgp','ipv6']],['Stikala',['vlan','intervlan','etherchannel','stp','hsrp','vtpmst','l2sec']],
  ['WAN in VPN',['gre','ipsec']],['Upravljanje',['mgmt','dhcp']],['Dodatno – ni bilo na poli 2024',window.DODATNO.scen.filter(id=>!window.NOVE[id])]]; // tem iz data-nove.js PT ne podpira
// česa Packet Tracer ne podpira (ali samo delno)
const PT_NOTE=window.NAVTXT.PT;
const PT_OFF=new Set(['ipsec','vtpmst','tftp','ftp']); // privzeto izključeni (PT jih ne podpira v celoti)
function ptModel(t,ifs){
  if(t==='pc')return'PC-PT';if(t==='srv')return'Server-PT';if(t==='cloud')return'Router 2911 (ponudnik, samo naslov s slike)';
  if(t==='l3')return'3650-24PS (dodaj napajalnik AC-POWER-SUPPLY)';
  if(t==='sw')return ifs.some(i=>/^G1\/0\//.test(i))?'3650-24PS (dodaj napajalnik AC-POWER-SUPPLY)':'2960-24TT';
  return ifs.some(i=>/^G0\/0\/\d/.test(i))?'ISR4331':'2911';
}
// shranjene naloge: store 'pt' = {id:{t: čas, m: zadnja sprememba, seed, ids: teme, osn, ime: naprave, done: čas|0, x: izbrisana}},
// store 'ptn-<id>' = izžrebana vsebina (da se naloga ne spremeni, če se spremeni generator); brez nje se sestavi iz številke
const ptAll=()=>store.get('pt',{});
function ptSet(id,o){const A=ptAll();A[id]={...A[id],...o,m:Date.now()};store.set('pt',A)}
function ptGen(ids,seed){const rnd=seeded(seed);return ids.map(id=>{const sc=window.SCENS.find(s=>s.id===id),p=window.SCEN_P(rnd,true);p.pt=true;return window.SCEN_GEN(sc,p)})}
function ptNew(ids,seed,osn){
  const old=Object.entries(ptAll()).find(([,x])=>!x.x&&x.seed===seed&&x.ids.join()===ids.join());if(old)return old[0];
  const id=Date.now().toString(36),out=ptGen(ids,seed);
  store.set('ptn-'+id,out);ptSet(id,{t:Date.now(),seed,ids,osn,done:0,ime:out.flatMap(o=>o.topo.nodes.filter(n=>!/^(pc|srv|cloud)$/.test(n.t)).map(n=>n.id)).join(', ')});return id}
const ptIf=l=>l?String(l).replace(/\s+(\.\d+|::\d+).*$/,'').replace(/\s*\(.*\)$/,''):'';
function viewPT(main,nid){
  const S=window.SCENS,byId=Object.fromEntries(S.map(s=>[s.id,s]));
  const dat=t=>new Date(t).toLocaleDateString('sl-SI'),ime=x=>x.ids.map(i=>byId[i].name).join(' + '),live=()=>Object.entries(ptAll()).filter(([,x])=>!x.x&&x.ids&&x.ids.every(i=>byId[i]));
  const go=(ids,seed,osn)=>{location.hash='pt-'+ptNew(ids,seed,osn)};
  const nova=(sel,n,osn)=>go(shuffle(sel.slice()).slice(0,n),1+Math.floor(Math.random()*999999),osn);
  function seznam(){const L=live().sort((a,b)=>b[1].t-a[1].t),row=([id,x])=>`<li><label class="chk"><input type="checkbox" data-ptd="${id}" ${x.done?'checked':''}> Narejeno</label><div class="ptn"><a href="#pt-${id}">${esc(ime(x))}</a><span class="note">št. ${x.seed} · ${dat(x.t)}${x.done?' · narejeno '+dat(x.done):''} · ${esc(x.ime||'')}</span></div><button type="button" class="ghost" data-ptx="${id}" aria-label="Odstrani nalogo št. ${x.seed}" title="Odstrani s seznama">✕</button></li>`;
    const A=L.filter(([,x])=>!x.done),B=L.filter(([,x])=>x.done);
    $('#ptl',main).innerHTML=`<h2>Moje naloge${L.length?` <span class="note">narejenih ${B.length} / ${L.length}</span>`:''}</h2>${L.length?'':'<p class="note">Vsaka nova naloga se shrani sem.</p>'}${A.length?`<ul class="ptl">${A.map(row).join('')}</ul>`:''}${B.length?`<details class="ref"${A.length?'':' open'}><summary>Narejene (${B.length})</summary><ul class="ptl">${B.map(row).join('')}</ul></details>`:''}`}
  const allIds=PT_CATS.flatMap(c=>c[1]).filter(id=>byId[id]);
  function start(){
    const sel=store.get('pt-sel',allIds.filter(id=>!PT_OFF.has(id)&&!window.DODATNO.scen.includes(id))),n=store.get('pt-n',1),osn=store.get('pt-dostop',false);
    main.innerHTML=`<section class="band narrow"><h1>Packet Tracer</h1>
     <p class="lead">Naključna naloga za vajo v Cisco Packet Tracerju: dobiš topologijo, kable, naslove in zahteve – omrežje postaviš in nastaviš sam. Če se zatakne, ima vsaka zahteva namig (koraki z besedami) in rešitev (ukazi), celotna rešitev je na koncu.</p>
     <div id="ptl"></div><h2>Nova naloga</h2>
     <div class="ptcats">${PT_CATS.map(([name,ids])=>`<fieldset class="ptcat"><legend><label class="chk"><input type="checkbox" data-cat="${esc(name)}"> <b>${esc(name)}</b></label></legend>
      ${ids.filter(id=>byId[id]).map(id=>`<label class="chk"><input type="checkbox" value="${id}" ${sel.includes(id)?'checked':''}> ${esc(byId[id].name)}${PT_NOTE[id]&&PT_OFF.has(id)?' <em class="cn" title="'+esc(PT_NOTE[id])+'">PT delno</em>':''}</label>`).join('')}</fieldset>`).join('')}</div>
     <p class="lnav wrap"><label class="chk">Delov naloge <select id="ptn">${[1,2,3].map(k=>`<option ${k===n?'selected':''}>${k}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="ptosn" ${osn?'checked':''}> Dodaj osnove (ime, gesla, SSH, banner)</label>
      <button type="button" class="btn" id="ptgo">Nova naloga →</button></p><p class="note" id="ptmsg"></p>
     <details class="ref"><summary>Odpri nalogo po številki</summary><p class="note">Številka je na vrhu lista z nalogo (»št. …«). Ista številka in tema dasta isto nalogo. Velja za naloge z enim delom.</p>
      <p class="lnav wrap"><label class="chk">Št. <input id="ptnum" type="text" inputmode="numeric" maxlength="6" size="7" autocomplete="off"></label><label class="chk">Tema <select id="ptnt">${allIds.map(id=>`<option value="${id}" ${id==='ospf'?'selected':''}>${esc(byId[id].name)}</option>`).join('')}</select></label><button type="button" class="btn sec" id="ptngo">Odpri</button></p><p class="note" id="ptnmsg"></p></details></section>`;
    seznam();
    $('#ptl',main).onchange=e=>{const c=e.target.closest('[data-ptd]');if(c){ptSet(c.dataset.ptd,{done:c.checked?Date.now():0});if(c.checked)dnevDejavnost('Packet Tracer naloga');seznam()}};
    $('#ptl',main).onclick=e=>{const b=e.target.closest('[data-ptx]');if(!b)return;const id=b.dataset.ptx,x=ptAll()[id];if(!confirm(`Odstranim nalogo »${ime(x)}« (št. ${x.seed}) s seznama?`))return;ptSet(id,{x:1});store.del('ptn-'+id);seznam()};
    $('#ptnum').onkeydown=e=>{if(e.key==='Enter')$('#ptngo').click()};
    $('#ptngo').onclick=()=>{const v=$('#ptnum').value.trim(),k=+v;if(!/^\d+$/.test(v)||k<1||k>999999){$('#ptnmsg').textContent='Vpiši številko od 1 do 999999.';return}go([$('#ptnt').value],k,$('#ptosn').checked)};
    const boxes=()=>[...main.querySelectorAll('.ptcat input[value]')];
    const syncCat=()=>main.querySelectorAll('[data-cat]').forEach(c=>{const b=[...c.closest('fieldset').querySelectorAll('input[value]')];c.checked=b.every(x=>x.checked);c.indeterminate=!c.checked&&b.some(x=>x.checked)});
    main.querySelectorAll('[data-cat]').forEach(c=>c.onchange=()=>{c.closest('fieldset').querySelectorAll('input[value]').forEach(x=>x.checked=c.checked);syncCat()});
    boxes().forEach(b=>b.onchange=syncCat);syncCat();
    $('#ptgo').onclick=()=>{const s=boxes().filter(b=>b.checked).map(b=>b.value);if(!s.length){$('#ptmsg').textContent='Izberi vsaj eno temo.';return}
      const k=+$('#ptn').value,o=$('#ptosn').checked;store.set('pt-sel',s);store.set('pt-n',k);store.set('pt-dostop',o);nova(s,k,o)};
    $('#ptgo').focus({preventScroll:true});
  }
  // namig = koraki zahteve z besedami (ukaz vsakega posebej), rešitev = vsi ukazi zahteve
  const pom=st=>`<span class="pthb"><button type="button" class="ghost" data-pth="n" aria-expanded="false">Namig</button><button type="button" class="ghost" data-pth="r" aria-expanded="false">Rešitev</button></span>
    <div class="pth" data-p="n" hidden><ol>${st.map((s,i)=>{const A=[].concat(s[2]);return`<li>${ndot('cmd:'+cmdKey(st,i,'ios'))}${esc(s[1])} <button type="button" class="ghost" data-pth="u">Ukaz</button><span class="ptu" hidden><code>${esc(A[0].trim())}</code>${A[1]?` <span class="note">ali <code>${esc(A[1])}</code></span>`:''}</span></li>`}).join('')}</ol></div>
    <pre class="pth" data-p="r" hidden><code>${esc(cfgText(st))}</code></pre>`;
  function show(id){
    delo({ime:'nalogo za Packet Tracer',shr:'Shranjena je med »Moje naloge«.'});
    const x=ptAll()[id],osn=x.osn,seed=x.seed,O=store.get('ptn-'+id,null)||ptGen(x.ids,seed);
    const parts=x.ids.map((k,i)=>({sc:byId[k],out:O[i],H:window.SCEN_HARD(byId[k],O[i])}));
    const part=({sc,out,H},i)=>{
      const T=out.topo,ifsOf=id=>T.links.flatMap(l=>l.a===id?[ptIf(l.la)]:l.b===id?[ptIf(l.lb)]:[]).filter(Boolean);
      const isVer=t=>/^Preveri/.test(t.title),work=out.tasks.filter(t=>!isVer(t)),ver=out.tasks.filter(isVer).flatMap(t=>t.steps).map(ansOf).filter(a=>!/^(end|exit)$/.test(a));
      const cab=T.links.map(l=>[l.a,ptIf(l.la)||(/^(PC|SRV)/.test(l.a)?'Fa0':'—'),l.b,ptIf(l.lb)||(/^(PC|SRV)/.test(l.b)?'Fa0':'—'),(l.n>1?l.n+'× ':'')+(l.dash?'tunel (ni kabla)':l.w?'baker (WAN)':'baker')]);
      const devs=[...new Set(out.tasks.map(t=>t.dev))],hosts=ptHosts(out);
      const sol=osn?H.devs:devs.map(d=>({dev:d,steps:out.tasks.filter(t=>t.dev===d).flatMap(t=>t.steps)}));
      return`<article class="ptpart"><h2>${parts.length>1?`Del ${i+1}: `:''}${esc(sc.name)}</h2>
       ${PT_NOTE[sc.id]?`<p class="ptwarn">⚠ ${esc(PT_NOTE[sc.id])}</p>`:''}
       <div class="sscroll">${scenSVG(T)}</div>${T.legend?`<div class="scroll">${tblHtml(T.legend)}</div>`:''}${out.note?`<p class="note">${esc(out.note)}</p>`:''}
       <h3>1. Postavi naprave in kable</h3>
       <p class="lnav wrap"><button type="button" class="btn sec" data-ptpkt="${i}">Prenesi topologijo (.pkt) in navodila (.txt)</button>${kopGumb(()=>window.NAVTXT.kopija(sc,out,osn,{prazno:true,gostje:true}))}<label class="chk"><input type="checkbox" data-pthost="${i}" checked> Računalnikom že nastavi naslove</label><span class="note" role="status" data-ptmsg="${i}"></span></p>
       <p class="note">V datoteki so vse naprave, vrata in kabli s slike, konfiguracija pa je prazna. Lahko pa topologijo postaviš sam po tabelah.</p>
       <div class="scroll">${tblHtml([['Naprava','Model v Packet Tracerju'],...T.nodes.map(d=>[d.id,ptModel(d.t,ifsOf(d.id))])])}</div>
       <div class="scroll">${tblHtml([['Naprava','Vmesnik','Naprava','Vmesnik','Kabel'],...cab.filter(c=>!/tunel/.test(c[4]))])}</div>
       <h3>2. Naslovi</h3><p>Vmesnikom nastavi naslove s slike (».1« = zadnji oktet v omrežju na povezavi). Računalnikom in strežnikom nastavi naslov s slike, masko omrežja in privzeti prehod – vmesnik usmerjevalnika v istem omrežju (kjer piše DHCP ali SLAAC, naj naslov dobijo samodejno).</p>${hosts.length?`<details class="ref"><summary>Rešitev – naslovi računalnikov</summary><div class="scroll">${tblHtml([['Naprava','Naslov IP','Maska','Privzeti prehod'],...hosts])}</div></details>`:''}
       <h3>3. Zahteve</h3><p class="note pthb"><span>V namigu z rdečo piko označi ukaz, ki ga nisi znal. Označene vadiš v zavihku <a href="#ukazi">Ukazi</a>.</span></p><ol class="ptreq">${osn?`<li>${esc(H.sec)} ${H.data.map(([a,b])=>esc(a)+': '+esc(b)).join(' · ')}.${pom(H.devs[0].steps.slice(0,H.devs[0].steps.length-out.tasks.filter(t=>t.dev===H.devs[0].dev).flatMap(t=>t.steps).length))}<span class="note">Namig in rešitev sta za ${esc(H.devs[0].dev)}; na drugih napravah spremeni samo ime.</span></li>`:''}${work.map(t=>`<li><b>${esc(t.dev)} – ${esc(t.title)}:</b> ${esc(t.req)}${poliHtml(poliNal(t.steps))}${pom(t.steps)}</li>`).join('')}</ol>
       <div class="nav2"><p><b>Cilj</b></p>${navHtml(H,t=>t,null,['OSN','NASL'])}</div>
       <h3>4. Preveri</h3><ul class="ptver">${[...new Set(ver)].map(v=>`<li><code>${esc(v)}</code></li>`).join('')}<li>Ping med računalniki (Command Prompt na PC) – mora uspeti.</li></ul>
       <details class="ref"><summary>Celotna rešitev – konfiguracija po napravah</summary>${sol.map(d=>`<h3>${esc(d.dev)}</h3><pre><code>${esc(cfgText(d.steps))}</code></pre>`).join('')}</details></article>`};
    main.innerHTML=`<section class="band narrow ptsheet"><div class="shead"><h1>Naloga za Packet Tracer</h1><span class="note">št. ${seed} · ${dat(x.t)}</span>
      <label class="chk ptdone"><input type="checkbox" id="ptdone" ${x.done?'checked':''}> Narejeno</label>
      <button type="button" class="ghost" id="ptnew">Nova naloga</button><button type="button" class="ghost" id="ptprint">Natisni</button><button type="button" class="ghost" id="ptback">Vse naloge</button></div>
      <p class="note">Nasvet: v PT kable povezuj z »Automatic« (ali bakreni ravni/prekrižani). Če topologijo postavljaš sam: stikalo 3650 v PT nima napajalnika, zato dodaj modul AC-POWER-SUPPLY. Imena vmesnikov na sliki so taka, kot jih imajo modeli v tabeli.</p>
      ${parts.map(part).join('')}</section>`;
    $('.ptsheet',main).onclick=async e=>{const k0=e.target.closest('[data-ptpkt]');if(k0){const i=+k0.dataset.ptpkt,{sc,out}=parts[i],M=$(`[data-ptmsg="${i}"]`,main);k0.disabled=true;M.textContent='Pripravljam …';
        try{const b=await window.PKT.iz(out.topo,ptModel,$(`[data-pthost="${i}"]`,main).checked?ptHosts(out):[]),ime=`${sc.id.replace(/\+/g,'-')}-${seed}.pkt`;M.textContent='Preneseno: '+ptxShrani(b,ime,window.NAVTXT.scen(sc,out,osn,null,{ime,prazno:true,gostje:$(`[data-pthost="${i}"]`,main).checked}))+'.'}
        catch(x){console.error(x);M.textContent='Datoteke ni bilo mogoče narediti. Topologijo postavi po tabelah.'}k0.disabled=false;return}
      const b=e.target.closest('[data-pth]');if(!b)return;const k=b.dataset.pth;
      if(k==='u'){b.nextElementSibling.hidden=false;b.remove();return}
      const p=b.closest('li').querySelector(`[data-p="${k}"]`);p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)};
    $('#ptdone').onchange=e=>{ptSet(id,{done:e.target.checked?Date.now():0});if(e.target.checked)dnevDejavnost('Packet Tracer naloga')};
    $('#ptnew').onclick=()=>{const sel=store.get('pt-sel',x.ids).filter(k=>byId[k]);nova(sel.length?sel:x.ids,store.get('pt-n',1),store.get('pt-dostop',false))};$('#ptback').onclick=()=>{location.hash='pt'};$('#ptprint').onclick=()=>window.print();
  }
  if(nid&&live().some(([k])=>k===nid))show(nid);else start();
}
/* ---------- izhod iz začete naloge ---------- */
// DELO = naloga, ki je odprta v zavihku: {ime, start: začetna stran zavihka (brez = običajna pot), shr: kje se nadaljuje, če je napredek shranjen, konec(): naloga je končana, vnos: uporabnik je že kaj vpisal}
let DELO=null;const delo=o=>{DELO={konec:()=>false,vnos:false,...o}};
document.addEventListener('keydown',e=>{if(DELO&&e.key==='Enter'&&e.target.matches&&e.target.matches('.term .inp')&&e.target.value.trim())DELO.vnos=true},true);
// klik na zavihek, v katerem že si, odpre njegovo začetno stran; pred izhodom iz začete naloge vpraša (klik po nesreči)
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const zav=!!a.closest('.tabs'),isti=zav&&a.classList.contains('on'),tu=a.getAttribute('href')===(location.hash||'#topologija'),D=DELO&&!DELO.konec()?DELO:null;
  if(D&&(isti||!D.shr&&D.vnos)&&!confirm(`Zapustim ${D.ime}${isti?' in grem na začetno stran':''}? ${D.shr||(D.vnos?'Napredek se ne shrani.':'Nič še ni vpisano.')}`)){e.preventDefault();return}
  if(!isti||!tu)return;e.preventDefault();const f=DELO&&DELO.start;DELO=null;if(f){f();window.scrollTo(0,0)}else route()});
// ime zavihka v brskalniku: »Kako deluje – SloSkills trener«; na podstrani (vaja, razlaga, poglavje …) je spredaj še njeno ime
function naslovZavihka(main,h){const a=$('.tabs a.on'),z=a?a.textContent.replace(/^\d/,'').trim()||a.title:'',e=LABS[h]||!/^(k|p|n|r)-/.test(h)?null:$('h1',main),p=LABS[h]?LABS[h].title:/^t26-topologija/.test(h)?'Topologija z naslovi':h==='show-napake'?'Najdi napako':h==='show-branje'?'Beri izpise':e?(h[0]==='n'?h.slice(2).replace(/\D+$/,''):'')+[...e.childNodes].filter(x=>x.nodeName!=='BUTTON').map(x=>x.textContent).join('').trim():'';
  document.title=[...new Set([p,z,'SloSkills trener'])].filter(Boolean).join(' – ')}
function route(){kanSelitev();OBL_SILA=null;
  scShrani();SCZ=null;const D0=DELO;DELO=null;
  vajeSeli();
  const old=$('#main');let main=old.cloneNode(false);old.replaceWith(main);
  let h=location.hash.slice(1)||'topologija';renderSide=null;
  let tab=h;
  if(D0&&D0.hrani)D0.konec()?NALS.delete(D0.hrani):NALS.set(D0.hrani,{el:old,D:D0});
  if(h==='navodila'||h.startsWith('n-'))NALZ=h;
  if(h==='t26'&&store.get('t26-nacin','nav')==='nav'){location.replace('#navodila');return}
  if(LABS[h]){tab=LABS[h].track.id;viewLab(main,h)}
  else if(NALS.has(h)&&!(D0&&D0.hrani===h)){tab='t26';const z=NALS.get(h);store.set('t26-nacin','nav');main.replaceWith(z.el);main=z.el;DELO=z.D;z.D.osvezi();const i=main.querySelector('.term .inp');if(i&&window.innerWidth>900)i.focus({preventScroll:true})}
  else if(h==='navodila'||h.startsWith('n-')){tab='t26';viewNaloga(main,h==='navodila'?null:h.slice(2))}
  else if(/^t26-topologija(\/|$)/.test(h)){tab='t26';PREGLED.view(main,{glava:nacin('topo'),izvoz:ptxGumb(ptx27()),DEV,izb:h.slice(15)})} // pregled.js
  else if(h==='t26-naprave'||TR.some(x=>x.id===h)){const t=TR.find(x=>x.id===(h==='t26-naprave'?'t26':h));h=t.id;const last=store.get('last-'+h,t.labs[0].id);location.replace('#'+(LABS[last]?last:t.labs[0].id));return}
  else if(h==='igra')viewGame(main);
  else if(h==='scenariji')viewScen(main);
  else if(h==='pt'||h.startsWith('pt-')){tab='pt';viewPT(main,h.slice(3))}
  else if(h==='statistika')viewStat(main);
  else if(h==='dnevnik')viewDnevnik(main);
  else if(h==='kako'||h.startsWith('k-')){tab='kako';viewHow(main,h==='kako'?null:h.slice(2))}
  else if(h==='priprava'||h.startsWith('p-')){tab='priprava';viewPrep(main,h==='priprava'?null:h.slice(2))}
  else if(h==='ukazi')viewUkazi(main);
  else if(h==='ponastavi'||h.startsWith('r-')){tab='ponastavi';viewPonastavi(main,h==='ponastavi'?null:h.slice(2),{$,esc,store,dnevDejavnost,LABS})}
  else if(h==='kviz'||h==='kviz-napake')tab='kviz',viewKviz(main,{nar:h!=='kviz',$,esc,store,cmdCat,dnevDejavnost,pravilen:(t,u)=>evaluate(t,compile(u.s,u.m,u.s[0]),true).state==='done'}); // kviz.js
  else if(h==='kratice')viewKratice(main);
  else if(h==='show')viewShow(main);
  else if(h==='show-napake'){tab='show';viewShowQ(main)}
  else if(h==='show-branje'){tab='show';viewBranje(main,{ptxGumb,$,esc,store,seeded,ndot,tblHtml,showSeg,scenSVG,recordStat,classify,cmdKey,dnevDejavnost,PRAZNO})}
  else if(h==='iskanje')viewSearch(main);
  else{tab='topologija';viewTopo(main)}
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+tab));
  document.querySelectorAll('.tabs details.more').forEach(d=>{d.open=false;d.classList.toggle('on',!!d.querySelector('a.on'))});
  window.scrollTo(0,0);
  naslovZavihka(main,h);PON.znacka();
}
/* ---------- oznake stolpcev v tabelah .stack (ozek zaslon) ---------- */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

/* ---------- izvoz / uvoz napredka ---------- */
// koda = base64 JSON vseh ključev ssk-* iz localStorage
function progExport(){
  const data={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('ssk-'))data[k]=localStorage.getItem(k)}}catch(e){}
  return btoa(unescape(encodeURIComponent(JSON.stringify({app:'sloskills',v:1,at:new Date().toISOString(),data}))));
}
function progImport(code){
  let o;try{o=JSON.parse(decodeURIComponent(escape(atob(code.trim()))))}catch(e){try{o=JSON.parse(code)}catch(e2){throw new Error('Koda ni veljavna.')}}
  if(!o||o.app!=='sloskills'||typeof o.data!=='object')throw new Error('To ni datoteka napredka SloSkills trenerja.');
  const okJSON=v=>{try{JSON.parse(v);return true}catch(e){return false}};
  const keys=Object.keys(o.data).filter(k=>/^ssk-[a-z0-9-]{1,40}$/.test(k)&&typeof o.data[k]==='string'&&o.data[k].length<200000&&okJSON(o.data[k]));
  Object.keys(localStorage).filter(k=>k.startsWith('ssk-')).forEach(k=>localStorage.removeItem(k));
  keys.forEach(k=>localStorage.setItem(k,o.data[k]));
  return{n:keys.length,at:o.at};
}
function progDialog(){
  const dlg=$('#prog'),code=$('#pcode'),out=$('#pmsg');
  const say=(t,ok)=>{out.textContent=t;out.className='pmsg '+(ok?'g':'r')};
  $('#popen').onclick=()=>{code.value='';out.textContent='';dlg.showModal()};
  $('#pclose').onclick=()=>dlg.close();
  $('#pfile').onclick=()=>{const b=new Blob([progExport()],{type:'text/plain'});const a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=`sloskills-napredek-${new Date().toISOString().slice(0,10)}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);say('Datoteka prenesena.',true)};
  $('#pcopy').onclick=async()=>{const c=progExport();code.value=c;try{await navigator.clipboard.writeText(c);say('Koda je kopirana – prilepi jo na drugem računalniku.',true)}catch(e){code.select();say('Označil sem kodo – kopiraj jo ročno (Ctrl+C).',true)}};
  $('#pload').onchange=async e=>{const f=e.target.files[0];if(f)code.value=(await f.text()).trim();e.target.value='';say('Datoteka naložena – klikni Uvozi.',true)};
  $('#pimp').onclick=()=>{if(!code.value.trim())return say('Najprej prilepi kodo ali izberi datoteko.');
    if(!confirm('Uvoz zamenja ves trenutni napredek v tem brskalniku. Nadaljujem?'))return;
    try{const r=progImport(code.value);store.onset&&store.onset('*');say(`Uvoženo (${r.n} zapisov${r.at?', shranjeno '+new Date(r.at).toLocaleString('sl-SI'):''}).`,true);route()}catch(err){say(err.message)}};
}
progDialog();
{const hd=document.querySelector('header'),set=()=>document.documentElement.style.setProperty('--hh',(getComputedStyle(hd).position==='sticky'?hd.offsetHeight:0)+'px');set();window.addEventListener('resize',set);if(window.ResizeObserver)new ResizeObserver(set).observe(hd)}

/* ---------- sinhronizacija napredka (Supabase) ---------- */
// Javni (publishable) ključ je namenjen brskalniku. Podatke ščitijo RLS pravila tabele napredek: vsak bere in piše samo svoj zapis.
const SB={url:'https://clycdmgdymivcjmvnqtb.supabase.co',key:'sb_publishable_DBCgyt7skRs7jGzGzNnA2w_22iwSRs-'};
const AUTHK='sloskills-auth'; // ne ssk-*: seja se ne izvozi in ne sinhronizira
const sess={get(){try{return JSON.parse(localStorage.getItem(AUTHK))}catch(e){return null}},set(v){try{v?localStorage.setItem(AUTHK,JSON.stringify(v)):localStorage.removeItem(AUTHK)}catch(e){}}};
// nova = prijava (brez podatkov prejšnje seje), sicer osvežitev žetona
const saveSession=(j,nova)=>{const o=(!nova&&sess.get())||{},v={access_token:j.access_token,refresh_token:j.refresh_token||o.refresh_token,expires_at:Math.floor(Date.now()/1000)+(+j.expires_in||3600),email:(j.user&&j.user.email)||o.email,id:(j.user&&j.user.id)||o.id};sess.set(v);return v};
async function sbFetch(path,opt={},auth=true){
  const h={apikey:SB.key,'Content-Type':'application/json',...(opt.headers||{})};
  if(auth){const t=await sbToken();if(!t)throw new Error('Nisi prijavljen.');h.Authorization='Bearer '+t}
  const r=await fetch(SB.url+path,{...opt,headers:h});
  if(!r.ok){let m='napaka '+r.status,c='';try{const j=await r.json();m=j.msg||j.message||j.error_description||j.error||m;c=j.error_code||''}catch(e){}throw Object.assign(new Error(m),{code:c})}
  const t=await r.text();return t?JSON.parse(t):null;
}
async function sbToken(){let v=sess.get();if(!v)return null;
  if(Date.now()/1000>v.expires_at-60){try{v=saveSession(await sbFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:v.refresh_token})},false))}catch(e){if(e instanceof TypeError)throw e;sess.set(null);return null}} // brez omrežja (TypeError) seja ostane
  return v.access_token}
// povezava iz e-pošte vrne sejo v #access_token=… (ali napako) – preberi jo pred usmerjanjem
let authMsg='',authTip='';
{const h=location.hash.slice(1);if(/(^|&)(access_token|error_description)=/.test(h)){const q=new URLSearchParams(h);
  if(q.get('access_token')){saveSession({access_token:q.get('access_token'),refresh_token:q.get('refresh_token'),expires_in:q.get('expires_in')},true);authTip=q.get('type')||'magiclink'}
  else authMsg='Prijava ni uspela: '+authSl({code:q.get('error_code'),message:q.get('error_description')})+' Pošlji novo povezavo.';
  history.replaceState(null,'',location.pathname+location.search+'#topologija')}}
const localData=()=>{const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('ssk-'))d[k]=localStorage.getItem(k)}}catch(e){}return d};
// napredek v brskalniku pripada zadnjemu prijavljenemu računu: na skupnem računalniku se napredka dveh ljudi ne smeta združiti
const RACK='sloskills-racun';
function racunMoj(v){let z=null;try{z=JSON.parse(localStorage.getItem(RACK))}catch(e){}
  if(z&&z.id!==v.id&&Object.keys(localData()).length){
    if(!confirm(`V tem brskalniku je napredek računa ${z.email||'nekoga drugega'}. Če nadaljuješ kot ${v.email}, ga tukaj zamenja napredek tvojega računa. Kar je že sinhronizirano, ostane shranjeno v računu ${z.email||'lastnika'}. Nadaljujem?`)){sess.set(null);const d=$('#racun');if(d.open)racun('in');return false}
    Object.keys(localData()).forEach(k=>localStorage.removeItem(k));localStorage.removeItem(RACK);z.menjava=1}
  try{localStorage.setItem(RACK,JSON.stringify({id:v.id,email:v.email}))}catch(e){}return z&&z.menjava?'menjava':true}
let syncT=null,lastSync=null,syncErr='',syncBusy=false;
async function syncNow(first){
  if(!sess.get()||syncBusy)return;syncBusy=true;
  try{
    let v=sess.get();if(!v.id){const u=await sbFetch('/auth/v1/user');v={...sess.get(),id:u.id,email:u.email};sess.set(v)}
    const moj=racunMoj(v);if(!moj)return;if(moj==='menjava')first=true;
    const rows=await sbFetch(`/rest/v1/napredek?select=data&user_id=eq.${encodeURIComponent(v.id)}`),R=rows&&rows[0]?rows[0].data:null;
    const L=localData(),M=R?mergeData(L,R):L,ch=JSON.stringify(M)!==JSON.stringify(L);
    if(ch)Object.entries(M).forEach(([k,x])=>{try{localStorage.setItem(k,x)}catch(e){}});
    Object.keys(L).forEach(k=>{if(k.startsWith('ssk-ptn-')&&!(k in M))localStorage.removeItem(k)}); // vsebina naloge PT, izbrisane na drugi napravi
    if(!R||JSON.stringify(M)!==JSON.stringify(R))await sbFetch('/rest/v1/napredek?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:v.id,data:M,updated_at:new Date().toISOString()})});
    lastSync=new Date();syncErr='';
    if((ch||moj==='menjava')&&first)route(); // samo ob prvi sinhronizaciji (sicer bi prekinili delo v trenerju)
  }catch(e){syncErr=e.message}finally{syncBusy=false;syncUI()}
}
store.onset=()=>{if(!sess.get())return;clearTimeout(syncT);syncT=setTimeout(syncNow,2500)};
function syncUI(){
  const v=sess.get(),b=$('#sbody'),r=$('#ropen');$('#popen').textContent=v?'Napredek ☁':'Napredek';
  if(r){r.textContent=v?'Račun':'Prijava';r.className=v?'ghost':'btn';r.title=v?'Prijavljen kot '+(v.email||'…'):'Prijava ali nov račun'}
  if(b){b.innerHTML=v?`<p>Prijavljen kot <b>${esc(v.email||'…')}</b>. ${syncStanje()}</p><p class="lnav wrap"><button type="button" class="ghost" data-racun>Račun</button></p>`
    :'<p>Z računom se napredek samodejno shranjuje v oblak in naloži na vsakem računalniku.</p><p class="lnav wrap"><button type="button" class="btn" data-racun>Prijava ali nov račun</button></p>';
    b.querySelector('[data-racun]').onclick=()=>{$('#prog').close();racun()}}
  const st=$('#rstanje');if(st)st.innerHTML=syncStanje();
}
const syncStanje=()=>syncErr?`<span class="r">Sinhronizacija ni uspela: ${esc(authSl({message:syncErr}))}</span>`:lastSync?'Zadnja sinhronizacija: '+lastSync.toLocaleTimeString('sl-SI')+'.':'Sinhroniziram …';
// napake Supabase (koda, sicer besedilo) v slovenščini
function authSl(e){const k=(e.code||'')+' '+(e.message||'');
  return[[/invalid_credentials|invalid login/i,'Napačen e-naslov ali geslo.'],[/email_not_confirmed|not confirmed/i,'E-naslov še ni potrjen. Odpri povezavo iz e-pošte.'],[/user_already_exists|already registered/i,'Račun s tem e-naslovom že obstaja.'],
    [/not_authorized|not authorized/i,'Strežnik na ta e-naslov še ne sme pošiljati pošte. Povej skrbniku strani.'],[/rate_limit|rate limit|only request this after/i,'Preveč poskusov ali poslanih sporočil. Počakaj nekaj minut in poskusi znova.'],[/weak_password|password should/i,'Geslo je prešibko. Izberi daljše, ki ga ni lahko uganiti.'],[/same_password|different from the old/i,'Novo geslo mora biti drugačno od starega.'],
    [/signup_disabled|not allowed/i,'Ustvarjanje računov je trenutno izklopljeno.'],[/email_address_invalid|validate email/i,'Vpiši veljaven e-naslov.'],[/otp_expired|expired/i,'Povezava je potekla ali je že bila uporabljena.'],[/failed to fetch|networkerror|load failed/i,'Ni povezave s strežnikom.']].map(([r,t])=>r.test(k)&&t).find(Boolean)||e.message||'Neznana napaka.'}
// okno »Prijava«: prijava, nov račun, pozabljeno geslo, povezava brez gesla; po prijavi stanje računa. nacin = in|nov|geslo (novo geslo iz povezave)
function racun(nacin,poz){
  const dlg=$('#racun'),b=$('#rbody'),tit=$('#rtit'),v=sess.get(),nazaj='redirect_to='+encodeURIComponent(location.origin+location.pathname),post=(p,d)=>sbFetch(p,{method:'POST',body:JSON.stringify(d)},false);
  if(!dlg.open)dlg.showModal();$('#rclose').onclick=()=>dlg.close();
  const g=id=>b.querySelector('#'+id),msg=(t,ok)=>{const p=g('rmsg');p.textContent=t;p.className='pmsg '+(ok?'g':'r')},polje='<p id="rmsg" class="pmsg" role="status"></p>';
  const noter=t=>{syncUI();syncNow(true);racun('',t)};
  // obrazec: med pošiljanjem je gumb izklopljen
  const oddaj=(f,delo)=>{f.onsubmit=async e=>{e.preventDefault();const k=f.querySelector('[type=submit]');if(k.disabled)return;k.disabled=true;msg('');try{await delo()}catch(x){msg(authSl(x))}finally{k.disabled=false}}};
  const eposta=()=>{const e=g('rmail').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){g('rmail').focus();throw new Error('Vpiši veljaven e-naslov.')}return e},dovolj=p=>{if(p.length<8){g('rpass').focus();throw new Error('Geslo naj ima vsaj 8 znakov.')}return p};
  if(v&&nacin==='geslo'){
    tit.textContent='Novo geslo';b.innerHTML=`<form novalidate><p>Račun <b>${esc(v.email||'')}</b></p><input type="email" value="${esc(v.email||'')}" autocomplete="username" hidden><label class="pol">Novo geslo (vsaj 8 znakov)<input type="password" id="rpass" class="search" autocomplete="new-password"></label><button type="submit" class="btn rgo">Shrani geslo</button></form>${polje}`;
    oddaj(b.querySelector('form'),async()=>{await sbFetch('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:dovolj(g('rpass').value)})});racun('','Geslo je shranjeno.')});g('rpass').focus();return}
  if(v){
    tit.textContent='Račun';b.innerHTML=`<p>Prijavljen kot <b>${esc(v.email||'…')}</b>. Napredek se samodejno shranjuje v oblak in naloži na vsakem računalniku, kjer se prijaviš.</p><p class="note" id="rstanje">${syncStanje()}</p>
      <p class="lnav wrap"><button type="button" class="btn" id="ssync">Sinhroniziraj zdaj</button><button type="button" class="ghost" id="rgeslo">Spremeni geslo</button><button type="button" class="ghost" id="sout">Odjava</button></p>${polje}`;
    if(poz)msg(poz,true);g('ssync').onclick=()=>syncNow();g('rgeslo').onclick=()=>racun('geslo');
    g('sout').onclick=async()=>{await syncNow();try{await sbFetch('/auth/v1/logout?scope=local',{method:'POST'})}catch(e){}sess.set(null);lastSync=null;syncErr='';syncUI();racun('in')};return}
  const nov=nacin==='nov',prej=g('rmail')?g('rmail').value:'';tit.textContent=nov?'Ustvari račun':'Prijava';
  b.innerHTML=`<div class="seg" role="group" aria-label="Račun">${[['in','Prijava'],['nov','Ustvari račun']].map(([k,h])=>`<button type="button" class="chip${(k==='nov')===nov?' on':''}" data-r="${k}" aria-pressed="${(k==='nov')===nov}">${h}</button>`).join('')}</div>
    <form novalidate><label class="pol">E-pošta<input type="email" id="rmail" class="search" autocomplete="${nov?'email':'username'}" value="${esc(prej)}"></label><label class="pol">Geslo${nov?' (vsaj 8 znakov)':''}<input type="password" id="rpass" class="search" autocomplete="${nov?'new-password':'current-password'}"></label>
    <button type="submit" class="btn rgo">${nov?'Ustvari račun':'Prijavi se'}</button></form>${polje}
    ${nov?'<p class="note">Napredek, ki ga že imaš v tem brskalniku, se prenese v račun.</p>':'<p class="rlnk"><button type="button" id="rpoz">Pozabljeno geslo</button><button type="button" id="rlink">Prijava brez gesla (povezava po e-pošti)</button></p>'}`;
  if(poz)msg(poz,!authMsg);
  b.querySelectorAll('[data-r]').forEach(x=>{x.onclick=()=>racun(x.dataset.r)});
  const poslji=(pot,telo,t)=>async()=>{msg('');try{const e=eposta();await post(pot,telo(e));authMsg='';msg(t(e),true)}catch(x){msg(authSl(x))}};
  if(!nov){g('rpoz').onclick=poslji('/auth/v1/recover?'+nazaj,e=>({email:e}),e=>`Povezava za novo geslo je poslana na ${e}. Odpri jo v tem brskalniku.`);
    g('rlink').onclick=poslji('/auth/v1/otp?'+nazaj,e=>({email:e,create_user:true}),e=>`Povezava je poslana na ${e}. Odpri jo v tem brskalniku.`)}
  oddaj(b.querySelector('form'),async()=>{const e=eposta(),p=g('rpass').value;
    if(!nov){if(!p){g('rpass').focus();throw new Error('Vpiši geslo.')}saveSession(await post('/auth/v1/token?grant_type=password',{email:e,password:p}),true);authMsg='';return noter('Prijavljen si.')}
    const j=await post('/auth/v1/signup?'+nazaj,{email:e,password:dovolj(p)});
    if(j&&j.access_token){saveSession(j,true);return noter('Račun je ustvarjen, prijavljen si.')}
    // Supabase za že obstoječ račun vrne uporabnika brez identitet
    const u=j&&(j.user||j);if(u&&Array.isArray(u.identities)&&!u.identities.length)throw new Error('Račun s tem e-naslovom že obstaja. Prijavi se; če gesla še nimaš, uporabi »Pozabljeno geslo«.');
    msg(`Skoraj končano: na ${e} smo poslali povezavo. Odpri jo v tem brskalniku in račun bo potrjen.`,true)});
  g(prej?'rpass':'rmail').focus();
}
$('#ropen').onclick=()=>racun();
syncUI();
if(sess.get())syncNow(true);
if(authMsg)racun('in',authMsg);else if(authTip)racun(authTip==='recovery'?'geslo':'',authTip==='signup'?'Račun je potrjen, prijavljen si.':'Prijavljen si.');

document.addEventListener('click',e=>{document.querySelectorAll('details.more[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
// čas dela za dnevnik
{const dej=()=>{const z=Date.now();if(z-DC.zad<1000)return;if(URA)URA.dej(z);if(dnevKorak(DC,z)>=60000)dnevCasShrani()};
 ['keydown','pointerdown','pointermove','wheel','touchmove'].forEach(t=>window.addEventListener(t,dej,{passive:true,capture:true}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)dnevCasShrani()});window.addEventListener('pagehide',()=>{dnevCasShrani();if(URA)URA.stoj()})}
// nova različica (star zavihek bi sicer še ure delal po starem): takoj po odprtju strani in ob menjavi zavihka se naloži sama, sredi dela se pokaže samo gumb
{const R=document.querySelector('script[src*="app.js?v="]'),moja=R?+R.src.split('?v=')[1]:0;let nova=0,zad=0;
 const zas=()=>DELO&&!DELO.konec()&&(DELO.hrani||DELO.vnos&&!DELO.shr)||NALS.size>0; // delo, ki bi se z osvežitvijo izgubilo
 const nalozi=()=>{const k='sloskills-razl';try{if(sessionStorage.getItem(k)===String(nova))return false;sessionStorage.setItem(k,nova)}catch(e){return false}location.reload();return true};
 const gumb=()=>{if($('.nrazl'))return;const d=document.createElement('div');d.className='nrazl';d.setAttribute('role','status');d.innerHTML='Na voljo je nova različica. <button type="button" class="btn">Osveži</button>';d.querySelector('button').onclick=()=>{if(!zas()||confirm(`Osvežim stran? Napredek pri tem (${DELO?DELO.ime:'začeta točka navodil'}) se ne shrani.`))location.reload()};document.body.appendChild(d)};
 const preveri=async()=>{if(!moja||document.hidden||nova||Date.now()-zad<120000&&zad)return;zad=Date.now();try{const r=await fetch('./',{cache:'no-store'}),m=r.ok&&/app\.js\?v=(\d+)/.exec(await r.text());if(!m||+m[1]<=moja)return;nova=+m[1];if(performance.now()<8000&&!zas()&&nalozi())return;gumb()}catch(e){}};
 document.addEventListener('visibilitychange',preveri);setInterval(preveri,600000);setTimeout(preveri,1500);
 window.addEventListener('hashchange',()=>{if(nova&&!zas()&&nalozi())return;route()})}
route();
}
