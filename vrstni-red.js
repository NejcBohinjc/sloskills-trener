/* Vrstni red ukazov (zahteva uporabnika: povsod isti postopek v istem vrstnem redu kot v zavihku Kako deluje).
   Edini vir je POTEK (data-potek.js): VRSTNI.uredi(koraki) uredi ukaze ene naloge, VRSTNI.naloge(naloge) še naloge iste naprave.
   Ukazov ne spreminja in ne dodaja; kadar se postopek vrne v isti način (OSPF: proces → vmesniki → proces), način znova odpre.
   Blok (vmesnik, bazen, ACL …) ostane skupaj. Ukazi v privilegiranem načinu so meja, čez katero se nič ne premakne.
   Korak je [poziv, naloga, ukaz, …] ali {p, t, a, ind} (gradnik v data-t26.js). Korak dobi s.f = del postopka (za namig v TemeRed). Test: test/vrstni-red.test.js. */
(function(){
const TOP=/^(interface|aaa common-criteria policy |router |ipv6 router |vlan \d|line |ip dhcp pool|ip access-list|key chain|crypto (ikev2 (proposal|policy|keyring|profile)|ipsec|isakmp|map)|spanning-tree mst configuration|class-map|policy-map|template |archive$|ip sla \d+$|route-map |vrf definition |radius server |time-range |flow (exporter|monitor) |ipv6 (dhcp pool|access-list|nd raguard policy) |zone security |zone-pair |event manager applet |control-plane$|parser view |object-group |parameter-map |aaa group server |aaa server radius |monitor session \d+ type |track \d+ (ip sla|list) )/i,
  NEST=/^(icmp-echo|udp-jitter|tcp-connect|address-family|af-interface|topology|key \d|peer |class |log config$|destination$)/i,ACL=/^(\d+ )?(permit|deny)\b/i,KONEC=/^exit/i,
  // osnova vmesnika (postopka »ip« in »intervlan«) je pri vseh protokolih enaka in vedno prva
  OSN=[/^description /i,/^no switchport$/i,/^encapsulation /i,/^vrf forwarding /i,/^ip address /i,/^ipv6 address /i,/^ipv6 enable$/i,/^no shutdown$/i];
// ukaz, ki ga omenja več postopkov, spada k svojemu
const PRED=[[/^spanning-tree (portfast|bpduguard)/i,'stp'],[/^(ip dhcp snooping|ip arp inspection|ip verify source)/i,'snooping'],[/^switchport (mode access|access vlan)/i,'vlan'],[/^errdisable /i,'l2sec']];
const uk=s=>[].concat(Array.isArray(s)?s[2]:s.a)[0].trim(),poz=s=>Array.isArray(s)?s[0]:s.p,bes=s=>Array.isArray(s)?s[1]:s.t,
  kopija=s=>Array.isArray(s)?Object.assign(s.slice(),s):{...s},daj=(s,p,t)=>{const k=kopija(s);if(Array.isArray(k)){k[0]=p;k[1]=t}else{k.p=p;k.t=t}return k},
  nac=s=>(/\(([^)]*)\)#$/.exec(poz(s))||[0,''])[1];
// vrednosti (imena z velikimi črkami, številke, naslovi) niso drug ukaz
const VZ=new Map(),vz=c=>{let v=VZ.get(c);if(v===undefined){v=vzN(c);if(VZ.size>2e4)VZ.clear();VZ.set(c,v)}return v};
const vzN=c=>/^(description|banner)/.test(c)?c.split(' ')[0]:c.replace(/^do /,'').replace(/\bcon\b/,'console').replace(/^(username|snmp-server user) \S+/,'$1 *').split(/\s+/).map(w=>/[A-Z.:]|^[\d,/-]+$|^loopback$/.test(w)?'*':w).filter((w,i,L)=>w!=='*'||L[i-1]!=='*').join(' ');
const vrsta=c=>/^interface/i.test(c)?(/port-channel/i.test(c)?'po':'if'):/^(ipv6 )?router (\S+)/i.test(c)?'r:'+/^(?:ipv6 )?router (\S+)/i.exec(c)[1]:'g';
// kazalo: postopek → ukaz → vsa mesta {k: korak, n: zaporedna številka, f: del postopka (menjava načina)}
let KAZ=null;const GLO=new Map(); // ukaz → 1 = samo globalni, 2 = samo v podnačinu, 3 = oboje
function kaz(){if(KAZ)return KAZ;KAZ={};
  for(const q of Object.values(window.POTEK||{})){const M=new Map();let n=0,f=-1,v0='',v='g';
    q.koraki.forEach((k,i)=>k.c.forEach(x=>{const m=x.m.replace(/[()#]/g,'');
      if(/^(interface|router |ipv6 router )/i.test(x.c))v=vrsta(x.c);else if(m==='config'||!/^config-(if|router|subif)/.test(m))v='g';else if(m==='config-if-range')v='if';else if(/^config-(if|subif)$/.test(m)&&v!=='po')v='if';else if(/^config-router/.test(m)&&v[0]!=='r')v='r:'+(['ospf','eigrp','bgp'].find(p=>q.id.startsWith(p))||'');
      if(v!==v0){f++;v0=v}n++;
      GLO.set(vz(x.c),(GLO.get(vz(x.c))||0)|(m==='config'?1:2));[x.c,...[...x.e.matchAll(/\[\[(.+?)\]\]/g)].map(a=>a[1])].forEach(c=>{const z=vz(c);if(!M.has(z))M.set(z,[]);M.get(z).push({k:i+1,n,f,v})})}));[...M].forEach(([z,L])=>{const w=z.split(' ');if(w.length>2&&!z.endsWith('*')){const y=w.slice(0,-1).join(' ')+' …';if(!M.has(y))M.set(y,L)}});KAZ[q.id]=M}
  return KAZ}
const NAJ=new Map(),najdi=c=>{const v=vz(c);let o=NAJ.get(v);if(!o){o={};const Z=kaz(),w=v.split(' '),p=w.length>2?w.slice(0,-1).join(' ')+' …':'';for(const q in Z){const L=Z[q].get(v)||(p&&Z[q].get(p));if(L)o[q]=L}NAJ.set(v,o)}return o},isci=(q,c)=>najdi(c)[q];
const globalen=s=>{if(!Array.isArray(s)&&s.ind!=null)return s.ind===0;const m=nac(s),a=uk(s);if(m==='config'||TOP.test(a)||s.g)return true;if(!/^config-(if|line|vlan|std|ext|subif|track)/.test(m))return false;
kaz();const x=GLO.get(vz(a));return !!x&&x===1};
// drevo blokov enega odseka (samo nastavitveni način)
function drevo(L){const B=[];let b=null,st=[];
  L.forEach((s,i)=>{const a=uk(s),nx=L[i+1],odpre=(TOP.test(a)||NEST.test(a))&&nx&&!globalen(nx);
    if(globalen(s)&&!(KONEC.test(a)&&b)){b={s,K:[],m:odpre?poz(nx):null,i:B.length};B.push(b);st=[b];return}
    // ukaz usmerjevalnega protokola, vtipkan za vmesnikom: proces se znova odpre
    if(b&&/router/.test(nac(s))&&b.m!==poz(s)&&!st.some(x=>x.m===poz(s))){const y=B.slice().reverse().find(x=>x.s&&x.m===poz(s)&&vrsta(uk(x.s))[0]==='r');if(y){b={s:daj(y.s,poz(y.s),bes(y.s).replace(/^(Odpri|Ustvari|Zaženi|Vstopi v)\b/,'Znova odpri')),K:[],m:poz(s),i:B.length};B.push(b);st=[b]}}
    if(!b){b={s:null,K:[],m:poz(s),i:B.length};B.push(b);st=[b]}
    while(st.length>1&&st[st.length-1].m!==poz(s))st.pop();
    if(NEST.test(a)&&nx&&!globalen(nx)){const z=st.findIndex((x,j)=>j&&x.s&&uk(x.s).split(' ')[0]===a.split(' ')[0]);if(z>0)st.length=z;const o={s,K:[],m:poz(nx)};st[st.length-1].K.push(o);if(o.m!==poz(s)||z>0)st.push(o);return}
    st[st.length-1].K.push({s,K:[],m:null})});
  return B}
const vsi=b=>b.K.flatMap(x=>[x,...vsi(x)]);
function odsek(L){
  const Z=kaz(),B=drevo(L),listi=B.flatMap(b=>[...(b.s&&!/^interface/i.test(uk(b.s))?[b]:[]),...vsi(b)]);
  // postopek, ki pozna največ ukazov te naloge; ukaz vzame prvega, ki ga pozna
  const st={};listi.forEach(x=>{for(const q in najdi(uk(x.s)))st[q]=(st[q]||0)+1});
  const Q=Object.keys(Z).filter(q=>st[q]).sort((a,b)=>st[b]-st[a]),red=['ssh','aaa','','','',...Object.keys(Z)],ix=q=>/^(ssh|aaa)$/.test(q)?red.indexOf(q)-9:red.indexOf(q),ec=listi.some(x=>/^channel-group/i.test(uk(x.s))),ps=c=>{const pr=!ec&&/^switchport (mode trunk|trunk |nonegotiate)/i.test(c)?'vlan':(Q[0]!=='dot1x'&&PRED.find(([r,q])=>r.test(c)&&Z[q]&&isci(q,c))||[])[1],q=pr||Q.find(q=>isci(q,c));return q?{q,L:isci(q,c)}:null};
  const kljuc=(b,vm)=>{let zad=null;const obj=[];
    // skupina ukazov enega soseda ali ene skupine HSRP: če jo v celoti opisuje en korak, velja ta (iBGP, HSRP za IPv6)
    const O={};b.K.forEach(x=>{const m=/^(neighbor|standby|vrrp) (\d\S*)/.exec(uk(x.s));if(m)(O[m[0]]=O[m[0]]||[]).push(x)});const kor={};
    for(const o in O){obj.push(o);const M=O[o].map(x=>ps(uk(x.s))).filter(Boolean);const S=M.length?M[0].L.map(y=>y.k).find(k=>M.every(z=>z.L.some(y=>y.k===k))):null;if(S)kor[o]=S}
    if(b.s&&(/access-list/i.test(uk(b.s))||(b.zap&&!ec))){b.K.forEach((x,j)=>{x.j=j;x.c=[0,0,0,0];x.f=null});return}
    const ospf=b.s&&/^router ospf/i.test(uk(b.s));
    b.K.forEach((x,j)=>{const a=uk(x.s),m=/^(neighbor|standby|vrrp) (\d\S*)/.exec(a),o=m?m[0]:'';x.j=j;
      if(KONEC.test(a)){x.c=[1e6,0,0,0];x.f=null;return}
      const oi=vm&&!(b.zap&&/^no shutdown$/i.test(a))?OSN.findIndex(r=>r.test(a)):-1;if(oi>=0){x.c=[-1,0,0,oi];x.f=null;x.osn=1;return}
      const p=ospf&&/^passive-interface [^d]/i.test(a)?{q:'ospf',L:isci('ospf','passive-interface default')}:ps(a);if(!p){x.c=zad?zad.c:[1e5,0,0,0];x.f=zad?zad.f:null;x.neznan=1;if(x.K.length)kljuc(x,false);return}
      const y=p.L.find(z=>z.k===(kor[o]||b.kk))||p.L[0];if(x.K.length)x.kk=y.k;x.c=b.kk&&y.k<b.kk?[ix(p.q),b.kk,1e3,y.n]:[ix(p.q),y.k,o?obj.indexOf(o)+1:0,y.n];x.f=p.q+'.'+y.f;x.F=[ix(p.q),y.f];x.v=y.v;zad=x;
      if(x.K.length)kljuc(x,false)})};
  // isti vmesnik je v nalogi lahko večkrat: »shutdown« v enem in »no shutdown« v drugem bloku
  const zap=new Set(B.filter(b=>b.s&&b.K.some(x=>/^shutdown$/i.test(uk(x.s)))).map(b=>uk(b.s)));
  B.forEach(b=>{const vm=b.s&&/^interface/i.test(uk(b.s));b.zap=b.s&&zap.has(uk(b.s));b.v=b.s?vrsta(uk(b.s)):'g';
    if(b.s&&!vm){const p=ps(uk(b.s)),kr=p?vsi(b).map(x=>(isci(p.q,uk(x.s))||[]).map(y=>y.k)):[],st=k=>kr.filter(L=>L.includes(k)).length,y=p&&(p.L.length>1&&/^router eigrp /i.test(uk(b.s))?p.L[/^router eigrp \d+$/i.test(uk(b.s))?p.L.length-1:0]:p.L.slice().sort((a,c)=>st(c.k)-st(a.k)||a.k-c.k)[0]);b.kk=y&&y.k;b.usm=/^(ip routing|ipv6 unicast-routing)$/i.test(uk(b.s));b.c=y?[ix(p.q),y.k,0,y.n]:null;b.F=y?[ix(p.q),y.f]:null;b.f=y?p.q+'.'+y.f:null;if(b.usm){b.F=[-2,0];b.c=[-2,/^ipv6/i.test(uk(b.s))?1:0,0,0]}}kljuc(b,vm||!b.s)});
  const cmp=(a,b)=>{for(let i=0;i<4;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
  // deli postopka po vrsti; sosednja dela istega načina sta en del, zato se vmesnik ne odpira po nepotrebnem
  const G=new Map();B.forEach(b=>{const N=b.v[0]==='r'||b.v==='if'||b.v==='po'?b.K.filter(x=>x.F):b.F?[b]:b.K.filter(x=>x.F);N.forEach(x=>G.set(x.F.join(),{F:x.F,v:b.v}));
    b.nas=null;if(b.v==='if'){const im=r=>b.K.some(x=>r.test(uk(x.s))),v=im(/^vrf forwarding /i)&&Z.vrf?'vrf':im(/^ip address /i)?'':im(/^ipv6 address /i)&&Z.ipv6?'ipv6':null;if(v!=null){const y=v&&Z[v].get(v==='vrf'?'vrf forwarding *':'ipv6 address *');b.nas=y?[ix(v),y[0].f]:[-1,0];G.set(b.nas.join(),{F:b.nas,v:'if'})}}});
  const S=[...G.values()].sort((a,b)=>a.F[0]-b.F[0]||a.F[1]-b.F[1]);let g=-1,v='';S.forEach(x=>{if(x.v!==v){g++;v=x.v}x.g=g});const sk=F=>G.get(F.join()).g;
  const D=[];let zg=0;B.forEach(b=>{
    if(!(b.v==='if'||b.v==='po'||b.v[0]==='r')){const F=b.F||(b.K.find(x=>x.F)||{}).F,x={b,K:b.K,g:F?sk(F):zg,c:b.c||(b.K.find(y=>y.c)||{}).c||null};zg=x.g;D.push(x);return}
    const M=new Map(),pr=b.K.filter(x=>x.F).map(x=>sk(x.F)),min=b.nas?sk(b.nas):pr.length?Math.min(...pr):zg,max=Math.max(min,...pr);let z=min;
    b.K.forEach(x=>{const h=KONEC.test(uk(x.s))?max:x.osn?min:x.F?sk(x.F):z;z=h;if(!M.has(h))M.set(h,[]);M.get(h).push(x)});
    if(!b.K.length)M.set(min,[]);[...M].sort((a,c)=>a[0]-c[0]).forEach(([h,K],j)=>{const N=K.filter(x=>x.F&&!x.neznan).map(x=>x.c).sort(cmp);D.push({b,K,g:h,c:N[0]||null,znova:j>0})});zg=min});
  // znotraj dela: bloki po koraku postopka, sicer kot v nalogi
  let zc=null;D.forEach((d,i)=>{d.i=i;if(!d.c)d.c=d.b.nas?[d.b.nas[0],0,0,0]:d.b.v==='if'?[-1,0,0,0]:zc||[-1,0,0,0];zc=d.c});
  D.sort((a,b)=>a.g-b.g||a.c[0]-b.c[0]||a.c[1]-b.c[1]||(a.b.v==='g'&&b.b.v==='g'?a.c[3]-b.c[3]:0)||a.i-b.i);
  // definicija (ACL, class-map, časovno obdobje …) je vedno pred prvo uporabo
  const def=d=>d.b.s?(/^(?:ip access-list (?:standard|extended)|access-list|class-map(?: type inspect)?(?: match-\w+)?|policy-map(?: type inspect)?|time-range|route-map|ip prefix-list|ip nat pool|vrf definition) (\S+)/i.exec(uk(d.b.s))||[])[1]:null,rabi=(d,i)=>[d.b.s&&def(d)!==i?uk(d.b.s):'',...vsi({K:d.K}).map(x=>uk(x.s))].some(a=>a.split(' ').includes(i));
  for(let n=0;n<4;n++)for(let i=1;i<D.length;i++){const m=def(D[i]),j=m?D.findIndex((d,k)=>k<i&&rabi(d,m)):-1;if(j>=0)D.splice(j,0,...D.splice(i,1))}
  const R=[],ime=poz(L[0]).replace(/\([^)]*\)#$|[#>]$/,'');let cur=poz(L[0]);
  const izpis=(b,K)=>{K.slice().sort((x,y)=>cmp(x.c,y.c)||x.j-y.j).forEach(x=>{const a=uk(x.s),gn=x.K.length||x.m,s=daj(x.s,gn?cur:KONEC.test(a)?cur:b.m||poz(x.s),bes(x.s));if(x.f)s.f=x.f;R.push(s);if(gn){cur=x.m;izpis(x,x.K);if(x.K.some(y=>KONEC.test(uk(y.s))))cur=b.m}else if(!KONEC.test(a))cur=poz(s)})};
  D.forEach((d,i)=>{const b=d.b,pr=D[i-1];
    if(b.s&&!(pr&&pr.b===b)){const a=uk(b.s),top=TOP.test(a),t=bes(b.s),s=daj(b.s,top&&cur.includes('(')?cur:ime+'(config)#',d.znova?t.replace(/^(Odpri|Ustvari|Zaženi|Vstopi v)\b/,'Znova odpri'):t);const f=b.f||(d.K.find(x=>x.f)||{}).f;if(f)s.f=f;R.push(s);cur=b.m||ime+'(config)#'}
    izpis(b,d.K);if(d.K.some(x=>KONEC.test(uk(x.s))))cur=ime+'(config)#'});
  R.cur=cur;return R}
const zunaj=s=>!/\(/.test(poz(s))||/^(end|do |conf\w* t|show |ping )/i.test(uk(s));
// meje: privilegirani način, show, druga sekcija (s.k), druga naprava
function uredi(L){const R=[];let O=[],cur='';const spusti=()=>{if(O.length>1){const N=odsek(O);cur=N.cur;R.push(...N)}else if(O.length){R.push(O[0]);cur=''}O=[]},dv=s=>poz(s).replace(/[(#>].*$/,'');
  L.forEach(s=>{if(zunaj(s)){spusti();R.push(cur&&/\(config/.test(poz(s))&&/^(do |end)/.test(uk(s))?daj(s,cur,bes(s)):s);return}if(O.length&&((O[0].k||'')!==(s.k||'')||dv(O[0])!==dv(s)))spusti();O.push(s)});spusti();return R}
// naloge iste naprave in istega postopka po korakih; mesta v seznamu ostanejo (druge teme se ne premaknejo)
const DRUZ={ospfobm:['ospf',100],ospfkey:['ospf',200]};
function naloge(T){T.forEach(t=>{t.steps=uredi(t.steps)});const Z=kaz(),D={},vez=new Set();
  // naloga, ki se začne s »configure terminal«, nadaljuje prejšnjo (vtp primary, nato VLAN-i): ostaneta skupaj
  T.forEach((t,i)=>{if(/^conf\w* t/i.test(uk(t.steps[0]))){vez.add(i);for(let j=i-1;j>=0;j--)if(T[j].dev===t.dev){vez.add(j);break}}});
  T.forEach((t,i)=>{if(vez.has(i)||/^(Preveri|Naslovi vmesnikov|Opisi)/.test(t.title))return;const U=t.steps.filter(s=>!zunaj(s)).map(uk).filter(a=>!/^interface/i.test(a)&&!KONEC.test(a)&&!OSN.some(r=>r.test(a)));if(!U.length)return;
    const C={};U.forEach(a=>{for(const q in najdi(a))C[q]=(C[q]||0)+1});const q=Object.keys(Z).reduce((a,b)=>(C[b]||0)>(C[a]||0)?b:a);if(!C[q])return;const P=U.map(a=>isci(q,a)).filter(Boolean).map(y=>y[0]).filter((y,j,L)=>L.length===1||!/^(router|address-family|af-interface)/.test(U[j]||''));
    const m=(P.length?P:[{k:0,n:0}]).reduce((a,b)=>b.n<a.n?b:a);// nadaljevanja OSPF (območja, overjanje s ključem) so za osnovnim postopkom; pasovna širina tunela brez EIGRP je zadnja pri tunelih
    const [d,za]=DRUZ[q]||(q==='eigrp'&&/^Pasovna/.test(t.title)&&!T.some(x=>x.dev===t.dev&&/EIGRP/.test(x.title))?['gre',300]:[q,0]),g=t.dev+'|'+d;(D[g]=D[g]||[]).push({i,t,k:za+m.k,n:m.n})});
  Object.values(D).forEach(L=>{const M=L.map(x=>x.i);L.slice().sort((a,b)=>a.k-b.k||a.n-b.n||a.i-b.i).forEach((x,j)=>{T[M[j]]=x.t})});
  // dodajanje VLAN-a na trunk (add) je vedno za prvotnim seznamom dovoljenih
  for(let i=T.length-1;i>=0;i--){const ima=r=>t=>t.dev===T[i].dev&&t.steps.some(s=>r.test(uk(s)));if(!ima(/allowed vlan add /i)(T[i]))continue;let j=-1;T.forEach((t,k)=>{if(k>i&&!vez.has(k)&&ima(/allowed vlan \d/i)(t))j=k});if(j>i&&!vez.has(i))T.splice(j,0,...T.splice(i,1))}
  return T}
// mesto posameznega ukaza v postopku q (zbirka Ukazi): najprej isti zapis v istem načinu, nato isti ukaz z drugimi vrednostmi; ohl = ukaz z istima prvima besedama; null = postopek ga ne pozna
let MES=null;const nacin=m=>m.replace(/^[^(#>]*/,'').replace(/[()#>]/g,'').replace(/^config-subif$|^config-if-range$/,'config-if');
function mesto(q,c,m,ohl){if(!MES)MES={};let L=MES[q];if(!L){L=MES[q]=[];const p=(window.POTEK||{})[q];if(!p)return null;
    p.koraki.forEach((k,i)=>k.c.forEach(x=>[x.c,...[...x.e.matchAll(/\[\[(.+?)\]\]/g)].map(a=>a[1])].forEach((y,j)=>L.push({c:y,z:vz(y),m:nacin(x.m),k:i+1,n:L.length,d:j}))));
    p.preveri.forEach(x=>L.push({c:x.c,z:vz(x.c),m:'',k:99,n:L.length,d:0}))}
  const a=c.replace(/^do /,'').replace(/^interface vlan (\d)/i,'interface Vlan$1'),v=vz(a),M=nacin(m),w=v.split(' ').slice(0,2).join(' ');
  return ohl?(w.includes(' ')&&!/\*/.test(w)&&L.find(x=>x.m===M&&!x.d&&x.z.startsWith(w+' '))||null):L.find(x=>x.c===a&&x.m===M)||L.find(x=>x.z===v&&x.m===M)||L.find(x=>x.c===a)||L.find(x=>x.z===v)||null}
window.VRSTNI={uredi,naloge,kaz,vz,uk,mesto};
})();
