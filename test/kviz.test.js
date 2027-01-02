// Test kviza za telefon (data-kviz.js, kviz.js). Zagon: node test/kviz.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-prip.js','data-kviz.js','kviz.js'])vm.runInContext(read(f),ctx,{filename:f});
const fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const L=ctx.kvVsa(),W=ctx.window;
ok('enolični id-ji',new Set(L.map(x=>x.id)).size===L.length);
W.PRIP.forEach(c=>ok('dodatne možnosti za '+c.id,(W.KVIZ_PRIP[c.id]||[]).length===c.kviz.length+c.napake.length));
for(const p of ['Cisco','Windows','Linux']){ok(p+': vsaj 70 vprašanj',L.filter(x=>x.pod===p).length>=70);ok(p+': odprta vprašanja',L.filter(x=>x.pod===p&&x.odp).length>=40)}
for(const x of L){const n=`${x.id} »${x.q}«`,T=[x.q,x.ok,...x.no,x.w].join('\n');
  ok(n+': ni 5 napačnih',x.no.length===5);ok(n+': enaki možnosti',new Set([x.ok,...x.no].map(ctx.kvNorm)).size===6);ok(n+': ni razlage',x.w&&x.w.length>15);
  ok(n+': neuparjeni [[ ]]',T.split('[[').length===T.split(']]').length)}
// možnosti: vedno pravilna in 3 napačne, ob ponovitvi drug izbor, pravilna ni vedno na istem mestu
for(const x of L.slice(0,40)){let prej=0;const mesta=new Set();for(let i=0;i<40;i++){const M=ctx.kvMoznosti(x,prej),b=M.reduce((a,j)=>j<0?a:a|1<<j,0);
  ok(x.id+': izbor',M.length===4&&new Set(M).size===4&&M.includes(-1)&&M.every(j=>j<5));ok(x.id+': isti izbor dvakrat zapored',b!==prej);prej=b;mesta.add(M.indexOf(-1))}ok(x.id+': mesto pravilne',mesta.size===4)}
// krog: nova vprašanja iz vseh področij, napačna imajo prednost, znana počakajo na svoj rok
{const t=1e12,V={};let R=ctx.kvIzbor(L,V,12,t);ok('krog 12',R.length===12&&new Set(R).size===12&&['Cisco','Windows','Linux'].every(p=>R.filter(x=>x.pod===p).length===4));
 L.slice(0,3).forEach(x=>V[x.id]=[0,t,1,0,0]);V[L[3].id]=[1,t,1,1,0];R=ctx.kvIzbor(L,V,10,t+2*36e5);ok('napačna se ponovijo',L.slice(0,3).every(x=>R.includes(x)));ok('znano še ni na vrsti',!R.includes(L[3]));
 L.forEach(x=>V[x.id]=[2,t,1,1,0]);ok('vse znano: krog je vseeno poln',ctx.kvIzbor(L,V,10,t).length===10);ok('malo vprašanj',ctx.kvIzbor(L.slice(0,4),{},10,t).length===4)}
const app=read('app.js'),idx=read('index.html');ok('pot #kviz',app.includes("h==='kviz'")&&idx.includes('href="#kviz"')&&/data-kviz\.js\?v=\d+"><\/script><script src="kviz\.js/.test(idx));
const u=new Set([...idx.matchAll(/\?v=(\d+)/g)].map(m=>m[1]));ok('ena različica ?v=',u.size===1);
console.log(fails.length?fails.slice(0,40).join('\n')+`\n✗ ${fails.length} napak od ${checks}`:`✓ kviz: ${L.length} vprašanj, ${checks} preverjanj`);process.exit(fails.length?1:0);
