// Testi tabele »Naslovi in vrednosti« (naslovi.js): vsak naslov iz ukazov sekcije je v tabeli ali med vmesniki naprave, nič ni prazno, v tabeli ni ukazov.
// Zagon: node test/naslovi.test.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['data-potek.js','vrstni-red.js','data-cisco.js','data-win.js','data-linux.js','data-igra.js','data-t26.js','data-preveri.js','data-scen.js','data-mix.js','data-2027.js','data-dopol.js','data-nove.js','data-napr.js','data-ios.js','data-naloga.js','data-show.js'])vm.runInContext(read(f),ctx,{filename:f});
const app=read('app.js'),cut=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);if(i<0||j<0)throw new Error('V app.js ne najdem: '+a);return app.slice(i,j)};
vm.runInContext(cut('/* ---------- normalizacija Cisco','/* ---------- trener')+cut('function icon(','function shuffle')+cut('function icon2(','// številka AS')+read('mreza.js')+'\n'+read('pregled.js')+'\n'+read('data-vrednosti.js')+'\n'+read('naslovi.js'),ctx,{filename:'naslovi.js'});
const W=ctx.window,A=W.NASLOVI,fails=[];let checks=0;const ok=(n,a)=>{checks++;if(!a)fails.push(n)};
const html=read('index.html');ok('index.html ne naloži naslovi.js med pregled.js in app.js',/pregled\.js[\s\S]*naslovi\.js[\s\S]*<script src="app\.js/.test(html));
ok('app.js tabele ne pokaže',/NASLOVI\.html\(/.test(app));
const odg=s=>[].concat(s[2])[0],LL=W.TRACKS.filter(t=>t.id==='t26'||t.id==='net').flatMap(t=>t.labs.map(l=>({l,t26:t.id==='t26'})));
LL.forEach(({l,t26})=>{const S={};l.steps.forEach(s=>{const k=t26?s.k:'vse';(S[k]=S[k]||[]).push(s)});const d=t26&&l.dev.length===1&&A.naprava(l.dev[0])?l.dev[0]:null;
  if(t26&&l.id!=='t26-osnove')ok(l.id+': naprave ni v topologiji',!!d);
  Object.entries(S).forEach(([k,K])=>{const n=l.id+' ['+k+']',R=A.izUkazov(K),h=A.html(K,d,k),t=h.replace(/<[^>]+>/g,' ');
    K.map(odg).filter(u=>!/^(do )?show |^ping |^traceroute /.test(u)).forEach(u=>A.nasl(u).forEach(a=>ok(n+': naslova '+a+' ni v tabeli',new RegExp('(^|[^\\d.])'+a.replace(/\./g,'\\.')+'(?![\\d.])').test(t))));
    ok(n+': smeti',!/undefined|NaN|\bnull\b|\[object/.test(t));ok(n+': neznan naslov '+JSON.stringify(R.filter(r=>r[0]==='Naslov v nalogi')),!t26||!R.some(r=>r[0]==='Naslov v nalogi'));
    R.forEach(([a,b])=>ok(n+': v tabeli je cel ukaz '+a+' '+b,a&&b&&!K.some(s=>{const u=odg(s);return u.split(' ').length>2&&(u===b||u===a+' '+b)})));
    if(t26&&d)ok(n+': prazna tabela',!!h)})});
// BGP na robu: vse, kar je uporabnik iskal na topologiji
['RTR-HQ-01','RTR-HQ-02'].forEach(d=>{const l=W.TRACKS.find(t=>t.id==='t26').labs.find(l=>l.dev[0]===d),t=A.html(l.steps.filter(s=>s.k==='BGP'),d,'BGP').replace(/<[^>]+>/g,' ');
  [W.PLAN26.ISP[d][0],W.PLAN26.ISP[d][1],W.PLAN26.LO[d],'65001','64496','198.51.100.0/29','RTR-ISP','172.16.'].forEach(x=>ok('BGP '+d+': manjka '+x,t.includes(x)))});
// Windows in Linux (data-vrednosti.js): vsaka vaja ima tabelo, vsak naslov iz ukazov je v njej, vsaka vrednost je v vaji (brez tipkarskih napak), celih ukazov ni
const WL=W.TRACKS.filter(t=>t.id==='win'||t.id==='lin').flatMap(t=>t.labs),odgL=s=>[].concat(s[2]).join('\n');
Object.keys(W.VREDNOSTI).forEach(k=>ok('vrednosti za neznano vajo '+k,WL.some(l=>l.id===k)));
WL.forEach(l=>{const X=W.VREDNOSTI[l.id];ok(l.id+': ni vrednosti',!!X);if(!X)return;const S=[...new Set(l.steps.map(s=>s.k).filter(Boolean))],tx=(K,z)=>K.map(s=>s[0]+'\n'+s[1]+'\n'+odgL(s)).join('\n')+'\n'+(z||'');
  Object.keys(X.s||{}).forEach(k=>ok(`${l.id}: sekcije ${k} ni`,S.includes(k)));S.forEach(k=>ok(`${l.id}: sekcija ${k} nima vrednosti`,!!(X.s||{})[k]));X.d.forEach(d=>ok(`${l.id}: naprava ${d} nima naslova`,!!W.VR_NAPRAVE[d]));
  (S.length?S:[undefined]).forEach(k=>{const K=l.steps.filter(s=>!k||s.k===k),t=A.vred(l.id,k).replace(/<[^>]+>/g,' ').replace(/&gt;/g,'>'),n=l.id+(k?` [${k}]`:'');
    K.forEach(s=>A.nasl([].concat(s[2])[0]).forEach(a=>ok(`${n}: naslova ${a} ni v tabeli`,new RegExp('(^|[^\\d.])'+a.replace(/\./g,'\\.')+'(?![\\d.])').test(t))));ok(n+': smeti',!/undefined|NaN|\bnull\b/.test(t))});
  const vse=(tx(l.steps,l.dev.join(' ')+' '+(l.ref||'')+' '+(l.theory||[]).join(' ')+' '+l.title)).toLowerCase(),raz=s=>s.toLowerCase().split(/ (?:→|in|na|pod|nato|let|dni|dan|mesecev|teden|znakov|%|gb|\+)(?= |$)|, | → |…| /).map(x=>x.replace(/\/(24|16|20)$/,'')).filter(x=>x&&x.length>1&&!/^(izklopljen|na|in|pod|ca|nato)$/.test(x));
  X.v.concat(...Object.values(X.s||{})).forEach(([a,b])=>{raz(b).forEach(x=>ok(`${l.id}: vrednosti »${x}« (${a}) ni v vaji`,vse.includes(x)));ok(`${l.id}: »${b}« je cel ukaz`,!l.steps.some(s=>[].concat(s[2]).some(u=>u.trim().includes(' ')&&u.trim()===b&&!/ › *$/.test(s[0]))))})});
if(fails.length){console.log(`✗ naslovi: ${fails.length} od ${checks} preverb:\n`+[...new Set(fails)].slice(0,40).join('\n'));process.exit(1)}
console.log(`✓ naslovi: ${checks} preverb`);
