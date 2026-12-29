/* Izvoz topologije v datoteko Packet Tracerja (.pkt): XML → zlib → prekrivanje → Twofish/EAX → prekrivanje.
   PKT.zapri(xml) → Promise<Uint8Array>, PKT.odpri(bajti) → Promise<xml> (za test), PKT.iz(topologija, ptModel, naslovi računalnikov) → Promise<bajti>. Brez knjižnic. */
(()=>{
/* ---------- Twofish (128-bitni ključ) ---------- */
const Q=[[[8,1,7,13,6,15,3,2,0,11,5,9,14,12,10,4],[14,12,11,8,1,2,3,5,15,4,10,6,7,0,9,13],[11,10,5,14,6,13,9,0,12,8,15,3,2,4,7,1],[13,7,15,4,1,2,6,14,9,11,3,0,8,5,12,10]],
 [[2,8,11,13,15,7,6,14,3,1,9,4,0,10,12,5],[1,14,2,11,4,12,3,7,6,13,10,5,15,9,0,8],[4,12,7,5,1,6,9,10,0,14,13,8,2,11,3,15],[11,9,5,1,12,3,13,14,6,4,7,15,2,0,8,10]]];
const q=Q.map(T=>Uint8Array.from({length:256},(_,x)=>{const r=(a,b)=>[a^b,(a^((b>>1)|(b&1)<<3)^(a<<3&15))&15];let[a,b]=r(x>>4,x&15);[a,b]=r(T[0][a],T[1][b]);return T[3][b]<<4|T[2][a]}));
const mul=(a,b,m)=>{let r=0;while(a){if(a&1)r^=b;b<<=1;if(b&256)b^=m;a>>=1}return r},rol=(x,n)=>(x<<n|x>>>32-n)>>>0,ror=(x,n)=>rol(x,32-n);
const MDS=[[1,0xEF,0x5B,0x5B],[0x5B,0xEF,0xEF,1],[0xEF,0x5B,1,0xEF],[0xEF,1,0xEF,0x5B]],RS=[[1,0xA4,0x55,0x87,0x5A,0x58,0xDB,0x9E],[0xA4,0x56,0x82,0xF3,0x1E,0xC6,0x68,0xE5],[2,0xA1,0xFC,0xC1,0x47,0xAE,0x3D,0x19],[0xA4,0x55,0x87,0x5A,0x58,0xDB,0x9E,3]];
const M=[0,1,2,3].map(c=>Uint32Array.from({length:256},(_,x)=>MDS.reduce((s,r,i)=>s|mul(r[c],x,0x169)<<8*i,0)>>>0));
function Twofish(key){
  const w=o=>key.slice(o,o+4),h=(x,A,B)=>M[0][q[1][q[0][q[0][x&255]^B[0]]^A[0]]]^M[1][q[0][q[0][q[1][x>>>8&255]^B[1]]^A[1]]]^M[2][q[1][q[1][q[0][x>>>16&255]^B[2]]^A[2]]]^M[3][q[0][q[1][q[1][x>>>24]^B[3]]^A[3]]];
  const S=[0,8].map(o=>RS.map(r=>r.reduce((s,c,i)=>s^mul(c,key[o+i],0x14D),0))),K=new Uint32Array(40);
  for(let i=0;i<20;i++){const a=h(Math.imul(2*i,0x01010101)>>>0,w(0),w(8))>>>0,b=rol(h(Math.imul(2*i+1,0x01010101)>>>0,w(4),w(12))>>>0,8);K[2*i]=a+b;K[2*i+1]=rol((a+2*b)>>>0,9)}
  const G=[0,1,2,3].map(j=>Uint32Array.from({length:256},(_,x)=>{const X=[0,0,0,0];X[j]=x;const z=[[1,0,0],[0,0,1],[1,1,0],[0,1,1]][j];return M[j][q[z[0]][q[z[1]][q[z[2]][x]^S[0][j]]^S[1][j]]]}));
  const g=x=>G[0][x&255]^G[1][x>>>8&255]^G[2][x>>>16&255]^G[3][x>>>24];
  return B=>{const d=new DataView(B.buffer,B.byteOffset,16);let[a,b,c,e]=[0,4,8,12].map((o,i)=>(d.getUint32(o,true)^K[i])>>>0);
    for(let r=0;r<16;r++){const t=g(a),u=g(rol(b,8));c=ror((c^(t+u+K[2*r+8]))>>>0,1);e=(rol(e,1)^(t+2*u+K[2*r+9]))>>>0;[a,b,c,e]=[c,e,a,b]}
    const O=new Uint8Array(16),v=new DataView(O.buffer);[c,e,a,b].forEach((x,i)=>v.setUint32(4*i,(x^K[i+4])>>>0,true));return O}}
/* ---------- EAX = CTR + OMAC ---------- */
function eax(data,sifriraj){
  const E=Twofish(new Uint8Array(16).fill(137)),N=new Uint8Array(16).fill(16),dbl=b=>{const o=new Uint8Array(16);for(let i=0;i<16;i++)o[i]=b[i]<<1|(b[i+1]||0)>>7;if(b[0]&128)o[15]^=0x87;return o},L=dbl(E(new Uint8Array(16))),P=dbl(L);
  const omac=(t,m)=>{const B=new Uint8Array(16+m.length);B[15]=t;B.set(m,16);const n=Math.ceil(B.length/16);let c=new Uint8Array(16);for(let i=0;i<n;i++){const x=new Uint8Array(16),k=B.subarray(16*i,16*i+16);x.set(k);if(i===n-1){if(k.length<16)x[k.length]=128;const z=k.length<16?P:L;for(let j=0;j<16;j++)x[j]^=z[j]}for(let j=0;j<16;j++)x[j]^=c[j];c=E(x)}return c};
  const n=omac(0,N),h=omac(1,new Uint8Array(0)),ctr=m=>{const o=new Uint8Array(m.length),c=n.slice();for(let i=0;i<m.length;i+=16){const k=E(c);for(let j=0;j<16&&i+j<m.length;j++)o[i+j]=m[i+j]^k[j];for(let j=15;j>=0&&++c[j]===256;j--);for(let j=15;j>=0;j--){if(c[j]!==0)break}}return o},tag=c=>{const t=omac(2,c);return t.map((x,i)=>x^n[i]^h[i])};
  if(sifriraj){const c=ctr(data),o=new Uint8Array(c.length+16);o.set(c);o.set(tag(c),c.length);return o}
  const c=data.subarray(0,data.length-16),t=tag(c);if(!t.every((x,i)=>x===data[c.length+i]))throw new Error('Datoteka .pkt ni veljavna (napačna oznaka).');return ctr(c)}
const tok=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
async function odpri(f){const l=f.length,a=Uint8Array.from({length:l},(_,i)=>f[l-1-i]^(l-Math.imul(i,l)&255)),b=eax(a,false),n=b.length,c=b.map((x,i)=>x^(n-i&255));return new TextDecoder().decode(await tok(c.subarray(4),new DecompressionStream('deflate')))}
async function zapri(xml){const x=new TextEncoder().encode(xml),z=await tok(x,new CompressionStream('deflate')),c=new Uint8Array(z.length+4);new DataView(c.buffer).setUint32(0,x.length);c.set(z,4);const n=c.length,a=eax(c.map((v,i)=>v^(n-i&255)),true),l=a.length,o=new Uint8Array(l);for(let i=0;i<l;i++)o[l-1-i]=a[i]^(l-Math.imul(i,l)&255);return o}
/* ---------- datoteka iz topologije ---------- */
// vrata, ki jih imajo modeli brez dodatnih modulov (vrstni red = prva prosta)
const vrsta=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+(a+i)),F='FastEthernet',G='GigabitEthernet';
const VRATA={'ISR4331':vrsta(G+'0/0/',0,2),'2911':vrsta(G+'0/',0,2),'2960-24TT':[...vrsta(F+'0/',1,24),...vrsta(G+'0/',1,2)],'3650-24PS':[...vrsta(G+'1/0/',1,24),...vrsta(G+'1/1/',1,4)],'PC-PT':[F+'0'],'Server-PT':[F+'0']};
// »G0/0/1 .21« → polno ime; »Fa0/2–4« → vsa vrata iz obsega; brez imena vmesnika → []
function polna(l){const m=/^(G|Gi|Fa|F)(\d[\d/]*)(?:[–-](\d+))?/.exec(String(l||'').trim());if(!m)return[];const z=/^(.*?)(\d+)$/.exec(m[2]),o=(m[1][0]==='G'?G:F)+z[1];return vrsta(o,+z[2],+(m[3]||z[2]))}
/* načrt: {nap:[{id,model,x,y}], kabli:[[a, vrataA, b, vrataB, križni]]}; model(tip, oznake vmesnikov) je ptModel iz app.js.
   Tuneli niso kabli. Kjer slika vrat ne pove (računalnik, ponudnik, prosta vrata stikala), dobi kabel prva prosta. */
function nacrt(T,model){
  const L=T.links.filter(l=>!l.dash),M={},zas={};T.nodes.forEach(n=>{M[n.id]=/^(\S+ )?(ISR4331|2911|2960-24TT|3650-24PS|PC-PT|Server-PT)/.exec(model(n.t,L.flatMap(l=>[l.a===n.id?l.la:'',l.b===n.id?l.lb:'']).filter(Boolean).map(String)))[2];zas[n.id]=new Set()});
  const E=L.map(l=>[[l.a,polna(l.la)],[l.b,polna(l.lb)]]);E.flat().forEach(([d,v])=>v.forEach(x=>{if(!VRATA[M[d]].includes(x)||zas[d].has(x))throw new Error(`${d}: vrata ${x}`);zas[d].add(x)}));
  const kabli=[];E.forEach(([a,b],i)=>{const n=Math.max(a[1].length,b[1].length,L[i].n||1);[a,b].forEach(([d,v])=>{while(v.length<n){const x=VRATA[M[d]].find(q=>!zas[d].has(q));if(!x)throw new Error(d+': ni prostih vrat');zas[d].add(x);v.push(x)}});
    for(let k=0;k<n;k++)kabli.push([a[0],a[1][k],b[0],b[1][k],/^(2960|3650)/.test(M[a[0]])===/^(2960|3650)/.test(M[b[0]])])});
  return{nap:T.nodes.map(n=>({id:n.id,model:M[n.id],x:n.x,y:n.y})),kabli}}
let PRED=null;
async function predloge(){if(PRED)return PRED;if(!window.PKT_PRED)await new Promise((ok,ne)=>{const s=document.createElement('script');s.src='data-pkt.js'+(/\?v=\d+/.exec([...document.scripts].map(x=>x.src).find(x=>/\/pkt\.js/.test(x))||'')||[''])[0];s.onload=ok;s.onerror=()=>ne(new Error('Predlog naprav ni bilo mogoče naložiti.'));document.head.appendChild(s)});
  const b=Uint8Array.from(atob(window.PKT_PRED),c=>c.charCodeAt(0));return PRED=JSON.parse(new TextDecoder().decode(await tok(b,new DecompressionStream('deflate'))))}
const xe=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),nak=n=>crypto.getRandomValues(new Uint8Array(n)),hex=(b)=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const uuid=()=>'{'+hex(nak(16)).replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/,'$1-$2-4$3-a$4-$5')+'}',stev=()=>BigInt('0x'+hex(nak(8))).toString();
// vsaka naprava dobi svoje naslove MAC, iz njih pa privzeti link-local (EUI-64)
function novMac(x,i){const os=(0x100+i).toString(16).padStart(4,'0').toUpperCase(),S={};let k=0;
  return x.replace(/<IPV6_DEFAULT_LINK_LOCAL>[^<]*/g,'<IPV6_DEFAULT_LINK_LOCAL>').replace(/\b[0-9A-F]{4}\.[0-9A-F]{4}\.[0-9A-F]{4}\b/g,m=>S[m]=S[m]||`0060.${os}.${(0x1000+ ++k).toString(16).toUpperCase()}`)
    .replace(/(<BIA>0060\.(..)(..)\.(....)<\/BIA>.*?<IPV6_DEFAULT_LINK_LOCAL>)/g,(m,a,b,c,d)=>`${a}FE80::260:${(b+'FF').replace(/^0+/,'')}:FE${c}:${d}`)}
// T = topologija, model = ptModel, H = naslovi računalnikov [[ime, IP, maska, prehod]] ali []
async function xml(T,model,H){
  const P=await predloge(),N=nacrt(T,model),R={},mx=Math.min(...T.nodes.map(n=>n.x)),my=Math.min(...T.nodes.map(n=>n.y));let voz='';
  const nap=N.nap.map((d,i)=>{const u=uuid(),ref=R[d.id]={ref:'save-ref-id:'+stev(),dev:String(2e12+i*4096),mem:String(21e11+i*4096)},h=(H||[]).find(q=>q[0]===d.id),ip=h&&(/\d+\.\d+\.\d+\.\d+/.exec(h[1])||[''])[0]||'',dh=!!h&&/samodejno/.test(h[1]);
    const Z={IME:xe(d.id),REF:ref.ref,X:Math.round(120+(d.x-mx)*1.3),Y:Math.round(120+(d.y-my)*1.5),MEM:ref.mem,DEV:ref.dev,POT:P.miza+','+u,OCE:P.oce,IP:ip,MASK:ip?h[2]:'',GW:ip&&/^\d/.test(h[3])?h[3]:'',DHCP:dh,UUID:u,I:i*20},z=x=>x.replace(/@([A-Z]+)@/g,(m,k)=>k in Z?Z[k]:m);
    voz+=z(P.vozel);return z(novMac(P.nap[d.model],i))}).join('');
  const kab=N.kabli.map(([a,va,b,vb,kr],i)=>`<LINK><TYPE>eCopper</TYPE><CABLE><LENGTH>1</LENGTH><FUNCTIONAL>true</FUNCTIONAL><FROM>${R[a].ref}</FROM><PORT>${va}</PORT><TO>${R[b].ref}</TO><PORT>${vb}</PORT><FROM_DEVICE_MEM_ADDR>${R[a].dev}</FROM_DEVICE_MEM_ADDR><TO_DEVICE_MEM_ADDR>${R[b].dev}</TO_DEVICE_MEM_ADDR><FROM_PORT_MEM_ADDR>${22e11+i*128}</FROM_PORT_MEM_ADDR><TO_PORT_MEM_ADDR>${22e11+i*128+64}</TO_PORT_MEM_ADDR><GEO_VIEW_COLOR>#6ba72e</GEO_VIEW_COLOR><IS_MANAGED_IN_RACK_VIEW>false</IS_MANAGED_IN_RACK_VIEW><TYPE>${kr?'eCrossOver':'eStraightThrough'}</TYPE></CABLE></LINK>`).join('');
  return P.okostje.replace('@NAPRAVE@',()=>nap).replace('@KABLI@',()=>kab).replace('@VOZ@',()=>voz)}
window.PKT={odpri,zapri,nacrt,xml,iz:async(T,model,H)=>zapri(await xml(T,model,H)),_:{Twofish}};
})();
